import { useEffect, useRef } from "react";
import { createRoot, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, WebGLRenderer } from "three";
import { quality, type Controls } from "./config";
import { buildCore } from "./model";

type SceneProps = { controls: Controls; ready: () => void; fail: () => void };

function Assembly({ controls, ready, fail }: SceneProps) {
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const compileDeadline = useRef(0);
  const model = useRef<ReturnType<typeof buildCore> | null>(null);

  useEffect(() => {
    try {
      model.current = buildCore(quality().low);
    } catch {
      fail();
      return;
    }
    const core = model.current;
    scene.add(core.root);
    compileDeadline.current = 0;
    const unsubscribe = controls.current.subscribe(invalidate);
    controls.current.draw();
    return () => {
      unsubscribe();
      scene.remove(core.root);
      core.dispose();
      model.current = null;
    };
  }, [controls, fail, invalidate, scene]);

  useFrame(({ camera, gl, setDpr, viewport }, delta) => {
    const core = model.current;
    if (!core || !controls.current.active) return;
    // Queue the programs together, then yield while the driver links them.
    // Poll inside the demand loop so hiding or unmounting also stops the wait.
    if (!core.presented) {
      try {
        const context = gl.getContext();
        const parallel = context.getExtension("KHR_parallel_shader_compile");
        if (parallel) {
          if (!compileDeadline.current) {
            gl.compile(scene, camera);
            compileDeadline.current = performance.now() + 2000;
          }
          // Fall back to normal rendering if a driver never reports completion.
          if (
            performance.now() < compileDeadline.current &&
            gl.info.programs?.some(
              ({ program }) =>
                context.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) === false,
            )
          ) {
            invalidate();
            return;
          }
        }
      } catch {
        fail();
        return;
      }
    }
    const pose = core.pose;
    const step = Math.min(delta, 0.045);
    let moving = false;
    for (const key of ["turn", "tilt", "pointerX", "pointerY", "spread", "scroll"] as const) {
      if (Math.abs(pose[key] - controls.current[key]) < 0.001) pose[key] = controls.current[key];
      else {
        pose[key] = MathUtils.damp(pose[key], controls.current[key], key === "scroll" ? 19 : 10, step);
        moving = true;
      }
    }
    core.update(camera);
    // Count only frames in a burst, excluding wake-up after an idle interval.
    if (moving && delta > 0.035 && delta < 0.15) core.slow++;
    if (!moving) core.slow = 0;
    if (core.slow >= 6 && viewport.dpr > 0.85) {
      setDpr(Math.max(0.85, viewport.dpr * 0.75));
      core.slow = 0;
    }
    try {
      gl.render(scene, camera);
      if (!core.presented) {
        core.presented = true;
        ready();
      }
      if (moving) invalidate();
    } catch {
      fail();
    }
  }, 1);

  return null;
}

// Using Fiber's root directly lets the bundle include just the Three classes
// used by this scene and lets us check the actual canvas before constructing GL.
export default function Scene({ controls, ready, fail }: SceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    // Fiber sets inline canvas dimensions. Observe the responsive parent instead.
    const stage = canvas.parentElement!;
    let closed = false;
    let dispose: (() => void) | undefined;
    async function mount(context: WebGL2RenderingContext) {
      const gl = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
      const root = createRoot(canvas);
      const observer = new ResizeObserver(() => {
        const size = stage.clientWidth;
        if (size > 0) store.getState().setSize(size, size);
      });
      dispose = () => {
        observer.disconnect();
        root.unmount();
        gl.dispose();
      };
      const size = stage.clientWidth;
      await root.configure({
        gl,
        dpr: quality().dpr,
        frameloop: "demand",
        camera: { position: [0, 0, 11], fov: 35, near: 0.1, far: 30 },
        size: { width: size, height: size, top: 0, left: 0 },
      });
      if (closed) return;
      const store = root.render(<Assembly controls={controls} ready={ready} fail={fail} />);
      observer.observe(stage);
    }
    canvas.addEventListener("webglcontextlost", fail);
    // Context creation can block on a cold GPU. Give the browser a paint
    // opportunity before Three allocates its renderer and scene resources.
    let frame = requestAnimationFrame(() => {
      try {
        const context = canvas.getContext("webgl2", {
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        });
        if (!context) return fail();
        frame = requestAnimationFrame(() => {
          mount(context).catch(() => {
            if (!closed) fail();
          });
        });
      } catch {
        fail();
      }
    });
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", fail);
      dispose?.();
    };
  }, [controls, ready, fail]);
  return <canvas className="core-canvas" ref={ref} />;
}
