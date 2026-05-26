import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders } from "@/lib/schema";
import { desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const rows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt));

  const headers_csv = [
    "order_no", "customer_name", "email", "phone", "table_code",
    "total", "payment_status", "order_status", "email_sent", "created_at",
  ];

  const csv = [
    headers_csv.join(","),
    ...rows.map((r) =>
      [
        r.orderNo,
        `"${r.customerName ?? ""}"`,
        r.email ?? "",
        r.phone ?? "",
        r.tableCode ?? "",
        r.total ?? "",
        r.paymentStatus ?? "",
        r.orderStatus ?? "",
        r.emailSent ?? "",
        r.createdAt?.toISOString() ?? "",
      ].join(",")
    ),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="orders-${Date.now()}.csv"`,
    },
  });
}
