import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: number[]; q: [number, number][] }

export const prefixSum: AlgoDef<In> = {
  id: 'arr-prefix-sum',
  title: 'Prefix Sums: Range Sum Queries',
  summary: 'Keep a running total once. After that, the sum of any stretch is just one subtraction.',
  intuition: 'Write down the running total after each number. The sum of any stretch is "total up to its end" minus "total just before its start": the part you do not want cancels out. You pay one pass to build the totals, and every question after that is instant.',
  invariant: 'Each running total is the sum of everything before that position, and the very first one is 0 (the sum of nothing).',
  traps: [
    'Make pre one longer than a with pre[0] = 0, so a query starting at index 0 needs no special case.',
    'Off by one: sum(l..r) inclusive is pre[r + 1] - pre[l].',
    'Sums can overflow 32-bit ints on large inputs; use 64-bit in other languages.',
    'Prefix sums answer static queries; if the array changes, use a Fenwick tree.',
  ],
  variations: ['Subarray sum equals K (prefix sum plus a hash map of counts).', '2D prefix sums for rectangle queries.', 'Difference array is the inverse operation.'],
  problems: [{ n: 303, title: 'Range Sum Query - Immutable' }, { n: 560, title: 'Subarray Sum Equals K' }, { n: 304, title: 'Range Sum Query 2D - Immutable' }],
  complexity: { time: 'O(n) build, O(1) per query', space: 'O(n)', why: 'One pass builds pre; each query is one subtraction of two stored values.' },
  code: [
    { key: 'init', text: 'const pre = [0];' },
    { key: 'build', text: 'for (let i = 0; i < n; i++) pre.push(pre[i] + a[i]);' },
    { key: 'query', text: 'for (const [l, r] of queries) out.push(pre[r + 1] - pre[l]);' },
    { key: 'ret', text: 'return out;' },
  ],
  presets: [
    { label: 'Classic', input: { a: [-2, 0, 3, -5, 2, -1], q: [[0, 2], [2, 5], [0, 5]] } },
    { label: 'Single element queries', input: { a: [4, 1, 7], q: [[0, 0], [2, 2]] } },
    { label: 'Many queries, one build', input: { a: [3, 1, 4, 1, 5, 9, 2, 6], q: [[0, 3], [2, 5], [4, 7], [1, 6]] } },
    { label: 'Whole array', input: { a: [5, 5, 5, 5], q: [[0, 3]] } },
  ],
  random(rng) {
    const a = Array.from({ length: randInt(rng, 2, 9) }, () => randInt(rng, -9, 9));
    const q: [number, number][] = Array.from({ length: randInt(rng, 1, 3) }, () => { const x = randInt(rng, 0, a.length - 1); const y = randInt(rng, 0, a.length - 1); return [Math.min(x, y), Math.max(x, y)]; });
    return { a, q };
  },
  format: (i) => `${i.a.join(', ')} | ${i.q.map((x) => x.join('-')).join(' ')}`,
  run({ a, q }, rec) {
    const pre = [0];
    const out: number[] = [];
    const view = (ma: Record<number, Mark> = {}, mp: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'The numbers (the queried stretch is highlighted)', items: [...a], marks: ma },
      { kind: 'array' as const, title: 'Running totals (each one is the sum of everything before it)', items: [...pre], marks: mp },
      { kind: 'array' as const, title: 'Answers so far', items: [...out] },
    ];
    rec.frame({ line: 'init', note: 'Start the running totals at 0, which is the sum of nothing. That makes a stretch starting at the very first number work without special cases.', panels: view(), vars: {} });
    for (let i = 0; i < a.length; i++) {
      pre.push(pre[i] + a[i]);
      rec.write();
      rec.frame({ line: 'build', note: `Add ${a[i]} to the total so far (${pre[i]}) to get ${pre[i + 1]}. This is stored so we never have to add these numbers again.`, panels: view({ [i]: 'active' }, { [i + 1]: 'active', [i]: 'compare' }), vars: { i } });
    }
    for (const [l, r] of q) {
      const v = pre[r + 1] - pre[l];
      out.push(v);
      const ma: Record<number, Mark> = {};
      for (let k = l; k <= r; k++) ma[k] = 'found';
      rec.frame({ line: 'query', note: `The stretch from position ${l} to ${r} is the total at its end (${pre[r + 1]}) minus the total just before it (${pre[l]}), which is ${v}. The earlier numbers cancel out, so nothing in the stretch needed adding.`, panels: view(ma, { [r + 1]: 'active', [l]: 'compare' }), vars: { l, r, answer: v } });
    }
    rec.frame({ line: 'ret', note: `All ${q.length} question${q.length === 1 ? '' : 's'} answered with one subtraction each, after a single pass over ${a.length} numbers.`, panels: view(), vars: {} });
    return out;
  },
  reference: ({ a, q }) => q.map(([l, r]) => a.slice(l, r + 1).reduce((x, y) => x + y, 0)),
};
