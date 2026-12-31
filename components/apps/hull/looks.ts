/** Hull's ten looks, from hull/src/ui/looks.rs. */
export type Look = { id: string; name: string; about: string; bg: string; fg: string; accent: string; font?: string; mono?: string; corners: "sharp" | "soft" | "round"; glass: number; /** The photograph this page puts behind it. */ photo: string };

const segoe = '"Segoe UI Variable Display", ';
const cascadia = '"Cascadia Mono", "Cascadia Code", ';

export const looks: Look[] = [
  { id: "studio", name: "Studio", about: "Graphite and indigo, quiet. Hull as it comes.", bg: "#141417", fg: "#fafafa", accent: "#7c8cff", corners: "soft", glass: 0, photo: "milky-way" },
  // Worked out from the photo by Hull’s own rule (hull/src/sys/wallpaper.rs); see `walls`.
  { id: "wallpaper", name: "Wallpaper", about: "The colours of the wallpaper, on see-through panels. Change the picture and Hull follows.", bg: "#131211", fg: "#f6f5f4", accent: "#cfa281", corners: "round", glass: 45, photo: "moraine" },
  { id: "harbour", name: "Harbour", about: "Deep water before dawn, with a cold light on it.", bg: "#0c1821", fg: "#dfebf1", accent: "#62c6e3", mono: cascadia, corners: "soft", glass: 30, photo: "water" },
  { id: "nocturne", name: "Nocturne", about: "A violet night, round and a little see-through.", bg: "#16141f", fg: "#ebe8f5", accent: "#b7a1ff", font: segoe, mono: cascadia, corners: "round", glass: 35, photo: "aurora" },
  { id: "ember", name: "Ember", about: "Charcoal with the last of the fire in it.", bg: "#1a1614", fg: "#f4eae2", accent: "#f0955f", mono: "Consolas, ", corners: "round", glass: 0, photo: "embers" },
  { id: "phosphor", name: "Phosphor", about: "A green terminal, square and solid.", bg: "#0b0f0c", fg: "#c6e8cd", accent: "#63dc8c", font: `${cascadia}var(--font-mono), `, mono: cascadia, corners: "sharp", glass: 0, photo: "mist" },
  { id: "monolith", name: "Monolith", about: "Black and white, nothing else.", bg: "#000000", fg: "#f4f4f4", accent: "#ffffff", font: "Bahnschrift, ", mono: "Consolas, ", corners: "sharp", glass: 0, photo: "arches" },
  { id: "porcelain", name: "Porcelain", about: "Clean and light, with a clear blue.", bg: "#f7f8fa", fg: "#1b1e25", accent: "#2c67e0", corners: "soft", glass: 30, photo: "snow" },
  { id: "broadsheet", name: "Broadsheet", about: "Newsprint and ink, set in a book face.", bg: "#f5f0e6", fg: "#231f1a", accent: "#a63a1e", font: '"Sitka Text", Georgia, ', mono: "Consolas, ", corners: "sharp", glass: 0, photo: "dunes" },
  { id: "sorbet", name: "Sorbet", about: "Pale rose and berry, soft all over.", bg: "#fcf2f3", fg: "#35212b", accent: "#be3a68", font: segoe, mono: cascadia, corners: "round", glass: 30, photo: "blossom2" },
];

/** What Hull makes of six photographs. The colours are the ones it takes from them on a PC. */
export const walls: { photo: string; name: string; bg: string; fg: string; accent: string }[] = [
  { photo: "moraine", name: "A lake at dawn", bg: "#131211", fg: "#f6f5f4", accent: "#cfa281" },
  { photo: "water", name: "Open sea", bg: "#101314", fg: "#f2f6f7", accent: "#72c3de" },
  { photo: "embers", name: "Burning clouds", bg: "#151010", fg: "#f7f3f2", accent: "#df7b71" },
  { photo: "blossom", name: "Cherry blossom", bg: "#111314", fg: "#f3f5f7", accent: "#7bb0d6" },
  { photo: "dunes", name: "Dunes", bg: "#151210", fg: "#f7f4f2", accent: "#cf9581" },
  { photo: "firs", name: "Fir trees", bg: "#111313", fg: "#f4f6f6", accent: "#81c9cf" },
];

export const photo = (name: string, small = false) => (name === "milky-way" ? (small ? "/projects/hull/wallpaper-1440.webp" : "/projects/hull/wallpaper.webp") : `/projects/hull/photos/${name}${small ? "-960" : ""}.webp`);

const bright = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000;
};
const radii = { sharp: ["0px", "0px", "0px"], soft: ["10px", "16px", "22px"], round: ["99px", "26px", "34px"] };

export function dress(l: Look, glass = l.glass) {
  const [small, panel, win] = radii[l.corners];
  const light = bright(l.bg) > 140;
  return {
    "--bg": l.bg,
    "--fg": l.fg,
    "--accent": l.accent,
    "--on-accent": bright(l.accent) > 128 ? "#0d0d12" : "#ffffff",
    "--panel": `color-mix(in srgb, ${l.bg} ${100 - glass * 0.7}%, transparent)`,
    "--blur": glass ? "blur(28px) saturate(1.3)" : "none",
    "--muted": `color-mix(in oklab, ${l.fg} ${light ? 74 : 68}%, ${l.bg})`,
    "--line": `color-mix(in srgb, ${l.fg} 13%, transparent)`,
    "--fill": `color-mix(in srgb, ${l.fg} 7%, transparent)`,
    "--rival": `color-mix(in oklab, ${l.fg} 42%, ${l.bg})`,
    "--radius": small,
    "--panel-radius": panel,
    "--win-radius": win,
    "--round": l.corners === "sharp" ? "0px" : l.corners === "soft" ? "12px" : "99px",
    "--ui": `${l.font ?? '"Segoe UI Variable Text", '}"Segoe UI", var(--font-ui), sans-serif`,
    "--mono": `${l.mono ?? ""}var(--font-mono), monospace`,
    colorScheme: light ? "light" : "dark",
  } as React.CSSProperties;
}
