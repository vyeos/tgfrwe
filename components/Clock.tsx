"use client";

import { useSyncExternalStore } from "react";

const every = (ms: number) => (changed: () => void) => {
  const id = setInterval(changed, ms);
  return () => clearInterval(id);
};
const tick = every(1000);

const time = () =>
  new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

/** Days until the next 14 January, counted in Ahmedabad. */
function days() {
  const [y, m, d] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).split("-").map(Number);
  const today = Date.UTC(y, m - 1, d);
  const thisYear = Date.UTC(y, 0, 14);
  const next = today <= thisYear ? thisYear : Date.UTC(y + 1, 0, 14);
  return Math.round((next - today) / 86400000);
}

export function Clock() {
  const now = useSyncExternalStore(tick, time, () => "");
  return <>{now && `${now} in Ahmedabad`}</>;
}

export function Uttarayan() {
  const left = useSyncExternalStore(tick, days, () => -1);
  if (left < 0) return null;
  return <> {left === 0 ? "That's today." : left === 1 ? "That's tomorrow." : `That's ${left} days away.`}</>;
}
