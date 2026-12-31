"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Download } from "@/components/apps/shared/download";
import { Home } from "@/components/apps/shared/home";
import { Icon } from "@/components/apps/shared/icon";
import { pages, type Ask, type Tone } from "./pages";

const tones: Tone[] = ["light", "dark", "sepia"];
const zooms = [80, 90, 100, 110, 125, 150];

type Match = { range: Range; page: number };

function search(root: HTMLElement, text: string, exact: boolean): Match[] {
  const found: Match[] = [];
  const norm = (s: string) => (exact ? s : s.toLowerCase());
  const want = norm(text);
  if (!want.trim()) return found;
  pages.forEach((p, page) => {
    const sheet = root.querySelector(`#${p.id}`);
    if (!sheet) return;
    const walk = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      const hay = norm(node.data);
      for (let at = hay.indexOf(want); at >= 0; at = hay.indexOf(want, at + want.length)) {
        const range = new Range();
        range.setStart(node, at);
        range.setEnd(node, at + want.length);
        if (range.getClientRects().length) found.push({ range, page });
      }
    }
  });
  return found;
}

function paint(matches: Match[], now: number) {
  if (!("highlights" in CSS)) return;
  CSS.highlights.set("find", new Highlight(...matches.map((m) => m.range)));
  const here = new Highlight(...(matches[now] ? [matches[now].range] : []));
  here.priority = 1;
  CSS.highlights.set("find-now", here);
}

/** Leaf's window around the page: tabs, sidebar, find bar and the islands. All of it works. */
export function Reader({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(0);
  const [tone, setTone] = useState<Tone>("light");
  const [zoom, setZoom] = useState(100);
  const [spread, setSpread] = useState(true);
  const [side, setSide] = useState(true);
  const [tab, setTab] = useState<"pages" | "outline">("pages");
  const [finding, setFinding] = useState(false);
  const [text, setText] = useState("");
  const [exact, setExact] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [marks, setMarks] = useState<number[]>([]);
  const [found, setFound] = useState<{ matches: Match[]; now: number }>({ matches: [], now: 0 });

  const go = useCallback((i: number) => {
    document.getElementById(pages[Math.min(pages.length - 1, Math.max(0, i))].id)?.scrollIntoView({ block: "start" });
  }, []);

  // The page that is read: the last one whose top is above the middle; of a spread, its left one.
  useEffect(() => {
    let asked = 0;
    const look = () => {
      asked = 0;
      let best = 0;
      let top = -Infinity;
      pages.forEach((p, i) => {
        const y = document.getElementById(p.id)?.getBoundingClientRect().top ?? Infinity;
        if (y < innerHeight * 0.45 && y > top + 1) [best, top] = [i, y];
      });
      setPage(best);
    };
    const later = () => (asked ||= requestAnimationFrame(look));
    look();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(asked);
      removeEventListener("scroll", later);
      removeEventListener("resize", later);
    };
  }, []);

  // Where the matches are, for the marks on the scroll bar.
  useEffect(() => {
    const place = () => setMarks(found.matches.map((m) => ((m.range.getBoundingClientRect().top + scrollY) / document.documentElement.scrollHeight) * 100));
    const t = setTimeout(place, 60);
    addEventListener("resize", place);
    return () => {
      clearTimeout(t);
      removeEventListener("resize", place);
    };
  }, [found.matches, zoom, spread]);

  useEffect(() => {
    if (!choosing) return;
    const away = (e: Event) => !(e.target as HTMLElement).closest(".chooser, .choose") && setChoosing(false);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [choosing]);

  const show = useCallback((m?: Match) => {
    const box = m?.range.getBoundingClientRect();
    if (box && (box.top < 140 || box.bottom > innerHeight - 140)) scrollTo({ top: scrollY + box.top - innerHeight * 0.4 });
  }, []);

  const find = useCallback(
    (words: string, same = exact) => {
      const matches = search(stage.current!, words, same);
      const from = Math.max(0, matches.findIndex((m) => m.range.getBoundingClientRect().top > 60));
      setText(words);
      setFound({ matches, now: from });
      paint(matches, from);
      show(matches[from]);
    },
    [exact, show],
  );

  const step = (by: number) => {
    const { matches, now } = found;
    if (!matches.length) return;
    const next = (now + by + matches.length) % matches.length;
    setFound({ matches, now: next });
    paint(matches, next);
    show(matches[next]);
  };

  const openFind = useCallback(() => {
    setFinding(true);
    requestAnimationFrame(() => field.current?.select());
  }, []);
  const closeFind = useCallback(() => {
    setFinding(false);
    setFound({ matches: [], now: 0 });
    paint([], 0);
  }, []);
  const turnTone = useCallback(() => setTone((t) => tones[(tones.indexOf(t) + 1) % tones.length]), []);

  useEffect(() => {
    const asked = (e: Event) => {
      const { find: words, tone: to } = (e as CustomEvent<Ask>).detail;
      if (to) setTone(to);
      if (words) {
        openFind();
        find(words);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return (setChoosing(false), closeFind());
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "/") {
        e.preventDefault();
        openFind();
      } else if (e.key === "t") turnTone();
    };
    addEventListener("leaf", asked);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("leaf", asked);
      removeEventListener("keydown", key);
    };
  }, [find, openFind, closeFind, turnTone]);

  const perPage = found.matches.reduce<Record<number, number>>((n, m) => ({ ...n, [m.page]: (n[m.page] ?? 0) + 1 }), {});
  const zoomBy = (by: number) => setZoom((z) => zooms[Math.min(zooms.length - 1, Math.max(0, zooms.indexOf(z) + by))]);

  return (
    <div className="window" data-tone={tone} data-side={side || undefined}>
      <header className="titlebar">
        <Home />
        <button type="button" className="ibtn side-toggle" aria-pressed={side} aria-label="Sidebar" title="Sidebar" onClick={() => setSide(!side)}>
          <Icon name="sidebar" />
        </button>
        <a className="tab" href="#title">
          <img src="/projects/leaf/icon.webp" alt="" width={18} height={18} /> Leaf.pdf
        </a>
        <nav aria-label="Site">
          <a href="#speed">Speed</a>
          <a href="#index">Features</a>
          <a href="https://github.com/vyeos/leaf">GitHub</a>
        </nav>
        <Download app="leaf" small />
      </header>

      <aside className="sidebar" aria-label="Pages">
        <div className="segments">
          <button type="button" aria-pressed={tab === "pages"} onClick={() => setTab("pages")}>
            Pages
          </button>
          <button type="button" aria-pressed={tab === "outline"} onClick={() => setTab("outline")}>
            Outline
          </button>
        </div>
        {tab === "outline" ? (
          <ol className="outline">
            {pages.map((p, i) => (
              <li key={p.id}>
                <a href={`#${p.id}`} aria-current={i === page || undefined}>
                  <span>{p.name}</span>
                  <span>{i + 1}</span>
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <Thumbnails page={page} counts={perPage} layout={`${zoom}${spread}`} />
        )}
      </aside>

      <main ref={stage} className="stage" id="pages" data-spread={spread || undefined} style={{ "--zoom": zoom / 100 } as React.CSSProperties}>
        {children}
      </main>

      {finding && (
        <form
          className="findbar island"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            step(1);
          }}
        >
          <label>
            <span className="sr">Find in this page</span>
            <input ref={field} value={text} autoFocus spellCheck={false} placeholder="Find" onChange={(e) => find(e.target.value)} />
            <output>{text.trim() && (found.matches.length ? `${found.now + 1} of ${found.matches.length}` : "None")}</output>
          </label>
          <button
            type="button"
            className="ibtn"
            aria-pressed={exact}
            aria-label="Match case"
            title="Match case"
            onClick={() => {
              setExact(!exact);
              find(text, !exact);
            }}
          >
            Aa
          </button>
          <button type="button" className="ibtn" aria-label="Previous match" onClick={() => step(-1)}>
            <Icon name="up" />
          </button>
          <button type="submit" className="ibtn" aria-label="Next match">
            <Icon name="down" />
          </button>
          <button type="button" className="ibtn" aria-label="Close" onClick={closeFind}>
            <Icon name="close" />
          </button>
        </form>
      )}

      {marks.length > 0 && (
        <div className="marks" aria-hidden>
          {marks.map((y, i) => (
            <i key={i} data-now={i === found.now || undefined} style={{ top: `${y}%` }} />
          ))}
        </div>
      )}

      {choosing && (
        <div className="chooser" role="group" aria-label="Page layout and tone">
          <p className="wide-only">Page layout</p>
          <div className="wide-only two">
            {[false, true].map((two) => (
              <button key={String(two)} type="button" aria-pressed={spread === two} onClick={() => setSpread(two)}>
                <span className="leaves">
                  <i />
                  {two && <i />}
                </span>
                {two ? "Two pages" : "One page"}
              </button>
            ))}
          </div>
          <p>Reading tone</p>
          <div>
            {tones.map((t) => (
              <button key={t} type="button" aria-pressed={tone === t} onClick={() => setTone(t)}>
                <span className={`aa ${t}`}>Aa</span>
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="islands" role="toolbar" aria-label="Page controls">
        <div className="island">
          <button type="button" className="ibtn" aria-label="Previous page" onClick={() => go(page - 1)}>
            <Icon name="prev" />
          </button>
          <span className="pagebox">
            <b>{page + 1}</b> / {pages.length}
          </span>
          <button type="button" className="ibtn" aria-label="Next page" onClick={() => go(page + (spread && page % 2 === 0 && innerWidth >= 1100 ? 2 : 1))}>
            <Icon name="next" />
          </button>
        </div>
        <div className="island wide-only">
          <button type="button" className="ibtn" aria-label="Smaller" onClick={() => zoomBy(-1)}>
            <Icon name="zoom-out" />
          </button>
          <span className="pagebox">{zoom}%</span>
          <button type="button" className="ibtn" aria-label="Larger" onClick={() => zoomBy(1)}>
            <Icon name="zoom-in" />
          </button>
        </div>
        <div className="island">
          <button type="button" className="ibtn choose" aria-pressed={choosing} aria-expanded={choosing} aria-label="Page layout and tone" title="Layout and tone  T" onClick={() => setChoosing(!choosing)}>
            <Icon name="view" />
          </button>
          <button type="button" className="ibtn" aria-pressed={finding} aria-label="Find" title="Find  /" onClick={() => (finding ? closeFind() : openFind())}>
            <Icon name="search" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Real thumbnails: each is the page itself, copied and made small. */
function Thumbnails({ page, counts, layout }: { page: number; counts: Record<number, number>; layout: string }) {
  const list = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const wide = matchMedia("(min-width: 1100px)");
    let timer: ReturnType<typeof setTimeout>;
    const draw = () => {
      if (!wide.matches || !list.current) return;
      list.current.querySelectorAll<HTMLElement>(".thumb").forEach((holder, i) => {
        const sheet = document.getElementById(pages[i].id)!;
        const copy = sheet.cloneNode(true) as HTMLElement;
        copy.removeAttribute("id");
        copy.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
        copy.querySelectorAll("img").forEach((x) => x.removeAttribute("fetchpriority"));
        const scale = holder.clientWidth / sheet.offsetWidth;
        Object.assign(copy.style, { width: `${sheet.offsetWidth}px`, height: `${sheet.offsetHeight}px`, transform: `scale(${scale})` });
        holder.style.height = `${sheet.offsetHeight * scale}px`;
        holder.style.setProperty("--zoom", sheet.closest<HTMLElement>(".stage")!.style.getPropertyValue("--zoom"));
        holder.replaceChildren(copy);
      });
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(draw, 250);
    };
    draw();
    document.fonts.ready.then(later);
    addEventListener("resize", later);
    return () => {
      clearTimeout(timer);
      removeEventListener("resize", later);
    };
  }, [layout]);

  useEffect(() => {
    const now = list.current?.children[page] as HTMLElement | undefined;
    const box = list.current;
    if (now && box) box.scrollTo({ top: now.offsetTop - box.clientHeight / 2 + now.offsetHeight / 2 });
  }, [page]);

  return (
    <ol className="thumbs" ref={list}>
      {pages.map((p, i) => (
        <li key={p.id}>
          <a href={`#${p.id}`} aria-current={i === page || undefined} aria-label={`Page ${i + 1}, ${p.name}`}>
            <div className="thumb" inert aria-hidden />
            <span className="under">
              <b>{i + 1}</b>
              {counts[i] && (
                <span>
                  <Icon name="search" size={12} /> {counts[i]}
                </span>
              )}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}
