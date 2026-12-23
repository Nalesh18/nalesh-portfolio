import { Award, ExternalLink } from "lucide-react";
import { certificates } from "../data/certificates";
import { Section } from "../components/ui/Section";

export function Certificate() {
  return (
    <Section id="certificate" title="Certificates">
      <ul className="record-list">
        {certificates.map(({ id, title, issuer, description, url }) => (
          <li key={id} className="academic-entry">
            <span className="project-icon"><Award size={21} aria-hidden /></span>
            <div className="record-content">
              <h3>{title}</h3>
              <p>{description}</p>
              {url && (
                <a href={url} target="_blank" rel="noreferrer noopener" className="text-link">
                  View credential <ExternalLink size={15} aria-hidden />
                </a>
              )}
            </div>
            <div className="record-meta"><span>{issuer}</span></div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
