import { NextResponse } from "next/server";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function POST(req: Request) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const created = await prisma.file.create({
    data: {
      ownerId: user.id,
      objectKey: body.objectKey,
      name: body.name,
      mimeType: body.mimeType,
      size: body.size,
      folderId: body.folderId ?? null
    }
  });

  return NextResponse.json(created);
}

export async function GET(req: Request) {
  const session = await getBypassSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const folder = searchParams.get("folder");
  const type = searchParams.get("type"); // "video"
  const q = searchParams.get("q");

  const where: any = { ownerId: user.id };

  if (q) {
    where.name = { contains: q };
  } else if (folder) {
    where.folderId = folder;
  } else if (!type) {
    where.folderId = null;
  }

  if (!q && type === "video") {
    where.mimeType = { startsWith: "video/" };
  }

  const files = await prisma.file.findMany({
    where,
    orderBy: { createdAt: "desc" }
  });

  const withUrls = await Promise.all(
    files.map(async (f) => {
      const url = await getSignedUrl(
        s3,
        new GetObjectCommand({ Bucket: process.env.MINIO_BUCKET!, Key: f.objectKey }),
        { expiresIn: 60 * 10 }
      );
      return { ...f, url };
    })
  );

  return NextResponse.json(withUrls);
}
