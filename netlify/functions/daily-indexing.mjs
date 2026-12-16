// Netlify scheduled function: runs once a day, shortly after the day's batch
// of area pages is released (00:00 UTC, see src/data/areas.ts). It refreshes
// the hub page and sitemap caches, then asks the site to submit the new URLs
// to IndexNow.
const SITE = process.env.URL || "https://planninglabs.co.uk";

export default async () => {
  for (const path of ["/planning-assessments-by-area", "/sitemap.xml"]) {
    const res = await fetch(`${SITE}${path}`, { headers: { "cache-control": "no-cache" } });
    console.log(path, res.status);
  }
  const res = await fetch(`${SITE}/api/indexing/submit`);
  console.log("indexing", res.status, await res.text());
};

export const config = { schedule: "20 0 * * *" };
