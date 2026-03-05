import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getBypassSession } from "@/lib/auth-utils";
import Link from "next/link";
import { PlyrWrapper } from "@/components/PlyrWrapper";

export default async function FilePage({ params }: { params: { id: string } }) {
  const session = await getBypassSession();
  if (!session?.user?.email) {
    return (
      <div className="file-card" style={{ maxWidth: 400, margin: "100px auto", textAlign: "center", padding: 32 }}>
        <h2 style={{ marginBottom: 16 }}>Unauthorized</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>Please sign in to view this file.</p>
        <Link href="/login" className="btn-primary">Login</Link>
      </div>
    );
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return <div className="file-card" style={{ maxWidth: 400, margin: "100px auto", padding: 32 }}>User not found.</div>;

  const f = await prisma.file.findFirst({ where: { id: params.id, ownerId: user.id } });
  if (!f) return <div className="file-card" style={{ maxWidth: 400, margin: "100px auto", padding: 32 }}>File not found.</div>;

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: process.env.MINIO_BUCKET!, Key: f.objectKey }),
    { expiresIn: 60 * 10 }
  );

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8, wordBreak: "break-word" }}>{f.name}</h1>
          <div style={{ display: "flex", gap: 12, color: "var(--text-secondary)", fontSize: 13 }}>
            <span style={{ fontWeight: 500, color: "var(--primary)", background: "#e0e7ff", padding: "2px 8px", borderRadius: 4 }}>
              {f.mimeType}
            </span>
            <span>•</span>
            <span>{(f.size / 1024 / 1024).toFixed(2)} MB</span>
            <span>•</span>
            <span>Uploaded {new Date(f.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <a href={`/api/files/${f.id}/download`} className="btn-primary">Download</a>
          <Link href={`/share/new?file=${f.id}`} className="btn-outline">Share via Link</Link>
        </div>
      </header>

      <div className="file-card" style={{ padding: 12, minHeight: 400, display: "grid", placeItems: "center", background: "#f9fafb" }}>
        {f.mimeType.startsWith("image/") ? (
          <img src={url} alt={f.name} style={{ maxWidth: "100%", maxHeight: "70vh", borderRadius: 8, boxShadow: "var(--shadow-md)", border: "1px solid var(--border-color)" }} />
        ) : f.mimeType.startsWith("video/") ? (
          <div style={{ width: "100%", maxHeight: "70vh", borderRadius: 8, overflow: "hidden", boxShadow: "var(--shadow-md)", border: "1px solid var(--border-color)", aspectRatio: "16/9", background: "black" }}>
            <PlyrWrapper url={url} />
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 80, marginBottom: 24 }}>📄</div>
            <p style={{ fontSize: 18, marginBottom: 24, color: "var(--text-secondary)" }}>This file type cannot be previewed.</p>
            <a href={`/api/files/${f.id}/download`} className="btn-primary">Download File</a>
          </div>
        )}
      </div>

      <div style={{ marginTop: 32, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" style={{ color: "var(--text-secondary)", fontSize: 14, fontWeight: 500 }}>← Back to Dashboard</Link>
        <Link href="/gallery" style={{ color: "var(--primary)", fontSize: 14, fontWeight: 500 }}>View in Gallery</Link>
      </div>
    </div>
  );
}
