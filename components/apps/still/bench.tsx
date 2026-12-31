"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/apps/shared/icon";

/** True once the element has been well on the screen. */
function useSeen<T extends HTMLElement>(share = 0.5) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      o.disconnect();
    }, { threshold: share });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [share]);
  return [ref, seen] as const;
}

function Label({ title, keys, children }: { title: string; keys?: string[]; children: ReactNode }) {
  return (
    <div className="placard">
      <strong>{title}</strong>
      <p>{children}</p>
      {keys && (
        <p className="keys">
          {keys.map((k) => (
            <kbd key={k}>{k}</kbd>
          ))}
        </p>
      )}
    </div>
  );
}

const [CW, CH] = [4924, 3262];
const cuts: { name: string; k: number; x: number; y: number; s: number }[] = [
  { name: "16:9", k: 16 / 9, x: 0.42, y: 0.62, s: 0.84 },
  { name: "1:1", k: 1, x: 0.3, y: 0.66, s: 0.52 },
  { name: "3:2", k: 1.5, x: 0.5, y: 0.5, s: 0.94 },
  { name: "4:3", k: 4 / 3, x: 0.62, y: 0.44, s: 0.6 },
  { name: "3:4", k: 3 / 4, x: 0.27, y: 0.52, s: 0.44 },
];
function Crop() {
  const [ref, seen] = useSeen<HTMLLIElement>(0.4);
  const [at, setAt] = useState(0);
  const [own, setOwn] = useState(false);
  useEffect(() => {
    if (!seen || own || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % cuts.length), 2300);
    return () => clearInterval(t);
  }, [seen, own]);
  const c = cuts[at];
  const w = Math.round(CW * c.s);
  const h = Math.round(w / c.k);
  const [fw, fh] = [c.s * 100, (h / CH) * 100];
  const left = Math.min(100 - fw, Math.max(0, c.x * 100 - fw / 2));
  const top = Math.min(100 - fh, Math.max(0, c.y * 100 - fh / 2));
  return (
    <li ref={ref} className="tile crop-tile">
      <div className="cut-photo">
        <img src="/projects/still/photos/canoe-1920.webp" srcSet="/projects/still/photos/canoe-960.webp 960w, /projects/still/photos/canoe-1920.webp 1920w" sizes="(min-width: 1000px) 58vw, 100vw" width={1920} height={1272} alt="A red canoe on a jetty in a misty mountain lake" loading="lazy" />
        <div className="cut-frame" style={{ left: `${left}%`, top: `${top}%`, width: `${fw}%`, height: `${fh}%` }}>
          {["nw", "ne", "sw", "se"].map((g) => (
            <i key={g} className={g} />
          ))}
        </div>
        <div className="island" role="group" aria-label="Aspect ratio">
          {cuts.map((x, i) => (
            <button
              key={x.name}
              type="button"
              className="tbtn"
              aria-pressed={i === at}
              onClick={() => {
                setOwn(true);
                setAt(i);
              }}
            >
              {x.name}
            </button>
          ))}
          <span className="percent">
            {w} × {h}
          </span>
        </div>
      </div>
      <Label title="Crop to the pixel" keys={["C", "A", "X", "S"]}>
        By ratio, by hand, or type the width and height. Turn and mirror without leaving the frame.
      </Label>
    </li>
  );
}

const N = 8;
function Turn() {
  const [ref, seen] = useSeen<HTMLLIElement>(0.6);
  const [turns, setTurns] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => setTurns((n) => n || 1), 500);
    return () => clearTimeout(t);
  }, [seen]);
  const q = ((turns % 4) + 4) % 4;
  return (
    <li ref={ref} className="tile turn-tile">
      <button type="button" className="blocks" onClick={() => setTurns(turns + 1)} aria-label="Turn the picture a quarter to the right">
        {Array.from({ length: N * N }, (_, i) => {
          const [r, c] = [Math.floor(i / N), i % N];
          const [nr, nc] = [[r, c], [c, N - 1 - r], [N - 1 - r, N - 1 - c], [N - 1 - c, r]][q];
          return (
            <i
              key={i}
              style={
                {
                  "--x": nc,
                  "--y": nr,
                  "--turn": `${turns * 90}deg`,
                  backgroundPosition: `${(c / (N - 1)) * 100}% ${(r / (N - 1)) * 100}%`,
                  transitionDelay: `${(r + c) * 22}ms`,
                } as CSSProperties
              }
            />
          );
        })}
        <span className="island">
          <Icon name="rotate" /> <b>Turn it</b>
        </span>
      </button>
      <Label title="Turned, not recompressed" keys={["R", "Shift R", "H", "V"]}>
        A JPEG is made of small blocks. For most photos Still moves and turns the blocks and leaves what is in them alone, so nothing is lost.
      </Label>
    </li>
  );
}

const past = [
  { name: "Opened", text: "As it came off the camera." },
  { name: "Turned", text: "The file has not been touched." },
  { name: "Mirrored", text: "It still has not." },
  { name: "Cropped", text: "Nor now. Undo goes all the way back." },
  { name: "Saved", text: "Written. The first version is in the Recycle Bin, and undo still works." },
];
function Past() {
  const [at, setAt] = useState(3);
  return (
    <li className="tile past-tile">
      <div className="past-stage" data-at={at}>
        <img src="/projects/still/photos/flamingo-960.webp" width={960} height={639} alt="A flamingo splashing through blue water" loading="lazy" />
      </div>
      <div className="past-line">
        <input type="range" min={0} max={past.length - 1} step={1} value={at} aria-label="Steps of the edit" aria-valuetext={past[at].name} onChange={(e) => setAt(Number(e.target.value))} style={{ "--v": `${(at / (past.length - 1)) * 100}%` } as CSSProperties} />
        <ol aria-hidden>
          {past.map((p, i) => (
            <li key={p.name} data-now={i === at || undefined} onClick={() => setAt(i)}>
              {p.name}
            </li>
          ))}
        </ol>
        <p role="status">{past[at].text}</p>
      </div>
      <Label title="Nothing touches the file until you save" keys={["Ctrl Z", "Ctrl Y", "Ctrl S"]}>
        Drag along the steps of an edit. Undo goes back to the original, even after a save.
      </Label>
    </li>
  );
}

const sheets = ["autumn", "horse", "water", "moraine"];
function Paper() {
  const [ref, seen] = useSeen<HTMLLIElement>(0.5);
  return (
    <li ref={ref} className="tile paper-tile" data-open={seen || undefined}>
      <div className="sheets" aria-hidden>
        {sheets.map((s, i) => (
          <span key={s} style={{ "--i": i } as CSSProperties}>
            <img src={`/projects/still/photos/${s}-960.webp`} alt="" loading="lazy" />
            <b>{i + 1}</b>
          </span>
        ))}
      </div>
      <Label title="A stack of photos, one PDF" keys={["Ctrl Shift P"]}>
        Photographed notes, receipts, a set of prints: each lands on an A4 page of its own, in order of name, and the file stays small enough to send.
      </Label>
    </li>
  );
}

function Plays() {
  const film = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = film.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const o = new IntersectionObserver(([e]) => (e.isIntersecting && !calm ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.4 });
    o.observe(v);
    return () => o.disconnect();
  }, []);
  return (
    <li className="tile plays-tile">
      <video ref={film} src="/projects/still/photos/aurora-loop.mp4" poster="/projects/still/photos/aurora-loop.webp" muted loop playsInline preload="none" disablePictureInPicture aria-label="The aurora from orbit" onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      <button type="button" className="island" onClick={() => (on ? film.current!.pause() : void film.current!.play())} aria-label={on ? "Pause" : "Play"}>
        <Icon name={on ? "pause" : "play"} />
      </button>
      <Label title="Moving pictures move" keys={["Space"]}>
        GIF, WebP and APNG play as they should, and Space holds a frame.
      </Label>
    </li>
  );
}

function Clear() {
  const [squares, setSquares] = useState(true);
  return (
    <li className="tile clear-tile" data-squares={squares || undefined}>
      <img src="/projects/still/photos/bird-cut.webp" width={640} height={616} alt="The kingfisher cut out of its photo, with nothing behind it" loading="lazy" />
      <button type="button" className="island" aria-pressed={squares} onClick={() => setSquares(!squares)}>
        Squares {squares ? "on" : "off"}
      </button>
      <Label title="See what is see-through">Transparent pictures stand on quiet squares. Or on nothing, if you prefer.</Label>
    </li>
  );
}

const formats = ["PNG", "JPEG", "HEIC", "AVIF", "WebP", "GIF", "TIFF", "BMP", "ICO"];
const about: Record<string, string> = {
  HEIC: "Read by your system’s own decoder: macOS has one, Windows gets it from the Microsoft Store. Still says so when it is missing.",
  AVIF: "Needs nothing installed.",
  JPEG: "Camera rotation and colour profile applied. The screen-size version shows first, the full one when you zoom.",
  PNG: "Animated ones play. A 50-megapixel one opens in 105 MB at most.",
  WebP: "Still or moving, with transparency.",
  GIF: "Plays. Space pauses.",
  TIFF: "Large ones open without being held in memory in full.",
  BMP: "Yes, still.",
  ICO: "The picture inside an app’s icon.",
};
function Formats() {
  const [on, setOn] = useState("HEIC");
  return (
    <li className="tile formats-tile">
      <div role="group" aria-label="Formats">
        {formats.map((f) => (
          <button key={f} type="button" aria-pressed={f === on} onClick={() => setOn(f)} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(f)}>
            {f}
          </button>
        ))}
      </div>
      <p role="status">{about[on]}</p>
    </li>
  );
}

export function Bench() {
  return (
    <ul className="bench">
      <Crop />
      <Turn />
      <Past />
      <Paper />
      <Plays />
      <Clear />
      <Formats />
    </ul>
  );
}
