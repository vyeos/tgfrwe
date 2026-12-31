"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { PixelSprite } from "./PixelIcon";

const FACE = [
  "........................",
  "........hHhhhHhh........",
  "......hhhhHhhhhHhhh.....",
  "....hhHhhhhhHhhhhHhh....",
  "...hhhhhHhhhhhhHhhhhh...",
  "...hHhhhhhHhhHhhhhHhhh..",
  "..hhhhHhhhhhhhhhhHhhhh..",
  "....hhHhhhhhHhhhhhHh....",
  "....hhshhsshhshhsshh....",
  "....hssssssssssssssh....",
  "....hsbbbbssssbbbbsh....",
  "....hggggggssggggggh....",
  "....sgswwsggggswwsgs....",
  "....sgswwsgssgswwsgs....",
  "....sgssssgssgssssgs....",
  "....sttttttsstttttts....",
  ".....ssssssddssssss.....",
  ".....ssssssssssssss.....",
  "......ssssmmmmssss......",
  "......sssssmmsssss......",
  ".......ssssssssss.......",
  ".........dddddd.........",
  "...kkkkkKddddddKkkkkk...",
  ".kkkkkkkkKKKKKKkkkkkkkk.",
];
const COLOURS = {
  h: "#1a1820", H: "#433f50", s: "#d6a581", d: "#b07c5b", b: "#2a2024", g: "#19130f", t: "#6e4326",
  w: "#ffffff", m: "#c27370", k: "#41445a", K: "#2f3142",
};
/** One pixel of the drawing, as a share of the frame. */
const U = 100 / FACE.length;
/** Where the whites of the eyes start, in pixels of the drawing. */
const EYES = [{ x: 7, y: 12 }, { x: 15, y: 12 }];
const STEPS = [12, 20, 36, 72];

/** The photo, and the same face in pixels. Hover or tap to swap; the pixel eyes follow the pointer. */
export function Portrait({ name, src }: { name: string; src: string }) {
  const photo = useRef<HTMLImageElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const eyes = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const [drawn, setDrawn] = useState(true);
  const [shut, setShut] = useState(false);

  /** Goes between the two faces by way of the photo in ever fatter, or finer, pixels. */
  const swap = useCallback((toDrawn: boolean) => {
    clearTimeout(timer.current);
    const canvas = cover.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrawn(toDrawn);
      return;
    }
    const steps = toDrawn ? STEPS.toReversed() : STEPS;
    const next = (i: number) => {
      if (i === steps.length) {
        canvas.style.visibility = "hidden";
        setDrawn(toDrawn);
        return;
      }
      canvas.width = canvas.height = steps[i];
      canvas.getContext("2d")!.drawImage(photo.current!, 0, 0, steps[i], steps[i]);
      canvas.style.visibility = "visible";
      timer.current = window.setTimeout(() => next(i + 1), 70);
    };
    next(0);
  }, []);

  // The page opens on the drawing, then sharpens into the photo.
  useEffect(() => {
    let left = false;
    photo.current!.decode().then(() => {
      if (!left) timer.current = window.setTimeout(() => swap(false), 1100);
    }, () => {});
    return () => {
      left = true;
      clearTimeout(timer.current);
    };
  }, [swap]);

  useEffect(() => {
    if (!drawn) return;
    const look = (e: PointerEvent) => {
      // The eyes leave with the drawing, a moment before this listener does.
      if (!box.current || !eyes.current) return;
      const r = box.current.getBoundingClientRect();
      eyes.current.style.left = e.clientX > r.left + r.width / 2 ? `${U}%` : "0";
      eyes.current.style.top = e.clientY > r.top + r.height / 2 ? `${U}%` : "0";
    };
    window.addEventListener("pointermove", look, { passive: true });
    const blink = window.setInterval(() => {
      setShut(true);
      window.setTimeout(() => setShut(false), 140);
    }, 2600);
    return () => {
      window.removeEventListener("pointermove", look);
      clearInterval(blink);
    };
  }, [drawn]);

  return (
    <button
      ref={box}
      type="button"
      aria-label={`${name}, ${drawn ? "drawn in pixels. Show the photo" : "in a photo. Show the pixel version"}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && swap(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && swap(false)}
      onClick={() => {
        play("tap");
        swap(!drawn);
      }}
      className="frame relative size-24 shrink-0 overflow-hidden bg-[#33305a] sm:size-32"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={photo} src={src} alt="" width={384} height={384} className="absolute inset-0 size-full" />
      {drawn && (
        <span aria-hidden="true" className="absolute inset-0 bg-[#33305a] [&>svg]:size-full">
          <PixelSprite sprite={FACE} colours={COLOURS} size={4} />
          <span ref={eyes} className="absolute top-0 left-0 size-full">
            {EYES.map((e) => (
              <span key={e.x} className="absolute bg-[#2b1a14]" style={{ left: `${e.x * U}%`, top: `${e.y * U}%`, width: `${U}%`, height: `${U}%` }} />
            ))}
          </span>
          {shut && EYES.map((e) => (
            <span key={e.x} className="absolute bg-[#c4916d]" style={{ left: `${e.x * U}%`, top: `${e.y * U}%`, width: `${U * 2}%`, height: `${U * 2}%` }} />
          ))}
        </span>
      )}
      <canvas ref={cover} aria-hidden="true" className="pixelated pointer-events-none invisible absolute inset-0 size-full" />
    </button>
  );
}
