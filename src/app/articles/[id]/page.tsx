"use client";

import { use, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  Download,
  AlertTriangle,
  Link2,
  Loader2,
} from "lucide-react";

interface ArticleDetail {
  id: string;
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  contentMarkdown: string;
  contentHtml: string;
  wordCount: number;
  coverImageUrl: string;
  coverImageAlt: string;
  coverImageSource: string;
  status: string;
  regenerationCount: number;
  factCheckFlags: string;
  sourcesJson: string;
  publishedUrl: string;
  internalLinks: Array<{ id: string; targetUrl: string; anchorText: string; sourceType: string }>;
}

export default function ArticleEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [feedback, setFeedback] = useState("");
  const [regenerating, setRegenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const autosaveTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetch(`/api/articles/${id}`)
      .then((r) => r.json())
      .then((d) => setArticle(d.article || null))
      .finally(() => setLoading(false));
  }, [id]);

  function scheduleAutosave(updated: ArticleDetail) {
    setSaveStatus("Saving...");
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(async () => {
      setSaving(true);
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: updated.title,
          slug: updated.slug,
          metaTitle: updated.metaTitle,
          metaDescription: updated.metaDescription,
          contentMarkdown: updated.contentMarkdown,
          coverImageAlt: updated.coverImageAlt,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        setArticle((prev) =>
          prev
            ? {
                ...prev,
                contentHtml: d.article.contentHtml,
                wordCount: d.article.wordCount,
              }
            : prev
        );
        setSaveStatus("Saved");
      }
      setSaving(false);
    }, 800);
  }

  function updateField<K extends keyof ArticleDetail>(key: K, value: ArticleDetail[K]) {
    if (!article) return;
    const next = { ...article, [key]: value };
    setArticle(next);
    scheduleAutosave(next);
  }

  async function setStatus(status: "approved" | "rejected") {
    const res = await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const d = await res.json();
      setArticle((prev) => (prev ? { ...prev, status: d.article.status } : prev));
      setMessage(`Article marked as ${status}.`);
    }
  }

  async function handleRegenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!feedback.trim()) return;
    setRegenerating(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate", feedback }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Regeneration failed");
      setArticle((prev) => (prev ? { ...prev, ...d.article } : prev));
      setFeedback("");
      setMessage("New draft generated with your feedback.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setRegenerating(false);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/articles/${id}/publish`, { method: "POST" });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Publish failed");
      setArticle((prev) => (prev ? { ...prev, ...d.article } : prev));
      setMessage(`Published successfully! ${d.article.publishedUrl || ""}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publish error");
    } finally {
      setPublishing(false);
    }
  }

  function downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading || !article) {
    return (
      <AppShell>
        <div className="text-sm text-slate-500">Loading editor...</div>
      </AppShell>
    );
  }

  const flags: Array<{ claim: string; reason: string; severity: string }> = (() => {
    try {
      return JSON.parse(article.factCheckFlags || "[]");
    } catch {
      return [];
    }
  })();

  const sources: Array<{ title: string; url: string }> = (() => {
    try {
      return JSON.parse(article.sourcesJson || "[]");
    } catch {
      return [];
    }
  })();

  return (
    <AppShell>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="uppercase font-semibold">{article.status}</span>
            <span>·</span>
            <span>{article.wordCount} words</span>
            <span>·</span>
            <span>{saving ? "Saving..." : saveStatus}</span>
          </div>
          <h1 className="text-xl font-bold">{article.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => downloadFile(article.contentMarkdown, `${article.slug}.md`, "text/markdown")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>
          <button
            onClick={() => downloadFile(article.contentHtml, `${article.slug}.html`, "text/html")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>HTML</span>
          </button>
          <button
            onClick={() => setStatus("approved")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Approve</span>
          </button>
          <button
            onClick={() => setStatus("rejected")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-300 text-red-700 bg-white text-xs font-semibold hover:bg-red-50"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Reject</span>
          </button>
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{publishing ? "Publishing..." : "Publish Now"}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* SEO Meta & Cover Image */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h2 className="font-bold text-sm">SEO Metadata</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Article Title</label>
              <input
                value={article.title}
                onChange={(e) => updateField("title", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">URL Slug</label>
              <input
                value={article.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Meta Title</label>
            <input
              value={article.metaTitle}
              onChange={(e) => updateField("metaTitle", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Meta Description</label>
            <textarea
              rows={2}
              value={article.metaDescription}
              onChange={(e) => updateField("metaDescription", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">Cover Image</h2>
            <span className="text-[11px] text-slate-500">{article.coverImageSource}</span>
          </div>
          {article.coverImageUrl && (
            <img
              src={article.coverImageUrl}
              alt={article.coverImageAlt}
              className="w-full h-36 object-cover rounded-xl border border-slate-200"
            />
          )}
          <input
            value={article.coverImageAlt}
            onChange={(e) => updateField("coverImageAlt", e.target.value)}
            placeholder="Image alt text..."
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
        </div>
      </div>

      {/* Split Editor & Live Preview */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col">
          <h2 className="font-bold text-sm mb-2">Markdown Editor (Autosaves)</h2>
          <textarea
            value={article.contentMarkdown}
            onChange={(e) => updateField("contentMarkdown", e.target.value)}
            className="w-full flex-1 min-h-[520px] p-3 rounded-xl border border-slate-200 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col">
          <h2 className="font-bold text-sm mb-2">Live Preview</h2>
          <div
            className="prose-preview flex-1 max-h-[520px] overflow-y-auto pr-2"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }}
          />
        </div>
      </div>

      {/* Fact-Check Flags, Internal Links & Regeneration */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <h2 className="font-bold text-sm mb-3 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Fact-Check Flags ({flags.length})</span>
          </h2>
          {flags.length === 0 ? (
            <p className="text-xs text-slate-500">No unsupported claims flagged.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {flags.map((f, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="font-semibold text-amber-900">{f.claim}</div>
                  <div className="text-amber-800 mt-0.5">{f.reason}</div>
                </div>
              ))}
            </div>
          )}
          {sources.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-600 mb-1.5">Retrieved Sources</div>
              <ul className="space-y-1 text-xs">
                {sources.slice(0, 5).map((s, i) => (
                  <li key={i} className="truncate">
                    <a href={s.url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                      {s.title || s.url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <h2 className="font-bold text-sm mb-3 flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-indigo-600" />
            <span>Internal Links ({article.internalLinks.length})</span>
          </h2>
          {article.internalLinks.length === 0 ? (
            <p className="text-xs text-slate-500">No internal links recorded.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {article.internalLinks.map((l) => (
                <li key={l.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="font-medium text-slate-800 truncate">{l.anchorText}</div>
                  <div className="text-slate-500 truncate">{l.targetUrl}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={handleRegenerate} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">Regenerate with Feedback</h2>
            <span className="text-xs text-slate-500">{2 - article.regenerationCount} free left</span>
          </div>
          <textarea
            rows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="e.g. Make the intro more concise and add a pricing comparison table..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
          />
          <button
            type="submit"
            disabled={regenerating || article.regenerationCount >= 2}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? "animate-spin" : ""}`} />
            <span>{regenerating ? "Regenerating..." : "Regenerate Draft"}</span>
          </button>
        </form>
      </div>
    </AppShell>
  );
}
