"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

// Google Analytics 4, loaded only after the visitor accepts analytics cookies
// (UK PECR requires consent before non-essential cookies are set).
export const GA_MEASUREMENT_ID = "G-PF0T952X20";
const STORAGE_KEY = "pl-analytics-consent";

type Consent = "granted" | "denied" | "unknown";

function readConsent(): Consent {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "granted" || stored === "denied" ? stored : "unknown";
  } catch {
    return "unknown";
  }
}

export default function Analytics() {
  // null until mounted, so the server render and first client render match.
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage after mount
    setConsent(readConsent());
  }, []);

  function choose(value: "granted" | "denied") {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage blocked: the choice still applies for this page view.
    }
    setConsent(value);
  }

  return (
    <>
      {consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
          </Script>
        </>
      )}

      {consent === "unknown" && (
        <div
          role="dialog"
          aria-label="Analytics cookies"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-700">
              We use Google Analytics cookies to see which pages are useful. They are only set if you accept.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => choose("denied")}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => choose("granted")}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
