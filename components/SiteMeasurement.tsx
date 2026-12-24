"use client";

import { useEffect } from "react";
import { reportGameLinkOpen } from "../lib/site-events";

/** Reports a game_link_open only when a visitor actually opens the game. */
export function SiteMeasurement() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      try {
        const url = new URL(anchor.href, window.location.href);
        const hostname = url.hostname.toLowerCase();
        if (hostname === "roblox.com" || hostname.endsWith(".roblox.com")) {
          reportGameLinkOpen(url.href);
        }
      } catch {
        // An invalid link has no game destination to measure.
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
