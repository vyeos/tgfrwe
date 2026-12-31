"use client";

import { useEffect, useState } from "react";

const rows: [string, number?, string?][][] = [
  [["Esc", 1.3], ["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-"], ["="], ["⌫", 1.5]],
  [["Tab", 1.6], ["Q"], ["W"], ["E"], ["R"], ["T"], ["Y"], ["U"], ["I"], ["O"], ["P"], ["["], ["]"], ["\\", 1.2]],
  [["Caps", 1.9], ["A"], ["S"], ["D"], ["F"], ["G"], ["H"], ["J"], ["K"], ["L"], [";"], ["'"], ["Enter", 1.9]],
  [["Shift", 2.4], ["Z"], ["X"], ["C"], ["V"], ["B"], ["N"], ["M"], [","], ["."], ["/"], ["↑"], ["End", 1.4]],
  [["Ctrl", 1.6], ["Win", 1.2], ["Alt", 1.2], ["Space", 6.4], ["Home", 1.4], ["←"], ["↓"], ["→"]],
];
const codes: Record<string, string> = { Escape: "Esc", Minus: "-", Equal: "=", Backspace: "⌫", Tab: "Tab", BracketLeft: "[", BracketRight: "]", Backslash: "\\", CapsLock: "Caps", Semicolon: ";", Quote: "'", Enter: "Enter", ShiftLeft: "Shift", ShiftRight: "Shift", Comma: ",", Period: ".", Slash: "/", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", ControlLeft: "Ctrl", ControlRight: "Ctrl", AltLeft: "Alt", AltRight: "Alt", Space: "Space", Home: "Home", End: "End", MetaLeft: "Win" };

const does: [string, string[]][] = [
  ["Find", ["Ctrl", "F"]],
  ["Open a file", ["Ctrl", "O"]],
  ["New tab", ["Ctrl", "T"]],
  ["Next tab", ["Ctrl", "Tab"]],
  ["Go to a page", ["Ctrl", "G"]],
  ["Back after a jump", ["Alt", "←"]],
  ["Copy an area", ["Ctrl", "Shift", "C"]],
  ["Fit the page", ["Ctrl", "0"]],
  ["Zoom in", ["Ctrl", "="]],
  ["Next screen", ["Space"]],
  ["Print", ["Ctrl", "P"]],
  ["Sidebar", ["Ctrl", "B"]],
  ["Full screen", ["F"]],
  ["Every key", ["Shift", "/"]],
];

/** A keyboard that shows where each of Leaf's keys is, and lights up under your own fingers. */
export function Keyboard() {
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState<string[]>([]);
  useEffect(() => {
    const name = (e: KeyboardEvent) => codes[e.code] ?? e.code.replace(/^(Key|Digit)/, "");
    const down = (e: KeyboardEvent) => setHeld((h) => [...new Set([...h, name(e)])]);
    const up = (e: KeyboardEvent) => setHeld((h) => h.filter((k) => k !== name(e)));
    const none = () => setHeld([]);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", none);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", none);
    };
  }, []);
  const lit = held.length ? held : does[on][1];
  const known = held.length ? does.find(([, k]) => k.length === held.length && k.every((x) => held.includes(x)))?.[0] : does[on][0];
  return (
    <>
      <div className="board" aria-hidden>
        {rows.map((r, i) => (
          <div key={i}>
            {r.map(([k, w = 1]) => (
              <span key={k} style={{ flexGrow: w }} data-on={lit.includes(k) || undefined} data-word={k.length > 1 || undefined}>
                {k === "Space" ? "" : k}
              </span>
            ))}
          </div>
        ))}
        <p>{known ?? "Not one of Leaf’s"}</p>
      </div>
      <ul className="does">
        {does.map(([what, k], i) => (
          <li key={what}>
            <button type="button" aria-pressed={i === on} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
              {what}
              <span>
                {k.map((x) => (
                  <kbd key={x}>{x}</kbd>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
