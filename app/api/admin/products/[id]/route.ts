import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  products,
  productCategories,
  vipProductDetails,
  vipProductInclusions,
  adminAuditLog,
} from "@/lib/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { id } = await params;

  const [product] = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      price: products.price,
      discountPrice: products.discountPrice,
      stock: products.stock,
      isActive: products.isActive,
      shop: products.shop,
      categoryId: products.categoryId,
      categoryName: productCategories.name,
      categorySection: productCategories.section,
    })
    .from(products)
    .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
    .where(eq(products.id, parseInt(id)))
    .limit(1);

  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [details, inclusions] = await Promise.all([
    db
      .select()
      .from(vipProductDetails)
      .where(eq(vipProductDetails.productId, product.id))
      .then((r) => r[0] ?? null),
    db
      .select()
      .from(vipProductInclusions)
      .where(eq(vipProductInclusions.productId, product.id))
      .orderBy(vipProductInclusions.sortOrder),
  ]);

  return NextResponse.json({ product, vipDetails: details, inclusions });
}

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  discountPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  shop: z.string().optional().nullable(),
  categoryId: z.number().int().positive().optional(),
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
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.slug !== undefined) updateData.slug = parsed.data.slug;
  if (parsed.data.price !== undefined) updateData.price = String(parsed.data.price);
  if (parsed.data.discountPrice !== undefined) updateData.discountPrice = parsed.data.discountPrice ? String(parsed.data.discountPrice) : null;
  if (parsed.data.stock !== undefined) updateData.stock = parsed.data.stock;
  if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive ? 1 : 0;
  if (parsed.data.shop !== undefined) updateData.shop = parsed.data.shop;
  if (parsed.data.categoryId !== undefined) updateData.categoryId = parsed.data.categoryId;

  await db.update(products).set(updateData).where(eq(products.id, parseInt(id)));

  await db.insert(adminAuditLog).values({
    adminUserId: authResult.session.user.id,
    action: "update_product",
    resourceType: "product",
    resourceId: id,
    newValue: parsed.data,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { id } = await params;

  await db
    .update(products)
    .set({ isActive: 0 })
    .where(eq(products.id, parseInt(id)));

  return NextResponse.json({ ok: true });
}
