// Minimal, transparent migration runner (Flyway-style naming: V001__name.sql).
//
// - Applies db/migrations/*.sql in version order.
// - Records each applied file in schema_migrations with a checksum.
// - Each migration runs in its own transaction: all or nothing.
// - Refuses to run if an already-applied file was edited (checksum mismatch):
//   applied migrations are history and must never change; write a new one.
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const dir = path.resolve("db/migrations");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version     text PRIMARY KEY,
      filename    text        NOT NULL,
      checksum    text        NOT NULL,
      applied_at  timestamptz NOT NULL DEFAULT now()
    )`);

  const applied = new Map(
    (await client.query("SELECT version, checksum FROM schema_migrations")).rows
      .map((r) => [r.version, r.checksum]),
  );

  const files = (await readdir(dir)).filter((f) => /^V\d+__.+\.sql$/.test(f)).sort();

  for (const file of files) {
    const version = file.split("__")[0];
    const sql = await readFile(path.join(dir, file), "utf8");
    const checksum = createHash("sha256").update(sql).digest("hex");

    if (applied.has(version)) {
      if (applied.get(version) !== checksum) {
        throw new Error(`${file} was modified after being applied. Create a new migration instead.`);
      }
      console.log(`  skip   ${file}`);
      continue;
    }

    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (version, filename, checksum) VALUES ($1, $2, $3)",
        [version, file, checksum],
      );
      await client.query("COMMIT");
      console.log(`  apply  ${file}`);
    } catch (err) {
      await client.query("ROLLBACK");
      throw new Error(`${file} failed and was rolled back: ${err.message}`);
    }
  }
  console.log("Migrations up to date.");
} finally {
  await client.end();
}
