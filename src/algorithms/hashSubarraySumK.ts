import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[]; k: number }

export const hashSubarraySumK: AlgoDef<In> = {
  id: 'hash-subarray-sum-k',
  layout: 'columns',
  title: 'Subarray Sum Equals K',
  summary: 'Count subarrays with sum K using prefix sums and a map of how often each prefix sum has occurred.',
  intuition: 'The sum of a[i..j] is prefix[j+1] - prefix[i]. It equals K exactly when an earlier prefix equals current - K. So at each position, the number of valid subarrays ending here is the count of earlier prefixes equal to current - K.',
  invariant: 'The map holds, for every prefix sum seen so far (including the empty prefix 0), how many times it occurred.',
  traps: [
    'Seed the map with {0: 1} so subarrays starting at index 0 are counted.',
    'Look up current - K before adding current to the map (otherwise K = 0 counts the empty subarray).',
    'Negative numbers break sliding window; that is exactly why this prefix-map method is needed.',
    'Count occurrences, not just presence: several earlier prefixes can match, each is a different subarray.',
  ],
  variations: ['Longest subarray with sum K (store first index instead of count).', 'Subarray sums divisible by K (map of prefix mod K).', 'Contiguous array with equal 0s and 1s (map 0 to -1).'],
  problems: [{ n: 560, title: 'Subarray Sum Equals K' }, { n: 974, title: 'Subarray Sums Divisible by K' }, { n: 525, title: 'Contiguous Array' }, { n: 325, title: 'Maximum Size Subarray Sum Equals k' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'One pass; each step does one map lookup and one map update; the map has at most n + 1 keys.' },
  code: [
    { key: 'init', text: 'const cnt = new Map([[0, 1]]); let sum = 0, ans = 0;' },
    { key: 'loop', text: 'for (const x of a) {' },
    { key: 'add', text: '  sum += x;' },
    { key: 'look', text: '  ans += cnt.get(sum - k) ?? 0;' },
    { key: 'store', text: '  cnt.set(sum, (cnt.get(sum) ?? 0) + 1);' },
    { key: 'end', text: '}' },
    { key: 'done', text: 'return ans;' },
  ],
  presets: [
    { label: 'Classic', input: { arr: [1, 2, 3, -3, 3], k: 3 } },
    { label: 'All ones, k=2', input: { arr: [1, 1, 1, 1], k: 2 } },
    { label: 'What if there are negative numbers?', input: { arr: [3, -2, 4, -1, 2], k: 2 } },
    { label: 'What if the target is 0 and all are 0?', input: { arr: [0, 0, 0], k: 0 } },
    { label: 'No match', input: { arr: [5, 6], k: 1 } },
  ],
  random: (rng) => ({ arr: Array.from({ length: randInt(rng, 1, 10) }, () => randInt(rng, -3, 4)), k: randInt(rng, -2, 5) }),
  format: (i) => `${i.arr.join(', ')} | k ${i.k}`,
  parse: (t) => { const [a, k] = t.split('|'); const arr = parseNumbers(a ?? '', 1, 12); const kk = Number((k ?? '').replace(/k/i, '').trim()); return arr && Number.isInteger(kk) ? { arr, k: kk } : null; },
  run({ arr: a, k }, rec) {
    const cnt = new Map<number, number>([[0, 1]]);
    let sum = 0; let ans = 0;
    const view = (j: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: `Numbers: looking for stretches that add to ${k}`, items: [...a], marks: { ...Object.fromEntries(a.map((_, x) => [x, x < j ? 'visited' : 'dim'])), ...marks } as Record<number, Mark>, pointers: [{ name: 'now', index: Math.min(j, a.length - 1) }] },
      { kind: 'items' as const, title: 'Running totals seen so far (and how many times)', variant: 'set' as const, items: [...cnt.entries()].map(([s, c]) => `${s} x${c}`) },
    ];
    rec.frame({ line: 'init', note: 'We keep a memory of every running total we have passed. It starts with 0 (before any number), so stretches that begin at the very start can be counted.', panels: view(0), vars: { sum, ans } });
    for (let j = 0; j < a.length; j++) {
      sum += a[j];
      rec.frame({ line: 'add', note: `Add ${a[j]} to the running total, which is now ${sum}.`, panels: view(j + 1, { [j]: 'active' }), vars: { j, sum, ans } });
      rec.compare();
      const c = cnt.get(sum - k) ?? 0;
      ans += c;
      rec.frame({ line: 'look', note: `A stretch ending here adds to ${k} exactly when the total was ${sum - k} at some earlier point (${sum} minus ${k}). We passed that total ${c} time${c === 1 ? '' : 's'}, so that is ${c} new stretch${c === 1 ? '' : 'es'}. Count so far: ${ans}.`, panels: view(j + 1, { [j]: c ? 'found' : 'compare' }), vars: { j, sum, need: sum - k, ans } });
      cnt.set(sum, (cnt.get(sum) ?? 0) + 1); rec.write();
      rec.frame({ line: 'store', note: `Remember this total (seen ${cnt.get(sum)} time${cnt.get(sum) === 1 ? '' : 's'} now) so later positions can use it.`, panels: view(j + 1, { [j]: 'visited' }), vars: { j, sum, ans } });
    }
    rec.frame({ line: 'done', note: `${ans} stretch${ans === 1 ? '' : 'es'} add up to ${k}. One pass over ${a.length} numbers with instant lookups, instead of checking all ${(a.length * (a.length + 1)) / 2} stretches.`, panels: view(a.length), vars: { ans } });
    return ans;
  },
  reference({ arr, k }) {
    let c = 0;
    for (let i = 0; i < arr.length; i++) { let s = 0; for (let j = i; j < arr.length; j++) { s += arr[j]; if (s === k) c++; } }
    return c;
  },
};
