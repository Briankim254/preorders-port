import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { bookingCarPasses, carPasses, orders } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const rows = await db
    .select({
      id: bookingCarPasses.id,
      passCode: carPasses.passCode,
      passStatus: carPasses.status,
      allocatedAt: bookingCarPasses.allocatedAt,
      usedAt: bookingCarPasses.usedAt,
      expiresAt: bookingCarPasses.expiresAt,
      orderNo: orders.orderNo,
      customerName: orders.customerName,
      phone: orders.phone,
    })
    .from(bookingCarPasses)
    .innerJoin(carPasses, eq(bookingCarPasses.carPassId, carPasses.id))
    .innerJoin(orders, eq(bookingCarPasses.orderId, orders.id))
    .orderBy(desc(bookingCarPasses.allocatedAt));

  return NextResponse.json(rows);
}
