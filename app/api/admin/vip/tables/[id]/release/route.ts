import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { vipTablesInventory, adminAuditLog } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { id } = await params;

  await db
    .update(vipTablesInventory)
    .set({ status: "available", reservedByOrder: null, reservedAt: null })
    .where(eq(vipTablesInventory.id, parseInt(id)));

  await db.insert(adminAuditLog).values({
    adminUserId: authResult.session.user.id,
    action: "release_table",
    resourceType: "vip_table",
    resourceId: id,
  });

  return NextResponse.json({ ok: true });
}
