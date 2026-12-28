import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YatraSEO — AI SEO Blog Agent",
    short_name: "YatraSEO",
    description:
      "Turn your website URL into a ranking blog on autopilot. Crawl, research keywords, write source-checked SEO articles, and auto-publish to WordPress or Webhooks.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#4f46e5",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
