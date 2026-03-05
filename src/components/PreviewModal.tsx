"use client";

import { useEffect } from "react";
import { PlyrWrapper } from "./PlyrWrapper";

type PreviewModalProps = {
    file: { id: string; name: string; url: string; mimeType: string };
    onClose: () => void;
};

export default function PreviewModal({ file, onClose }: PreviewModalProps) {
    // Prevent body scroll when modal is open
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "unset";
        };
    }, []);

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.85)",
                zIndex: 1000,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backdropFilter: "blur(4px)"
            }}
            onClick={onClose}
        >
            {/* Top Bar */}
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    padding: "20px 32px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)",
                    color: "white",
                    zIndex: 10
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={{ fontSize: 18, fontWeight: 500, display: "flex", alignItems: "center", gap: 12 }}>
                    {file.name}
                </div>

                <button
                    onClick={onClose}
                    style={{
                        background: "rgba(255,255,255,0.1)",
                        border: "none",
                        color: "white",
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        cursor: "pointer",
                        display: "grid",
                        placeItems: "center",
                        transition: "background 0.2s"
                    }}
                    className="hover:bg-white/20"
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>

            {/* Main Content Area */}
            <div
                style={{
                    width: "100%",
                    maxWidth: 1200,
                    padding: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%"
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {file.mimeType.startsWith("video/") ? (
                    <div style={{ width: "100%", background: "black", borderRadius: 12, overflow: "hidden", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
                        <PlyrWrapper url={file.url} />
                    </div>
                ) : file.mimeType.startsWith("image/") ? (
                    <img
                        src={file.url}
                        alt={file.name}
                        style={{
                            maxWidth: "100%",
                            maxHeight: "85vh",
                            objectFit: "contain",
                            borderRadius: 8,
                            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)"
                        }}
                    />
                ) : (
                    <div style={{ background: "white", padding: 40, borderRadius: 12, textAlign: "center" }}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ margin: "0 auto 16px auto" }}>
                            <path d="M4 4v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.342a2 2 0 0 0-.602-1.43l-4.44-4.342A2 2 0 0 0 13.56 2H6a2 2 0 0 0-2 2z"></path>
                            <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                        </svg>
                        <h3 style={{ fontSize: 18, marginBottom: 8, color: "var(--text-primary)" }}>Preview not available</h3>
                        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>This file type cannot be previewed in the browser.</p>
                        <a href={`/api/files/${file.id}/download`} download className="btn-primary" style={{ textDecoration: "none" }}>Download File</a>
                    </div>
                )}
            </div>
        </div>
    );
}
