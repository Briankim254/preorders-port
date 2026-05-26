import { db } from "@/lib/db";
import { carPasses } from "@/lib/schema";
import { sql } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import { CarPassesClient } from "./car-passes-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Car Passes — B&W Admin" };

export default async function CarPassesPage() {
  const statusCounts = await db
    .select({ status: carPasses.status, count: sql<number>`COUNT(*)` })
    .from(carPasses)
    .groupBy(carPasses.status);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Car Passes</h1>
            <p className="text-sm text-muted-foreground mt-1">CP01–CP45 inventory</p>
          </div>
          <Link href="/car-passes/allocations">
            <Button variant="outline" size="sm">Allocations</Button>
          </Link>
        </div>
        <CarPassesClient statusCounts={statusCounts.map((s) => ({ status: s.status ?? "unknown", count: Number(s.count) }))} />
      </div>
    </PageTransition>
  );
}
