import { headers } from "next/headers";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  orders,
  orderPayments,
  products,
  vipTablesInventory,
  customerWaitlist,
} from "@/lib/schema";
import { sql, desc, gte, and } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { DashboardContent } from "./dashboard-content";

function startOf(unit: "day" | "week" | "month"): Date {
  const now = new Date();
  if (unit === "day") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (unit === "week") {
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.getFullYear(), now.getMonth(), diff);
  }
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export const metadata = { title: "Dashboard — B&W Admin" };

export default async function DashboardPage() {
  const hdrs = await headers();
  const authResult = await requireRole(hdrs, "staff");
  if ("error" in authResult) return null;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalOrders,
    todayOrders,
    monthOrders,
    monthRevenue,
    ordersByStatus,
    revenueByDay,
    recentOrders,
    lowStock,
    waitlistCount,
    vipStats,
  ] = await Promise.all([
    db.$count(orders),
    db.$count(orders, gte(orders.createdAt, startOf("day"))),
    db.$count(orders, gte(orders.createdAt, startOf("month"))),
    db
      .select({ total: sql<string>`COALESCE(SUM(payment_total), 0)` })
      .from(orderPayments)
      .where(
        and(
          sql`payment_status = 'success'`,
          gte(orderPayments.createdAt, startOf("month"))
        )
      )
      .then((r) => parseFloat(r[0]?.total ?? "0")),
    db
      .select({ status: orders.orderStatus, count: sql<number>`COUNT(*)` })
      .from(orders)
      .groupBy(orders.orderStatus),
    db
      .select({
        date: sql<string>`DATE(created_at)`,
        total: sql<string>`COALESCE(SUM(payment_total), 0)`,
      })
      .from(orderPayments)
      .where(
        and(
          sql`payment_status = 'success'`,
          gte(orderPayments.createdAt, thirtyDaysAgo)
        )
      )
      .groupBy(sql`DATE(created_at)`)
      .orderBy(sql`DATE(created_at)`),
    db
      .select({
        orderNo: orders.orderNo,
        customerName: orders.customerName,
        total: orders.total,
        orderStatus: orders.orderStatus,
        paymentStatus: orders.paymentStatus,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(10),
    db
      .select({ id: products.id, name: products.name, stock: products.stock, shop: products.shop })
      .from(products)
      .where(sql`stock <= 3`)
      .orderBy(products.stock)
      .limit(6),
    db.$count(customerWaitlist),
    db
      .select({ status: vipTablesInventory.status, count: sql<number>`COUNT(*)` })
      .from(vipTablesInventory)
      .groupBy(vipTablesInventory.status),
  ]);

  const availableTables = vipStats.find((s) => s.status === "available")?.count ?? 0;

  return (
    <PageTransition>
      <DashboardContent
        stats={{
          totalOrders,
          todayOrders,
          monthOrders,
          monthRevenue,
          waitlistCount,
          availableTables,
        }}
        ordersByStatus={ordersByStatus.map((s) => ({
          status: s.status ?? "unknown",
          count: Number(s.count),
        }))}
        revenueByDay={revenueByDay.map((r) => ({
          date: r.date,
          total: parseFloat(r.total),
        }))}
        recentOrders={recentOrders.map((o) => ({
          ...o,
          total: o.total ? parseFloat(o.total) : null,
        }))}
        lowStock={lowStock.map((p) => ({
          ...p,
          stock: Number(p.stock),
        }))}
      />
    </PageTransition>
  );
}
