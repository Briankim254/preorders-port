import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions } from "@/lib/schema";
import { desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const sp = req.nextUrl.searchParams;
  const limit = Math.min(200, parseInt(sp.get("limit") ?? "50"));

  const rows = await db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.createdAt))
    .limit(limit);

  return NextResponse.json(rows);
}
