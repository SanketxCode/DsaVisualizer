import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[] }

export const lis: AlgoDef<In> = {
  id: 'dp-lis',
  title: 'Longest Increasing Subsequence',
  summary: 'Length of the longest strictly increasing subsequence, using the O(n^2) table.',
  intuition: 'Every increasing subsequence ends somewhere. If it ends at i, the previous element is some j < i with a smaller value, so its length is one more than the best subsequence ending at such a j.',
  invariant: 'dp[i] is the length of the longest strictly increasing subsequence that ends exactly at index i.',
  traps: [
    'dp[i] must END at i. The final answer is the maximum over all dp[i], not dp[n-1].',
    'Strictly increasing means arr[j] < arr[i]; use <= for non-decreasing.',
    'Every dp[i] starts at 1 (the element alone), not 0.',
    'A subsequence is not a subarray: j can be any earlier index, not just i-1.',
  ],
  variations: ['O(n log n): keep tails[k], the smallest tail of any increasing subsequence of length k+1, and binary search where each value goes (patience sorting).', 'Count the number of LIS (LC 673).', 'Russian doll envelopes: sort by width then LIS on height.'],
  problems: [{ n: 300, title: 'Longest Increasing Subsequence' }, { n: 673, title: 'Number of Longest Increasing Subsequence' }, { n: 354, title: 'Russian Doll Envelopes' }],
  complexity: { time: 'O(n^2)', space: 'O(n)', why: 'Each index compares against every earlier index. The tails + binary search variant is O(n log n).' },
  code: [
    { key: 'init', text: 'dp = Array(n).fill(1)' },
    { key: 'loop', text: 'for i in 0..n-1:' },
    { key: 'scan', text: '  for j in 0..i-1: if (arr[j] < arr[i]) dp[i] = max(dp[i], dp[j] + 1);' },
    { key: 'best', text: '  best = max(best, dp[i])' },
    { key: 'done', text: 'return best;' },
  ],
  presets: [
    { label: '10 9 2 5 3 7 101 18', input: { arr: [10, 9, 2, 5, 3, 7, 101, 18] } },
    { label: 'Strictly decreasing', input: { arr: [5, 4, 3, 2, 1] } },
    { label: 'All equal', input: { arr: [4, 4, 4, 4] } },
    { label: 'Single element', input: { arr: [7] } },
  ],
  random: (rng) => ({ arr: Array.from({ length: randInt(rng, 1, 9) }, () => randInt(rng, 0, 9)) }),
  format: (i) => i.arr.join(' '),
  parse: (t) => { const arr = parseNumbers(t, 1, 12); return arr ? { arr } : null; },
  run({ arr }, rec) {
    const n = arr.length;
    const dp: number[] = Array(n).fill(1);
    let best = 1;
    const view = (nm: Record<number, 'active' | 'compare' | 'found' | 'dim'>, dm: Record<number, 'active' | 'done'>) => [
      { kind: 'array' as const, title: 'arr', items: arr, marks: nm },
      { kind: 'array' as const, title: 'dp[i] = longest increasing subsequence ending at i', items: dp, marks: dm },
    ];
    rec.frame({ line: 'init', note: 'Each element alone is an increasing subsequence of length 1.', panels: view({}, {}), vars: { n } });
    for (let i = 0; i < n; i++) {
      const nm: Record<number, 'active' | 'compare' | 'found' | 'dim'> = { [i]: 'active' };
      let from = -1;
      for (let j = 0; j < i; j++) {
        rec.compare();
        if (arr[j] < arr[i]) {
          nm[j] = 'compare';
          if (dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; from = j; }
        } else nm[j] = 'dim';
      }
      rec.write();
      if (from >= 0) nm[from] = 'found';
      rec.frame({ line: 'scan', note: from >= 0 ? `arr[${i}] = ${arr[i]} extends the best smaller earlier value arr[${from}] = ${arr[from]} (dp ${dp[from]}), so dp[${i}] = ${dp[i]}.` : `No earlier value is smaller than ${arr[i]}, so dp[${i}] stays 1.`, panels: view(nm, { [i]: 'active' }), vars: { i, best: Math.max(best, dp[i]) } });
      best = Math.max(best, dp[i]);
      rec.frame({ line: 'best', note: `Running maximum over all endings is ${best}.`, panels: view({ [i]: 'active' }, { [i]: 'done' }), vars: { i, best } });
    }
    rec.frame({ line: 'done', note: `The longest increasing subsequence has length ${best}.`, panels: view({}, {}), vars: { answer: best } });
    return best;
  },
  reference({ arr }) {
    const go = (i: number, prev: number): number => (i === arr.length ? 0 : Math.max(go(i + 1, prev), arr[i] > prev ? 1 + go(i + 1, arr[i]) : 0));
    return go(0, -Infinity);
  },
};
