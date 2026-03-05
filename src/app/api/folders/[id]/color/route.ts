import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getBypassSession();
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { color } = body;

    const folder = await prisma.folder.findFirst({
        where: { id: params.id, ownerId: user.id }
    });

    if (!folder) return NextResponse.json({ error: "Folder not found" }, { status: 404 });

    const updated = await prisma.folder.update({
        where: { id: params.id },
        data: { color: color || null }
    });

    return NextResponse.json(updated);
}
