import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orderPayments, orders } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const rows = await db
    .select({
      id: orderPayments.id,
      orderRef: orderPayments.orderRef,
      trxId: orderPayments.trxId,
      paymentStatusDesc: orderPayments.paymentStatusDesc,
      paymentTotal: orderPayments.paymentTotal,
      createdAt: orderPayments.createdAt,
      customerName: orders.customerName,
      email: orders.email,
      phone: orders.phone,
    })
    .from(orderPayments)
    .leftJoin(orders, eq(orderPayments.orderRef, orders.orderNo))
    .where(eq(orderPayments.paymentStatus, "failed"))
    .orderBy(desc(orderPayments.createdAt))
    .limit(100);

  return NextResponse.json(rows);
}
