import type { RefObject } from "react";
export function createControls() {
  let requestFrame: (() => void) | undefined;
  return {
    turn: 0,
    scroll: 0,
    tilt: 0,
    pointerX: 0,
    pointerY: 0,
    spread: 0,
    active: false,
    draw() {
      if (this.active) requestFrame?.();
    },
    subscribe(invalidate: () => void) {
      requestFrame = invalidate;
      return () => {
        requestFrame = undefined;
      };
    },
  };
}

export type Controls = RefObject<ReturnType<typeof createControls>>;

export function quality() {
  const low = innerWidth < 768 || navigator.hardwareConcurrency <= 4;
  return { low, dpr: Math.min(devicePixelRatio, low ? 1.15 : 1.65) };
}
