import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orderPayments } from "@/lib/schema";
import { sql, and, gte } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const rows = await db
    .select({
      date: sql<string>`DATE(created_at)`,
      total: sql<string>`COALESCE(SUM(payment_total), 0)`,
      count: sql<number>`COUNT(*)`,
    })
    .from(orderPayments)
    .where(
      and(
        sql`payment_status = 'success'`,
        gte(orderPayments.createdAt, thirtyDaysAgo)
      )
    )
    .groupBy(sql`DATE(created_at)`)
    .orderBy(sql`DATE(created_at)`);

  return NextResponse.json(
    rows.map((r) => ({
      date: r.date,
      total: parseFloat(r.total),
      count: r.count,
    }))
  );
}
