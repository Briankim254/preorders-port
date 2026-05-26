import { db } from "@/lib/db";
import { shops } from "@/lib/schema";
import { PageTransition } from "@/components/layout/page-transition";
import { ShopsClient } from "./shops-client";

export const metadata = { title: "Shops — B&W Admin" };

export default async function ShopsPage() {
  const rows = await db.select().from(shops).orderBy(shops.name);
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Shops</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage shop channels</p>
        </div>
        <ShopsClient initialData={rows.map((s) => ({ ...s, isActive: s.isActive ?? 0 }))} />
      </div>
    </PageTransition>
  );
}
