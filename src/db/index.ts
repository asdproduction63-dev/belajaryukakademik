import "server-only";

import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL belum diatur. Jalankan `neon env pull` untuk mengisinya di .env.local.",
  );
}

/**
 * Neon Postgres over its pooled connection (DATABASE_URL, the "-pooler" host).
 * attachDatabasePool lets Vercel Fluid compute close idle clients before a
 * function instance is suspended; outside Vercel it does nothing.
 */
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
