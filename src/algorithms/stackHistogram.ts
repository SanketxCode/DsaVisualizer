import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { heights: number[] }

export const stackHistogram: AlgoDef<In> = {
  id: 'stack-histogram',
  title: 'Largest Rectangle in Histogram',
  summary: 'A stack of increasing bars; a shorter bar closes taller ones and measures the rectangle each could span.',
  intuition: 'For a bar of height h, the best rectangle that uses it as the shortest bar extends left and right until a shorter bar. A monotonic increasing stack finds both walls at once: the wall on the right is the bar that pops it, the wall on the left is the new top below it.',
  invariant: 'Stack heights are strictly increasing bottom to top, and every bar on it can still extend to the right.',
  traps: [
    'Append a sentinel height 0 at the end so the leftover bars get popped and measured.',
    'Width after a pop is i - stack.top - 1 when the stack is not empty, but i when it is empty (the bar reached the left edge).',
    'Equal heights: popping on >= or > both work, but be consistent; a missed equal bar only delays, not breaks, the answer.',
    'Store indices; the heights are looked up, and indices give the width.',
  ],
  variations: ['Maximal rectangle in a binary matrix (histogram per row).', 'Trapping rain water (another stack/two-pointer view).', 'Sum of subarray minimums (same left/right smaller idea).'],
  problems: [{ n: 84, title: 'Largest Rectangle in Histogram' }, { n: 85, title: 'Maximal Rectangle' }, { n: 42, title: 'Trapping Rain Water' }, { n: 907, title: 'Sum of Subarray Minimums' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'Each bar is pushed once and popped once; every pop does O(1) work.' },
  code: [
    { key: 'init', text: 'stack = []; best = 0; h.push(0); // sentinel' },
    { key: 'loop', text: 'for (let i = 0; i < h.length; i++) {' },
    { key: 'pop', text: '  while (stack.length && h[top] >= h[i]) {' },
    { key: 'area', text: '    const height = h[stack.pop()];' },
    { key: 'width', text: '    const width = stack.length ? i - top - 1 : i;' },
    { key: 'best', text: '    best = Math.max(best, height * width);' },
    { key: 'push', text: '  } stack.push(i);' },
    { key: 'done', text: 'return best;' },
  ],
  presets: [
    { label: 'Classic', input: { heights: [2, 1, 5, 6, 2, 3] } },
    { label: 'Increasing', input: { heights: [1, 2, 3, 4, 5] } },
    { label: 'Equal bars', input: { heights: [3, 3, 3, 3] } },
    { label: 'Single bar', input: { heights: [4] } },
    { label: 'Valley', input: { heights: [5, 1, 5] } },
  ],
  random: (rng) => ({ heights: Array.from({ length: randInt(rng, 1, 10) }, () => randInt(rng, 1, 9)) }),
  format: (i) => i.heights.join(', '),
  parse: (t) => { const a = parseNumbers(t, 1, 14, 0, 99); return a ? { heights: a } : null; },
  run({ heights }, rec) {
    const h = [...heights, 0];
    const stack: number[] = [];
    let best = 0;
    const view = (i: number, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (const s of stack) m[s] = 'compare';
      Object.assign(m, marks);
      return [
        { kind: 'bars' as const, title: 'Heights (last bar is the 0 sentinel)', items: [...h], marks: m, pointers: [{ name: 'i', index: Math.min(i, h.length - 1) }] },
        { kind: 'items' as const, title: 'Stack of indices (top on the right)', variant: 'stack' as const, items: stack.map((s) => `${s} (${h[s]})`) },
      ];
    };
    rec.frame({ line: 'init', note: 'Add a 0-height sentinel so every real bar eventually gets popped and measured.', panels: view(0), vars: { best } });
    for (let i = 0; i < h.length; i++) {
      while (stack.length) {
        rec.compare();
        if (h[stack[stack.length - 1]] < h[i]) break;
        const t = stack.pop()!;
        rec.frame({ line: 'pop', note: `Bar ${i} (height ${h[i]}) is not taller than index ${t} (height ${h[t]}), so index ${t} cannot extend further right. Pop it.`, panels: view(i, { [t]: 'swap', [i]: 'active' }), vars: { i, popped: t } });
        const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
        rec.frame({ line: 'width', note: stack.length ? `Left wall is the new top (index ${stack[stack.length - 1]}), so the width is ${i} - ${stack[stack.length - 1]} - 1 = ${width}.` : `Stack is empty: nothing shorter on the left, so the rectangle spans from the start. Width = ${i}.`, panels: view(i, { [t]: 'swap' }), vars: { height: h[t], width } });
        const area = h[t] * width;
        if (area > best) best = area;
        rec.frame({ line: 'best', note: `Area = ${h[t]} x ${width} = ${area}. Best so far: ${best}.`, panels: view(i, { [t]: 'found' }), vars: { area, best } });
      }
      stack.push(i);
      rec.frame({ line: 'push', note: `Push index ${i} (height ${h[i]}); heights on the stack remain increasing.`, panels: view(i, { [i]: 'active' }), vars: { i, best } });
    }
    rec.frame({ line: 'done', note: `All bars measured. Largest rectangle area is ${best}.`, panels: view(h.length - 1), vars: { best } });
    return best;
  },
  reference({ heights }) {
    let best = 0;
    for (let i = 0; i < heights.length; i++) { let mn = Infinity; for (let j = i; j < heights.length; j++) { mn = Math.min(mn, heights[j]); best = Math.max(best, mn * (j - i + 1)); } }
    return best;
  },
};
