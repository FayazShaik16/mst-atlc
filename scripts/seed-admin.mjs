import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

const email = process.env.ADMIN_SEED_EMAIL || process.argv[2];
const password = process.env.ADMIN_SEED_PASSWORD || process.argv[3];
const name = process.env.ADMIN_SEED_NAME || "Initiative Owner";

if (!email || !password) {
  console.error(
    "Usage: ADMIN_SEED_EMAIL=owner@example.com ADMIN_SEED_PASSWORD=... node scripts/seed-admin.mjs"
  );
  process.exit(1);
}

const dbPath =
  process.env.DATABASE_PATH || path.join(process.cwd(), "db", "mst-atlc.sqlite");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
const migrationPath = path.join(
  process.cwd(),
  "db",
  "migrations",
  "001_initial.sql"
);
db.exec(fs.readFileSync(migrationPath, "utf8"));

const salt = crypto.randomBytes(16).toString("hex");
const derived = crypto.scryptSync(password, salt, 64).toString("hex");
const passwordHash = `${salt}:${derived}`;
const now = new Date().toISOString();

db.prepare(
  `INSERT INTO admins (id, email, name, password_hash, role, is_active, created_at)
   VALUES (?, ?, ?, ?, 'owner', 1, ?)
   ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, is_active = 1`
).run(crypto.randomUUID(), email.trim().toLowerCase(), name, passwordHash, now);

console.log(`Owner admin provisioned for ${email.trim().toLowerCase()}`);
