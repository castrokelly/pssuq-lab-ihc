import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { getPool } from "../src/server/db.ts";

const pool = getPool();
const client = await pool.connect();
try {
  const mode = process.argv[2];
  if (mode === "check") {
    const { rows } = await client.query("SELECT current_database() AS database, version() AS version");
    console.log(rows[0]);
  } else if (mode === "apply") {
    const directory = new URL("../db/migrations/", import.meta.url);
    const files = (await readdir(directory)).filter((name) => /^\d{3}_[a-z0-9_]+\.sql$/.test(name)).sort();
    await client.query("BEGIN");
    // All versions share one lock so simultaneous processes apply each migration once.
    await client.query("SELECT pg_advisory_xact_lock(50435355)");
    await client.query("CREATE TABLE IF NOT EXISTS schema_migration (id text PRIMARY KEY, sha256 text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())");
    const messages = [];
    for (const file of files) {
      const id = file.slice(0, -4);
      const sql = await readFile(new URL(file, directory), "utf8");
      const sha = createHash("sha256").update(sql).digest("hex");
      const existing = await client.query("SELECT sha256 FROM schema_migration WHERE id = $1", [id]);
      if (existing.rows.length) {
        if (existing.rows[0].sha256 !== sha) throw new Error(`Migração ${id} difere do arquivo aplicado; crie nova migração.`);
        messages.push(`Migração ${id} já aplicada.`);
        continue;
      }
      await client.query(sql);
      await client.query("INSERT INTO schema_migration (id, sha256) VALUES ($1, $2)", [id, sha]);
      messages.push(`Migração ${id} aplicada.`);
    }
    await client.query("COMMIT");
    for (const message of messages) console.log(message);
  } else {
    throw new Error("Use: node --env-file=.env scripts/db.mjs apply|check");
  }
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
