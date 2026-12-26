"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Save, Globe, ListChecks, FileText, Trash2 } from "lucide-react";

interface Project {
  id: string;
  url: string;
  domain: string;
  name: string;
  productSummary: string;
  audience: string;
  competitors: string;
  language: string;
  tone: string;
  topicsToAvoid: string;
  defaultWordCount: number;
  sitePages: Array<{ id: string; url: string; title: string }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => {
        if (!d.project) {
          router.replace("/onboarding");
          return;
        }
        setProject(d.project);
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!project) return;
    setSaving(true);
    setSavedMsg("");
    const res = await fetch("/api/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: project.name,
        productSummary: project.productSummary,
        audience: project.audience,
        competitors: project.competitors,
        language: project.language,
        tone: project.tone,
        topicsToAvoid: project.topicsToAvoid,
        defaultWordCount: Number(project.defaultWordCount),
      }),
    });
    setSaving(false);
    if (res.ok) setSavedMsg("Business profile saved. Future drafts will use these settings.");
  }

  async function handleDeleteAccount() {
    if (!confirm("Delete your account and all project data permanently?")) return;
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/");
  }

  if (loading || !project) {
    return (
      <AppShell>
        <div className="text-sm text-slate-500">Loading project...</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
            <Globe className="w-4 h-4" />
            <span>{project.url}</span>
            <span>·</span>
            <span>{project.sitePages.length} crawled pages</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/plan"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            <ListChecks className="w-4 h-4" />
            <span>Content Plan</span>
          </Link>
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold hover:bg-slate-50"
          >
            <FileText className="w-4 h-4" />
            <span>Articles</span>
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Business Profile</h2>
            {savedMsg && <span className="text-xs text-emerald-600 font-medium">{savedMsg}</span>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Brand / Project Name</label>
              <input
                value={project.name}
                onChange={(e) => setProject({ ...project, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Language</label>
              <input
                value={project.language}
                onChange={(e) => setProject({ ...project, language: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Product Summary</label>
            <textarea
              rows={3}
              value={project.productSummary}
              onChange={(e) => setProject({ ...project, productSummary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Audience</label>
              <input
                value={project.audience}
                onChange={(e) => setProject({ ...project, audience: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Writing Tone</label>
              <input
                value={project.tone}
                onChange={(e) => setProject({ ...project, tone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Competitors</label>
              <input
                value={project.competitors}
                onChange={(e) => setProject({ ...project, competitors: e.target.value })}
                placeholder="e.g. ahrefs.com, semrush.com"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Default Word Count (1,500–4,000)
              </label>
              <input
                type="number"
                min={1500}
                max={4000}
                step={250}
                value={project.defaultWordCount}
                onChange={(e) => setProject({ ...project, defaultWordCount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Topics to Avoid</label>
            <input
              value={project.topicsToAvoid}
              onChange={(e) => setProject({ ...project, topicsToAvoid: e.target.value })}
              placeholder="e.g. politics, crypto, unrelated niches"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Profile"}</span>
          </button>
        </form>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h2 className="font-bold text-base mb-3">Crawled Site Pages ({project.sitePages.length})</h2>
            <div className="max-h-64 overflow-y-auto space-y-2 text-xs">
              {project.sitePages.slice(0, 30).map((p) => (
                <div key={p.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="font-medium text-slate-800 truncate">{p.title || p.url}</div>
                  <div className="text-slate-500 truncate">{p.url}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-red-200">
            <h2 className="font-bold text-sm text-red-700 mb-2">Danger Zone</h2>
            <p className="text-xs text-slate-600 mb-3">
              Permanently delete your account, project, and all generated articles.
            </p>
            <button
              onClick={handleDeleteAccount}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
