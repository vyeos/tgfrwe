"use client";

import { useEffect, useRef, useState } from "react";

const [W, H] = [3840, 2560];
/** Where the walkers are in the picture. */
const goal = { x: 1375, y: 2108 };
const MOST = 32;
const steps = [
  { from: 0, title: "A dune.", text: "All of it fits the window, the way every photo opens." },
  { from: 0.3, title: "A walking party on it.", text: "Ctrl and the wheel, or a pinch. The place under the pointer stays under the pointer." },
  { from: 0.7, title: "One of them, in pixels.", text: "Up to 3,200%, where one pixel of the photo is a square you could tap. Double-click goes back." },
];
const ease = (t: number) => t * t * (3 - 2 * t);

/** Scrolling zooms: from the whole photo to 3200%. The number is the real scale of the file on the screen. */
export function Dive() {
  const box = useRef<HTMLElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const number = useRef<HTMLOutputElement>(null);
  const [step, setStep] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const close = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "2600px" });
    close.observe(box.current!);
    let asked = 0;
    const paint = () => {
      asked = 0;
      const r = box.current!.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const [w, h] = [box.current!.clientWidth, innerHeight];
      const t = Math.min(1, Math.max(0, -r.top / (r.height - h)));
      const small = innerWidth < 800 ? 1920 / W : 1;
      const first = Math.max(w / W, h / H);
      const last = MOST * small;
      // Even steps of zoom feel even to the eye, so the scale grows by factors.
      const k = first * (last / first) ** ease(Math.min(1, t / 0.94));
      const p = Math.min(1, Math.log(k / first) / Math.log(4));
      const x = w / 2 + (W / 2 - (W / 2 + (goal.x - W / 2) * p)) * k;
      const y = h / 2 + (H / 2 - (H / 2 + (goal.y - H / 2) * p)) * k;
      // Never past the photo's own edges.
      const cx = Math.min((W * k) / 2, Math.max(w - (W * k) / 2, x));
      const cy = Math.min((H * k) / 2, Math.max(h - (H * k) / 2, y));
      const img = picture.current!;
      img.style.transform = `translate(${cx}px, ${cy}px) scale(${k}) translate(-50%, -50%)`;
      img.style.imageRendering = k > 3 * small ? "pixelated" : "";
      number.current!.textContent = `${Math.round((k / small) * 100).toLocaleString("en-US")}%`;
      setStep(steps.findLastIndex((s) => t >= s.from));
    };
    const later = () => (asked ||= requestAnimationFrame(paint));
    paint();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    return () => {
      close.disconnect();
      cancelAnimationFrame(asked);
      removeEventListener("scroll", later);
      removeEventListener("resize", later);
    };
  }, []);

  return (
    <section ref={box} className="dive" aria-label="Zoom">
      <div className="dive-pin">
        <img ref={picture} src={near ? "/projects/still/photos/hikers-3840.webp" : undefined} srcSet={near ? "/projects/still/photos/hikers-1920.webp 1920w, /projects/still/photos/hikers-3840.webp 3840w" : undefined} sizes="(min-width: 800px) 3840px, 1000px" width={W} height={H} alt="An orange dune under a pale blue sky, with five people walking up its shaded side" />
        <div className="dive-card">
          <output ref={number} className="dive-number" aria-hidden>
            37%
          </output>
          <ol className="dive-words">
            {steps.map((s, i) => (
              <li key={s.title} data-now={i === step || undefined}>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
