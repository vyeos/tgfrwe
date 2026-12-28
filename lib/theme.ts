"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Mode } from "./scene";
import { write } from "./store";

function subscribe(changed: () => void) {
  const seen = new MutationObserver(changed);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => seen.disconnect();
}
const current = (): Mode => (document.documentElement.dataset.theme === "day" ? "day" : "night");

export function useMode(): Mode {
  return useSyncExternalStore(subscribe, current, () => "night");
}

export function toggleMode() {
  const next: Mode = current() === "day" ? "night" : "day";
  const apply = () => {
    document.documentElement.dataset.theme = next;
    write("theme", next);
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) apply();
  else document.startViewTransition(() => flushSync(apply));
}
