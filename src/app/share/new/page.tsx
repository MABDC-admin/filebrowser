"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function NewSharePage() {
  const [fileId, setFileId] = useState<string>("");
  const [hours, setHours] = useState<number>(24);
  const [link, setLink] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const f = sp.get("file");
    if (f) setFileId(f);
  }, []);

  async function createShare() {
    setErr("");
    setLink("");
    setLoading(true);
    setCopied(false);
    if (!fileId) {
      setErr("Missing file id.");
      setLoading(false);
      return;
    }
    const expiresAt = hours > 0 ? new Date(Date.now() + hours * 3600 * 1000).toISOString() : null;

    const r = await fetch("/api/shares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId, expiresAt })
    });

    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setErr(j.error ?? "Failed to create share.");
      setLoading(false);
      return;
    }

    const j = await r.json();
    // Use dynamic window.location.origin so it adapts to localhost vs VPS IP seamlessly.
    setLink(`${window.location.origin}/share/${j.token}`);
    setLoading(false);
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: "80vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div className="file-card" style={{ padding: 40, width: "100%", maxWidth: 520 }}>
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <div style={{ width: 64, height: 64, background: "#e0e7ff", color: "var(--primary)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
          </div>
          <h1 style={{ fontSize: 28, marginBottom: 8, color: "var(--text-primary)", fontWeight: 700 }}>Share File</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>Generate a secure, expiring public link.</p>
        </div>

        <div style={{ display: "grid", gap: 24 }}>
          <label style={{ display: "grid", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Linked File ID</span>
            <input
              value={fileId}
              readOnly
              style={{
                width: "100%",
                background: "#f3f4f6",
                border: "1px solid var(--border-color)",
                padding: "12px 16px",
                borderRadius: 8,
                outline: "none",
                color: "var(--text-secondary)",
                fontSize: 14,
                cursor: "not-allowed",
                fontFamily: "monospace"
              }}
            />
          </label>

          <label style={{ display: "grid", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Expiration (Hours)</span>
            <input
              type="number"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              style={{
                width: "100%",
                background: "white",
                border: "1px solid var(--border-color)",
                padding: "12px 16px",
                borderRadius: 8,
                outline: "none",
                color: "var(--text-primary)",
                fontSize: 14,
                transition: "border-color 0.2s"
              }}
            />
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Set to 0 for a link that never expires.</span>
          </label>

          <button onClick={createShare} className="btn-primary" disabled={loading} style={{ width: "100%", marginTop: 8, padding: "14px 20px", fontSize: 16, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
            {loading ? "Generating Link..." : "Create Public Link"}
          </button>

          {err && <div style={{ padding: 16, background: "#fee2e2", color: "#dc2626", borderRadius: 8, fontSize: 14, border: "1px solid #f87171", textAlign: "center", fontWeight: 500 }}>{err}</div>}

          {link && (
            <div style={{ marginTop: 8, padding: 20, background: "#f8fafc", border: "1px solid var(--border-color)", borderRadius: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 }}>Ready to Share</div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  value={link}
                  readOnly
                  style={{
                    flex: 1,
                    background: "white",
                    border: "1px solid var(--border-color)",
                    padding: "12px 16px",
                    borderRadius: 8,
                    color: "var(--text-primary)",
                    fontSize: 14,
                    outline: "none"
                  }}
                  onClick={(e) => e.currentTarget.select()}
                />
                <button onClick={handleCopy} className={copied ? "btn-primary" : "btn-outline"} style={{ padding: "12px 20px", minWidth: 100 }}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{ marginTop: 32, textAlign: "center" }}>
          <Link href="/" style={{ fontSize: 15, color: "var(--text-secondary)", textDecoration: "none", fontWeight: 500 }}>
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
