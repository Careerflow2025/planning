import { absoluteUrl, SITE_URL } from "@/lib/blog/seo";
import { areaHubPath, areaReportPath, batchesReleased, getLatestBatch } from "@/data/areas";

// Tells IndexNow search engines (Bing, Yandex, Seznam, Naver and others)
// about the pages released today, plus the hub pages that now link to them.
// Called once a day by netlify/functions/daily-indexing.mjs. Google does not
// take part in IndexNow; it picks the same pages up from /sitemap.xml, which
// is registered in Search Console.
export const dynamic = "force-dynamic";

const INDEXNOW_KEY = "bbc1a34af849c6fad9aec2bace68d56d";

export async function GET(): Promise<Response> {
  const batch = getLatestBatch();
  if (batch.length === 0) {
    return Response.json({ submitted: 0, reason: "no batch released today" });
  }

  const hubs = new Set<string>(["/planning-assessments-by-area"]);
  for (const { area } of batch) hubs.add(areaHubPath(area.slug));
  const urls = [
    ...[...hubs].map((path) => absoluteUrl(path)),
    ...batch.map(({ report, area }) => absoluteUrl(areaReportPath(report.slug, area.slug))),
  ];

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(SITE_URL).host,
      key: INDEXNOW_KEY,
      keyLocation: absoluteUrl(`/${INDEXNOW_KEY}.txt`),
      urlList: urls,
    }),
  });

  return Response.json(
    { batch: batchesReleased(), submitted: urls.length, indexNowStatus: response.status },
    { status: response.ok ? 200 : 502 }
  );
}
