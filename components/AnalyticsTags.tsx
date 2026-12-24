"use client";

import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "../lib/site-config";

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: Clarity;
};

/** Owner-connected tags, loaded only in the production deployment. */
export function AnalyticsTags() {
  const tags = siteConfig.analyticsTags;
  const preview = isPreviewDeployment();

  useEffect(() => {
    if (preview || !tags) return;

    const added: HTMLScriptElement[] = [];
    const load = (src: string, configure?: (script: HTMLScriptElement) => void) => {
      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      configure?.(script);
      document.head.appendChild(script);
      added.push(script);
    };
    const target = window as AnalyticsWindow;

    if (tags.ga4?.trim()) {
      const id = tags.ga4.trim();
      target.dataLayer ||= [];
      target.gtag = function () {
        target.dataLayer?.push(arguments);
      };
      target.gtag("js", new Date());
      target.gtag("config", id);
      load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
    }
    if (tags.gtm?.trim()) {
      const id = tags.gtm.trim();
      target.dataLayer ||= [];
      target.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      load(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`);
    }
    if (tags.clarity?.trim()) {
      const clarity = function () {
        clarity.q?.push(arguments);
      } as Clarity;
      clarity.q = [];
      target.clarity = clarity;
      load(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity.trim())}`);
    }
    if (tags.cloudflare?.trim()) {
      load("https://static.cloudflareinsights.com/beacon.min.js", (script) => {
        script.dataset.cfBeacon = JSON.stringify({ token: tags.cloudflare!.trim() });
      });
    }
    const src = tags.plausible?.src?.trim();
    const domain = tags.plausible?.domain?.trim();
    if (src === "https://plausible.io/js/script.js" && domain) {
      load("https://plausible.io/js/script.js", (script) => {
        script.defer = true;
        script.dataset.domain = domain;
      });
    }

    return () => added.forEach((script) => script.remove());
  }, [preview, tags]);

  return null;
}
