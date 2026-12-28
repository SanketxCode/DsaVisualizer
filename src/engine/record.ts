import type { AlgoDef, Frame, FrameInput, Ops, Recorder } from './types';

export const MAX_FRAMES = 4000;

export interface Trace { frames: Frame[]; result: unknown; truncated: boolean }

class Stop extends Error {}

export function runTrace<I>(algo: AlgoDef<I>, input: I): Trace {
  const frames: Frame[] = [];
  const ops: Ops = { comparisons: 0, writes: 0 };
  let truncated = false;
  const rec: Recorder = {
    frame(f: FrameInput) {
      if (frames.length >= MAX_FRAMES) { truncated = true; throw new Stop(); }
      frames.push({ line: f.line, note: f.note, panels: structuredClone(f.panels), vars: { ...(f.vars ?? {}) }, ops: { ...ops } });
    },
    compare(n = 1) { ops.comparisons += n; },
    write(n = 1) { ops.writes += n; },
  };
  let result: unknown;
  try { result = algo.run(structuredClone(input), rec); } catch (e) { if (!(e instanceof Stop)) throw e; }
  return { frames, result, truncated };
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const randInt = (rng: () => number, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
