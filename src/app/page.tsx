import Link from "next/link";
import { getBypassSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import FileBrowser from "@/components/FileBrowser";

export default async function Home({ searchParams }: { searchParams: { folder?: string } }) {
  const session = await getBypassSession();
  if (!session?.user?.email) {
    return (
      <div className="file-card" style={{ maxWidth: 400, margin: "100px auto", textAlign: "center", padding: 32 }}>
        <h2 style={{ marginBottom: 16 }}>Unauthorized</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>Please sign in to access your cloud storage.</p>
        <Link href="/login" className="btn-primary">Go to login</Link>
      </div>
    );
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) {
    return (
      <div className="file-card" style={{ maxWidth: 400, margin: "100px auto", textAlign: "center", padding: 32 }}>
        <h2 style={{ marginBottom: 16 }}>User Not Found</h2>
        <Link href="/login" className="btn-primary">Go to login</Link>
      </div>
    );
  }

  return (
    <div style={{ height: "100vh", background: "#f9fafb" }}>
      <FileBrowser initialFolderId={searchParams.folder || null} />
    </div>
  );
}
