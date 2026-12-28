"use client";

import { useEffect, useState } from "react";
import { play } from "@/lib/sound";
import { useBest } from "@/lib/store";
import { Foot } from "./Snake";

const APPS = [
  { name: "Hull", file: "hull.png", what: "Hull replaces the Windows taskbar." },
  { name: "Leaf", file: "leaf.svg", what: "Leaf reads PDFs." },
  { name: "Still", file: "still.svg", what: "Still shows pictures." },
  { name: "Reel", file: "reel.svg", what: "Reel plays videos." },
  { name: "Hush", file: "hush.svg", what: "Hush records your voice." },
  { name: "Volt", file: "volt.svg", what: "Volt looks after ASUS laptops." },
];

/** Dealt the same way on the server and at first sight; every new game is shuffled. */
const DEAL = [0, 3, 1, 5, 2, 4, 5, 0, 4, 1, 3, 2];

function shuffle() {
  const cards = [...DEAL];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function Pairs() {
  const [cards, setCards] = useState(DEAL);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);
  const [best, submit] = useBest("pairs", "lower");
  const done = found.length === APPS.length;

  useEffect(() => {
    if (open.length < 2) return;
    const id = window.setTimeout(() => setOpen([]), 750);
    return () => clearTimeout(id);
  }, [open]);

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return;
    if (!open.length) {
      play("tap");
      setOpen([i]);
      return;
    }
    const taken = turns + 1;
    setTurns(taken);
    if (cards[open[0]] === cards[i]) {
      const now = [...found, cards[i]];
      setFound(now);
      setOpen([]);
      if (now.length === APPS.length) play(submit(taken) ? "win" : "match");
      else play("match");
    } else {
      play("tap");
      setOpen([open[0], i]);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 bg-[#1b1931] p-3 sm:grid-cols-6 sm:gap-3 sm:p-5">
        {cards.map((app, i) => {
          const up = open.includes(i) || found.includes(app);
          return (
            <button
              key={i}
              type="button"
              onClick={() => flip(i)}
              aria-label={up ? APPS[app].name : `Card ${i + 1}, face down`}
              className={`relative aspect-square transition-transform duration-100 active:scale-95 focus-visible:outline-[#f6c177] ${up ? "bg-[#393552]" : "bg-[#f6c177] hover:-translate-y-1"}`}
            >
              {up ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/apps/${APPS[app].file}`} alt="" className="absolute inset-[14%] size-[72%]" />
              ) : (
                <span aria-hidden="true" className="absolute inset-0 m-auto size-1/3 rotate-45 bg-[#232136]" />
              )}
            </button>
          );
        })}
      </div>
      <Foot left={`Turns ${turns}`} right={best === null ? "" : `Best ${best}`}>
        <span aria-live="polite">
          {done ? "All six found. " : found.length ? APPS[found.at(-1)!].what : "Match the apps I've made. Fewer turns is better."}
        </span>
        {done && (
          <button
            type="button"
            className="link"
            onClick={() => {
              setCards(shuffle());
              setFound([]);
              setOpen([]);
              setTurns(0);
            }}
          >
            Deal again
          </button>
        )}
      </Foot>
    </div>
  );
}
