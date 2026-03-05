import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const parentId = searchParams.get("parentId");
  const q = searchParams.get("q");

  const where: any = { ownerId: user.id };

  if (q) {
    where.name = { contains: q };
  } else {
    where.parentId = parentId || null;
  }

  const folders = await prisma.folder.findMany({
    where,
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(folders);
}

export async function POST(req: Request) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, parentId } = await req.json();
  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Invalid folder name" }, { status: 400 });
  }

  const cleanName = name.trim();

  // If a parentId is provided, verify the parent folder belongs to the user
  if (parentId) {
    const parentFolder = await prisma.folder.findFirst({
      where: { id: parentId, ownerId: user.id }
    });
    if (!parentFolder) {
      return NextResponse.json({ error: "Parent folder not found" }, { status: 404 });
    }
  }

  // Check for duplicate folder name within the same directory
  const existingFolder = await prisma.folder.findFirst({
    where: {
      ownerId: user.id,
      name: cleanName,
      parentId: parentId || null
    }
  });

  if (existingFolder) {
    return NextResponse.json({ error: "A folder with this name already exists in this location" }, { status: 409 });
  }

  const created = await prisma.folder.create({
    data: {
      ownerId: user.id,
      name: cleanName,
      parentId: parentId || null
    }
  });

  return NextResponse.json(created);
}
