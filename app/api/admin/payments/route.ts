import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orderPayments } from "@/lib/schema";
import { eq, and, gte, lte, like, or, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") ?? "1"));
  const limit = Math.min(100, parseInt(sp.get("limit") ?? "20"));
  const offset = (page - 1) * limit;
  const method = sp.get("method");
  const status = sp.get("status");
  const search = sp.get("search");
  const from = sp.get("from");
  const to = sp.get("to");

  const conditions = [];
  if (method)
    conditions.push(eq(orderPayments.paymentMethod, method as "mpesa"));
  if (status) {
    conditions.push(eq(orderPayments.paymentStatus, status as "success"));
  } else {
    // Default to successful payments only
    conditions.push(eq(orderPayments.paymentStatus, "success"));
  }
  if (search) {
    conditions.push(
      or(
        like(orderPayments.orderRef, `%${search}%`),
        like(orderPayments.trxId, `%${search}%`),
      ),
    );
  }
  if (from) conditions.push(gte(orderPayments.createdAt, new Date(from)));
  if (to) {
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    conditions.push(lte(orderPayments.createdAt, toDate));
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(orderPayments)
      .where(where)
      .orderBy(desc(orderPayments.createdAt))
      .limit(limit)
      .offset(offset),
    db.$count(orderPayments, where),
  ]);

  return NextResponse.json({
    data: rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
