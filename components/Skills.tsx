"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { skills, type Use } from "@/data/site";
import { play } from "@/lib/sound";

function find(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ block: "start" });
  el.classList.remove("found");
  void el.offsetWidth;
  el.classList.add("found");
  return true;
}

function Where({ use }: { use: Use }) {
  const router = useRouter();
  if (use.at) {
    return (
      // The smaller projects are on the page of all projects.
      <button type="button" className="link" onClick={() => find(use.at!) || router.push(`/projects#${use.at}`)}>
        {use.label}
      </button>
    );
  }
  return <a className="link" href={use.url} target="_blank" rel="noreferrer">{use.label}</a>;
}

export function Skills() {
  const all = skills.flatMap((g) => g.items);
  const [on, setOn] = useState("Rust");
  const used = all.find((s) => s.name === on)!.used;

  return (
    <div>
      <p className="min-h-[3.4em]" aria-live="polite">
        I used <strong className="font-pixel font-normal text-link">{on}</strong> in{" "}
        {used.map((u, i) => (
          <span key={u.label}>
            {i > 0 && (i === used.length - 1 ? " and " : ", ")}
            <Where use={u} />
          </span>
        ))}
        .
      </p>
      <dl className="mt-5 space-y-5">
        {skills.map((g) => (
          <div key={g.group} className="grid gap-x-6 gap-y-2 sm:grid-cols-[9rem_1fr]">
            <dt className="pt-1 text-soft">{g.group}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {g.items.map((s) =>
                s.used.length ? (
                  <button
                    key={s.name}
                    type="button"
                    aria-pressed={on === s.name}
                    onClick={() => {
                      setOn(s.name);
                      play("tap");
                    }}
                    className="bg-raised px-3 py-1.5 transition-transform hover:-translate-y-0.5 active:translate-y-0.5 aria-pressed:bg-gold aria-pressed:text-[#232136]"
                  >
                    {s.name}
                  </button>
                ) : (
                  <span key={s.name} className="px-3 py-1.5">{s.name}</span>
                ),
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
