import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, shops } from "@/lib/schema";
import { sql, eq, and, gte, lte, like, or, desc, asc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") ?? "1"));
  const limit = Math.min(100, parseInt(sp.get("limit") ?? "20"));
  const offset = (page - 1) * limit;
  const shopId = sp.get("shopId");
  const orderStatus = sp.get("orderStatus");
  const paymentStatus = sp.get("paymentStatus");
  const from = sp.get("from");
  const to = sp.get("to");
  const search = sp.get("search");

  const conditions = [];
  if (shopId) conditions.push(eq(orders.shopId, parseInt(shopId)));
  if (orderStatus) conditions.push(eq(orders.orderStatus, orderStatus as "pending"));
  if (paymentStatus) conditions.push(eq(orders.paymentStatus, paymentStatus));
  if (from) conditions.push(gte(orders.createdAt, new Date(from)));
  if (to) {
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    conditions.push(lte(orders.createdAt, toDate));
  }
  if (search) {
    conditions.push(
      or(
        like(orders.orderNo, `%${search}%`),
        like(orders.customerName, `%${search}%`),
        like(orders.phone, `%${search}%`),
        like(orders.email, `%${search}%`)
      )
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(orders)
      .where(where)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset),
    db.$count(orders, where),
  ]);

  return NextResponse.json({
    data: rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
