"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { shouts as SHOUTS } from "@/data/site";
import { Scene } from "@/lib/scene";
import { play } from "@/lib/sound";
import { useBest } from "@/lib/store";
import { toggleMode, useMode } from "@/lib/theme";

const ROUND = 30;
/** Every shout once, in a new order each time, before any comes round again. */
function* shuffled(): Generator<(typeof SHOUTS)[number], never> {
  yield SHOUTS[0];
  let last = SHOUTS[0];
  while (true) {
    const bag = SHOUTS.map((shout) => ({ shout, at: Math.random() })).sort((a, b) => a.at - b.at).map((x) => x.shout);
    if (bag[0] === last) bag.push(bag.shift()!);
    yield* bag;
    last = bag.at(-1)!;
  }
}

const ARROWS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

export function Riverfront() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shouts = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const mode = useMode();
  const [cuts, setCuts] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const [heard, setHeard] = useState(SHOUTS[0]);
  const [result, setResult] = useState("");
  const [light, setLight] = useState<{ x: number; y: number } | null>(null);
  const [best, submit] = useBest("kites");
  const score = useRef(0);

  useEffect(() => {
    const wrap = box.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const calls = shuffled();
    const s = new Scene(canvas.current!, {
      onCut(x, y) {
        score.current++;
        setCuts(score.current);
        play("cut");
        const call = calls.next().value;
        setHeard(call);
        const shout = document.createElement("span");
        shout.className = "shout";
        shout.textContent = call.say;
        shout.style.left = `${Math.max(100, Math.min(x, wrap.clientWidth - 100))}px`;
        shout.style.top = `${y}px`;
        shout.onanimationend = () => shout.remove();
        window.setTimeout(() => shout.remove(), 1500);
        shouts.current?.append(shout);
      },
    });
    scene.current = s;
    s.setMode(document.documentElement.dataset.theme === "day" ? "day" : "night");

    const fit = () => {
      const w = wrap.clientWidth;
      // The kite flyer stands at the left edge of the text column.
      s.resize(w, wrap.clientHeight, Math.max(26, (w - 1168) / 2 + 24));
      setLight(s.light);
    };
    fit();
    const sized = new ResizeObserver(fit);
    sized.observe(wrap);

    let visible = true;
    const pace = () => (visible && !document.hidden && (!calm || wrap.dataset.playing) ? s.start() : s.stop());
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      pace();
    });
    seen.observe(wrap);
    document.addEventListener("visibilitychange", pace);
    wrap.addEventListener("pace", pace);

    let typed = "";
    const secret = (e: KeyboardEvent) => {
      if (e.key.length !== 1 || (e.target as HTMLElement).tagName === "INPUT") return;
      typed = (typed + e.key.toLowerCase()).slice(-5);
      if (typed === "vyeos" && !calm) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        s.celebrate();
        play("win");
      }
    };
    window.addEventListener("keydown", secret);

    return () => {
      s.stop();
      sized.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", pace);
      wrap.removeEventListener("pace", pace);
      window.removeEventListener("keydown", secret);
    };
  }, []);

  useEffect(() => scene.current?.setMode(mode), [mode]);

  const pace = (playing: boolean) => {
    const wrap = box.current!;
    if (playing) wrap.dataset.playing = "1";
    else delete wrap.dataset.playing;
    wrap.dispatchEvent(new Event("pace"));
  };

  const begin = () => {
    score.current = 0;
    setCuts(0);
    setResult("");
    setLeft(ROUND);
    scene.current?.setBusy(true);
    pace(true);
    canvas.current?.focus({ preventScroll: true });
  };

  const finish = useCallback(() => {
    const won = submit(score.current);
    setLeft(null);
    setResult(`${score.current} cut in ${ROUND} seconds${won ? ", a new best!" : "."}`);
    scene.current?.setBusy(false);
    if (won) scene.current?.celebrate();
    play(won ? "win" : "lose");
    window.setTimeout(() => pace(false), 1500);
  }, [submit]);

  useEffect(() => {
    if (left === null) return;
    const id = window.setTimeout(() => (left <= 1 ? finish() : setLeft(left - 1)), 1000);
    return () => clearTimeout(id);
  }, [left, finish]);

  const aim = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    scene.current?.aimAt(e.clientX - r.left, e.clientY - r.top);
  };

  return (
    <div>
      <div ref={box} id="kites" className="relative h-[clamp(210px,30svh,300px)] sm:h-[clamp(240px,34svh,380px)] overflow-hidden">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="application"
          aria-label="Ahmedabad's riverfront in pixels, with kites. Use the arrow keys to fly the gold kite into the others."
          className="pixelated block touch-pan-y outline-none focus-visible:shadow-[inset_0_0_0_4px_var(--gold)]"
          onPointerMove={aim}
          onPointerDown={aim}
          onPointerLeave={() => scene.current?.release()}
          onKeyDown={(e) => {
            if (!ARROWS.includes(e.key)) return;
            e.preventDefault();
            scene.current?.key(e.key, true);
          }}
          onKeyUp={(e) => scene.current?.key(e.key, false)}
          onBlur={() => ARROWS.forEach((k) => scene.current?.key(k, false))}
        />
        <div ref={shouts} aria-hidden="true" className="pointer-events-none absolute inset-0" />
        {light && (
          <button
            type="button"
            onClick={() => {
              play("tap");
              toggleMode();
            }}
            title={mode === "night" ? "Bring up the sun" : "Bring out the moon"}
            aria-label={mode === "night" ? "Switch to day" : "Switch to night"}
            className="absolute size-16 -translate-1/2 cursor-pointer rounded-full"
            style={{ left: light.x, top: light.y }}
          />
        )}
      </div>
      <div className="column flex min-h-12 items-center justify-between gap-x-6 gap-y-2 pt-2 text-sm text-soft">
        <p aria-live="polite">
          {left !== null ? (
            <span className="font-pixel text-base text-ink">
              {left} s left, {cuts} cut
            </span>
          ) : (
            result || (cuts > 0 ? `${cuts} cut. “${heard.say.replace(/!$/, "")}”: ${heard.means}` : "Cut the other kites with the gold one.")
          )}
        </p>
        <div className="flex shrink-0 items-center gap-4">
          {best !== null && <span>Best {best}</span>}
          {left === null && (
            <button type="button" onClick={begin} className="btn btn-quiet btn-small">
              {result ? "Play again" : "Play 30 s"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
