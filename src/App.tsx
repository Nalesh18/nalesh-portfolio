import { useLayoutEffect } from "react";
import { Navbar } from "./components/navigation/Navbar";
import { Footer } from "./components/navigation/Footer";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Education } from "./sections/Education";
import { Certificate } from "./sections/Certificate";
import { Contact } from "./sections/Contact";

export default function App() {
  // React mounts fragment targets after the browser's initial navigation.
  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches("main, main > section")) return;
    target.scrollIntoView({ behavior: "instant" });
    target.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <a
        href="#main"
        tabIndex={0}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-md focus:bg-text focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-bg"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Projects />
        <Experience />
        <Skills />
        <About />
        <Education />
        <Certificate />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
