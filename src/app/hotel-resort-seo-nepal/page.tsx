import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, FileCheck, Send, CheckCircle2 } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";

const PAGE_URL = "https://yatraseo.sajedar.com/hotel-resort-seo-nepal";

export const metadata: Metadata = {
  title: "Hotel & Resort SEO Nepal — Direct Bookings Without OTA Fees",
  description:
    "Capture direct room bookings for boutique hotels and resorts in Kathmandu, Pokhara, Chitwan, and Nagarkot with targeted local SEO guides and automated WordPress publishing.",
  alternates: { canonical: "/hotel-resort-seo-nepal" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "YatraSEO — AI SEO Blog Agent for Travel & SaaS" }],
    type: "website",
    url: PAGE_URL,
    siteName: "YatraSEO",
    title: "Hotel & Resort SEO Nepal | YatraSEO",
    description:
      "Rank Pokhara lakeside boutique hotels, Kathmandu heritage stays, Chitwan jungle resorts, and Nagarkot sunrise resorts directly on Google to cut OTA commissions.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Hotel & Resort SEO Nepal | YatraSEO",
    description:
      "Reduce Booking.com and Agoda commission costs with source-checked neighborhood guides and direct-booking SEO content across Nepal.",
  },
};

const destinationClusters = [
  {
    destination: "Pokhara",
    commercial: "lakeside boutique hotel pokhara, mountain view rooms pokhara",
    informational: "best area to stay in pokhara, sarangkot sunrise timing from lakeside, family weekend in pokhara",
    goal: "Shift leisure & Annapurna gateway stays to direct booking",
  },
  {
    destination: "Kathmandu",
    commercial: "heritage hotel kathmandu, boutique hotel thamel airport pickup",
    informational: "where to stay in kathmandu first time, thamel vs patan vs boudha, tribhuwan airport transit guide",
    goal: "Win arrival and departure night bookings from international flyers",
  },
  {
    destination: "Chitwan",
    commercial: "chitwan jungle resort package 2 nights, luxury lodge sauraha",
    informational: "best month for chitwan safari, jeep vs walking safari chitwan, how to reach sauraha from pokhara",
    goal: "Convert wildlife travelers researching full-board packages",
  },
  {
    destination: "Nagarkot",
    commercial: "nagarkot sunrise view resort, weekend getaway resort near kathmandu",
    informational: "best season for himalayan views in nagarkot, kathmandu to nagarkot drive cost, nagarkot hiking trails",
    goal: "Capture domestic weekend escapes and short-stay tourists",
  },
];

const faqs = [
  {
    q: "How does SEO help Nepali hotels compete with Booking.com and Agoda?",
    a: "OTAs dominate generic 'hotels in Nepal' queries, but travelers also search neighborhood questions, airport transfer tips, best-view months, and itinerary pairings before deciding where to stay. Publishing source-checked local guides that link directly to your rooms and packages captures travelers before they ever open a commission-charging aggregator.",
  },
  {
    q: "Can YatraSEO write content tailored to boutique properties and resorts?",
    a: "Yes. During onboarding, YatraSEO crawls your room pages, amenities, dining, and location details to create an editable business profile. Every topic plan and article reflects your actual property positioning — whether you run a lakeside boutique hotel in Pokhara, a heritage courtyard stay in Kathmandu, or an all-inclusive jungle lodge in Chitwan.",
  },
  {
    q: "Does YatraSEO integrate with WordPress hotel websites using Yoast or Rank Math?",
    a: "Yes. YatraSEO publishes directly via the WordPress REST API with Application Password authentication, filling in Yoast or Rank Math titles and meta descriptions automatically. If your booking website runs on a custom stack, you can deliver finished articles via a signed Webhook.",
  },
  {
    q: "What stops AI articles from inventing room rates or property amenities?",
    a: "Every article runs through a fact-check stage that highlights unsupported claims — including prices, travel times, seasonal visibility windows, or amenities — so your hospitality team can approve every detail in the built-in rich editor before going live.",
  },
];

export default function HotelResortSeoPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "YatraSEO — Hotel & Resort SEO Nepal",
        serviceType: "Automated Hospitality SEO Content & Keyword Clustering",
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
          "SEO content and keyword cluster automation for boutique hotels and resorts in Kathmandu, Pokhara, Chitwan, and Nagarkot.",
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
            name: "Hotel & Resort SEO Nepal",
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
          <span className="text-slate-800 font-medium">Hotel &amp; Resort SEO Nepal</span>
        </nav>

        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Hospitality SEO · Nepal
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Hotel &amp; Resort SEO in Nepal
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600">
            Reduce reliance on Booking.com and Agoda commissions by ranking for high-intent
            destination queries across <strong>Kathmandu</strong>, <strong>Pokhara</strong>,{" "}
            <strong>Chitwan</strong>, and <strong>Nagarkot</strong>. YatraSEO builds source-checked
            neighborhood guides, seasonal planning posts, and direct-booking internal links tailored
            to your property.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              data-track-cta="hotel_hero_start_free"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/#pricing"
              data-track-cta="hotel_hero_pricing"
              className="inline-flex items-center rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              View Pricing
            </Link>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Destination keyword clusters for Nepali hospitality brands
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Pair every room or package page with practical local guides that answer what guests
            actually search right before booking.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Destination</th>
                  <th className="px-5 py-3.5 font-semibold">Direct-Booking Keywords</th>
                  <th className="px-5 py-3.5 font-semibold">Local Guide Topics</th>
                  <th className="px-5 py-3.5 font-semibold">Conversion Goal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {destinationClusters.map((row) => (
                  <tr key={row.destination} className="align-top">
                    <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                      {row.destination}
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
            Built to turn blog readers into direct hotel guests
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              {
                title: "Save 15–25% per booking",
                body: "Every guest who discovers your property through a neighborhood or airport guide and books directly improves RevPAR without increasing ad spend.",
              },
              {
                title: "Context-rich internal linking",
                body: "YatraSEO maps your existing room, suite, dining, and package URLs so each new article places 3–8 natural links back to pages that convert.",
              },
              {
                title: "Structured travel comparisons",
                body: "Drafts include clean comparison tables (areas to stay, seasonal weather, transfer options) and FAQs designed to rank in organic results and AI search answers.",
              },
              {
                title: "Zero duplicate city pages",
                body: "By crawling up to 200 sitemap pages first, YatraSEO avoids rewriting topics you already cover and keeps your editorial calendar focused on fresh demand.",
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
            3-step YatraSEO workflow for hotels &amp; resorts
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Globe className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">1. Crawl your property site</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Enter your hotel URL. YatraSEO reads your room pages, location, and existing blog
                posts to build a 20+ topic hospitality content plan.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <FileCheck className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">2. Generate local guides</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Writes 1,500–4,000 word guides with tables, FAQs, cover images, internal links, and
                fact-check flags covering distances, seasons, and rates.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Send className="w-7 h-7 text-indigo-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-2">3. Publish on schedule</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Review drafts before going live or enable weekly auto-publishing to WordPress
                (Yoast &amp; Rank Math) or signed Webhooks.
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
            Also operate treks, safaris, or guided sightseeing tours? Check our dedicated guides for
            every segment of Nepal tourism.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              data-track-cta="hotel_bottom_start_free"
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
