import { db } from "@/lib/db";
import { customerWaitlist } from "@/lib/schema";
import { PageTransition } from "@/components/layout/page-transition";
import { WaitlistClient } from "./waitlist-client";

export const metadata = { title: "Waitlist — B&W Admin" };

const WAITLIST_CAP = 500;

export default async function WaitlistPage() {
  const total = await db.$count(customerWaitlist);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Waitlist</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {total} of {WAITLIST_CAP} signups
          </p>
        </div>
        <WaitlistClient total={total} cap={WAITLIST_CAP} />
      </div>
    </PageTransition>
  );
}
