"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { AccountArea } from "@/components/AccountArea";
import { uiStringsFor } from "@/lib/ui-strings";

const ui = uiStringsFor("en");

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const path = (currentPath || pathname || "/").replace(/\/$/, "");

  return (
    <header className="site-header">
      <div className="header-row">
        <a className="brand" href="/">
          {config.brandLogo ? (
            <img className="brand-logo" src={config.brandLogo} alt="" width={32} height={32} />
          ) : null}
          <span>{config.brandName}</span>
        </a>
        <nav className="desk-nav" aria-label={ui.navLabel}>
          {(config.nav ?? []).map((item) => {
            const current = path === item.href.replace(/\/$/, "");
            return (
              <a key={item.href} href={item.href} aria-current={current ? "page" : undefined}>
                {item.label}
              </a>
            );
          })}
        </nav>
        <div className="header-end">
          <AccountArea />
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? ui.closeMenu : ui.menu}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="site-menu" className="menu-panel open" aria-label={ui.navLabel}>
          {(config.nav ?? []).map((item) => (
            <a key={item.href} href={item.href} aria-current={path === item.href.replace(/\/$/, "") ? "page" : undefined} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <AccountArea layout="list" />
        </nav>
      ) : null}
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-groups">
          {(config.footerGroups ?? []).map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        {config.footerNote ? <p className="footer-note">{config.footerNote}</p> : null}
      </div>
    </footer>
  );
}
