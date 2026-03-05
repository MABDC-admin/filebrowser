import { NextResponse } from "next/server";
import { Upload } from "@aws-sdk/lib-storage";
import { s3 } from "@/lib/s3";
import { prisma } from "@/lib/prisma";
import { getBypassSession } from "@/lib/auth-utils";

export const maxDuration = 300; // 5 minutes for large uploads

// Helper to clean filename and fetch poster
async function fetchMoviePoster(filename: string): Promise<string | null> {
    try {
        // Clean filename: remove extension, dots, underscores, years, resolution tags
        let cleanName = filename.substring(0, filename.lastIndexOf('.')) || filename;
        cleanName = cleanName.replace(/[\._]/g, ' ');
        // Remove common scene release tags like (2023), 1080p, BluRay, x264
        cleanName = cleanName.replace(/\(\d{4}\)|1080p|720p|4k|bluray|x264|hevc|webrip/gi, '').trim();

        if (!cleanName) return null;

        const url = `https://itunes.apple.com/search?entity=movie&term=${encodeURIComponent(cleanName)}&limit=1`;
        const res = await fetch(url);
        if (!res.ok) return null;

        const data = await res.json();
        if (data.results && data.results.length > 0) {
            // Get the highest resolution artwork (replace 100x100 with a larger size like 600x600)
            const artwork = data.results[0].artworkUrl100;
            return artwork ? artwork.replace('100x100bb', '600x600bb') : null;
        }
    } catch (e) {
        console.error("Failed to fetch poster:", e);
    }
    return null;
}

export async function POST(req: Request) {
    const session = await getBypassSession();
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const folderId = formData.get("folderId") as string | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const objectKey = `uploads/${crypto.randomUUID()}-${file.name}`;

        // 1. Upload to MinIO using streaming multipart upload
        const upload = new Upload({
            client: s3,
            params: {
                Bucket: process.env.MINIO_BUCKET!,
                Key: objectKey,
                Body: file.stream(),
                ContentType: file.type || "application/octet-stream",
            },
            queueSize: 4, // concurrent parts
            partSize: 5 * 1024 * 1024, // 5MB parts
        });

        await upload.done();

        // 2. Try fetching poster for videos
        let posterUrl: string | null = null;
        if (file.type?.startsWith("video/")) {
            posterUrl = await fetchMoviePoster(file.name);
        }

        // 3. Save metadata to Prisma
        const created = await prisma.file.create({
            data: {
                ownerId: user.id,
                objectKey,
                name: file.name,
                mimeType: file.type || "application/octet-stream",
                size: file.size,
                folderId: folderId || null,
                posterUrl // Include custom poster if found
            },
        });

        return NextResponse.json(created);
    } catch (error: any) {
        console.error("Proxy upload error:", error);
        return NextResponse.json({ error: "Upload failed: " + error.message }, { status: 500 });
    }
}
