import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, adminAuditLog } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

const schema = z.object({
  delta: z.number().int(),
  reason: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const [product] = await db
    .select({ id: products.id, stock: products.stock, name: products.name })
    .from(products)
    .where(eq(products.id, parseInt(id)))
    .limit(1);

  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const newStock = Math.max(0, product.stock + parsed.data.delta);

  await db
    .update(products)
    .set({ stock: newStock })
    .where(eq(products.id, parseInt(id)));

  await db.insert(adminAuditLog).values({
    adminUserId: authResult.session.user.id,
    action: "adjust_stock",
    resourceType: "product",
    resourceId: id,
    oldValue: { stock: product.stock },
    newValue: { stock: newStock, delta: parsed.data.delta, reason: parsed.data.reason },
  });

  return NextResponse.json({ ok: true, newStock });
}
