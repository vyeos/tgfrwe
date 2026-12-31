"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type DragEvent, type PointerEvent, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/apps/shared/icon";

type Point = { x: number; y: number };
type Box = Point & { w: number; h: number };
type View = { scale: number; x: number; y: number };

const ratios: [string, number | "original" | null][] = [
  ["Free", null],
  ["Original", "original"],
  ["1:1", 1],
  ["4:3", 4 / 3],
  ["3:2", 3 / 2],
  ["16:9", 16 / 9],
];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function made(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  [c.width, c.height] = [Math.round(w), Math.round(h)];
  const g = c.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  paint(g);
  return c;
}
const turned = (s: HTMLCanvasElement, way: 1 | -1) =>
  made(s.height, s.width, (g) => {
    g.translate(s.height / 2, s.width / 2);
    g.rotate((way * Math.PI) / 2);
    g.drawImage(s, -s.width / 2, -s.height / 2);
  });
const flipped = (s: HTMLCanvasElement, across: boolean) =>
  made(s.width, s.height, (g) => {
    g.translate(across ? s.width : 0, across ? 0 : s.height);
    g.scale(across ? -1 : 1, across ? 1 : -1);
    g.drawImage(s, 0, 0);
  });
const cropped = (s: HTMLCanvasElement, b: Box) => made(b.w, b.h, (g) => g.drawImage(s, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h));

/** One side of the crop, in pixels: read while the frame moves, or typed. */
function Size({ label, value, set }: { label: string; value: number; set: (v: string) => void }) {
  const [own, setOwn] = useState<string | null>(null);
  return (
    <input
      className="side"
      inputMode="numeric"
      aria-label={label}
      value={own ?? Math.round(value)}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        setOwn(e.target.value.replace(/\D/g, "").slice(0, 5));
        set(e.target.value.replace(/\D/g, ""));
      }}
      onBlur={() => setOwn(null)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}

/**
 * The first screen: a photo, edge to edge, under Still's own tools. At rest it carries the page's words;
 * they step aside once the picture is moved, edited or swapped for the visitor's own. Nothing is uploaded.
 */
export function Viewer({ children }: { children: ReactNode }) {
  const poster = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [steps, setSteps] = useState<HTMLCanvasElement[]>([]);
  const [at, setAt] = useState(0);
  const [name, setName] = useState("kingfisher.jpg");
  const [own, setOwn] = useState(false);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const [laid, setLaid] = useState(0);
  // null: fitted to the window, whatever its size.
  const [view, setView] = useState<View | null>(null);
  const [crop, setCrop] = useState<Box | null>(null);
  const [ratio, setRatio] = useState(0);
  const [tall, setTall] = useState(false);
  const [over, setOver] = useState(false);
  const [trouble, setTrouble] = useState("");
  const picture = steps[at];

  const load = useCallback(async (from: string | Blob, called: string) => {
    try {
      const blob = typeof from === "string" ? await (await fetch(from)).blob() : from;
      const bitmap = await createImageBitmap(blob);
      // Browsers stop at canvases of a certain size; Still does not.
      const k = Math.min(1, 4000 / Math.max(bitmap.width, bitmap.height));
      setSteps([made(bitmap.width * k, bitmap.height * k, (g) => g.drawImage(bitmap, 0, 0, bitmap.width * k, bitmap.height * k))]);
      bitmap.close();
      setAt(0);
      setView(null);
      setCrop(null);
      setName(called);
      setOwn(typeof from !== "string");
      setTrouble("");
    } catch {
      setTrouble("Your browser can’t open this one. Still may.");
      setTimeout(() => setTrouble(""), 4000);
    }
  }, []);

  useEffect(() => {
    // The file the browser chose for the poster is the one the tools work on.
    const img = poster.current!;
    void img.decode().then(() => load(img.currentSrc, "kingfisher.jpg"), () => {});
  }, [load]);

  useLayoutEffect(() => {
    const el = stage.current!;
    const measure = new ResizeObserver(() => {
      setRoom({ w: el.clientWidth, h: el.clientHeight });
      setLaid(poster.current!.clientWidth);
    });
    measure.observe(el);
    return () => measure.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (picture) holder.current!.replaceChildren(picture);
  }, [picture]);

  // The menu and the file's name stand above the picture, the tools below it: one row, or two on a phone.
  const [above, below] = [116, room.w < 700 ? 122 : 74];
  const centre = (room.h + above - below) / 2;
  const fit = picture && room.w ? Math.min((room.w - 24) / picture.width, (room.h - above - below) / picture.height, 1.5) : 1;
  const resting = at === 0 && !own && !view && !crop;
  const now: View = view ?? { scale: fit, x: 0, y: 0 };
  const middle = { x: room.w / 2, y: centre };

  /** Where the picture is before a move: under the words CSS places it, afterwards it is fitted. */
  const start = useCallback((): View => {
    if (!picture || !resting) return { scale: fit, x: 0, y: 0 };
    const [a, b] = [poster.current!.getBoundingClientRect(), stage.current!.getBoundingClientRect()];
    return { scale: a.width / picture.width, x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - centre };
  }, [picture, resting, fit, centre]);

  const held = useCallback(
    (v: View): View => {
      if (!picture) return v;
      const slack = { x: Math.max(0, (picture.width * v.scale - room.w) / 2 + 40), y: Math.max(0, (picture.height * v.scale - room.h) / 2 + 100) };
      return { scale: v.scale, x: clamp(v.x, -slack.x, slack.x), y: clamp(v.y, -slack.y, slack.y) };
    },
    [picture, room],
  );

  const zoom = useCallback(
    (by: number, p?: Point) =>
      setView((v) => {
        const old = v ?? start();
        const scale = clamp(old.scale * by, Math.min(fit, 0.05), 32);
        const [px, py] = p ? [p.x - room.w / 2, p.y - centre] : [0, 0];
        const k = scale / old.scale;
        return held({ scale, x: px - (px - old.x) * k, y: py - (py - old.y) * k });
      }),
    [fit, held, room, start, centre],
  );

  // The wheel scrolls the page; with Ctrl, or a pinch on a trackpad, it zooms at the pointer.
  useEffect(() => {
    const el = stage.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.004)), { x: e.clientX - r.left, y: e.clientY - r.top });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom]);

  const edit = (next: HTMLCanvasElement) => {
    setSteps([...steps.slice(0, at + 1), next].slice(-8));
    setAt(Math.min(at + 1, 7));
    setView(null);
  };
  const back = (to: number) => {
    if (!steps[to]) return;
    setAt(to);
    setView(null);
  };

  // ------------------------------------------------------------------ cropping: the frame is kept in the picture's pixels
  const framed = (on: HTMLCanvasElement, which: number, high: boolean): Box => {
    const [w, h] = [on.width, on.height];
    const r = ratios[which][1];
    let k = r === "original" || r === null ? w / h : r;
    if (r !== null && r !== "original" && high) k = 1 / k;
    const bw = Math.min(w, h * k) * (r === null ? 0.84 : 1);
    const bh = bw / k;
    return { x: (w - bw) / 2, y: (h - bh) / 2, w: bw, h: bh };
  };
  const startCrop = () => {
    if (!picture) return;
    setView(null);
    setRatio(5);
    setTall(false);
    setCrop(framed(picture, 5, false));
  };
  /** Turned or mirrored without leaving the crop, as in the app. */
  const cropOn = (next: HTMLCanvasElement) => {
    edit(next);
    setCrop(framed(next, ratio, tall));
  };
  const typed = (side: "w" | "h", text: string) => {
    const v = Number(text);
    if (!crop || !v) return;
    const c = { x: crop.x + crop.w / 2, y: crop.y + crop.h / 2 };
    const w = side === "w" ? clamp(v, 8, picture.width) : crop.w;
    const h = side === "h" ? clamp(v, 8, picture.height) : crop.h;
    setRatio(0);
    setCrop({ x: clamp(c.x - w / 2, 0, picture.width - w), y: clamp(c.y - h / 2, 0, picture.height - h), w, h });
  };
  const applyCrop = () => {
    if (crop) edit(cropped(picture, crop));
    setCrop(null);
  };

  const drag = useRef<{ from: Point; view?: View; box?: Box; grip?: string } | null>(null);
  const fingers = useRef(new Map<number, Point>());

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const grip = (e.target as HTMLElement).dataset.grip;
    drag.current = { from: { x: e.clientX, y: e.clientY }, view: view ?? start(), box: crop ?? undefined, grip };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const before = fingers.current.get(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size === 2 && before && !crop) {
      const other = [...fingers.current].find(([id]) => id !== e.pointerId)![1];
      const gap = (p: Point) => Math.hypot(p.x - other.x, p.y - other.y);
      const r = stage.current!.getBoundingClientRect();
      zoom(gap({ x: e.clientX, y: e.clientY }) / Math.max(1, gap(before)), { x: (e.clientX + other.x) / 2 - r.left, y: (e.clientY + other.y) / 2 - r.top });
      d.view = undefined;
      return;
    }
    const [dx, dy] = [e.clientX - d.from.x, e.clientY - d.from.y];
    if (!crop || !d.box) {
      // A thumb on the first screen is on its way down the page.
      if (resting && e.pointerType === "touch") return;
      if (d.view && Math.hypot(dx, dy) > 3) setView(held({ ...d.view, x: d.view.x + dx, y: d.view.y + dy }));
      return;
    }
    const [px, py] = [dx / now.scale, dy / now.scale];
    const b = d.box;
    if (d.grip === "move") {
      setCrop({ ...b, x: clamp(b.x + px, 0, picture.width - b.w), y: clamp(b.y + py, 0, picture.height - b.h) });
    } else if (d.grip) {
      const [left, top] = [d.grip.includes("w"), d.grip.includes("n")];
      const k = ratios[ratio][1] === null ? null : b.w / b.h;
      const most = { w: left ? b.x + b.w : picture.width - b.x, h: top ? b.y + b.h : picture.height - b.y };
      let w = /[ew]/.test(d.grip) ? clamp(b.w + (left ? -px : px), 40, most.w) : b.w;
      let h = /[ns]/.test(d.grip) ? clamp(b.h + (top ? -py : py), 40, most.h) : b.h;
      if (k) {
        w = Math.min(w, most.h * k);
        h = w / k;
      }
      setCrop({ x: left ? b.x + b.w - w : b.x, y: top ? b.y + b.h - h : b.y, w, h });
    }
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(e.pointerId);
    if (!fingers.current.size) drag.current = null;
  };

  const save = () => {
    picture.toBlob((b) => {
      if (!b) return;
      const url = URL.createObjectURL(b);
      Object.assign(document.createElement("a"), { href: url, download: name.replace(/\.\w+$/, "") + "-edited.png" }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }, "image/png");
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files[0];
    if (file) void load(file, file.name);
  };

  const keys = (e: React.KeyboardEvent) => {
    if (!picture || (e.target as HTMLElement).tagName === "INPUT") return;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const does: Record<string, () => void> = crop
      ? { enter: applyCrop, escape: () => setCrop(null) }
      : mod
        ? { z: () => back(e.shiftKey ? at + 1 : at - 1), y: () => back(at + 1) }
        : {
            r: () => edit(turned(picture, e.shiftKey ? -1 : 1)),
            h: () => edit(flipped(picture, true)),
            v: () => edit(flipped(picture, false)),
            c: startCrop,
            "=": () => zoom(1.25),
            "+": () => zoom(1.25),
            "-": () => zoom(0.8),
            "0": () => setView(null),
            "1": () => setView(held({ scale: 1, x: 0, y: 0 })),
          };
    if (e.key === "Enter" && (e.target as HTMLElement).tagName === "BUTTON") return;
    if (does[key]) {
      e.preventDefault();
      does[key]();
    }
  };

  const tool = (icon: IconName, label: string, key: string, act: () => void, off = false, on?: boolean) => (
    <button type="button" className="ibtn" aria-label={label} title={key ? `${label}  ${key}` : label} disabled={off || !picture} aria-pressed={on} onClick={act}>
      <Icon name={icon} />
    </button>
  );
  const edited = at > 0;

  return (
    <div className="viewer" data-rest={resting || undefined} onKeyDown={keys} onDragOver={(e) => (e.preventDefault(), setOver(true))} onDragLeave={() => setOver(false)} onDrop={drop} data-over={over || undefined}>
      <div className="viewer-bar" aria-hidden={resting}>
        <span className="name">{name}</span>
        {!crop && steps.length > 1 && (
          <>
            <span className="island">
              {tool("undo", "Undo", "Ctrl Z", () => back(at - 1), !edited)}
              {tool("redo", "Redo", "Ctrl Y", () => back(at + 1), at >= steps.length - 1)}
            </span>
            <button type="button" className="tbtn main" disabled={!edited} onClick={save}>
              Save as…
            </button>
          </>
        )}
        <span className="size">{picture && `${picture.width} × ${picture.height}`}</span>
      </div>
      <div
        ref={stage}
        className="stage"
        tabIndex={0}
        role="application"
        aria-label={`${name}. Drag to move, Ctrl and the wheel to zoom, R to rotate, C to crop.`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={() => !crop && setView(view ? null : held({ scale: 1, x: 0, y: 0 }))}
        data-loose={view ? "" : undefined}
      >
        <img
          ref={poster}
          className="poster"
          src="/projects/still/kingfisher-1600.webp"
          srcSet="/projects/still/kingfisher-1600.webp 1600w, /projects/still/kingfisher.webp 3600w"
          sizes="(min-width: 800px) and (min-aspect-ratio: 6/5) max(100vw, 151vh), max(100vh, 135vw)"
          width={3600}
          height={2384}
          alt="A kingfisher on a branch covered in yellow lichen"
          fetchPriority="high"
          draggable={false}
        />
        <div
          ref={holder}
          hidden={resting}
          className="picture"
          data-crisp={now.scale > 3 || undefined}
          style={picture && { width: picture.width, height: picture.height, transform: `translate(${middle.x + now.x}px, ${middle.y + now.y}px) scale(${now.scale}) translate(-50%, -50%)` }}
        />
        {crop && (
          <div
            className="frame"
            data-grip="move"
            style={{
              left: middle.x + (crop.x - picture.width / 2) * now.scale,
              top: middle.y + (crop.y - picture.height / 2) * now.scale,
              width: crop.w * now.scale,
              height: crop.h * now.scale,
            }}
          >
            {["nw", "ne", "sw", "se", "n", "s", "w", "e"].map((g) => (
              <i key={g} data-grip={g} className={g} />
            ))}
          </div>
        )}
        {trouble && (
          <p className="trouble" role="status">
            {trouble}
          </p>
        )}
      </div>
      <div className="words">{children}</div>
      <div className="tools" role="toolbar" aria-label="Picture">
        {crop ? (
          <>
            <div className="island">
              {tool("rotate", "Rotate right", "", () => cropOn(turned(picture, 1)))}
              {tool("flip-h", "Mirror", "", () => cropOn(flipped(picture, true)))}
            </div>
            <div className="island">
              {ratios.map(([label], i) => (
                <button
                  key={label}
                  type="button"
                  className="tbtn"
                  aria-pressed={ratio === i}
                  onClick={() => {
                    setRatio(i);
                    setCrop(framed(picture, i, tall));
                  }}
                >
                  {label}
                </button>
              ))}
              {tool("swap", "Portrait or landscape", "", () => {
                setTall(!tall);
                setCrop(framed(picture, ratio, !tall));
              })}
            </div>
            <div className="island exact">
              <Size label="Width" value={crop.w} set={(v) => typed("w", v)} /> × <Size label="Height" value={crop.h} set={(v) => typed("h", v)} />
              <button type="button" className="tbtn" onClick={() => setCrop(framed(picture, ratio, tall))}>
                Reset
              </button>
            </div>
            <div className="island">
              <button type="button" className="tbtn" onClick={() => setCrop(null)}>
                Cancel
              </button>
              <button type="button" className="tbtn main" onClick={applyCrop}>
                Apply
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="island">
              {tool("rotate-ccw", "Rotate left", "Shift R", () => edit(turned(picture, -1)))}
              {tool("rotate", "Rotate right", "R", () => edit(turned(picture, 1)))}
              {tool("flip-h", "Mirror", "H", () => edit(flipped(picture, true)))}
              {tool("flip-v", "Flip upside down", "V", () => edit(flipped(picture, false)))}
              {tool("crop", "Crop", "C", startCrop)}
            </div>
            <div className="island zooms">
              {tool("zoom-out", "Zoom out", "-", () => zoom(0.8))}
              <span className="percent">{Math.round((resting && picture ? laid / picture.width : now.scale) * 100)}%</span>
              {tool("zoom-in", "Zoom in", "=", () => zoom(1.25))}
              {tool("actual-size", "Actual size", "1", () => setView(held({ scale: 1, x: 0, y: 0 })))}
              {tool("fit", "Fit", "0", () => setView(null), false, !view)}
            </div>
            <label className="island own" title="Open a picture of your own. It stays in your browser.">
              <span className="tbtn">
                <Icon name="folder" /> <span>Open yours</span>
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void load(file, file.name);
                  e.target.value = "";
                }}
              />
            </label>
          </>
        )}
      </div>
    </div>
  );
}
