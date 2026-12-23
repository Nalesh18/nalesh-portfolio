import { useCallback, useState } from "react";
import { projects, type Project } from "../data/projects";
import { Section } from "../components/ui/Section";
import { ProjectCard } from "../components/projects/ProjectCard";
import { ProjectModal } from "../components/projects/ProjectModal";

export function Projects() {
  const [active, setActive] = useState<Project | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <>
      <Section
        id="projects"
        title="Selected projects"
        summary="Work across real-time collaboration, networking and computer vision."
      >
        <ul className="project-gallery">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} onOpen={setActive} />
          ))}
        </ul>
      </Section>
      <ProjectModal project={active} onClose={close} />
    </>
  );
}
