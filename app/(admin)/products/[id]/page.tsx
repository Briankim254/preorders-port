import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import {
  products,
  productCategories,
  vipProductDetails,
  vipProductInclusions,
  shops,
} from "@/lib/schema";
import { eq } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { ProductForm } from "@/components/forms/product-form";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata = { title: "Edit Product — B&W Admin" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [[product], categories, shopList] = await Promise.all([
    db
      .select()
      .from(products)
      .where(eq(products.id, parseInt(id)))
      .limit(1),
    db.select().from(productCategories).orderBy(productCategories.name),
    db.select().from(shops).orderBy(shops.name),
  ]);

  if (!product) notFound();

  const [details, inclusions] = await Promise.all([
    db.select().from(vipProductDetails).where(eq(vipProductDetails.productId, product.id)).then((r) => r[0] ?? null),
    db.select().from(vipProductInclusions).where(eq(vipProductInclusions.productId, product.id)).orderBy(vipProductInclusions.sortOrder),
  ]);

  const defaultValues = {
    name: product.name,
    slug: product.slug,
    price: parseFloat(product.price),
    discountPrice: product.discountPrice ? parseFloat(product.discountPrice) : null,
    stock: product.stock,
    categoryId: product.categoryId,
    shop: product.shop,
    isActive: !!product.isActive,
    vipDetails: details
      ? {
          description: details.description ?? undefined,
          seats: details.seats,
          initialStock: details.initialStock,
          badge: details.badge as { big: string; line1: string; line2: string },
        }
      : undefined,
    inclusions: inclusions.map((i) => ({
      label: i.label,
      value: i.value,
      sortOrder: i.sortOrder ?? 0,
    })),
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center gap-3">
          <Link href="/products" className="p-1.5 rounded-md hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Edit Product</h1>
            <p className="text-sm text-muted-foreground mt-1">{product.name}</p>
          </div>
        </div>
        <ProductForm
          categories={categories.map((c) => ({ ...c, section: c.section as "vip" | "bar" | "merchandise" }))}
          shops={shopList.map((s) => ({ id: s.id, name: s.name ?? s.slug, slug: s.slug }))}
          defaultValues={defaultValues}
          productId={product.id}
        />
      </div>
    </PageTransition>
  );
}
