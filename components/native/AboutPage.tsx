import { renderCopy } from "@/lib/copy";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";

import { sectionsOf, Skip, Pieces, Shot, Cta, type NativeRouteProps } from "./page-parts";

export function AboutPage({ content, config, route }: NativeRouteProps) {
  const sections = sectionsOf(content);
  return (
    <>
      <Skip href="#main" label="Skip to content" />
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <header className="page-head wrap">
          <h1>{content.h1}</h1>
          <p className="lede">{renderCopy(content.heroText)}</p>
          <Cta content={content} />
        </header>
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="band">
            <div className="wrap split">
              <div className="prose">
                {section.title ? <h2>{section.title}</h2> : null}
                {section.body ? <p>{renderCopy(section.body)}</p> : null}
              </div>
              <Pieces section={section} />
            </div>
          </section>
        ))}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
