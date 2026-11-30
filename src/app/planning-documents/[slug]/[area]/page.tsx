import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import { getReportSEOBySlug } from "@/data/report-seo";
import {
  AREAS,
  NATION_POLICY,
  areaReportPath,
  getAllAreaReportParams,
  getAreaBySlug,
  getFeaturedReports,
  isFeaturedReport,
} from "@/data/areas";

type PageParams = { slug: string; area: string };

// Only the featured report x area pairs exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams(): PageParams[] {
  return getAllAreaReportParams();
}

function resolve(params: PageParams) {
  if (!isFeaturedReport(params.slug)) return null;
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

export default async function AreaReportPage({ params }: { params: Promise<PageParams> }) {
  const found = resolve(await params);
  if (!found) notFound();
  const { report, area } = found;

  const policy = NATION_POLICY[area.nation];
  const localNote = area.reportNotes?.[report.slug];
  const otherReports = getFeaturedReports().filter((r) => r.slug !== report.slug);
  const otherAreas = AREAS.filter((a) => a.slug !== area.slug);

  return (
    <>
      <Header />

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

          <p className="text-lg text-muted leading-relaxed mb-8">
            This guide covers the {report.h1} for planning applications in {area.name} ({area.region}):
            who decides your application, which policies it is tested against, and when the report is needed.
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

          <div className="bg-primary rounded-2xl p-6 mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">
                Need a {report.h1} for a site in {area.name}?
              </h3>
              <p className="text-primary-light text-sm mt-0.5">
                Enter the postcode and we check the site constraints for you.
              </p>
            </div>
            <Link
              href="/"
              className="flex-shrink-0 px-6 py-3 bg-white text-primary font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-lg"
            >
              Get Started
            </Link>
          </div>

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

          <div className="pt-6 border-t border-gray-200">
            <Link
              href="/planning-assessments-by-area"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              All planning assessments by area
            </Link>
          </div>
        </div>
      </article>

      <Footer />
    </>
  );
}
