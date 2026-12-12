import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/$/, "");
  return [
    {
      url: siteUrl,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/maps`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/directory`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/join-us`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
