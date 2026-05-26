import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { lte, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const threshold = parseInt(req.nextUrl.searchParams.get("threshold") ?? "5");

  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      stock: products.stock,
      shop: products.shop,
    })
    .from(products)
    .where(
      lte(products.stock, threshold)
    )
    .orderBy(products.stock);

  return NextResponse.json(rows);
}
