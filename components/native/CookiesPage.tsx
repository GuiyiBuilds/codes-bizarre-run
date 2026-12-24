import { renderCopy } from "@/lib/copy";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";

import { sectionsOf, Skip, Pieces, Shot, Cta, type NativeRouteProps } from "./page-parts";

export function CookiesPage({ content, config, route }: NativeRouteProps) {
  const sections = sectionsOf(content);
  return (
    <>
      <Skip href="#main" label="Skip to content" />
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <header className="page-head wrap">
          <h1>{content.h1}</h1>
          {content.heroText ? <p className="lede">{renderCopy(content.heroText)}</p> : null}
        </header>
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="band">
            <div className="wrap prose">
              {section.title ? <h2>{section.title}</h2> : null}
              {section.body ? <p>{renderCopy(section.body)}</p> : null}
              <Pieces section={section} />
            </div>
          </section>
        ))}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
