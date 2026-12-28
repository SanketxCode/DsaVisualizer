import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { nums: number[] }

export const houseRobber: AlgoDef<In> = {
  id: 'dp-house-robber',
  title: 'House Robber',
  summary: 'Maximise loot from a row of houses when two adjacent houses cannot both be robbed.',
  intuition: 'At house i you either skip it (keep the best so far) or rob it (add its money to the best that ended two houses back, because house i-1 is forbidden). Take the larger.',
  invariant: 'dp[i] is the maximum loot using only the first i houses (houses 0..i-1), with no two adjacent.',
  traps: [
    'Rob-it uses dp[i-2], not dp[i-1]: robbing i forbids i-1.',
    'Greedy "take the biggest" fails: [2, 7, 9, 3, 1] needs 2 + 9 + 1 = 12, not 9 + 3 or 7 + 3.',
    'dp[i] is not "robbed house i"; it is the best over the prefix, so it never decreases.',
    'Circular street (LC 213): run it twice, once without the first house and once without the last.',
  ],
  variations: ['Circular houses.', 'Houses on a binary tree (DP on trees).', 'Delete and earn: same recurrence on counts per value.'],
  problems: [{ n: 198, title: 'House Robber' }, { n: 213, title: 'House Robber II' }, { n: 740, title: 'Delete and Earn' }],
  complexity: { time: 'O(n)', space: 'O(n), O(1) with two variables', why: 'One constant-time max per house.' },
  code: [
    { key: 'init', text: 'dp[0] = 0; dp[1] = nums[0];' },
    { key: 'loop', text: 'for i in 2..n:' },
    { key: 'choose', text: '  dp[i] = max(dp[i-1], dp[i-2] + nums[i-1]);' },
    { key: 'done', text: 'return dp[n];' },
  ],
  presets: [
    { label: 'What if the biggest house is a trap? 2 7 9 3 1', input: { nums: [2, 7, 9, 3, 1] } },
    { label: 'Only one house', input: { nums: [5] } },
    { label: 'What if big and small alternate?', input: { nums: [1, 20, 1, 20, 1, 20] } },
  ],
  random: (rng) => ({ nums: Array.from({ length: randInt(rng, 1, 9) }, () => randInt(rng, 0, 20)) }),
  format: (i) => i.nums.join(' '),
  parse: (t) => { const nums = parseNumbers(t, 1, 12, 0, 99); return nums ? { nums } : null; },
  run({ nums }, rec) {
    const n = nums.length;
    const dp: (number | null)[] = Array(n + 1).fill(null);
    const view = (marks: Record<number, 'active' | 'compare' | 'done' | 'dim'>, nm: Record<number, 'active' | 'found' | 'dim'> = {}) => [
      { kind: 'array' as const, title: 'Money in each house', items: nums, marks: nm },
      { kind: 'array' as const, title: 'Best loot if the street ended at this house', items: dp.map((x) => (x === null ? '?' : x)), marks },
    ];
    dp[0] = 0;
    dp[1] = nums[0];
    rec.frame({ line: 'init', note: `With no houses the loot is 0, and with one house you simply take it (${nums[0]}). Each later cell reuses the two cells before it.`, panels: view({ 0: 'done', 1: 'done' }, { 0: 'found' }), vars: { n } });
    for (let i = 2; i <= n; i++) {
      rec.compare();
      const skip = dp[i - 1] as number;
      const rob = (dp[i - 2] as number) + nums[i - 1];
      dp[i] = Math.max(skip, rob);
      rec.write();
      rec.frame({ line: 'choose', note: `House ${i} has ${nums[i - 1]}. If we rob it we must skip its neighbour, so we add it to the best from two houses back: ${dp[i - 2]} + ${nums[i - 1]} = ${rob}. If we skip it we keep the best so far: ${skip}. ${rob > skip ? 'Robbing wins' : 'Skipping is at least as good'}, so this cell is ${dp[i]}.`, panels: view({ [i]: 'active', [i - 1]: 'compare', [i - 2]: 'compare' }, { [i - 1]: rob > skip ? 'found' : 'dim' }), vars: { i } });
    }
    const total = nums.reduce((a, b) => a + b, 0);
    rec.frame({ line: 'done', note: `The most we can take without hitting two neighbours is ${dp[n]} out of ${total} sitting in all the houses. We made ${n} quick decisions instead of checking every possible choice of houses.`, panels: view({ [n]: 'done' }), vars: { answer: dp[n] as number } });
    return dp[n];
  },
  reference({ nums }) {
    const go = (i: number): number => (i >= nums.length ? 0 : Math.max(go(i + 1), nums[i] + go(i + 2)));
    return go(0);
  },
};
