import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, adminAuditLog } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const schema = z.object({
  paymentStatus: z.string().min(1),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderNo: string }> }
) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { orderNo } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const [order] = await db
    .select({ id: orders.id, paymentStatus: orders.paymentStatus })
    .from(orders)
    .where(eq(orders.orderNo, orderNo))
    .limit(1);

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db
    .update(orders)
    .set({ paymentStatus: parsed.data.paymentStatus })
    .where(eq(orders.id, order.id));

  await db.insert(adminAuditLog).values({
    adminUserId: authResult.session.user.id,
    action: "update_payment_status",
    resourceType: "order",
    resourceId: orderNo,
    oldValue: { paymentStatus: order.paymentStatus },
    newValue: { paymentStatus: parsed.data.paymentStatus },
  });

  return NextResponse.json({ ok: true });
}
