/** Sums for the search box: + - * / % ^ and brackets, worked out by hand so that nothing typed is ever run. */
export function sum(text: string): number | null {
  const parts = text.replaceAll("×", "*").replaceAll("÷", "/").match(/\d+\.?\d*|\.\d+|[-+*/%^()]/g);
  if (!parts || parts.join("") !== text.replaceAll("×", "*").replaceAll("÷", "/").replace(/\s/g, "")) return null;
  let i = 0;
  const atom = (): number => {
    const p = parts[i++];
    if (p === "-") return -power();
    if (p === "(") {
      const v = add();
      if (parts[i++] !== ")") throw 0;
      return v;
    }
    const v = Number(p);
    if (p === undefined || Number.isNaN(v)) throw 0;
    return v;
  };
  const power = (): number => {
    const v = atom();
    return parts[i] === "^" ? (i++, v ** power()) : v;
  };
  const times = () => {
    let v = power();
    while (["*", "/", "%"].includes(parts[i])) {
      const o = parts[i++];
      const r = power();
      v = o === "*" ? v * r : o === "/" ? v / r : v % r;
    }
    return v;
  };
  const add = () => {
    let v = times();
    while (["+", "-"].includes(parts[i])) v = parts[i++] === "+" ? v + times() : v - times();
    return v;
  };
  try {
    const v = add();
    return i === parts.length && Number.isFinite(v) ? Number(v.toPrecision(12)) : null;
  } catch {
    return null;
  }
}
