"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type FileOrFolderData = {
    id: string;
    name: string;
    isFolder: boolean;
};

export function ActionBars({ item }: { item: FileOrFolderData }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const endpoint = item.isFolder ? `/api/folders/${item.id}` : `/api/files/${item.id}`;

    async function handleDelete() {
        if (!confirm(`Are you sure you want to delete ${item.name}?`)) return;
        setLoading(true);
        const r = await fetch(endpoint, { method: "DELETE" });
        if (r.ok) {
            router.refresh();
        } else {
            alert("Failed to delete.");
        }
        setLoading(false);
    }

    async function handleRename() {
        const newName = prompt(`Rename ${item.name} to:`, item.name);
        if (!newName || newName === item.name) return;
        setLoading(true);
        const r = await fetch(endpoint, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newName })
        });
        if (r.ok) {
            router.refresh();
        } else {
            alert("Failed to rename.");
        }
        setLoading(false);
    }

    async function handleMove() {
        if (item.isFolder) {
            alert("Moving folders is disabled. Please create a new folder.");
            return;
        }

        const folderId = prompt("Enter the ID of the destination folder (or type 'none' to move to root):");
        if (folderId === null) return;

        setLoading(true);
        const r = await fetch(endpoint, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ folderId: folderId.trim() || 'none' })
        });
        if (r.ok) {
            router.refresh();
        } else {
            alert("Failed to move file.");
        }
        setLoading(false);
    }

    async function handleShare() {
        if (item.isFolder) {
            alert("Sharing folders is not currently supported.");
            return;
        }
        router.push(`/share/new?file=${item.id}`);
    }

    if (loading) return (
        <div className="card-action-bar" style={{ opacity: 1, visibility: "visible", transform: "translateX(-50%) translateY(-12px)" }}>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Working...</span>
        </div>
    )

    return (
        <div className="card-action-bar">
            {!item.isFolder && (
                <span className="action-icon" title="Copy Link/Share" onClick={(e) => { e.preventDefault(); handleShare(); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                </span>
            )}
            <span className="action-icon" title="Rename" onClick={(e) => { e.preventDefault(); handleRename(); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="16 3 21 8 8 21 3 21 3 16 16 3"></polygon></svg>
            </span>
            {!item.isFolder && (
                <span className="action-icon" title="Move" onClick={(e) => { e.preventDefault(); handleMove(); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                </span>
            )}
            {!item.isFolder && (
                <a className="action-icon" title="Download" href={`/api/files/${item.id}/download`} download>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                </a>
            )}
            <span className="action-icon" title="Delete" onClick={(e) => { e.preventDefault(); handleDelete(); }} style={{ color: "#ef4444" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </span>
        </div>
    );
}
