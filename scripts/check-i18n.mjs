import fs from "node:fs";

const src = fs.readFileSync("src/lib/i18n/dictionaries.ts", "utf8");
const enKeys = Array.from(src.matchAll(/^\s+([a-zA-Z0-9_]+):/gm)).map((m) => m[1]);
const half = enKeys.length / 2;
const enSet = new Set(enKeys.slice(0, half));
const teSet = new Set(enKeys.slice(half));

const missingInTe = [...enSet].filter((k) => !teSet.has(k));
const missingInEn = [...teSet].filter((k) => !enSet.has(k));

if (missingInTe.length > 0 || missingInEn.length > 0) {
  console.error("Missing in TE:", missingInTe);
  console.error("Missing in EN:", missingInEn);
  process.exit(1);
}

console.log(`i18n parity check PASSED: ${enSet.size} EN keys === ${teSet.size} TE keys (100% coverage).`);
