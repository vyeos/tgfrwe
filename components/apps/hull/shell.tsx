"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { latest, page, repo } from "@/components/apps/shared/apps";
import { GitHubMark, Icon } from "@/components/apps/shared/icon";
import { useRelease } from "@/components/apps/shared/use-release";
import { dress, looks, photo, walls, type Look } from "./looks";
import { Palette } from "./palette";

export type Edge = "bottom" | "left" | "right" | "top";
type Note = { title: string; body: string };
type Timer = { ends: number; name: string };

type Shell = {
  look: Look;
  edge: Edge;
  timer: Timer | null;
  setLook: (id: string) => void;
  setWall: (photo: string) => void;
  setEdge: (e: Edge) => void;
  startTimer: (minutes: number, name: string) => void;
  search: (text?: string) => void;
  control: () => void;
  notify: (n: Note) => void;
};
const Context = createContext<Shell | null>(null);
export const useShell = () => useContext(Context)!;

const desktops = [
  { id: "hull", name: "Hull" },
  { id: "tour", name: "Tour" },
  { id: "looks", name: "Looks" },
  { id: "tools", name: "Tools" },
  { id: "numbers", name: "Numbers" },
  { id: "install", name: "Install" },
];

const everySecond = (f: () => void) => {
  const t = setInterval(f, 1000);
  return () => clearInterval(t);
};
const useNow = () => useSyncExternalStore(everySecond, () => Math.floor(Date.now() / 1000), () => 0);

const Bell = () => (
  <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10ZM10 19.800a2.200 2.200 0 0 0 4 0" />
  </svg>
);
const Panes = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden>
    <path d="M1 1h9.300v9.300H1zM11.700 1H21v9.300h-9.300zM1 11.700h9.300V21H1zM11.700 11.700H21V21h-9.300z" />
  </svg>
);

/** The page as a desktop under Hull: top bar, island, dock, search and control centre, and all of them do something. */
export function Desktop({ children }: { children: ReactNode }) {
  const [look, wear] = useState<Look>(looks[0]);
  const [glass, setGlass] = useState<number | null>(null);
  const [edge, setEdge] = useState<Edge>("bottom");
  const [light, setLight] = useState(100);
  const [quiet, setQuiet] = useState(false);
  const [awake, setAwake] = useState(false);
  const [open, setOpen] = useState<"control" | "bell" | null>(null);
  const [asked, setAsked] = useState<string | null>(null);
  const [timer, setTimer] = useState<Timer | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [desk, setDesk] = useState(0);
  const from = useRef<HTMLElement | null>(null);
  const { version } = useRelease("hull");

  const wish = useRef("");
  const change = useCallback(async (next: Look) => {
    wish.current = next.id + next.photo;
    // The photograph first, so that everything changes at once.
    const img = new Image();
    img.src = photo(next.photo, innerWidth < 700);
    await Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    if (wish.current !== next.id + next.photo) return;
    const put = () => {
      wear(next);
      setGlass(null);
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(() => flushSync(put));
    else put();
  }, []);
  const setLook = useCallback(
    (id: string) => {
      const next = looks.find((l) => l.id === id);
      if (next) void change(next);
    },
    [change],
  );
  const setWall = useCallback(
    (name: string) => {
      const { bg, fg, accent } = walls.find((w) => w.photo === name)!;
      void change({ ...looks.find((l) => l.id === "wallpaper")!, bg, fg, accent, photo: name });
    },
    [change],
  );
  const search = useCallback((text = "") => {
    from.current = document.activeElement as HTMLElement;
    setOpen(null);
    setAsked(text);
  }, []);
  const leave = useCallback(() => {
    setAsked(null);
    from.current?.focus?.({ preventScroll: true });
  }, []);
  const control = useCallback(() => setOpen((o) => (o === "control" ? null : "control")), []);
  const notify = useCallback((n: Note) => !quiet && setNote(n), [quiet]);
  const startTimer = useCallback((minutes: number, name: string) => setTimer({ ends: Date.now() + minutes * 60_000, name }), []);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(t);
  }, [note]);

  useEffect(() => {
    if (!timer) return;
    const t = setTimeout(() => {
      setTimer(null);
      notify({ title: `${timer.name} is ready`, body: "The timer you started here is done." });
    }, timer.ends - Date.now());
    return () => clearTimeout(t);
  }, [timer, notify]);

  useEffect(() => {
    if (!awake || !("wakeLock" in navigator)) return;
    const lock = navigator.wakeLock.request("screen").catch(() => null);
    return () => void lock.then((l) => l?.release());
  }, [awake]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      } else if (e.key === "Escape") setOpen(null);
    };
    const away = (e: Event) => {
      if (!(e.target as HTMLElement).closest(".pop, .topbar")) setOpen(null);
    };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", away);
    };
  }, [search]);

  useEffect(() => {
    // The part being read is the last one whose top has passed the middle of the screen.
    const read = () => setDesk(Math.max(0, desktops.findLastIndex((d) => (document.getElementById(d.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.5)));
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  const shell = useMemo<Shell>(() => ({ look, edge, timer, setLook, setWall, setEdge, startTimer, search, control, notify }), [look, edge, timer, setLook, setWall, startTimer, search, control, notify]);

  return (
    <Context.Provider value={shell}>
      <div className="desktop" data-edge={edge} data-look={look.id} style={dress(look, glass ?? look.glass)}>
        <div className="wallpaper" style={{ "--photo": `url(${photo(look.photo)})`, "--photo-small": `url(${photo(look.photo, true)})` } as CSSProperties} aria-hidden />
        <header className="topbar">
          <nav className="pill desks" aria-label="Parts of this page">
            {desktops.map((d, i) => (
              <a key={d.id} href={`#${d.id}`} aria-current={i === desk || undefined} aria-label={d.name} title={d.name}>
                {i + 1}
              </a>
            ))}
            <b>{desktops[desk].name}</b>
          </nav>
          <Island timer={timer} stop={() => setTimer(null)} />
          <div className="pill right">
            <button type="button" aria-label="Next look" title="Next look" onClick={() => setLook(looks[(looks.findIndex((l) => l.id === look.id) + 1) % looks.length].id)}>
              <Icon name="look" />
            </button>
            <button type="button" aria-label="Control centre" title="Control centre" aria-expanded={open === "control"} onClick={control}>
              <Icon name="settings" />
            </button>
            <button type="button" aria-label="Notifications" title="Notifications" aria-expanded={open === "bell"} onClick={() => setOpen(open === "bell" ? null : "bell")}>
              <Bell />
            </button>
          </div>
        </header>

        {open === "control" && (
          <section className="pop control" aria-label="Control centre">
            <div className="wide-tiles">
              <button type="button" aria-pressed={!quiet} onClick={() => setQuiet(!quiet)}>
                <i>
                  <Bell />
                </i>
                <span>
                  Notifications<small>{quiet ? "Off" : "On"}</small>
                </span>
              </button>
              <button type="button" aria-pressed={awake} onClick={() => setAwake(!awake)}>
                <i>
                  <Icon name="view" />
                </i>
                <span>
                  Keep awake<small>{awake ? "Your screen stays on" : "Off"}</small>
                </span>
              </button>
            </div>
            <Slide icon="look" label="Brightness of the wallpaper" value={light} min={25} set={setLight} />
            <Slide icon="fit" label="Glass" value={glass ?? look.glass} min={0} set={setGlass} />
            <div className="dots" role="group" aria-label="Look">
              {looks.map((l) => (
                <button key={l.id} type="button" aria-label={l.name} title={l.name} aria-pressed={l.id === look.id} onClick={() => setLook(l.id)} style={{ background: l.bg, color: l.accent }}>
                  <i />
                </button>
              ))}
            </div>
            <p>{look.name}</p>
          </section>
        )}
        {open === "bell" && (
          <section className="pop bell" aria-label="Notifications">
            <h2>Notifications</h2>
            <a href={`${repo("hull")}/releases/latest`}>
              <strong>Hull {version} is out</strong>
              Windows go to another desktop with you, a search box that unfolds, and the text of any picture on the clipboard.
            </a>
            <a href="#install">
              <strong>Before you install</strong>
              Windows may warn you about an unsigned program. Here is what to press.
            </a>
          </section>
        )}
        {note && (
          <div className="pop note" role="status">
            <strong>{note.title}</strong>
            {note.body}
          </div>
        )}
        {asked !== null && <Palette start={asked} close={leave} />}

        {children}
        <Dock edge={edge} search={() => search()} />
        <style>{`.wallpaper { filter: brightness(${light}%); }`}</style>
      </div>
    </Context.Provider>
  );
}

function Island({ timer, stop }: { timer: Timer | null; stop: () => void }) {
  const now = useNow();
  const d = new Date(now * 1000);
  const left = timer ? Math.max(0, Math.ceil(timer.ends / 1000 - now)) : 0;
  return (
    <div className="pill island">
      {now > 0 && (
        <time suppressHydrationWarning>
          <span className="date">{d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span> <b>{d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</b>
        </time>
      )}
      {timer && (
        <button type="button" onClick={stop} title="Stop the timer" aria-label={`${timer.name}, ${left} seconds left. Stop`}>
          {timer.name} {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </button>
      )}
    </div>
  );
}

function Slide({ icon, label, value, min, set }: { icon: "look" | "fit"; label: string; value: number; min: number; set: (v: number) => void }) {
  return (
    <label className="slide" style={{ "--v": `${((value - min) / (100 - min)) * 100}%` } as CSSProperties} title={label}>
      <Icon name={icon} />
      <input type="range" min={min} max={100} value={value} aria-label={label} onChange={(e) => set(Number(e.target.value))} />
      <output>{Math.round(value)}</output>
    </label>
  );
}

function Dock({ edge, search }: { edge: Edge; search: () => void }) {
  const box = useRef<HTMLElement>(null);
  const upright = edge === "left" || edge === "right";
  // Tiles grow under the pointer, less the further they are from it.
  const grow = (at: number | null) =>
    box.current?.querySelectorAll<HTMLElement>(".tile").forEach((t) => {
      const r = t.getBoundingClientRect();
      const far = at === null ? Infinity : Math.abs(at - (upright ? r.top + r.height / 2 : r.left + r.width / 2));
      t.style.setProperty("--grow", String(1 + 0.32 * Math.max(0, 1 - far / 110)));
    });
  return (
    <nav ref={box} className="dock" aria-label="Dock" onPointerMove={(e) => e.pointerType === "mouse" && grow(upright ? e.clientY : e.clientX)} onPointerLeave={() => grow(null)}>
      <button type="button" className="tile start" onClick={search} aria-label="Search">
        <Panes />
        <span>Search</span>
      </button>
      <hr />
      {(["still", "leaf", "reel"] as const).map((a) => (
        <a key={a} className="tile" href={page(a)} aria-label={a[0].toUpperCase() + a.slice(1)}>
          <img src={`/projects/family/${a}.webp`} alt="" width={44} height={44} />
          <span>{a[0].toUpperCase() + a.slice(1)}</span>
        </a>
      ))}
      <hr />
      <a className="tile" href="/projects" aria-label="All projects by Rudra Patel">
        <img src="/projects/family/vyeos.png" alt="" width={44} height={44} className="maker" />
        <span>More by Rudra</span>
      </a>
      <a className="tile plain" href={repo("hull")} aria-label="Hull on GitHub">
        <GitHubMark size={24} />
        <span>GitHub</span>
      </a>
      <a className="tile plain get" href={latest("hull", "hull-windows-x64-setup.exe")} aria-label="Download Hull">
        <Icon name="update" size={24} />
        <span>Download Hull</span>
      </a>
    </nav>
  );
}
