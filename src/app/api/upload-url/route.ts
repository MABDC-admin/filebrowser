import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "@/lib/s3";

export async function POST(req: Request) {
  const { filename, contentType } = await req.json();
  const objectKey = `uploads/${crypto.randomUUID()}-${filename}`;

  const cmd = new PutObjectCommand({
    Bucket: process.env.MINIO_BUCKET!,
    Key: objectKey,
    ContentType: contentType
  });

  const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn: 60 });
  return NextResponse.json({ uploadUrl, objectKey });
}
