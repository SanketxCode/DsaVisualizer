import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { nums: number[] }

export const partitionSubset: AlgoDef<In> = {
  id: 'dp-partition-subset',
  title: 'Partition Equal Subset Sum',
  summary: 'Decide whether the numbers split into two groups with equal sum, by finding a subset that sums to half the total.',
  intuition: 'Two equal halves exist exactly when some subset sums to total / 2. That is subset-sum, a 0/1 knapsack where reachability replaces value.',
  invariant: 'After processing the first k numbers, dp[s] is true iff some subset of those numbers sums to exactly s.',
  traps: [
    'If the total is odd the answer is false immediately.',
    'Loop sums DOWNWARD per number so each number is used at most once.',
    'Target is total / 2, so you can stop the table there instead of at total.',
    'dp[0] = true (empty subset) is the seed; forgetting it leaves everything false.',
  ],
  variations: ['Bitset: dp |= dp << x for O(n * target / 64).', 'Target Sum (LC 494) reduces to this with a shifted target.', 'Minimise the difference between two groups.'],
  problems: [{ n: 416, title: 'Partition Equal Subset Sum' }, { n: 494, title: 'Target Sum' }, { n: 1049, title: 'Last Stone Weight II' }],
  complexity: { time: 'O(n * sum)', space: 'O(sum)', why: 'Each number updates every sum up to half the total.' },
  code: [
    { key: 'odd', text: 'if (total % 2) return false; target = total / 2;' },
    { key: 'init', text: 'dp = [true, false, ... ]  // length target + 1' },
    { key: 'item', text: 'for x of nums:' },
    { key: 'update', text: '  for s from target down to x: dp[s] ||= dp[s - x];' },
    { key: 'done', text: 'return dp[target];' },
  ],
  presets: [
    { label: 'Can it split evenly? 1 5 11 5', input: { nums: [1, 5, 11, 5] } },
    { label: 'What if the total is even but no split exists? 1 2 3 5', input: { nums: [1, 2, 3, 5] } },
    { label: 'What if the total is odd?', input: { nums: [2, 3, 4] } },
    { label: 'Single number', input: { nums: [4] } },
  ],
  random: (rng) => ({ nums: Array.from({ length: randInt(rng, 1, 7) }, () => randInt(rng, 1, 9)) }),
  format: (i) => i.nums.join(' '),
  parse: (t) => { const nums = parseNumbers(t, 1, 8, 1, 20); return nums ? { nums } : null; },
  run({ nums }, rec) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % 2) {
      rec.frame({ line: 'odd', note: `The total is ${total}, which is odd, so it can never be cut into two equal halves. No search needed.`, panels: [{ kind: 'array', title: 'The numbers', items: nums }], vars: { total } });
      rec.frame({ line: 'done', note: 'Answer: false.', panels: [{ kind: 'array', title: 'The numbers', items: nums }], vars: { answer: false } });
      return false;
    }
    const target = total / 2;
    const dp: boolean[] = Array(target + 1).fill(false);
    dp[0] = true;
    const view = (marks: Record<number, 'active' | 'compare' | 'found' | 'done'>) => [
      { kind: 'array' as const, title: 'The numbers', items: nums },
      { kind: 'array' as const, title: `Which totals can we make so far? (goal: ${target}, T = reachable)`, items: dp.map((x) => (x ? 'T' : 'F')), marks },
    ];
    rec.frame({ line: 'init', note: `Two equal halves means one group adds to exactly ${target}. So the question becomes: which totals can we make? Making 0 is always possible (pick nothing).`, panels: view({ 0: 'done' }), vars: { target } });
    for (const x of nums) {
      const marks: Record<number, 'active' | 'compare' | 'found' | 'done'> = {};
      for (let s = target; s >= x; s--) {
        rec.compare();
        if (!dp[s] && dp[s - x]) { dp[s] = true; rec.write(); marks[s] = 'found'; marks[s - x] = 'compare'; }
      }
      rec.frame({ line: 'update', note: `Now allow the number ${x}. Every total we could already make can also be made ${x} higher, so those new totals light up.`, panels: view(marks), vars: { x, target } });
    }
    rec.frame({ line: 'done', note: `${dp[target] ? `${target} is reachable, so the numbers can be split into two equal halves of ${target}.` : `${target} can never be made, so no equal split exists.`} We tracked ${target + 1} totals instead of checking all ${2 ** nums.length} possible groups.`, panels: view({ [target]: dp[target] ? 'done' : 'active' }), vars: { answer: dp[target] } });
    return dp[target];
  },
  reference({ nums }) {
    const total = nums.reduce((a, b) => a + b, 0);
    for (let mask = 0; mask < 1 << nums.length; mask++) {
      let s = 0;
      for (let i = 0; i < nums.length; i++) if (mask >> i & 1) s += nums[i];
      if (s * 2 === total) return true;
    }
    return false;
  },
};
