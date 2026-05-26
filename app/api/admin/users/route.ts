import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/schema";
import { desc } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const authResult = await requireRole(req.headers, "superadmin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      banReason: user.banReason,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt));

  return NextResponse.json(rows);
}

const createSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["superadmin", "admin", "staff"]).default("staff"),
});

export async function POST(req: NextRequest) {
  const authResult = await requireRole(req.headers, "superadmin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await auth.api.createUser({
    body: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      // Better Auth admin plugin supports custom roles at runtime; cast bypasses narrow built-in types
      role: parsed.data.role as "admin",
    },
  });

  return NextResponse.json(result, { status: 201 });
}
