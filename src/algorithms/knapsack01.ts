import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { w: number[]; v: number[]; cap: number }

export const knapsack01: AlgoDef<In> = {
  id: 'dp-knapsack-01',
  title: '0/1 Knapsack',
  summary: 'Pick each item at most once to maximise value within a weight limit. Greedy by value-per-weight fails; the table does not.',
  intuition: 'For each item and each capacity there are only two choices: skip the item, or take it and spend its weight from the capacity. Keep the better of the two, and reuse answers for smaller capacities.',
  invariant: 'dp[i][c] is the best total value using only the first i items with capacity c.',
  traps: [
    'Greedy by value/weight ratio is wrong for 0/1 (it only works for the fractional version). The first preset shows it losing.',
    'When compressing to a 1D array, loop capacity DOWNWARD, otherwise one item gets used several times (that is unbounded knapsack).',
    'Take is only legal when w <= c; check before reading dp[i-1][c-w] to avoid a negative index.',
    'The state is (item, capacity), so time is pseudo-polynomial: O(n * cap) is exponential in the number of bits of cap.',
  ],
  variations: ['1D rolling array with downward capacity loop.', 'Unbounded knapsack (items reusable).', 'Subset sum / partition: same table with booleans.', 'Recover chosen items by walking back from dp[n][cap].'],
  problems: [{ n: 416, title: 'Partition Equal Subset Sum' }, { n: 494, title: 'Target Sum' }, { n: 1049, title: 'Last Stone Weight II' }],
  complexity: { time: 'O(n * cap)', space: 'O(n * cap), or O(cap) with a rolling row', why: 'One constant-time cell per (item, capacity) pair.' },
  code: [
    { key: 'init', text: 'dp = (n + 1) x (cap + 1) table of 0' },
    { key: 'loop', text: 'for i in 1..n: for c in 0..cap:' },
    { key: 'skip', text: '  dp[i][c] = dp[i-1][c];            // skip item i' },
    { key: 'take', text: '  if (w[i-1] <= c) dp[i][c] = max(dp[i][c], dp[i-1][c-w[i-1]] + v[i-1]);' },
    { key: 'greedy', text: '// compare: greedy by ratio, taking items while they fit' },
    { key: 'done', text: 'return dp[n][cap];' },
  ],
  presets: [
    { label: 'What if greedy? It loses here (room 10)', input: { w: [6, 5, 5], v: [13, 10, 10], cap: 10 } },
    { label: 'Classic', input: { w: [1, 3, 4, 5], v: [1, 4, 5, 7], cap: 7 } },
    { label: 'Single item fits', input: { w: [3], v: [5], cap: 4 } },
    { label: 'Nothing fits / zero cap', input: { w: [4, 5], v: [9, 9], cap: 3 } },
  ],
  random: (rng) => {
    const n = randInt(rng, 1, 4);
    return { w: Array.from({ length: n }, () => randInt(rng, 1, 6)), v: Array.from({ length: n }, () => randInt(rng, 1, 9)), cap: randInt(rng, 0, 10) };
  },
  format: (i) => `w=[${i.w}] v=[${i.v}] cap=${i.cap}`,
  run({ w, v, cap }, rec) {
    const n = w.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(cap + 1).fill(0));
    const view = (marks: Record<string, Mark>) => [{
      kind: 'table' as const, title: 'Best value using the first i items with capacity c',
      rowLabels: ['none', ...w.map((x, k) => `#${k + 1} w${x} v${v[k]}`)], colLabels: Array.from({ length: cap + 1 }, (_, c) => c),
      cells: dp.map((r) => [...r]), marks,
    }];
    rec.frame({ line: 'init', note: `Each cell answers: what is the best value if we may only use the first few items and have this much room? With no items, every capacity is worth 0.`, panels: view({}), vars: { n, cap } });
    for (let i = 1; i <= n; i++) {
      for (let c = 0; c <= cap; c++) {
        rec.compare();
        const wi = w[i - 1];
        const vi = v[i - 1];
        dp[i][c] = dp[i - 1][c];
        rec.write();
        if (wi > c) {
          rec.frame({ line: 'skip', note: `Item ${i} is too heavy for room ${c}, so the only choice is to skip it: copy the answer from the row above (${dp[i][c]}).`, panels: view({ [`${i},${c}`]: 'active', [`${i - 1},${c}`]: 'compare' }), vars: { i, c } });
          continue;
        }
        const takeVal = dp[i - 1][c - wi] + vi;
        if (takeVal > dp[i][c]) {
          dp[i][c] = takeVal;
          rec.frame({ line: 'take', note: `Two choices: skip item ${i} (keep ${dp[i - 1][c]}) or take it (its value ${vi} plus the best we could do with the leftover room, ${dp[i - 1][c - wi]}). Taking wins with ${takeVal}. Both numbers come from the row above, already filled.`, panels: view({ [`${i},${c}`]: 'found', [`${i - 1},${c - wi}`]: 'compare', [`${i - 1},${c}`]: 'dim' }), vars: { i, c } });
        } else {
          rec.frame({ line: 'skip', note: `Two choices: take item ${i} for ${takeVal} or skip it for ${dp[i - 1][c]}. Skipping is at least as good, so this cell is ${dp[i][c]}.`, panels: view({ [`${i},${c}`]: 'active', [`${i - 1},${c}`]: 'compare', [`${i - 1},${c - wi}`]: 'dim' }), vars: { i, c } });
        }
      }
    }
    const order = w.map((_, k) => k).sort((a, b) => v[b] / w[b] - v[a] / w[a]);
    let rem = cap;
    let gv = 0;
    const chosen: number[] = [];
    for (const k of order) if (w[k] <= rem) { rem -= w[k]; gv += v[k]; chosen.push(k + 1); }
    rec.frame({
      line: 'greedy', note: `What if we were greedy and always grabbed the best value-for-weight item that fits? That picks items ${chosen.join(', ') || 'none'} for ${gv}. The table found ${dp[n][cap]}${gv < dp[n][cap] ? ', so greedy loses: a good-looking choice now can block a better combination later' : ' (greedy happens to tie on this input)'}.`,
      panels: [{ kind: 'bars', title: 'Greedy vs DP optimum', items: [gv, dp[n][cap]], marks: { 0: gv < dp[n][cap] ? 'swap' : 'found', 1: 'done' } }], vars: { greedy: gv, optimum: dp[n][cap] },
    });
    rec.frame({ line: 'done', note: `The bottom-right cell is the answer: best value ${dp[n][cap]}. We filled ${n * (cap + 1)} cells instead of trying all ${2 ** n} ways to choose items.`, panels: view({ [`${n},${cap}`]: 'done' }), vars: { answer: dp[n][cap] } });
    return dp[n][cap];
  },
  reference({ w, v, cap }) {
    const go = (i: number, rem: number): number => (i === w.length ? 0 : Math.max(go(i + 1, rem), w[i] <= rem ? v[i] + go(i + 1, rem - w[i]) : 0));
    return go(0, cap);
  },
};
