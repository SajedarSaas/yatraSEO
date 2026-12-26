"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CreditCard } from "lucide-react";

interface LedgerEntry {
  id: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  createdAt: string;
}

export default function BillingPage() {
  const [balance, setBalance] = useState(0);
  const [plan, setPlan] = useState("free");
  const [status, setStatus] = useState("active");
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/billing");
    const d = await res.json();
    setBalance(d.balance ?? 0);
    setPlan(d.subscription?.plan || "free");
    setStatus(d.subscription?.status || "active");
    setLedger(d.ledger || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function startCheckout(targetPlan: "starter" | "growth") {
    setError("");
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: targetPlan }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Checkout failed");
      return;
    }
    if (d.url) window.location.href = d.url;
  }

  async function cancelSub() {
    await fetch("/api/billing/cancel", { method: "POST" });
    await load();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Billing & Credits</h1>
        <p className="text-sm text-slate-500">1 credit = 1 article. Unused credits carry over.</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <div className="text-xs text-slate-500 uppercase font-semibold">Available Credits</div>
          <div className="text-4xl font-bold mt-2">{balance}</div>
          <div className="text-xs text-slate-500 mt-2 capitalize">
            Plan: <strong>{plan}</strong> ({status})
          </div>
          {plan !== "free" && (
            <button onClick={cancelSub} className="mt-4 text-xs text-red-600 hover:underline">
              Cancel subscription
            </button>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg">Starter — $39/mo</h3>
            <p className="text-xs text-slate-500 mt-1">8 articles per month ($4.88/article)</p>
          </div>
          <button
            onClick={() => startCheckout("starter")}
            className="mt-4 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-900 text-sm font-semibold hover:bg-slate-50"
          >
            <CreditCard className="w-4 h-4" />
            <span>Choose Starter</span>
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-indigo-600 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg">Growth — $99/mo</h3>
            <p className="text-xs text-slate-500 mt-1">25 articles per month ($3.96/article)</p>
          </div>
          <button
            onClick={() => startCheckout("growth")}
            className="mt-4 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            <CreditCard className="w-4 h-4" />
            <span>Choose Growth</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 font-bold text-sm">Credit Ledger</div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Date</th>
              <th className="p-3">Reason</th>
              <th className="p-3">Change</th>
              <th className="p-3">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ledger.map((l) => (
              <tr key={l.id}>
                <td className="p-3 text-xs text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="p-3 text-slate-800">{l.reason}</td>
                <td className={`p-3 font-semibold ${l.delta >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {l.delta >= 0 ? `+${l.delta}` : l.delta}
                </td>
                <td className="p-3 font-medium">{l.balanceAfter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
