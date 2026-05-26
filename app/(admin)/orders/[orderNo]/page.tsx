import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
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
import { eq } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { OrderDetailClient } from "./order-detail-client";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNo, orderNo))
    .limit(1);

  if (!order) notFound();

  const [items, payments, carPassAllocs, childOrders] = await Promise.all([
    db
      .select({
        id: orderItems.id,
        quantity: orderItems.quantity,
        price: orderItems.price,
        productName: products.name,
      })
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id)),
    db.select().from(orderPayments).where(eq(orderPayments.orderRef, order.orderNo)),
    db
      .select({
        passCode: carPasses.passCode,
        status: carPasses.status,
        allocatedAt: bookingCarPasses.allocatedAt,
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

  return (
    <PageTransition>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center gap-3">
          <Link
            href="/orders"
            className="p-1.5 rounded-md hover:bg-accent transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold font-mono">{order.orderNo}</h1>
            <p className="text-sm text-muted-foreground">Order detail</p>
          </div>
        </div>

        <OrderDetailClient
          order={{
            ...order,
            total: order.total ? parseFloat(order.total) : null,
          }}
          items={items.map((i) => ({
            ...i,
            price: i.price ? parseFloat(i.price) : null,
          }))}
          payments={payments.map((p) => ({
            ...p,
            paymentTotal: p.paymentTotal ? parseFloat(p.paymentTotal) : null,
          }))}
          carPasses={carPassAllocs}
          tableInfo={tableInfo}
          childOrders={childOrders.map((c) => ({
            ...c,
            total: c.total ? parseFloat(c.total) : null,
          }))}
        />
      </div>
    </PageTransition>
  );
}
