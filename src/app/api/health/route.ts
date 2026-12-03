import { connection } from "next/server";
import { pool } from "@/lib/db";

// GET /api/health — proves the app can reach the database.
// Returns 200 with DB details when healthy, 503 when the database is unreachable.
export async function GET() {
  await connection(); // always run at request time, never prerender at build

  try {
    const { rows } = await pool.query<{
      server_time: Date;
      db_timezone: string;
      version: string;
      migrations: number;
    }>(`
      SELECT now()                         AS server_time,
             current_setting('TimeZone')   AS db_timezone,
             split_part(version(), ' ', 2) AS version,
             (SELECT count(*)::int FROM schema_migrations) AS migrations
    `);
    return Response.json({ status: "ok", database: rows[0] });
  } catch (err) {
    console.error("health check failed", err);
    return Response.json(
      { status: "error", message: "database unreachable" },
      { status: 503 },
    );
  }
}
