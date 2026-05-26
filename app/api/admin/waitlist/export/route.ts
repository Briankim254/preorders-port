import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerWaitlist } from "@/lib/schema";
import { desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const rows = await db
    .select()
    .from(customerWaitlist)
    .orderBy(desc(customerWaitlist.createdAt));

  const csv = [
    "id,user_name,user_email,user_phone,allow_sms,allow_email,created_at",
    ...rows.map((r) =>
      [
        r.id,
        `"${r.userName ?? ""}"`,
        r.userEmail ?? "",
        r.userPhone ?? "",
        r.allowSms ?? 0,
        r.allowEmail ?? 1,
        r.createdAt?.toISOString() ?? "",
      ].join(",")
    ),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="waitlist-${Date.now()}.csv"`,
    },
  });
}
