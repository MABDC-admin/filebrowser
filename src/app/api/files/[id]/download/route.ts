import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const f = await prisma.file.findFirst({ where: { id: params.id, ownerId: user.id } });
  if (!f) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: process.env.MINIO_BUCKET!, Key: f.objectKey }),
    { expiresIn: 60 * 10 }
  );

  return NextResponse.redirect(url);
}
