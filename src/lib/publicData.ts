import { getDb } from "./db";
import { getSupabaseAdmin, isSupabaseEnabled } from "./supabase";
import {
  LEADERSHIP_NETWORK_GROUPS,
  REGION_CITIES,
  RETREAT_CONFIRMED,
  RETREAT_PENDING,
  SITE_META,
  type CityNode,
  type NetworkGroup,
  type RetreatFact,
} from "@/data/siteContent";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";
import type { GeoDistrictRecord } from "./geoStats";

export interface PublicSiteData {
  retreatConfirmed: RetreatFact[];
  retreatPending: RetreatFact[];
  cities: CityNode[];
  geoDistricts: GeoDistrictRecord[];
  networkNodes: NetworkGroup[];
  sectionOverrides: Record<string, Record<string, unknown>>;
  eoiEnabled: boolean;
  verifiedEmail: string;
  verifiedPhone: string;
}

function parseSectionJson(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return {};
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  if (isSupabaseEnabled()) {
    try {
      const sb = getSupabaseAdmin();
      const [retreatRes, geoRes, settingsRes, sectionsRes] = await Promise.all([
        sb.from("retreat_items").select("label,value,status").order("sort_order"),
        sb
          .from("geo_districts")
          .select("*")
          .eq("approval_status", "approved")
          .eq("is_visible", true)
          .order("id"),
        sb.from("site_settings").select("key,value"),
        sb
          .from("site_sections")
          .select("id,published_json")
          .eq("status", "published")
          .eq("is_visible", true),
      ]);

      const retreatRows = (retreatRes.data || []) as Array<{
        label: string;
        value: string;
        status: "confirmed" | "pending";
      }>;
      const retreatConfirmed =
        retreatRows.length > 0
          ? retreatRows
              .filter((r) => r.status === "confirmed")
              .map((r) => ({ label: r.label, value: r.value }))
          : RETREAT_CONFIRMED;
      const retreatPending =
        retreatRows.length > 0
          ? retreatRows
              .filter((r) => r.status === "pending")
              .map((r) => ({ label: r.label, value: r.value }))
          : RETREAT_PENDING;

      const geoRows = (geoRes.data || []) as Array<Record<string, unknown>>;
      const geoDistricts: GeoDistrictRecord[] =
        geoRows.length > 0
          ? geoRows.map((r) => ({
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
              approvedLeaderName: String(r.approved_leader_name || ""),
              approvedLeaders: Array.isArray(r.approved_leaders_json)
                ? (r.approved_leaders_json as Array<{ name: string; mandal: string }>)
                : JSON.parse(String(r.approved_leaders_json || "[]")),
              approvalStatus: r.approval_status as "draft" | "approved",
              isVisible: Boolean(r.is_visible),
            }))
          : GEO_DISTRICTS_SEED.map((d) => ({
              ...d,
              leaderIdentified: false,
              mandalLeadersIdentified: 0,
              approvalStatus: "approved" as const,
              isVisible: true,
            }));

      const settings = Object.fromEntries(
        ((settingsRes.data || []) as Array<{ key: string; value: string }>).map(
          (s) => [s.key, s.value]
        )
      );

      const sectionOverrides = Object.fromEntries(
        ((sectionsRes.data || []) as Array<{ id: string; published_json: unknown }>).map(
          (s) => [String(s.id), parseSectionJson(s.published_json)]
        )
      );

      return {
        retreatConfirmed,
        retreatPending,
        cities: REGION_CITIES,
        geoDistricts,
        networkNodes: LEADERSHIP_NETWORK_GROUPS,
        sectionOverrides,
        eoiEnabled: settings.eoi_enabled !== "false",
        verifiedEmail: settings.verified_email || SITE_META.officialEmail,
        verifiedPhone: settings.verified_phone || "",
      };
    } catch {
      // Fall through to safe defaults if Supabase isn't seeded yet
    }
  }

  const db = getDb();

  const retreatRows = db
    .prepare("SELECT label, value, status FROM retreat_items ORDER BY sort_order ASC, label ASC")
    .all() as Array<{ label: string; value: string; status: "confirmed" | "pending" }>;

  const retreatConfirmed = retreatRows
    .filter((r) => r.status === "confirmed")
    .map((r) => ({ label: r.label, value: r.value }));
  const retreatPending = retreatRows
    .filter((r) => r.status === "pending")
    .map((r) => ({ label: r.label, value: r.value }));

  const rawCityRows = db
    .prepare("SELECT id, name, state, x, y, note FROM region_cities WHERE is_visible = 1")
    .all() as Array<Record<string, unknown>>;

  const cityRows: CityNode[] = rawCityRows.map((c) => ({
    id: String(c.id),
    name: String(c.name),
    state: c.state as CityNode["state"],
    x: Number(c.x),
    y: Number(c.y),
    note: String(c.note),
  }));

  const nodeRows = db
    .prepare("SELECT id, title, role_type, description, items_json FROM leadership_nodes ORDER BY sort_order ASC")
    .all() as Array<{
    id: string;
    title: string;
    role_type: string;
    description: string;
    items_json: string;
  }>;

  const networkNodes: NetworkGroup[] = nodeRows.map((n) => ({
    id: n.id,
    title: n.title,
    roleType: n.role_type as NetworkGroup["roleType"],
    description: n.description,
    items: JSON.parse(n.items_json) as string[],
  }));

  const settingRows = db
    .prepare("SELECT key, value FROM site_settings")
    .all() as Array<{ key: string; value: string }>;
  const settings = Object.fromEntries(settingRows.map((s) => [s.key, s.value]));

  const geoRows = db
    .prepare(
      `SELECT id, state, zone, zone_te, name, name_te, hq, mandals_json,
              leader_identified, mandal_leaders_identified,
              approved_leader_name, approved_leaders_json,
              approval_status, is_visible
       FROM geo_districts
       WHERE approval_status = 'approved' AND is_visible = 1
       ORDER BY id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  const geoDistricts: GeoDistrictRecord[] = geoRows.map((r) => ({
    id: String(r.id),
    state: r.state as "AP" | "TS",
    zone: String(r.zone),
    zoneTe: String(r.zone_te),
    name: String(r.name),
    nameTe: String(r.name_te),
    hq: String(r.hq),
    mandals: JSON.parse(String(r.mandals_json)) as string[],
    leaderIdentified: Number(r.leader_identified) === 1,
    mandalLeadersIdentified: Number(r.mandal_leaders_identified),
    approvedLeaderName: String(r.approved_leader_name || ""),
    approvedLeaders: JSON.parse(String(r.approved_leaders_json || "[]")) as Array<{
      name: string;
      mandal: string;
    }>,
    approvalStatus: r.approval_status as "draft" | "approved",
    isVisible: Number(r.is_visible) === 1,
  }));

  const sectionRows = db
    .prepare(
      "SELECT id, published_json FROM site_sections WHERE status = 'published' AND is_visible = 1"
    )
    .all() as Array<{ id: string; published_json: string | null }>;
  const sectionOverrides = Object.fromEntries(
    sectionRows.map((s) => [s.id, parseSectionJson(s.published_json)])
  );

  return {
    retreatConfirmed: retreatConfirmed.length > 0 ? retreatConfirmed : RETREAT_CONFIRMED,
    retreatPending: retreatRows.length > 0 ? retreatPending : RETREAT_PENDING,
    cities: cityRows,
    geoDistricts,
    networkNodes,
    sectionOverrides,
    eoiEnabled: settings.eoi_enabled === "true",
    verifiedEmail: settings.verified_email || SITE_META.officialEmail,
    verifiedPhone: settings.verified_phone || "",
  };
}
