import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, FileCheck, Send, CheckCircle2 } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";

const PAGE_URL = "https://yatraseo.sajedar.com/trekking-agency-seo-nepal";

export const metadata: Metadata = {
  title: "SEO for Trekking Agencies in Nepal",
  description:
    "Rank your Everest Base Camp, Annapurna Circuit, Langtang Valley, and Manaslu trek pages higher on Google to win direct international bookings without paying OTA commissions.",
  alternates: { canonical: "/trekking-agency-seo-nepal" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "YatraSEO — AI SEO Blog Agent for Travel & SaaS" }],
    type: "website",
    url: PAGE_URL,
    siteName: "YatraSEO",
    title: "SEO for Trekking Agencies in Nepal | YatraSEO",
    description:
      "Build source-checked trek guides, keyword clusters, and WordPress-ready articles for Everest Base Camp, Annapurna Circuit, Langtang, and Manaslu to capture direct USD/EUR bookings.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "SEO for Trekking Agencies in Nepal | YatraSEO",
    description:
      "Capture direct international trek bookings with source-checked itinerary guides, permit checklists, and automated internal linking.",
  },
};

const keywordClusters = [
  {
    region: "Everest Base Camp (EBC)",
    commercial: "everest base camp trek package, ebc trek cost 14 days",
    informational: "best time for everest base camp trek, lukla flight baggage limit, ebc packing list",
    goal: "Convert comparison searchers into direct inquiry forms",
  },
  {
    region: "Annapurna Circuit",
    commercial: "annapurna circuit trek itinerary 12 days, guided annapurna circuit cost",
    informational: "thorong la pass altitude tips, annapurna circuit tea house prices, acap permit guide",
    goal: "Own planning-stage queries months before peak season",
  },
  {
    region: "Langtang Valley",
    commercial: "langtang valley trek 7 days, kyanjin gompa trek price",
    informational: "langtang trek difficulty for beginners, kathmandu to syabrubesi bus timing",
    goal: "Capture shorter-trip trekkers comparing Nepal options",
  },
  {
    region: "Manaslu Circuit",
    commercial: "manaslu circuit trek permit cost, manaslu guided trek 15 days",
    informational: "manaslu restricted area permit rules, solo trek ban manaslu, manaslu vs annapurna",
    goal: "Win high-value restricted-area bookings with fewer competitors",
  },
];

const faqs = [
  {
    q: "How can a Nepali trekking agency outrank aggregators and OTAs on Google?",
    a: "Large booking platforms target broad head terms like 'Nepal treks', but they rarely publish deeply researched, current trail updates covering permit changes, tea house conditions, acclimatization days, and real packing checklists. Building tightly interlinked clusters around specific routes and linking each guide back to your booking page lets local agencies win high-intent international travelers directly.",
  },
  {
    q: "Does YatraSEO verify trekking permit fees, altitudes, and itinerary facts?",
    a: "YatraSEO analyzes the top 10 search results before outlining every article and runs a dedicated fact-check pass that flags unsupported claims — such as outdated permit prices, flight rules, or elevation figures — so your operations team can confirm every figure before clicking publish.",
  },
  {
    q: "Can YatraSEO publish directly to our existing WordPress trekking website?",
    a: "Yes. Connect your WordPress site with an Application Password and YatraSEO pushes formatted HTML, cover images, internal links to your existing trek pages, and Yoast or Rank Math SEO metadata straight into WordPress as drafts or scheduled posts.",
  },
  {
    q: "How many articles should a trekking agency publish per month?",
    a: "Most agencies see steady momentum publishing 8 to 25 source-checked guides per month ahead of the spring (March–May) and autumn (September–November) trekking windows. Starter ($39/mo) covers 8 articles/month, while Growth ($99/mo) covers 25 articles/month with weekly auto-publishing.",
  },
];

export default function TrekkingAgencySeoPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "YatraSEO — Trekking Agency SEO Nepal",
        serviceType: "Automated SEO Content & Keyword Clustering for Trekking Agencies",
        url: PAGE_URL,
        areaServed: {
          "@type": "Country",
          name: "Nepal",
        },
        provider: {
          "@type": "Organization",
          name: "YatraSEO",
          url: "https://yatraseo.sajedar.com",
        },
        description:
          "Search engine optimization content workflows tailored for Nepali trekking agencies competing for direct international bookings across Everest, Annapurna, Langtang, and Manaslu.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://yatraseo.sajedar.com/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Trekking Agency SEO Nepal",
            item: PAGE_URL,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <PublicHeader />

      <main className="mx-auto max-w-5xl px-6 py-14">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-slate-800 transition">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">Trekking Agency SEO Nepal</span>
        </nav>

        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Nepal Travel SEO
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            SEO for Trekking Agencies in Nepal
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600">
            Most Nepali trekking agencies lose high-intent Google searches like{" "}
            <em>Everest Base Camp trek cost</em> and <em>Annapurna Circuit itinerary</em> to
            international marketplaces charging 15–25% commissions. YatraSEO crawls your existing
            trek pages, maps non-overlapping keyword clusters, writes source-checked guides, adds
            internal links back to your booking pages, and publishes straight to WordPress.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              data-track-cta="trekking_hero_start_free"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/#pricing"
              data-track-cta="trekking_hero_pricing"
              className="inline-flex items-center rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              View Pricing
            </Link>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            High-intent Nepal trekking keyword clusters
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Separate commercial itinerary pages from informational permit, packing, and altitude
            guides so every post lifts your booking pages instead of competing against them.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Trek Region</th>
                  <th className="px-5 py-3.5 font-semibold">Commercial Page Keywords</th>
                  <th className="px-5 py-3.5 font-semibold">Supporting Blog Topics</th>
                  <th className="px-5 py-3.5 font-semibold">Booking Goal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {keywordClusters.map((row) => (
                  <tr key={row.region} className="align-top">
                    <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                      {row.region}
                    </td>
                    <td className="px-5 py-4 text-slate-700">{row.commercial}</td>
                    <td className="px-5 py-4 text-slate-600">{row.informational}</td>
                    <td className="px-5 py-4 text-slate-600">{row.goal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Why direct organic traffic beats marketplace dependence
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              {
                title: "Keep full trek margins",
                body: "International travelers discovering your agency via Google book straight with your Kathmandu or Pokhara team instead of routing through a 15–25% commission broker.",
              },
              {
                title: "Stop keyword cannibalization",
                body: "YatraSEO reads up to 200 URLs from your sitemap so new articles never duplicate existing trek pages — instead they strengthen them with 3–8 contextual internal links.",
              },
              {
                title: "Earn seasonal demand early",
                body: "Overseas trekkers research permits, flights, and packing gear 3–6 months before departure. Consistent publishing builds topical authority well ahead of spring and autumn peaks.",
              },
              {
                title: "Clean WordPress & SEO metadata",
                body: "Every draft ships with formatted headings, comparison tables, FAQs, cover images, and Yoast or Rank Math meta fields ready for fast review.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            3-step YatraSEO workflow for trekking agencies
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Globe className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">1. Crawl your trek catalog</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Paste your agency URL. YatraSEO catalogs your existing Everest, Annapurna, Langtang,
                and Manaslu pages and generates 20+ non-duplicate topic ideas.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <FileCheck className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">2. Write &amp; fact-check guides</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Drafts 1,500–4,000 word guides with tables, FAQs, internal links, and a cover image,
                flagging any permit, altitude, or pricing claim needing verification.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Send className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">3. Publish to WordPress</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Approve drafts manually or turn on weekly scheduled publishing with Yoast or Rank
                Math fields pre-populated automatically.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-6">
            Frequently asked questions
          </h2>
          <div className="space-y-4">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-slate-200 bg-white p-6"
              >
                <summary className="cursor-pointer list-none font-semibold text-slate-900 flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span className="text-slate-400 group-open:rotate-45 transition-transform text-xl leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-8">
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            Explore more Nepal travel SEO playbooks
          </h2>
          <p className="text-sm text-slate-600 mb-5">
            Running a multi-vertical travel business? See how YatraSEO supports hospitality and
            tour operators across Nepal.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              data-track-cta="trekking_bottom_start_free"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/hotel-resort-seo-nepal"
              className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Hotel &amp; Resort SEO Nepal
            </Link>
            <Link
              href="/tour-operator-seo-nepal"
              className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Tour Operator SEO Nepal
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Back to YatraSEO Home
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
