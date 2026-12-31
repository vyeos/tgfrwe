"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Row = { name: string; value: number; own?: boolean };

/**
 * One measure, one bar a row, the app's own in the accent. A table, so it reads as one without the bars.
 * With `race`, bars grow in real time: a bar of 900 ms takes 900 ms.
 */
export function Bars({ title, note, rows, unit, digits = 0, race = false }: { title: string; note?: string; rows: Row[]; unit: string; digits?: number; race?: boolean }) {
  const max = Math.max(...rows.map((r) => r.value));
  const own = rows.find((r) => r.own);
  const box = useRef<HTMLTableElement>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!race) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setRun((n) => n || 1);
        seen.disconnect();
      }
    }, { threshold: 0.6 });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, [race]);

  const compared = (r: Row) => {
    if (!own || r.own || r.value === own.value) return null;
    const more = r.value > own.value;
    return `${(more ? r.value / own.value : own.value / r.value).toFixed(1)}× ${more ? "more" : "less"} than ${own.name}`;
  };

  return (
    <figure className="bars" data-race={race || undefined}>
      <figcaption>
        <strong>{title}</strong>
        {note && <span>{note}</span>}
        {race && (
          <button type="button" className="btn btn-small" onClick={() => setRun((n) => n + 1)}>
            Run it again
          </button>
        )}
      </figcaption>
      <table ref={box}>
        <tbody key={run} data-run={run > 0 || undefined}>
          {rows.map((r) => (
            <tr key={r.name} data-own={r.own || undefined}>
              <th scope="row">{r.name}</th>
              <td>
                <span className="bar" style={{ "--w": r.value / max, "--ms": `${r.value}ms` } as CSSProperties} />
                <span className="bar-value">
                  {r.value.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })} {unit}
                  {compared(r) && <small>{compared(r)}</small>}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
