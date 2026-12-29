import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  ArrowRight,
  Globe,
  FileCheck,
  Send,
  Mountain,
  Building2,
  Compass,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";

export const metadata: Metadata = {
  title: "YatraSEO — AI SEO Blog Agent for Travel & SaaS",
  description:
    "Enter your website URL. YatraSEO crawls your site, researches keywords, plans 20+ topics, writes source-checked 2,500-word articles with internal links, and publishes to WordPress (Yoast & Rank Math) or signed Webhooks on schedule.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://yatraseo.sajedar.com",
    siteName: "YatraSEO",
    title: "YatraSEO — AI SEO Blog Agent for Travel & SaaS",
    description:
      "Turn your website URL into a ranking blog on autopilot. Crawl, plan 20+ topics, write source-checked SEO articles, and auto-publish to WordPress or Webhooks.",
  },
  twitter: {
    card: "summary_large_image",
    title: "YatraSEO — AI SEO Blog Agent for Travel & SaaS",
    description:
      "Research keywords, write source-checked SEO articles with internal links, and auto-publish to WordPress on schedule.",
  },
};

const faqs = [
  {
    q: "Does YatraSEO auto-publish directly to WordPress with Yoast or Rank Math?",
    a: "Yes. Connect your WordPress site via REST API with an Application Password. YatraSEO sends your title, formatted HTML, slug, excerpt, and SEO metadata directly into Yoast (_yoast_wpseo_title, _yoast_wpseo_metadesc) or Rank Math (rank_math_title, rank_math_description). You can save posts as drafts for manual review or publish automatically on a weekly schedule, and every update is idempotent so posts are never duplicated. Non-WordPress sites can use signed Webhooks.",
  },
  {
    q: "How does YatraSEO check facts and prevent hallucinated claims?",
    a: "Before drafting, YatraSEO analyzes the top 10 search results for your target keyword and builds a structured outline grounded in real search context. After writing each 1,500–4,000 word article, a source-checking pass reviews claims and flags anything unsupported so you can verify prices, permits, seasons, or product specs before publishing.",
  },
  {
    q: "Does YatraSEO support multilingual sites and Nepal travel keywords?",
    a: "Yes. You can configure your project language and business profile during onboarding so topics and articles match your audience — whether you target international travelers searching in English for Nepal trekking, hotels, and tours, or localized content in another language. Dedicated playbooks cover trekking agencies, hotels and resorts, and tour operators across Nepal.",
  },
  {
    q: "How do the 3 free credits and monthly pricing plans work?",
    a: "Every new account starts with 3 free credits — no credit card needed to test the full workflow. One credit equals one complete source-checked SEO article with a cover image, tables, FAQs, and internal links. Unused credits roll over. Starter ($39/mo) includes 8 articles per month, and Growth ($99/mo) includes 25 articles per month plus auto-refill topic planning and weekly auto-publishing.",
  },
  {
    q: "How does automatic internal linking work?",
    a: "YatraSEO respects your robots.txt and crawls up to 200 pages from your sitemap, then tracks every article you publish through the platform. For each new draft, it selects and inserts 3–8 contextually relevant internal links pointing to your existing commercial pages and supporting blog posts to strengthen site structure and avoid orphan pages.",
  },
  {
    q: "How is YatraSEO different from a generic AI writer?",
    a: "Generic AI writers give you a blank prompt box and unverified prose you still have to research, format, link, and upload yourself. YatraSEO is an end-to-end SEO blog agent: it crawls your existing URL to avoid duplicate topics, maps 20+ non-duplicate keywords with volume and difficulty context, analyzes top-10 SERPs, writes structured guides with tables and FAQs, flags unsupported claims, generates cover images, adds internal links, and publishes straight to WordPress or Webhooks.",
  },
];

const nepalSolutions = [
  {
    href: "/trekking-agency-seo-nepal",
    title: "Trekking Agency SEO Nepal",
    desc: "Build topic clusters for Everest Base Camp, Annapurna Circuit, Langtang Valley, and Manaslu permits and itineraries to win direct USD/EUR trek bookings.",
    icon: Mountain,
    ctaId: "home_solution_trekking",
  },
  {
    href: "/hotel-resort-seo-nepal",
    title: "Hotel & Resort SEO Nepal",
    desc: "Capture direct room bookings for boutique hotels and resorts in Kathmandu, Pokhara, Chitwan, and Nagarkot without paying 15–25% OTA commissions.",
    icon: Building2,
    ctaId: "home_solution_hotel",
  },
  {
    href: "/tour-operator-seo-nepal",
    title: "Tour Operator SEO Nepal",
    desc: "Rank helicopter tours, cultural circuits, and pilgrimage packages like Muktinath, Lumbini, Upper Mustang, and Rara Lake through source-checked guides.",
    icon: Compass,
    ctaId: "home_solution_tour",
  },
];

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://yatraseo.sajedar.com/#organization",
        name: "YatraSEO",
        url: "https://yatraseo.sajedar.com",
        parentOrganization: {
          "@type": "Organization",
          "@id": "https://www.sajedar.com/#organization",
          name: "Sajedar",
          url: "https://www.sajedar.com",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://yatraseo.sajedar.com/#website",
        url: "https://yatraseo.sajedar.com",
        name: "YatraSEO",
        description:
          "AI SEO Blog Agent for travel companies, hospitality brands, and SaaS teams.",
        publisher: {
          "@id": "https://yatraseo.sajedar.com/#organization",
        },
      },
      {
        "@type": "SoftwareApplication",
        name: "YatraSEO",
        url: "https://yatraseo.sajedar.com",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
          "AI SEO Blog Agent that crawls your website URL, plans 20+ keyword topics, writes source-checked 1,500–4,000 word articles with internal links and cover images, and publishes to WordPress (Yoast & Rank Math) or signed Webhooks.",
        publisher: {
          "@id": "https://yatraseo.sajedar.com/#organization",
        },
        offers: [
          {
            "@type": "Offer",
            name: "Starter",
            price: "39",
            priceCurrency: "USD",
            description:
              "8 source-checked SEO articles per month, keyword research & 20+ topic plan, WordPress & signed Webhook publishing, cover images, and internal links.",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: "39",
              priceCurrency: "USD",
              billingDuration: 1,
              unitCode: "MON",
            },
          },
          {
            "@type": "Offer",
            name: "Growth",
            price: "99",
            priceCurrency: "USD",
            description:
              "25 source-checked SEO articles per month, everything in Starter, auto-refill content plan, and weekly auto-publish schedule.",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: "99",
              priceCurrency: "USD",
              billingDuration: 1,
              unitCode: "MON",
            },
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

      <main>
        <section className="max-w-5xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-6">
            AI SEO Blog Agent
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-6">
            Turn your website URL into a{" "}
            <span className="text-indigo-600">ranking blog on autopilot</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10">
            Enter your URL. YatraSEO crawls your site, researches keywords, plans 20+ topics, writes
            source-checked 2,500-word articles with internal links, and publishes to WordPress or
            Webhook.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              data-track-cta="hero_start_free"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#workflow"
              data-track-cta="hero_see_workflow"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
            >
              See How It Works
            </a>
          </div>
        </section>

        <section id="workflow" className="bg-slate-50 border-y border-slate-200 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
                How YatraSEO automates your organic growth
              </h2>
              <p className="text-slate-600 max-w-2xl mx-auto">
                Three automated stages take your domain from raw URL to source-checked, internally
                linked posts live on WordPress or any Webhook destination.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <Globe className="w-8 h-8 text-indigo-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">1. Crawl &amp; Keyword Plan</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Respects robots.txt, reads up to 200 sitemap pages, builds your editable business
                  profile, and proposes 20+ non-duplicate SEO topics with volume &amp; difficulty.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <FileCheck className="w-8 h-8 text-indigo-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">2. Source-Checked Writing</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Analyzes top-10 search results, drafts 1,500–4,000 word articles with tables &amp;
                  FAQs, generates a cover image, inserts 3–8 internal links, and flags unsupported
                  claims.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <Send className="w-8 h-8 text-indigo-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">3. Review &amp; Auto-Publish</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Review drafts in the rich editor (manual approval by default), or enable weekly
                  scheduled publishing directly to WordPress (Yoast &amp; Rank Math) or any signed
                  Webhook.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="solutions" className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">
              Specialized Playbooks
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Nepal Travel &amp; Hospitality SEO Solutions
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Purpose-built keyword clusters and content workflows helping Nepali travel brands win
              direct international bookings without relying on OTA commissions.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {nepalSolutions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-track-cta={item.ctaId}
                  className="group p-6 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm transition flex flex-col justify-between"
                >
                  <div>
                    <Icon className="w-7 h-7 text-indigo-600 mb-4" />
                    <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-indigo-700 transition">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                    <span>Explore playbook</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="pricing" className="bg-slate-50 border-y border-slate-200 py-20">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight mb-3">
                Simple, predictable pricing
              </h2>
              <p className="text-slate-600">
                1 credit = 1 full source-checked article. Unused credits roll over.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              <div className="p-8 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-xl mb-1">Starter</h3>
                  <p className="text-sm text-slate-500 mb-6">For indie makers &amp; small blogs</p>
                  <div className="text-4xl font-bold mb-6">
                    $39<span className="text-base font-normal text-slate-500">/mo</span>
                  </div>
                  <ul className="space-y-3 text-sm text-slate-700 mb-8">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> 8 SEO articles / month
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Keyword research &amp;
                      20+ topic plan
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> WordPress &amp; Signed
                      Webhook
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Cover images &amp;
                      internal links
                    </li>
                  </ul>
                </div>
                <Link
                  href="/login"
                  data-track-cta="pricing_starter"
                  className="block text-center py-3 rounded-xl border border-slate-900 font-semibold hover:bg-slate-50 transition"
                >
                  Get Starter
                </Link>
              </div>

              <div className="p-8 rounded-2xl border-2 border-indigo-600 bg-white flex flex-col justify-between shadow-sm">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
                    Most Popular
                  </div>
                  <h3 className="font-bold text-xl mb-1">Growth</h3>
                  <p className="text-sm text-slate-500 mb-6">For growing SaaS &amp; travel brands</p>
                  <div className="text-4xl font-bold mb-6">
                    $99<span className="text-base font-normal text-slate-500">/mo</span>
                  </div>
                  <ul className="space-y-3 text-sm text-slate-700 mb-8">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> 25 SEO articles /
                      month
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Everything in Starter
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Auto-refill content
                      plan
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Weekly auto-publish
                      schedule
                    </li>
                  </ul>
                </div>
                <Link
                  href="/login"
                  data-track-cta="pricing_growth"
                  className="block text-center py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
                >
                  Get Growth
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="max-w-4xl mx-auto px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Frequently asked questions
            </h2>
            <p className="text-slate-600">
              Everything you need to know about YatraSEO, WordPress publishing, and credits.
            </p>
          </div>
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

          <div className="mt-14 rounded-2xl bg-slate-900 px-8 py-10 text-center text-white">
            <h3 className="text-2xl font-bold mb-2">Ready to put your SEO blog on autopilot?</h3>
            <p className="text-slate-300 text-sm mb-6 max-w-xl mx-auto">
              Start with 3 free credits, connect your domain, and inspect your first source-checked
              draft before publishing a single word.
            </p>
            <Link
              href="/login"
              data-track-cta="faq_start_free"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-500 transition"
            >
              <span>Start Free with 3 Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
