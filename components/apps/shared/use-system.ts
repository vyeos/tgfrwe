"use client";

import { useSyncExternalStore } from "react";
import type { System } from "./apps";

/** The visitor's system; "phone" where none of the apps run; null until known. */
export type Visitor = System | "phone" | null;

function read(): Visitor {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "phone";
  if (/Windows/.test(ua)) return "windows";
  if (/Mac OS X|Macintosh/.test(ua)) return "mac";
  if (/Linux|X11|CrOS/.test(ua)) return "linux";
  return "windows";
}

const never = () => () => {};
export const useSystem = () => useSyncExternalStore<Visitor>(never, read, () => null);
export const useIsMac = () => useSystem() === "mac";
