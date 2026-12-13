import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import { ensureSupabaseGeoDistrictsSeeded } from "@/lib/supabaseGeoSeed";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import geoManifest from "@/data/geo/geo-manifest.json";

function parseApprovedLeaders(raw: unknown): Array<{ name: string; mandal: string }> {
  let arr: unknown[] = [];
  if (Array.isArray(raw)) {
    arr = raw;
  } else if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) arr = parsed;
    } catch {
      arr = [];
    }
  }
  return arr
    .filter(
      (item): item is { name: string; mandal?: string } =>
        Boolean(item) && typeof item === "object" && typeof (item as { name?: unknown }).name === "string"
    )
    .map((item) => ({
      name: String(item.name).trim(),
      mandal: String(item.mandal ?? "").trim(),
    }))
    .filter((item) => item.name.length > 0);
}

function mapRow(r: Record<string, unknown>): GeoDistrictRecord {
  return {
    id: String(r.id),
    state: r.state as "AP" | "TS",
    zone: String(r.zone),
    zoneTe: String(r.zone_te),
    name: String(r.name),
    nameTe: String(r.name_te),
    hq: String(r.hq),
    mandals: Array.isArray(r.mandals_json)
      ? (r.mandals_json as string[])
      : (JSON.parse(String(r.mandals_json)) as string[]),
    leaderIdentified: Boolean(r.leader_identified),
    mandalLeadersIdentified: Number(r.mandal_leaders_identified),
    approvedLeaderName: String(r.approved_leader_name ?? ""),
    approvedLeaders: parseApprovedLeaders(r.approved_leaders_json),
    approvalStatus: r.approval_status as "draft" | "approved",
    isVisible: Boolean(r.is_visible),
  };
}

export async function GET() {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  let districts: GeoDistrictRecord[] = [];
  if (isSupabaseEnabled()) {
    await ensureSupabaseGeoDistrictsSeeded();
    const sb = getSupabaseAdmin();
    const { data } = await sb.from("geo_districts").select("*").order("id");
    districts = ((data || []) as Array<Record<string, unknown>>).map(mapRow);
  } else {
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM geo_districts ORDER BY id ASC")
      .all() as Array<Record<string, unknown>>;
    districts = rows.map(mapRow);
  }

  const stats = getLeadershipStats(districts);
  return NextResponse.json({ districts, stats, manifest: geoManifest });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    nameTe?: string;
    leaderIdentified?: boolean;
    mandalLeadersIdentified?: number;
    approvedLeaderName?: string;
    approvedLeaders?: Array<{ name: string; mandal: string }>;
    mandals?: string[];
    approvalStatus?: "draft" | "approved";
    isVisible?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "District id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    await ensureSupabaseGeoDistrictsSeeded();
    const sb = getSupabaseAdmin();
    const { data: row } = await sb
      .from("geo_districts")
      .select("*")
      .eq("id", body.id)
      .maybeSingle();

    if (!row) {
      return NextResponse.json({ error: "District not found." }, { status: 404 });
    }

    const existing = mapRow(row as Record<string, unknown>);
    const nextMandals = Array.isArray(body.mandals) ? body.mandals : existing.mandals;
    const clampedMandalCount = Math.max(
      0,
      Math.min(
        nextMandals.length,
        Math.floor(
          typeof body.mandalLeadersIdentified === "number"
            ? body.mandalLeadersIdentified
            : existing.mandalLeadersIdentified
        )
      )
    );
    const nextLeader =
      typeof body.leaderIdentified === "boolean"
        ? body.leaderIdentified
        : existing.leaderIdentified;

    let nextApproval = existing.approvalStatus;
    if (body.approvalStatus === "approved") {
      const pubAuth = await requireAdmin("publish_content");
      if ("error" in pubAuth) return pubAuth.error;
      nextApproval = "approved";
    } else if (body.approvalStatus === "draft") {
      nextApproval = "draft";
    }

    const nextVisible =
      typeof body.isVisible === "boolean" ? body.isVisible : existing.isVisible;
    const nextApprovedLeaderName =
      typeof body.approvedLeaderName === "string"
        ? body.approvedLeaderName.trim()
        : existing.approvedLeaderName || "";
    const nextApprovedLeaders = Array.isArray(body.approvedLeaders)
      ? parseApprovedLeaders(body.approvedLeaders)
      : existing.approvedLeaders || [];

    const nextNameTe =
      typeof body.nameTe === "string" && body.nameTe.trim()
        ? body.nameTe.trim()
        : existing.nameTe;

    const { error: updateErr } = await sb
      .from("geo_districts")
      .update({
        name_te: nextNameTe,
        mandals_json: nextMandals,
        leader_identified: nextLeader,
        mandal_leaders_identified: clampedMandalCount,
        approved_leader_name: nextApprovedLeaderName,
        approved_leaders_json: nextApprovedLeaders,
        approval_status: nextApproval,
        is_visible: nextVisible,
        updated_at: new Date().toISOString(),
        updated_by: auth.admin.email,
      })
      .eq("id", body.id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    await logAudit(
      auth.admin.email,
      "LEADERSHIP_MATRIX_UPDATE",
      `${body.id}: leader=${nextLeader} (${nextApprovedLeaderName || "none"}), mandalID=${clampedMandalCount}, leaders=${nextApprovedLeaders.length}, status=${nextApproval}`
    );

    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  const row = db
    .prepare("SELECT * FROM geo_districts WHERE id = ?")
    .get(body.id) as Record<string, unknown> | undefined;

  if (!row) {
    return NextResponse.json({ error: "District not found." }, { status: 404 });
  }

  const existing = mapRow(row);
  const nextMandals = Array.isArray(body.mandals) ? body.mandals : existing.mandals;
  const maxMandals = nextMandals.length;

  const nextLeader =
    typeof body.leaderIdentified === "boolean"
      ? body.leaderIdentified
      : existing.leaderIdentified;

  const rawMandalCount =
    typeof body.mandalLeadersIdentified === "number"
      ? body.mandalLeadersIdentified
      : existing.mandalLeadersIdentified;
  const clampedMandalCount = Math.max(0, Math.min(maxMandals, Math.floor(rawMandalCount)));

  let nextApproval = existing.approvalStatus;
  if (body.approvalStatus === "approved") {
    const pubAuth = await requireAdmin("publish_content");
    if ("error" in pubAuth) return pubAuth.error;
    nextApproval = "approved";
  } else if (body.approvalStatus === "draft") {
    nextApproval = "draft";
  }

  const nextVisible =
    typeof body.isVisible === "boolean" ? (body.isVisible ? 1 : 0) : existing.isVisible ? 1 : 0;
  const nextApprovedLeaderName =
    typeof body.approvedLeaderName === "string"
      ? body.approvedLeaderName.trim()
      : existing.approvedLeaderName || "";
  const nextApprovedLeaders = Array.isArray(body.approvedLeaders)
    ? parseApprovedLeaders(body.approvedLeaders)
    : existing.approvedLeaders || [];

  const nextNameTe =
    typeof body.nameTe === "string" && body.nameTe.trim()
      ? body.nameTe.trim()
      : existing.nameTe;

  db.prepare(
    `UPDATE geo_districts
     SET name_te = ?, mandals_json = ?, leader_identified = ?, mandal_leaders_identified = ?,
         approved_leader_name = ?, approved_leaders_json = ?,
         approval_status = ?, is_visible = ?, updated_at = ?, updated_by = ?
     WHERE id = ?`
  ).run(
    nextNameTe,
    JSON.stringify(nextMandals),
    nextLeader ? 1 : 0,
    clampedMandalCount,
    nextApprovedLeaderName,
    JSON.stringify(nextApprovedLeaders),
    nextApproval,
    nextVisible,
    new Date().toISOString(),
    auth.admin.email,
    body.id
  );

  await logAudit(
    auth.admin.email,
    "LEADERSHIP_MATRIX_UPDATE",
    `${body.id}: leader=${nextLeader} (${nextApprovedLeaderName || "none"}), mandalID=${clampedMandalCount}, leaders=${nextApprovedLeaders.length}, status=${nextApproval}`
  );

  return NextResponse.json({ ok: true });
}
