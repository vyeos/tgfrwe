"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { useBest } from "@/lib/store";

const W = 28;
const H = 16;
const U = 8;
type Cell = [number, number];

const TURNS: Record<string, Cell> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
};
const FOOD = ["#eb6f92", "#9ccfd8", "#c4a7e7", "#7cc99a"];

const start = () => ({
  snake: [[9, 8], [8, 8], [7, 8], [6, 8]] as Cell[],
  way: [1, 0] as Cell,
  next: [] as Cell[],
  food: [19, 8] as Cell,
  eaten: 0,
});

export function Snake() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(start());
  const swipe = useRef<Cell | null>(null);
  const [state, setState] = useState<"ready" | "on" | "paused" | "over">("ready");
  const [score, setScore] = useState(0);
  const [best, submit] = useBest("snake");

  const draw = useCallback(() => {
    const ctx = canvas.current!.getContext("2d")!;
    const g = game.current;
    ctx.fillStyle = "#1b1931";
    ctx.fillRect(0, 0, W * U, H * U);
    ctx.fillStyle = "#26233f";
    for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) ctx.fillRect(x * U, y * U, U, U);
    // The food is a kite.
    const [fx, fy] = [g.food[0] * U, g.food[1] * U];
    ctx.fillStyle = FOOD[g.eaten % FOOD.length];
    [2, 4, 6, 6, 4, 2].forEach((w, i) => ctx.fillRect(fx + (U - w) / 2, fy + i, w, 1));
    ctx.fillRect(fx + 3, fy + 6, 2, 2);
    g.snake.forEach(([x, y], i) => {
      ctx.fillStyle = i === 0 ? "#ffd99b" : i % 2 ? "#f6c177" : "#e5a957";
      ctx.fillRect(x * U, y * U, U, U);
    });
    const [hx, hy] = g.snake[0];
    const [dx, dy] = g.way;
    ctx.fillStyle = "#232136";
    for (const s of [-1, 1]) {
      ctx.fillRect(hx * U + 3 + dx * 2 + (dy ? s * 2 : 0), hy * U + 3 + dy * 2 + (dx ? s * 2 : 0), 2, 2);
    }
  }, []);

  useEffect(draw, [draw]);

  const begin = () => {
    if (state !== "paused") {
      game.current = start();
      setScore(0);
    }
    setState("on");
    canvas.current!.focus({ preventScroll: true });
  };

  const turn = (to: Cell) => {
    const g = game.current;
    const from = g.next.at(-1) ?? g.way;
    if (to[0] === -from[0] && to[1] === -from[1]) return;
    if (to[0] === from[0] && to[1] === from[1]) return;
    if (g.next.length < 2) g.next.push(to);
  };

  useEffect(() => {
    if (state !== "on") return;
    let timer = 0;
    const step = () => {
      const g = game.current;
      g.way = g.next.shift() ?? g.way;
      const head: Cell = [(g.snake[0][0] + g.way[0] + W) % W, (g.snake[0][1] + g.way[1] + H) % H];
      const eats = head[0] === g.food[0] && head[1] === g.food[1];
      const body = eats ? g.snake : g.snake.slice(0, -1);
      if (body.some(([x, y]) => x === head[0] && y === head[1])) {
        setState("over");
        play(submit(g.eaten) ? "win" : "lose");
        return;
      }
      g.snake = [head, ...body];
      if (eats) {
        g.eaten++;
        setScore(g.eaten);
        play("eat");
        do g.food = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)];
        while (g.snake.some(([x, y]) => x === g.food[0] && y === g.food[1]));
      }
      draw();
      timer = window.setTimeout(step, Math.max(62, 135 - g.eaten * 3));
    };
    timer = window.setTimeout(step, 200);
    return () => clearTimeout(timer);
  }, [state, draw, submit]);

  return (
    <div>
      <div className="relative">
        <canvas
          ref={canvas}
          width={W * U}
          height={H * U}
          tabIndex={0}
          role="application"
          aria-label="Snake. Arrow keys, WASD or HJKL to steer. Space to start or pause."
          className="pixelated block w-full touch-none"
          onKeyDown={(e) => {
            const to = TURNS[e.key];
            if (to) {
              e.preventDefault();
              if (state === "on") turn(to);
            } else if (e.key === " ") {
              e.preventDefault();
              if (state === "on") setState("paused");
              else begin();
            }
          }}
          onBlur={() => setState((s) => (s === "on" ? "paused" : s))}
          onPointerDown={(e) => {
            swipe.current = [e.clientX, e.clientY];
          }}
          onPointerMove={(e) => {
            if (!swipe.current || state !== "on") return;
            const dx = e.clientX - swipe.current[0];
            const dy = e.clientY - swipe.current[1];
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
            turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
            swipe.current = [e.clientX, e.clientY];
          }}
          onPointerUp={() => {
            swipe.current = null;
          }}
        />
        {state !== "on" && (
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-[#1b1931]/75 text-center text-[#ecebf8]">
            {state === "over" && <p className="font-pixel text-2xl">{score} eaten</p>}
            <button type="button" className="btn" onClick={begin}>
              {state === "ready" ? "Play Snake" : state === "paused" ? "Carry on" : "Play again"}
            </button>
          </div>
        )}
      </div>
      <Foot left={`Eaten ${score}`} right={best === null ? "" : `Best ${best}`}>
        Arrows, WASD, HJKL or a swipe. My{" "}
        <a className="link" href="https://github.com/vyeos/love-snake" target="_blank" rel="noreferrer">first game</a> was Snake too, in Lua.
      </Foot>
    </div>
  );
}

export function Foot({ left, right, children }: { left: string; right: string; children?: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <p className="flex justify-between font-pixel">
        <span aria-live="polite">{left}</span>
        <span>{right}</span>
      </p>
      {children && <p className="mt-1 text-[0.9375rem] text-soft">{children}</p>}
    </div>
  );
}
