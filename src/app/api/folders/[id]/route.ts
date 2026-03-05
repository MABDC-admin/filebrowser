import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const folder = await prisma.folder.findFirst({
    where: { id: params.id, ownerId: user.id }
  });

  if (!folder) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(folder);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const folder = await prisma.folder.findFirst({ where: { id: params.id, ownerId: user.id } });
  if (!folder) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // detach files from folder first (keep files)
  await prisma.file.updateMany({
    where: { ownerId: user.id, folderId: params.id },
    data: { folderId: null }
  });

  await prisma.folder.delete({ where: { id: params.id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const folder = await prisma.folder.findFirst({ where: { id: params.id, ownerId: user.id } });
  if (!folder) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updateData: any = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.parentId !== undefined) updateData.parentId = body.parentId === "none" ? null : body.parentId;

  // Prevent moving folder into itself
  if (updateData.parentId === folder.id) {
    return NextResponse.json({ error: "Cannot move a folder into itself" }, { status: 400 });
  }

  const updated = await prisma.folder.update({
    where: { id: folder.id },
    data: updateData
  });

  return NextResponse.json(updated);
}
