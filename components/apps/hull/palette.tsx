"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { apps, latest, page, repo } from "@/components/apps/shared/apps";
import { Icon, type IconName } from "@/components/apps/shared/icon";
import { looks } from "./looks";
import { sum } from "./maths";
import { useShell, type Edge } from "./shell";

type Item = { name: string; kind: string; icon?: IconName; image?: string; about?: string; keys?: string; run: () => void | string };

const prefixes: [string, string][] = [
  [">", "Commands"],
  ["#", "Looks"],
  ["=", "Sums"],
  ["@", "Parts of this page"],
];
const go = (to: string) => () => void (location.href = to);

/** Hull's search box. What it finds here is this page, the apps and Hull's looks, and all of it runs. */
export function Palette({ start, close }: { start: string; close: () => void }) {
  const shell = useShell();
  const [text, setText] = useState(start);
  const [on, setOn] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = field.current!;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  const everything = useMemo<Item[]>(() => {
    const edge = (e: Edge, icon: IconName): Item => ({ name: `Dock at the ${e}`, kind: "Command", icon, run: () => shell.setEdge(e) });
    return [
      { name: "Download Hull", kind: "Command", icon: "update", run: go(latest("hull", "hull-windows-x64-setup.exe")) },
      { name: "Rudra Patel’s projects", kind: "Page", icon: "page-text", run: go("/projects") },
      { name: "Hull on GitHub", kind: "Web", icon: "page-text", run: go(repo("hull")) },
      ...(["reel", "leaf", "still"] as const).map((a) => ({ name: apps[a].name, about: apps[a].what, kind: "App", image: `/projects/family/${a}.webp`, run: go(page(a)) })),
      { name: "Control centre", kind: "Command", icon: "settings", run: shell.control },
      edge("bottom", "down"),
      edge("left", "prev"),
      edge("right", "next"),
      edge("top", "up"),
      { name: "Timer, 1 minute", kind: "Command", icon: "speed", about: "or type: timer 25 tea", run: () => shell.startTimer(1, "Timer") },
      ...[
        ["The tour", "tour"],
        ["Ten looks", "looks"],
        ["Small tools", "tools"],
        ["Sizes and memory", "numbers"],
        ["Install and leave", "install"],
      ].map(([name, id]) => ({ name, kind: "Page", icon: "page-text" as const, run: go(`#${id}`) })),
      ...looks.map((l) => ({ name: l.name, about: l.about, kind: "Look", icon: "look" as const, run: () => shell.setLook(l.id) })),
    ];
  }, [shell]);

  const found = useMemo<Item[]>(() => {
    const t = text.trim();
    if (t === "?") return prefixes.map(([p, name]) => ({ name, about: p, kind: "Prefix", icon: "search", run: () => p }));
    const timer = t.match(/^timer\s+(\d+(?:\.\d+)?)\s*(?:m|min|minutes)?\s*(.*)$/i);
    if (timer && Number(timer[1]) > 0 && Number(timer[1]) <= 600) {
      const name = timer[2] ? timer[2][0].toUpperCase() + timer[2].slice(1) : "Timer";
      return [{ name: `${name}, ${timer[1]} min`, about: "Shows on the island", kind: "Timer", icon: "speed", run: () => shell.startTimer(Number(timer[1]), name) }];
    }
    const maths = t.startsWith("=") || /^[\d(.-][\d\s.+\-*/%^()×÷]*[+\-*/%^×÷][\d\s.+\-*/%^()×÷]*$/.test(t) ? sum(t.replace(/^=/, "")) : null;
    const answer: Item[] = maths === null ? [] : [{ name: maths.toLocaleString("en-US", { maximumFractionDigits: 10 }), about: "Enter copies it", kind: "Sum", icon: "check", run: () => void navigator.clipboard?.writeText(String(maths)).catch(() => {}) }];
    if (t.startsWith("=")) return answer;
    const only = { ">": ["Command"], "#": ["Look"], "@": ["Page"] }[t[0]];
    const words = (only ? t.slice(1) : t).trim().toLowerCase();
    const score = (i: Item) => {
      const n = i.name.toLowerCase();
      if (!words) return 1;
      if (n.startsWith(words)) return 4;
      if (n.split(/[\s,]+/).some((w) => w.startsWith(words))) return 3;
      if (n.includes(words)) return 2;
      return i.about?.toLowerCase().includes(words) ? 1 : 0;
    };
    const rest = everything
      .filter((i) => !only || only.includes(i.kind))
      .map((i) => [score(i), i] as const)
      .filter(([s]) => s)
      .sort((a, b) => b[0] - a[0])
      .map(([, i]) => i);
    return [...answer, ...rest].slice(0, only ? 12 : 9);
  }, [text, everything, shell]);

  const run = (i?: Item) => {
    if (!i) return;
    const more = i.run();
    if (typeof more === "string") {
      setText(more);
      setOn(0);
      field.current?.focus();
    } else close();
  };
  const move = (by: number) => {
    const next = (on + by + found.length) % Math.max(1, found.length);
    setOn(next);
    list.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="over" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-modal aria-label="Search">
        <div className="ask">
          <Icon name="search" size={20} />
          <input
            ref={field}
            value={text}
            role="combobox"
            aria-expanded
            aria-controls="found"
            aria-activedescendant={found[on] ? `found-${on}` : undefined}
            aria-label="Search apps, commands, looks and sums"
            placeholder="Search apps, commands, looks and sums"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setText(e.target.value);
              setOn(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") move(1);
              else if (e.key === "ArrowUp") move(-1);
              else if (e.key === "Enter") run(found[on]);
              else if (e.key === "Escape") close();
              else if (e.key !== "Tab") return;
              e.preventDefault();
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul id="found" role="listbox" ref={list}>
          {found.map((i, n) => (
            <li key={i.kind + i.name} id={`found-${n}`} role="option" aria-selected={n === on} onPointerMove={() => n !== on && setOn(n)} onClick={() => run(i)}>
              <span className="badge">{i.image ? <img src={i.image} alt="" width={26} height={26} /> : <Icon name={i.icon!} />}</span>
              <span className="found-name">{i.name}</span>
              <span className="found-about">{i.about}</span>
              <span className="found-kind">{i.kind}</span>
            </li>
          ))}
          {!found.length && <li className="none">Nothing here by that name</li>}
        </ul>
        <p className="foot">
          <kbd>↑↓</kbd> Move <kbd>↵</kbd> Open <kbd>?</kbd> Prefixes
        </p>
      </div>
    </div>
  );
}
