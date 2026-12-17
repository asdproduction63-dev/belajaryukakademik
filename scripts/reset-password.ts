/**
 * Gives an account a new random password and unlocks it. For when the only
 * admin is locked out; otherwise use Pengguna in the admin panel.
 *   npm run user:reset-password -- nama@email.com
 */
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { users } from "../src/db/schema";
import { generatePassword } from "../src/lib/auth/password";
import { setPassword } from "../src/lib/auth/set-password";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Tulis emailnya: npm run user:reset-password -- nama@email.com");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diatur. Jalankan `neon env pull`.");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const db = drizzle(pool);
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (!user) throw new Error(`Tidak ada akun dengan email ${email}.`);
    const password = generatePassword();
    await setPassword(db, user.id, password);
    console.log(`Kata sandi baru untuk ${email}: ${password}`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
