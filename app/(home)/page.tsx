import Image from "next/image";
import { Arcade } from "@/components/Arcade";
import { Clock, Uttarayan } from "@/components/Clock";
import { Dock } from "@/components/Dock";
import { LogoDust } from "@/components/LogoDust";
import { PixelIcon } from "@/components/PixelIcon";
import { Portrait } from "@/components/Portrait";
import { Riverfront } from "@/components/Riverfront";
import { Skills } from "@/components/Skills";
import { Work } from "@/components/Work";
import { education, links, me, videos } from "@/data/site";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: me.name,
  alternateName: me.handle,
  url: me.url,
  image: me.url + me.photo,
  email: `mailto:${me.email}`,
  jobTitle: "Software developer",
  homeLocation: { "@type": "City", name: "Ahmedabad" },
  affiliation: { "@type": "CollegeOrUniversity", name: "Adani University" },
  sameAs: links.map((l) => l.url),
};

function Section({ id, title, className = "", children }: { id?: string; title: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-5 ${className}`}>
      <h2 className="mb-4 font-pixel text-[1.625rem] leading-tight">{title}</h2>
      {children}
    </section>
  );
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <header id="top" className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-5 z-10">
          <div className="column flex items-start justify-between text-[0.9375rem] font-medium text-white [[data-theme=day]_&]:text-[#232136]">
            <Image src="/logo.png" alt="VYEOS" width={117} height={28} priority unoptimized className="[[data-theme=day]_&]:brightness-[.2]" />
            <span className="tabular-nums"><Clock /></span>
          </div>
        </div>
        <Riverfront />
      </header>

      <main className="column space-y-14 pb-28">
        <section className="flex flex-wrap items-center gap-x-8 gap-y-5 pt-4 lg:flex-nowrap">
          <div className="grid flex-1 grid-cols-[auto_1fr] gap-x-5 gap-y-3 sm:gap-x-8">
            <div className="sm:row-span-2"><Portrait name={me.name} src={me.photo} /></div>
            <h1 className="self-center font-pixel text-[2rem] leading-none sm:self-end sm:text-[3rem]">{me.name}</h1>
            <p className="max-w-[36rem] max-sm:col-span-2 sm:text-[1.0625rem]">
              I build web platforms for clients, and native desktop apps in Rust. Third-year computer science student at Adani University, Ahmedabad.
            </p>
          </div>
          <div className="shrink-0">
            <p className="mb-3">Hiring, or have something to build?</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={`mailto:${me.email}`} className="btn"><PixelIcon name="mail" size={20} />Email me</a>
              <a href={me.resume} target="_blank" className="btn btn-quiet"><PixelIcon name="doc" size={20} />Résumé</a>
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
              {links.map((l) => (
                <li key={l.url}><a className="link" href={l.url} target="_blank" rel="me noreferrer">{l.name}</a></li>
              ))}
            </ul>
          </div>
        </section>

        <Section id="work" title="Work"><Work /></Section>

        <div className="grid gap-x-14 gap-y-14 lg:grid-cols-2">
          <div className="space-y-10">
            <Section title="What I work with"><Skills /></Section>
            <Section title="Education">
              <ul className="space-y-2.5">
                {education.map((e) => (
                  <li key={e.place} className="flex flex-wrap justify-between gap-x-6">
                    <span className="font-semibold">{e.place}</span>
                    <span className="text-soft">{e.when}</span>
                    <span className="w-full text-[0.9375rem] text-soft">{e.what}</span>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
          <div className="space-y-10">
            <Section id="arcade" title="Arcade">
              <Arcade />
              <p className="mt-4 text-[0.9375rem] text-soft">
                The kites at the top are a game too. On 14 January, for Uttarayan, all of Ahmedabad flies them from its roofs.
                <Uttarayan />
              </p>
            </Section>
            <Section title="On YouTube">
              <p>Short videos about Linux, Windows and web development.</p>
              <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5">
                {videos.map((v) => (
                  <li key={v.id}><a className="link" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">{v.title}</a></li>
                ))}
              </ul>
            </Section>
          </div>
        </div>

        <Section id="contact" title="Say hello">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <a className="link break-all sm:text-xl" href={`mailto:${me.email}`}>{me.email}</a>
            <a href={me.dm} target="_blank" rel="noreferrer" className="btn btn-quiet"><PixelIcon name="x" size={20} />DM me on X</a>
          </div>
          <div className="mx-auto mt-8 max-w-80"><LogoDust /></div>
          <p className="mt-3 text-center text-soft">{me.tagline}.</p>
        </Section>
      </main>
      <Dock />
    </>
  );
}
