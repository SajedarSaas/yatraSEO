import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://yatraseo.sajedar.com"),
  title: {
    default: "YatraSEO — AI SEO Blog Agent for Travel & SaaS",
    template: "%s | YatraSEO",
  },
  description:
    "Enter your website URL. YatraSEO crawls your site, researches keywords, plans 20+ topics, writes source-checked 2,500-word SEO articles with internal links, and publishes to WordPress (Yoast & Rank Math) or signed Webhooks on schedule.",
  keywords: [
    "AI SEO blog agent",
    "automated SEO content",
    "WordPress SEO automation",
    "Yoast Rank Math auto publish",
    "source-checked AI articles",
    "internal linking automation",
    "Nepal travel SEO",
    "trekking agency SEO Nepal",
    "hotel resort SEO Nepal",
    "tour operator SEO Nepal",
    "SaaS blog automation",
  ],
  authors: [{ name: "YatraSEO", url: "https://yatraseo.sajedar.com" }],
  creator: "YatraSEO",
  publisher: "Sajedar.com",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "YatraSEO",
    title: "YatraSEO — AI SEO Blog Agent for Travel & SaaS",
    description:
      "Automate keyword research, content planning, source-checked SEO drafting, internal linking, and WordPress publishing on schedule.",
  },
  twitter: {
    card: "summary_large_image",
    title: "YatraSEO — AI SEO Blog Agent for Travel & SaaS",
    description:
      "Research keywords, write source-checked SEO articles, and auto-publish to WordPress or Webhooks on schedule.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=window.location.hostname.toLowerCase();var u="https://seo.153.76.249.224.sslip.io/api/telemetry/ingest";var s="2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618";var t=Date.now(),m=0;window.addEventListener("scroll",function(){var x=document.documentElement.scrollHeight-window.innerHeight;if(x>0){var p=Math.min(100,Math.round((window.scrollY/x)*100));if(p>m)m=p;}},{passive:true});function send(e,ex){ex=ex||{};fetch(u,{method:"POST",headers:{"Content-Type":"application/json","X-Telemetry-Secret":s},body:JSON.stringify({host:h,event_type:e,path:window.location.pathname||"/",referrer:document.referrer||"",device_type:window.innerWidth<768?"mobile":"desktop",screen_res:window.screen.width+"x"+window.screen.height,language:navigator.language||"en",scroll_pct:m,duration_sec:Math.round((Date.now()-t)/1000),target_id:ex.targetId||"",metadata:ex.metadata||{}}),keepalive:true}).catch(function(){});}send("pageview");setInterval(function(){send("heartbeat");},30000);document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest("a, button"):null;if(!el)return;var href=el.getAttribute("href")||"";if(/wa\\.me|api\\.whatsapp\\.com|m\\.me|facebook\\.com\\/messages|tel:/.test(href)||el.dataset.trackCta){send("cta_click",{targetId:el.id||el.dataset.trackCta||"outbound_contact_click",metadata:{href:href,label:(el.innerText||"").trim().slice(0,50)}});}});})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200/80 bg-white py-6 px-6 text-xs text-slate-500">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <nav
              aria-label="Nepal Travel SEO Solutions"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
            >
              <Link href="/trekking-agency-seo-nepal" className="hover:text-slate-800 transition-colors">
                Trekking Agency SEO Nepal
              </Link>
              <Link href="/hotel-resort-seo-nepal" className="hover:text-slate-800 transition-colors">
                Hotel &amp; Resort SEO Nepal
              </Link>
              <Link href="/tour-operator-seo-nepal" className="hover:text-slate-800 transition-colors">
                Tour Operator SEO Nepal
              </Link>
            </nav>
            <a
              href="https://sajedar.com"
              target="_blank"
              rel="noopener"
              className="hover:text-slate-800 transition-colors"
            >
              Part of Sajedar.com
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
