import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { getSupabaseAdmin, isSupabaseEnabled } from "./supabase";
import {
  ABOUT_CONTENT,
  ACTIVITIES_LIST,
  ASPIRATION_CONTENT,
  HERO_CONTENT,
  JOURNEY_STAGES,
  LEADERSHIP_NETWORK_GROUPS,
  MISSION_CONTENT,
  REGION_CITIES,
  RETREAT_CONFIRMED,
  RETREAT_PENDING,
  SITE_META,
  VISION_CONTENT,
} from "@/data/siteContent";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";

let dbInstance: DatabaseSync | null = null;

function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath =
    process.env.DATABASE_PATH ||
    path.join(process.cwd(), "db", "mst-atlc.sqlite");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  const migrationPath = path.join(
    process.cwd(),
    "db",
    "migrations",
    "001_initial.sql"
  );
  const migrationSql = fs.readFileSync(migrationPath, "utf8");
  db.exec(migrationSql);

  const migration2Path = path.join(
    process.cwd(),
    "db",
    "migrations",
    "002_geo_leadership.sql"
  );
  if (fs.existsSync(migration2Path)) {
    db.exec(fs.readFileSync(migration2Path, "utf8"));
  }

  const migration3Applied = db
    .prepare("SELECT 1 FROM schema_migrations WHERE id = 3")
    .get();
  if (!migration3Applied) {
    const migration3Path = path.join(
      process.cwd(),
      "db",
      "migrations",
      "003_join_us_fields.sql"
    );
    if (fs.existsSync(migration3Path)) {
      try {
        db.exec(fs.readFileSync(migration3Path, "utf8"));
      } catch {
        // Columns may already exist
      }
      db.prepare(
        "INSERT OR IGNORE INTO schema_migrations (id, name, applied_at) VALUES (3, '003_join_us_fields.sql', ?)"
      ).run(new Date().toISOString());
    }
  }

  const migration4Applied = db
    .prepare("SELECT 1 FROM schema_migrations WHERE id = 4")
    .get();
  if (!migration4Applied) {
    const migration4Path = path.join(
      process.cwd(),
      "db",
      "migrations",
      "004_approved_leaders.sql"
    );
    if (fs.existsSync(migration4Path)) {
      try {
        db.exec(fs.readFileSync(migration4Path, "utf8"));
      } catch {
        // Columns may already exist
      }
      db.prepare(
        "INSERT OR IGNORE INTO schema_migrations (id, name, applied_at) VALUES (4, '004_approved_leaders.sql', ?)"
      ).run(new Date().toISOString());
    }
  }

  const now = new Date().toISOString();
  db.prepare(
    "INSERT OR IGNORE INTO schema_migrations (id, name, applied_at) VALUES (1, '001_initial.sql', ?)"
  ).run(now);
  db.prepare(
    "INSERT OR IGNORE INTO schema_migrations (id, name, applied_at) VALUES (2, '002_geo_leadership.sql', ?)"
  ).run(now);

  seedInitialData(db, now);
  dbInstance = db;
  return db;
}

function seedInitialData(db: DatabaseSync, now: string) {
  // 1. Seed initial Owner admin ONLY from environment variables (never hardcoded)
  const adminCount = db
    .prepare("SELECT COUNT(*) as count FROM admins")
    .get() as { count: number };

  if (
    adminCount.count === 0 &&
    process.env.ADMIN_SEED_EMAIL &&
    process.env.ADMIN_SEED_PASSWORD
  ) {
    db.prepare(
      `INSERT INTO admins (id, email, name, password_hash, role, is_active, created_at)
       VALUES (?, ?, ?, ?, 'owner', 1, ?)`
    ).run(
      crypto.randomUUID(),
      process.env.ADMIN_SEED_EMAIL.trim().toLowerCase(),
      process.env.ADMIN_SEED_NAME || "Initiative Owner",
      hashPasswordSync(process.env.ADMIN_SEED_PASSWORD),
      now
    );
  }

  // 2. Seed Site Sections if empty
  const sectionCount = db
    .prepare("SELECT COUNT(*) as count FROM site_sections")
    .get() as { count: number };

  if (sectionCount.count === 0) {
    const defaultSections = [
      {
        id: "hero",
        title: "Home / Hero",
        data: {
          headline: HERO_CONTENT.mainHeadline,
          supporting: HERO_CONTENT.supportingHeadline,
          description: HERO_CONTENT.description,
          closing: HERO_CONTENT.closingStatement,
        },
      },
      {
        id: "vision",
        title: "Our Vision",
        data: {
          heading: VISION_CONTENT.heading,
          primaryStatement: VISION_CONTENT.primaryStatement,
          supportingParagraphs: VISION_CONTENT.supportingParagraphs,
        },
      },
      {
        id: "mission",
        title: "Our Mission",
        data: {
          heading: MISSION_CONTENT.heading,
          intro: MISSION_CONTENT.intro,
          objectives: MISSION_CONTENT.objectives,
        },
      },
      {
        id: "aspiration",
        title: "Our Long-Term Aspiration",
        data: {
          heading: ASPIRATION_CONTENT.heading,
          intro: ASPIRATION_CONTENT.intro,
          aspirations: ASPIRATION_CONTENT.aspirations,
          concludingStatement: ASPIRATION_CONTENT.concludingStatement,
        },
      },
      {
        id: "about",
        title: "About APTLC",
        data: {
          heading: ABOUT_CONTENT.heading,
          paragraphs: ABOUT_CONTENT.paragraphs,
          beliefHeading: ABOUT_CONTENT.beliefHeading,
          beliefStatement: ABOUT_CONTENT.beliefStatement,
          commitmentParagraph: ABOUT_CONTENT.commitmentParagraph,
        },
      },
      {
        id: "activities",
        title: "Activities & Experience",
        data: {
          eyebrow: "Activities & Experience",
          heading: "Designed for connection, not lectures",
          description:
            "A balanced blend of warm welcomes, shared outdoor moments, practical peer learning, and forward-looking conversations.",
          items: ACTIVITIES_LIST,
        },
      },
      {
        id: "journey",
        title: "The Future Journey",
        data: {
          eyebrow: "The Future Journey",
          heading: "Four stages of collective growth",
          description:
            "From the completed MST Leadership Connect – Get Together at RB Resorts, Chirala (7–9 December) to an enduring two-state leadership network.",
          stages: JOURNEY_STAGES,
        },
      },
      {
        id: "contact",
        title: "Contact & Footer",
        data: {
          eyebrow: "Contact",
          heading: "Official communication channel",
          description: `For enquiries related to APTLC or MST Leadership Connect – Get Together, please contact ${SITE_META.officialEmail}.`,
        },
      },
    ];

    const insertSection = db.prepare(
      `INSERT INTO site_sections (id, title, draft_json, published_json, status, is_visible, updated_at, updated_by)
       VALUES (?, ?, ?, ?, 'published', 1, ?, 'system')`
    );
    for (const s of defaultSections) {
      const json = JSON.stringify(s.data);
      insertSection.run(s.id, s.title, json, json, now);
    }
  }

  // 3. Seed Retreat Items
  const retreatCount = db
    .prepare("SELECT COUNT(*) as count FROM retreat_items")
    .get() as { count: number };

  if (retreatCount.count === 0) {
    const insertRetreat = db.prepare(
      `INSERT INTO retreat_items (id, label, value, status, sort_order, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    let order = 1;
    for (const item of RETREAT_CONFIRMED) {
      insertRetreat.run(`confirmed_${order}`, item.label, item.value, "confirmed", order++, now);
    }
    for (const item of RETREAT_PENDING) {
      insertRetreat.run(`pending_${order}`, item.label, item.value, "pending", order++, now);
    }
  }

  // 4. Seed Leadership Network Nodes
  const networkCount = db
    .prepare("SELECT COUNT(*) as count FROM leadership_nodes")
    .get() as { count: number };

  if (networkCount.count === 0) {
    const insertNode = db.prepare(
      `INSERT INTO leadership_nodes (id, title, role_type, description, items_json, sort_order, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    LEADERSHIP_NETWORK_GROUPS.forEach((g, idx) => {
      insertNode.run(
        g.id,
        g.title,
        g.roleType,
        g.description,
        JSON.stringify(g.items),
        idx + 1,
        now
      );
    });
  }

  // 5. Seed Regional Cities
  const cityCount = db
    .prepare("SELECT COUNT(*) as count FROM region_cities")
    .get() as { count: number };

  if (cityCount.count === 0) {
    const insertCity = db.prepare(
      `INSERT INTO region_cities (id, name, state, x, y, note, is_visible, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
    );
    for (const c of REGION_CITIES) {
      insertCity.run(c.id, c.name, c.state, c.x, c.y, c.note, now);
    }
  }

  // 6. Seed Default Settings
  const settingsCount = db
    .prepare("SELECT COUNT(*) as count FROM site_settings")
    .get() as { count: number };

  if (settingsCount.count === 0) {
    const insertSetting = db.prepare(
      `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)`
    );
    const defaults: Record<string, string> = {
      eoi_enabled: "true",
      verified_email: SITE_META.officialEmail,
      verified_phone: "",
      verified_whatsapp: "",
      retention_days: "180",
      conceptual_disclaimer: SITE_META.conceptualDisclaimer,
    };
    for (const [k, v] of Object.entries(defaults)) {
      insertSetting.run(k, v, now);
    }
  }

  // 7. Seed 61 Geo Districts (28 AP + 33 TS) with 0 fabricated leadership counts
  const geoCount = db
    .prepare("SELECT COUNT(*) as count FROM geo_districts")
    .get() as { count: number };

  if (geoCount.count === 0) {
    const insertGeo = db.prepare(
      `INSERT INTO geo_districts (
        id, state, zone, zone_te, name, name_te, hq, mandals_json,
        leader_identified, mandal_leaders_identified, approval_status, is_visible, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'approved', 1, ?, 'system')`
    );
    for (const d of GEO_DISTRICTS_SEED) {
      insertGeo.run(
        d.id,
        d.state,
        d.zone,
        d.zoneTe,
        d.name,
        d.nameTe,
        d.hq,
        JSON.stringify(d.mandals),
        now
      );
    }
  }
}

export async function logAudit(actorEmail: string, action: string, target: string) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  try {
    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      await sb.from("audit_logs").insert({
        id,
        actor_email: actorEmail,
        action,
        target,
        created_at: createdAt,
      });
      return;
    }
    const db = getDb();
    db.prepare(
      `INSERT INTO audit_logs (id, actor_email, action, target, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(id, actorEmail, action, target, createdAt);
  } catch {
    // Audit logging must never break primary mutations
  }
}
