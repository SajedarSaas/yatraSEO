import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hotel & Resort SEO Nepal — Direct Bookings Without OTA Fees",
  description:
    "Capture direct bookings for boutique hotels and resorts in Kathmandu, Pokhara, Chitwan, and Nagarkot with targeted local SEO content.",
  alternates: { canonical: "/hotel-resort-seo-nepal" },
};

export default function HotelResortSeoPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "YatraSEO — Hotel & Resort SEO Nepal",
    url: "https://yatraseo.sajedar.com/hotel-resort-seo-nepal",
    areaServed: "Nepal",
    description:
      "SEO content and keyword strategy for hotels and resorts in Kathmandu, Pokhara, Chitwan, and Nagarkot.",
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
        Hospitality SEO · Nepal
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Hotel &amp; Resort SEO in Nepal
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600">
        Reduce reliance on Booking.com and Agoda commissions by ranking for location-specific queries
        across <strong>Kathmandu</strong>, <strong>Pokhara</strong>, <strong>Chitwan</strong>, and{" "}
        <strong>Nagarkot</strong> — with source-checked neighborhood guides and direct-booking
        landing pages.
      </p>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {[
          ["Kathmandu", "Thamel boutique stays, airport transit guides, and heritage hotel queries."],
          ["Pokhara", "Lakeside view rooms, family stays, and Annapurna base-trip planning content."],
          ["Chitwan", "Jungle safari packages, best season guides, and resort comparison pages."],
          ["Nagarkot", "Sunrise view resorts, weekend getaways from Kathmandu, and pricing pages."],
        ].map(([city, desc]) => (
          <div key={city} className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">{city} Hotel SEO</h2>
            <p className="mt-2 text-sm text-slate-600">{desc}</p>
          </div>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/login"
          className="inline-flex items-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Start Free with 3 Credits
        </Link>
        <Link
          href="/trekking-agency-seo-nepal"
          className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Trekking Agency SEO Nepal
        </Link>
      </div>
    </main>
  );
}
