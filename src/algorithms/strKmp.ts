import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { text: string; pattern: string }
const parse2 = (t: string): In | null => { const [a, b] = t.split(/[|,\s]+/).filter(Boolean); return a && b && /^[a-z]{1,14}$/.test(a) && /^[a-z]{1,6}$/.test(b) ? { text: a, pattern: b } : null; };

export const strKmp: AlgoDef<In> = {
  id: 'str-kmp',
  title: 'KMP Pattern Matching',
  summary: 'Precompute, for each pattern prefix, the longest proper prefix that is also a suffix, so a mismatch never moves the text pointer backwards.',
  intuition: 'When a mismatch happens after matching j characters, the text you just read already tells you part of the pattern still matches: the longest border of the matched part. The prefix table (lps) says exactly how far to fall back, so every text character is read once.',
  invariant: 'During matching, pattern[0..j) equals the text ending at i-1 and j is the longest such prefix. lps[x] is the length of the longest proper prefix of pattern[0..x] that is also its suffix.',
  traps: [
    'lps[i] is a length, so fall back with j = lps[j - 1] (index j - 1), not lps[j].',
    'After a full match, do not reset j to 0: set j = lps[m - 1] so overlapping matches (aaa in aaaa) are found.',
    'Do not advance i on a fallback; only a match or j == 0 mismatch consumes the text character.',
    'Building the table is the same algorithm run on the pattern against itself.',
  ],
  variations: ['Shortest period / repeated substring pattern (use lps[n-1]).', 'Shortest palindrome by prepending (KMP on s + # + reverse(s)).', 'Z-function does the same job with a different table.'],
  problems: [{ n: 28, title: 'Find the Index of the First Occurrence in a String' }, { n: 459, title: 'Repeated Substring Pattern' }, { n: 214, title: 'Shortest Palindrome' }, { n: 1392, title: 'Longest Happy Prefix' }],
  complexity: { time: 'O(n + m)', space: 'O(m)', why: 'In both loops the pointer i only moves forward and j increases by at most one per step, so total fallbacks are bounded by total increases (amortised).' },
  code: [
    { key: 'lpsInit', text: 'lps = [0]; len = 0; i = 1; // build the prefix table' },
    { key: 'lpsMatch', text: 'if (p[i] === p[len]) lps[i++] = ++len;' },
    { key: 'lpsFall', text: 'else if (len > 0) len = lps[len - 1];' },
    { key: 'lpsZero', text: 'else lps[i++] = 0;' },
    { key: 'mFall', text: 'while (j > 0 && t[i] !== p[j]) j = lps[j - 1];' },
    { key: 'mMatch', text: 'if (t[i] === p[j]) j++;' },
    { key: 'mFound', text: 'if (j === m) { out.push(i - m + 1); j = lps[j - 1]; }' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: 'Overlapping matches', input: { text: 'aaaaa', pattern: 'aa' } },
    { label: 'Classic', input: { text: 'abxabcabcaby', pattern: 'abcaby' } },
    { label: 'No match', input: { text: 'abcdef', pattern: 'xyz' } },
    { label: 'Pattern longer than text', input: { text: 'ab', pattern: 'abc' } },
  ],
  random: (rng) => ({ text: Array.from({ length: randInt(rng, 2, 12) }, () => 'ab'[randInt(rng, 0, 1)]).join(''), pattern: Array.from({ length: randInt(rng, 1, 4) }, () => 'ab'[randInt(rng, 0, 1)]).join('') }),
  format: (i) => `${i.text} | ${i.pattern}`,
  parse: parse2,
  run({ text: t, pattern: p }, rec) {
    const m = p.length;
    const lps: number[] = Array(m).fill(0);
    const out: number[] = [];
    const view = (o: { i?: number; len?: number; j?: number; ti?: number; building: boolean; marks?: Record<number, Mark>; pm?: Record<number, Mark> }) => [
      { kind: 'array' as const, title: 'Text', items: t.split(''), marks: o.marks ?? {}, pointers: o.ti !== undefined && !o.building ? [{ name: 'i', index: o.ti }] : [] },
      { kind: 'array' as const, title: 'Pattern', items: p.split(''), marks: o.pm ?? {}, pointers: o.building ? [{ name: 'i', index: o.i ?? 0 }, { name: 'len', index: o.len ?? 0 }] : o.j !== undefined && o.j < m ? [{ name: 'j', index: o.j }] : [] },
      { kind: 'array' as const, title: 'lps (longest border length per prefix)', items: [...lps] },
    ];
    let len = 0; let i = 1;
    rec.frame({ line: 'lpsInit', note: 'Step 1: build the table. lps[0] is 0 (a one-letter prefix has no proper border). len is the length of the border we are extending.', panels: view({ building: true, i, len }), vars: { m } });
    while (i < m) {
      rec.compare();
      if (p[i] === p[len]) {
        len++; lps[i] = len; rec.write();
        rec.frame({ line: 'lpsMatch', note: `p[${i}] = '${p[i]}' equals p[${len - 1}], so the border grows to ${len}. lps[${i}] = ${len}.`, panels: view({ building: true, i, len, pm: { [i]: 'found', [len - 1]: 'compare' } }), vars: { i, len } });
        i++;
      } else if (len > 0) {
        const nl = lps[len - 1];
        rec.frame({ line: 'lpsFall', note: `'${p[i]}' differs from p[${len}] = '${p[len]}'. Fall back to the next-shorter border: len = lps[${len - 1}] = ${nl}. i stays.`, panels: view({ building: true, i, len, pm: { [i]: 'swap', [len]: 'swap' } }), vars: { i, len } });
        len = nl;
      } else {
        lps[i] = 0; rec.write();
        rec.frame({ line: 'lpsZero', note: `'${p[i]}' differs from p[0] and there is no border to fall back to. lps[${i}] = 0.`, panels: view({ building: true, i, len, pm: { [i]: 'swap' } }), vars: { i, len } });
        i++;
      }
    }
    let j = 0;
    for (let x = 0; x < t.length; x++) {
      const base: Record<number, Mark> = { [x]: 'active' };
      while (j > 0) {
        rec.compare();
        if (t[x] === p[j]) break;
        const nj = lps[j - 1];
        rec.frame({ line: 'mFall', note: `Mismatch: text '${t[x]}' vs pattern '${p[j]}' after matching ${j} characters. The border says ${nj} of them still match, so j = lps[${j - 1}] = ${nj}. The text pointer does not move back.`, panels: view({ building: false, ti: x, j, marks: { ...base, [x]: 'swap' }, pm: { [j]: 'swap' } }), vars: { i: x, j } });
        j = nj;
      }
      rec.compare();
      if (t[x] === p[j]) {
        j++;
        rec.frame({ line: 'mMatch', note: `Text '${t[x]}' matches the pattern, so ${j} character(s) of the pattern are now matched.`, panels: view({ building: false, ti: x, j: j - 1, marks: { ...base, [x]: 'found' }, pm: Object.fromEntries(Array.from({ length: j }, (_, q) => [q, 'found'])) }), vars: { i: x, j } });
      } else {
        rec.frame({ line: 'mMatch', note: `Text '${t[x]}' does not match p[0] = '${p[0]}'. Nothing is matched; move on.`, panels: view({ building: false, ti: x, j: 0, marks: { ...base, [x]: 'swap' } }), vars: { i: x, j } });
      }
      if (j === m) {
        out.push(x - m + 1);
        rec.frame({ line: 'mFound', note: `The whole pattern matched, ending at ${x}. Match starts at ${x - m + 1}. Set j = lps[${m - 1}] = ${lps[m - 1]} so overlapping matches are still found.`, panels: view({ building: false, ti: x, j: m - 1, marks: Object.fromEntries(Array.from({ length: m }, (_, q) => [x - q, 'found'])), pm: Object.fromEntries(Array.from({ length: m }, (_, q) => [q, 'found'])) }), vars: { i: x, start: x - m + 1 } });
        j = lps[m - 1];
      }
    }
    rec.frame({ line: 'done', note: out.length ? `Matches start at ${out.join(', ')}.` : 'No match found.', panels: view({ building: false }), vars: { matches: out.length } });
    return out;
  },
  reference({ text, pattern }) {
    const r: number[] = [];
    for (let s = 0; s + pattern.length <= text.length; s++) if (text.slice(s, s + pattern.length) === pattern) r.push(s);
    return r;
  },
};
