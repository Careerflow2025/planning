// Fetches real designation counts per local planning authority from the
// government planning data platform (planning.data.gov.uk, Open Government
// Licence) and writes src/data/area-stats.json. Re-run to refresh:
//   node scripts/fetch-area-stats.mjs
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url);
const { areas } = JSON.parse(readFileSync(new URL("src/data/area-list.json", ROOT), "utf8"));
const DATASETS = ["listed-building", "conservation-area", "scheduled-monument", "park-and-garden"];

async function count(dataset, lpa) {
  const url = `https://www.planning.data.gov.uk/entity.json?dataset=${dataset}&geometry_reference=${lpa}&limit=1&field=reference`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      // A capped count is a floor, not the real figure, so it is not usable.
      return body.count_is_capped ? null : body.count;
    } catch (err) {
      if (attempt === 3) throw new Error(`${dataset} ${lpa}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}

const jobs = areas.filter((a) => a.lpa).flatMap((a) => DATASETS.map((d) => ({ slug: a.slug, lpa: a.lpa, dataset: d })));
const stats = {};
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++];
    const value = await count(job.dataset, job.lpa);
    (stats[job.slug] ??= {})[job.dataset] = value;
  }
}
await Promise.all(Array.from({ length: 5 }, worker));

const out = { source: "https://www.planning.data.gov.uk", fetched: new Date().toISOString().slice(0, 10), stats };
writeFileSync(new URL("src/data/area-stats.json", ROOT), JSON.stringify(out, null, 1) + "\n");
console.log("areas:", Object.keys(stats).length, "requests:", jobs.length);
