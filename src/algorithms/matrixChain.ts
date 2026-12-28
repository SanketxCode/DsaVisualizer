import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { dims: number[] }

export const matrixChain: AlgoDef<In> = {
  id: 'dp-matrix-chain',
  title: 'Matrix Chain Multiplication',
  summary: 'Pick the parenthesisation of a chain of matrices that needs the fewest scalar multiplications.',
  intuition: 'The last multiplication splits the chain at some k into a left product and a right product. Try every k, add the cost of the two sub-chains plus the cost of joining their results, keep the cheapest.',
  invariant: 'dp[i][j] is the minimum scalar multiplications to compute the product of matrices i..j, where matrix m has shape dims[m-1] x dims[m] (1-indexed).',
  traps: [
    'With n + 1 dimensions there are n matrices; matrix i is dims[i-1] x dims[i].',
    'The join cost is dims[i-1] * dims[k] * dims[j], not dims[i] * dims[k] * dims[j].',
    'Fill by increasing chain length so both sub-chains are ready.',
    'It optimises order, never changes the product; this interval DP shape also solves burst balloons and optimal BST.',
  ],
  variations: ['Burst Balloons (LC 312).', 'Minimum score triangulation (LC 1039).', 'Print the parenthesisation using a split table.'],
  problems: [{ n: 312, title: 'Burst Balloons' }, { n: 1039, title: 'Minimum Score Triangulation of Polygon' }, { n: 1130, title: 'Minimum Cost Tree From Leaf Values' }],
  complexity: { time: 'O(n^3)', space: 'O(n^2)', why: 'n^2 intervals, each trying up to n split points.' },
  code: [
    { key: 'init', text: 'dp[i][i] = 0  // one matrix costs nothing' },
    { key: 'loop', text: 'for len in 2..n: for i in 1..n-len+1: j = i + len - 1' },
    { key: 'split', text: '  dp[i][j] = min over k in i..j-1 of dp[i][k] + dp[k+1][j] + d[i-1]*d[k]*d[j]' },
    { key: 'done', text: 'return dp[1][n];' },
  ],
  presets: [
    { label: 'What if the bracket order matters a lot? 10x30, 30x5, 5x60', input: { dims: [10, 30, 5, 60] } },
    { label: 'Four matrices: many ways to bracket', input: { dims: [40, 20, 30, 10, 30] } },
    { label: 'What if there are only two matrices? (nothing to choose)', input: { dims: [2, 3, 4] } },
  ],
  random: (rng) => ({ dims: Array.from({ length: randInt(rng, 2, 6) }, () => randInt(rng, 1, 9)) }),
  format: (i) => i.dims.join(' '),
  parse: (t) => { const dims = parseNumbers(t, 2, 7, 1, 99); return dims ? { dims } : null; },
  run({ dims: d }, rec) {
    const n = d.length - 1;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
    const labels = Array.from({ length: n }, (_, k) => `M${k + 1}`);
    const view = (marks: Record<string, Mark>) => [{
      kind: 'table' as const, title: 'Cheapest cost to multiply the chain from the row matrix to the column matrix',
      rowLabels: labels, colLabels: labels, cells: dp.slice(1).map((r, i) => r.slice(1).map((x, j) => (j < i ? '' : x))), marks,
    }];
    const key = (i: number, j: number) => `${i - 1},${j - 1}`;
    rec.frame({ line: 'init', note: `Matrix M_k is ${d.slice(0, n).map((x, k) => `${x}x${d[k + 1]}`).join(', ')}. A single matrix needs no multiplication, so those cells are 0. Longer chains are built by joining two shorter chains we already solved.`, panels: view(Object.fromEntries(labels.map((_, k) => [`${k},${k}`, 'done' as Mark]))), vars: { n } });
    for (let len = 2; len <= n; len++) {
      for (let i = 1; i + len - 1 <= n; i++) {
        const j = i + len - 1;
        let best = Infinity;
        let bk = i;
        const mk: Record<string, Mark> = {};
        for (let k = i; k < j; k++) {
          rec.compare();
          const c = dp[i][k] + dp[k + 1][j] + d[i - 1] * d[k] * d[j];
          if (c < best) { best = c; bk = k; }
        }
        dp[i][j] = best;
        rec.write();
        mk[key(i, j)] = 'found';
        mk[key(i, bk)] = 'compare';
        mk[key(bk + 1, j)] = 'compare';
        rec.frame({ line: 'split', note: `To multiply matrices ${i} to ${j}, the last multiplication joins a left part and a right part. We try every place to cut and keep the cheapest: cutting after ${bk} costs the left part (${dp[i][bk]}) plus the right part (${dp[bk + 1][j]}) plus joining them (${d[i - 1]}x${d[bk]}x${d[j]}), total ${best}.`, panels: view(mk), vars: { i, j, k: bk } });
      }
    }
    let ltr = 0, cur = d[0];
    for (let k = 2; k <= n; k++) ltr += cur * d[k - 1] * d[k];
    const worstNote = n >= 3 ? ` Simply multiplying left to right would cost ${ltr}.` : '';
    rec.frame({ line: 'done', note: `The cheapest order costs ${dp[1][n]} multiplications.${worstNote} The order of brackets changes the cost a lot, and the table found the best one by reusing every smaller chain.`, panels: view({ [key(1, n)]: 'done' }), vars: { answer: dp[1][n] } });
    return dp[1][n];
  },
  reference({ dims: d }) {
    const go = (i: number, j: number): number => { if (i === j) return 0; let b = Infinity; for (let k = i; k < j; k++) b = Math.min(b, go(i, k) + go(k + 1, j) + d[i - 1] * d[k] * d[j]); return b; };
    return go(1, d.length - 1);
  },
};
