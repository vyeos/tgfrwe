"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { alsoMade, work, type Link as To, type Project } from "@/data/site";
import { play } from "@/lib/sound";
import { PixelIcon } from "./PixelIcon";
import { PixelImage } from "./PixelImage";

const all = work.flatMap((g) => g.items);

/** Opens a project in the list from elsewhere on the page, and goes there. */
export function show(id: string) {
  window.dispatchEvent(new CustomEvent("show-project", { detail: id }));
  // On a phone the project is somewhere down the list; wider, it is always beside the top of it.
  const wide = matchMedia("(min-width: 64rem)").matches;
  const el = document.getElementById(wide ? "work" : `pick-${id}`)!;
  el.scrollIntoView({ block: "start" });
  el.classList.remove("found");
  void el.offsetWidth;
  el.classList.add("found");
}

function Out({ link, name }: { link: To; name: string }) {
  return (
    <Link href={link.url} target={link.url.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className="go inline-flex items-center gap-1.5">
      <span className="link">
        {link.label}
        <span className="sr-only"> for {name}</span>
      </span>
      <PixelIcon name="arrow" size={16} />
    </Link>
  );
}

/** The screenshot, or what there is instead of one. */
function Face({ project: p }: { project: Project }) {
  if (p.shot) {
    const to = p.links[0].url;
    return (
      <Link href={to} target={to.startsWith("/") ? undefined : "_blank"} rel="noreferrer" tabIndex={-1} aria-hidden="true" className="frame block max-h-(--face) overflow-hidden">
        <PixelImage src={`/shots/${p.shot}.webp`} alt="" />
      </Link>
    );
  }
  return (
    <div className="frame checks grid aspect-[1.6] max-h-(--face) w-[calc(100%-6px)] place-content-center text-center">
      {p.figures ? (
        <dl className="flex flex-wrap justify-center gap-x-12 gap-y-4">
          {p.figures.map(([n, of]) => (
            <div key={of} className="flex flex-col-reverse">
              <dt className="text-soft">{of}</dt>
              <dd className="font-pixel text-4xl text-gold sm:text-6xl">{n}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p aria-hidden="true" className="font-pixel text-5xl text-leaf sm:text-7xl">{p.name}</p>
      )}
    </div>
  );
}

/** Every project in one list. The picked one shows beside it, or under its name on a phone. */
export function Work() {
  const [on, setOn] = useState(all[0].id);

  useEffect(() => {
    const asked = (e: Event) => flushSync(() => setOn((e as CustomEvent<string>).detail));
    const address = () => {
      const id = location.hash.slice(1);
      if (all.some((p) => p.id === id)) show(id);
    };
    window.addEventListener("show-project", asked);
    window.addEventListener("hashchange", address);
    const first = requestAnimationFrame(address);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("show-project", asked);
      window.removeEventListener("hashchange", address);
    };
  }, []);

  const step = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = all[(all.findIndex((p) => p.id === on) + by + all.length) % all.length].id;
    setOn(to);
    document.getElementById(`pick-${to}`)?.focus();
  };

  return (
    <div className="relative [--face:27rem] lg:min-h-[calc(var(--face)+17.75rem)] xl:min-h-[calc(var(--face)+13rem)] lg:[--face:clamp(20.5rem,46svh,30rem)]">
      <div className="space-y-4 lg:w-80">
        {work.map((g) => (
          <section key={g.group}>
            <h3 className="mb-1 text-sm text-soft">{g.group}</h3>
            <ul onKeyDown={step}>
              {g.items.map((p) => (
                <li key={p.id} className="border-b border-line/60 last:border-0 lg:border-0">
                  <button
                    id={`pick-${p.id}`}
                    type="button"
                    aria-expanded={on === p.id}
                    aria-controls={`about-${p.id}`}
                    onClick={(e) => {
                      // On a phone the open one above closes, so hold the tapped name where it is.
                      const el = e.currentTarget;
                      const was = el.getBoundingClientRect().top;
                      flushSync(() => setOn(p.id));
                      window.scrollBy({ top: el.getBoundingClientRect().top - was, behavior: "instant" });
                      play("tap");
                    }}
                    className="group flex w-full scroll-mt-5 items-baseline justify-between gap-3 py-2 text-left transition-colors aria-expanded:text-link lg:px-3 lg:py-1.5 lg:hover:bg-raised lg:aria-expanded:bg-gold lg:aria-expanded:text-[#232136]"
                  >
                    <span className="font-pixel text-lg leading-snug">{p.name}</span>
                    <span className="shrink-0 text-sm text-soft lg:group-aria-expanded:text-[#4b3a20]">{p.kind}</span>
                  </button>
                  <article id={`about-${p.id}`} hidden={on !== p.id} aria-label={p.name} className="pt-1 pb-5 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[23rem] lg:p-0">
                    <Face project={p} />
                    <div className="mt-4 grid gap-x-10 gap-y-3 md:grid-cols-2">
                      <div>
                        <p>{p.what}{p.figures && " The figures are the best one's."}</p>
                        <div className="mt-2.5 flex gap-5">
                          {p.links.map((l) => <Out key={l.url} link={l} name={p.name} />)}
                        </div>
                      </div>
                      <div>
                        {p.points && (
                          <ul className="mb-2 space-y-1 text-soft">
                            {p.points.map((t) => (
                              <li key={t} className="relative pl-4 before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:bg-gold">{t}</li>
                            ))}
                          </ul>
                        )}
                        <p className="text-[0.9375rem] text-foam">{p.stack.join(", ")}</p>
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm text-soft lg:px-3">
          Smaller still:{" "}
          {alsoMade.map((l, i) => (
            <span key={l.url}>
              {i > 0 && ", "}
              <a className="link" href={l.url} target="_blank" rel="noreferrer" title={l.label}>{l.label.split(",")[0]}</a>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
