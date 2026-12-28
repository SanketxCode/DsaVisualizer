import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: string; b: string }

export const editDistance: AlgoDef<In> = {
  id: 'dp-edit-distance',
  title: 'Edit Distance',
  summary: 'Minimum insertions, deletions and replacements to turn one string into another.',
  intuition: 'Look at the last characters. If equal, nothing is needed there. Otherwise one operation fixes the end: replace (diagonal), delete from a (up) or insert into a (left); add 1 to the cheapest.',
  invariant: 'dp[i][j] is the minimum edits to turn a[0..i) into b[0..j).',
  traps: [
    'Base cases: dp[i][0] = i (delete everything) and dp[0][j] = j (insert everything).',
    'Replace uses the diagonal dp[i-1][j-1]; delete uses dp[i-1][j]; insert uses dp[i][j-1]. Mixing up directions is the classic bug.',
    'When characters match, take the diagonal for free; do not also add 1.',
    'Compare a[i-1] with b[j-1] because the table is 1-indexed.',
  ],
  variations: ['Weighted operation costs.', 'Only insert and delete gives len(a) + len(b) - 2 * LCS.', 'Recover the edit script by tracing back.'],
  problems: [{ n: 72, title: 'Edit Distance' }, { n: 583, title: 'Delete Operation for Two Strings' }, { n: 712, title: 'Minimum ASCII Delete Sum for Two Strings' }],
  complexity: { time: 'O(m * n)', space: 'O(m * n), O(min(m, n)) for just the distance', why: 'One constant-time cell per pair of prefixes.' },
  code: [
    { key: 'init', text: 'dp[i][0] = i; dp[0][j] = j;' },
    { key: 'loop', text: 'for i in 1..m: for j in 1..n:' },
    { key: 'match', text: '  if (a[i-1] === b[j-1]) dp[i][j] = dp[i-1][j-1];' },
    { key: 'edit', text: '  else dp[i][j] = 1 + min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1]);' },
    { key: 'done', text: 'return dp[m][n];' },
  ],
  presets: [
    { label: 'horse -> ros', input: { a: 'horse', b: 'ros' } },
    { label: 'kitten -> sitting', input: { a: 'kitten', b: 'sitting' } },
    { label: 'Identical', input: { a: 'abc', b: 'abc' } },
    { label: 'Empty source', input: { a: '', b: 'abc' } },
  ],
  random: (rng) => {
    const s = (n: number) => Array.from({ length: n }, () => 'abc'[randInt(rng, 0, 2)]).join('');
    return { a: s(randInt(rng, 0, 6)), b: s(randInt(rng, 0, 6)) };
  },
  format: (i) => `${i.a || '""'} | ${i.b || '""'}`,
  run({ a, b }, rec) {
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    const view = (marks: Record<string, Mark>) => [{
      kind: 'table' as const, title: 'dp[i][j] = edits to turn a[0..i) into b[0..j)',
      rowLabels: ['', ...a.split('')], colLabels: ['', ...b.split('')], cells: dp.map((r) => [...r]), marks,
    }];
    rec.frame({ line: 'init', note: 'First column: delete i characters. First row: insert j characters.', panels: view({}), vars: { m, n } });
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        rec.compare();
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
          rec.write();
          rec.frame({ line: 'match', note: `'${a[i - 1]}' = '${b[j - 1]}': no edit needed, copy the diagonal ${dp[i][j]}.`, panels: view({ [`${i},${j}`]: 'found', [`${i - 1},${j - 1}`]: 'compare' }), vars: { i, j } });
        } else {
          const rep = dp[i - 1][j - 1];
          const del = dp[i - 1][j];
          const ins = dp[i][j - 1];
          dp[i][j] = 1 + Math.min(rep, del, ins);
          rec.write();
          rec.frame({ line: 'edit', note: `'${a[i - 1]}' vs '${b[j - 1]}': replace ${rep}, delete ${del}, insert ${ins}. Cheapest + 1 = ${dp[i][j]}.`, panels: view({ [`${i},${j}`]: 'active', [`${i - 1},${j - 1}`]: 'compare', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare' }), vars: { i, j } });
        }
      }
    }
    rec.frame({ line: 'done', note: `The edit distance is ${dp[m][n]}.`, panels: view({ [`${m},${n}`]: 'done' }), vars: { answer: dp[m][n] } });
    return dp[m][n];
  },
  reference({ a, b }) {
    const f = (i: number, j: number): number => {
      if (i === 0) return j;
      if (j === 0) return i;
      if (a[i - 1] === b[j - 1]) return f(i - 1, j - 1);
      return 1 + Math.min(f(i - 1, j - 1), f(i - 1, j), f(i, j - 1));
    };
    return f(a.length, b.length);
  },
};
