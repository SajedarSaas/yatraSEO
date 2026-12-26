"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CheckCircle2, Save, PlugZap } from "lucide-react";

export default function IntegrationsPage() {
  const [wp, setWp] = useState({
    enabled: false,
    wpSiteUrl: "",
    wpUsername: "",
    wpAppPassword: "",
    wpDefaultStatus: "draft",
    wpSeoPlugin: "yoast",
    hasWpPassword: false,
  });

  const [wh, setWh] = useState({
    enabled: false,
    webhookUrl: "",
    webhookSecret: "",
    hasWebhookSecret: false,
  });

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/integrations")
      .then((r) => r.json())
      .then((d) => {
        for (const i of d.integrations || []) {
          if (i.type === "wordpress") {
            setWp((prev) => ({
              ...prev,
              enabled: i.enabled,
              wpSiteUrl: i.wpSiteUrl,
              wpUsername: i.wpUsername,
              wpDefaultStatus: i.wpDefaultStatus,
              wpSeoPlugin: i.wpSeoPlugin,
              hasWpPassword: i.hasWpPassword,
            }));
          }
          if (i.type === "webhook") {
            setWh((prev) => ({
              ...prev,
              enabled: i.enabled,
              webhookUrl: i.webhookUrl,
              hasWebhookSecret: i.hasWebhookSecret,
            }));
          }
        }
      });
  }, []);

  async function saveIntegration(type: "wordpress" | "webhook") {
    setMsg("");
    setErr("");
    const payload =
      type === "wordpress"
        ? { type, ...wp }
        : { type, ...wh };
    const res = await fetch("/api/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error || "Failed to save");
    else setMsg(`${type === "wordpress" ? "WordPress" : "Webhook"} settings saved!`);
  }

  async function testIntegration(type: "wordpress" | "webhook") {
    setMsg("");
    setErr("");
    const payload =
      type === "wordpress"
        ? { type, ...wp }
        : { type, ...wh };
    const res = await fetch("/api/integrations/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error || "Connection test failed");
    else setMsg(`${type === "wordpress" ? "WordPress" : "Webhook"} connection verified!`);
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Integrations</h1>
        <p className="text-sm text-slate-500">
          Connect WordPress (Application Password) or a signed JSON Webhook. Secrets are encrypted at rest.
        </p>
      </div>

      {msg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {err}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* WordPress */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">WordPress</h2>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={wp.enabled}
                onChange={(e) => setWp({ ...wp, enabled: e.target.checked })}
              />
              <span>Enabled</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">WordPress Site URL</label>
            <input
              value={wp.wpSiteUrl}
              onChange={(e) => setWp({ ...wp, wpSiteUrl: e.target.value })}
              placeholder="https://yourblog.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Username</label>
              <input
                value={wp.wpUsername}
                onChange={(e) => setWp({ ...wp, wpUsername: e.target.value })}
                placeholder="admin"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Application Password {wp.hasWpPassword && "(saved)"}
              </label>
              <input
                type="password"
                value={wp.wpAppPassword}
                onChange={(e) => setWp({ ...wp, wpAppPassword: e.target.value })}
                placeholder={wp.hasWpPassword ? "••••••••••••" : "xxxx xxxx xxxx xxxx"}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Default Post Status</label>
              <select
                value={wp.wpDefaultStatus}
                onChange={(e) => setWp({ ...wp, wpDefaultStatus: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="draft">Draft (Recommended)</option>
                <option value="publish">Publish Live</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">SEO Plugin Meta</label>
              <select
                value={wp.wpSeoPlugin}
                onChange={(e) => setWp({ ...wp, wpSeoPlugin: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="yoast">Yoast SEO</option>
                <option value="rankmath">Rank Math</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => testIntegration("wordpress")}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold hover:bg-slate-50"
            >
              <PlugZap className="w-3.5 h-3.5" />
              <span>Test Connection</span>
            </button>
            <button
              onClick={() => saveIntegration("wordpress")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save WordPress</span>
            </button>
          </div>
        </div>

        {/* Signed Webhook */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Signed Webhook</h2>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={wh.enabled}
                onChange={(e) => setWh({ ...wh, enabled: e.target.checked })}
              />
              <span>Enabled</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Webhook Endpoint URL</label>
            <input
              value={wh.webhookUrl}
              onChange={(e) => setWh({ ...wh, webhookUrl: e.target.value })}
              placeholder="https://your-site.com/api/yatraseo-webhook"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Signing Secret (HMAC-SHA256) {wh.hasWebhookSecret && "(saved)"}
            </label>
            <input
              type="password"
              value={wh.webhookSecret}
              onChange={(e) => setWh({ ...wh, webhookSecret: e.target.value })}
              placeholder={wh.hasWebhookSecret ? "••••••••••••" : "whsec_..."}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Verified via <code>X-YatraSEO-Signature: sha256=&lt;hmac&gt;</code> header.
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => testIntegration("webhook")}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold hover:bg-slate-50"
            >
              <PlugZap className="w-3.5 h-3.5" />
              <span>Test Webhook</span>
            </button>
            <button
              onClick={() => saveIntegration("webhook")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Webhook</span>
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
