import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: string; b: string }

export const lcs: AlgoDef<In> = {
  id: 'dp-lcs',
  title: 'Longest Common Subsequence',
  summary: 'Fill a table where each cell is the LCS length of two prefixes, then walk back to recover the subsequence.',
  intuition: 'If the last characters match they extend the best answer of both shorter prefixes; if not, you drop one character from either string and keep the better result.',
  invariant: 'dp[i][j] is the length of the LCS of a[0..i) and b[0..j).',
  traps: [
    'Subsequence is not substring: characters keep their order but need not be adjacent.',
    'Allocate (m + 1) x (n + 1) so row 0 and column 0 represent the empty prefix.',
    'Off-by-one between dp indices (1-based) and string indices (0-based): compare a[i - 1] with b[j - 1].',
    'To rebuild the string, trace back from dp[m][n]; the length alone is easy but the string needs the table.',
  ],
  variations: ['Space-optimise to two rows when only the length is needed.', 'Edit distance and shortest common supersequence use the same table.', 'LCS with 3 strings adds a dimension.'],
  problems: [{ n: 1143, title: 'Longest Common Subsequence' }, { n: 72, title: 'Edit Distance' }, { n: 583, title: 'Delete Operation for Two Strings' }],
  complexity: { time: 'O(m * n)', space: 'O(m * n), or O(min(m, n)) for the length only', why: 'One constant-time cell per pair of prefixes.' },
  code: [
    { key: 'init', text: 'dp = (m + 1) x (n + 1) table of 0' },
    { key: 'loop', text: 'for i in 1..m: for j in 1..n:' },
    { key: 'match', text: '  if (a[i-1] === b[j-1]) dp[i][j] = dp[i-1][j-1] + 1;' },
    { key: 'skip', text: '  else dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]);' },
    { key: 'trace', text: 'trace back from dp[m][n] to build the subsequence' },
    { key: 'done', text: 'return dp[m][n];' },
  ],
  presets: [
    { label: 'ABCBDAB / BDCABA', input: { a: 'ABCBDAB', b: 'BDCABA' } },
    { label: 'No common letters', input: { a: 'ABC', b: 'XYZ' } },
    { label: 'Identical', input: { a: 'ALGO', b: 'ALGO' } },
    { label: 'One empty-ish', input: { a: 'A', b: 'BAB' } },
  ],
  random: (rng) => {
    const s = (n: number) => Array.from({ length: n }, () => 'ABCD'[randInt(rng, 0, 3)]).join('');
    return { a: s(randInt(rng, 3, 7)), b: s(randInt(rng, 3, 7)) };
  },
  format: (i) => `${i.a} | ${i.b}`,
  parse: (t) => {
    const [a, b] = t.split(/[|,\s]+/).filter(Boolean);
    return a && b && /^[A-Za-z]{1,8}$/.test(a) && /^[A-Za-z]{1,8}$/.test(b) ? { a, b } : null;
  },
  run({ a, b }, rec) {
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    const view = (marks: Record<string, Mark>) => [{
      kind: 'table' as const, title: 'dp[i][j] = LCS length of a[0..i) and b[0..j)',
      rowLabels: ['', ...a.split('')], colLabels: ['', ...b.split('')],
      cells: dp.map((r) => [...r]), marks,
    }];
    rec.frame({ line: 'init', note: `Row 0 and column 0 are the empty prefix, so they are 0. Now fill the ${m} x ${n} grid row by row.`, panels: view({}), vars: { m, n } });
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        rec.compare();
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
          rec.write();
          rec.frame({ line: 'match', note: `'${a[i - 1]}' = '${b[j - 1]}': extend the diagonal. dp[${i}][${j}] = ${dp[i - 1][j - 1]} + 1 = ${dp[i][j]}.`, panels: view({ [`${i},${j}`]: 'found', [`${i - 1},${j - 1}`]: 'compare' }), vars: { i, j } });
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
          rec.write();
          rec.frame({ line: 'skip', note: `'${a[i - 1]}' differs from '${b[j - 1]}': take the better of above (${dp[i - 1][j]}) and left (${dp[i][j - 1]}) = ${dp[i][j]}.`, panels: view({ [`${i},${j}`]: 'active', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare' }), vars: { i, j } });
        }
      }
    }
    let i = m;
    let j = n;
    const path: Record<string, Mark> = {};
    const picked: string[] = [];
    while (i > 0 && j > 0) {
      path[`${i},${j}`] = 'done';
      if (a[i - 1] === b[j - 1]) { picked.push(a[i - 1]); i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
      else j--;
    }
    rec.frame({ line: 'trace', note: `Trace back from the corner: each diagonal step on a match picks a letter. Subsequence: "${picked.reverse().join('')}".`, panels: view(path), vars: { length: dp[m][n] } });
    rec.frame({ line: 'done', note: `LCS length is ${dp[m][n]}.`, panels: view(path), vars: { length: dp[m][n] } });
    return dp[m][n];
  },
  reference({ a, b }) {
    const memo = new Map<string, number>();
    const f = (i: number, j: number): number => {
      if (i === 0 || j === 0) return 0;
      const k = `${i},${j}`;
      if (memo.has(k)) return memo.get(k)!;
      const v = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
      memo.set(k, v);
      return v;
    };
    return f(a.length, b.length);
  },
};
