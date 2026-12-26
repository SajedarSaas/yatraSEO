"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

interface AdminUser {
  id: string;
  email: string;
  role: string;
  suspended: boolean;
  credits: number;
  project?: { domain: string } | null;
  subscription?: { plan: string } | null;
}

interface AdminJob {
  id: string;
  type: string;
  status: string;
  error: string;
  costUsd: number;
  project: { domain: string };
}

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin");
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Forbidden");
      return;
    }
    setUsers(d.users || []);
    setJobs(d.jobs || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function adjustCredits(userId: string, delta: number) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "adjust_credits", delta }),
    });
    await load();
  }

  async function toggleSuspend(userId: string) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "toggle_suspend" }),
    });
    await load();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Admin Console</h1>
        <p className="text-sm text-slate-500">Manage users, credits, job errors, and per-article API costs.</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 font-bold text-sm">Users ({users.length})</div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Email</th>
                  <th className="p-3">Project</th>
                  <th className="p-3">Plan</th>
                  <th className="p-3">Credits</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3">
                      <div className="font-medium">{u.email}</div>
                      {u.suspended && <span className="text-xs text-red-600 font-semibold">Suspended</span>}
                    </td>
                    <td className="p-3 text-xs text-slate-600">{u.project?.domain || "—"}</td>
                    <td className="p-3 text-xs capitalize">{u.subscription?.plan || "free"}</td>
                    <td className="p-3 font-semibold">{u.credits}</td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => adjustCredits(u.id, 5)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                      >
                        +5 Credits
                      </button>
                      <button
                        onClick={() => toggleSuspend(u.id)}
                        className="px-2.5 py-1 rounded-lg border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50"
                      >
                        {u.suspended ? "Unsuspend" : "Suspend"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 font-bold text-sm">Recent Jobs & Costs</div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Domain</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Cost (USD)</th>
                  <th className="p-3">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td className="p-3 text-xs">{j.project.domain}</td>
                    <td className="p-3 text-xs uppercase">{j.type}</td>
                    <td className="p-3 text-xs capitalize">{j.status}</td>
                    <td className="p-3 text-xs">${j.costUsd.toFixed(4)}</td>
                    <td className="p-3 text-xs text-red-600">{j.error || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
