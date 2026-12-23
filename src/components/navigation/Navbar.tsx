import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Menu, Moon, Sun, X } from "lucide-react";
import { navItems } from "../../data/navigation";
import { personal } from "../../data/personal";
import { useStoryScroll } from "../../hooks/useStoryScroll";
import { ButtonLink } from "../ui/Button";

const desktop = matchMedia("(min-width: 64rem)");
const themeKey = "portfolio-theme";

function subscribe(refresh: () => void) {
  desktop.addEventListener("change", refresh);
  return () => desktop.removeEventListener("change", refresh);
}

function readTheme() {
  try {
    return localStorage.getItem(themeKey) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function Navbar() {
  const active = useStoryScroll();
  const wide = useSyncExternalStore(subscribe, () => desktop.matches);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(readTheme);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#08090b" : "#f4f7fc");
  }, [theme]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // The theme still works for this visit when storage is unavailable.
    }
  }

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const actions = (
    <div className="nav-actions" key="actions">
      <ButtonLink
        href={personal.resumeUrl}
        variant="secondary"
        size="sm"
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Resume"
      >
        <span className="nav-resume-label">Resume</span> <Download size={14} aria-hidden />
      </ButtonLink>
      <button
        type="button"
        className="nav-icon"
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        onClick={toggleTheme}
      >
        {theme === "dark" ? <Sun size={19} aria-hidden /> : <Moon size={18} aria-hidden />}
      </button>
      <button
        type="button"
        ref={toggle}
        className="nav-icon lg:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="nav-list"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={21} aria-hidden /> : <Menu size={21} aria-hidden />}
      </button>
    </div>
  );
  const links = (
    <ul key="links" inert={!wide && !open} id="nav-list" className={open ? "navigation is-open" : "navigation"}>
      {navItems.map(({ id, label }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            tabIndex={0}
            aria-current={active === id ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header ref={header} className="site-header fixed inset-x-0 top-0 z-50">
      <nav aria-label="Primary" className="container-page nav-layout">
        <a href="#hero" tabIndex={0} onClick={() => setOpen(false)} className="site-brand">
          <span><img width="20" height="20" src="/mark.svg" alt="" /></span>
          {personal.name.split(" ")[0]}
          <span className="sr-only"> home</span>
        </a>
        {wide ? [links, actions] : [actions, links]}
      </nav>
    </header>
  );
}
