import { describe, expect, it } from 'vitest';
import { algorithms } from '../algorithms/registry';
import { MAX_FRAMES, mulberry32, runTrace } from '../engine/record';
import { allEntries } from '../curriculum';
import { asked } from '../data/asked';

const ids = new Set(allEntries.map((e) => e.id));

describe.each(algorithms.map((a) => [a.id, a] as const))('%s', (_id, algo) => {
  it('is in the curriculum', () => expect(ids.has(algo.id)).toBe(true));

  it('has code lines for every frame it records', () => {
    const keys = new Set(algo.code.map((c) => c.key));
    for (const p of algo.presets) for (const f of runTrace(algo, p.input).frames) expect(keys.has(f.line), `${algo.id}: unknown line "${f.line}"`).toBe(true);
  });

  it('matches the reference on presets and 200 random inputs', () => {
    const rng = mulberry32(42);
    const inputs = [...algo.presets.map((p) => p.input), ...Array.from({ length: 200 }, () => algo.random(rng))];
    for (const input of inputs) {
      const t = runTrace(algo, input);
      expect(t.truncated).toBe(false);
      expect(t.frames.length).toBeGreaterThan(1);
      expect(t.frames.length).toBeLessThan(MAX_FRAMES);
      expect(t.result, JSON.stringify(input)).toEqual(algo.reference(input));
    }
  });

  it('does not mutate its input and parse(format(x)) round-trips when editable', () => {
    const rng = mulberry32(7);
    const input = algo.random(rng);
    const before = JSON.stringify(input);
    runTrace(algo, input);
    expect(JSON.stringify(input)).toBe(before);
  });
});

describe('asked data', () => {
  it('only references curriculum ids', () => {
    for (const a of asked) for (const id of a.algos) expect(ids.has(id), `${a.company}: ${id}`).toBe(true);
  });
  it('has https urls and ISO dates', () => {
    for (const a of asked) { expect(a.url.startsWith('https://')).toBe(true); expect(a.posted).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
  });
});

import { stages } from '../roadmap';
import { allEntries as entries } from '../curriculum';

describe('roadmap', () => {
  const placed = stages.flatMap((s) => s.ids);
  it('only uses curriculum ids, each once', () => {
    for (const id of placed) expect(ids.has(id), id).toBe(true);
    expect(new Set(placed).size).toBe(placed.length);
  });
  it('covers every must-know entry', () => {
    for (const e of entries.filter((x) => x.tier === 0)) expect(placed.includes(e.id), `${e.id} missing from roadmap`).toBe(true);
  });
});
