"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { links } from "@/data/site";
import { play } from "@/lib/sound";
import { SQUIRREL_A, SQUIRREL_B, SQUIRREL_COLOURS, type IconName } from "@/lib/sprites";
import { useStored } from "@/lib/store";
import { toggleMode, useMode } from "@/lib/theme";
import { PixelIcon, PixelSprite } from "./PixelIcon";

const PLACES: { label: string; icon: IconName; href: string }[] = [
  { label: "Top", icon: "home", href: "/#top" },
  { label: "Work", icon: "work", href: "/#work" },
  { label: "Arcade", icon: "arcade", href: "/#arcade" },
  { label: "Contact", icon: "mail", href: "/#contact" },
];

const ITEM =
  "dock-item group relative grid size-11 place-items-center text-soft transition-[color] hover:text-ink origin-bottom will-change-transform";

function Label({ children }: { children: string }) {
  return (
    <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-ink px-2 py-0.5 text-sm text-ground group-hover:block group-focus-visible:block max-sm:hidden!">
      {children}
    </span>
  );
}

export function Dock() {
  const bar = useRef<HTMLDivElement>(null);
  const mode = useMode();
  const [sound, setSound] = useStored("sound");

  // Items swell as the pointer nears them.
  const swell = (x: number | null) => {
    for (const el of bar.current!.querySelectorAll<HTMLElement>(".dock-item")) {
      const near = x === null ? 0 : Math.max(0, 1 - Math.abs(x - (el.offsetLeft + el.offsetWidth / 2)) / 90);
      el.style.transform = near ? `translateY(${-near * 7}px) scale(${1 + near * 0.28})` : "";
    }
  };

  return (
    <nav aria-label="Main" className="fixed bottom-4 left-1/2 z-20 -translate-x-1/2">
      <Squirrel />
      <div
        ref={bar}
        className="frame relative flex items-center bg-raised px-1"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          swell(e.clientX - bar.current!.getBoundingClientRect().left);
        }}
        onPointerLeave={() => swell(null)}
      >
        {PLACES.map((p) => (
          <Link key={p.href} href={p.href} aria-label={p.label} className={ITEM} onClick={() => play("tap")}>
            <PixelIcon name={p.icon} />
            <Label>{p.label}</Label>
          </Link>
        ))}
        <span className="mx-1.5 h-6 w-[3px] bg-line max-sm:hidden" />
        {links.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer" aria-label={l.name} className={`${ITEM} max-sm:hidden`}>
            <PixelIcon name={l.icon} />
            <Label>{l.name}</Label>
          </a>
        ))}
        <span className="mx-1.5 h-6 w-[3px] bg-line" />
        <button
          type="button"
          className={ITEM}
          aria-label={mode === "night" ? "Switch to day" : "Switch to night"}
          onClick={() => {
            play("tap");
            toggleMode();
          }}
        >
          <PixelIcon name={mode === "night" ? "sun" : "moon"} />
          <Label>{mode === "night" ? "Day" : "Night"}</Label>
        </button>
        <button
          type="button"
          className={ITEM}
          aria-label="Sound"
          aria-pressed={sound === "on"}
          onClick={() => {
            setSound(sound === "on" ? "off" : "on");
            play("match");
          }}
        >
          <PixelIcon name={sound === "on" ? "soundOn" : "soundOff"} />
          <Label>{sound === "on" ? "Sound is on" : "Sound is off"}</Label>
        </button>
      </div>
    </nav>
  );
}

const SAYINGS = ["Squeak.", "Scroll. I need the exercise.", "Try typing his handle.", "Any peanuts?", "Click the moon."];

/** A palm squirrel that runs along the dock as the page scrolls: the scroll bar, more or less. */
function Squirrel() {
  const el = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(false);
  const [says, setSays] = useState("");
  const [hops, setHops] = useState(0);

  useEffect(() => {
    let last = window.scrollY;
    const run = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const at = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
      const me = el.current!;
      me.style.left = `calc(${at * 100}% - ${at * me.offsetWidth}px)`;
      if (Math.abs(window.scrollY - last) > 2) me.dataset.back = String(window.scrollY < last);
      last = window.scrollY;
      setStep(Math.floor(window.scrollY / 45) % 2 === 1);
    };
    run();
    window.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", run);
    return () => {
      window.removeEventListener("scroll", run);
      window.removeEventListener("resize", run);
    };
  }, []);

  useEffect(() => {
    if (!says) return;
    const id = window.setTimeout(() => setSays(""), 2200);
    return () => clearTimeout(id);
  }, [says, hops]);

  return (
    <div className="absolute inset-x-2 bottom-full h-7">
      <button
        ref={el}
        type="button"
        aria-label="Say hello to the squirrel"
        className="group absolute left-0 -bottom-[3px] data-[back=true]:[&_svg]:-scale-x-100"
        onClick={() => {
          setSays(SAYINGS[hops % SAYINGS.length]);
          setHops(hops + 1);
          play("eat");
        }}
      >
        <span key={hops} className={`block ${hops ? "hop" : ""}`}>
          <PixelSprite sprite={step ? SQUIRREL_B : SQUIRREL_A} colours={SQUIRREL_COLOURS} size={3} />
        </span>
      </button>
      <p
        role="status"
        className={`absolute bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap bg-ink px-2.5 py-1 text-sm text-ground ${says ? "" : "invisible"}`}
      >
        {says}
      </p>
    </div>
  );
}
