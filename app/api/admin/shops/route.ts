import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { shops } from "@/lib/schema";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "staff");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const rows = await db.select().from(shops).orderBy(shops.name);
  return NextResponse.json(rows);
}

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  isActive: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const authResult = await requireRole(req.headers, "admin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const [result] = await db.insert(shops).values({
    name: parsed.data.name,
    slug: parsed.data.slug,
    isActive: parsed.data.isActive ? 1 : 0,
  });

  return NextResponse.json({ id: (result as any).insertId }, { status: 201 });
}
