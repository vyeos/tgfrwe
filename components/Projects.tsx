"use client";

import { useState } from "react";
import { alsoMade, clientWork, desktopApps, hull, smaller, type Link, type Project } from "@/data/site";
import { play } from "@/lib/sound";
import { PixelIcon } from "./PixelIcon";
import { PixelImage } from "./PixelImage";

function Out({ link, name }: { link: Link; name: string }) {
  return (
    <a href={link.url} target="_blank" rel="noreferrer" className="go inline-flex items-center gap-1.5">
      <span className="link">
        {link.label}
        <span className="sr-only"> for {name}</span>
      </span>
      <PixelIcon name="arrow" size={16} />
    </a>
  );
}

function Shot({ project }: { project: Project }) {
  return (
    <a href={project.links[0].url} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" className="frame mb-5 block transition-transform duration-200 hover:-translate-y-1">
      <PixelImage src={`/shots/${project.shot}.webp`} alt="" />
    </a>
  );
}

function Feature({ project }: { project: Project }) {
  return (
    <article id={project.id} className="scroll-mt-8">
      {project.shot && <Shot project={project} />}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="font-pixel text-2xl">{project.name}</h3>
        <div className="flex gap-5">
          {project.links.map((l) => <Out key={l.url} link={l} name={project.name} />)}
        </div>
      </div>
      <p className="mt-2">{project.what}</p>
      {project.points && (
        <ul className="mt-3 space-y-1.5 text-soft">
          {project.points.map((p) => (
            <li key={p} className="relative pl-5 before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:bg-gold">{p}</li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[0.9375rem] text-foam">{project.stack.join(", ")}</p>
    </article>
  );
}

export function ClientWork() {
  return <div className="space-y-16">{clientWork.map((p) => <Feature key={p.id} project={p} />)}</div>;
}

export function OwnProjects() {
  return (
    <div className="space-y-16">
      <Feature project={hull} />
      <DesktopApps />
      <div className="space-y-10">
        {smaller.map((p) => (
          <article key={p.id} id={p.id} className="scroll-mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h3 className="font-pixel text-xl">{p.name}</h3>
              <div className="flex gap-5">{p.links.map((l) => <Out key={l.url} link={l} name={p.name} />)}</div>
            </div>
            <p className="mt-1">{p.what}</p>
            <p className="mt-1 text-[0.9375rem] text-foam">{p.stack.join(", ")}</p>
          </article>
        ))}
      </div>
      <p className="text-soft">
        Also:{" "}
        {alsoMade.map((l, i) => (
          <span key={l.url}>
            {i > 0 && (i === alsoMade.length - 1 ? " and " : ", ")}
            <a className="link" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>
          </span>
        ))}
        .
      </p>
    </div>
  );
}

/** Three sibling apps that share one frame. Pick one to see it. */
function DesktopApps() {
  const [on, setOn] = useState(0);
  const app = desktopApps[on];
  return (
    <article id="apps" className="scroll-mt-8">
      <div className="frame mb-5">
        <PixelImage src={`/shots/${app.id}.webp`} alt={`${app.name} on the desktop`} />
      </div>
      <h3 className="font-pixel text-2xl">Leaf, Still and Reel</h3>
      <p className="mt-2">
        Small, fast desktop apps for Windows, macOS and Linux. GitHub Actions builds each release, and the apps update themselves.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {desktopApps.map((a, i) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={on === i}
            onClick={() => {
              setOn(i);
              play("tap");
            }}
            className="group flex items-center gap-3 p-2 text-left transition-colors hover:bg-raised aria-pressed:bg-raised"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/apps/${a.id}.svg`} alt="" width={44} height={44} className="transition-transform duration-200 group-hover:-rotate-6 group-active:scale-90" />
            <span className="font-pixel text-lg">{a.name}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6">
        <span>{app.what}</span>
        <Out link={{ label: `${app.name} on GitHub`, url: app.url }} name="download and source" />
      </p>
      <p className="mt-3 text-[0.9375rem] text-foam">Rust, GPUI, PDFium</p>
    </article>
  );
}
