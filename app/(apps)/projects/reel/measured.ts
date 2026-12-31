import type { Row } from "@/components/apps/shared/bars";

// From rust-apps/video-kit/benchmark/players.csv, 27 December 2026.
const pair = (reel: number, vlc: number): Row[] => [
  { name: "Reel", value: reel, own: true },
  { name: "VLC", value: vlc },
];

export const memory = { hd: pair(141.7, 337.2), uhd: pair(247.5, 966.6) };
export const first = { hd: pair(650, 568), uhd: pair(807, 607) };
export const processor = { hd: pair(10.1, 9.1), uhd: pair(20.5, 11.9) };
