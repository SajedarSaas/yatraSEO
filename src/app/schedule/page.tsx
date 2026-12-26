"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Save } from "lucide-react";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export default function SchedulePage() {
  const [enabled, setEnabled] = useState(false);
  const [autoPublish, setAutoPublish] = useState(false);
  const [daysOfWeek, setDaysOfWeek] = useState<string[]>(["mon", "thu"]);
  const [timezone, setTimezone] = useState("UTC");
  const [articlesPerWeek, setArticlesPerWeek] = useState(2);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/schedule")
      .then((r) => r.json())
      .then((d) => {
        if (d.schedule) {
          setEnabled(d.schedule.enabled);
          setAutoPublish(d.schedule.autoPublish);
          setTimezone(d.schedule.timezone);
          setArticlesPerWeek(d.schedule.articlesPerWeek);
          try {
            setDaysOfWeek(JSON.parse(d.schedule.daysOfWeek));
          } catch {
            setDaysOfWeek(["mon", "thu"]);
          }
        }
      });
  }, []);

  function toggleDay(day: string) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? (prev.length > 1 ? prev.filter((d) => d !== day) : prev) : [...prev, day]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/schedule", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled, autoPublish, daysOfWeek, timezone, articlesPerWeek }),
    });
    if (res.ok) setSavedMsg("Schedule settings saved.");
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Publishing Schedule</h1>
        <p className="text-sm text-slate-500">
          Configure weekly article generation and whether drafts wait for manual review (default) or auto-publish.
        </p>
      </div>

      <form onSubmit={handleSave} className="max-w-xl bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <div className="text-sm font-semibold">Enable Weekly Schedule</div>
            <div className="text-xs text-slate-500">Automatically write approved topics on selected days</div>
          </div>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        </label>

        <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <div className="text-sm font-semibold">Auto-Publish Approved Drafts</div>
            <div className="text-xs text-slate-500">Off (Manual review) is recommended for quality</div>
          </div>
          <input type="checkbox" checked={autoPublish} onChange={(e) => setAutoPublish(e.target.checked)} />
        </label>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">Days of Week</label>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => toggleDay(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase border ${
                  daysOfWeek.includes(d)
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-300"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Articles per Week</label>
            <input
              type="number"
              min={1}
              max={14}
              value={articlesPerWeek}
              onChange={(e) => setArticlesPerWeek(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Timezone</label>
            <input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="UTC or America/New_York"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        {savedMsg && <p className="text-xs text-emerald-600 font-medium">{savedMsg}</p>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
        >
          <Save className="w-4 h-4" />
          <span>Save Schedule</span>
        </button>
      </form>
    </AppShell>
  );
}
