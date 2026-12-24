import { renderCopy } from "@/lib/copy";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { CodeBoard } from "./CodeBoard";
import { uiStringsFor } from "@/lib/ui-strings";

import { sectionsOf, Skip, Pieces, Shot, Cta, type NativeRouteProps } from "./page-parts";

export function HomePage({ content, config, route }: NativeRouteProps) {
  const ui = uiStringsFor("en");
  const sections = sectionsOf(content);
  return (
    <>
      <Skip href="#code-board" label={ui.skip} />
      <SiteHeader config={config} currentPath={route.path} />
      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <h1>{content.h1}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
          </div>
          <CodeBoard ui={ui} caption={sections.find((s) => s.table?.caption)?.table?.caption} />
        </section>
        {sections.map((section) => {
          if (section.id === "code-board" || section.id === "redeem-codes-directory") return null;
          return (
            <section key={section.id} id={section.id} className="band">
              <div className="wrap prose">
                {section.title ? <h2>{section.title}</h2> : null}
                {section.body ? <p>{renderCopy(section.body)}</p> : null}
                <Pieces section={section} />
                <Shot section={section} />
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
