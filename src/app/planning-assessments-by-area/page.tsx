import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import {
  areaHubPath,
  areaReportPath,
  getFeaturedReports,
  getLatestBatch,
  getLaunchAreas,
  getReleasedAreas,
  releasedCount,
} from "@/data/areas";

const PAGE_PATH = "/planning-assessments-by-area";

// New pages are released every day, so the lists here are rebuilt hourly.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Planning Assessments by Area | UK Towns and Cities",
  description:
    "Find planning assessment guides for your area: fire statements, flood risk assessments, heritage statements, transport assessments and more for London boroughs and towns and cities across the UK.",
  alternates: { canonical: PAGE_PATH },
};

export default function PlanningAssessmentsByAreaPage() {
  const reports = getFeaturedReports();
  const launchAreas = getLaunchAreas();
  const areas = getReleasedAreas();
  const latest = getLatestBatch();
  const total = releasedCount();

  return (
    <>
      <Header />

      <section className="bg-gradient-to-br from-slate-50 via-white to-primary-light/20 py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-sm text-muted mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link href="/planning-documents" className="hover:text-foreground transition-colors">Planning Documents</Link>
            <span>/</span>
            <span className="text-foreground font-medium">By Area</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Planning Assessments by Area
          </h1>
          <p className="text-muted text-lg mt-2 max-w-3xl">
            {total.toLocaleString("en-GB")} local guides across {areas.length} UK areas. Pick your area to see
            every assessment we cover there, who decides applications and which policies apply.
          </p>
        </div>
      </section>

      <main className="py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <section id="areas" className="scroll-mt-24">
            <h2 className="text-xl md:text-2xl font-bold mb-4">Browse by area</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-2">
              {areas.map((area) => (
                <li key={area.slug}>
                  <Link href={areaHubPath(area.slug)} className="text-sm text-gray-700 hover:text-primary hover:underline">
                    Planning assessments in {area.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {latest.length > 0 && (
            <section id="new" className="scroll-mt-24">
              <h2 className="text-xl md:text-2xl font-bold mb-4">Newly added guides</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                {latest.map(({ report, area }) => (
                  <li key={`${report.slug}/${area.slug}`}>
                    <Link href={areaReportPath(report.slug, area.slug)} className="text-sm text-gray-700 hover:text-primary hover:underline">
                      {report.h1} in {area.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-wrap gap-2">
            {reports.map((report) => (
              <a
                key={report.slug}
                href={`#${report.slug}`}
                className="px-3 py-1.5 text-sm font-medium rounded-full border border-gray-200 bg-white text-gray-700 hover:border-primary hover:text-primary transition-colors"
              >
                {report.h1}
              </a>
            ))}
          </div>

          {reports.map((report) => (
            <section key={report.slug} id={report.slug} className="scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4">
                <h2 className="text-xl md:text-2xl font-bold">{report.h1} by area</h2>
                <Link
                  href={`/planning-documents/${report.slug}`}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Full {report.h1} guide
                </Link>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                {launchAreas.map((area) => (
                  <li key={area.slug}>
                    <Link
                      href={areaReportPath(report.slug, area.slug)}
                      className="text-sm text-gray-700 hover:text-primary hover:underline"
                    >
                      {report.h1} in {area.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}
