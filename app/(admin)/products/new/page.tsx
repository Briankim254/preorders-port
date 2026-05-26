import { db } from "@/lib/db";
import { productCategories, shops } from "@/lib/schema";
import { PageTransition } from "@/components/layout/page-transition";
import { ProductForm } from "@/components/forms/product-form";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata = { title: "New Product — B&W Admin" };

export default async function NewProductPage() {
  const [categories, shopList] = await Promise.all([
    db.select().from(productCategories).orderBy(productCategories.name),
    db.select().from(shops).orderBy(shops.name),
  ]);

  return (
    <PageTransition>
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center gap-3">
          <Link href="/products" className="p-1.5 rounded-md hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">New Product</h1>
          </div>
        </div>
        <ProductForm
          categories={categories.map((c) => ({ ...c, section: c.section as "vip" | "bar" | "merchandise" }))}
          shops={shopList.map((s) => ({ id: s.id, name: s.name ?? s.slug, slug: s.slug }))}
        />
      </div>
    </PageTransition>
  );
}
