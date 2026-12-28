import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

export const threeSum: AlgoDef<number[]> = {
  id: 'arr-three-sum',
  layout: 'columns',
  title: '3Sum',
  summary: 'Sort, fix one number, then solve pair-sum with two pointers on the rest, skipping duplicates.',
  intuition: '3Sum is "pair sum" repeated: for each fixed a[i] you need two numbers in the suffix that add to -a[i]. Sorting makes that pair search linear and also puts duplicates next to each other so they are easy to skip.',
  invariant: 'For the current i, every triple using a[i] and indices outside [l, r] has been examined. Triples are produced in sorted order with no repeated value at the same position.',
  traps: [
    'Duplicates: skip i when a[i] equals a[i-1], and after a hit skip repeated values of l. Otherwise the output repeats triples.',
    'After a hit move BOTH pointers (l++, r--); moving one alone is also valid but then you must still skip duplicates.',
    'Early exit: once a[i] > 0 no triple can sum to zero because the rest are not smaller.',
    'Do not compare against i-1 when i is 0, and do not skip the first occurrence of a value.',
  ],
  variations: ['3Sum closest.', '4Sum: two nested loops then two pointers (O(n^3)).', 'Count triplets with sum less than target.'],
  problems: [{ n: 15, title: '3Sum' }, { n: 16, title: '3Sum Closest' }, { n: 18, title: '4Sum' }],
  complexity: { time: 'O(n^2)', space: 'O(1) extra (ignoring output and sort)', why: 'Sorting is O(n log n); then n iterations each run a linear two-pointer scan.' },
  code: [
    { key: 'sort', text: 'a.sort((x, y) => x - y);' },
    { key: 'fix', text: 'for (let i = 0; i < n - 2; i++) {' },
    { key: 'skip', text: '  if (i > 0 && a[i] === a[i - 1]) continue;' },
    { key: 'stop', text: '  if (a[i] > 0) break;' },
    { key: 'ptr', text: '  let l = i + 1, r = n - 1;' },
    { key: 'sum', text: '  while (l < r) { const s = a[i] + a[l] + a[r];' },
    { key: 'hit', text: '    if (s === 0) { out.push([a[i], a[l], a[r]]); l++; r--; while (l < r && a[l] === a[l - 1]) l++; }' },
    { key: 'small', text: '    else if (s < 0) l++;' },
    { key: 'big', text: '    else r--;' },
    { key: 'ret', text: 'return out;' },
  ],
  presets: [
    { label: 'Classic', input: [-1, 0, 1, 2, -1, -4] },
    { label: 'What if every number is the same?', input: [0, 0, 0, 0] },
    { label: 'What if nothing adds to zero?', input: [1, 2, 3, 4] },
    { label: 'Many duplicates', input: [-2, 0, 0, 2, 2, -2] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 9) }, () => randInt(rng, -4, 4)),
  format: (a) => a.join(', '),
  run(input, rec) {
    const a = [...input].sort((x, y) => x - y);
    const n = a.length;
    const out: number[][] = [];
    let i = 0, l = -1, r = -1;
    const view = (marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = { ...marks };
      const ptr = [];
      if (i < n) ptr.push({ name: 'fixed', index: i });
      if (l >= 0 && l < n) ptr.push({ name: 'left', index: l });
      if (r >= 0 && r < n) ptr.push({ name: 'right', index: r });
      return [
        { kind: 'array' as const, title: 'Sorted numbers: pick one, then squeeze a pair from both ends', items: [...a], marks: m, pointers: ptr },
        { kind: 'array' as const, title: 'Triples that add to zero', items: out.map((t) => `[${t.join(',')}]`) },
      ];
    };
    rec.frame({ line: 'sort', note: 'Sorting first is what makes this fast: the two ends can now be squeezed toward a target, and repeated numbers sit side by side so they are easy to skip.', panels: view(), vars: { n } });
    for (i = 0; i < n - 2; i++) {
      l = -1; r = -1;
      if (i > 0 && a[i] === a[i - 1]) {
        rec.frame({ line: 'skip', note: `We already tried ${a[i]} as the first number, so trying it again would only repeat the same triples. Skip it.`, panels: view({ [i]: 'dim' }), vars: { i } });
        continue;
      }
      if (a[i] > 0) {
        rec.frame({ line: 'stop', note: `${a[i]} is positive and everything after it is even bigger, so three of them can never add up to zero. Nothing left to find, stop early.`, panels: view({ [i]: 'compare' }), vars: { i } });
        break;
      }
      l = i + 1; r = n - 1;
      rec.frame({ line: 'ptr', note: `Pick ${a[i]} as the first number. Now we need two numbers further right that add up to ${-a[i]}, so we squeeze in from both ends.`, panels: view({ [i]: 'active' }), vars: { i, l, r } });
      while (l < r) {
        const s = a[i] + a[l] + a[r];
        rec.compare();
        if (s === 0) {
          out.push([a[i], a[l], a[r]]);
          rec.frame({ line: 'hit', note: `${a[i]} + ${a[l]} + ${a[r]} = 0. A match! Save it, move both ends inward and skip repeats so it is not saved twice.`, panels: view({ [i]: 'found', [l]: 'found', [r]: 'found' }), vars: { i, l, r, sum: s } });
          l++; r--;
          while (l < r && a[l] === a[l - 1]) l++;
        } else if (s < 0) {
          rec.frame({ line: 'small', note: `The total is ${s}, too low. Moving the left end right gives a bigger number.`, panels: view({ [i]: 'active', [l]: 'compare', [r]: 'active' }), vars: { i, l, r, sum: s } });
          l++;
        } else {
          rec.frame({ line: 'big', note: `The total is ${s}, too high. Moving the right end left gives a smaller number.`, panels: view({ [i]: 'active', [l]: 'active', [r]: 'compare' }), vars: { i, l, r, sum: s } });
          r--;
        }
      }
    }
    i = n; l = -1; r = -1;
    rec.frame({ line: 'ret', note: `Done: ${out.length} unique triple${out.length === 1 ? '' : 's'}. Each pick needed one squeeze across the numbers, about ${n * n} steps for ${n} numbers instead of ${n * n * n} for trying every triple.`, panels: view(), vars: { found: out.length } });
    return out;
  },
  reference(input) {
    const a = [...input].sort((x, y) => x - y);
    const seen = new Set<string>();
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if (a[i] + a[j] + a[k] === 0) seen.add(`${a[i]},${a[j]},${a[k]}`);
    return [...seen].map((s) => s.split(',').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
  },
};
