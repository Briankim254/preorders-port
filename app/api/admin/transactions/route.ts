import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions } from "@/lib/schema";
import { desc, like, or, and, gte, lte } from "drizzle-orm";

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
  const search = sp.get("search");
  const from = sp.get("from");
  const to = sp.get("to");

  const conditions = [];
  if (search) {
    conditions.push(
      or(
        like(transactions.reference, `%${search}%`),
        like(transactions.transCode, `%${search}%`),
      ),
    );
  }
  if (from) conditions.push(gte(transactions.createdAt, new Date(from)));
  if (to) {
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    conditions.push(lte(transactions.createdAt, toDate));
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(transactions)
      .where(where)
      .orderBy(desc(transactions.createdAt))
      .limit(limit)
      .offset(offset),
    db.$count(transactions, where),
  ]);

  return NextResponse.json({
    data: rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
