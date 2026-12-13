import { GEO_DISTRICTS_SEED } from "./geoDistricts";
import { HQ_TE_MAP, MANDAL_TE_MAP, getMandalLabel, getHqLabel } from "./mandalsTe";

export type GeoVerificationStatus =
  | "verified"
  | "pending_verification"
  | "conflicting_sources"
  | "needs_linguistic_review"
  | "outdated"
  | "rejected";

export interface GeoLocalisationRecord {
  id: string;
  state_id: "AP" | "TS";
  district_id: string;
  administrative_level: "district" | "mandal";
  name_en: string;
  name_te: string;
  alternative_names_en: string[];
  alternative_names_te: string[];
  official_source_url: string;
  source_type: "government-district-portal" | "state-government-directory" | "pending-gazette-review";
  verification_status: GeoVerificationStatus;
  administrative_effective_date: string;
  is_active: boolean;
}

const VERIFIED_GOV_MANDALS = new Set<string>([
  // NTR District (ntr.ap.gov.in)
  "A. Konduru", "Chandarlapadu", "G. Konduru", "Gampalagudem", "Ibrahimpatnam",
  "Jaggaiahpeta", "Kanchikacherla", "Mylavaram", "Nandigama", "Penuganchiprolu",
  "Reddigudem", "Tiruvuru", "Vatsavai", "Veerullapadu", "Vijayawada Rural",
  "Vijayawada Central", "Vijayawada East", "Vijayawada North", "Vijayawada West",
  "Vissannapeta",
  // Krishna District (krishna.ap.gov.in)
  "Avanigadda", "Bantumilli", "Bapulapadu", "Challapalli", "Gannavaram",
  "Ghantasala", "Gudivada", "Gudlavalleru", "Guduru", "Kankipadu", "Koduru",
  "Kruthivennu", "Machilipatnam North", "Machilipatnam South", "Mopidevi",
  "Movva", "Nagayalanka", "Nandivada", "Pamarru", "Pamidimukkala", "Pedana",
  "Pedaparupudi", "Penamaluru", "Thotlavalluru", "Unguturu", "Vuyyuru",
  // Bapatla District (bapatla.ap.gov.in)
  "Bapatla", "Vemuru", "Repalle", "Nizampatnam", "Nagaram", "Cherukupalli",
  "Bhattiprolu", "Amruthalur", "Kollur", "Parchur", "Yaddanapudi", "Martur",
  "Santhamaguluru", "Chirala", "Vetapalem", "Inkollu", "Karamchedu", "Chinaganjam",
  // Mulugu District (mulugu.telangana.gov.in/te/)
  "Mulugu", "Venkatapur", "Govindaraopet", "Tadvai", "Eturunagaram",
  "Mangapet", "Kannaigudem", "Venkatapuram",
  // District HQs & Major Cities
  ...Object.keys(HQ_TE_MAP),
]);

const ALT_NAMES_EN: Record<string, string[]> = {
  "Ananthapuramu": ["Anantapur"],
  "YSR Kadapa": ["Kadapa", "Cuddapah"],
  "Narasaraopeta": ["Narasaraopet"],
  "Rajamahendravaram": ["Rajahmundry"],
  "Visakhapatnam": ["Vizag", "Waltair"],
  "Vijayawada": ["Bezawada"],
  "Bhongir": ["Bhuvanagiri"],
  "Gadwal": ["Jogulamba Gadwal"],
  "Kagaznagar": ["Kaghaznagar"],
};

const ALT_NAMES_TE: Record<string, string[]> = {
  "Ananthapuramu": ["అనంతపురం"],
  "Visakhapatnam": ["వైజాగ్"],
  "Rajamahendravaram": ["రాజమండ్రి"],
  "Bhongir": ["భువనగిరి"],
};

export function getDistrictPortalUrl(state: "AP" | "TS", districtName: string): string {
  const slug = districtName
    .toLowerCase()
    .replace(/dr\.\s*b\.r\.\s*ambedkar\s*/g, "")
    .replace(/sri\s+potti\s+sriramulu\s*/g, "")
    .replace(/ysr\s+/g, "")
    .replace(/[^a-z0-9]/g, "");
  if (state === "AP") {
    return `https://${slug}.ap.gov.in/`;
  }
  return `https://${slug}.telangana.gov.in/`;
}

export const GEO_LOCALISATION_RECORDS: GeoLocalisationRecord[] = (() => {
  const records: GeoLocalisationRecord[] = [];
  const effectiveDate = "2026-01-01";

  for (const d of GEO_DISTRICTS_SEED) {
    const portalUrl = getDistrictPortalUrl(d.state, d.name);
    records.push({
      id: d.id,
      state_id: d.state,
      district_id: d.id,
      administrative_level: "district",
      name_en: d.name,
      name_te: d.nameTe,
      alternative_names_en: ALT_NAMES_EN[d.name] || [],
      alternative_names_te: ALT_NAMES_TE[d.name] || [],
      official_source_url: portalUrl,
      source_type: "government-district-portal",
      verification_status: "verified",
      administrative_effective_date: effectiveDate,
      is_active: true,
    });

    d.mandals.forEach((m, idx) => {
      const isVerified = VERIFIED_GOV_MANDALS.has(m);
      records.push({
        id: `${d.id}-M${String(idx + 1).padStart(2, "0")}`,
        state_id: d.state,
        district_id: d.id,
        administrative_level: "mandal",
        name_en: m,
        name_te: MANDAL_TE_MAP[m] || "",
        alternative_names_en: ALT_NAMES_EN[m] || [],
        alternative_names_te: ALT_NAMES_TE[m] || [],
        official_source_url: portalUrl,
        source_type: isVerified
          ? "government-district-portal"
          : "pending-gazette-review",
        verification_status: isVerified ? "verified" : "needs_linguistic_review",
        administrative_effective_date: effectiveDate,
        is_active: true,
      });
    });
  }

  return records;
})();

export function getGeoVerificationSummary() {
  const districts = GEO_LOCALISATION_RECORDS.filter(
    (r) => r.administrative_level === "district"
  );
  const mandals = GEO_LOCALISATION_RECORDS.filter(
    (r) => r.administrative_level === "mandal"
  );
  return {
    totalDistricts: districts.length,
    verifiedDistricts: districts.filter((d) => d.verification_status === "verified").length,
    totalMandals: mandals.length,
    verifiedMandals: mandals.filter((m) => m.verification_status === "verified").length,
    needsReviewMandals: mandals.filter(
      (m) => m.verification_status === "needs_linguistic_review"
    ).length,
  };
}

export function matchesBilingualGeoQuery(
  nameEn: string,
  nameTe: string,
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (nameEn.toLowerCase().includes(q) || nameTe.includes(q)) return true;
  const altEn = ALT_NAMES_EN[nameEn] || [];
  const altTe = ALT_NAMES_TE[nameEn] || [];
  return (
    altEn.some((a) => a.toLowerCase().includes(q)) ||
    altTe.some((a) => a.includes(q))
  );
}

export { getMandalLabel, getHqLabel };
