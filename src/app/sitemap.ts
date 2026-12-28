import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://yatraseo.sajedar.com";
  const lastModified = new Date("2026-12-28");

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/trekking-agency-seo-nepal`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/hotel-resort-seo-nepal`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tour-operator-seo-nepal`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
