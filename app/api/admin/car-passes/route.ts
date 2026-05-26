import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { carPasses } from "@/lib/schema";
import { eq, and, asc } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const status = req.nextUrl.searchParams.get("status");
  const where = status ? eq(carPasses.status, status as "available") : undefined;

  const rows = await db
    .select()
    .from(carPasses)
    .where(where)
    .orderBy(asc(carPasses.passCode));

  return NextResponse.json(rows);
}

const bulkSchema = z.object({
  codes: z.array(z.string().min(1)).min(1).max(100),
  description: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const body = await req.json();
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await db.insert(carPasses).values(
    parsed.data.codes.map((code) => ({
      passCode: code,
      description: parsed.data.description ?? null,
    }))
  );

  return NextResponse.json({ created: parsed.data.codes.length }, { status: 201 });
}
