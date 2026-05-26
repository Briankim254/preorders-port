/**
 * Creates the first superadmin user.
 * Usage: npx tsx scripts/create-admin.ts <email> <password> [name]
 */

// dotenv must be called before any lib/* imports so the DB pool gets the right URL
import { config } from "dotenv";
config({ path: new URL("../.env.local", import.meta.url).pathname });

async function main() {
  // Dynamic imports run after config() has populated process.env
  const { db } = await import("../lib/db.js");
  const { auth } = await import("../lib/auth.js");
  const { user } = await import("../lib/schema/index.js");
  const { eq } = await import("drizzle-orm");

  const [, , email, password, name = "Super Admin"] = process.argv;

  if (!email || !password) {
    console.error("Usage: npx tsx scripts/create-admin.ts <email> <password> [name]");
    process.exit(1);
  }

  console.log(`Creating superadmin: ${email}`);

  const result = await auth.api.createUser({
    body: { email, password, name, role: "superadmin" as "admin" },
  });

  if (!result?.user) {
    console.error("Failed:", result);
    process.exit(1);
  }

  await db.update(user).set({ role: "superadmin" }).where(eq(user.id, result.user.id));

  console.log(`✓ Superadmin created  id: ${result.user.id}`);
  process.exit(0);
}

main().catch((err) => { console.error(err); process.exit(1); });
