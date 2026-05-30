import { PageTransition } from "@/components/layout/page-transition";
import { TransactionsClient } from "./transactions-client";

export const metadata = { title: "Transactions — B&W Admin" };

export default function TransactionsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Transactions
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            All payment transactions attempted in the system
          </p>
        </div>
        <TransactionsClient />
      </div>
    </PageTransition>
  );
}
