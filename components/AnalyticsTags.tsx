"use client";

import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "../lib/site-config";

type Tags = NonNullable<typeof siteConfig.analyticsTags>;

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
    const inline = (source: string) => {
      const script = document.createElement("script");
      script.text = source.replace(/</g, "\\u003c");
      document.head.appendChild(script);
      added.push(script);
    };

    if (tags.ga4?.trim()) {
      const id = tags.ga4.trim();
      load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
      inline(`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`);
    }
    if (tags.gtm?.trim()) {
      const id = tags.gtm.trim();
      inline(`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer',${JSON.stringify(id)});`);
    }
    if (tags.clarity?.trim()) {
      load(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity.trim())}`);
    }
    if (tags.cloudflare?.trim()) {
      load("https://static.cloudflareinsights.com/beacon.min.js", (script) => {
        script.dataset.cfBeacon = JSON.stringify({ token: tags.cloudflare!.trim() });
      });
    }
    const src = tags.plausible?.src?.trim();
    const domain = tags.plausible?.domain?.trim();
    if (src?.startsWith("https://") && domain) {
      load(src, (script) => {
        script.defer = true;
        script.dataset.domain = domain;
      });
    }

    return () => added.forEach((script) => script.remove());
  }, [preview, tags]);

  return null;
}
