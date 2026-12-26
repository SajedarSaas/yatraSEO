import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://yatraseo.sajedar.com"),
  title: {
    default: "YatraSEO — AI SEO Blog Agent",
    template: "%s | YatraSEO",
  },
  description:
    "Enter your URL. YatraSEO researches keywords, plans articles, writes source-checked drafts, adds internal links, and publishes to WordPress on schedule.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://yatraseo.sajedar.com",
    siteName: "YatraSEO",
    title: "YatraSEO — AI SEO Blog Agent",
    description:
      "Automate keyword research, content planning, source-checked SEO drafting, internal linking, and WordPress publishing.",
  },
  twitter: {
    card: "summary_large_image",
    title: "YatraSEO — AI SEO Blog Agent",
    description:
      "Research keywords, write source-checked SEO articles, and publish to WordPress on schedule.",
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
            __html: `(function(){var h=window.location.hostname.toLowerCase();var u="https://sajedar.com/api/telemetry/ingest";var s="2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618";var t=Date.now(),m=0;window.addEventListener("scroll",function(){var x=document.documentElement.scrollHeight-window.innerHeight;if(x>0){var p=Math.min(100,Math.round((window.scrollY/x)*100));if(p>m)m=p;}},{passive:true});function send(e,ex){ex=ex||{};fetch(u,{method:"POST",headers:{"Content-Type":"application/json","X-Telemetry-Secret":s},body:JSON.stringify({host:h,event_type:e,path:window.location.pathname||"/",referrer:document.referrer||"",device_type:window.innerWidth<768?"mobile":"desktop",screen_res:window.screen.width+"x"+window.screen.height,language:navigator.language||"en",scroll_pct:m,duration_sec:Math.round((Date.now()-t)/1000),target_id:ex.targetId||"",metadata:ex.metadata||{}}),keepalive:true}).catch(function(){});}send("pageview");setInterval(function(){send("heartbeat");},30000);document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest("a, button"):null;if(!el)return;var href=el.getAttribute("href")||"";if(/wa\\.me|api\\.whatsapp\\.com|m\\.me|facebook\\.com\\/messages|tel:/.test(href)||el.dataset.trackCta){send("cta_click",{targetId:el.id||el.dataset.trackCta||"outbound_contact_click",metadata:{href:href,label:(el.innerText||"").trim().slice(0,50)}});}});})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
          <a href="https://sajedar.com" target="_blank" rel="noopener" className="hover:text-slate-800 transition-colors">
            Part of Sajedar.com
          </a>
        </footer>
      </body>
    </html>
  );
}
