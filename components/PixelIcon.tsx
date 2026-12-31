import { ICONS, type IconName, type Sprite } from "@/lib/sprites";

/** Turns rows of pixels into one path, joining neighbours in a row. */
function toPath(sprite: Sprite, key: string) {
  let d = "";
  sprite.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== key) continue;
      let end = x;
      while (row[end + 1] === key) end++;
      d += `M${x} ${y}h${end - x + 1}v1H${x}z`;
      x = end;
    }
  });
  return d;
}

export function PixelIcon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${ICONS[name][0].length} ${ICONS[name].length}`} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" className="shrink-0">
      <path d={toPath(ICONS[name], "#")} />
    </svg>
  );
}

export function PixelSprite({ sprite, colours, size }: { sprite: Sprite; colours: Record<string, string>; size: number }) {
  const w = sprite[0].length;
  const h = sprite.length;
  return (
    <svg width={w * size} height={h * size} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {Object.entries(colours).map(([key, fill]) => (
        <path key={key} d={toPath(sprite, key)} fill={fill} />
      ))}
    </svg>
  );
}
