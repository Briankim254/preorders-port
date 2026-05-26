import { db } from "@/lib/db";
import { bookingCarPasses, carPasses, orders } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Car Pass Allocations — B&W Admin" };

export default async function AllocationsPage() {
  const rows = await db
    .select({
      id: bookingCarPasses.id,
      passCode: carPasses.passCode,
      passStatus: carPasses.status,
      allocatedAt: bookingCarPasses.allocatedAt,
      usedAt: bookingCarPasses.usedAt,
      orderNo: orders.orderNo,
      customerName: orders.customerName,
      phone: orders.phone,
    })
    .from(bookingCarPasses)
    .innerJoin(carPasses, eq(bookingCarPasses.carPassId, carPasses.id))
    .innerJoin(orders, eq(bookingCarPasses.orderId, orders.id))
    .orderBy(desc(bookingCarPasses.allocatedAt));

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/car-passes" className="p-1.5 rounded-md hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Car Pass Allocations</h1>
            <p className="text-sm text-muted-foreground mt-1">{rows.length} allocated</p>
          </div>
        </div>

        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                {["Pass", "Order", "Customer", "Status", "Allocated At"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold">{r.passCode}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.orderNo}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.customerName ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{r.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary" className="text-xs capitalize">{r.passStatus}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateTime(r.allocatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
}
