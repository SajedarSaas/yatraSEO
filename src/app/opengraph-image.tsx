import { ImageResponse } from "next/og";

export const alt = "YatraSEO - AI SEO Blog Agent for Travel and SaaS";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 800,
                color: "#ffffff",
              }}
            >
              Y
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              YatraSEO
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: 999,
              background: "rgba(99, 102, 241, 0.25)",
              border: "1px solid rgba(165, 180, 252, 0.4)",
              fontSize: 20,
              fontWeight: 600,
              color: "#e0e7ff",
            }}
          >
            AI SEO Blog Agent
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Turn your URL into a ranking blog on autopilot
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              lineHeight: 1.4,
              color: "#cbd5e1",
            }}
          >
            Crawl your site, plan 20+ keywords, write source-checked 2,500-word SEO articles, add internal links, and auto-publish to WordPress or Webhooks.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
            paddingTop: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 32,
              fontSize: 20,
              color: "#c7d2fe",
              fontWeight: 600,
            }}
          >
            <div style={{ display: "flex" }}>Yoast and Rank Math ready</div>
            <div style={{ display: "flex" }}>3 free credits on signup</div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              fontWeight: 600,
              color: "#e2e8f0",
            }}
          >
            yatraseo.sajedar.com
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
