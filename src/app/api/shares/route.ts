import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { fileId, expiresAt } = await req.json();

  const f = await prisma.file.findFirst({ where: { id: fileId, ownerId: user.id } });
  if (!f) return NextResponse.json({ error: "File not found" }, { status: 404 });

  const token = crypto.randomUUID().replace(/-/g, "");

  const created = await prisma.share.create({
    data: {
      ownerId: user.id,
      fileId: f.id,
      token,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    }
  });

  return NextResponse.json({ token: created.token, expiresAt: created.expiresAt });
}
