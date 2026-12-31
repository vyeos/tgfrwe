"use client";

import { Icon } from "@/components/apps/shared/icon";
import { looks, walls } from "./looks";
import { useShell, type Edge } from "./shell";

export function SearchButton({ text = "", children }: { text?: string; children: React.ReactNode }) {
  const { search } = useShell();
  return (
    <button type="button" className="btn" onClick={() => search(text)}>
      {children}
    </button>
  );
}

/** The whole page changes: colours, letters, corners and the photograph behind it. */
export function Looks() {
  const { look, setLook, setWall } = useShell();
  const drawn = look.id === "wallpaper" ? `wall-${look.photo}` : look.id;
  return (
    <div className="stage">
      <div className="stage-words">
        <h2>Ten looks</h2>
        <p className="lead">Colours, letters, corners and glass, changed together. Pick one and this whole page wears it, down to the photo behind it.</p>
        <p className="stage-name" role="status">
          <strong>{look.name}</strong>
          {look.about}
        </p>
      </div>
      <img className="stage-centre" src={`/projects/hull/ui/control-${drawn}.webp`} width={756} height={814} alt={`Hull’s control centre in the ${look.name} look`} />
      <div className="reel-of-looks" role="group" aria-label="Looks">
        {looks.map((l) => (
          <button key={l.id} type="button" aria-pressed={l.id === look.id} onClick={() => setLook(l.id)} style={{ backgroundImage: `url(/projects/hull/photos/${l.photo}-240.webp)` }}>
            <span style={{ background: l.bg, color: l.fg, borderRadius: { sharp: 0, soft: 7, round: 99 }[l.corners], fontFamily: l.font && `${l.font} var(--font-ui)` }}>
              <i style={{ background: l.accent, borderRadius: l.corners === "sharp" ? 0 : 99 }} />
              {l.name}
            </span>
          </button>
        ))}
      </div>
      <div className="walls">
        <p>
          <strong>Or let the wallpaper decide.</strong> Hull takes its colours from the picture. These are what it makes of six photos.
        </p>
        <div role="group" aria-label="Wallpapers">
          {walls.map((w) => (
            <button key={w.photo} type="button" aria-label={w.name} title={w.name} aria-pressed={look.id === "wallpaper" && look.photo === w.photo} onClick={() => setWall(w.photo)}>
              <img src={`/projects/hull/photos/${w.photo}-240.webp`} width={240} height={150} alt="" loading="lazy" />
              <i style={{ background: w.accent }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const examples: [string, string][] = [
  ["re", "Apps and commands by a few letters"],
  ["=19.99*12", "Sums as you type them"],
  ["timer 25 tea", "A timer that runs on the island"],
  ["#ember", "A whole new look"],
  ["> dock", "Hull’s own commands"],
];
export function Examples() {
  const { search } = useShell();
  return (
    <ul className="examples">
      {examples.map(([t, about]) => (
        <li key={t}>
          <button type="button" onClick={() => search(t)}>
            <code>{t}</code>
            <span>{about}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const edges: Edge[] = ["left", "top", "bottom", "right"];
export function Edges() {
  const { edge, setEdge } = useShell();
  return (
    <div className="edges" role="group" aria-label="Where the dock sits">
      {edges.map((e) => (
        <button key={e} type="button" aria-pressed={e === edge} onClick={() => setEdge(e)}>
          <i className={e} aria-hidden />
          {e[0].toUpperCase() + e.slice(1)}
        </button>
      ))}
    </div>
  );
}

export function Commands() {
  const { setLook, setEdge, startTimer, notify } = useShell();
  const all: [string, () => void][] = [
    ["hull theme harbour", () => setLook("harbour")],
    ["hull set dock.edge left", () => setEdge("left")],
    ["hull timer 25 tea", () => startTimer(25, "Tea")],
    ['hull notify "Build finished" "0 errors"', () => notify({ title: "Build finished", body: "0 errors" })],
  ];
  return (
    <ul className="commands">
      {all.map(([c, run]) => (
        <li key={c}>
          <code>{c}</code>
          <button type="button" className="btn btn-small" onClick={run} aria-label={`Run ${c} on this page`}>
            <Icon name="play" size={13} /> Run
          </button>
        </li>
      ))}
    </ul>
  );
}
