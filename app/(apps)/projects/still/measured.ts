import type { Row } from "@/components/apps/shared/bars";

// From bench/opening.csv and rust-apps/video-kit/benchmark/results.csv.
export const openingSmall: Row[] = [
  { name: "Still", value: 313, own: true },
  { name: "IrfanView", value: 225 },
  { name: "Windows Photos", value: 917 },
];
export const openingBig: Row[] = [
  { name: "Still", value: 297, own: true },
  { name: "IrfanView", value: 314 },
  { name: "Windows Photos", value: 1032 },
];

export const memorySmall: Row[] = [
  { name: "Still", value: 56.3, own: true },
  { name: "IrfanView", value: 38.2 },
  { name: "Windows Photos", value: 204.6 },
];
export const memoryBig: Row[] = [
  { name: "Still", value: 57.6, own: true },
  { name: "IrfanView", value: 156.1 },
  { name: "Windows Photos", value: 254.9 },
];
