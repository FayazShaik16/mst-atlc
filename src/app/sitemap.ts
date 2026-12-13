import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/$/, "");
  const lastModified = new Date("2026-12-13");
  const routes = [
    { path: "", priority: 1 },
    { path: "/about", priority: 0.9 },
    { path: "/leadership", priority: 0.9 },
    { path: "/retreat", priority: 0.9 },
    { path: "/maps", priority: 0.9 },
    { path: "/directory", priority: 0.9 },
    { path: "/join-us", priority: 0.9 },
    { path: "/contact", priority: 0.8 },
  ];

  return routes.map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified,
    changeFrequency: "weekly",
    priority: r.priority,
  }));
}
