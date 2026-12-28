"use client";

import { useEffect, useRef } from "react";

const STEPS = [10, 20, 40, 80, 160];

/** An image that arrives in fat pixels and sharpens, once, when it scrolls into view or changes. */
export function PixelImage({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const picture = img.current!;
    const cover = canvas.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const small = document.createElement("canvas");
    let timer = 0;

    const sharpen = (step: number) => {
      if (step >= STEPS.length) {
        cover.style.visibility = "hidden";
        return;
      }
      small.width = cover.width = STEPS[step];
      small.height = cover.height = Math.round(STEPS[step] / 1.6);
      small.getContext("2d")!.drawImage(picture, 0, 0, small.width, small.height);
      cover.getContext("2d")!.drawImage(small, 0, 0);
      cover.style.visibility = "visible";
      timer = window.setTimeout(() => sharpen(step + 1), 90);
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        picture.decode().then(() => sharpen(0)).catch(() => {});
      },
      { threshold: 0.25 },
    );
    seen.observe(picture);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
      cover.style.visibility = "hidden";
    };
  }, [src]);

  return (
    <div className="relative aspect-[1.6] overflow-hidden bg-raised">
      {/* The files are already sized and compressed, so they skip Vercel's image quota. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={src} alt={alt} width={1344} height={840} loading={eager ? "eager" : "lazy"} className="block h-full w-full object-cover" />
      <canvas ref={canvas} aria-hidden="true" className="pixelated pointer-events-none invisible absolute inset-0 h-full w-full" />
    </div>
  );
}
