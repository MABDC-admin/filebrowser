"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    return (
        <>
            {/* Mobile Header Toggle */}
            <div className="mobile-header">
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--primary)", display: "grid", placeItems: "center", color: "white", fontWeight: "bold", fontSize: 16 }}>M</div>
                    <h2 style={{ fontSize: 18, letterSpacing: "-0.5px", color: "var(--text-primary)", margin: 0 }}>MyCloud</h2>
                </div>
                <button onClick={() => setIsOpen(!isOpen)} className="mobile-menu-btn">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>
            </div>

            {/* Sidebar Overlay (Mobile) */}
            {isOpen && (
                <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />
            )}

            {/* Sidebar Component */}
            <aside className={`sidebar ${isOpen ? "open" : ""}`}>
                {/* Logo Section */}
                <div style={{ padding: "0 8px 32px 8px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--primary)", display: "grid", placeItems: "center", color: "white", fontWeight: "bold", fontSize: 20 }}>M</div>
                    <h2 style={{ fontSize: 20, letterSpacing: "-0.5px", color: "var(--text-primary)", margin: 0 }}>MyCloud</h2>
                </div>

                {/* Top Navigation */}
                <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                    <Link href="/" className={`nav-item ${pathname === '/' ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                        <svg className="nav-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                        Home
                    </Link>

                    <Link href="/shared" className={`nav-item ${pathname === '/shared' ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                        <svg className="nav-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5.5"></path><polygon points="8.5 11.5 5.5 8.5 2.5 11.5"></polygon><path d="M12 15v-2a4 4 0 0 1 4-4h4.5"></path><polygon points="17.5 5.5 20.5 8.5 17.5 11.5"></polygon></svg>
                        Shared
                    </Link>

                    <Link href="/recent" className={`nav-item ${pathname === '/recent' ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                        <svg className="nav-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        Recent
                    </Link>

                    <div style={{ marginTop: 16 }}>
                        {/* My Files Section */}
                        <Link href="/" className="nav-item-secondary blue" onClick={() => setIsOpen(false)}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                            My Files
                        </Link>

                        <Link href="/gallery" className="nav-item-secondary" onClick={() => setIsOpen(false)}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                            Photos
                        </Link>

                        <Link href="/videos" className="nav-item-secondary" onClick={() => setIsOpen(false)}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
                            Videos
                        </Link>
                    </div>

                    <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid var(--border-color)" }}>
                        <button
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            style={{ width: "100%", background: "transparent", border: "none", color: "#ef4444", padding: "10px 12px", display: "flex", alignItems: "center", gap: 12, borderRadius: 8, cursor: "pointer", fontWeight: 500, fontSize: 14 }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                            Log Out
                        </button>
                    </div>
                </nav>
            </aside>
        </>
    );
}
