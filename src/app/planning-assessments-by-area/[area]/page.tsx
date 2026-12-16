import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import EnquiryForm from "@/components/EnquiryForm";
import {
  NATION_POLICY,
  areaHubPath,
  areaReportPath,
  getAreaBySlug,
  getReleasedAreas,
  getReleasedReportsForArea,
} from "@/data/areas";

type PageParams = { area: string };

// An area gets its hub page on the day its first guide is released.
export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams(): PageParams[] {
  return getReleasedAreas().map((area) => ({ area: area.slug }));
}

function resolve(params: PageParams) {
  const area = getAreaBySlug(params.area);
  if (!area) return null;
  const reports = getReleasedReportsForArea(area.slug);
  if (reports.length === 0) return null;
  return { area, reports };
}

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const found = resolve(await params);
  if (!found) return {};
  const { area } = found;
  return {
    title: `Planning Assessments in ${area.name} | Local Planning Guides`,
    description: `Planning assessments and reports for planning applications in ${area.name}: who decides applications, which policies apply, and a guide to each report.`,
    alternates: { canonical: areaHubPath(area.slug) },
  };
}

export default async function AreaHubPage({ params }: { params: Promise<PageParams> }) {
  const found = resolve(await params);
  if (!found) notFound();
  const { area, reports } = found;
  const policy = NATION_POLICY[area.nation];

  return (
    <>
      <Header />

      <article className="py-10 md:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href="/planning-assessments-by-area" className="hover:text-foreground transition-colors">By Area</Link>
            <span>/</span>
            <span className="text-foreground font-medium">{area.name}</span>
          </nav>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
            Planning Assessments in {area.name}
          </h1>
          <p className="text-lg text-muted leading-relaxed mb-8">
            {reports.length} guides to the reports that planning applications in {area.name} ({area.region}) can need.
          </p>

          {policy.note && (
            <div className="mb-8 p-5 rounded-2xl border border-amber-200 bg-amber-50">
              <p className="text-sm text-amber-900 leading-relaxed">{policy.note}</p>
            </div>
          )}

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">Who decides planning applications in {area.name}?</h2>
            <p className="text-gray-700 leading-relaxed">{area.authority}</p>
            <p className="text-gray-700 leading-relaxed mt-3">{policy.framework}</p>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-bold mb-4">Assessments in {area.name}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              {reports.map((report) => (
                <li key={report.slug}>
                  <Link href={areaReportPath(report.slug, area.slug)} className="text-sm text-gray-700 hover:text-primary hover:underline">
                    {report.h1} in {area.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section id="request" className="mb-10 scroll-mt-24">
            <EnquiryForm assessment="planning assessment" area={area.name} />
          </section>

          <div className="pt-6 border-t border-gray-200">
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
