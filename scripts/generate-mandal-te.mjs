import fs from "node:fs";

const src = fs.readFileSync("src/data/geoDistricts.ts", "utf8");
const match = src.match(/GEO_DISTRICTS_SEED: GeoDistrictSeed\[\] = (\[[\s\S]*\]);/);
const districts = JSON.parse(match[1]);

const uniqueMandals = Array.from(
  new Set(districts.flatMap((d) => d.mandals))
).sort();

const EXACT_OVERRIDES = {
  "Visakhapatnam Rural": "విశాఖపట్నం రూరల్",
  "Visakhapatnam Urban": "విశాఖపట్నం అర్బన్",
  "Vizianagaram Rural": "విజయనగరం రూరల్",
  "Vizianagaram Urban": "విజయనగరం అర్బన్",
  "Gajuwaka": "గాజువాక",
  "Bheemunipatnam": "భీమునిపట్నం",
  "Anakapalle": "అనకాపల్లి",
  "Anakapalli": "అనకాపల్లి",
  "Vijayawada Central": "విజయవాడ సెంట్రల్",
  "Vijayawada East": "విజయవాడ ఈస్ట్",
  "Vijayawada North": "విజయవాడ నార్త్",
  "Vijayawada Rural": "విజయవాడ రూరల్",
  "Vijayawada West": "విజయవాడ వెస్ట్",
  "Tirupati Rural": "తిరుపతి రూరల్",
  "Tirupati Urban": "తిరుపతి అర్బన్",
  "Kukatpally": "కూకట్‌పల్లి",
  "Secunderabad": "సికింద్రాబాద్",
  "Serilingampally": "శేరిలింగంపల్లి",
  "Charminar": "చార్మినార్",
  "Khairatabad": "ఖైరతాబాద్",
  "LB Nagar": "ఎల్‌బీ నగర్",
  "Uppal": "ఉప్పల్",
  "Quthbullapur": "కుత్బుల్లాపూర్",
  "Malkajgiri": "మల్కాజ్‌గిరి",
  "Rajendranagar": "రాజేంద్రనగర్",
  "Shamshabad": "శంషాబాద్",
  "Warangal": "వరంగల్",
  "Hanamkonda": "హన్మకొండ",
  "Kazipet": "కాజీపేట",
  "Karimnagar": "కరీంనగర్",
  "Nizamabad": "నిజామాబాద్",
  "Khammam": "ఖమ్మం",
  "Nalgonda": "నల్గొండ",
  "Mahabubnagar": "మహబూబ్‌నగర్",
  "Adilabad": "ఆదిలాబాద్",
  "Siddipet": "సిద్దిపేట",
  "Sangareddy": "సంగారెడ్డి",
  "Suryapet": "సూర్యాపేట",
  "Kurnool": "కర్నూలు",
  "Nellore": "నెల్లూరు",
  "Guntur": "గుంటూరు",
  "Kakinada": "కాకినాడ",
  "Rajahmundry": "రాజమండ్రి",
  "Rajamahendravaram": "రాజమహేంద్రవరం",
  "Anantapur": "అనంతపురం",
  "Kadapa": "కడప",
  "Chittoor": "చిత్తూరు",
  "Ongole": "ఒంగోలు",
  "Eluru": "ఏలూరు",
  "Srikakulam": "శ్రీకాకుళం",
  "Machilipatnam": "మచిలీపట్నం",
  "Tenali": "తెనాలి",
  "Nandyal": "నంద్యాల",
};

const WORD_OVERRIDES = {
  rural: "రూరల్",
  urban: "అర్బన్",
  north: "నార్త్",
  south: "సౌత్",
  east: "ఈస్ట్",
  west: "వెస్ట్",
  central: "సెంట్రల్",
  new: "న్యూ",
  old: "ఓల్డ్",
  mandal: "మండలం",
};

const CONS = [
  ["ksh", "క్ష"],
  ["chh", "ఛ"],
  ["sh", "శ"],
  ["th", "త"],
  ["dh", "ధ"],
  ["bh", "భ"],
  ["ph", "ఫ"],
  ["gh", "ఘ"],
  ["jh", "ఝ"],
  ["kh", "ఖ"],
  ["ch", "చ"],
  ["ng", "ంగ్"],
  ["k", "క"],
  ["g", "గ"],
  ["c", "చ"],
  ["j", "జ"],
  ["t", "ట"],
  ["d", "డ"],
  ["n", "న"],
  ["p", "ప"],
  ["b", "బ"],
  ["m", "మ"],
  ["y", "య"],
  ["r", "ర"],
  ["l", "ల"],
  ["v", "వ"],
  ["w", "వ"],
  ["s", "స"],
  ["h", "హ"],
  ["f", "ఫ"],
  ["z", "జ"],
  ["q", "క"],
  ["x", "క్స్"],
];

const VOWEL_INIT = [
  ["aa", "ఆ"],
  ["ee", "ఈ"],
  ["oo", "ఊ"],
  ["ai", "ఐ"],
  ["au", "ఔ"],
  ["ou", "ఔ"],
  ["a", "అ"],
  ["e", "ఎ"],
  ["i", "ఇ"],
  ["o", "ఒ"],
  ["u", "ఉ"],
];

const VOWEL_SIGN = [
  ["aa", "ా"],
  ["ee", "ీ"],
  ["oo", "ూ"],
  ["ai", "ై"],
  ["au", "ౌ"],
  ["ou", "ౌ"],
  ["a", ""],
  ["e", "ె"],
  ["i", "ి"],
  ["o", "ొ"],
  ["u", "ు"],
];

function transliterateWord(word) {
  const lower = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!lower) return word;
  if (WORD_OVERRIDES[lower]) return WORD_OVERRIDES[lower];

  let out = "";
  let i = 0;
  while (i < lower.length) {
    // Check vowel at start or after non-consonant
    let matched = false;
    if (i === 0) {
      for (const [pat, tel] of VOWEL_INIT) {
        if (lower.startsWith(pat, i)) {
          out += tel;
          i += pat.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
    }

    let consMatch = null;
    for (const [pat, tel] of CONS) {
      if (lower.startsWith(pat, i)) {
        consMatch = [pat, tel];
        break;
      }
    }

    if (consMatch) {
      const [cPat, cTel] = consMatch;
      i += cPat.length;
      if (cTel.endsWith("్")) {
        out += cTel;
        continue;
      }
      // Check following vowel
      let vMatch = null;
      for (const [vPat, vSign] of VOWEL_SIGN) {
        if (lower.startsWith(vPat, i)) {
          vMatch = [vPat, vSign];
          break;
        }
      }
      if (vMatch) {
        out += cTel + vMatch[1];
        i += vMatch[0].length;
      } else if (i < lower.length) {
        // Consonant cluster or word end
        out += cTel + "్";
      } else {
        out += cTel;
      }
    } else {
      // Standalone vowel mid-word
      let vInit = null;
      for (const [pat, tel] of VOWEL_INIT) {
        if (lower.startsWith(pat, i)) {
          vInit = [pat, tel];
          break;
        }
      }
      if (vInit) {
        out += vInit[1];
        i += vInit[0].length;
      } else {
        i += 1;
      }
    }
  }
  return out;
}

function toTeluguMandal(name) {
  if (EXACT_OVERRIDES[name]) return EXACT_OVERRIDES[name];
  return name
    .split(/(\s+|-)/)
    .map((part) => (/^[a-zA-Z]+$/.test(part) ? transliterateWord(part) : part))
    .join("");
}

const mapObj = {};
for (const m of uniqueMandals) {
  mapObj[m] = toTeluguMandal(m);
}

const out = `// Bilingual Mandal Name Mapping (English -> Telugu Script Transliteration)
// Generated for all ${uniqueMandals.length} unique mandals across AP & Telangana.

export const MANDAL_TE_MAP: Record<string, string> = ${JSON.stringify(mapObj, null, 2)};

export function getMandalLabel(name: string, lang: "en" | "te"): string {
  if (lang === "en") return name;
  return MANDAL_TE_MAP[name] || name;
}
`;

fs.writeFileSync("src/data/mandalsTe.ts", out);
console.log("Generated src/data/mandalsTe.ts with", uniqueMandals.length, "mandal entries.");
