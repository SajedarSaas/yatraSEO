"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Plus, Sparkles, Check, X, ArrowUp, ArrowDown, Play, Loader2 } from "lucide-react";

interface Topic {
  id: string;
  title: string;
  mainKeyword: string;
  type: string;
  status: string;
  position: number;
  volume: number;
  difficulty: number;
  intent: string;
}

export default function ContentPlanPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [writingId, setWritingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [newType, setNewType] = useState<"guide" | "list" | "comparison">("guide");
  const [error, setError] = useState("");

  async function loadTopics() {
    const res = await fetch("/api/topics");
    const data = await res.json();
    setTopics(data.topics || []);
    setLoading(false);
  }

  useEffect(() => {
    loadTopics();
  }, []);

  async function handleGeneratePlan() {
    setGeneratingPlan(true);
    setError("");
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan");
      await loadTopics();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setGeneratingPlan(false);
    }
  }

  async function handleAddCustom(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/topics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle, mainKeyword: newKeyword, type: newType }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add topic");
      return;
    }
    setNewTitle("");
    setNewKeyword("");
    await loadTopics();
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/topics/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadTopics();
  }

  async function moveTopic(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= topics.length) return;
    const copy = [...topics];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setTopics(copy);

    await fetch("/api/topics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reorder", orderedIds: copy.map((t) => t.id) }),
    });
  }

  async function handleWriteArticle(topicId: string) {
    setWritingId(topicId);
    setError("");
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate article");
      router.push(`/articles/${data.article.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setWritingId(null);
    }
  }

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Content Plan</h1>
          <p className="text-sm text-slate-500">
            Approve, decline, reorder topics, or add your own custom keyword.
          </p>
        </div>
        <button
          onClick={handleGeneratePlan}
          disabled={generatingPlan}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
        >
          {generatingPlan ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{generatingPlan ? "Researching..." : "Generate 20+ Topics"}</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleAddCustom}
        className="bg-white p-4 rounded-2xl border border-slate-200 mb-6 grid sm:grid-cols-4 gap-3"
      >
        <input
          required
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Custom article title..."
          className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          required
          value={newKeyword}
          onChange={(e) => setNewKeyword(e.target.value)}
          placeholder="Target keyword..."
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <div className="flex gap-2">
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as "guide" | "list" | "comparison")}
            className="px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="guide">Guide</option>
            <option value="list">List</option>
            <option value="comparison">Comparison</option>
          </select>
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </form>

      {loading ? (
        <div className="text-sm text-slate-500">Loading topics...</div>
      ) : topics.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
          No topics yet. Click &ldquo;Generate 20+ Topics&rdquo; above to research keywords and build your plan.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Topic & Keyword</th>
                <th className="p-3">Type</th>
                <th className="p-3">Vol / KD</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topics.map((t, idx) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="p-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <button onClick={() => moveTopic(idx, -1)} className="p-1 text-slate-400 hover:text-slate-700">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => moveTopic(idx, 1)} className="p-1 text-slate-400 hover:text-slate-700">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-slate-900">{t.title}</div>
                    <div className="text-xs text-slate-500">
                      Keyword: <span className="font-medium">{t.mainKeyword}</span> · {t.intent}
                    </div>
                  </td>
                  <td className="p-3 capitalize text-xs text-slate-600">{t.type}</td>
                  <td className="p-3 text-xs text-slate-600 whitespace-nowrap">
                    {t.volume} / {t.difficulty}
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                        t.status === "approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : t.status === "declined"
                          ? "bg-red-50 text-red-700"
                          : t.status === "done"
                          ? "bg-indigo-50 text-indigo-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {t.status !== "approved" && t.status !== "done" && (
                        <button
                          onClick={() => updateStatus(t.id, "approved")}
                          title="Approve"
                          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {t.status !== "declined" && t.status !== "done" && (
                        <button
                          onClick={() => updateStatus(t.id, "declined")}
                          title="Decline"
                          className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      {t.status === "approved" && (
                        <button
                          onClick={() => handleWriteArticle(t.id)}
                          disabled={writingId === t.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
                        >
                          {writingId === t.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          <span>{writingId === t.id ? "Writing..." : "Write"}</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
