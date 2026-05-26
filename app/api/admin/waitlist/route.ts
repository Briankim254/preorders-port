import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerWaitlist } from "@/lib/schema";
import { like, or, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") ?? "1"));
  const limit = Math.min(100, parseInt(sp.get("limit") ?? "20"));
  const offset = (page - 1) * limit;
  const search = sp.get("search");

  const where = search
    ? or(
        like(customerWaitlist.userName, `%${search}%`),
        like(customerWaitlist.userEmail, `%${search}%`),
        like(customerWaitlist.userPhone, `%${search}%`)
      )
    : undefined;

  const [rows, total] = await Promise.all([
    db.select().from(customerWaitlist).where(where).orderBy(desc(customerWaitlist.createdAt)).limit(limit).offset(offset),
    db.$count(customerWaitlist, where),
  ]);

  return NextResponse.json({
    data: rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
