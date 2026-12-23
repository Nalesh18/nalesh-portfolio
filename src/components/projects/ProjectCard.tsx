import { ArrowUpRight, FileUp, Network, PencilRuler, ScanLine } from "lucide-react";
import type { Project } from "../../data/projects";
import { Tag } from "../ui/Tag";

const projectIcons = {
  "real-time-collaborative-canvas": PencilRuler,
  "file-transferring-system": FileUp,
  "object-detection": ScanLine,
  "network-management-system": Network,
};

type Props = { project: Project; onOpen: (project: Project) => void };

export function ProjectCard({ project, onOpen }: Props) {
  const Icon = projectIcons[project.id as keyof typeof projectIcons];
  return (
    <li>
      <article className="project" aria-labelledby={project.id}>
        <div className="project-heading">
          {Icon && <span className="project-icon"><Icon size={19} aria-hidden /></span>}
          <div>
            <h3 id={project.id}>{project.name}</h3>
            <p className="project-domain">{project.domain}</p>
          </div>
        </div>
        <p className="project-description">{project.description}</p>
        <ul className="technology-list">
          {project.concepts.slice(0, 3).map((concept) => (
            <li key={concept}><Tag>{concept}</Tag></li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => onOpen(project)}
          aria-haspopup="dialog"
          className="project-link"
        >
          View case study <span className="sr-only">for {project.name}</span>
          <ArrowUpRight aria-hidden size={16} />
        </button>
      </article>
    </li>
  );
}
