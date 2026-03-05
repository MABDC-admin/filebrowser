"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ActionBars } from "@/components/ActionBars";

type FileRow = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
  posterUrl: string | null;
};

export default function Gallery() {
  const [files, setFiles] = useState<FileRow[]>([]);
  const [folder, setFolder] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setFolder(sp.get("folder"));
  }, []);

  useEffect(() => {
    setLoading(true);
    const url = folder ? `/api/files?folder=${encodeURIComponent(folder)}` : "/api/files";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setFiles(data);
        setLoading(false);
      });
  }, [folder]);

  return (
    <div>
      <header style={{ marginBottom: 40, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>My Library</h1>
          <p style={{ color: "var(--text-secondary)" }}>
            {folder ? `Viewing files in folder` : "All your photos, videos, and documents"}
          </p>
        </div>
        <Link href="/upload" className="btn-primary">Upload Files</Link>
      </header>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: "var(--text-secondary)" }}>
          <p>Loading files...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="file-card" style={{ padding: 60, textAlign: "center", color: "var(--text-secondary)" }}>
          <p style={{ fontSize: 18, marginBottom: 16 }}>No files found</p>
          <Link href="/upload" className="btn-primary" style={{ margin: "0 auto" }}>Upload something</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: 24 }}>
          {files.map((f) => (
            <div key={f.id} className="file-card">
              {/* Media/Icon Area */}
              <div style={{ height: 160, background: "#f9fafb", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
                {/* Clickable Overlay for Navigation */}
                <Link href={`/file/${f.id}`} style={{ position: "absolute", inset: 0, zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
                  {f.mimeType.startsWith("video/") && (
                    <div style={{ width: 48, height: 48, background: "rgba(0,0,0,0.5)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 4 }}><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    </div>
                  )}
                </Link>

                {f.mimeType.startsWith("image/") ? (
                  <img src={f.url} alt={f.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                ) : f.mimeType.startsWith("video/") ? (
                  <video src={f.url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ fontSize: 64 }}>📄</div>
                )}

                {/* File Type Badge for Media */}
                {f.mimeType.startsWith("image/") || f.mimeType.startsWith("video/") ? (
                  <div style={{ position: "absolute", top: 8, right: 8, padding: "4px 8px", background: "rgba(255,255,255,0.9)", color: "var(--text-primary)", borderRadius: 6, fontSize: 11, fontWeight: 700, boxShadow: "var(--shadow-sm)", zIndex: 5 }}>
                    {f.mimeType.split('/')[1].toUpperCase()}
                  </div>
                ) : null}

                {/* Floating Action Bar Overlay for Files */}
                <div style={{ position: "absolute", zIndex: 20 }}>
                  <ActionBars item={{ id: f.id, name: f.name, isFolder: false }} />
                </div>
              </div>

              {/* Metadata Area */}
              <div style={{ padding: 16, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{ width: 32, height: 32, borderRadius: 6, background: "#e0e7ff", color: "var(--primary)", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                  {f.mimeType.split('/')[1].toUpperCase().substring(0, 4)}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <Link href={`/file/${f.id}`} style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", display: "block", marginBottom: 4 }}>
                    {f.name}
                  </Link>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    {(f.size / 1024 / 1024).toFixed(1)} MB | {new Date(f.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
