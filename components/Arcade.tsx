"use client";

import { useState } from "react";
import { play } from "@/lib/sound";
import { Pairs } from "./games/Pairs";
import { Snake } from "./games/Snake";
import { Typing } from "./games/Typing";

const GAMES = [
  { name: "Snake", Game: Snake },
  { name: "Pairs", Game: Pairs },
  { name: "Typing", Game: Typing },
];

export function Arcade() {
  const [on, setOn] = useState(0);
  const { Game } = GAMES[on];

  return (
    <div>
      <div role="tablist" aria-label="Games" className="flex gap-1.5 pl-[3px]">
        {GAMES.map((g, i) => (
          <button
            key={g.name}
            id={`tab-${g.name}`}
            role="tab"
            type="button"
            aria-selected={on === i}
            aria-controls="game"
            tabIndex={on === i ? 0 : -1}
            onClick={() => {
              setOn(i);
              play("tap");
            }}
            onKeyDown={(e) => {
              const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!move) return;
              const to = (i + move + GAMES.length) % GAMES.length;
              setOn(to);
              document.getElementById(`tab-${GAMES[to].name}`)?.focus();
            }}
            className="translate-y-1 px-4 py-2 font-pixel text-lg text-soft transition-transform hover:translate-y-0.5 aria-selected:translate-y-0 aria-selected:bg-line aria-selected:text-ink"
          >
            {g.name}
          </button>
        ))}
      </div>
      <div id="game" role="tabpanel" aria-labelledby={`tab-${GAMES[on].name}`} className="frame bg-raised">
        <Game />
      </div>
    </div>
  );
}
