import { db } from "@/lib/db";
import { vipTablesInventory } from "@/lib/schema";
import { sql } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { VipClient } from "./vip-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "VIP Tables — B&W Admin" };

export default async function VipPage() {
  const statusCounts = await db
    .select({ status: vipTablesInventory.status, count: sql<number>`COUNT(*)` })
    .from(vipTablesInventory)
    .groupBy(vipTablesInventory.status);

  const summary = {
    available: statusCounts.find((s) => s.status === "available")?.count ?? 0,
    reserved: statusCounts.find((s) => s.status === "reserved")?.count ?? 0,
    sold: statusCounts.find((s) => s.status === "sold")?.count ?? 0,
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">VIP Tables</h1>
            <p className="text-sm text-muted-foreground mt-1">Inventory & allocation management</p>
          </div>
          <Link href="/vip/tables">
            <Button variant="outline" size="sm">View Inventory</Button>
          </Link>
        </div>
        <VipClient summary={summary} />
      </div>
    </PageTransition>
  );
}
