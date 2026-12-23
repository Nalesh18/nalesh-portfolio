import { Component, lazy, Suspense, useCallback, useRef, useState, type ReactNode } from "react";
import { Box, Boxes, Rotate3D } from "lucide-react";
import { useSceneVisibility } from "../../hooks/useSceneVisibility";
import { createControls } from "./config";
import { CoreFallback } from "./CoreFallback";

const Scene = lazy(() => import("./Scene"));

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function EngineeringCore() {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const controls = useRef(createControls());
  const [requested, setRequested] = useState(
    () => matchMedia("(min-width: 48rem) and (hover: hover)").matches,
  );
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"initial" | "ready" | "failed">("initial");
  const enabled = useSceneVisibility(stage, controls);
  const ready = useCallback(() => setStatus("ready"), []);
  const fail = useCallback(() => setStatus("failed"), []);
  const load = enabled && requested;
  const live = enabled && status === "ready";
  if (!enabled && status === "ready") setStatus("initial");

  return (
    <div className="assembly">
      <div
        ref={stage}
        className={
          live
            ? "core-stage live"
            : enabled && status === "initial"
              ? "core-stage pending"
              : "core-stage"
        }
        aria-hidden
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerMove={(event) => {
          if (!event.isPrimary) return;
          const start = drag.current;
          if (start && start.id === event.pointerId) {
            if (!requested && Math.abs(event.clientX - start.x) < 5) return;
            if (!requested) setRequested(true);
            controls.current.turn += (event.clientX - start.x) * 0.009;
            controls.current.tilt = Math.max(
              -1.25,
              Math.min(1.25, controls.current.tilt + (event.clientY - start.y) * 0.007),
            );
            start.x = event.clientX;
            start.y = event.clientY;
          } else if (event.pointerType === "mouse") {
            const rect = event.currentTarget.getBoundingClientRect();
            controls.current.pointerX = (event.clientX - rect.left) / rect.width - 0.5;
            controls.current.pointerY = (event.clientY - rect.top) / rect.height - 0.5;
          }
          controls.current.draw();
        }}
        onPointerLeave={() => {
          controls.current.pointerX = controls.current.pointerY = 0;
          controls.current.draw();
        }}
      >
        {load && status !== "failed" && (
          <SceneBoundary onFail={fail}>
            <Suspense fallback={null}>
              <Scene controls={controls} ready={ready} fail={fail} />
            </Suspense>
          </SceneBoundary>
        )}
        <CoreFallback />
      </div>
      {status === "failed" && (
        <p role="status" className="sr-only">
          3D controls unavailable. Showing a still image.
        </p>
      )}
      {enabled && status !== "failed" && (
        <div className="core-tools" role="group" aria-label="Engineering core" aria-busy={load && !live}>
          <button
            type="button"
            onClick={() => {
              setRequested(true);
              controls.current.turn += Math.PI / 2;
              controls.current.tilt = 0;
              controls.current.draw();
            }}
          >
            <Rotate3D size={17} aria-hidden /> Rotate
          </button>
          <span aria-hidden />
          <button
            type="button"
            onClick={() => {
              setRequested(true);
              controls.current.spread = open ? 0 : 1;
              setOpen(!open);
              controls.current.draw();
            }}
          >
            {open ? <Box size={16} aria-hidden /> : <Boxes size={16} aria-hidden />}
            {open ? "Assemble" : "Explode view"}
          </button>
        </div>
      )}
    </div>
  );
}
