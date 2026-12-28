"use client";

import { read } from "./store";

let audio: AudioContext | null = null;

const TUNES = {
  tap: [[520, 0.04]],
  cut: [[660, 0.05], [880, 0.09]],
  eat: [[440, 0.04], [660, 0.05]],
  match: [[523, 0.06], [659, 0.06], [784, 0.1]],
  lose: [[330, 0.1], [247, 0.1], [165, 0.2]],
  win: [[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.2]],
} satisfies Record<string, [number, number][]>;

/** A short square-wave tune. Silent unless the visitor has switched sound on. */
export function play(name: keyof typeof TUNES) {
  if (read("sound") !== "on") return;
  audio ??= new AudioContext();
  void audio.resume();
  let at = audio.currentTime;
  for (const [pitch, length] of TUNES[name]) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "square";
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(0.035, at);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length);
    at += length;
  }
}
