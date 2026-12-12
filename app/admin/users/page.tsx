"use client";
import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";
export default function AdminUsersPage() { const [users,setUsers]=useState<any[]>([]); useEffect(()=>{fetch("/api/admin/users").then(r=>r.ok?r.json():null).then(d=>setUsers(d?.users||[]))},[]); return <AppShell title="إدارة الحسابات" eyebrow="ADMIN · USERS"><div className="panel"><div className="table-list">{users.map((u)=><div className="table-row" key={u.id}><div><strong>{u.name}</strong><small>{u.email}</small></div><span className="pill">{u.role}</span><span className={`pill ${u.status === "ACTIVE" ? "success" : "danger"}`}>{u.status}</span></div>)}</div>{!users.length && <div className="empty-state"><p>لا توجد حسابات أو لا تملك الصلاحية.</p></div>}</div></AppShell>; }
