import { getReportSEOBySlug, type ReportSEO } from "@/data/report-seo";

// Area landing pages: /planning-documents/<report>/<area>, listed on
// /planning-assessments-by-area. Every (FEATURED_REPORT_SLUGS x AREAS) pair
// becomes one page, so the link count on the index is the product of the two.

export type Nation = "England" | "Wales" | "Scotland" | "Northern Ireland";

export interface Area {
  slug: string;
  name: string;
  region: string;
  nation: Nation;
  /** Who decides planning applications here, written as a full sentence. */
  authority: string;
  /** Area-specific policy points, keyed by report slug. Only where one exists. */
  reportNotes?: Record<string, string>;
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

function council(name: string): string {
  return `${name} is the local planning authority and decides planning applications here.`;
}

export const AREAS: Area[] = [
  {
    slug: "london",
    name: "London",
    region: "Greater London",
    nation: "England",
    authority:
      "London has 32 boroughs and the City of London Corporation, and each one is the local planning authority for its own area. The Mayor of London also reviews applications of strategic importance, and the London Plan 2021 is part of the development plan in every borough.",
    reportNotes: {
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
    },
  },
  { slug: "birmingham", name: "Birmingham", region: "West Midlands", nation: "England", authority: council("Birmingham City Council") },
  { slug: "manchester", name: "Manchester", region: "North West", nation: "England", authority: council("Manchester City Council") },
  { slug: "leeds", name: "Leeds", region: "Yorkshire and the Humber", nation: "England", authority: council("Leeds City Council") },
  { slug: "liverpool", name: "Liverpool", region: "North West", nation: "England", authority: council("Liverpool City Council") },
  { slug: "sheffield", name: "Sheffield", region: "Yorkshire and the Humber", nation: "England", authority: council("Sheffield City Council") },
  { slug: "bristol", name: "Bristol", region: "South West", nation: "England", authority: council("Bristol City Council") },
  { slug: "newcastle-upon-tyne", name: "Newcastle upon Tyne", region: "North East", nation: "England", authority: council("Newcastle City Council") },
  { slug: "nottingham", name: "Nottingham", region: "East Midlands", nation: "England", authority: council("Nottingham City Council") },
  { slug: "leicester", name: "Leicester", region: "East Midlands", nation: "England", authority: council("Leicester City Council") },
  { slug: "coventry", name: "Coventry", region: "West Midlands", nation: "England", authority: council("Coventry City Council") },
  { slug: "southampton", name: "Southampton", region: "South East", nation: "England", authority: council("Southampton City Council") },
  { slug: "portsmouth", name: "Portsmouth", region: "South East", nation: "England", authority: council("Portsmouth City Council") },
  { slug: "brighton-and-hove", name: "Brighton and Hove", region: "South East", nation: "England", authority: council("Brighton & Hove City Council") },
  { slug: "oxford", name: "Oxford", region: "South East", nation: "England", authority: council("Oxford City Council") },
  { slug: "cambridge", name: "Cambridge", region: "East of England", nation: "England", authority: council("Cambridge City Council") },
  { slug: "reading", name: "Reading", region: "South East", nation: "England", authority: council("Reading Borough Council") },
  { slug: "milton-keynes", name: "Milton Keynes", region: "South East", nation: "England", authority: council("Milton Keynes City Council") },
  { slug: "watford", name: "Watford", region: "East of England", nation: "England", authority: council("Watford Borough Council") },
  { slug: "norwich", name: "Norwich", region: "East of England", nation: "England", authority: council("Norwich City Council") },
  { slug: "york", name: "York", region: "Yorkshire and the Humber", nation: "England", authority: council("City of York Council") },
  { slug: "plymouth", name: "Plymouth", region: "South West", nation: "England", authority: council("Plymouth City Council") },
  { slug: "cardiff", name: "Cardiff", region: "Wales", nation: "Wales", authority: council("Cardiff Council") },
  { slug: "edinburgh", name: "Edinburgh", region: "Scotland", nation: "Scotland", authority: council("The City of Edinburgh Council") },
  { slug: "glasgow", name: "Glasgow", region: "Scotland", nation: "Scotland", authority: council("Glasgow City Council") },
  { slug: "belfast", name: "Belfast", region: "Northern Ireland", nation: "Northern Ireland", authority: council("Belfast City Council") },
];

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

export function getFeaturedReports(): ReportSEO[] {
  return FEATURED_REPORT_SLUGS.map((slug) => getReportSEOBySlug(slug)).filter(
    (report): report is ReportSEO => report !== undefined
  );
}

export function getAreaBySlug(slug: string): Area | undefined {
  return AREAS.find((area) => area.slug === slug);
}

export function isFeaturedReport(slug: string): boolean {
  return (FEATURED_REPORT_SLUGS as readonly string[]).includes(slug);
}

export function areaReportPath(reportSlug: string, areaSlug: string): string {
  return `/planning-documents/${reportSlug}/${areaSlug}`;
}

export function getAllAreaReportParams(): Array<{ slug: string; area: string }> {
  return getFeaturedReports().flatMap((report) =>
    AREAS.map((area) => ({ slug: report.slug, area: area.slug }))
  );
}
