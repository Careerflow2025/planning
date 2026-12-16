import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import EnquiryForm from "@/components/EnquiryForm";
import JsonLd from "@/components/blog/JsonLd";
import { breadcrumbJsonLd } from "@/lib/blog/seo";
import { getReportSEOBySlug } from "@/data/report-seo";
import {
  AREA_STATS_DATE,
  NATION_POLICY,
  areaHubPath,
  areaReportPath,
  getAreaBySlug,
  getLondonNote,
  getReleasedAreasForReport,
  getReleasedPairs,
  getReleasedReportsForArea,
  isReleased,
} from "@/data/areas";

type PageParams = { slug: string; area: string };

// Pages are released in daily batches (see src/data/areas.ts). Pairs already
// live at build time are prerendered; later batches render on first request.
// A pair that is not released yet is a 404 until its day comes.
export const dynamicParams = true;
export const revalidate = 21600;

export function generateStaticParams(): PageParams[] {
  return getReleasedPairs().map(({ report, area }) => ({ slug: report.slug, area: area.slug }));
}

function resolve(params: PageParams) {
  if (!isReleased(params.slug, params.area)) return null;
  const report = getReportSEOBySlug(params.slug);
  const area = getAreaBySlug(params.area);
  if (!report || !area) return null;
  return { report, area };
}

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const found = resolve(await params);
  if (!found) return {};
  const { report, area } = found;
  return {
    title: `${report.h1} in ${area.name} | Local Planning Guide`,
    description: `${report.h1} for planning applications in ${area.name}: who decides applications, which policies apply, when the report is needed, typical cost and turnaround.`,
    alternates: { canonical: areaReportPath(report.slug, area.slug) },
  };
}

const formatNumber = (value: number) => value.toLocaleString("en-GB");

export default async function AreaReportPage({ params }: { params: Promise<PageParams> }) {
  const found = resolve(await params);
  if (!found) notFound();
  const { report, area } = found;

  const policy = NATION_POLICY[area.nation];
  const localNote = getLondonNote(area, report.slug);
  const otherReports = getReleasedReportsForArea(area.slug).filter((r) => r.slug !== report.slug);
  const otherAreas = getReleasedAreasForReport(report.slug).filter((a) => a.slug !== area.slug);

  const stats = area.stats;
  const statRows = stats
    ? [
        { label: "Listed buildings", value: stats.listedBuildings },
        { label: "Conservation areas", value: stats.conservationAreas },
        { label: "Scheduled monuments", value: stats.scheduledMonuments },
        { label: "Registered parks and gardens", value: stats.parksAndGardens },
      ].filter((row): row is { label: string; value: number } => row.value !== null)
    : [];

  return (
    <>
      <Header />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Planning Documents", href: "/planning-documents" },
          { name: report.h1, href: `/planning-documents/${report.slug}` },
          { name: area.name, href: areaReportPath(report.slug, area.slug) },
        ])}
      />

      <article className="py-10 md:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href="/planning-documents" className="hover:text-foreground transition-colors">Planning Documents</Link>
            <span>/</span>
            <Link href={`/planning-documents/${report.slug}`} className="hover:text-foreground transition-colors">{report.h1}</Link>
            <span>/</span>
            <span className="text-foreground font-medium">{area.name}</span>
          </nav>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
            {report.h1} in {area.name}
          </h1>

          <p className="text-lg text-muted leading-relaxed mb-6">
            This guide covers the {report.h1} for planning applications in {area.name} ({area.region}):
            who decides your application, which policies it is tested against, and when the report is needed.
          </p>

          <p className="mb-8">
            <a
              href="#request"
              className="inline-flex px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover transition-colors shadow-lg"
            >
              Request a {report.h1} in {area.name}
            </a>
          </p>

          {policy.note && (
            <div className="mb-8 p-5 rounded-2xl border border-amber-200 bg-amber-50">
              <p className="text-sm text-amber-900 leading-relaxed">{policy.note}</p>
            </div>
          )}

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">Who decides planning applications in {area.name}?</h2>
            <p className="text-gray-700 leading-relaxed">{area.authority}</p>
            <p className="text-gray-700 leading-relaxed mt-3">
              The council publishes a validation checklist that lists the documents each type of application
              must include. Check it before you apply, because an application without a required report is
              not validated.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">Which policies apply in {area.name}?</h2>
            <p className="text-gray-700 leading-relaxed">{policy.framework}</p>
            {localNote && <p className="text-gray-700 leading-relaxed mt-3">{localNote}</p>}
          </section>

          {statRows.length > 0 && (
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3">Protected heritage in {area.name}</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Sites that are listed, or that sit in or next to a protected area, usually need more
                supporting reports. The {area.name} planning authority area contains:
              </p>
              <dl className="grid grid-cols-2 gap-3">
                {statRows.map((row) => (
                  <div key={row.label} className="rounded-xl border border-gray-200 p-4">
                    <dt className="text-xs text-muted uppercase tracking-wider font-medium">{row.label}</dt>
                    <dd className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(row.value)}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-muted mt-3">
                Source: planning.data.gov.uk, the government planning data platform, counted on {AREA_STATS_DATE}.
                Contains public sector information licensed under the Open Government Licence v3.0.
                The council holds the definitive records.
              </p>
            </section>
          )}

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">What is a {report.h1}?</h2>
            <p className="text-gray-700 leading-relaxed">{report.whatIs}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">When is a {report.h1} required?</h2>
            <p className="text-gray-700 leading-relaxed">{report.whenRequired}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">How much does a {report.h1} cost?</h2>
            <p className="text-gray-700 leading-relaxed">{report.cost}</p>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-bold mb-3">How long does a {report.h1} take?</h2>
            <p className="text-gray-700 leading-relaxed">{report.howLong}</p>
            <p className="mt-4">
              <Link
                href={`/planning-documents/${report.slug}`}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Read the full {report.h1} guide, including who can prepare one and common questions
              </Link>
            </p>
          </section>

          <section id="request" className="mb-10 scroll-mt-24">
            <EnquiryForm assessment={report.h1} area={area.name} />
          </section>

          {otherReports.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-bold mb-4">Other planning assessments in {area.name}</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {otherReports.map((r) => (
                  <li key={r.slug}>
                    <Link href={areaReportPath(r.slug, area.slug)} className="text-sm text-gray-700 hover:text-primary hover:underline">
                      {r.h1} in {area.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {otherAreas.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-bold mb-4">{report.h1} in other areas</h2>
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2">
                {otherAreas.map((a) => (
                  <li key={a.slug}>
                    <Link href={areaReportPath(report.slug, a.slug)} className="text-sm text-gray-700 hover:text-primary hover:underline">
                      {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="pt-6 border-t border-gray-200 flex flex-wrap gap-x-6 gap-y-2">
            <Link href={areaHubPath(area.slug)} className="text-sm font-semibold text-primary hover:underline">
              All planning assessments in {area.name}
            </Link>
            <Link href="/planning-assessments-by-area" className="text-sm font-semibold text-primary hover:underline">
              All areas
            </Link>
          </div>
        </div>
      </article>

      <Footer />
    </>
  );
}
