import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import { AREAS, areaReportPath, getFeaturedReports } from "@/data/areas";

const PAGE_PATH = "/planning-assessments-by-area";

export const metadata: Metadata = {
  title: "Planning Assessments by Area | UK Towns and Cities",
  description:
    "Find planning assessment guides for your area: fire statements, flood risk assessments, heritage statements, transport assessments and more for London, Birmingham, Manchester and other UK cities.",
  alternates: { canonical: PAGE_PATH },
};

export default function PlanningAssessmentsByAreaPage() {
  const reports = getFeaturedReports();
  const total = reports.length * AREAS.length;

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
            {total} local guides covering {reports.length} planning assessments across {AREAS.length} UK
            towns and cities. Pick an assessment, then your area, to see who decides applications there
            and which policies apply.
          </p>

          <div className="flex flex-wrap gap-2 mt-6">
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
        </div>
      </section>

      <main className="py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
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
                {AREAS.map((area) => (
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
