"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/components/apps/shared/icon";

const W = 1600;
const H = 1360;
type Box = { x: number; y: number; w: number; h: number };

/** Leaf's Ctrl Shift C, on a page of the booklet: drag a box, get a sharp image. */
export function Snip() {
  const image = useRef<HTMLImageElement>(null);
  const clip = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [box, setBox] = useState<Box>({ x: 96, y: 254, w: 640, h: 1026 });
  const [said, setSaid] = useState("");

  const draw = useCallback(() => {
    const [img, to] = [image.current, clip.current];
    if (!img?.complete || !to || box.w < 8 || box.h < 8) return;
    [to.width, to.height] = [box.w, box.h];
    to.getContext("2d")!.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
  }, [box]);
  useEffect(draw, [draw]);

  const at = (e: PointerEvent) => {
    const r = image.current!.getBoundingClientRect();
    const fit = (v: number, max: number) => Math.round(Math.min(max, Math.max(0, v)));
    return { x: fit(((e.clientX - r.left) / r.width) * W, W), y: fit(((e.clientY - r.top) / r.height) * H, H) };
  };
  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = at(e);
    setSaid("");
  };
  const move = (e: PointerEvent) => {
    if (!start.current) return;
    const [a, b] = [start.current, at(e)];
    const next = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
    if (next.w > 24 && next.h > 24) setBox(next);
  };
  const up = () => (start.current = null);

  const copy = async () => {
    try {
      const png = new Promise<Blob>((done, fail) => clip.current!.toBlob((b) => (b ? done(b) : fail()), "image/png"));
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      setSaid("Copied. Paste it anywhere.");
    } catch {
      setSaid("This browser did not allow copying.");
    }
  };

  const pc = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className="snip">
      <div className="snip-page" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <img ref={image} src="/projects/leaf/shots/snip.webp" alt="A page about the beech, with a botanical plate and three paragraphs" width={W} height={H} draggable={false} onLoad={draw} />
        <span className="snip-box" style={{ left: pc(box.x, W), top: pc(box.y, H), width: pc(box.w, W), height: pc(box.h, H) }} />
      </div>
      <div className="snip-out">
        <canvas ref={clip} width={box.w} height={box.h} aria-label="The part you picked" role="img" />
        <div>
          <output>
            {box.w} × {box.h}
          </output>
          <button type="button" className="btn btn-small" onClick={copy}>
            <Icon name="page-text" size={14} /> Copy this image
          </button>
        </div>
        <p role="status">{said}</p>
      </div>
    </div>
  );
}
