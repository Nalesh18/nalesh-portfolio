import { BriefcaseBusiness, MapPin } from "lucide-react";
import { experience } from "../data/experience";
import { Section } from "../components/ui/Section";

export function Experience() {
  return (
    <Section id="experience" title="Professional experience">
      <ol className="record-list">
        {experience.map(({ id, role, company, duration, location, responsibilities }) => (
          <li key={id} className="experience-entry">
            <div className="experience-heading">
              <span className="project-icon"><BriefcaseBusiness size={19} aria-hidden /></span>
              <div>
                <h3>{role}</h3>
                <p>{company}</p>
              </div>
            </div>
            <div className="record-meta">
              <span>{duration}</span>
              <span><MapPin size={14} aria-hidden /> {location}</span>
            </div>
            <ul className="responsibilities">
              {responsibilities.map((task) => <li key={task}>{task}</li>)}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}
