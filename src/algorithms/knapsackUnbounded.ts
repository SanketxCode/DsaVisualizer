import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { w: number[]; v: number[]; cap: number }

export const knapsackUnbounded: AlgoDef<In> = {
  id: 'dp-knapsack-unbounded',
  title: 'Unbounded Knapsack',
  summary: 'Like 0/1 knapsack but every item can be used any number of times; a single 1D array is enough.',
  intuition: 'For capacity c, the last item added is some item k that fits. Since items are reusable, the remainder c - w[k] is solved by the very same table, with no memory of what was used.',
  invariant: 'dp[c] is the best value achievable with total weight at most c, using any items any number of times.',
  traps: [
    'Reusability is why this one loops capacity UPWARD; downward is for 0/1.',
    'Initialise dp to 0 for "at most c" (leftover room allowed); use -infinity with dp[0] = 0 for "exactly c".',
    'Ratio greedy can still fail: it ignores leftover capacity.',
    'Min coins (coin change) is this same table with min and cost 1 per item.',
  ],
  variations: ['Exact capacity version.', 'Counting combinations (coin change II).', 'Rod cutting is the same recurrence.'],
  problems: [{ n: 322, title: 'Coin Change' }, { n: 518, title: 'Coin Change II' }, { n: 279, title: 'Perfect Squares' }],
  complexity: { time: 'O(n * cap)', space: 'O(cap)', why: 'Each capacity tries each item once.' },
  code: [
    { key: 'init', text: 'dp = Array(cap + 1).fill(0)' },
    { key: 'loop', text: 'for c in 1..cap:' },
    { key: 'try', text: '  for k: if (w[k] <= c) dp[c] = max(dp[c], dp[c - w[k]] + v[k]);' },
    { key: 'done', text: 'return dp[cap];' },
  ],
  presets: [
    { label: 'What if we can reuse items? Weights 3 and 4', input: { w: [3, 4], v: [4, 5], cap: 10 } },
    { label: 'What if one item is repeated over and over?', input: { w: [2], v: [3], cap: 7 } },
    { label: 'Item too heavy', input: { w: [9], v: [20], cap: 5 } },
    { label: 'Zero capacity', input: { w: [1, 2], v: [1, 3], cap: 0 } },
  ],
  random: (rng) => {
    const n = randInt(rng, 1, 3);
    return { w: Array.from({ length: n }, () => randInt(rng, 1, 5)), v: Array.from({ length: n }, () => randInt(rng, 1, 9)), cap: randInt(rng, 0, 12) };
  },
  format: (i) => `w=[${i.w}] v=[${i.v}] cap=${i.cap}`,
  run({ w, v, cap }, rec) {
    const dp: number[] = Array(cap + 1).fill(0);
    const view = (marks: Record<number, 'active' | 'compare' | 'found' | 'done'>) => [{ kind: 'array' as const, title: 'Best value for each amount of room (items can repeat)', items: dp, marks }];
    rec.frame({ line: 'init', note: `Each cell is the best value for that much room. With no room the value is 0. Items (weight, value): ${w.map((x, k) => `(${x}, ${v[k]})`).join(' ')}, and each can be used as many times as we like.`, panels: view({ 0: 'done' }), vars: { cap } });
    for (let c = 1; c <= cap; c++) {
      const marks: Record<number, 'active' | 'compare' | 'found' | 'done'> = { [c]: 'active' };
      let best = -1;
      for (let k = 0; k < w.length; k++) {
        rec.compare();
        if (w[k] <= c) {
          marks[c - w[k]] = 'compare';
          if (dp[c - w[k]] + v[k] > dp[c]) { dp[c] = dp[c - w[k]] + v[k]; best = k; }
        }
      }
      rec.write();
      rec.frame({ line: 'try', note: best >= 0 ? `Room ${c}: the best last item to add is #${best + 1}. It leaves ${c - w[best]} of room, already solved, so the value is ${dp[c]}. The item can be reused because the smaller cell may already contain it.` : `Room ${c}: no item improves on what we already have (${dp[c]}).`, panels: view({ ...marks, [c]: 'found' }), vars: { c } });
    }
    rec.frame({ line: 'done', note: `Best value is ${dp[cap]} with room ${cap}. We solved ${cap + 1} room sizes once each; the table is reused because an item may be added again on top of a smaller solution.`, panels: view({ [cap]: 'done' }), vars: { answer: dp[cap] } });
    return dp[cap];
  },
  reference({ w, v, cap }) {
    const go = (rem: number): number => { let b = 0; for (let k = 0; k < w.length; k++) if (w[k] <= rem) b = Math.max(b, v[k] + go(rem - w[k])); return b; };
    return go(cap);
  },
};
