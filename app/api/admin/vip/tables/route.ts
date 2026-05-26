import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { vipTablesInventory, orders } from "@/lib/schema";
import { eq, and, asc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const sp = req.nextUrl.searchParams;
  const status = sp.get("status");
  const pool = sp.get("pool");

  const conditions = [];
  if (status) conditions.push(eq(vipTablesInventory.status, status as "available"));
  if (pool) conditions.push(eq(vipTablesInventory.pool, pool as "general"));

  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(vipTablesInventory)
    .where(where)
    .orderBy(asc(vipTablesInventory.tableCode));

  return NextResponse.json(rows);
}
