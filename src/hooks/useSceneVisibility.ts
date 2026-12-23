import { useEffect, useState, type RefObject } from "react";
import type { Controls } from "../components/core/config";

// Keep the renderer across viewport crossings but stop its demand loop.
export function useSceneVisibility(ref: RefObject<HTMLElement | null>, controls: Controls) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const stage = ref.current;
    const input = controls.current;
    if (!stage) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData: boolean } }).connection;
    let visible = false;
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      const allowed = !motion.matches && !connection?.saveData && !!window.WebGL2RenderingContext;
      input.active = allowed && visible && !document.hidden;
      if (!allowed) setEnabled(false);
      if (!input.active) return;
      input.draw();
      // Yield first paint and the critical font to the document.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setEnabled(true));
      });
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(stage);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      input.active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, [controls, ref]);
  return enabled;
}
