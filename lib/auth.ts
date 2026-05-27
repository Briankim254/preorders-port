import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "./db";
import { dash } from "@better-auth/infra";
import * as schema from "./schema";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: process.env.BETTER_AUTH_TRUSTED_ORIGINS
    ? process.env.BETTER_AUTH_TRUSTED_ORIGINS.split(",")
    : [],
  database: drizzleAdapter(db, {
    provider: "mysql",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  plugins: [
    dash(),
    admin({
      defaultRole: "staff",
    }),
  ],
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;

type Role = "superadmin" | "admin" | "staff";
const roleRank: Record<Role, number> = { staff: 0, admin: 1, superadmin: 2 };

export async function requireRole(
  headers: Headers,
  minRole: Role,
): Promise<{ session: Session } | { error: string; status: number }> {
  const session = await auth.api.getSession({ headers });
  if (!session) return { error: "Unauthorized", status: 401 };
  const userRole = (session.user as { role?: Role }).role ?? "staff";
  if (roleRank[userRole] < roleRank[minRole]) {
    return { error: "Forbidden", status: 403 };
  }
  return { session };
}
