import Link from "next/link";
import { Sparkles, Check, ArrowRight, Globe, FileCheck, Send } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <span>YatraSEO</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Pricing
            </a>
            <Link
              href="/login"
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-6">
          AI SEO Blog Agent (MVP)
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-6">
          Turn your website URL into a <span className="text-indigo-600">ranking blog on autopilot</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10">
          Enter your URL. YatraSEO crawls your site, researches keywords, plans 20+ topics, writes
          source-checked 2,500-word articles with internal links, and publishes to WordPress or Webhook.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
          >
            <span>Start Free with 3 Credits</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#workflow"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
          >
            See How It Works
          </a>
        </div>
      </section>

      <section id="workflow" className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <Globe className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="font-bold text-lg mb-2">1. Crawl & Keyword Plan</h3>
            <p className="text-sm text-slate-600">
              Respects robots.txt, reads up to 200 sitemap pages, builds your editable business profile,
              and proposes 20+ non-duplicate SEO topics with volume & difficulty.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <FileCheck className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="font-bold text-lg mb-2">2. Source-Checked Writing</h3>
            <p className="text-sm text-slate-600">
              Analyzes top-10 search results, drafts 1,500–4,000 word articles with tables & FAQs,
              generates a cover image, inserts 3–8 internal links, and flags unsupported claims.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <Send className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="font-bold text-lg mb-2">3. Review & Auto-Publish</h3>
            <p className="text-sm text-slate-600">
              Review drafts in the rich editor (manual approval by default), or enable weekly scheduled
              publishing directly to WordPress or any signed Webhook.
            </p>
          </div>
        </div>
      </section>

      <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Simple, predictable pricing</h2>
          <p className="text-slate-600">1 credit = 1 full source-checked article. Unused credits roll over.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <div className="p-8 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-xl mb-1">Starter</h3>
              <p className="text-sm text-slate-500 mb-6">For indie makers & small blogs</p>
              <div className="text-4xl font-bold mb-6">
                $39<span className="text-base font-normal text-slate-500">/mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-700 mb-8">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 8 SEO articles / month</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Keyword research & 20+ topic plan</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> WordPress & Signed Webhook</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Cover images & internal links</li>
              </ul>
            </div>
            <Link
              href="/login"
              className="block text-center py-3 rounded-xl border border-slate-900 font-semibold hover:bg-slate-50 transition"
            >
              Get Starter
            </Link>
          </div>

          <div className="p-8 rounded-2xl border-2 border-indigo-600 bg-white flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">Most Popular</div>
              <h3 className="font-bold text-xl mb-1">Growth</h3>
              <p className="text-sm text-slate-500 mb-6">For growing SaaS & ecommerce</p>
              <div className="text-4xl font-bold mb-6">
                $99<span className="text-base font-normal text-slate-500">/mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-700 mb-8">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 25 SEO articles / month</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Everything in Starter</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Auto-refill content plan</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Weekly auto-publish schedule</li>
              </ul>
            </div>
            <Link
              href="/login"
              className="block text-center py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
            >
              Get Growth
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
