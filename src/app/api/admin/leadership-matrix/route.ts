import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import geoManifest from "@/data/geo/geo-manifest.json";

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
    approvalStatus: r.approval_status as "draft" | "approved",
    isVisible: Boolean(r.is_visible),
  };
}

export async function GET() {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  let districts: GeoDistrictRecord[] = [];
  if (isSupabaseEnabled()) {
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
    leaderIdentified?: boolean;
    mandalLeadersIdentified?: number;
    mandals?: string[];
    approvalStatus?: "draft" | "approved";
    isVisible?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "District id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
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

    await sb
      .from("geo_districts")
      .update({
        mandals_json: nextMandals,
        leader_identified: nextLeader,
        mandal_leaders_identified: clampedMandalCount,
        approval_status: nextApproval,
        is_visible: nextVisible,
        updated_at: new Date().toISOString(),
        updated_by: auth.admin.email,
      })
      .eq("id", body.id);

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

  db.prepare(
    `UPDATE geo_districts
     SET mandals_json = ?, leader_identified = ?, mandal_leaders_identified = ?,
         approval_status = ?, is_visible = ?, updated_at = ?, updated_by = ?
     WHERE id = ?`
  ).run(
    JSON.stringify(nextMandals),
    nextLeader ? 1 : 0,
    clampedMandalCount,
    nextApproval,
    nextVisible,
    new Date().toISOString(),
    auth.admin.email,
    body.id
  );

  logAudit(
    auth.admin.email,
    "LEADERSHIP_MATRIX_UPDATE",
    `${body.id}: leader=${nextLeader}, mandalID=${clampedMandalCount}, status=${nextApproval}`
  );

  return NextResponse.json({ ok: true });
}
