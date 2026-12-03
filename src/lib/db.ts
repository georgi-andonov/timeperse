import { Pool } from "pg";

// One connection pool per server process.
// Like a connection pool in an app server: opening a PostgreSQL connection is
// expensive (a new backend process), so we keep a few open and reuse them.
// In development, Next.js reloads modules on every change, so we park the pool
// on globalThis to avoid leaking a new pool (and new connections) each reload.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10, // upper bound on connections this process may hold
    idleTimeoutMillis: 30_000,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;
