import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";
import { getSupabaseAdmin } from "./supabase";

export async function ensureSupabaseGeoDistrictsSeeded() {
  const sb = getSupabaseAdmin();
  const { count, error } = await sb
    .from("geo_districts")
    .select("id", { count: "exact", head: true });

  if (error || (typeof count === "number" && count > 0)) {
    return;
  }

  const now = new Date().toISOString();
  const rows = GEO_DISTRICTS_SEED.map((d) => ({
    id: d.id,
    state: d.state,
    zone: d.zone,
    zone_te: d.zoneTe,
    name: d.name,
    name_te: d.nameTe,
    hq: d.hq,
    mandals_json: d.mandals,
    leader_identified: false,
    mandal_leaders_identified: 0,
    approved_leader_name: "",
    approved_leaders_json: [],
    approval_status: "approved",
    is_visible: true,
    updated_at: now,
    updated_by: "system-seed",
  }));

  await sb.from("geo_districts").upsert(rows, { onConflict: "id" });
}
