import type { PropertyPresentation } from '@shared/property-presentation';

export function PropertyCustomContent({ presentation }: { presentation?: PropertyPresentation }) {
  if (!presentation) return null;
  return <>
    {presentation.facts.length > 0 && <section className="property-custom-facts" aria-label="Additional property information"><dl>{presentation.facts.map((fact, index) => <div key={index}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl></section>}
    {presentation.sections.map((section, index) => <section className="property-custom-section" key={index}><h2 className="editorial">{section.title}</h2><p>{section.body}</p></section>)}
  </>;
}
