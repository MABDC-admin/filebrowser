"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ActionBars } from "@/components/ActionBars";

type FileRow = { id: string; name: string; mimeType: string; url: string; size: number; createdAt: string; posterUrl: string | null };

export default function VideosPage() {
  const [videos, setVideos] = useState<FileRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/files?type=video")
      .then((r) => r.json())
      .then((data) => {
        setVideos(data);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <header style={{ marginBottom: 40, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Video Collection</h1>
          <p style={{ color: "var(--text-secondary)" }}>Your cinematic library, optimized for playback.</p>
        </div>
        <Link href="/upload" className="btn-primary">Upload Video</Link>
      </header>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: "var(--text-secondary)" }}>
          <p>Loading your videos...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="file-card" style={{ padding: 60, textAlign: "center", color: "var(--text-secondary)" }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🎬</div>
          <p style={{ fontSize: 18, marginBottom: 16 }}>No videos found</p>
          <Link href="/upload" className="btn-primary">Upload your first video</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))", gap: 32 }}>
          {videos.map((v) => (
            <div key={v.id} className="file-card">
              <div style={{ position: "relative", borderRadius: "8px 8px 0 0", overflow: "hidden", background: "black", aspectRatio: "16/9", borderBottom: "1px solid var(--border-color)", display: "grid", placeItems: "center" }}>
                {v.posterUrl && (
                  <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${v.posterUrl})`, backgroundSize: "cover", backgroundPosition: "center", opacity: 0.8 }} />
                )}
                <video src={v.url} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", opacity: v.posterUrl ? 0 : 0.7 }} />

                {/* Play Button Overlay (Clickable Link) */}
                <Link href={`/file/${v.id}`} style={{ position: "absolute", inset: 0, zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
                  <div style={{ width: 56, height: 56, background: "rgba(0,0,0,0.5)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 4 }}><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                  </div>
                </Link>

                <div style={{ position: "absolute", zIndex: 20 }}>
                  <ActionBars item={{ id: v.id, name: v.name, isFolder: false }} />
                </div>
              </div>

              <div style={{ padding: 16 }}>
                <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "var(--text-primary)" }} title={v.name}>
                  {v.name}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 16 }}>
                  High Quality • {(v.size / 1024 / 1024).toFixed(1)} MB
                </div>

                <div style={{ display: "flex", gap: 16, borderTop: "1px solid var(--border-color)", paddingTop: 16 }}>
                  <Link href={`/file/${v.id}`} style={{ fontSize: 13, fontWeight: 500, color: "var(--primary)" }}>Open Detail</Link>
                  <a href={`/api/files/${v.id}/download`} style={{ fontSize: 13, fontWeight: 500 }}>Download</a>
                  <Link href={`/share/new?file=${v.id}`} style={{ fontSize: 13, fontWeight: 500, marginLeft: "auto", color: "var(--primary)" }}>Share</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
