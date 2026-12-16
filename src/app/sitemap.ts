import type { MetadataRoute } from "next";
import { getAllReportSlugs } from "@/data/report-seo";
import { BLOG_CATEGORIES } from "@/lib/blog/categories";
import { categoryCounts } from "@/lib/blog/queries";
import { absoluteUrl, categoryPath } from "@/lib/blog/seo";
import { areaHubPath, areaReportPath, getReleasedAreas, getReleasedPairs, releaseDate } from "@/data/areas";

// Static routes + the 66 planning-document guides + blog hub and category
// pages. Individual articles live in /blog/sitemap/<n>.xml (see
// src/app/blog/sitemap.ts) and both are listed in /sitemap-index.xml.
export const revalidate = 600;

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.8 },
  { path: "/planning-documents", changeFrequency: "weekly", priority: 0.9 },
  { path: "/planning-assessments-by-area", changeFrequency: "monthly", priority: 0.7 },
  { path: "/planning-law", changeFrequency: "weekly", priority: 0.6 },
  { path: "/reports", changeFrequency: "monthly", priority: 0.6 },
  { path: "/professionals", changeFrequency: "monthly", priority: 0.5 },
  { path: "/blog", changeFrequency: "daily", priority: 0.9 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const seen = new Set<string>();
  for (const slug of getAllReportSlugs()) {
    if (seen.has(slug)) continue;
    seen.add(slug);
    entries.push({
      url: absoluteUrl(`/planning-documents/${slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // Area pages are released in daily batches; only live ones are listed, and
  // lastmod is the day each page went live.
  for (const area of getReleasedAreas()) {
    entries.push({
      url: absoluteUrl(areaHubPath(area.slug)),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.6,
    });
  }
  for (const { report, area } of getReleasedPairs()) {
    entries.push({
      url: absoluteUrl(areaReportPath(report.slug, area.slug)),
      lastModified: releaseDate(report.slug, area.slug),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  const counts = await categoryCounts();
  for (const category of BLOG_CATEGORIES) {
    if ((counts[category.slug] ?? 0) === 0) continue;
    entries.push({
      url: absoluteUrl(categoryPath(category.slug)),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    });
  }

  return entries;
}
