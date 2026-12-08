import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Same env files as Next.js (.env.local, .env), which drizzle-kit does not read itself.
loadEnvConfig(process.cwd());

// Migrations need a direct connection: the pooled one runs through PgBouncer.
// `generate` works without one; `migrate` and `studio` fail until `neon env pull` has run.
const url =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
});
