import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { navItems } from "../../data/navigation";

type SectionProps = {
  id: string;
  title?: string;
  summary?: string;
  children: ReactNode;
  className?: string;
};

export function Section({ id, title, summary, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={id + "-heading"}
      tabIndex={-1}
      className={cn("page-section outline-none", className)}
    >
      <div className="container-page">
        <header className="section-heading">
          <h2 id={id + "-heading"}>{title ?? navItems.find((item) => item.id === id)?.label}</h2>
          {summary && <p>{summary}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
