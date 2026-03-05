import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function GET(_: Request, { params }: { params: { token: string } }) {
  const share = await prisma.share.findUnique({
    where: { token: params.token },
    include: { file: true }
  });

  if (!share) return NextResponse.json({ error: "Share not found" }, { status: 404 });

  if (share.expiresAt && share.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "Share expired" }, { status: 410 });
  }

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: process.env.MINIO_BUCKET!, Key: share.file.objectKey }),
    { expiresIn: 60 * 10 }
  );

  return NextResponse.json({
    name: share.file.name,
    mimeType: share.file.mimeType,
    size: share.file.size,
    url
  });
}
