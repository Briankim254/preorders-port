import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  orders,
  orderItems,
  orderPayments,
  products,
  bookingCarPasses,
  carPasses,
  vipTablesInventory,
} from "@/lib/schema";
import { eq, and } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderNo: string }> }
) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { orderNo } = await params;

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNo, orderNo))
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const [items, payments, carPassAllocs, childOrders] = await Promise.all([
    db
      .select({
        id: orderItems.id,
        productId: orderItems.productId,
        quantity: orderItems.quantity,
        price: orderItems.price,
        productName: products.name,
        productSlug: products.slug,
      })
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id)),

    db
      .select()
      .from(orderPayments)
      .where(eq(orderPayments.orderRef, order.orderNo)),

    db
      .select({
        id: bookingCarPasses.id,
        passCode: carPasses.passCode,
        status: carPasses.status,
        allocatedAt: bookingCarPasses.allocatedAt,
        usedAt: bookingCarPasses.usedAt,
        expiresAt: bookingCarPasses.expiresAt,
      })
      .from(bookingCarPasses)
      .innerJoin(carPasses, eq(bookingCarPasses.carPassId, carPasses.id))
      .where(eq(bookingCarPasses.orderId, order.id)),

    order.isParent
      ? db.select().from(orders).where(eq(orders.parentOrderId, order.id))
      : Promise.resolve([]),
  ]);

  let tableInfo = null;
  if (order.tableCode) {
    const [t] = await db
      .select()
      .from(vipTablesInventory)
      .where(eq(vipTablesInventory.tableCode, order.tableCode))
      .limit(1);
    tableInfo = t ?? null;
  }

  return NextResponse.json({
    order,
    items,
    payments,
    carPasses: carPassAllocs,
    tableInfo,
    childOrders,
  });
}
