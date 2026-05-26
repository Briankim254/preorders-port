import { db } from "@/lib/db";
import { vipTablesInventory } from "@/lib/schema";
import { asc } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { VipTablesClient } from "./vip-tables-client";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata = { title: "Table Inventory — B&W Admin" };

export default async function VipTablesPage() {
  const rows = await db
    .select()
    .from(vipTablesInventory)
    .orderBy(asc(vipTablesInventory.tableCode));

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/vip" className="p-1.5 rounded-md hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Table Inventory</h1>
            <p className="text-sm text-muted-foreground mt-1">T01–T21 · {rows.length} tables total</p>
          </div>
        </div>
        <VipTablesClient initialData={rows.map((r) => ({ ...r, id: Number(r.id) }))} />
      </div>
    </PageTransition>
  );
}
