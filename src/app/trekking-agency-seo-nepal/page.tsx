import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "SEO for Trekking Agencies in Nepal",
  description:
    "Rank your Everest Base Camp, Annapurna Circuit, and Langtang trek pages higher on Google to win direct international bookings without paying OTA commissions.",
  alternates: { canonical: "/trekking-agency-seo-nepal" },
};

export default function TrekkingAgencySeoPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "YatraSEO — Trekking Agency SEO Nepal",
    url: "https://yatraseo.sajedar.com/trekking-agency-seo-nepal",
    areaServed: "Nepal",
    description:
      "Search engine optimization workflows tailored for Nepali trekking agencies competing for direct international trek bookings.",
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
        Nepal Travel SEO
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        SEO for Trekking Agencies in Nepal
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600">
        Most Nepali trekking agencies lose high-intent Google searches like{" "}
        <em>Everest Base Camp trek cost</em> and <em>Annapurna Circuit itinerary</em> to
        aggregators charging 15–25% commissions. YatraSEO builds source-checked itinerary guides,
        internal linking plans, and WordPress-ready articles that capture direct USD/EUR bookings.
      </p>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-slate-900">Keyword &amp; Cluster Mapping</h2>
          <p className="mt-2 text-sm text-slate-600">
            Separate commercial itinerary pages from informational packing, altitude, and permit
            guides so pages support each other instead of cannibalizing rankings.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-slate-900">Trust &amp; Schema Hygiene</h2>
          <p className="mt-2 text-sm text-slate-600">
            Publish structured trip details, clear inclusions/exclusions, and fast pages built for
            overseas travelers browsing from the US, UK, and Europe.
          </p>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/login"
          className="inline-flex items-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Start Free with 3 Credits
        </Link>
        <Link
          href="/hotel-resort-seo-nepal"
          className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Hotel &amp; Resort SEO Nepal
        </Link>
      </div>
    </main>
  );
}
