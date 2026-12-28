import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string }

export const strManacher: AlgoDef<In> = {
  id: 'str-manacher',
  title: 'Manacher: Longest Palindromic Substring',
  summary: 'Expand around every centre, but reuse mirrored palindrome radii inside the rightmost palindrome to stay linear.',
  intuition: 'Insert # between characters so every palindrome has a single centre. Inside a big palindrome centred at c, the left half mirrors the right half, so the radius at i is at least min(its mirror radius, distance to the right edge). Only the part beyond the edge needs fresh comparisons.',
  invariant: 'p[i] is the palindrome radius at centre i for all processed i; [c - p[c], c + p[c]] is the palindrome with the rightmost edge so far.',
  traps: [
    'Without the # separators you must handle odd and even centres separately.',
    'Cap the mirrored radius at r - i; the mirror palindrome may stick out of the big one where nothing is known.',
    'Radius in the transformed string equals the palindrome length in the original string.',
    'Convert back: start = (centre - radius) / 2 in original indices.',
  ],
  variations: ['Count palindromic substrings (sum of (p[i]+1)/2).', 'Expand-around-centre O(n^2): simpler and often enough in an interview.', 'Palindromic substrings with DP O(n^2) space.'],
  problems: [{ n: 5, title: 'Longest Palindromic Substring' }, { n: 647, title: 'Palindromic Substrings' }, { n: 214, title: 'Shortest Palindrome' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'The right edge r only moves right and each fresh comparison pushes it, so expansions total O(n) across all centres.' },
  code: [
    { key: 'init', text: "t = '#' + s.split('').join('#') + '#'; p = zeros; c = r = 0;" },
    { key: 'mirror', text: 'if (i < r) p[i] = Math.min(r - i, p[2 * c - i]);' },
    { key: 'expand', text: 'while (i - p[i] - 1 >= 0 && i + p[i] + 1 < m && t[i - p[i] - 1] === t[i + p[i] + 1]) p[i]++;' },
    { key: 'edge', text: 'if (i + p[i] > r) { c = i; r = i + p[i]; }' },
    { key: 'done', text: 'return s.slice((best - p[best]) / 2, ... + p[best]);' },
  ],
  presets: [
    { label: 'babad', input: { s: 'babad' } },
    { label: 'Even palindrome', input: { s: 'cbbd' } },
    { label: 'Whole string', input: { s: 'racecar' } },
    { label: 'Single char', input: { s: 'a' } },
  ],
  random: (rng) => ({ s: Array.from({ length: randInt(rng, 1, 9) }, () => 'ab'[randInt(rng, 0, 1)]).join('') }),
  format: (i) => i.s,
  parse: (t) => (/^[a-z]{1,10}$/.test(t.trim()) ? { s: t.trim() } : null),
  run({ s }, rec) {
    const t = '#' + s.split('').join('#') + '#'; const m = t.length;
    const p: number[] = Array(m).fill(0);
    let c = 0; let r = 0; let best = 0;
    const view = (i: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'Transformed string (# between characters)', items: t.split(''), marks, range: r > c ? ([c - p[c], r] as [number, number]) : undefined, pointers: [{ name: 'i', index: Math.min(i, m - 1) }, { name: 'c', index: c }] },
      { kind: 'array' as const, title: 'p = palindrome radius at each centre', items: [...p], marks: Object.fromEntries(p.map((_, k) => [k, k <= i ? 'done' : 'dim'])) as Record<number, Mark> },
    ];
    rec.frame({ line: 'init', note: 'With # inserted, every palindrome (odd or even) has one centre. p[i] will be its radius.', panels: view(0), vars: { m } });
    for (let i = 0; i < m; i++) {
      if (i < r) {
        const mi = 2 * c - i;
        p[i] = Math.min(r - i, p[mi]); rec.write();
        rec.frame({ line: 'mirror', note: `Centre ${i} is inside the palindrome centred at ${c} (right edge ${r}). Its mirror ${mi} has radius ${p[mi]}, capped by the distance to the edge ${r - i}: start at ${p[i]}.`, panels: view(i, { [i]: 'active', [mi]: 'compare' }), vars: { i, c, r, p: p[i] } });
      }
      while (i - p[i] - 1 >= 0 && i + p[i] + 1 < m) {
        rec.compare();
        if (t[i - p[i] - 1] !== t[i + p[i] + 1]) break;
        p[i]++; rec.write();
        rec.frame({ line: 'expand', note: `'${t[i - p[i]]}' on both sides of centre ${i}: the palindrome grows to radius ${p[i]}.`, panels: view(i, { [i - p[i]]: 'found', [i + p[i]]: 'found', [i]: 'active' }), vars: { i, p: p[i] } });
      }
      if (i + p[i] > r) { c = i; r = i + p[i]; }
      if (p[i] > p[best]) best = i;
      rec.frame({ line: 'edge', note: `p[${i}] = ${p[i]}. Rightmost palindrome: centre ${c}, edge ${r}. Longest so far has length ${p[best]}.`, panels: view(i, { [i]: 'visited' }), vars: { i, c, r, best: p[best] } });
    }
    const start = (best - p[best]) / 2; const out = s.slice(start, start + p[best]);
    rec.frame({ line: 'done', note: `Longest palindrome: "${out}" (length ${p[best]}, from index ${start}). Ties keep the leftmost.`, panels: view(m - 1, Object.fromEntries(Array.from({ length: 2 * p[best] + 1 }, (_, k) => [best - p[best] + k, 'found'])) as Record<number, Mark>), vars: { length: p[best] } });
    return out;
  },
  reference({ s }) {
    let best = '';
    for (let a = 0; a < s.length; a++) for (let b = a + 1; b <= s.length; b++) { const w = s.slice(a, b); if (w.length > best.length && w === [...w].reverse().join('')) best = w; }
    return best;
  },
};
