"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setErr(null);
        setLoading(true);

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            if (res.ok) {
                // Redirect to login on success
                router.push("/login?registered=true");
            } else {
                const data = await res.json();
                setErr(data.error || "Registration failed");
            }
        } catch (error) {
            setErr("An unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ maxWidth: 420, margin: "80px auto", padding: 32, background: "white", borderRadius: 12, boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.05)" }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 24, fontWeight: "bold", margin: "0 auto 16px" }}>M</div>
                <h1 style={{ fontSize: 24, margin: 0 }}>Create an Account</h1>
                <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Join MyCloud to store your files securely.</p>
            </div>

            <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--border-color)", outline: "none", fontSize: 15 }}
                    />
                </div>

                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Must be at least 6 characters"
                        required
                        minLength={6}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--border-color)", outline: "none", fontSize: 15 }}
                    />
                </div>

                {err && <div style={{ color: "#ef4444", fontSize: 14, padding: "8px 12px", background: "#fef2f2", borderRadius: 6, border: "1px solid #fee2e2" }}>{err}</div>}

                <button type="submit" disabled={loading} style={{ background: "var(--primary)", color: "white", padding: 12, borderRadius: 6, border: "none", fontWeight: 500, fontSize: 15, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, marginTop: 8 }}>
                    {loading ? "Creating account..." : "Sign Up"}
                </button>
            </form>

            <p style={{ marginTop: 24, textAlign: "center", fontSize: 14, color: "var(--text-secondary)" }}>
                Already have an account? <Link href="/login" style={{ color: "var(--primary)", fontWeight: 500, textDecoration: "none" }}>Log in here</Link>
            </p>
        </div>
    );
}
