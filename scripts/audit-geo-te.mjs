import fs from "node:fs";

const geoRaw = fs.readFileSync("src/data/geoDistricts.ts", "utf8");
const mandalRaw = fs.readFileSync("src/data/mandalsTe.ts", "utf8");

const geoMatch = geoRaw.match(/GEO_DISTRICTS_SEED[^=]*=\s*(\[[\s\S]*\]);/);
const mandalMatch = mandalRaw.match(/export const MANDAL_TE_MAP: Record<string, string> = (\{[\s\S]*?\n\});/);
const hqMatch = mandalRaw.match(/export const HQ_TE_MAP: Record<string, string> = (\{[\s\S]*?\n\});/);

if (!geoMatch || !mandalMatch || !hqMatch) {
  console.error("Failed to parse geoDistricts.ts or mandalsTe.ts");
  process.exit(1);
}

const districts = new Function(`return ${geoMatch[1]}`)();
const mandalMap = new Function(`return ${mandalMatch[1]}`)();
const hqMap = new Function(`return ${hqMatch[1]}`)();

const errors = [];
const seenIds = new Set();

for (const d of districts) {
  if (seenIds.has(d.id)) errors.push(`Duplicate district ID: ${d.id}`);
  seenIds.add(d.id);
  if (!d.nameTe || !/[\u0C00-\u0C7F]/.test(d.nameTe)) {
    errors.push(`Missing/invalid Telugu name for district ${d.id} (${d.name})`);
  }
  if (!hqMap[d.hq] || !/[\u0C00-\u0C7F]/.test(hqMap[d.hq])) {
    errors.push(`Missing/invalid Telugu HQ for ${d.id} (${d.hq})`);
  }
  for (const m of d.mandals) {
    const te = mandalMap[m];
    if (!te || !/[\u0C00-\u0C7F]/.test(te)) {
      errors.push(`Missing Telugu mandal: ${m} (district ${d.id})`);
    } else if (/[A-Za-z]/.test(te)) {
      errors.push(`Latin characters in Telugu mandal ${m}: ${te}`);
    } else if (/న్డ|న్ట|మ్ప|మ్బ|ురమ$|పురమ$/.test(te)) {
      errors.push(`Suspicious machine transliteration in ${m}: ${te}`);
    }
  }
}

if (errors.length > 0) {
  console.error("Geo Telugu audit FAILED:", errors.slice(0, 20));
  process.exit(1);
}

console.log(
  `Geo Telugu audit PASSED: ${districts.length} districts, ${Object.keys(hqMap).length} HQs, ${Object.keys(mandalMap).length} mandals verified.`
);
