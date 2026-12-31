"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/apps/shared/icon";
import { photos } from "./photos";

/** A folder in Still: Left and Right, and the file's own details. */
export function Roll({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const [at, setAt] = useState(0);
  const [was, setWas] = useState<number | null>(null);
  const [way, setWay] = useState<1 | -1>(1);
  const [near, setNear] = useState(false);
  const photo = photos[at];

  const go = useCallback(
    (to: number, by?: 1 | -1) => {
      const next = (to + photos.length) % photos.length;
      if (next === at) return;
      setWay(by ?? (next > at ? 1 : -1));
      setWas(at);
      setAt(next);
    },
    [at],
  );

  useEffect(() => {
    // The arrows belong to the folder while it fills the screen, and the pictures are fetched shortly before.
    let here = false;
    const seen = new IntersectionObserver(([e]) => (here = e.intersectionRatio > 0.55), { threshold: [0, 0.55, 0.6] });
    const close = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1800px" });
    seen.observe(box.current!);
    close.observe(box.current!);
    const key = (e: KeyboardEvent) => {
      if (!here || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input, [role=application]")) return;
      if (e.key === "ArrowLeft") go(at - 1, -1);
      else if (e.key === "ArrowRight") go(at + 1, 1);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", key);
    return () => {
      seen.disconnect();
      close.disconnect();
      removeEventListener("keydown", key);
    };
  }, [at, go]);

  useEffect(() => {
    const el = strip.current!;
    const now = el.children[at] as HTMLElement;
    el.scrollTo({ left: now.offsetLeft - el.clientWidth / 2 + now.offsetWidth / 2, behavior: "smooth" });
  }, [at]);

  // The picture on either side is there before it is asked for, as in the app.
  const kept = new Set([at, was, (at + 1) % photos.length, (at - 1 + photos.length) % photos.length]);
  return (
    <section ref={box} className="roll" id="folder" aria-label="A folder of photos">
      <div
        className="roll-stage"
        data-way={way}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const by = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(by) > 50) go(at + (by < 0 ? 1 : -1), by < 0 ? 1 : -1);
        }}
      >
        {photos.map((p, i) =>
          kept.has(i) && near ? (
            <img key={p.id} src={`/projects/still/photos/${p.id}-1920.webp`} srcSet={`/projects/still/photos/${p.id}-960.webp 960w, /projects/still/photos/${p.id}-1920.webp 1920w`} sizes="max(100vw, 130svh)" alt={i === at ? p.alt : ""} data-now={i === at || undefined} data-new={was !== null || undefined} data-was={i === was || undefined} style={{ objectPosition: p.at }} />
          ) : null,
        )}
      </div>
      <div className="roll-words">{children}</div>
      <dl className="info" aria-live="polite">
        <dt className="sr">File</dt>
        <dd className="info-name">{photo.id}.jpg</dd>
        {photo.facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="roll-foot">
        <div className="island">
          <button type="button" className="ibtn" aria-label="Previous picture" title="Previous  ←" onClick={() => go(at - 1, -1)}>
            <Icon name="prev" />
          </button>
          <span className="percent">
            {at + 1} / {photos.length}
          </span>
          <button type="button" className="ibtn" aria-label="Next picture" title="Next  →" onClick={() => go(at + 1, 1)}>
            <Icon name="next" />
          </button>
        </div>
        <div ref={strip} className="strip">
          {photos.map((p, i) => (
            <button key={p.id} type="button" aria-label={`${p.id}.jpg`} aria-current={i === at || undefined} onClick={() => go(i)}>
              <img src={`/projects/still/photos/${p.id}-240.webp`} alt="" width={240} height={160} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
