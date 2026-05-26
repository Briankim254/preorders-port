import { db } from "@/lib/db";
import { transactions } from "@/lib/schema";
import { desc } from "drizzle-orm";
import { PageTransition } from "@/components/layout/page-transition";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatKES, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Transactions — B&W Admin" };

export default async function TransactionsPage() {
  const rows = await db.select().from(transactions).orderBy(desc(transactions.createdAt)).limit(200);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/payments" className="p-1.5 rounded-md hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Transaction Log</h1>
            <p className="text-sm text-muted-foreground mt-1">Raw M-Pesa callbacks ({rows.length} records)</p>
          </div>
        </div>

        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                {["Reference", "Trans Code", "Desc", "Amount", "Date"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs">{t.reference}</td>
                  <td className="px-4 py-3 font-mono text-xs">{t.transCode || <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-[200px] truncate">{t.paymentDesc}</td>
                  <td className="px-4 py-3 font-semibold">{formatKES(t.transAmount ? parseFloat(String(t.transAmount)) : null)}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateTime(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
}
