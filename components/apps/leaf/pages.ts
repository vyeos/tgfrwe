/** The document's pages, in order. The sidebar and the page box read this. */
export const pages = [
  { id: "title", name: "Leaf" },
  { id: "glance", name: "At a glance" },
  { id: "place", name: "Finding your place" },
  { id: "search", name: "Every match, counted" },
  { id: "tone", name: "Paper in three tones" },
  { id: "area", name: "Copy an area" },
  { id: "speed", name: "How fast it opens" },
  { id: "method", name: "How it was measured" },
  { id: "index", name: "And the rest of it" },
  { id: "keys", name: "Keys" },
  { id: "download", name: "Get Leaf" },
  { id: "colophon", name: "Colophon" },
] as const;

export type PageId = (typeof pages)[number]["id"];
export const numberOf = (id: PageId) => pages.findIndex((p) => p.id === id) + 1;

export type Tone = "light" | "dark" | "sepia";
/** What the pages may ask of the window around them. */
export type Ask = { find?: string; tone?: Tone };
export const ask = (detail: Ask) => window.dispatchEvent(new CustomEvent<Ask>("leaf", { detail }));
