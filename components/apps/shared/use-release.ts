"use client";

import { useEffect, useState } from "react";
import { apps, type AppId } from "./apps";

type Release = { version: string; sizes: Record<string, number> };

const known = new Map<AppId, Promise<Release | null>>();

async function ask(id: AppId): Promise<Release | null> {
  const key = `release-${id}`;
  try {
    const kept = JSON.parse(sessionStorage.getItem(key) ?? "null") as (Release & { at: number }) | null;
    if (kept && Date.now() - kept.at < 3_600_000) return kept;
  } catch {}
  try {
    const answer = await fetch(`https://api.github.com/repos/vyeos/${id}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
    if (!answer.ok) return null;
    const r = (await answer.json()) as { tag_name: string; assets: { name: string; size: number }[] };
    const release = { version: r.tag_name.replace(/^v/, ""), sizes: Object.fromEntries(r.assets.map((a) => [a.name, a.size])) };
    try {
      sessionStorage.setItem(key, JSON.stringify({ ...release, at: Date.now() }));
    } catch {}
    return release;
  } catch {
    return null;
  }
}

/** The newest release's number and file sizes: what was newest at build time, then what GitHub says. */
export function useRelease(id: AppId): Release {
  const [release, set] = useState<Release>(() => ({
    version: apps[id].version,
    sizes: Object.fromEntries(apps[id].files.map((f) => [f.name, f.size])),
  }));
  useEffect(() => {
    let here = true;
    if (!known.has(id)) known.set(id, ask(id));
    known.get(id)!.then((r) => here && r && set(r));
    return () => {
      here = false;
    };
  }, [id]);
  return release;
}
