import { PageTransition } from "@/components/layout/page-transition";
import { PaymentsClient } from "./payments-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Payments — B&W Admin" };

export default function PaymentsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
            <p className="text-sm text-muted-foreground mt-1">
              M-Pesa payment records
            </p>
          </div>
          <Link href="/transactions">
            <Button variant="outline" size="sm">
              Transactions Log
            </Button>
          </Link>
        </div>
        <PaymentsClient />
      </div>
    </PageTransition>
  );
}
