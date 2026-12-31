"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/apps/shared/icon";

/** A film of Hull at work. It plays while it is on the screen, and the button stops it. */
export function Clip({ name, w, h, alt }: { name: string; w: number; h: number; alt: string }) {
  const film = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const held = useRef(false);
  useEffect(() => {
    const v = film.current!;
    held.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && (v.preload = "auto"), { rootMargin: "1200px" });
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!held.current) void v.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    near.observe(v);
    seen.observe(v);
    return () => {
      near.disconnect();
      seen.disconnect();
    };
  }, []);
  return (
    <div className="clip" style={{ aspectRatio: `${w} / ${h}` }}>
      <video ref={film} src={`/projects/hull/clips/${name}.mp4`} poster={`/projects/hull/clips/${name}.webp`} width={w} height={h} muted loop playsInline preload="none" disablePictureInPicture aria-label={alt} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      <button
        type="button"
        aria-label={on ? "Pause the film" : "Play the film"}
        onClick={() => {
          held.current = on;
          if (on) film.current!.pause();
          else void film.current!.play();
        }}
      >
        <Icon name={on ? "pause" : "play"} size={14} />
      </button>
    </div>
  );
}
