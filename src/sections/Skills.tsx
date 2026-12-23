import { useState } from "react";
import { skillCategories } from "../data/skills";
import { Section } from "../components/ui/Section";
import { Tag } from "../components/ui/Tag";

export function Skills() {
  const [filter, setFilter] = useState("all");
  const visible = skillCategories.filter(({ id }) => filter === "all" || filter === id);

  return (
    <Section id="skills" title="Technical skills">
      <fieldset className="skill-filters">
        <legend className="sr-only">Filter skills by category</legend>
        {[{ id: "all", label: "All" }, ...skillCategories].map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </fieldset>
      <div className="skill-groups" aria-live="polite">
        {visible.map(({ id, label, items }) => (
          <div className="skill-group" key={id}>
            <h3>{label}</h3>
            <ul className="technology-list">
              {items.map((item) => <li key={item}><Tag>{item}</Tag></li>)}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
