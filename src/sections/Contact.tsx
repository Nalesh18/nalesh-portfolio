import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "../components/ui/BrandIcons";
import { personal } from "../data/personal";
import { Section } from "../components/ui/Section";
import { ContactForm } from "../components/ui/ContactForm";

const { contact } = personal;

const channels = [
  { icon: Mail, label: "Email", value: contact.email, href: "mailto:" + contact.email },
  { icon: Phone, label: "Phone", value: contact.phone, href: "tel:" + contact.phone.replace(/\s/g, "") },
  { icon: LinkedinIcon, label: "LinkedIn", value: contact.linkedin.label, href: contact.linkedin.url, external: true },
  { icon: GithubIcon, label: "GitHub", value: contact.github.label, href: contact.github.url, external: true },
];

export function Contact() {
  return (
    <Section id="contact" title="Get in touch" className="contact-section">
      <div className="contact-layout">
        <ul className="contact-channels">
          {channels.map(({ icon: Icon, label, value, href, external }) => (
            <li key={label}>
              <a href={href} tabIndex={0} {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}>
                <span className="project-icon"><Icon className="size-[18px]" aria-hidden /></span>
                <span>
                  <span className="contact-label">{label}</span>
                  <span className="contact-value">{value}</span>
                </span>
                <ArrowUpRight className="contact-arrow" size={17} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <div className="contact-form">
          <h3>Write a message</h3>
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
