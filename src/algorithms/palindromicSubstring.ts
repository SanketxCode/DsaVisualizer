import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string }

export const palindromicSubstring: AlgoDef<In> = {
  id: 'dp-palindromic-substring',
  title: 'Longest Palindromic Substring',
  summary: 'Fill a table of which substrings are palindromes, shortest first, and track the longest.',
  intuition: 'A substring s[i..j] is a palindrome when its end characters match and the inside s[i+1..j-1] is already a palindrome. Inner substrings are shorter, so process by increasing length.',
  invariant: 'dp[i][j] is true iff s[i..j] (inclusive) is a palindrome; every shorter substring is already final.',
  traps: [
    'Order matters: dp[i][j] reads dp[i+1][j-1], so iterate by length (or i downward), never plain row-major with i ascending.',
    'Length 1 and 2 are special: a single char is always a palindrome; for two chars only the equality is needed.',
    'A substring is contiguous (unlike a subsequence); LC 516 is the subsequence version with a different table.',
    'Expand-around-centre solves it in O(n^2) time with O(1) space, which interviewers often prefer.',
  ],
  variations: ['Expand around each of the 2n - 1 centres.', 'Manacher in O(n).', 'Count palindromic substrings (LC 647).'],
  problems: [{ n: 5, title: 'Longest Palindromic Substring' }, { n: 647, title: 'Palindromic Substrings' }, { n: 516, title: 'Longest Palindromic Subsequence' }],
  complexity: { time: 'O(n^2)', space: 'O(n^2), O(1) with centre expansion', why: 'One constant-time cell per (i, j) pair.' },
  code: [
    { key: 'single', text: 'dp[i][i] = true  // length 1' },
    { key: 'loop', text: 'for len in 2..n: for i in 0..n-len: j = i + len - 1' },
    { key: 'check', text: '  dp[i][j] = s[i] === s[j] && (len === 2 || dp[i+1][j-1]);' },
    { key: 'track', text: '  if (dp[i][j] && len > best) { best = len; start = i; }' },
    { key: 'done', text: 'return s.slice(start, start + best);' },
  ],
  presets: [
    { label: 'Two answers tie: babad', input: { s: 'babad' } },
    { label: 'What if the middle is between two letters? cbbd', input: { s: 'cbbd' } },
    { label: 'What if the whole word is a palindrome? racecar', input: { s: 'racecar' } },
  ],
  random: (rng) => ({ s: Array.from({ length: randInt(rng, 1, 7) }, () => 'abc'[randInt(rng, 0, 2)]).join('') }),
  format: (i) => i.s,
  parse: (t) => (/^[A-Za-z]{1,8}$/.test(t.trim()) ? { s: t.trim() } : null),
  run({ s }, rec) {
    const n = s.length;
    const dp: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
    let best = 1;
    let start = 0;
    const view = (marks: Record<string, Mark>) => [{
      kind: 'table' as const, title: 'Is the piece from the row letter to the column letter a palindrome? (T = yes)',
      rowLabels: s.split(''), colLabels: s.split(''), cells: dp.map((r, i) => r.map((x, j) => (j < i ? '' : x ? 'T' : 'F'))), marks,
    }];
    for (let i = 0; i < n; i++) dp[i][i] = true;
    rec.write(n);
    rec.frame({ line: 'single', note: 'A single letter always reads the same both ways. A longer piece is a palindrome only if its two end letters match and the piece inside is a palindrome, so we fill from short pieces to long ones.', panels: view(Object.fromEntries(s.split('').map((_, i) => [`${i},${i}`, 'done' as Mark]))), vars: { best } });
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        rec.compare();
        const inner = len === 2 ? true : dp[i + 1][j - 1];
        dp[i][j] = s[i] === s[j] && inner;
        rec.write();
        const mk: Record<string, Mark> = { [`${i},${j}`]: dp[i][j] ? 'found' : 'active' };
        if (len > 2) mk[`${i + 1},${j - 1}`] = 'compare';
        if (dp[i][j] && len > best) { best = len; start = i; }
        const why = s[i] !== s[j] ? `'${s[i]}' differs from '${s[j]}'` : len === 2 ? `'${s[i]}' = '${s[j]}' and nothing sits between them` : `ends match and the inside s[${i + 1}..${j - 1}] is ${inner ? '' : 'not '}a palindrome`;
        rec.frame({ line: 'check', note: `"${s.slice(i, j + 1)}": ${why}, so ${dp[i][j] ? 'it reads the same both ways' : 'it does not'}.`, panels: view(mk), vars: { i, j, best } });
        if (dp[i][j] && len === best) rec.frame({ line: 'track', note: `New longest so far: "${s.slice(start, start + best)}" (${best} letters).`, panels: view({ [`${i},${j}`]: 'done' }), vars: { best, start } });
      }
    }
    rec.frame({ line: 'done', note: `The longest palindrome is "${s.slice(start, start + best)}" (${best} letters). We checked ${n * (n + 1) / 2} pieces once each, reusing the answer for the smaller piece inside every time.`, panels: view({ [`${start},${start + best - 1}`]: 'done' }), vars: { answer: best } });
    return best;
  },
  reference({ s }) {
    let best = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) { const t = s.slice(i, j + 1); if (t === [...t].reverse().join('') && t.length > best) best = t.length; }
    return best;
  },
};
