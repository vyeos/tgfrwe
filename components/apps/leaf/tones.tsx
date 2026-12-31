"use client";

import { ask, type Tone } from "./pages";

const bands: { tone: Tone; name: string; when: string }[] = [
  { tone: "light", name: "Light", when: "As it was printed" },
  { tone: "sepia", name: "Sepia", when: "For a lamp in the evening" },
  { tone: "dark", name: "Dark", when: "For the hours after that" },
];

/** One page of a book as Leaf shows it in each tone, side by side. Picking one changes this page too. */
export function Tones() {
  return (
    <div className="bands" role="group" aria-label="Page tone">
      {bands.map((b, i) => (
        <button key={b.tone} type="button" className={b.tone} onClick={() => ask({ tone: b.tone })}>
          <img src={`/projects/leaf/shots/tone-${b.tone}.webp`} width={832} height={1044} alt={i ? "" : "One page about the beech, with a botanical plate, in white, sepia and dark"} loading="lazy" />
          <span>
            <strong>{b.name}</strong>
            {b.when}
          </span>
        </button>
      ))}
    </div>
  );
}
