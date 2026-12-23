import { useLayoutEffect, useState } from "react";

export function useStoryScroll() {
  const [active, setActive] = useState("hero");

  useLayoutEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    const header = document.querySelector<HTMLElement>(".site-header");
    let frame = 0;

    function update() {
      frame = 0;
      const readingLine = (header?.offsetHeight ?? 0) + 16;
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const section = atEnd
        ? sections.at(-1)
        : sections.findLast((target) => target.getBoundingClientRect().top <= readingLine);
      setActive(section?.id ?? "hero");
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    for (const element of [document.body, ...sections]) observer.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, []);

  return active;
}
