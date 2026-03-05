"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Folder = { id: string; name: string };

export default function FoldersPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      const r = await fetch("/api/folders");
      if (r.ok) setFolders(await r.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function createFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const r = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() })
    });
    if (r.ok) {
      setName("");
      refresh();
    }
  }

  async function removeFolder(id: string) {
    if (!confirm("Are you sure you want to delete this folder? Files will be detached but not deleted.")) return;
    const r = await fetch(`/api/folders/${id}`, { method: "DELETE" });
    if (r.ok) refresh();
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      <header style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, marginBottom: 8 }}>Directory Management</h1>
        <p style={{ color: "var(--text-secondary)" }}>Create and organize folders for your files.</p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 32 }}>
        <aside>
          <div className="file-card" style={{ padding: 24, position: "sticky", top: 40 }}>
            <h3 style={{ marginBottom: 16, fontSize: 18 }}>New Folder</h3>
            <form onSubmit={createFolder} style={{ display: "grid", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>
                  FOLDER NAME
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Travel 2024"
                  style={{
                    width: "100%",
                    background: "#f9fafb",
                    border: "1px solid var(--border-color)",
                    padding: "10px 14px",
                    borderRadius: 8,
                    color: "var(--text-primary)",
                    outline: "none",
                    fontSize: 14,
                    transition: "var(--transition)"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
                  onBlur={(e) => e.target.style.borderColor = "var(--border-color)"}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                Create Directory
              </button>
            </form>
          </div>
        </aside>

        <main>
          <div className="file-card" style={{ padding: 32 }}>
            <h3 style={{ marginBottom: 20, fontSize: 18 }}>Existing Folders</h3>

            {loading ? (
              <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "40px 0" }}>Loading folders...</p>
            ) : folders.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-secondary)" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📁</div>
                <p>No folders found. Create one to get started.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {folders.map((f) => (
                  <div
                    key={f.id}
                    className="file-card"
                    style={{
                      padding: "16px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      background: "#f9fafb",
                      border: "1px solid var(--border-color)",
                      boxShadow: "none"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                      <div>
                        <Link href={`/gallery?folder=${f.id}`} style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)" }}>{f.name}</Link>
                        <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>ID: {f.id.slice(0, 8)}...</div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFolder(f.id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ef4444",
                        cursor: "pointer",
                        fontSize: 13,
                        fontWeight: 500,
                        padding: "6px 12px",
                        borderRadius: 6,
                        transition: "background 0.2s ease"
                      }}
                      onMouseOver={(e) => e.currentTarget.style.background = "#fee2e2"}
                      onMouseOut={(e) => e.currentTarget.style.background = "none"}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 32, textAlign: "center" }}>
            <Link href="/" style={{ color: "var(--primary)", fontSize: 14, fontWeight: 500 }}>← Back to Dashboard</Link>
          </div>
        </main>
      </div>
    </div>
  );
}
