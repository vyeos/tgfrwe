import type { Row } from "@/components/apps/shared/bars";

// From bench/opening.csv and rust-apps/video-kit/benchmark/results.csv.
export const opening: Row[] = [
  { name: "Leaf", value: 412, own: true },
  { name: "SumatraPDF", value: 413 },
  { name: "Acrobat", value: 949 },
  { name: "Brave", value: 1164 },
];

export const memory: Row[] = [
  { name: "SumatraPDF", value: 8.3 },
  { name: "Leaf", value: 56.0, own: true },
  { name: "Ely PDF", value: 126.2 },
  { name: "Brave", value: 285 },
  { name: "Acrobat", value: 798.6 },
];
