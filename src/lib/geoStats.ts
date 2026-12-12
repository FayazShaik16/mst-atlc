export interface ApprovedLeaderEntry {
  name: string;
  mandal: string;
}

export interface GeoDistrictRecord {
  id: string;
  state: "AP" | "TS";
  zone: string;
  zoneTe: string;
  name: string;
  nameTe: string;
  hq: string;
  mandals: string[];
  leaderIdentified: boolean;
  mandalLeadersIdentified: number;
  approvedLeaderName?: string;
  approvedLeaders?: ApprovedLeaderEntry[];
  approvalStatus: "draft" | "approved";
  isVisible: boolean;
}

export interface LeadershipStats {
  apDistricts: number;
  apMandals: number;
  apDistIdentified: number;
  apDistVacant: number;
  apMandalIdentified: number;
  apMandalPending: number;
  tsDistricts: number;
  tsMandals: number;
  tsDistIdentified: number;
  tsDistVacant: number;
  tsMandalIdentified: number;
  tsMandalPending: number;
  totalStates: number;
  totalDistricts: number;
  totalMandals: number;
  totalDistIdentified: number;
  totalDistVacant: number;
  totalMandalIdentified: number;
  totalMandalPending: number;
}

export function getLeadershipStats(districts: GeoDistrictRecord[]): LeadershipStats {
  const ap = districts.filter((d) => d.state === "AP");
  const ts = districts.filter((d) => d.state === "TS");

  const apDistricts = ap.length;
  const apMandals = ap.reduce((s, d) => s + d.mandals.length, 0);
  const apDistIdentified = ap.filter((d) => d.leaderIdentified).length;
  const apMandalIdentified = ap.reduce((s, d) => s + d.mandalLeadersIdentified, 0);

  const tsDistricts = ts.length;
  const tsMandals = ts.reduce((s, d) => s + d.mandals.length, 0);
  const tsDistIdentified = ts.filter((d) => d.leaderIdentified).length;
  const tsMandalIdentified = ts.reduce((s, d) => s + d.mandalLeadersIdentified, 0);

  return {
    apDistricts,
    apMandals,
    apDistIdentified,
    apDistVacant: apDistricts - apDistIdentified,
    apMandalIdentified,
    apMandalPending: apMandals - apMandalIdentified,
    tsDistricts,
    tsMandals,
    tsDistIdentified,
    tsDistVacant: tsDistricts - tsDistIdentified,
    tsMandalIdentified,
    tsMandalPending: tsMandals - tsMandalIdentified,
    totalStates: 2,
    totalDistricts: apDistricts + tsDistricts,
    totalMandals: apMandals + tsMandals,
    totalDistIdentified: apDistIdentified + tsDistIdentified,
    totalDistVacant: apDistricts - apDistIdentified + (tsDistricts - tsDistIdentified),
    totalMandalIdentified: apMandalIdentified + tsMandalIdentified,
    totalMandalPending: apMandals - apMandalIdentified + (tsMandals - tsMandalIdentified),
  };
}
