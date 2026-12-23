import { GraduationCap } from "lucide-react";
import { education } from "../data/education";
import { Section } from "../components/ui/Section";

export function Education() {
  return (
    <Section id="education">
      <ol className="record-list">
        {education.map(({ id, institution, qualification, location, duration }) => (
          <li key={id} className="academic-entry">
            <span className="project-icon"><GraduationCap size={20} aria-hidden /></span>
            <div className="record-content">
              <h3>{institution}</h3>
              <p>{qualification}</p>
            </div>
            <div className="record-meta">
              <span>{duration}</span>
              <span>{location}</span>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
