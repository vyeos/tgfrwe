"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as Key, type PointerEvent } from "react";
import { Icon } from "@/components/apps/shared/icon";

/** The page is a film of two minutes at 30 pictures a second, and scrolling is seeking. */
const LENGTH = 120;
const FPS = 30;
const speeds = [0.25, 0.5, 1, 1.5, 2, 3];
const LONGEST = 20;

export type Chapter = { id: string; name: string };

const code = (s: number) => {
  const f = Math.floor(s * FPS + 0.01);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(f / FPS / 60)}:${two(Math.floor(f / FPS) % 60)}:${two(f % FPS)}`;
};
const room = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
const seek = (s: number) => scrollTo({ top: (Math.min(LENGTH, Math.max(0, s)) / LENGTH) * room(), behavior: "instant" });
const clock = () => (Math.min(room(), Math.max(0, scrollY)) / room()) * LENGTH;

type Clip = { a: number; b: number };

const heard = (el: EventTarget, what: string) => new Promise((done) => el.addEventListener(what, done, { once: true }));

export function Player({ chapters }: { chapters: Chapter[] }) {
  const screen = useRef<HTMLVideoElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const rolling = useRef(false);
  const bar = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [clip, setClip] = useState<Clip | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const [still, setStill] = useState(false);

  // ------------------------------------------------------------------ the picture follows the scroll position
  useEffect(() => {
    const video = screen.current!;
    let asked = 0;
    const paint = () => {
      asked = 0;
      const s = clock();
      // One seek at a time: the next place is asked for when the last one is on the screen.
      if (!rolling.current && video.readyState && !video.seeking) {
        const to = Math.min(LENGTH - 0.05, (Math.floor(s * FPS + 0.01) + 0.5) / FPS);
        if (Math.abs(video.currentTime - to) > 0.5 / FPS) video.currentTime = to;
      }
      // Bright behind the title, dim behind what is to be read.
      const first = Math.min(1, scrollY / (innerHeight * 0.7));
      const last = Math.min(1, Math.max(0, (room() - scrollY) / (innerHeight * 0.9)));
      shade.current!.style.opacity = String(first * (0.86 + 0.14 * last));
      time.current!.textContent = code(s);
      bar.current!.style.setProperty("--at", String(s / LENGTH));
      bar.current!.setAttribute("aria-valuenow", s.toFixed(1));
      bar.current!.setAttribute("aria-valuetext", code(s));
    };
    const later = () => (asked ||= requestAnimationFrame(paint));
    const fit = () => {
      setMarks(chapters.map((c) => Math.min(1, ((document.getElementById(c.id)?.getBoundingClientRect().top ?? 0) + scrollY) / room())));
      later();
    };
    video.src = innerWidth * devicePixelRatio > 1200 ? "/projects/reel/film/day-1920.mp4" : "/projects/reel/film/day-960.mp4";
    video.addEventListener("loadeddata", later);
    video.addEventListener("seeked", later);
    fit();
    const grown = new ResizeObserver(fit);
    grown.observe(document.body);
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(asked);
      grown.disconnect();
      video.removeEventListener("loadeddata", later);
      video.removeEventListener("seeked", later);
      removeEventListener("scroll", later);
      removeEventListener("resize", fit);
    };
  }, [chapters]);

  // ------------------------------------------------------------------ playing: the page scrolls by itself
  useEffect(() => {
    const video = screen.current!;
    if (!playing) return;
    let set = scrollY;
    let asked = 0;
    rolling.current = true;
    video.playbackRate = speeds[speed];
    video.currentTime = Math.min(LENGTH - 0.05, clock());
    void video.play().catch(() => setPlaying(false));
    const tick = () => {
      // Someone scrolled: go on from there.
      if (Math.abs(scrollY - set) > 3) video.currentTime = clock();
      else if (clip && (video.currentTime >= clip.b || video.currentTime < clip.a - 0.2)) video.currentTime = clip.a;
      else if (!video.seeking) seek(video.currentTime);
      set = scrollY;
      if (video.ended) return setPlaying(false);
      asked = requestAnimationFrame(tick);
    };
    asked = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(asked);
      video.pause();
      rolling.current = false;
    };
  }, [playing, speed, clip]);

  // The controls leave while it plays and nobody moves.
  useEffect(() => {
    if (!playing) return;
    let timer = setTimeout(() => setStill(true), 2200);
    const awake = () => {
      setStill(false);
      clearTimeout(timer);
      timer = setTimeout(() => setStill(true), 2200);
    };
    addEventListener("pointermove", awake);
    addEventListener("keydown", awake);
    addEventListener("touchstart", awake, { passive: true });
    return () => {
      setStill(false);
      clearTimeout(timer);
      removeEventListener("pointermove", awake);
      removeEventListener("keydown", awake);
      removeEventListener("touchstart", awake);
    };
  }, [playing]);

  const chapter = useCallback(
    (by: 1 | -1) => {
      const at = clock() / LENGTH;
      const to = by > 0 ? marks.find((m) => m > at + 0.004) : marks.findLast((m) => m < at - 0.012);
      seek((to ?? (by > 0 ? 1 : 0)) * LENGTH);
    },
    [marks],
  );
  const mark = useCallback((which: "a" | "b") => {
    const s = clock();
    setSaid("");
    setClip((c) => {
      const old = c ?? { a: s, b: Math.min(LENGTH, s + 10) };
      const next = { ...old, [which]: s };
      return next.b - next.a < 0.5 ? (which === "a" ? { a: s, b: Math.min(LENGTH, s + 10) } : { a: Math.max(0, s - 10), b: s }) : next;
    });
  }, []);
  const openClip = useCallback(() => {
    setSaid("");
    setClip((c) => {
      if (c) return null;
      const a = Math.min(clock(), LENGTH - 10);
      return { a, b: a + 10 };
    });
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || on.closest("input")) return;
      if (e.key === " " && on.closest("button, a")) return;
      const does: Record<string, () => void> = {
        " ": () => setPlaying((p) => !p),
        k: () => setPlaying((p) => !p),
        ".": () => seek(clock() + 1 / FPS),
        ",": () => seek(clock() - 1 / FPS),
        "]": () => setSpeed((i) => Math.min(speeds.length - 1, i + 1)),
        "[": () => setSpeed((i) => Math.max(0, i - 1)),
        i: () => mark("a"),
        o: () => mark("b"),
        n: () => chapter(1),
        p: () => chapter(-1),
        Escape: () => setClip(null),
      };
      if (does[e.key]) {
        e.preventDefault();
        does[e.key]();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [mark, chapter]);

  // ------------------------------------------------------------------ the seek bar and its marks
  const held = useRef<"at" | "a" | "b" | null>(null);
  const place = (e: PointerEvent) => {
    const r = bar.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * LENGTH;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = ((e.target as HTMLElement).dataset.mark as "a" | "b" | undefined) ?? "at";
    if (held.current === "at") seek(place(e));
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = place(e);
    e.currentTarget.style.setProperty("--under", String(s / LENGTH));
    // Sixty small pictures of the film, ten in a row.
    const n = Math.min(59, Math.floor((s / LENGTH) * 60));
    const [picture, words] = peek.current!.children as unknown as HTMLElement[];
    picture.style.backgroundPosition = `${((n % 10) / 9) * 100}% ${(Math.floor(n / 10) / 5) * 100}%`;
    const at = marks.findLastIndex((m) => m <= s / LENGTH);
    words.textContent = `${at < 0 ? "Reel" : chapters[at].name}  ${code(s)}`;
    const what = held.current;
    if (what === "at") seek(s);
    else if (what) {
      setSaid("");
      setClip((c) => c && (what === "a" ? { ...c, a: Math.min(s, c.b - 0.5) } : { ...c, b: Math.max(s, c.a + 0.5) }));
      seek(s);
    }
  };
  const barKey = (e: Key) => {
    const by = { ArrowLeft: -5, ArrowRight: 5, PageUp: -15, PageDown: 15 }[e.key];
    if (by) seek(clock() + by);
    else if (e.key === "Home") seek(0);
    else if (e.key === "End") seek(LENGTH);
    else return;
    e.preventDefault();
  };

  // ------------------------------------------------------------------ what is kept: a picture, or a clip
  const give = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 20_000);
  };
  const frame = () => {
    const v = screen.current!;
    if (!v.videoWidth) return;
    const c = Object.assign(document.createElement("canvas"), { width: v.videoWidth, height: v.videoHeight });
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob((b) => b && give(b, `day on Earth ${code(clock()).replaceAll(":", ".")}.png`));
  };
  const save = async () => {
    if (!clip || saving !== null) return;
    const type = ["video/mp4;codecs=avc1.42E01F", "video/webm;codecs=vp9", "video/webm"].find((t) => "MediaRecorder" in window && MediaRecorder.isTypeSupported(t));
    if (!type) return setSaid("This browser cannot make video. Reel can.");
    setPlaying(false);
    setSaving(0);
    const c = Object.assign(document.createElement("canvas"), { width: 1280, height: 720 });
    const g = c.getContext("2d")!;
    // A second copy of the film plays from mark to mark, out of sight, and is recorded.
    const film = Object.assign(document.createElement("video"), { muted: true, playsInline: true, src: screen.current!.currentSrc });
    const made: Blob[] = [];
    try {
      await heard(film, "loadeddata");
      film.currentTime = clip.a;
      await heard(film, "seeked");
      g.drawImage(film, 0, 0, 1280, 720);
      const recorder = new MediaRecorder(c.captureStream(FPS), { mimeType: type, videoBitsPerSecond: 8_000_000 });
      recorder.ondataavailable = (e) => made.push(e.data);
      const done = heard(recorder, "stop");
      await film.play();
      recorder.start();
      await new Promise<void>((end) => {
        const step = () => {
          g.drawImage(film, 0, 0, 1280, 720);
          setSaving(Math.min(1, (film.currentTime - clip.a) / (clip.b - clip.a)));
          if (film.currentTime >= clip.b || film.ended) end();
          else setTimeout(step, 1000 / FPS);
        };
        step();
      });
      film.pause();
      recorder.stop();
      await done;
    } catch {
      setSaving(null);
      return setSaid("That did not work in this browser. Reel can.");
    }
    setSaving(null);
    give(new Blob(made, { type }), `day on Earth clip.${type.includes("mp4") ? "mp4" : "webm"}`);
    setSaid("Saved to your downloads.");
  };

  const long = clip ? clip.b - clip.a : 0;
  return (
    <>
      <video ref={screen} className="screen" poster="/projects/reel/film/first.webp" muted playsInline preload="auto" disablePictureInPicture aria-hidden tabIndex={-1} />
      <div ref={shade} className="shade" aria-hidden />
      <div className="player" data-still={(playing && still) || undefined} role="group" aria-label="This page as a video">
        {clip && (
          <div className="cut">
            <button type="button" className="chip" onClick={() => seek(clip.a)}>
              Start <b>{code(clip.a)}</b>
            </button>
            <button type="button" className="chip" onClick={() => seek(clip.b)}>
              End <b>{code(clip.b)}</b>
            </button>
            <span className="long">
              Length <b>{code(long)}</b>
            </span>
            <button type="button" className="save" disabled={saving !== null || long > LONGEST} onClick={save}>
              {saving !== null ? `Saving ${Math.round(saving * 100)}%` : long > LONGEST ? `${LONGEST} s at most here` : "Save clip"}
            </button>
            <button type="button" className="ibtn" aria-label="Leave cutting" onClick={() => setClip(null)}>
              <Icon name="close" />
            </button>
          </div>
        )}
        {said && (
          <p className="said" role="status">
            {said}
          </p>
        )}
        <div className="line">
          <div className="island times">
            <span ref={time} className="time">
              0:00:00
            </span>
            <span className="time end">/ {code(LENGTH).slice(0, 4)}</span>
          </div>
          <div className="island mid">
            <button type="button" className="ibtn" aria-label="Previous chapter" title="Previous chapter  P" onClick={() => chapter(-1)}>
              <Icon name="back" />
            </button>
            <button type="button" className="ibtn play" aria-label={playing ? "Pause" : "Play the page"} title={playing ? "Pause  Space" : "Play the page  Space"} onClick={() => setPlaying(!playing)}>
              <Icon name={playing ? "pause" : "play"} />
            </button>
            <button type="button" className="ibtn" aria-label="Next chapter" title="Next chapter  N" onClick={() => chapter(1)}>
              <Icon name="forward" />
            </button>
          </div>
          <div className="island right">
            <button type="button" className="ibtn speed" title="Speed  [ ]" aria-label={`Speed ${speeds[speed]} times. Change it`} onClick={() => setSpeed((speed + 1) % speeds.length)}>
              <Icon name="speed" /> {speeds[speed]}×
            </button>
            <button type="button" className="ibtn" aria-pressed={!!clip} aria-label="Cut a clip" title="Cut a clip  I O" onClick={openClip}>
              <Icon name="scissors" />
            </button>
            <button type="button" className="ibtn" aria-label="Save this frame" title="Save this frame" onClick={frame}>
              <Icon name="camera" />
            </button>
            <button type="button" className="ibtn wide-only" aria-label="Full screen" title="Full screen" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>
              <Icon name="fullscreen" />
            </button>
          </div>
        </div>
        <div
          ref={bar}
          className="seek"
          role="slider"
          tabIndex={0}
          aria-label="Place on the page"
          aria-valuemin={0}
          aria-valuemax={LENGTH}
          aria-valuenow={0}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={(e) => {
            held.current = null;
            // Held focus would keep the controls on the screen while the page plays.
            e.currentTarget.blur();
          }}
          onPointerCancel={() => (held.current = null)}
          onKeyDown={barKey}
        >
          <i className="track" />
          <div ref={peek} className="peek" aria-hidden>
            <i />
            <span />
          </div>
          {marks.map((m, i) => (
            <i key={chapters[i].id} className="notch" style={{ left: `${m * 100}%` }}>
              </i>
          ))}
          {clip && (
            <>
              <i className="range" style={{ left: `${(clip.a / LENGTH) * 100}%`, right: `${100 - (clip.b / LENGTH) * 100}%` }} />
              <i className="mark" data-mark="a" style={{ left: `${(clip.a / LENGTH) * 100}%` }} />
              <i className="mark" data-mark="b" style={{ left: `${(clip.b / LENGTH) * 100}%` }} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
