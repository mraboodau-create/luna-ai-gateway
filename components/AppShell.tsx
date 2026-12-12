"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, BookOpen, Boxes, ChartNoAxesCombined, ChevronLeft, Code2, FileKey2, Gauge, LogOut, Settings, ShieldCheck, TerminalSquare, Users } from "lucide-react";

type User = { name: string; email: string; role: "USER" | "ADMIN" };

const primary = [
  ["/dashboard", "لوحة القيادة", Gauge], ["/keys", "مفاتيح API", FileKey2], ["/playground", "مختبر API", TerminalSquare], ["/models", "النماذج", Boxes], ["/analytics", "التحليلات", ChartNoAxesCombined], ["/logs", "السجلات", Activity], ["/docs", "التوثيق", BookOpen], ["/settings", "الإعدادات", Settings]
] as const;

export function AppShell({ children, title, eyebrow }: { children: React.ReactNode; title: string; eyebrow?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => { fetch("/api/auth/me").then((r) => r.ok ? r.json() : null).then((data) => setUser(data?.user ?? null)); }, []);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); router.refresh(); }
  return <div className="app-frame">
    <aside className="sidebar">
      <Link href="/" className="brand"><span className="brand-mark">◐</span><span>LUNA</span><small>AI GATEWAY</small></Link>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="nav-list">{primary.map(([href, label, Icon]) => <Link key={href} href={href} className={`nav-link ${pathname === href ? "active" : ""}`}><Icon size={17} /><span>{label}</span><ChevronLeft size={14} className="nav-arrow" /></Link>)}</nav>
      {user?.role === "ADMIN" && <><div className="sidebar-label">CONTROL ROOM</div><Link href="/admin" className={`nav-link ${pathname === "/admin" ? "active" : ""}`}><ShieldCheck size={17} /><span>الإدارة</span><ChevronLeft size={14} className="nav-arrow" /></Link></>}
      <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || "L"}</div><div><strong>{user?.name || "زائر"}</strong><small>{user?.email || "سجّل الدخول"}</small></div></div><button className="icon-button" aria-label="تسجيل الخروج" onClick={logout}><LogOut size={16} /></button></div>
    </aside>
    <main className="main-content"><header className="topbar"><div><div className="eyebrow">{eyebrow || "LUNA OPERATIONS"}</div><h1>{title}</h1></div><div className="topbar-status"><span className="status-dot" /> SYSTEM OPERATIONAL <span className="signature">MADE BY ABOZAID</span></div></header>{children}</main>
  </div>;
}
