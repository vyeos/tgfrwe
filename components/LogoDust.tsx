"use client";

import { useEffect, useRef } from "react";
import { play } from "@/lib/sound";

interface Grain {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  c: string;
}
const TINTS = ["#f6c177", "#f6c177", "#f6c177", "#ea9a97", "#eb6f92"];

/** The VYEOS brush mark, made of loose pixels. The pointer pushes them; they find their way home. */
export function LogoDust() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const logo = new Image();
    let grains: Grain[] = [];
    let raf = 0;
    let at: { x: number; y: number } | null = null;

    const step = () => {
      let moving = false;
      ctx.clearRect(0, 0, el.width, el.height);
      for (const g of grains) {
        if (at) {
          const dx = g.x - at.x;
          const dy = g.y - at.y;
          const d = Math.hypot(dx, dy);
          if (d < 20) {
            const push = (20 - d) * 0.09;
            g.vx += (dx / (d || 1)) * push;
            g.vy += (dy / (d || 1)) * push;
          }
        }
        g.vx = (g.vx + (g.hx - g.x) * 0.035) * 0.86;
        g.vy = (g.vy + (g.hy - g.y) * 0.035) * 0.86;
        g.x += g.vx;
        g.y += g.vy;
        if (Math.abs(g.vx) + Math.abs(g.vy) > 0.02) moving = true;
        else g.c = TINTS[0];
        ctx.fillStyle = g.c;
        ctx.fillRect(Math.round(g.x), Math.round(g.y), 1, 1);
      }
      raf = moving || at ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    logo.onload = () => {
      // The mark fills the middle of a 320 by 116 grid; the rest is room to scatter.
      const w = 280;
      const h = Math.round((w * logo.height) / logo.width);
      const left = (el.width - w) / 2;
      const top = Math.round((el.height - h) / 2);
      const probe = document.createElement("canvas");
      probe.width = w;
      probe.height = h;
      const p = probe.getContext("2d", { willReadFrequently: true })!;
      p.drawImage(logo, 0, 0, w, h);
      const { data } = p.getImageData(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] < 120) continue;
          const hx = left + x;
          const hy = top + y;
          grains.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, c: "#f6c177" });
        }
      }
      wake();
    };
    logo.src = "/logo.png";

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const point = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      at = { x: ((e.clientX - r.left) / r.width) * el.width, y: ((e.clientY - r.top) / r.height) * el.height };
      wake();
    };
    const leave = () => {
      at = null;
    };
    const blast = () => {
      play("cut");
      for (const g of grains) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 7;
        g.vx += Math.cos(a) * v;
        g.vy += Math.sin(a) * v;
        g.c = TINTS[Math.floor(Math.random() * TINTS.length)];
      }
      wake();
    };
    if (!calm) {
      el.addEventListener("pointermove", point);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("click", blast);
    }
    return () => {
      grains = [];
      cancelAnimationFrame(raf);
      logo.onload = null;
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", blast);
    };
  }, []);

  return (
    <div className="bg-[#232136]">
      <canvas ref={canvas} width={320} height={116} role="img" aria-label="VYEOS, brushed in gold" className="pixelated block w-full" />
    </div>
  );
}
