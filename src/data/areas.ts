import { REPORT_SEO_DATA, getReportSEOBySlug, type ReportSEO } from "@/data/report-seo";
import areaList from "@/data/area-list.json";
import areaStats from "@/data/area-stats.json";

// Area landing pages: /planning-documents/<report>/<area>, listed on
// /planning-assessments-by-area and /planning-assessments-by-area/<area>.
//
// Every (report x area) pair has a fixed position in ALL_PAIRS. The first
// LAUNCH_COUNT pairs went live at launch; after that DAILY_BATCH more pairs
// are released each day from RELEASE_START. Nothing has to be deployed for a
// batch to go live: pages, hub pages and the sitemap all read the release
// state from the clock and revalidate on their own.

export type Nation = "England" | "Wales" | "Scotland" | "Northern Ireland";

export interface AreaStats {
  listedBuildings: number | null;
  conservationAreas: number | null;
  scheduledMonuments: number | null;
  parksAndGardens: number | null;
}

export interface Area {
  slug: string;
  name: string;
  region: string;
  nation: Nation;
  london: boolean;
  /** Who decides planning applications here, written as full sentences. */
  authority: string;
  stats: AreaStats | null;
}

export const NATION_POLICY: Record<Nation, { framework: string; note: string | null }> = {
  England: {
    framework:
      "Applications are decided against the council's adopted local plan and the National Planning Policy Framework, under the Town and Country Planning Act 1990.",
    note: null,
  },
  Wales: {
    framework:
      "Applications are decided against the council's local development plan, Future Wales: The National Plan 2040, Planning Policy Wales and the Welsh Government's Technical Advice Notes.",
    note:
      "Planning in Wales is devolved. The general guidance on this page describes the English system, so some thresholds, policy references and document names differ in Wales. Confirm the requirement with the council before you commission a report.",
  },
  Scotland: {
    framework:
      "Applications are decided under the Town and Country Planning (Scotland) Act 1997 against the local development plan and National Planning Framework 4, which is part of the development plan in Scotland.",
    note:
      "Planning in Scotland is devolved. The general guidance on this page describes the English system, so some thresholds, policy references and document names differ in Scotland. Confirm the requirement with the council before you commission a report.",
  },
  "Northern Ireland": {
    framework:
      "Applications are decided under the Planning Act (Northern Ireland) 2011 against the council's local development plan and the Strategic Planning Policy Statement for Northern Ireland.",
    note:
      "Planning in Northern Ireland is devolved. The general guidance on this page describes the English system, so some thresholds, policy references and document names differ in Northern Ireland. Confirm the requirement with the council before you commission a report.",
  },
};

/** London Plan 2021 policies that add to the national requirement, by report. */
const LONDON_REPORT_NOTES: Record<string, string> = {
  "fire-statement":
    "London Plan Policy D12(B) requires every major development proposal in London to be submitted with a Fire Statement produced by a suitably qualified assessor. This is wider than the national requirement, which applies only to relevant high-rise residential buildings.",
  "fire-safety-strategy":
    "London Plan Policy D12(A) expects all development in London, whatever its size, to achieve the highest standards of fire safety. Major developments must also submit a Fire Statement under Policy D12(B).",
  "energy-statement":
    "London Plan Policy SI 2 requires major development in London to be net zero-carbon and to be supported by a detailed energy strategy that follows the energy hierarchy.",
  "air-quality-assessment":
    "London Plan Policy SI 1 requires development in London to be at least Air Quality Neutral, and major developments must submit an Air Quality Assessment.",
  "transport-assessment":
    "London Plan Policy T4 requires transport assessments in London to follow Transport for London guidance, which is built around the Healthy Streets approach.",
};

const LONDON_AUTHORITY =
  "London has 32 boroughs and the City of London Corporation, and each one is the local planning authority for its own area. The Mayor of London also reviews applications of strategic importance, and the London Plan 2021 is part of the development plan in every borough.";

interface RawArea {
  slug: string;
  name: string;
  region?: string;
  nation?: string;
  lpa?: string;
  council?: string;
  london?: boolean;
}

type RawStats = Record<string, Record<string, number | null>>;

function toStats(slug: string): AreaStats | null {
  const raw = (areaStats.stats as RawStats)[slug];
  if (!raw) return null;
  return {
    listedBuildings: raw["listed-building"] ?? null,
    // The national conservation area dataset is still being assembled, so a
    // zero means "not yet published", not "none".
    conservationAreas: raw["conservation-area"] || null,
    scheduledMonuments: raw["scheduled-monument"] ?? null,
    parksAndGardens: raw["park-and-garden"] ?? null,
  };
}

function toArea(raw: RawArea): Area {
  const council = raw.council ?? `${raw.name} Council`;
  let authority = `${council} is the local planning authority and decides planning applications here.`;
  if (raw.slug === "london") authority = LONDON_AUTHORITY;
  else if (raw.london)
    authority += ` ${raw.name} is in Greater London, so the London Plan 2021 is part of the development plan and the Mayor of London reviews applications of strategic importance.`;
  return {
    slug: raw.slug,
    name: raw.name,
    region: raw.region ?? "Greater London",
    nation: (raw.nation as Nation | undefined) ?? "England",
    london: raw.slug === "london" || raw.london === true,
    authority,
    stats: toStats(raw.slug),
  };
}

export const AREAS: Area[] = (areaList.areas as RawArea[]).map(toArea);
export const AREA_STATS_DATE: string = areaStats.fetched;

const AREA_BY_SLUG = new Map(AREAS.map((area) => [area.slug, area]));

/** The 16 assessments and 26 areas that went live at launch. */
export const FEATURED_REPORT_SLUGS = [
  "fire-statement",
  "fire-safety-strategy",
  "flood-risk-assessment",
  "drainage-strategy",
  "heritage-statement",
  "planning-statement",
  "design-and-access-statement",
  "transport-assessment",
  "parking-survey",
  "noise-impact-assessment",
  "air-quality-assessment",
  "daylight-and-sunlight-assessment",
  "energy-statement",
  "bat-survey",
  "tree-survey",
  "contaminated-land-assessment",
] as const;
const LAUNCH_AREA_COUNT = 26;

export function getFeaturedReports(): ReportSEO[] {
  return FEATURED_REPORT_SLUGS.map((slug) => getReportSEOBySlug(slug)).filter(
    (report): report is ReportSEO => report !== undefined
  );
}

export function getLaunchAreas(): Area[] {
  return AREAS.slice(0, LAUNCH_AREA_COUNT);
}

/** Every report once, featured ones first. */
const ALL_REPORTS: ReportSEO[] = (() => {
  const featured = getFeaturedReports();
  const seen = new Set(featured.map((r) => r.slug));
  const rest: ReportSEO[] = [];
  for (const report of REPORT_SEO_DATA) {
    if (seen.has(report.slug)) continue;
    seen.add(report.slug);
    rest.push(report);
  }
  return [...featured, ...rest];
})();

export function getAreaBySlug(slug: string): Area | undefined {
  return AREA_BY_SLUG.get(slug);
}

export function getLondonNote(area: Area, reportSlug: string): string | undefined {
  return area.london ? LONDON_REPORT_NOTES[reportSlug] : undefined;
}

export function areaReportPath(reportSlug: string, areaSlug: string): string {
  return `/planning-documents/${reportSlug}/${areaSlug}`;
}

export function areaHubPath(areaSlug: string): string {
  return `/planning-assessments-by-area/${areaSlug}`;
}

// ---------------------------------------------------------------------------
// Release schedule
// ---------------------------------------------------------------------------

export interface Pair {
  report: ReportSEO;
  area: Area;
}

/**
 * Fixed publication order. Launch pairs first (report by report, as the launch
 * hub listed them), then area by area: the remaining reports for each launch
 * area, then every report for each later area. Never reorder this list once a
 * batch has gone live, or published URLs would change position.
 */
export const ALL_PAIRS: Pair[] = (() => {
  const featured = getFeaturedReports();
  const featuredSlugs = new Set(featured.map((r) => r.slug));
  const launchAreas = AREAS.slice(0, LAUNCH_AREA_COUNT);
  const pairs: Pair[] = [];
  for (const report of featured) for (const area of launchAreas) pairs.push({ report, area });
  for (const area of launchAreas)
    for (const report of ALL_REPORTS) if (!featuredSlugs.has(report.slug)) pairs.push({ report, area });
  for (const area of AREAS.slice(LAUNCH_AREA_COUNT)) for (const report of ALL_REPORTS) pairs.push({ report, area });
  return pairs;
})();

export const LAUNCH_COUNT = FEATURED_REPORT_SLUGS.length * LAUNCH_AREA_COUNT;
export const DAILY_BATCH = 200;
/** First daily batch goes live at 00:00 UTC on this date. */
export const RELEASE_START = Date.UTC(2026, 11, 16);
const DAY_MS = 86_400_000;

const PAIR_INDEX = new Map(ALL_PAIRS.map((pair, i) => [`${pair.report.slug}/${pair.area.slug}`, i]));

/** Number of daily batches released so far (0 before RELEASE_START). */
export function batchesReleased(now: number = Date.now()): number {
  if (now < RELEASE_START) return 0;
  return Math.floor((now - RELEASE_START) / DAY_MS) + 1;
}

export function releasedCount(now: number = Date.now()): number {
  return Math.min(ALL_PAIRS.length, LAUNCH_COUNT + DAILY_BATCH * batchesReleased(now));
}

export function getReleasedPairs(now: number = Date.now()): Pair[] {
  return ALL_PAIRS.slice(0, releasedCount(now));
}

/** The pairs in the most recent daily batch (empty before the first one). */
export function getLatestBatch(now: number = Date.now()): Pair[] {
  const batches = batchesReleased(now);
  if (batches === 0) return [];
  const start = LAUNCH_COUNT + DAILY_BATCH * (batches - 1);
  return ALL_PAIRS.slice(Math.min(start, ALL_PAIRS.length), releasedCount(now));
}

export function isReleased(reportSlug: string, areaSlug: string, now: number = Date.now()): boolean {
  const index = PAIR_INDEX.get(`${reportSlug}/${areaSlug}`);
  return index !== undefined && index < releasedCount(now);
}

/** When a pair went (or goes) live. Used as the sitemap lastmod. */
export function releaseDate(reportSlug: string, areaSlug: string): Date {
  const index = PAIR_INDEX.get(`${reportSlug}/${areaSlug}`) ?? 0;
  if (index < LAUNCH_COUNT) return new Date(Date.UTC(2026, 10, 30));
  return new Date(RELEASE_START + Math.floor((index - LAUNCH_COUNT) / DAILY_BATCH) * DAY_MS);
}

export function getReleasedReportsForArea(areaSlug: string, now: number = Date.now()): ReportSEO[] {
  return ALL_REPORTS.filter((report) => isReleased(report.slug, areaSlug, now));
}

export function getReleasedAreasForReport(reportSlug: string, now: number = Date.now()): Area[] {
  return AREAS.filter((area) => isReleased(reportSlug, area.slug, now));
}

/** Areas with at least one live page. */
export function getReleasedAreas(now: number = Date.now()): Area[] {
  const live = new Set(getReleasedPairs(now).map((pair) => pair.area.slug));
  return AREAS.filter((area) => live.has(area.slug));
}
