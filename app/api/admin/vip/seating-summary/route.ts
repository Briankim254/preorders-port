import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { vipTablesInventory, products, vipProductDetails } from "@/lib/schema";
import { sql, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const [statusCounts, productSummary] = await Promise.all([
    db
      .select({ status: vipTablesInventory.status, count: sql<number>`COUNT(*)` })
      .from(vipTablesInventory)
      .groupBy(vipTablesInventory.status),
    db
      .select({
        productId: products.id,
        name: products.name,
        price: products.price,
        stock: products.stock,
        seats: vipProductDetails.seats,
        initialStock: vipProductDetails.initialStock,
      })
      .from(products)
      .innerJoin(vipProductDetails, eq(products.id, vipProductDetails.productId))
      .orderBy(products.price),
  ]);

  return NextResponse.json({ statusCounts, productSummary });
}
