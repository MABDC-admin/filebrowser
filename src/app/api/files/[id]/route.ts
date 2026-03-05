import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
    const session = await getBypassSession();
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const file = await prisma.file.findFirst({ where: { id: params.id, ownerId: user.id } });
    if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Delete from MinIO
    await s3.send(
        new DeleteObjectCommand({ Bucket: process.env.MINIO_BUCKET!, Key: file.objectKey })
    ).catch(console.error);

    // Clean up shares
    await prisma.share.deleteMany({ where: { fileId: file.id } });

    // Delete DB record
    await prisma.file.delete({ where: { id: file.id } });

    return NextResponse.json({ ok: true });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
    const session = await getBypassSession();
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const file = await prisma.file.findFirst({ where: { id: params.id, ownerId: user.id } });
    if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await req.json();
    const updateData: any = {};

    if (body.name !== undefined) updateData.name = body.name;
    if (body.folderId !== undefined) updateData.folderId = body.folderId === "none" ? null : body.folderId;

    const updated = await prisma.file.update({
        where: { id: file.id },
        data: updateData
    });

    return NextResponse.json(updated);
}
