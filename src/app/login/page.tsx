"use client";

import { signIn } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("registered") === "true") {
      setMsg("Account created successfully. Please log in.");
    }
  }, [searchParams]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: true,
      callbackUrl: "/"
    });

    if ((res as any)?.error) setErr("Invalid email or password");
  }

  return (
    <div style={{ maxWidth: 420, margin: "80px auto", padding: 32, background: "white", borderRadius: 12, boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.05)" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 24, fontWeight: "bold", margin: "0 auto 16px" }}>M</div>
        <h1 style={{ fontSize: 24, margin: 0 }}>Welcome back</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Log in to access your secure storage.</p>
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
            placeholder="••••••••"
            required
            style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--border-color)", outline: "none", fontSize: 15 }}
          />
        </div>

        {msg && <div style={{ color: "#059669", fontSize: 14, padding: "8px 12px", background: "#d1fae5", borderRadius: 6, border: "1px solid #a7f3d0" }}>{msg}</div>}
        {err && <div style={{ color: "#ef4444", fontSize: 14, padding: "8px 12px", background: "#fef2f2", borderRadius: 6, border: "1px solid #fee2e2" }}>{err}</div>}

        <button type="submit" style={{ background: "var(--primary)", color: "white", padding: 12, borderRadius: 6, border: "none", fontWeight: 500, fontSize: 15, cursor: "pointer", marginTop: 8 }}>
          Log In
        </button>
      </form>

      <p style={{ marginTop: 24, textAlign: "center", fontSize: 14, color: "var(--text-secondary)" }}>
        Don't have an account? <Link href="/register" style={{ color: "var(--primary)", fontWeight: 500, textDecoration: "none" }}>Sign up here</Link>
      </p>
    </div>
  );
}
