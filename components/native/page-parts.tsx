import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { renderCopy } from "@/lib/copy";
export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

type Item = { title?: string; body?: string };
type Section = {
  id: string;
  title?: string;
  body?: string;
  items?: Item[];
  steps?: Item[];
  image?: { src: string; alt: string; caption?: string };
  table?: { caption?: string; lastCheckedAt?: string };
};

export function sectionsOf(content: PageContent): Section[] {
  return (content.sections ?? []) as Section[];
}

export function Skip({ href, label }: { href: string; label: string }) {
  return (
    <a className="skip" href={href}>
      {label}
    </a>
  );
}

export function Pieces({ section }: { section: Section }) {
  if (section.steps?.length) {
    return (
      <ol className="steps">
        {section.steps.map((step, index) => (
          <li key={step.title ?? index}>
            <span className="step-n">{index + 1}</span>
            <div>
              {step.title ? <h3>{step.title}</h3> : null}
              {step.body ? <p>{renderCopy(step.body)}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    );
  }
  if (!section.items?.length) return null;
  return (
    <ul className="facts">
      {section.items.map((item, index) => (
        <li key={item.title ?? index}>
          {item.title ? <h3>{item.title}</h3> : null}
          {item.body ? <p>{renderCopy(item.body)}</p> : null}
        </li>
      ))}
    </ul>
  );
}

export function Shot({ section }: { section: Section }) {
  if (!section.image) return null;
  return (
    <figure className="shot">
      <img src={section.image.src} alt={section.image.alt} />
      {section.image.caption ? <figcaption>{section.image.caption}</figcaption> : null}
    </figure>
  );
}

export function Cta({ content }: { content: PageContent }) {
  const cta = content.ctas?.[0];
  if (!cta) return null;
  return (
    <p className="cta-row">
      <a className="btn" href={cta.href}>
        {cta.label}
      </a>
    </p>
  );
}

