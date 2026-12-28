import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[]; k: number }

export const dequeWindowMax: AlgoDef<In> = {
  id: 'deque-window-max',
  title: 'Monotonic Deque: Sliding Window Maximum',
  summary: 'Keep a deque of indices with decreasing values; the front is always the maximum of the current window.',
  intuition: 'If a new value is bigger than the ones at the back, those can never be the maximum again (the new one is later and larger), so drop them. What remains is decreasing, the front is the max, and it leaves from the front when it slides out of the window.',
  invariant: 'The deque holds indices inside the window with strictly decreasing values; the front index is the window maximum.',
  traps: [
    'Store indices, not values, so you can tell when the front has left the window (index <= i - k).',
    'Evict from the front for expiry, from the back for dominance: two different checks.',
    'Only start recording answers once i >= k - 1 (the first full window).',
    'A heap also works in O(n log k) but needs lazy deletion; the deque is O(n).',
  ],
  variations: ['Sliding window minimum (flip the comparison).', 'Shortest subarray with sum at least K (deque over prefix sums).', 'Jump game VI / constrained DP with a window max.'],
  problems: [{ n: 239, title: 'Sliding Window Maximum' }, { n: 862, title: 'Shortest Subarray with Sum at Least K' }, { n: 1438, title: 'Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit' }, { n: 1696, title: 'Jump Game VI' }],
  complexity: { time: 'O(n)', space: 'O(k)', why: 'Each index is appended once and removed once, from either end.' },
  code: [
    { key: 'init', text: 'const dq = []; const out = [];' },
    { key: 'loop', text: 'for (let i = 0; i < n; i++) {' },
    { key: 'expire', text: '  if (dq[0] <= i - k) dq.shift();' },
    { key: 'dominate', text: '  while (dq.length && a[dq.at(-1)] <= a[i]) dq.pop();' },
    { key: 'push', text: '  dq.push(i);' },
    { key: 'emit', text: '  if (i >= k - 1) out.push(a[dq[0]]);' },
    { key: 'end', text: '}' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: 'Classic k=3', input: { arr: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 } },
    { label: 'Decreasing', input: { arr: [9, 8, 7, 6, 5], k: 2 } },
    { label: 'Equal values', input: { arr: [4, 4, 4, 4], k: 2 } },
    { label: 'k = 1', input: { arr: [2, 5, 1], k: 1 } },
    { label: 'k = n', input: { arr: [3, 1, 4], k: 3 } },
  ],
  random: (rng) => { const n = randInt(rng, 1, 12); return { arr: Array.from({ length: n }, () => randInt(rng, -5, 9)), k: randInt(rng, 1, n) }; },
  format: (i) => `${i.arr.join(', ')} | k ${i.k}`,
  parse: (t) => { const [a, k] = t.split('|'); const arr = parseNumbers(a ?? '', 1, 14); const kk = Number((k ?? '').replace(/k/i, '').trim()); return arr && Number.isInteger(kk) && kk >= 1 && kk <= arr.length ? { arr, k: kk } : null; },
  run({ arr: a, k }, rec) {
    const dq: number[] = [];
    const out: number[] = [];
    const view = (i: number, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let x = Math.max(0, i - k + 1); x <= i; x++) m[x] = 'visited';
      for (const d of dq) m[d] = 'compare';
      Object.assign(m, marks);
      return [
        { kind: 'array' as const, title: `Input (window size ${k})`, items: [...a], marks: m, pointers: [{ name: 'i', index: i }] },
        { kind: 'items' as const, title: 'Deque of indices (front on the left)', variant: 'queue' as const, items: dq.map((d) => `${d} (${a[d]})`) },
        { kind: 'array' as const, title: 'Window maxima', items: [...out] },
      ];
    };
    rec.frame({ line: 'init', note: 'We keep a line of candidates for the biggest number in the window, ordered from biggest (front) to smallest (back).', panels: view(0), vars: { k } });
    for (let i = 0; i < a.length; i++) {
      if (dq.length && dq[0] <= i - k) {
        const f = dq.shift()!;
        rec.frame({ line: 'expire', note: `The front candidate has slid out of the window, so it is removed.`, panels: view(i, { [f]: 'dim' }), vars: { i, expired: f } });
      }
      while (dq.length) {
        rec.compare();
        if (a[dq[dq.length - 1]] > a[i]) break;
        const b = dq.pop()!;
        rec.frame({ line: 'dominate', note: `${a[b]} is older and no bigger than the new ${a[i]}. It will leave the window first, so it can never be the biggest again. We drop it.`, panels: view(i, { [b]: 'swap', [i]: 'active' }), vars: { i, popped: b } });
      }
      dq.push(i); rec.write();
      rec.frame({ line: 'push', note: `${a[i]} joins the back. The line stays biggest to smallest, so the front is always the window's maximum.`, panels: view(i, { [i]: 'active' }), vars: { i, front: dq[0] } });
      if (i >= k - 1) {
        out.push(a[dq[0]]);
        rec.frame({ line: 'emit', note: `The window is full, and its biggest number is the one at the front: ${a[dq[0]]}.`, panels: view(i, { [dq[0]]: 'found' }), vars: { i, max: a[dq[0]] } });
      }
    }
    rec.frame({ line: 'done', note: `Done. ${out.length} window maximums found in a single pass; each number joined the line once and left once.`, panels: view(a.length - 1), vars: {} });
    return out;
  },
  reference: ({ arr, k }) => { const r: number[] = []; for (let i = 0; i + k <= arr.length; i++) r.push(Math.max(...arr.slice(i, i + k))); return r; },
};
