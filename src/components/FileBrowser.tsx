"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PreviewModal from "./PreviewModal";
import ContextMenu from "./ContextMenu";
import BlankContextMenu from "./BlankContextMenu";

// Define Types
type Folder = { id: string; name: string; parentId: string | null; createdAt: string; color: string | null };
type FileRow = { id: string; name: string; mimeType: string; size: number; url: string; createdAt: string; posterUrl: string | null };

export default function FileBrowser({ initialFolderId }: { initialFolderId: string | null }) {
    const router = useRouter();

    const [folderId, setFolderId] = useState<string | null>(initialFolderId);
    const [folders, setFolders] = useState<Folder[]>([]);
    const [files, setFiles] = useState<FileRow[]>([]);
    const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState<{ id: string, type: 'folder' | 'file' } | null>(null);
    const [selectedItems, setSelectedItems] = useState<{ id: string, type: 'folder' | 'file' }[]>([]);

    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, item: any } | null>(null);
    const [blankContextMenu, setBlankContextMenu] = useState<{ x: number, y: number } | null>(null);
    const [previewFile, setPreviewFile] = useState<FileRow | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Modal States
    const [renameModal, setRenameModal] = useState<{ id: string, name: string, type: 'folder' | 'file' } | null>(null);
    const [shareModal, setShareModal] = useState<{ id: string, name: string, type: 'folder' | 'file' } | null>(null);
    const [propertiesModal, setPropertiesModal] = useState<FileRow | null>(null);
    const [moveModal, setMoveModal] = useState<{ id: string, name: string, type: 'folder' | 'file' } | null>(null);
    const [uploadModal, setUploadModal] = useState(false);
    const [newMenu, setNewMenu] = useState<{ x: number, y: number } | null>(null);
    const [shareLink, setShareLink] = useState("");

    // File Upload State
    const [uploadFiles, setUploadFiles] = useState<File[]>([]);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{ currentFile: string, progress: number, index: number, total: number } | null>(null);
    const [hoveredFileId, setHoveredFileId] = useState<string | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData(folderId, searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [folderId, searchQuery]);

    async function fetchData(fId: string | null, search?: string) {
        setLoading(true);
        setSelectedItem(null);
        try {
            // 1. Fetch Folders
            let folderUrl = fId ? `/api/folders?parentId=${fId}` : `/api/folders`;
            if (search) folderUrl = `/api/folders?q=${encodeURIComponent(search)}`;
            const folderRes = await fetch(folderUrl);
            const folderData = await folderRes.json();
            setFolders(folderData || []);

            // 2. Fetch Files
            let fileUrl = fId ? `/api/files?folder=${fId}` : `/api/files`;
            if (search) fileUrl = `/api/files?q=${encodeURIComponent(search)}`;
            const fileRes = await fetch(fileUrl);
            const fileData = await fileRes.json();
            setFiles(fileData || []);

            // 3. Fetch Current Folder Meta for Breadcrumbs
            if (fId && !search) {
                const curFolderRes = await fetch(`/api/folders/${fId}`);
                if (curFolderRes.ok) {
                    const curFolderData = await curFolderRes.json();
                    setCurrentFolder(curFolderData);
                }
            } else {
                setCurrentFolder(null);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async (item: { id: string, type: 'folder' | 'file' }) => {
        if (!confirm("Are you sure you want to delete this item?")) return;
        try {
            await fetch(`/api/${item.type}s/${item.id}`, { method: 'DELETE' });
            fetchData(folderId);
        } catch (e) {
            console.error(e);
        }
    };

    const handleBulkDelete = async () => {
        if (selectedItems.length === 0) return;
        if (!confirm(`Are you sure you want to delete ${selectedItems.length} items?`)) return;

        setLoading(true);
        try {
            await Promise.all(
                selectedItems.map(item =>
                    fetch(`/api/${item.type}s/${item.id}`, { method: 'DELETE' })
                )
            );
            setSelectedItems([]);
            fetchData(folderId);
        } catch (e) {
            console.error(e);
            alert("Failed to delete some items");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectAll = () => {
        if (selectedItems.length === folders.length + files.length && selectedItems.length > 0) {
            setSelectedItems([]);
        } else {
            const allFolders = folders.map(f => ({ id: f.id, type: 'folder' as const }));
            const allFiles = files.map(f => ({ id: f.id, type: 'file' as const }));
            setSelectedItems([...allFolders, ...allFiles]);
        }
    };

    const toggleSelection = (e: React.MouseEvent, id: string, type: 'folder' | 'file') => {
        e.stopPropagation();
        setSelectedItems(prev => {
            const exists = prev.find(item => item.id === id && item.type === type);
            if (exists) {
                return prev.filter(item => !(item.id === id && item.type === type));
            } else {
                return [...prev, { id, type }];
            }
        });
    };

    const handleRename = (item: { id: string, name: string, type: 'folder' | 'file' }) => {
        setRenameModal(item);
    };

    const handleMove = (item: { id: string, name: string, type: 'folder' | 'file' }) => {
        setMoveModal(item);
    };

    const handleShare = async (item: { id: string, name: string, type: 'folder' | 'file' }) => {
        if (item.type !== 'file') {
            alert("Only files can be shared currently.");
            return;
        }
        setShareModal(item);
        setShareLink("Generating link...");
        try {
            const ipRes = await fetch("/api/utils/ip");
            const ipData = await ipRes.json();
            const shareRes = await fetch("/api/shares", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fileId: item.id })
            });
            const shareData = await shareRes.json();
            let port = window.location.port ? `:${window.location.port}` : '';
            setShareLink(`http://${ipData.ip}${port}/share/${shareData.token}`);
        } catch (e) {
            console.error(e);
            setShareLink("Error generating link");
        }
    };

    const handleProperties = (item: any) => {
        if (item.type === 'file') setPropertiesModal(item);
    };

    const handleColorChange = async (folderId: string, color: string | null) => {
        try {
            const res = await fetch(`/api/folders/${folderId}/color`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ color })
            });
            if (res.ok) {
                // Optimistically update or just refetch
                fetchData(folderId);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateFolder = async () => {
        const name = window.prompt("Enter folder name:", "New Folder");
        if (!name) return;
        try {
            const res = await fetch('/api/folders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, parentId: folderId })
            });
            if (res.ok) fetchData(folderId);
            else alert("Failed to create folder");
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateTextFile = async () => {
        const name = window.prompt("Enter text file name:", "New Text Document.txt");
        if (!name) return;
        setLoading(true);
        try {
            const fileName = name.toLowerCase().endsWith('.txt') ? name : `${name}.txt`;
            const file = new File([" "], fileName, { type: "text/plain" }); // space to ensure size > 0
            const formData = new FormData();
            formData.append("file", file);
            if (folderId) formData.append("folderId", folderId);
            const res = await fetch("/api/upload/proxy", { method: "POST", body: formData });
            if (res.ok) fetchData(folderId);
            else {
                const err = await res.json();
                alert("Failed to create file: " + (err.error || "Unknown error"));
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (uploadFiles.length === 0) return;

        setUploading(true);
        try {
            for (let i = 0; i < uploadFiles.length; i++) {
                const file = uploadFiles[i];

                setUploadProgress({
                    currentFile: file.name,
                    progress: 0,
                    index: i + 1,
                    total: uploadFiles.length
                });

                await new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest();
                    xhr.open("POST", "/api/upload/proxy");

                    xhr.upload.onprogress = (event) => {
                        if (event.lengthComputable) {
                            const percentComplete = (event.loaded / event.total) * 100;
                            setUploadProgress(prev => prev ? { ...prev, progress: Math.round(percentComplete) } : null);
                        }
                    };

                    xhr.onload = () => {
                        if (xhr.status >= 200 && xhr.status < 300) {
                            resolve(JSON.parse(xhr.responseText));
                        } else {
                            try {
                                const err = JSON.parse(xhr.responseText);
                                reject(new Error(err.error || `Failed to upload ${file.name}`));
                            } catch {
                                reject(new Error(`Failed to upload ${file.name}`));
                            }
                        }
                    };

                    xhr.onerror = () => reject(new Error("Network Error"));

                    const formData = new FormData();
                    formData.append("file", file);
                    if (folderId) formData.append("folderId", folderId);

                    xhr.send(formData);
                });
            }
            setUploadModal(false);
            setUploadFiles([]);
            fetchData(folderId);
        } catch (error: any) {
            console.error(error);
            alert(error.message || "Upload error.");
        } finally {
            setUploading(false);
            setUploadProgress(null);
        }
    };

    // --- Rendering Helpers ---
    function getFileIcon(file: FileRow) {
        const isHovered = hoveredFileId === file.id;

        if (file.mimeType.startsWith("video/")) {
            return (
                <div style={{ width: "100%", height: "100%", background: "black", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
                    {file.posterUrl && !isHovered && (
                        <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${file.posterUrl})`, backgroundSize: "cover", backgroundPosition: "center", opacity: 0.8 }} />
                    )}
                    <video
                        src={file.url}
                        muted
                        autoPlay={isHovered}
                        loop={isHovered}
                        preload="metadata"
                        poster={file.posterUrl || undefined}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            opacity: isHovered ? 1 : (file.posterUrl ? 0 : 0.7),
                            position: "relative",
                            zIndex: 1
                        }}
                    />
                    {!isHovered && (
                        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
                            <div style={{ width: 40, height: 40, background: "rgba(255,255,255,0.2)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(255,255,255,0.5)", backdropFilter: "blur(4px)" }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 3 }}><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        if (file.mimeType.startsWith("image/")) {
            return (
                <div style={{ width: "100%", height: "100%", borderRadius: 8, overflow: "hidden", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <img
                        src={file.url}
                        alt={file.name}
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                        loading="lazy"
                    />
                </div>
            );
        }

        // Simulate DOCX, PDF, generic icons
        const ext = file.name.split('.').pop()?.toUpperCase() || "FILE";
        let bgColor = "#6366f1"; // Default purple
        if (ext === "DOCX" || ext === "DOC") bgColor = "#2563eb"; // Blue
        if (ext === "PDF") bgColor = "#ef4444"; // Red
        if (ext === "XLSX" || ext === "XLS") bgColor = "#16a34a"; // Green
        if (ext === "PNG" || ext === "JPG") bgColor = "#a855f7"; // Purple

        return (
            <div style={{ width: 56, height: 64, background: "transparent", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="56" height="64" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.342a2 2 0 0 0-.602-1.43l-4.44-4.342A2 2 0 0 0 13.56 2H6a2 2 0 0 0-2 2z" fill="#f9fafb"></path>
                    <path d="M14 2v4a2 2 0 0 0 2 2h4" stroke="#d1d5db"></path>
                </svg>
                <div style={{ position: "absolute", top: 24, background: bgColor, color: "white", padding: "4px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, letterSpacing: 0.5 }}>
                    {ext.substring(0, 4)}
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
            {/* Top Header / Breadcrumbs */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 24px", borderBottom: "1px solid var(--border-color)", background: "white", zIndex: 10, flexWrap: "wrap", justifyContent: "space-between" }}>
                <div style={{ fontSize: 16, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 8, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
                    <span style={{ cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => setFolderId(null)}>My Files</span>
                    {folderId && currentFolder && (
                        <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><polyline points="9 18 15 12 9 6"></polyline></svg>
                            <span style={{ color: "var(--text-primary)", fontWeight: 500, whiteSpace: "nowrap" }}>{currentFolder.name}</span>
                        </>
                    )}
                </div>

                {/* User Avatar Placeholder */}
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#e5e7eb", display: "grid", placeItems: "center" }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="action-bar-container">
                <div className="action-buttons-group">
                    <button
                        onClick={handleSelectAll}
                        style={{ background: "white", color: "var(--text-primary)", border: "1px solid var(--border-color)", padding: "7px 12px", borderRadius: 6, fontWeight: 500, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
                        title="Select All"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
                        <span className="hidden sm:inline">Select All</span>
                    </button>

                    {/* Blue + New Button with Dropdown arrow */}
                    <div style={{ display: "flex", borderRadius: 6, overflow: "visible", position: "relative" }}>
                        <button
                            onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setNewMenu({ x: rect.left, y: rect.bottom + 4 });
                            }}
                            style={{ background: "#2563eb", color: "white", border: "none", padding: "8px 16px", fontWeight: 500, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                        >
                            + New
                            <svg style={{ marginLeft: 4 }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </button>

                        {newMenu && (
                            <div style={{ position: "fixed", top: newMenu.y, left: newMenu.x, background: "white", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)", borderRadius: 8, padding: "8px 0", minWidth: 160, zIndex: 60, border: "1px solid var(--border-color)" }}>
                                <div onClick={() => { handleCreateFolder(); setNewMenu(null); }} style={{ padding: "8px 16px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 10 }}>Folder</div>
                                <div onClick={() => { handleCreateTextFile(); setNewMenu(null); }} style={{ padding: "8px 16px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 10 }}>Text Document</div>
                                <div onClick={() => { setUploadModal(true); setNewMenu(null); }} style={{ padding: "8px 16px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 10, borderTop: "1px solid #f3f4f6" }}>Upload File</div>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleCreateFolder}
                        style={{ background: "white", color: "var(--text-primary)", border: "1px solid var(--border-color)", padding: "7px 12px", borderRadius: 6, fontWeight: 500, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                        Folder
                    </button>

                    <button style={{ background: "white", color: "var(--text-primary)", border: "1px solid var(--border-color)", padding: "7px 12px", borderRadius: 6, fontWeight: 500, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                        List
                    </button>

                    <button onClick={() => setUploadModal(true)} style={{ background: "#2563eb", color: "white", textDecoration: "none", padding: "8px 16px", borderRadius: 6, fontWeight: 500, border: "none", fontSize: 14, display: "flex", alignItems: "center", cursor: "pointer", gap: 8 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        Upload
                    </button>
                </div>

                <div className="search-container">
                    <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <input
                            type="text"
                            placeholder="Search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ width: "100%", padding: "8px 12px 8px 32px", border: "1px solid var(--border-color)", borderRadius: 6, fontSize: 14, outline: "none", color: "var(--text-primary)" }}
                        />
                    </div>

                    <div style={{ display: "flex", gap: 4 }}>
                        <button style={{ padding: 6, background: "transparent", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                        </button>
                        <button style={{ padding: 6, background: "transparent", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Grid View */}
            <div
                style={{ flex: 1, overflowY: "auto", padding: "0 24px 40px 24px" }}
                onContextMenu={(e) => {
                    // Prevent default so the blank context menu appears
                    e.preventDefault();
                    if (e.target === e.currentTarget) {
                        setBlankContextMenu({ x: e.clientX, y: e.clientY });
                        setContextMenu(null);
                        setSelectedItem(null);
                    }
                }}
            >
                {loading ? (
                    <div style={{ padding: 40, textAlign: "center", color: "var(--text-secondary)" }}>Loading...</div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, pointerEvents: "none" }}>
                        {/* Render Folders First */}
                        {folders.map(f => {
                            const isSelected = selectedItem?.id === f.id && selectedItem.type === 'folder';
                            const isMultiSelected = selectedItems.some(item => item.id === f.id && item.type === 'folder');
                            const isHovered = hoveredFileId === f.id;
                            return (
                                <div
                                    key={f.id}
                                    onMouseEnter={() => setHoveredFileId(f.id)}
                                    onMouseLeave={() => setHoveredFileId(null)}
                                    onClick={(e) => {
                                        if (selectedItems.length > 0) {
                                            toggleSelection(e, f.id, 'folder');
                                            return;
                                        }
                                        e.stopPropagation();
                                        setSelectedItem({ id: f.id, type: 'folder' });
                                        setContextMenu(null);
                                        setFolderId(f.id);
                                        setSearchQuery(""); // Clear search when entering folder
                                    }}
                                    onContextMenu={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedItem({ id: f.id, type: 'folder' });
                                        setContextMenu({ x: e.clientX, y: e.clientY, item: { id: f.id, name: f.name, type: 'folder' } });
                                    }}
                                    style={{
                                        background: isMultiSelected ? "#eef2ff" : (isSelected ? "#eff6ff" : "white"),
                                        border: isMultiSelected ? "1px solid #6366f1" : (isSelected ? "1px solid #3b82f6" : "1px solid var(--border-color)"),
                                        borderRadius: 12,
                                        padding: 16,
                                        cursor: "pointer",
                                        boxShadow: isMultiSelected ? "0 0 0 1px #6366f1" : (isSelected ? "0 0 0 1px #3b82f6" : "0 1px 3px rgba(0,0,0,0.02)"),
                                        userSelect: "none",
                                        position: "relative",
                                        pointerEvents: "auto"
                                    }}
                                >
                                    <div style={{ position: "absolute", top: 8, left: 8, zIndex: 10, opacity: (isHovered || isMultiSelected) ? 1 : 0, transition: "opacity 0.2s" }} onClick={(e) => toggleSelection(e, f.id, 'folder')}>
                                        <input type="checkbox" checked={isMultiSelected} readOnly style={{ width: 18, height: 18, cursor: "pointer" }} />
                                    </div>
                                    <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                                        {/* Big Folder Icon */}
                                        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke={f.color || "#9ca3af"} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" fill={f.color ? `${f.color}20` : "#f3f4f6"}></path>
                                        </svg>
                                    </div>
                                    <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</div>
                                </div>
                            );
                        })}

                        {files.map(f => {
                            const isSelected = selectedItem?.id === f.id && selectedItem.type === 'file';
                            const isMultiSelected = selectedItems.some(item => item.id === f.id && item.type === 'file');
                            const isHovered = hoveredFileId === f.id;
                            return (
                                <div
                                    key={f.id}
                                    onMouseEnter={() => setHoveredFileId(f.id)}
                                    onMouseLeave={() => setHoveredFileId(null)}
                                    onClick={(e) => {
                                        if (selectedItems.length > 0) {
                                            toggleSelection(e, f.id, 'file');
                                            return;
                                        }
                                        setSelectedItem({ id: f.id, type: 'file' });
                                        setContextMenu(null);
                                        setPreviewFile(f);
                                    }}
                                    onContextMenu={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedItem({ id: f.id, type: 'file' });
                                        setContextMenu({ x: e.clientX, y: e.clientY, item: { ...f, type: 'file' } });
                                    }}
                                    style={{
                                        background: isMultiSelected ? "#eef2ff" : (isSelected ? "#eff6ff" : "white"),
                                        border: isMultiSelected ? "1px solid #6366f1" : (isSelected ? "1px solid #3b82f6" : "1px solid var(--border-color)"),
                                        borderRadius: 12,
                                        padding: "8px 8px 16px 8px",
                                        cursor: "pointer",
                                        boxShadow: isMultiSelected ? "0 0 0 1px #6366f1" : (isSelected ? "0 0 0 1px #3b82f6" : "0 1px 3px rgba(0,0,0,0.02)"),
                                        userSelect: "none",
                                        position: "relative",
                                        pointerEvents: "auto"
                                    }}
                                >
                                    <div style={{ position: "absolute", top: 8, left: 8, zIndex: 10, opacity: (isHovered || isMultiSelected) ? 1 : 0, transition: "opacity 0.2s" }} onClick={(e) => toggleSelection(e, f.id, 'file')}>
                                        <input type="checkbox" checked={isMultiSelected} readOnly style={{ width: 18, height: 18, cursor: "pointer" }} />
                                    </div>
                                    <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, borderRadius: 8, padding: 8 }}>
                                        {getFileIcon(f)}
                                    </div>
                                    <div style={{ padding: "0 8px" }}>
                                        <div style={{ fontWeight: 500, fontSize: 13, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 2 }}>{f.name}</div>
                                        <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                                            {(f.size / 1024 / 1024).toFixed(1)} MB • {new Date(f.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            {/* Overlays */}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    item={contextMenu.item}
                    onClose={() => setContextMenu(null)}
                    onOpenPreview={() => {
                        if (contextMenu.item.type === 'file') {
                            setPreviewFile(contextMenu.item as FileRow);
                        }
                    }}
                    onDelete={() => handleDelete(contextMenu.item)}
                    onRename={() => handleRename(contextMenu.item)}
                    onMove={() => handleMove(contextMenu.item)}
                    onShare={() => handleShare(contextMenu.item)}
                    onProperties={() => handleProperties(contextMenu.item)}
                    onColorChange={(color) => handleColorChange(contextMenu.item.id, color)}
                />
            )}

            {/* Blank Context Menu */}
            {blankContextMenu && (
                <BlankContextMenu
                    x={blankContextMenu.x}
                    y={blankContextMenu.y}
                    onClose={() => setBlankContextMenu(null)}
                    onNewFolder={handleCreateFolder}
                    onNewFile={() => { setUploadModal(true); }}
                    onNewText={handleCreateTextFile}
                />
            )}

            {/* Modals */}

            {/* Upload Modal */}
            {uploadModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
                    <div style={{ background: "white", padding: 24, borderRadius: 12, width: 400, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}>
                        <h3 style={{ margin: "0 0 16px 0", fontSize: 18, color: "var(--text-primary)" }}>Upload File</h3>
                        <form onSubmit={handleUploadSubmit}>
                            <div style={{ border: "2px dashed var(--border-color)", borderRadius: 8, padding: 32, textAlign: "center", marginBottom: 16 }}>
                                <input
                                    type="file"
                                    id="file-upload"
                                    multiple
                                    style={{ display: "none" }}
                                    onChange={(e) => setUploadFiles(Array.from(e.target.files || []))}
                                />
                                <label htmlFor="file-upload" style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                    <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                                        {uploadFiles.length > 0 ? `${uploadFiles.length} file(s) selected` : "Click to select file(s)"}
                                    </span>
                                </label>
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                                <button type="button" onClick={() => { setUploadModal(false); setUploadFiles([]); }} style={{ padding: "8px 16px", border: "1px solid var(--border-color)", background: "white", borderRadius: 6, cursor: "pointer", fontWeight: 500, color: "var(--text-primary)" }}>Cancel</button>
                                <button type="submit" disabled={uploadFiles.length === 0 || uploading} style={{ padding: "8px 16px", border: "none", background: (uploadFiles.length === 0 || uploading) ? "#93c5fd" : "#2563eb", color: "white", borderRadius: 6, cursor: (uploadFiles.length === 0 || uploading) ? "not-allowed" : "pointer", fontWeight: 500 }}>
                                    {uploading ? "Uploading..." : "Upload"}
                                </button>
                            </div>
                            {uploadProgress && (
                                <div style={{ marginTop: 24 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>
                                        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "80%" }}>
                                            Uploading {uploadProgress.index} of {uploadProgress.total}: {uploadProgress.currentFile}
                                        </span>
                                        <span>{uploadProgress.progress}%</span>
                                    </div>
                                    <div style={{ width: "100%", height: 6, background: "var(--border-color)", borderRadius: 3, overflow: "hidden" }}>
                                        <div style={{ width: `${uploadProgress.progress}%`, height: "100%", background: "var(--primary)", transition: "width 0.2s linear" }} />
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            )}

            {/* Rename Modal */}
            {renameModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
                    <div style={{ background: "white", padding: 24, borderRadius: 12, width: 400, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
                        <h3 style={{ margin: "0 0 16px 0", color: "var(--text-primary)" }}>Rename</h3>
                        <input
                            type="text"
                            defaultValue={renameModal.name}
                            id="renameInput"
                            autoFocus
                            style={{ width: "100%", padding: "8px 12px", border: "1px solid var(--border-color)", borderRadius: 6, marginBottom: 24, fontSize: 14, outline: "none" }}
                        />
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                            <button onClick={() => setRenameModal(null)} style={{ background: "transparent", border: "1px solid var(--border-color)", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}>Cancel</button>
                            <button onClick={async () => {
                                const newName = (document.getElementById("renameInput") as HTMLInputElement).value.trim();
                                if (!newName || newName === renameModal.name) return setRenameModal(null);

                                await fetch(`/api/${renameModal.type}s/${renameModal.id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ name: newName })
                                });
                                fetchData(folderId);
                                setRenameModal(null);
                            }} style={{ background: "var(--primary)", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}>Save</button>
                        </div>
                    </div>
                </div>
            )}

            {moveModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
                    <div style={{ background: "white", padding: 24, borderRadius: 12, width: 400, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
                        <h3 style={{ margin: "0 0 16px 0", color: "var(--text-primary)" }}>Move {moveModal.name}</h3>
                        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>Enter destination Folder ID (or 'none' for root):</p>
                        <input
                            type="text"
                            placeholder="Folder ID or 'none'"
                            id="moveInput"
                            autoFocus
                            style={{ width: "100%", padding: "8px 12px", border: "1px solid var(--border-color)", borderRadius: 6, marginBottom: 24, fontSize: 14, outline: "none" }}
                        />
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                            <button onClick={() => setMoveModal(null)} style={{ background: "transparent", border: "1px solid var(--border-color)", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}>Cancel</button>
                            <button onClick={async () => {
                                const newFolderId = (document.getElementById("moveInput") as HTMLInputElement).value.trim();
                                if (!newFolderId) return;

                                const body = moveModal.type === 'file'
                                    ? JSON.stringify({ folderId: newFolderId === "none" ? null : newFolderId })
                                    : JSON.stringify({ parentId: newFolderId === "none" ? null : newFolderId });

                                await fetch(`/api/${moveModal.type}s/${moveModal.id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body
                                });
                                fetchData(folderId);
                                setMoveModal(null);
                            }} style={{ background: "var(--primary)", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}>Move</button>
                        </div>
                    </div>
                </div>
            )}
            {shareModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
                    <div style={{ background: "white", padding: 24, borderRadius: 12, width: 500, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
                        <h3 style={{ margin: "0 0 16px 0", color: "var(--text-primary)" }}>Share Link</h3>
                        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>Anyone with this link can access the file:</p>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
                            <input
                                type="text"
                                value={shareLink}
                                readOnly
                                style={{ flex: 1, padding: "8px 12px", border: "1px solid var(--border-color)", borderRadius: 6, fontSize: 13, outline: "none", background: "#f9fafb", color: "var(--text-primary)" }}
                            />
                            <button onClick={() => {
                                navigator.clipboard.writeText(shareLink);
                                alert("Copied!");
                            }} style={{ background: "var(--primary)", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500, whiteSpace: "nowrap" }}>Copy</button>
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <button onClick={() => setShareModal(null)} style={{ background: "transparent", border: "1px solid var(--border-color)", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}>Done</button>
                        </div>
                    </div>
                </div>
            )}
            {propertiesModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
                    <div style={{ background: "white", padding: 24, borderRadius: 12, width: 500, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
                        <h3 style={{ margin: "0 0 24px 0", color: "var(--text-primary)" }}>Properties</h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            <div><strong style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5 }}>Name</strong><div style={{ fontSize: 14, color: "var(--text-primary)", wordBreak: "break-all" }}>{propertiesModal.name}</div></div>
                            <div><strong style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5 }}>Type</strong><div style={{ fontSize: 14, color: "var(--text-primary)" }}>{propertiesModal.mimeType}</div></div>
                            <div><strong style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5 }}>Size</strong><div style={{ fontSize: 14, color: "var(--text-primary)" }}>{((propertiesModal.size || 0) / 1024 / 1024).toFixed(2)} MB</div></div>
                            <div><strong style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5 }}>MinIO / S3 Location</strong>
                                <a
                                    href={propertiesModal.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ fontSize: 12, color: "var(--primary)", wordBreak: "break-all", background: "#eff6ff", padding: 8, borderRadius: 4, marginTop: 4, display: "block", textDecoration: "none" }}
                                >
                                    {propertiesModal.url}
                                </a>
                            </div>
                            <div><strong style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5 }}>Created</strong><div style={{ fontSize: 14, color: "var(--text-primary)" }}>{new Date(propertiesModal.createdAt).toLocaleString()}</div></div>
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
                            <button onClick={() => setPropertiesModal(null)} style={{ background: "transparent", border: "1px solid var(--border-color)", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}>Close</button>
                        </div>
                    </div>
                </div>
            )}
            {previewFile && (
                <PreviewModal
                    file={previewFile}
                    onClose={() => setPreviewFile(null)}
                />
            )}

            {/* Bulk Action Bar */}
            {selectedItems.length > 0 && (
                <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", background: "white", borderRadius: 32, padding: "12px 24px", display: "flex", alignItems: "center", gap: 24, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)", border: "1px solid var(--border-color)", zIndex: 50 }}>
                    <div style={{ fontWeight: 600 }}>{selectedItems.length} selected</div>
                    <div style={{ display: "flex", gap: 12 }}>
                        <button onClick={handleBulkDelete} style={{ background: "#ef4444", color: "white", padding: "8px 16px", borderRadius: 20, border: "none", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            Delete Selected
                        </button>
                        <button onClick={() => setSelectedItems([])} style={{ background: "#f3f4f6", color: "var(--text-primary)", padding: "8px 16px", borderRadius: 20, border: "none", fontWeight: 500, cursor: "pointer" }}>
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
