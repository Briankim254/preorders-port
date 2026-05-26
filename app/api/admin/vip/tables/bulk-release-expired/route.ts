import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { vipTablesInventory, orders, adminAuditLog } from "@/lib/schema";
import { eq, inArray, and, isNotNull, sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  // Find reserved tables whose linked order is cancelled
  const reservedTables = await db
    .select({ id: vipTablesInventory.id, reservedByOrder: vipTablesInventory.reservedByOrder })
    .from(vipTablesInventory)
    .where(eq(vipTablesInventory.status, "reserved"));

  const orderIds = reservedTables
    .map((t) => t.reservedByOrder)
    .filter((id): id is number => id != null);

  if (!orderIds.length) return NextResponse.json({ released: 0 });

  const cancelledOrders = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(inArray(orders.id, orderIds), eq(orders.orderStatus, "cancelled")));

  const cancelledIds = new Set(cancelledOrders.map((o) => o.id));
  const toRelease = reservedTables
    .filter((t) => t.reservedByOrder && cancelledIds.has(t.reservedByOrder))
    .map((t) => t.id);

  if (!toRelease.length) return NextResponse.json({ released: 0 });

  await db
    .update(vipTablesInventory)
    .set({ status: "available", reservedByOrder: null, reservedAt: null })
    .where(inArray(vipTablesInventory.id, toRelease));

  await db.insert(adminAuditLog).values({
    adminUserId: authResult.session.user.id,
    action: "bulk_release_tables",
    resourceType: "vip_table",
    newValue: { released: toRelease.length, tableIds: toRelease },
  });

  return NextResponse.json({ released: toRelease.length });
}
