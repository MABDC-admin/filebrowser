"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Folder = { id: string; name: string };

export default function UploadPage() {
  const [msg, setMsg] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [folders, setFolders] = useState<Folder[]>([]);
  const [folderId, setFolderId] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/folders")
      .then((r) => (r.ok ? r.json() : []))
      .then(setFolders);
  }, []);

  async function onPick(file: File | null) {
    if (!file) return;

    setStatus("uploading");
    setMsg("Uploading file (via secure proxy)...");
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);
    if (folderId) formData.append("folderId", folderId);

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percentComplete = Math.round((e.loaded / e.total) * 100);
        setProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setProgress(100);
        setStatus("success");
        setMsg("File uploaded successfully!");

        setTimeout(() => {
          router.push("/gallery");
        }, 1500);
      } else {
        setStatus("error");
        try {
          const errData = JSON.parse(xhr.responseText);
          setMsg(errData.error || "Upload failed");
        } catch (_) {
          setMsg("Upload failed");
        }
      }
    };

    xhr.onerror = () => {
      setStatus("error");
      setMsg("An unexpected error occurred during the upload.");
    };

    xhr.open("POST", "/api/upload/proxy");
    xhr.send(formData);
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <header style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, marginBottom: 8 }}>Upload Files</h1>
        <p style={{ color: "var(--text-secondary)" }}>Securely store your documents, images, and videos.</p>
      </header>

      <div className="glass-card" style={{ padding: 40, textAlign: "center" }}>
        {status === "idle" ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: "2px dashed var(--glass-border)",
              borderRadius: 20,
              padding: "60px 40px",
              cursor: "pointer",
              transition: "var(--transition)"
            }}
            onMouseOver={(e) => (e.currentTarget.style.borderColor = "var(--primary)")}
            onMouseOut={(e) => (e.currentTarget.style.borderColor = "var(--glass-border)")}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>☁️</div>
            <h3 style={{ marginBottom: 8, fontSize: 20 }}>Select or Drop Files</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Maximum file size: 2GB</p>
            <button className="btn-primary" style={{ marginTop: 24 }}>Browse Files</button>
          </div>
        ) : (
          <div style={{ padding: "20px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 20 }}>
              {status === "uploading" ? "🚀" : status === "success" ? "✅" : "⚠️"}
            </div>
            <h3 style={{ marginBottom: 12 }}>{status.charAt(0).toUpperCase() + status.slice(1)}</h3>
            <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>{msg}</p>

            {status === "uploading" && (
              <div style={{ width: "100%", height: 8, background: "rgba(0,0,0,0.2)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${progress}%`, height: "100%", background: "var(--primary)", transition: "width 0.4s ease" }} />
              </div>
            )}

            {(status === "success" || status === "error") && (
              <button
                className="btn-primary"
                onClick={() => { setStatus("idle"); setMsg(""); setProgress(0); }}
                style={{ background: status === "error" ? "rgba(255,255,255,0.1)" : "var(--primary)" }}
              >
                {status === "success" ? "Upload Another" : "Try Again"}
              </button>
            )}
          </div>
        )}

        <div style={{ marginTop: 32, textAlign: "left", maxWidth: 400, margin: "32px auto 0" }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
            TARGET FOLDER
          </label>
          <select
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            style={{
              width: "100%",
              background: "rgba(0,0,0,0.2)",
              border: "1px solid var(--glass-border)",
              padding: "12px",
              borderRadius: 10,
              color: "white",
              outline: "none"
            }}
          >
            <option value="">Root Directory</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        style={{ display: "none" }}
      />

      <div style={{ marginTop: 32, textAlign: "center" }}>
        <Link href="/" style={{ color: "var(--text-secondary)", fontSize: 14 }}>← Back to Dashboard</Link>
      </div>

      {status === "error" && msg.includes("CORS") && (
        <div className="glass-card" style={{ marginTop: 24, padding: 20, borderLeft: "4px solid #f87171" }}>
          <h4 style={{ color: "#f87171", marginBottom: 8 }}>MinIO CORS Configuration Needed</h4>
          <p style={{ fontSize: 13, lineHeight: 1.6 }}>
            The "Failed to fetch" error usually means your browser is blocking the request to MinIO.
            To fix this, go to your MinIO Console → Configuration → Region/CORS and add <strong>{window.location.origin}</strong> to the allowed origins.
          </p>
        </div>
      )}
    </div>
  );
}
