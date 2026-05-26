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
import { eq, like, and, desc } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") ?? "1"));
  const limit = Math.min(100, parseInt(sp.get("limit") ?? "20"));
  const offset = (page - 1) * limit;
  const search = sp.get("search");
  const shopSlug = sp.get("shop");
  const categoryId = sp.get("categoryId");
  const isActive = sp.get("isActive");

  const conditions = [];
  if (search) conditions.push(like(products.name, `%${search}%`));
  if (shopSlug) conditions.push(eq(products.shop, shopSlug));
  if (categoryId) conditions.push(eq(products.categoryId, parseInt(categoryId)));
  if (isActive !== null) conditions.push(eq(products.isActive, isActive === "true" ? 1 : 0));

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, total] = await Promise.all([
    db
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
        updatedAt: products.updatedAt,
      })
      .from(products)
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(where)
      .orderBy(desc(products.updatedAt))
      .limit(limit)
      .offset(offset),
    db.$count(products, where),
  ]);

  return NextResponse.json({
    data: rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  price: z.number().positive(),
  discountPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0),
  categoryId: z.number().int().positive(),
  shop: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  vipDetails: z
    .object({
      description: z.string().optional(),
      seats: z.number().int().positive(),
      initialStock: z.number().int().positive(),
      badge: z.record(z.string(), z.string()),
    })
    .optional(),
  inclusions: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        sortOrder: z.number().int().default(0),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { vipDetails, inclusions, ...productData } = parsed.data;

  const [result] = await db.insert(products).values({
    name: productData.name,
    slug: productData.slug,
    price: String(productData.price),
    discountPrice: productData.discountPrice ? String(productData.discountPrice) : null,
    stock: productData.stock,
    categoryId: productData.categoryId,
    shop: productData.shop ?? null,
    isActive: productData.isActive ? 1 : 0,
  });

  const productId = (result as any).insertId as number;

  if (vipDetails) {
    await db.insert(vipProductDetails).values({
      productId,
      description: vipDetails.description ?? null,
      seats: vipDetails.seats,
      initialStock: vipDetails.initialStock,
      badge: vipDetails.badge,
    });
  }

  if (inclusions?.length) {
    await db.insert(vipProductInclusions).values(
      inclusions.map((inc) => ({ productId, ...inc }))
    );
  }

  await db.insert(adminAuditLog).values({
    adminUserId: authResult.session.user.id,
    action: "create_product",
    resourceType: "product",
    resourceId: String(productId),
    newValue: productData,
  });

  return NextResponse.json({ id: productId }, { status: 201 });
}
