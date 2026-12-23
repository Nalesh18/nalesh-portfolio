import { ArrowDownRight, ArrowUpRight, Download, MapPin } from "lucide-react";
import { ButtonLink } from "../components/ui/Button";
import { GithubIcon, LinkedinIcon } from "../components/ui/BrandIcons";
import { Portrait } from "../components/ui/Portrait";
import { personal } from "../data/personal";

export function Hero() {
  const { name, role, heroIntro, location, contact, resumeUrl } = personal;

  return (
    <section id="hero" tabIndex={-1} aria-labelledby="hero-heading" className="hero outline-none">
      <div className="container-page hero-layout">
        <div className="hero-copy">
          <h1 id="hero-heading">{name}</h1>
          <p className="hero-role">{role}</p>
          <p className="hero-intro">{heroIntro}</p>
          <div className="hero-actions">
            <ButtonLink href="#projects">
              View Projects <ArrowDownRight size={17} aria-hidden />
            </ButtonLink>
            <ButtonLink href={resumeUrl} variant="secondary" target="_blank" rel="noreferrer noopener">
              <Download size={16} aria-hidden /> Resume
            </ButtonLink>
            <ButtonLink href="#contact" variant="ghost">
              Contact Me <ArrowUpRight size={16} aria-hidden />
            </ButtonLink>
          </div>
          <div className="hero-meta">
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} aria-hidden /> {location}
            </span>
            <div className="hero-socials">
              <a href={contact.github.url} tabIndex={0} target="_blank" rel="noreferrer noopener" aria-label="GitHub">
                <GithubIcon className="size-[18px]" />
              </a>
              <a href={contact.linkedin.url} tabIndex={0} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">
                <LinkedinIcon className="size-[18px]" />
              </a>
            </div>
          </div>
        </div>
        <div className="hero-portrait">
          <div className="portrait-inset">
            <Portrait size={460} eager className="portrait-image" />
          </div>
        </div>
      </div>
    </section>
  );
}
