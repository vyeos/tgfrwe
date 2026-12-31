import Link from "next/link";
import { alsoMade, clientWork, desktopApps, hull, smaller, type Link as To } from "@/data/site";
import { PixelIcon } from "./PixelIcon";
import { PixelImage } from "./PixelImage";

function Out({ link, name }: { link: To; name: string }) {
  const inside = link.url.startsWith("/");
  return (
    <Link href={link.url} target={inside ? undefined : "_blank"} rel="noreferrer" className="go inline-flex items-center gap-1.5">
      <span className="link">
        {link.label}
        <span className="sr-only"> for {name}</span>
      </span>
      <PixelIcon name="arrow" size={16} />
    </Link>
  );
}

/** The ones that are a few lines and a link. */
export function SmallerProjects() {
  return (
    <>
      <div className="grid gap-x-14 gap-y-7 lg:grid-cols-2">
        {smaller.map((p) => (
          <article key={p.id} id={p.id} className="scroll-mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h3 className="font-pixel text-xl">{p.name}</h3>
              <div className="flex gap-5">{p.links.map((l) => <Out key={l.url} link={l} name={p.name} />)}</div>
            </div>
            <p className="mt-1">{p.what}{p.figures && ` The best one: ${p.figures.map((f) => f.join(" ")).join(", ")}.`}</p>
            <p className="mt-1 text-[0.9375rem] text-foam">{p.stack.join(", ")}</p>
          </article>
        ))}
      </div>
      <p className="mt-7 text-soft">
        Also:{" "}
        {alsoMade.map((l, i) => (
          <span key={l.url}>
            {i > 0 && (i === alsoMade.length - 1 ? " and " : ", ")}
            <a className="link" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>
          </span>
        ))}
        .
      </p>
    </>
  );
}

function Card({ to, shot, name, what, beside = false }: { to: string; shot: string; name: string; what: string; beside?: boolean }) {
  return (
    <Link href={to} target={to.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className={`go group ${beside ? "grid items-center gap-x-6 gap-y-4 sm:grid-cols-[1.1fr_1fr]" : "block"}`}>
      <span className={`frame block transition-transform duration-200 group-hover:-translate-y-1 ${beside ? "" : "mb-4"}`}>
        <PixelImage src={`/shots/${shot}.webp`} alt="" />
      </span>
      <span className="block">
        <span className="flex items-center gap-2 font-pixel text-xl">
          {name}
          <PixelIcon name="arrow" size={16} />
        </span>
        <span className="mt-1 block text-[0.9375rem] text-soft">{what}</span>
      </span>
    </Link>
  );
}

export function DesktopCards() {
  return (
    <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {[hull, ...desktopApps].map((a) => (
        <Card key={a.id} to={a.links[0].url} shot={a.id} name={a.name} what={a.what} />
      ))}
    </div>
  );
}

export function ClientCards() {
  return (
    <div className="grid gap-x-14 gap-y-8 lg:grid-cols-2">
      {clientWork.map((p) => (
        <Card key={p.id} beside to={p.links[0].url} shot={p.shot!} name={p.name} what={p.what} />
      ))}
    </div>
  );
}
