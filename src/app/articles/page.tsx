"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { FileText, ExternalLink, AlertCircle, RefreshCw } from "lucide-react";

interface Article {
  id: string;
  title: string;
  slug: string;
  wordCount: number;
  status: string;
  publishedUrl: string;
  createdAt: string;
  topic?: { mainKeyword: string; id: string } | null;
}

interface Job {
  id: string;
  type: string;
  status: string;
  step: string;
  error: string;
  topicId: string | null;
  createdAt: string;
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/articles");
    const data = await res.json();
    setArticles(data.articles || []);
    setJobs(data.jobs || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRetry(topicId: string | null) {
    if (!topicId) return;
    setRetrying(topicId);
    await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId }),
    });
    await load();
    setRetrying(null);
  }

  return (
    <AppShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Articles</h1>
          <p className="text-sm text-slate-500">Review, edit, approve, and publish your AI-generated drafts.</p>
        </div>
        <Link
          href="/plan"
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
        >
          Write from Plan
        </Link>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading articles...</div>
      ) : articles.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
          No articles generated yet. Approve a topic in your Content Plan and click &ldquo;Write&rdquo;.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Words</th>
                <th className="p-3">Status</th>
                <th className="p-3">Live URL</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <Link href={`/articles/${a.id}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                      {a.title}
                    </Link>
                    {a.topic?.mainKeyword && (
                      <div className="text-xs text-slate-500">Keyword: {a.topic.mainKeyword}</div>
                    )}
                  </td>
                  <td className="p-3 text-slate-600">{a.wordCount}</td>
                  <td className="p-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                        a.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : a.status === "approved"
                          ? "bg-indigo-50 text-indigo-700"
                          : a.status === "failed" || a.status === "rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3 text-xs">
                    {a.publishedUrl ? (
                      <a
                        href={a.publishedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        <span>View Post</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <Link
                      href={`/articles/${a.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Open Editor</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {jobs.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-bold text-base mb-3">Recent Generation Jobs</h2>
          <div className="space-y-2 text-xs">
            {jobs.slice(0, 10).map((j) => (
              <div key={j.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold uppercase">{j.type}</span> ·{" "}
                  <span className="capitalize">{j.status}</span> ({j.step})
                  {j.error && (
                    <span className="ml-2 text-red-600 inline-flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {j.error}
                    </span>
                  )}
                </div>
                {j.status === "failed" && j.topicId && (
                  <button
                    onClick={() => handleRetry(j.topicId)}
                    disabled={retrying === j.topicId}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 text-white font-semibold"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
