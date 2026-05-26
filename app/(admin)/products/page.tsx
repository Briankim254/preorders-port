import { PageTransition } from "@/components/layout/page-transition";
import { ProductsClient } from "./products-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata = { title: "Products — B&W Admin" };

export default function ProductsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage product catalog & stock</p>
          </div>
          <Link href="/products/categories">
            <Button variant="outline" size="sm">Categories</Button>
          </Link>
        </div>
        <ProductsClient />
      </div>
    </PageTransition>
  );
}
