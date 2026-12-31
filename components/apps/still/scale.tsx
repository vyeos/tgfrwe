"use client";

import { useSyncExternalStore } from "react";

const follow = (f: () => void) => {
  addEventListener("resize", f);
  return () => removeEventListener("resize", f);
};
const size = () => `${Math.round(innerWidth * devicePixelRatio)}x${Math.round(innerHeight * devicePixelRatio)}`;

/** A 50-megapixel photo and the visitor's own window, to one scale. */
export function Scale({ width, height }: { width: number; height: number }) {
  const [w, h] = useSyncExternalStore(follow, size, () => "1920x1080").split("x").map(Number);
  const pc = (v: number, of: number) => `${(100 * v) / of}%`;
  return (
    <figure className="scale">
      <div className="scale-photo" style={{ aspectRatio: `${width} / ${height}` }}>
        <span>
          50 megapixels, {width.toLocaleString("en-US")} × {height.toLocaleString("en-US")}
        </span>
        <div className="scale-you" style={{ width: pc(w, width), height: pc(h, height) }}>
          <span>
            Your window, {w.toLocaleString("en-US")} × {h.toLocaleString("en-US")}
          </span>
        </div>
      </div>
      <figcaption>A 50-megapixel photo and the window you are reading this in, to the same scale. In full it takes about 250 MB of memory. Five seconds after you stop zooming, Still lets go of all but the 10 MB your window can show, and goes back to the file when you zoom in again.</figcaption>
    </figure>
  );
}
