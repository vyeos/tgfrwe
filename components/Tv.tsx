"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import type { Channel } from "@/lib/videos";
import { PixelIcon, PixelSprite } from "./PixelIcon";

const AERIAL = ["##.......##", ".##.....##.", "..##...##..", "...##.##...", "....###....", "..#######.."];
const SNOW = ["#191724", "#393552", "#6e6a86", "#e0def4"];

/** A small television. The channels are the latest videos, and they play in the set. */
export function Tv({ channels }: { channels: Channel[] }) {
  const [on, setOn] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [snow, setSnow] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const timer = useRef(0);
  const v = channels[on];

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!snow) return;
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const draw = () => {
      for (let y = 0; y < el.height; y++) {
        for (let x = 0; x < el.width; x++) {
          ctx.fillStyle = SNOW[Math.floor(Math.random() * SNOW.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    };
    draw();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(draw, 60);
    return () => clearInterval(id);
  }, [snow]);

  /** Snow for a moment; a video that has loaded clears it sooner, one that is slow not at all. */
  const tune = (ms: number) => {
    clearTimeout(timer.current);
    setSnow(true);
    timer.current = window.setTimeout(() => setSnow(false), ms);
  };

  return (
    <div className="relative">
      <div className="absolute right-6 bottom-full text-line"><PixelSprite sprite={AERIAL} colours={{ "#": "currentColor" }} size={3} /></div>
      <div className={`frame grid gap-3 bg-raised p-3 ${playing ? "" : "sm:grid-cols-[1.45fr_1fr] sm:gap-4"}`}>
        <div className="relative aspect-video overflow-hidden bg-[#191724]">
          {playing ? (
            <iframe
              key={v.id}
              src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0`}
              title={v.title}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => tune(250)}
              className="absolute inset-0 size-full"
            />
          ) : (
            <button
              type="button"
              aria-label={`Play ${v.title}`}
              onClick={() => {
                play("eat");
                setPlaying(true);
                tune(4000);
              }}
              className="group absolute inset-0 flex size-full items-end justify-end p-1.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.thumb} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              <span className="scanlines absolute inset-0" />
              <span className="btn relative px-3! py-1.5! transition-transform group-hover:-translate-y-0.5"><PixelIcon name="play" size={24} /></span>
            </button>
          )}
          <canvas ref={canvas} width={64} height={36} hidden={!snow} aria-hidden="true" className="pixelated pointer-events-none absolute inset-0 size-full" />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div aria-live="polite" className={playing ? "" : "sm:min-h-[5.5rem]"}>
            <p className="line-clamp-3 font-pixel text-lg leading-snug">{v.title}</p>
            <p className="mt-1 text-sm text-soft">{v.when}</p>
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div role="group" aria-label="Channels" className="flex gap-1.5">
              {channels.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.title}
                  aria-label={`Channel ${i + 1}: ${c.title}`}
                  aria-pressed={on === i}
                  onClick={() => {
                    if (on === i) return;
                    setOn(i);
                    play("tap");
                    tune(playing ? 4000 : 320);
                  }}
                  className="size-8 bg-ground font-pixel text-lg leading-none text-soft transition-colors hover:text-ink aria-pressed:bg-gold aria-pressed:text-[#232136]"
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <a className="link text-[0.9375rem]" href="https://www.youtube.com/@vyeos/videos" target="_blank" rel="noreferrer">All videos</a>
          </div>
        </div>
      </div>
    </div>
  );
}
