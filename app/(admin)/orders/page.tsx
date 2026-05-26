import { PageTransition } from "@/components/layout/page-transition";
import { OrdersClient } from "./orders-client";

export const metadata = { title: "Orders — B&W Admin" };

export default function OrdersPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">
            All preorder bookings
          </p>
        </div>
        <OrdersClient />
      </div>
    </PageTransition>
  );
}
