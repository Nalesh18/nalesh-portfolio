import { useLayoutEffect, useRef } from "react";
import { Globe, X } from "lucide-react";
import type { Project } from "../../data/projects";
import { ButtonLink } from "../ui/Button";
import { Tag } from "../ui/Tag";
import { GithubIcon } from "../ui/BrandIcons";
import { FlowDiagram } from "../architecture/FlowDiagram";
import { ProjectArt } from "./ProjectArt";

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-6">
      <h3 className="mono mb-3 text-accent">{heading}</h3>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.slice(0, 32)} className="flex gap-3 text-[14.5px] leading-relaxed text-text-muted">
          <span
            aria-hidden="true"
            className="mt-[0.62em] size-1 flex-none rounded-full bg-line-strong"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!dialog || !project) return;
    dialog.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [project]);

  if (!project) return null;
  return (
    <dialog
      ref={panel}
      aria-labelledby="project-modal-title"
      onClose={onClose}
      closedby="any"
      className="project-modal m-auto w-[94%] max-w-3xl rounded-lg border border-line-strong bg-bg-raised text-text"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-8">
          <div className="min-w-0">
            <h2 id="project-modal-title" className="text-xl leading-snug sm:text-2xl">
              {project.name}
            </h2>
            <p className="mono mt-1.5 text-text-dim">{project.domain}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="grid size-11 flex-none place-items-center rounded-md border border-line text-text-muted transition-colors hover:border-line-strong hover:text-text"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </header>

        {/* The overflow region must be reachable for keyboard scrolling. */}
        <div
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          role="region"
          aria-label="Project breakdown"
          className="min-h-0 flex-1 focus-visible:-outline-offset-4 space-y-6 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8"
        >
          <div className="case-intro">
            <p className="text-[15px] leading-relaxed text-text">{project.detail.overview}</p>
            <figure className="case-art">
              <ProjectArt id={project.id} />
              <figcaption>Concept illustration</figcaption>
            </figure>
          </div>

          {project.metrics.length > 0 && (
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
              {project.metrics.map((metric) => (
                <div key={metric.label} className="bg-bg-elevated px-4 py-4">
                  <dt className="text-[11px] leading-tight text-text-dim">{metric.label}</dt>
                  <dd className="mt-1 font-mono text-xl text-accent-soft">{metric.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <Block heading="Problem">
            <p className="text-[14.5px] leading-relaxed text-text-muted">{project.detail.problem}</p>
          </Block>

          <Block heading="Implementation">
            <Bullets items={project.detail.implementation} />
          </Block>

          {project.architecture && (
            <Block heading="Architecture">
              <p className="mb-4 text-[13px] text-text-dim">
                A conceptual view of how data moves through the system.
              </p>
              <FlowDiagram nodes={project.architecture} label={`${project.name} data flow`} />
            </Block>
          )}

          <Block heading="Technical concepts">
            <ul className="flex flex-wrap gap-2">
              {project.concepts.map((concept) => (
                <li key={concept}>
                  <Tag>{concept}</Tag>
                </li>
              ))}
            </ul>
          </Block>

          <Block heading="Key results">
            <Bullets items={project.detail.keyResults} />
          </Block>
        </div>

        {(project.github || project.live) && (
          <footer className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4 sm:px-8">
            {project.github && (
              <ButtonLink
                href={project.github}
                target="_blank"
                rel="noreferrer noopener"
                size="sm"
                variant="secondary"
              >
                <GithubIcon className="size-3.5" />
                Source
              </ButtonLink>
            )}

            {project.live && (
              <ButtonLink
                href={project.live}
                target="_blank"
                rel="noreferrer noopener"
                size="sm"
                variant="secondary"
              >
                <Globe className="size-3.5" aria-hidden="true" />
                Live
              </ButtonLink>
            )}
          </footer>
        )}
      </div>
    </dialog>
  );
}
