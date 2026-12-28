import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { nums: number[]; target: number }

export const bitsSubsetsMask: AlgoDef<In> = {
  id: 'bits-subsets-mask',
  title: 'Subsets by Bitmask',
  summary: 'Enumerate all 2^n subsets by counting a mask from 0 to 2^n - 1, where bit i says whether item i is included. Counts subsets with a given sum.',
  intuition: 'An n-bit integer is exactly a yes/no choice per item. Counting upward visits every combination once, with no recursion.',
  invariant: 'For mask m, item i is in the subset iff (m >> i) & 1 is 1; across m = 0..2^n - 1 each subset appears exactly once.',
  traps: [
    'There are 2^n masks, so this is only feasible for n up to about 20.',
    'Use 1 << n, and watch for 32-bit overflow when n reaches 31 in languages with fixed ints.',
    'Mask 0 is the empty subset; decide whether the problem counts it.',
    'Test bit i with (mask >> i) & 1, not mask & i.',
  ],
  variations: ['Iterate submasks of a mask: for (s = m; s; s = (s - 1) & m).', 'Bitmask DP over visited sets (TSP).', 'Backtracking produces the same subsets with pruning.'],
  problems: [{ n: 78, title: 'Subsets' }, { n: 90, title: 'Subsets II' }, { n: 698, title: 'Partition to K Equal Sum Subsets' }],
  complexity: { time: 'O(2^n * n)', space: 'O(1) beyond the output', why: 'Each of 2^n masks scans n bits.' },
  code: [
    { key: 'loop', text: 'for (let mask = 0; mask < (1 << n); mask++) {' },
    { key: 'build', text: '  sum = 0; for i in 0..n-1: if ((mask >> i) & 1) sum += nums[i];' },
    { key: 'hit', text: '  if (sum === target) count++;' },
    { key: 'done', text: 'return count;' },
  ],
  presets: [
    { label: 'Every subset as a binary mask: 1 2 3 4, aim for 5', input: { nums: [1, 2, 3, 4], target: 5 } },
    { label: 'What if the target is 0? (the empty subset counts)', input: { nums: [2, 3], target: 0 } },
    { label: 'What if no subset can hit the target?', input: { nums: [2, 4, 6], target: 7 } },
    { label: 'What if there are more items? 6 items means 64 subsets', input: { nums: [1, 2, 3, 4, 5, 6], target: 7 } },
  ],
  random: (rng) => ({ nums: Array.from({ length: randInt(rng, 1, 5) }, () => randInt(rng, 1, 6)), target: randInt(rng, 0, 12) }),
  format: (i) => `${i.nums.join(' ')} | ${i.target}`,
  parse: (t) => { const p = parseNumbers(t.replace('|', ' '), 2, 7, 0, 99); return p ? { nums: p.slice(0, -1), target: p[p.length - 1] } : null; },
  run({ nums, target }, rec) {
    const n = nums.length;
    let count = 0;
    const view = (mask: number, sum: number) => {
      const marks: Record<number, Mark> = {};
      for (let i = 0; i < n; i++) marks[i] = (mask >> i) & 1 ? 'found' : 'dim';
      return [
        { kind: 'array' as const, title: `Subset picked by the binary code ${mask.toString(2).padStart(n, '0')} (a 1 means the item is in; green = in, faded = out)`, items: nums, marks },
        { kind: 'bars' as const, title: `Sum of the picked items vs the target`, items: [sum, target], marks: { 0: sum === target ? 'found' as const : 'active' as const, 1: 'done' as const } },
      ];
    };
    rec.frame({ line: 'loop', note: `${n} items give 2^${n} = ${1 << n} masks. Each mask is one subset; a 1 in the binary code means that item is picked. Counting from 0 up visits every subset exactly once.`, panels: view(0, 0), vars: { n } });
    for (let mask = 0; mask < 1 << n; mask++) {
      let sum = 0;
      for (let i = 0; i < n; i++) if ((mask >> i) & 1) sum += nums[i];
      rec.compare();
      const incl = nums.filter((_, i) => (mask >> i) & 1);
      if (sum === target) {
        count++;
        rec.frame({ line: 'hit', note: `Mask ${mask.toString(2).padStart(n, '0')} picks [${incl.join(', ')}] summing to ${sum}: a match. Count = ${count}.`, panels: view(mask, sum), vars: { mask, sum, count } });
      } else {
        rec.frame({ line: 'build', note: `Mask ${mask.toString(2).padStart(n, '0')} picks [${incl.join(', ')}] summing to ${sum}, not ${target}.`, panels: view(mask, sum), vars: { mask, sum, count } });
      }
    }
    rec.frame({ line: 'done', note: `${count} of the ${1 << n} subsets sum to ${target}. Every extra item doubles the number of subsets, which is why this brute force only works for small lists.`, panels: view(0, 0), vars: { answer: count } });
    return count;
  },
  reference({ nums, target }) {
    const go = (i: number, rem: number): number => (i === nums.length ? (rem === 0 ? 1 : 0) : go(i + 1, rem) + go(i + 1, rem - nums[i]));
    return go(0, target);
  },
};
