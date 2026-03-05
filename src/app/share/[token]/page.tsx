"use client";

import { useEffect, useState } from "react";
import { PlyrWrapper } from "@/components/PlyrWrapper";

type ShareData = {
  name: string;
  mimeType: string;
  size: number;
  url: string;
};

export default function ShareView({ params }: { params: { token: string } }) {
  const [data, setData] = useState<ShareData | null>(null);
  const [err, setErr] = useState<string>("");

  useEffect(() => {
    fetch(`/api/shares/${params.token}`)
      .then(async (r) => {
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          throw new Error(j.error ?? "Share not found");
        }
        return r.json();
      })
      .then(setData)
      .catch((e) => setErr(String(e.message || e)));
  }, [params.token]);

  if (err) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f3f4f6" }}>
        <div className="file-card" style={{ padding: 40, textAlign: "center", maxWidth: 400 }}>
          <h2 style={{ marginBottom: 16, color: "#ef4444" }}>Share Link Error</h2>
          <p style={{ color: "var(--text-secondary)" }}>{err}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f3f4f6" }}>
        <div style={{ color: "var(--text-secondary)" }}>Loading shared file...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f3f4f6", padding: "40px 20px" }}>
      <div className="file-card" style={{ maxWidth: 800, margin: "0 auto", overflow: "hidden" }}>
        <div style={{ padding: 24, borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 24, margin: "0 0 8px 0", wordBreak: "break-word" }}>{data.name}</h1>
            <div style={{ color: "var(--text-secondary)", fontSize: 13, display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontWeight: 600, color: "var(--primary)", background: "#e0e7ff", padding: "2px 8px", borderRadius: 4 }}>
                {data.mimeType}
              </span>
              <span>•</span>
              <span>{(data.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
          </div>
          <a href={data.url} download className="btn-primary">Download File</a>
        </div>

        <div style={{ background: "#f9fafb", minHeight: 400, display: "grid", placeItems: "center", padding: 24 }}>
          {data.mimeType.startsWith("image/") ? (
            <img src={data.url} alt={data.name} style={{ maxWidth: "100%", maxHeight: "60vh", borderRadius: 8, boxShadow: "var(--shadow-md)", border: "1px solid var(--border-color)" }} />
          ) : data.mimeType.startsWith("video/") ? (
            <div style={{ width: "100%", maxHeight: "70vh", borderRadius: 8, overflow: "hidden", boxShadow: "var(--shadow-md)", border: "1px solid var(--border-color)", aspectRatio: "16/9", background: "black" }}>
              <PlyrWrapper url={data.url} />
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: 60 }}>
              <div style={{ fontSize: 80, marginBottom: 24 }}>📄</div>
              <p style={{ fontSize: 18, color: "var(--text-secondary)" }}>This file type is not previewable.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
