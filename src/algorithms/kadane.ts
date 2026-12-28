import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const kadane: AlgoDef<number[]> = {
  id: 'arr-kadane',
  title: "Kadane's Algorithm: Maximum Subarray",
  summary: 'At each index decide: extend the best subarray ending here or start fresh at this element.',
  intuition: 'The best subarray ending at i is either a[i] alone or a[i] added to the best subarray ending at i-1. If the running sum before i is negative it only hurts, so drop it. Track the best over all endings.',
  invariant: 'cur is the maximum sum of a subarray that ends exactly at the current index; best is the maximum cur seen so far.',
  traps: [
    'All-negative arrays: the answer is the largest single element, so do not initialise best to 0.',
    'Initialise cur and best with a[0] (not 0) and start the loop at 1.',
    'The subarray must be non-empty and contiguous; this is not the same as summing positives.',
    'To return the subarray itself, remember the start index where cur reset.',
  ],
  variations: ['Return the subarray indices.', 'Maximum product subarray (track min and max).', 'Circular maximum subarray (total minus minimum subarray).'],
  problems: [{ n: 53, title: 'Maximum Subarray' }, { n: 152, title: 'Maximum Product Subarray' }, { n: 918, title: 'Maximum Sum Circular Subarray' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'A single pass with constant work per element.' },
  code: [
    { key: 'init', text: 'let cur = a[0], best = a[0];' },
    { key: 'loop', text: 'for (let i = 1; i < n; i++) {' },
    { key: 'extend', text: '  cur = Math.max(a[i], cur + a[i]);' },
    { key: 'best', text: '  best = Math.max(best, cur);' },
    { key: 'end', text: '}' },
    { key: 'ret', text: 'return best;' },
  ],
  presets: [
    { label: 'Classic', input: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
    { label: 'All negative', input: [-8, -3, -6, -2, -5, -4] },
    { label: 'All positive', input: [1, 2, 3, 4] },
    { label: 'Single element', input: [-1] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 1, 10) }, () => randInt(rng, -9, 9)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 1, 14, -99, 99),
  run(a, rec) {
    let cur = a[0];
    let best = a[0];
    let start = 0;
    let bs = 0;
    let be = 0;
    const view = (i: number) => {
      const m: Record<number, Mark> = {};
      for (let k = bs; k <= be; k++) m[k] = 'found';
      for (let k = start; k <= i; k++) m[k] = k >= bs && k <= be ? 'found' : 'active';
      return [{ kind: 'array' as const, items: [...a], marks: m, range: [start, i] as [number, number], pointers: [{ name: 'i', index: i }] }];
    };
    rec.frame({ line: 'init', note: `Start with the first element: cur = best = ${cur}.`, panels: view(0), vars: { cur, best } });
    for (let i = 1; i < a.length; i++) {
      rec.compare();
      if (cur + a[i] >= a[i]) {
        rec.frame({ line: 'extend', note: `cur ${cur} is not negative, so keep it: extend to ${cur + a[i]}.`, panels: view(i), vars: { i, cur, best } });
        cur += a[i];
      } else {
        start = i;
        rec.frame({ line: 'extend', note: `cur ${cur} is negative and would only drag ${a[i]} down. Start fresh at i=${i}: cur = ${a[i]}.`, panels: view(i), vars: { i, cur, best } });
        cur = a[i];
      }
      if (cur > best) { best = cur; bs = start; be = i; }
      rec.frame({ line: 'best', note: `best = max(best, cur) = ${best}${be === i ? ' (a new best)' : ''}.`, panels: view(i), vars: { i, cur, best } });
    }
    rec.frame({ line: 'ret', note: `Maximum subarray sum is ${best}, from index ${bs} to ${be}.`, panels: view(a.length - 1), vars: { best } });
    return best;
  },
  reference(a) {
    let b = -Infinity;
    for (let i = 0; i < a.length; i++) { let s = 0; for (let j = i; j < a.length; j++) { s += a[j]; b = Math.max(b, s); } }
    return b;
  },
};
