"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/apps/shared/icon";

const [W, H, CELLS, CELL] = [1920, 1200, 11, 16];

function hsl(r: number, g: number, b: number) {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const [hi, lo] = [Math.max(x, y, z), Math.min(x, y, z)];
  const [l, d] = [(hi + lo) / 2, hi - lo];
  if (!d) return `hsl(0, 0%, ${(l * 100).toFixed(1)}%)`;
  const h = hi === x ? ((y - z) / d + 6) % 6 : hi === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return `hsl(${(h * 60).toFixed(1)}, ${((d / (1 - Math.abs(2 * l - 1))) * 100).toFixed(1)}%, ${(l * 100).toFixed(1)}%)`;
}
function oklch(r: number, g: number, b: number) {
  const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z);
  const m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z);
  const s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return `oklch(${(L * 100).toFixed(2)}% ${Math.hypot(A, B).toFixed(4)} ${(((Math.atan2(B, A) * 180) / Math.PI + 360) % 360).toFixed(2)})`;
}

/** Hull's colour picker over a photo: the glass follows the pointer, a click copies. */
export function Loupe() {
  const box = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLCanvasElement>(null);
  const source = useRef<HTMLCanvasElement | null>(null);
  const at = useRef({ x: 0.565, y: 0.29 });
  const [rgb, setRgb] = useState<[number, number, number]>([226, 160, 123]);
  const [copied, setCopied] = useState("");

  const look = useCallback(() => {
    const [b, g] = [box.current!, glass.current!];
    g.style.transform = `translate(${at.current.x * b.clientWidth}px, ${at.current.y * b.clientHeight}px)`;
    if (!source.current) return;
    const [x, y] = [Math.min(W - 1, Math.floor(at.current.x * W)), Math.min(H - 1, Math.floor(at.current.y * H))];
    const c = lens.current!.getContext("2d")!;
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#0b0b0d";
    c.fillRect(0, 0, CELLS * CELL, CELLS * CELL);
    c.drawImage(source.current, x - 5, y - 5, CELLS, CELLS, 0, 0, CELLS * CELL, CELLS * CELL);
    const [r, gr, bl] = source.current.getContext("2d")!.getImageData(x, y, 1, 1).data;
    setRgb([r, gr, bl]);
  }, []);

  useEffect(() => {
    look();
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const img = new Image();
      img.src = "/projects/hull/photos/moraine.webp";
      void img.decode().then(() => {
        const c = document.createElement("canvas");
        [c.width, c.height] = [W, H];
        c.getContext("2d", { willReadFrequently: true })!.drawImage(img, 0, 0, W, H);
        source.current = c;
        look();
      }, () => {});
    }, { rootMargin: "600px" });
    o.observe(box.current!);
    const size = new ResizeObserver(look);
    size.observe(box.current!);
    return () => {
      o.disconnect();
      size.disconnect();
    };
  }, [look]);

  const hex = `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  const copy = (t: string) => {
    void navigator.clipboard?.writeText(t).then(() => setCopied(t), () => {});
  };
  const move = (x: number, y: number) => {
    at.current = { x: Math.min(0.9999, Math.max(0, x)), y: Math.min(0.9999, Math.max(0, y)) };
    look();
  };
  return (
    <>
      <div
        ref={box}
        className="loupe"
        role="application"
        tabIndex={0}
        aria-label={`Colour picker over a photo, on ${hex}. The arrows move it, Enter copies.`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        }}
        onClick={() => copy(hex)}
        onKeyDown={(e) => {
          const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          const k = e.shiftKey ? 20 : 2;
          if (by) move(at.current.x + (by[0] * k) / W, at.current.y + (by[1] * k) / H);
          else if (e.key === "Enter") copy(hex);
          else return;
          e.preventDefault();
        }}
      >
        <img src="/projects/hull/photos/moraine.webp" srcSet="/projects/hull/photos/moraine-960.webp 960w, /projects/hull/photos/moraine.webp 1920w" sizes="(min-width: 900px) 60vw, 100vw" width={W} height={H} alt="" loading="lazy" draggable={false} />
        <div ref={glass} className="glass" aria-hidden>
          <canvas ref={lens} width={CELLS * CELL} height={CELLS * CELL} />
          <i />
          <span>
            <b style={{ background: hex }} />
            {hex}
          </span>
        </div>
      </div>
      <ul className="values">
        {[hex, `rgba(${rgb.join(", ")}, 1)`, oklch(...rgb), hsl(...rgb)].map((v, i) => (
          <li key={i}>
            <button type="button" onClick={() => copy(v)} title="Copy">
              <small>{["HEX", "RGBA", "OKLCH", "HSL"][i]}</small>
              <code>{v}</code>
              {copied === v && <Icon name="check" size={14} />}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

// The paragraphs of the picture, in hundredths of it.
const parts = [
  { x: 2.4, y: 77.5, w: 90, h: 15.5, text: "Go out on the first warm evening of April and stand still. You can hear the bud scales fall." },
  { x: 2.4, y: 2, w: 41, h: 10, text: "Reading a bud" },
  { x: 2.4, y: 15.5, w: 94, h: 21.5, text: "A bud is a leaf that has already happened. It was made last July, folded, wrapped in scales and left on the twig for nine months. Cut one open in February and the whole leaf is there, veins and all, the size of a grain of rice." },
  { x: 2.4, y: 39, w: 95.5, h: 16, text: "You can name most trees by the bud alone. Beech has a long copper spear. Ash is black, blunt and matt, as if dipped in soot. Oak carries a cluster at the tip of each twig, never a single one." },
];
/** A box around text in a picture, and the text on the clipboard. */
const inside = (v: number) => `${3 + v * 0.94}%`;
export function TextOf() {
  const [on, setOn] = useState(0);
  const [taken, setTaken] = useState(false);
  const p = parts[on];
  return (
    <>
      <div className="textof">
        <img src="/projects/hull/panels/page.webp" width={660} height={640} alt="A picture of a page from a book about trees" loading="lazy" />
        <span className="box" style={{ left: inside(p.x), top: inside(p.y), width: `${p.w * 0.94}%`, height: `${p.h * 0.94}%` }} aria-hidden />
        {parts.map((q, i) => (
          <button key={i} type="button" aria-label={`Read: ${q.text}`} style={{ left: inside(q.x), top: inside(q.y), width: `${q.w * 0.94}%`, height: `${q.h * 0.94}%` }} onPointerEnter={() => (setOn(i), setTaken(false))} onFocus={() => (setOn(i), setTaken(false))} onClick={() => void navigator.clipboard?.writeText(q.text).then(() => setTaken(true), () => {})} />
        ))}
      </div>
      <p className="readout" role="status">
        <small>{taken ? "Copied. Paste it somewhere" : "On the clipboard"}</small>
        {p.text}
      </p>
    </>
  );
}
