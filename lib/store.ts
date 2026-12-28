"use client";

import { useCallback, useSyncExternalStore } from "react";

const EVENT = "vyeos:store";

export function read(key: string): string | null {
  try {
    return localStorage.getItem(`vyeos:${key}`);
  } catch {
    return null;
  }
}

export function write(key: string, value: string) {
  try {
    localStorage.setItem(`vyeos:${key}`, value);
  } catch {
    // Private windows may refuse; the page works without it.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(changed: () => void) {
  window.addEventListener(EVENT, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(EVENT, changed);
    window.removeEventListener("storage", changed);
  };
}

/** A string kept in this browser. It is null on the server and until something is saved. */
export function useStored(key: string) {
  const value = useSyncExternalStore(subscribe, () => read(key), () => null);
  const set = useCallback((next: string) => write(key, next), [key]);
  return [value, set] as const;
}

/** A best score. `submit` returns true when the score beats the old one. */
export function useBest(key: string, better: "higher" | "lower" = "higher") {
  const [raw] = useStored(`best:${key}`);
  const submit = useCallback(
    (score: number) => {
      const old = read(`best:${key}`);
      const wins = old === null || (better === "higher" ? score > Number(old) : score < Number(old));
      if (wins && score > 0) write(`best:${key}`, String(score));
      return wins && score > 0;
    },
    [key, better],
  );
  return [raw === null ? null : Number(raw), submit] as const;
}
