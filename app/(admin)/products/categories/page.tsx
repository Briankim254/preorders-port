import { db } from "@/lib/db";
import { productCategories } from "@/lib/schema";
import { PageTransition } from "@/components/layout/page-transition";
import { CategoriesClient } from "./categories-client";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata = { title: "Categories — B&W Admin" };

export default async function CategoriesPage() {
  const rows = await db.select().from(productCategories).orderBy(productCategories.name);
  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/products" className="p-1.5 rounded-md hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Product Categories</h1>
            <p className="text-sm text-muted-foreground mt-1">{rows.length} categories</p>
          </div>
        </div>
        <CategoriesClient initialData={rows} />
      </div>
    </PageTransition>
  );
}
