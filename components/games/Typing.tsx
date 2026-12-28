"use client";

import { useRef, useState } from "react";
import { play } from "@/lib/sound";
import { useBest } from "@/lib/store";
import { Foot } from "./Snake";

const LINES = [
  "keep those damn hands on your keyboard",
  "cargo build --release && ship it before lunch",
  "every january the whole city climbs onto its roof",
  "a good interface gets out of the way",
  "select * from kites where string is not null;",
];

export function Typing() {
  const input = useRef<HTMLInputElement>(null);
  const began = useRef(0);
  const [line, setLine] = useState(0);
  const [text, setText] = useState("");
  const [slips, setSlips] = useState(0);
  const [speed, setSpeed] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [best, submit] = useBest("typing");
  const goal = LINES[line];

  const type = (next: string) => {
    if (speed !== null) return;
    if (!text && next) began.current = performance.now();
    if (next.length > text.length) {
      if (next.at(-1) !== goal[next.length - 1]) setSlips((s) => s + 1);
      play("tap");
    }
    setText(next.slice(0, goal.length));
    if (next === goal) {
      const wpm = Math.round(goal.length / 5 / ((performance.now() - began.current) / 60000));
      setSpeed(wpm);
      play(submit(wpm) ? "win" : "match");
    }
  };

  const next = (to: number) => {
    setLine(to);
    setText("");
    setSlips(0);
    setSpeed(null);
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div>
      <div className="relative grid min-h-56 place-content-center bg-[#1b1931] p-6 text-[#ecebf8] sm:p-10">
        <p aria-hidden="true" className="font-pixel text-xl leading-loose break-words sm:text-2xl sm:leading-loose">
          {[...goal].map((c, i) => {
            const typed = i < text.length;
            const right = text[i] === c;
            const here = focused && speed === null && i === text.length;
            return (
              <span
                key={i}
                className={
                  here ? "bg-[#f6c177] text-[#232136]"
                  : !typed ? "text-[#8f8ab5]"
                  : right ? "text-[#f6c177]"
                  : "bg-[#eb6f92] text-[#232136]"
                }
              >
                {c}
              </span>
            );
          })}
        </p>
        <input
          ref={input}
          value={text}
          onChange={(e) => type(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && speed !== null) next((line + 1) % LINES.length);
          }}
          aria-label={`Type this line: ${goal}`}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute inset-0 h-full w-full cursor-text text-base opacity-0"
        />
        {!focused && !text && (
          <p className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-[#b0acd0]">Click here and type the line</p>
        )}
      </div>
      <Foot
        left={speed === null ? `Slips ${slips}` : `${speed} words a minute, ${slips} ${slips === 1 ? "slip" : "slips"}`}
        right={best === null ? "" : `Best ${best}`}
      >
        <button type="button" className="link" onClick={() => next(speed === null ? line : (line + 1) % LINES.length)}>
          {speed === null ? "Start over" : "Next line"}
        </button>
        . I also made{" "}
        <a className="link" href="https://github.com/vyeos/TermType" target="_blank" rel="noreferrer">one for the terminal</a>, in Go.
      </Foot>
    </div>
  );
}
