import { renderCopy } from "@/lib/copy";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { CodeBoard } from "./CodeBoard";
import { uiStringsFor } from "@/lib/ui-strings";

import { sectionsOf, Skip, Pieces, Shot, type NativeRouteProps } from "./page-parts";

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
          const guide = section.id === "verification" || section.id === "reward-choice";
          return (
            <section key={section.id} id={section.id} className="band">
              <div className={guide ? "wrap" : "wrap prose"}>
                {section.title ? <h2>{section.title}</h2> : null}
                {section.body ? <p>{renderCopy(section.body)}</p> : null}
                {guide ? (
                  <div className="ss-scroll">
                    <table className="codes" aria-label={section.title}>
                      <tbody>
                        {section.items?.map(item => (
                          <tr key={item.title}>
                            <th scope="row">{item.title}</th>
                            <td>{renderCopy(item.body ?? "")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <Pieces section={section} />}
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
