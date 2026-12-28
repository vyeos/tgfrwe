import Image from "next/image";
import { Arcade } from "@/components/Arcade";
import { Clock, Uttarayan } from "@/components/Clock";
import { CopyEmail } from "@/components/CopyEmail";
import { Dock } from "@/components/Dock";
import { LogoDust } from "@/components/LogoDust";
import { PixelIcon } from "@/components/PixelIcon";
import { Portrait } from "@/components/Portrait";
import { ClientWork, OwnProjects } from "@/components/Projects";
import { Riverfront } from "@/components/Riverfront";
import { Skills } from "@/components/Skills";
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

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="column scroll-mt-4 pt-24">
      <h2 className="mb-6 font-pixel text-[1.75rem] leading-tight sm:text-[2rem]">{title}</h2>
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

      <main className="pb-40">
        <section className="column pt-6">
          <div className="flex items-center justify-between gap-6">
            <h1 className="font-pixel text-[2.125rem] leading-none sm:text-[3.5rem]">{me.name}</h1>
            <Portrait name={me.name} src={me.photo} />
          </div>
          <p className="mt-4 sm:text-lg">
            I build web platforms for clients, and native desktop apps in Rust. I&apos;m a third-year computer science student at Adani University in Ahmedabad.
          </p>
          <p className="mt-3 sm:text-lg">Hiring, or have something to build? Write to me.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={`mailto:${me.email}`} className="btn"><PixelIcon name="mail" size={20} />Email me</a>
            <a href={me.resume} target="_blank" className="btn btn-quiet"><PixelIcon name="doc" size={20} />Résumé</a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
            {links.map((l) => (
              <li key={l.url}><a className="link" href={l.url} target="_blank" rel="me noreferrer">{l.name}</a></li>
            ))}
          </ul>
        </section>

        <Section id="work" title="Client work"><ClientWork /></Section>
        <Section title="My own projects"><OwnProjects /></Section>
        <Section title="What I work with"><Skills /></Section>

        <Section id="arcade" title="Arcade">
          <p className="mb-6">
            Take a break. The kites at the top are a game too: every 14 January, for Uttarayan, all of Ahmedabad climbs onto its roofs to fly them.
            <Uttarayan />
          </p>
          <Arcade />
        </Section>

        <Section title="Education">
          <ul className="space-y-4">
            {education.map((e) => (
              <li key={e.place} className="grid gap-x-6 sm:grid-cols-[1fr_auto]">
                <span className="font-semibold">{e.place}</span>
                <span className="text-soft sm:row-span-2">{e.when}</span>
                <span className="text-soft">{e.what}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="On YouTube">
          <p>I make short videos about Linux, Windows and web development.</p>
          <ul className="mt-4 space-y-2">
            {videos.map((v) => (
              <li key={v.id}><a className="link" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">{v.title}</a></li>
            ))}
          </ul>
        </Section>

        <Section id="contact" title="Say hello">
          <p className="text-lg">Email is best: <a className="link break-all" href={`mailto:${me.email}`}>{me.email}</a></p>
          <div className="mt-5 mb-12 flex flex-wrap gap-3">
            <a href={`mailto:${me.email}`} className="btn"><PixelIcon name="mail" size={20} />Email me</a>
            <CopyEmail email={me.email} />
          </div>
          <LogoDust />
          <p className="mt-4 text-center text-soft">{me.tagline}.</p>
        </Section>
      </main>
      <Dock />
    </>
  );
}
