import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderNo: string }> }
) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { orderNo } = await params;

  const [order] = await db
    .select({ id: orders.id, email: orders.email, customerName: orders.customerName })
    .from(orders)
    .where(eq(orders.orderNo, orderNo))
    .limit(1);

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!order.email) return NextResponse.json({ error: "No email on order" }, { status: 400 });

  // TODO: wire up your email provider (Resend / Nodemailer / etc.)
  // For now we just mark email_sent = '1' as a signal
  await db
    .update(orders)
    .set({ emailSent: "1" })
    .where(eq(orders.id, order.id));

  return NextResponse.json({ ok: true, sentTo: order.email });
}
