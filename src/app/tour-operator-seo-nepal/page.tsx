import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, FileCheck, Send, CheckCircle2 } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";

const PAGE_URL = "https://yatraseo.sajedar.com/tour-operator-seo-nepal";

export const metadata: Metadata = {
  title: "Tour Operator SEO Nepal — Win Direct Tour & Pilgrimage Bookings",
  description:
    "Grow direct bookings for Nepali tour operators, adventure agencies, helicopter tours, and pilgrimage circuits including Muktinath, Lumbini, Upper Mustang, and Rara Lake with automated SEO content.",
  alternates: { canonical: "/tour-operator-seo-nepal" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "YatraSEO — AI SEO Blog Agent for Travel & SaaS" }],
    type: "website",
    url: PAGE_URL,
    siteName: "YatraSEO",
    title: "Tour Operator SEO Nepal | YatraSEO",
    description:
      "Rank Nepal tour packages, helicopter flights, and cultural/pilgrimage itineraries like Muktinath, Lumbini, Upper Mustang, and Rara Lake to cut OTA commissions.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Tour Operator SEO Nepal | YatraSEO",
    description:
      "Source-checked SEO blog automation for Nepali tour operators covering adventure tours, helicopter charters, and pilgrimage itineraries.",
  },
};

const tourClusters = [
  {
    category: "Muktinath Pilgrimage",
    commercial: "muktinath tour package from kathmandu, muktinath helicopter tour price",
    informational: "muktinath temple opening months, jomsom flight vs jeep guide, muktinath darshan tips for seniors",
    goal: "Capture direct family & senior pilgrimage bookings from India and abroad",
  },
  {
    category: "Lumbini & Cultural Circuits",
    commercial: "lumbini buddhist circuit tour 5 days, kathmandu pokhara lumbini package",
    informational: "best itinerary for lumbini maya devi temple, kathmandu heritage sites 1 day plan",
    goal: "Convert multi-city cultural travelers seeking custom private drivers",
  },
  {
    category: "Upper Mustang Jeep Tours",
    commercial: "upper mustang overland jeep tour cost, lo manthang tour package",
    informational: "upper mustang restricted permit fee, tiji festival dates and guide, best season upper mustang",
    goal: "Win high-margin overland itineraries with low direct-search competition",
  },
  {
    category: "Rara Lake & Adventure Tours",
    commercial: "rara lake tour package from nepalgunj, everest helicopter landing tour",
    informational: "how to reach rara lake by flight or jeep, best month to visit rara lake, helicopter tour weight limit",
    goal: "Turn specialty adventure searches into direct quote requests",
  },
];

const faqs = [
  {
    q: "How can Nepali tour operators reduce OTA commissions through SEO?",
    a: "Marketplaces like Viator, GetYourGuide, and regional booking portals often take 15–25% of every tour sale. When your agency ranks directly for high-intent route, vehicle, permit, and festival guides — linking naturally back to your booking pages — travelers contact your local office directly and keep that margin inside your business.",
  },
  {
    q: "Does YatraSEO handle helicopter tours and pilgrimage queries like Muktinath or Lumbini?",
    a: "Yes. YatraSEO researches actual search results for any niche you target, from luxury Everest helicopter charters and Upper Mustang jeep tours to senior-friendly Muktinath and Lumbini pilgrimage itineraries, producing structured comparison tables and FAQs tailored to each buyer type.",
  },
  {
    q: "Can YatraSEO write in English for international travelers and regional audiences?",
    a: "Yes. You control the target language and editable business profile inside your project settings. That lets you produce clear English content aimed at overseas flyers, Indian pilgrimage travelers, or domestic Nepali weekenders depending on which tours drive your highest profit.",
  },
  {
    q: "How do I avoid publishing outdated tour pricing or restricted permit fees?",
    a: "YatraSEO runs a source-checking pass on every draft that flags specific numbers, permit rules, flight schedules, and unsupported claims before publishing. Manual approval is enabled by default so your team can review and tweak rates inside the rich editor before pushing live to WordPress or a Webhook.",
  },
];

export default function TourOperatorSeoPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "YatraSEO — Tour Operator SEO Nepal",
        serviceType: "Automated SEO Content & Keyword Clustering for Tour Operators",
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
          "Organic search workflows for Nepali tour operators, adventure agencies, helicopter charters, and pilgrimage/cultural tours including Muktinath, Lumbini, Upper Mustang, and Rara Lake.",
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
            name: "Tour Operator SEO Nepal",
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
          <span className="text-slate-800 font-medium">Tour Operator SEO Nepal</span>
        </nav>

        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Tour &amp; Adventure SEO · Nepal
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Tour Operator SEO in Nepal
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600">
            Stop surrendering 15–25% of every tour booking to global OTAs. YatraSEO helps Nepali
            tour operators, adventure agencies, helicopter charter companies, and pilgrimage
            specialists rank for <strong>Muktinath</strong>, <strong>Lumbini</strong>,{" "}
            <strong>Upper Mustang</strong>, and <strong>Rara Lake</strong> queries with
            source-checked guides and automatic WordPress publishing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              data-track-cta="tour_hero_start_free"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/#pricing"
              data-track-cta="tour_hero_pricing"
              className="inline-flex items-center rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              View Pricing
            </Link>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            High-margin Nepal tour keyword clusters
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Match every commercial tour package with practical planning articles covering permits,
            road conditions, flights, weather windows, and senior accessibility.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Tour Category</th>
                  <th className="px-5 py-3.5 font-semibold">Commercial Package Keywords</th>
                  <th className="px-5 py-3.5 font-semibold">Planning &amp; Guide Topics</th>
                  <th className="px-5 py-3.5 font-semibold">Direct-Booking Goal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tourClusters.map((row) => (
                  <tr key={row.category} className="align-top">
                    <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                      {row.category}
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
            Turn search traffic into direct WhatsApp &amp; email inquiries
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              {
                title: "Cut OTA & aggregator fees",
                body: "Organic blog traffic brings travelers directly to your inquiry form or WhatsApp line instead of letting marketplaces own the customer relationship.",
              },
              {
                title: "Capture niche overland & heli demand",
                body: "Upper Mustang permits, Rara Lake flights, and helicopter charters carry high ticket sizes — a single direct booking often covers an entire year of Starter ($39/mo).",
              },
              {
                title: "Smart internal link architecture",
                body: "YatraSEO reads your existing tour catalog (up to 200 sitemap URLs) and inserts 3–8 relevant internal links per article so every guide funnels authority toward your money pages.",
              },
              {
                title: "WordPress Yoast & Rank Math ready",
                body: "Publish formatted HTML with tables, FAQs, cover images, and SEO meta tags straight into WordPress or deliver JSON payloads via signed Webhooks.",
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
            3-step YatraSEO workflow for tour operators
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Globe className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">1. Crawl your tour packages</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Submit your website URL. YatraSEO maps your existing sightseeing, helicopter, and
                pilgrimage pages and builds a 20+ non-duplicate keyword plan.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <FileCheck className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">2. Write source-checked guides</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Generates 1,500–4,000 word guides with itinerary tables, FAQs, cover images,
                internal links, and fact-check warnings on permits or pricing.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Send className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">3. Review &amp; auto-publish</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Approve every article in the built-in editor or enable weekly scheduled publishing
                to WordPress (Yoast &amp; Rank Math) or signed Webhooks.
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
            Compare how YatraSEO supports trekking agencies and hospitality properties across Nepal.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              data-track-cta="tour_bottom_start_free"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/trekking-agency-seo-nepal"
              className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Trekking Agency SEO Nepal
            </Link>
            <Link
              href="/hotel-resort-seo-nepal"
              className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Hotel &amp; Resort SEO Nepal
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
