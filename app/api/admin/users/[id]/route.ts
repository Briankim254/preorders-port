import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const updateSchema = z.object({
  role: z.enum(["superadmin", "admin", "staff"]).optional(),
  name: z.string().min(1).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireRole(req.headers, "superadmin");
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.role) updateData.role = parsed.data.role;
  if (parsed.data.name) updateData.name = parsed.data.name;

  await db.update(user).set(updateData).where(eq(user.id, id));
  return NextResponse.json({ ok: true });
}
