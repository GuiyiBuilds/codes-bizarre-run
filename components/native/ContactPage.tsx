import { renderCopy } from "@/lib/copy";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContactForm } from "./ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";

import { sectionsOf, Skip, Pieces, Shot, Cta, type NativeRouteProps } from "./page-parts";

export function ContactPage({ content, config, route }: NativeRouteProps) {
  const ui = uiStringsFor("en");
  const sections = sectionsOf(content);
  return (
    <>
      <Skip href="#contact-form" label="Skip to the form" />
      <SiteHeader config={config} currentPath={route.path} />
      <main>
        <div className="wrap contact-grid">
          <header className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
          </header>
          <ContactForm ui={ui} />
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="band prose">
              {section.title ? <h2>{section.title}</h2> : null}
              {section.body ? <p>{renderCopy(section.body)}</p> : null}
              <Pieces section={section} />
            </section>
          ))}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
