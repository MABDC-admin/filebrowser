"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

type ContextMenuProps = {
    x: number;
    y: number;
    onClose: () => void;
    item: { id: string; name: string; type: "folder" | "file"; url?: string };
    onOpenPreview?: () => void;
    onRename?: () => void;
    onDelete?: () => void;
    onMove?: () => void;
    onShare?: () => void;
    onProperties?: () => void;
    onColorChange?: (color: string | null) => void;
};

export default function ContextMenu({ x, y, onClose, item, onOpenPreview, onRename, onDelete, onMove, onShare, onProperties, onColorChange }: ContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        }

        // Slight delay to prevent immediate close on right-click
        setTimeout(() => {
            document.addEventListener("mousedown", handleClickOutside);
        }, 10);

        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    // Handle right-click inside the menu to prevent double menus
    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
    };

    return (
        <div
            ref={menuRef}
            onContextMenu={handleContextMenu}
            style={{
                position: "fixed",
                top: y,
                left: x,
                background: "white",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0,0,0,0.05)",
                borderRadius: 12,
                padding: "8px 0",
                minWidth: 200,
                zIndex: 50,
                fontSize: 14,
                color: "var(--text-primary)"
            }}
        >
            <div
                onClick={() => {
                    if (item.type === 'file' && onOpenPreview) {
                        onOpenPreview();
                    }
                    onClose();
                }}
                style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.1s" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                Open
            </div>

            {item.type === "file" && (
                <div
                    onClick={() => { if (onShare) onShare(); onClose(); }}
                    style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.1s" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                    Share
                </div>
            )}

            <div
                onClick={() => { if (onMove) onMove(); onClose(); }}
                style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.1s" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                Move to...
            </div>

            <div
                onClick={() => { if (onRename) onRename(); onClose(); }}
                style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.1s" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="16 3 21 8 8 21 3 21 3 16 16 3"></polygon></svg>
                Rename
            </div>

            {item.type === "file" && (
                <a
                    href={`/api/files/${item.id}/download`}
                    download
                    onClick={onClose}
                    style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: "inherit", transition: "background 0.1s" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                    Copy/Download
                </a>
            )}

            <div style={{ height: 1, background: "var(--border-color)", margin: "4px 0" }} />

            <div
                onClick={() => { if (onDelete) onDelete(); onClose(); }}
                style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, color: "#ef4444", transition: "background 0.1s" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#fee2e2"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                Delete
            </div>

            <div style={{ height: 1, background: "var(--border-color)", margin: "4px 0" }} />

            <div
                onClick={() => { if (onProperties) onProperties(); onClose(); }}
                style={{ padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.1s" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                Properties
            </div>

            {item.type === "folder" && onColorChange && (
                <>
                    <div style={{ height: 1, background: "var(--border-color)", margin: "4px 0" }} />
                    <div style={{ padding: "8px 16px", fontSize: 12, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>Folder Color</div>
                    <div style={{ display: "flex", gap: 8, padding: "4px 16px 8px 16px" }}>
                        {[
                            { name: "Default", color: null, bg: "#f3f4f6" },
                            { name: "Blue", color: "#3b82f6", bg: "#3b82f6" },
                            { name: "Red", color: "#ef4444", bg: "#ef4444" },
                            { name: "Green", color: "#22c55e", bg: "#22c55e" },
                            { name: "Yellow", color: "#eab308", bg: "#eab308" },
                            { name: "Purple", color: "#a855f7", bg: "#a855f7" },
                        ].map((c) => (
                            <div
                                key={c.name}
                                onClick={() => { onColorChange(c.color); onClose(); }}
                                title={c.name}
                                style={{
                                    width: 20,
                                    height: 20,
                                    borderRadius: "50%",
                                    background: c.bg,
                                    cursor: "pointer",
                                    border: "1px solid rgba(0,0,0,0.1)",
                                    boxSizing: "border-box"
                                }}
                            />
                        ))}
                    </div>
                </>
            )}

        </div>
    );
}
