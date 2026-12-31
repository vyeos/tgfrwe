import type { Metadata } from "next";
import Link from "next/link";
import { Dock } from "@/components/Dock";
import { ClientCards, DesktopCards, SmallerProjects } from "@/components/Projects";
import { me } from "@/data/site";

const description = "Desktop apps in Rust, web platforms for clients, and smaller things: everything Rudra Patel has built and can show.";

export const metadata: Metadata = {
  title: "Projects",
  description,
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", url: "/projects", siteName: me.name, title: "Projects", description },
};

function Group({ title, about, children }: { title: string; about?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline gap-x-5">
        <h2 className="font-pixel text-[1.625rem] leading-tight">{title}</h2>
        {about && <p className="text-soft">{about}</p>}
      </div>
      {children}
    </section>
  );
}

export default function Projects() {
  return (
    <>
      <main id="top" className="column space-y-12 pt-8 pb-28">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <h1 className="font-pixel text-[2.125rem] leading-none sm:text-[3rem]">Projects</h1>
          <Link href="/" className="link">Back to the riverfront</Link>
        </div>
        <Group title="Desktop apps" about="Written in Rust, free and open source. Each has a page you can play with.">
          <DesktopCards />
        </Group>
        <Group title="Client work">
          <ClientCards />
        </Group>
        <Group title="Also built">
          <SmallerProjects />
        </Group>
      </main>
      <Dock />
    </>
  );
}
