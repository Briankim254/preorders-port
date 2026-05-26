import { db } from "@/lib/db";
import { user } from "@/lib/schema";
import { desc } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { UsersClient } from "./users-client";

export const metadata = { title: "Users — B&W Admin" };

export default async function UsersPage() {
  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      banReason: user.banReason,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt));

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Admin console access — superadmin only</p>
        </div>
        <UsersClient
          initialData={users.map((u) => ({
            ...u,
            role: u.role ?? "staff",
            banned: u.banned ?? false,
          }))}
        />
      </div>
    </PageTransition>
  );
}
