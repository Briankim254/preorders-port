import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, orderPayments, customerWaitlist, vipTablesInventory } from "@/lib/schema";
import { sql, and, gte } from "drizzle-orm";

function startOf(unit: "day" | "week" | "month"): Date {
  const now = new Date();
  if (unit === "day") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (unit === "week") {
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.getFullYear(), now.getMonth(), diff);
  }
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const [
    totalOrders,
    todayOrders,
    weekOrders,
    monthOrders,
    totalRevenue,
    todayRevenue,
    weekRevenue,
    monthRevenue,
    ordersByStatus,
    waitlistCount,
    vipTableStats,
  ] = await Promise.all([
    db.$count(orders),
    db.$count(orders, gte(orders.createdAt, startOf("day"))),
    db.$count(orders, gte(orders.createdAt, startOf("week"))),
    db.$count(orders, gte(orders.createdAt, startOf("month"))),
    db
      .select({ total: sql<string>`COALESCE(SUM(payment_total), 0)` })
      .from(orderPayments)
      .where(sql`payment_status = 'success'`)
      .then((r) => r[0]?.total ?? "0"),
    db
      .select({ total: sql<string>`COALESCE(SUM(payment_total), 0)` })
      .from(orderPayments)
      .where(and(sql`payment_status = 'success'`, gte(orderPayments.createdAt, startOf("day"))))
      .then((r) => r[0]?.total ?? "0"),
    db
      .select({ total: sql<string>`COALESCE(SUM(payment_total), 0)` })
      .from(orderPayments)
      .where(and(sql`payment_status = 'success'`, gte(orderPayments.createdAt, startOf("week"))))
      .then((r) => r[0]?.total ?? "0"),
    db
      .select({ total: sql<string>`COALESCE(SUM(payment_total), 0)` })
      .from(orderPayments)
      .where(and(sql`payment_status = 'success'`, gte(orderPayments.createdAt, startOf("month"))))
      .then((r) => r[0]?.total ?? "0"),
    db
      .select({
        status: orders.orderStatus,
        count: sql<number>`COUNT(*)`,
      })
      .from(orders)
      .groupBy(orders.orderStatus),
    db.$count(customerWaitlist),
    db
      .select({
        status: vipTablesInventory.status,
        count: sql<number>`COUNT(*)`,
      })
      .from(vipTablesInventory)
      .groupBy(vipTablesInventory.status),
  ]);

  return NextResponse.json({
    orders: {
      total: totalOrders,
      today: todayOrders,
      week: weekOrders,
      month: monthOrders,
    },
    revenue: {
      total: parseFloat(totalRevenue as string),
      today: parseFloat(todayRevenue as string),
      week: parseFloat(weekRevenue as string),
      month: parseFloat(monthRevenue as string),
    },
    ordersByStatus,
    waitlistCount,
    vipTableStats,
  });
}
