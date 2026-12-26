"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ListChecks,
  FileText,
  Plug,
  CalendarClock,
  CreditCard,
  ShieldCheck,
  LogOut,
  Sparkles,
} from "lucide-react";

interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  credits: number;
  subscription?: { plan: string; status: string } | null;
  project?: { id: string; domain: string; name: string } | null;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) {
          router.replace("/login");
          return;
        }
        setUser(d.user);
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Loading workspace...
      </div>
    );
  }

  if (!user) return null;

  const nav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/plan", label: "Content Plan", icon: ListChecks },
    { href: "/articles", label: "Articles", icon: FileText },
    { href: "/integrations", label: "Integrations", icon: Plug },
    { href: "/schedule", label: "Schedule", icon: CalendarClock },
    { href: "/billing", label: "Billing", icon: CreditCard },
  ];

  if (user.role === "admin") {
    nav.push({ href: "/admin", label: "Admin", icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-slate-900">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>YatraSEO</span>
            </Link>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
              {user.credits} credits
            </span>
          </div>

          {user.project && (
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-100">
              <div className="text-xs text-slate-500">Active Project</div>
              <div className="text-sm font-medium text-slate-800 truncate">{user.project.domain}</div>
            </div>
          )}

          <nav className="p-3 space-y-1">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <div className="text-xs text-slate-500 truncate">{user.email}</div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
