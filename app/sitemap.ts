import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "", "/explore", "/images", "/videos", "/search", "/trending", "/categories",
    "/collections", "/pricing", "/about", "/contact", "/privacy", "/terms", "/copyright",
    "/login", "/signup", "/forgot-password",
  ];
  return routes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
    changeFrequency: (r === "" || r === "/explore" || r === "/trending" ? "hourly" : "weekly") as
      | "hourly"
      | "weekly",
    priority: r === "" ? 1 : r.startsWith("/search") ? 0.8 : 0.6,
  }));
}
