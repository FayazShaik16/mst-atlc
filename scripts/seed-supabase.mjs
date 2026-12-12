import crypto from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.ADMIN_SEED_EMAIL;
const password = process.env.ADMIN_SEED_PASSWORD;
const name = process.env.ADMIN_SEED_NAME || "Initiative Owner";

if (!url || !key) {
  console.error("Error: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function run() {
  // 1. Seed Owner Admin if provided
  if (email && password) {
    const { error } = await supabase.from("admins").upsert(
      {
        id: crypto.randomUUID(),
        email: email.trim().toLowerCase(),
        name,
        password_hash: hashPassword(password),
        role: "owner",
        is_active: true,
      },
      { onConflict: "email" }
    );
    if (error) throw error;
    console.log("Seeded Owner Admin:", email.trim().toLowerCase());
  }

  // 2. Seed 61 Geo Districts
  const tsSrc = fs.readFileSync("src/data/geoDistricts.ts", "utf8");
  const match = tsSrc.match(/GEO_DISTRICTS_SEED: GeoDistrictSeed\[\] = (\[[\s\S]*\]);/);
  const districts = JSON.parse(match[1]);

  const geoRows = districts.map((d) => ({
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
    approval_status: "approved",
    is_visible: true,
    updated_by: "seed",
  }));

  const { error: geoErr } = await supabase
    .from("geo_districts")
    .upsert(geoRows, { onConflict: "id" });
  if (geoErr) throw geoErr;
  console.log(`Seeded ${geoRows.length} AP & Telangana districts into Supabase.`);

  // 3. Seed Default Settings
  const settings = [
    { key: "eoi_enabled", value: "true" },
    { key: "verified_email", value: "" },
    { key: "verified_phone", value: "" },
    { key: "verified_whatsapp", value: "" },
    { key: "retention_days", value: "180" },
  ];
  const { error: setErr } = await supabase
    .from("site_settings")
    .upsert(settings, { onConflict: "key" });
  if (setErr) throw setErr;
  console.log("Seeded default site_settings into Supabase.");
}

run().catch((e) => {
  console.error("Supabase seed failed:", e);
  process.exit(1);
});
