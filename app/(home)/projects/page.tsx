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
    <section className="pt-20">
      <h2 className="font-pixel text-[1.75rem] leading-tight sm:text-[2rem]">{title}</h2>
      {about && <p className="mt-2">{about}</p>}
      <div className="mt-7">{children}</div>
    </section>
  );
}

export default function Projects() {
  return (
    <>
      <main id="top" className="column max-w-[60rem]! pt-10 pb-40">
        <Link href="/" className="link">Back to the riverfront</Link>
        <h1 className="mt-12 font-pixel text-[2.125rem] leading-none sm:text-[3.5rem]">Projects</h1>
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
