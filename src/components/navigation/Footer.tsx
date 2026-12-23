import { ArrowUp, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "../ui/BrandIcons";
import { personal } from "../../data/personal";

const links = [
  { href: personal.contact.github.url, icon: GithubIcon, label: "GitHub", external: true },
  { href: personal.contact.linkedin.url, icon: LinkedinIcon, label: "LinkedIn", external: true },
  { href: "mailto:" + personal.contact.email, icon: Mail, label: "Email" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-page footer-layout">
        <div>
          <p className="font-semibold text-text">{personal.name}</p>
          <p className="mt-1 text-sm text-text-dim">{personal.role} · {personal.location}</p>
        </div>
        <div className="footer-actions">
          {links.map(({ href, icon: Icon, label, external }) => (
            <a
              key={label}
              href={href}
              tabIndex={0}
              aria-label={label}
              {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
            >
              <Icon className="size-4" aria-hidden />
            </a>
          ))}
          <a href="#hero" tabIndex={0} className="back-to-top">
            Back to top <ArrowUp size={15} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
