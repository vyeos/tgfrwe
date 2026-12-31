"use client";

import type { ReactNode } from "react";
import { ask, type Ask as Wish } from "./pages";

/** A button in the text that works the window around it. */
export function Ask({ children, ...wish }: Wish & { children: ReactNode }) {
  return (
    <button type="button" className="ask" onClick={() => ask(wish)}>
      {children}
    </button>
  );
}
