import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string }

export const strZ: AlgoDef<In> = {
  id: 'str-z',
  layout: 'columns',
  title: 'Z-function',
  summary: 'For every position, the length of the longest substring starting there that matches a prefix of the whole string, computed in linear time.',
  intuition: 'Keep the rightmost segment [l, r) that is known to equal a prefix. Any position i inside it mirrors position i - l near the start, so you can start from the mirrored answer instead of from zero and only extend past r.',
  invariant: 's[l..r) equals s[0..r-l), where r is the farthest right end found so far; z[i] for every earlier i is final.',
  traps: [
    'Inside the box, start at min(r - i, z[i - l]), not z[i - l]: the mirror may run past r where nothing is known.',
    'Only compare characters beyond r; the box guarantees the rest, which is what makes it linear.',
    'z[0] is defined as n (or left as 0 by some conventions); never use it as a loop bound by accident.',
    'To search a pattern, run Z on pattern + "$" + text with a separator not in either; a position with z = |pattern| is a match.',
  ],
  variations: ['Pattern matching (same job as KMP).', 'Count distinct substrings or find the smallest period.', 'Z over reversed string for suffix matches.'],
  problems: [{ n: 28, title: 'Find the Index of the First Occurrence in a String' }, { n: 214, title: 'Shortest Palindrome' }, { n: 459, title: 'Repeated Substring Pattern' }, { n: 2223, title: 'Sum of Scores of Built Strings' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'r never moves left and every successful character comparison pushes r right, so total extensions are at most n.' },
  code: [
    { key: 'init', text: 'z = Array(n).fill(0); z[0] = n; let l = 0, r = 0;' },
    { key: 'reuse', text: 'if (i < r) z[i] = Math.min(r - i, z[i - l]);' },
    { key: 'extend', text: 'while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;' },
    { key: 'box', text: 'if (i + z[i] > r) { l = i; r = i + z[i]; }' },
    { key: 'done', text: 'return z;' },
  ],
  presets: [
    { label: 'aabxaab', input: { s: 'aabxaab' } },
    { label: 'What if every letter is the same?', input: { s: 'aaaa' } },
    { label: 'What if nothing repeats?', input: { s: 'abcd' } },
    { label: 'Periodic', input: { s: 'abababa' } },
  ],
  random: (rng) => ({ s: Array.from({ length: randInt(rng, 2, 10) }, () => 'ab'[randInt(rng, 0, 1)]).join('') }),
  format: (i) => i.s,
  parse: (t) => (/^[a-z]{2,14}$/.test(t.trim()) ? { s: t.trim() } : null),
  run({ s }, rec) {
    const n = s.length; const z: number[] = Array(n).fill(0); z[0] = n;
    let l = 0; let r = 0;
    const view = (i: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'The string: outlined box is the farthest stretch that copies the start', items: s.split(''), marks, range: r > l ? ([l, r - 1] as [number, number]) : undefined, pointers: [{ name: 'checking', index: Math.min(i, n - 1) }] },
      { kind: 'array' as const, title: 'How long each position matches the start of the string', items: [...z], marks: Object.fromEntries(z.map((_, k) => [k, k <= i ? 'done' : 'dim'])) as Record<number, Mark> },
    ];
    rec.frame({ line: 'init', note: 'For every position we want to know how many letters from there on copy the beginning of the string. We will reuse what we already learned instead of re-reading letters. No box exists yet.', panels: view(0), vars: { l, r } });
    for (let i = 1; i < n; i++) {
      if (i < r) {
        z[i] = Math.min(r - i, z[i - l]); rec.write();
        rec.frame({ line: 'reuse', note: `This position is inside the box, and everything inside the box is a copy of the start. So the answer here is already known from its twin near the start: at least ${z[i]}, with zero letter comparisons.`, panels: view(i, { [i]: 'active', [i - l]: 'compare' }), vars: { i, l, r, z: z[i] } });
      }
      while (i + z[i] < n) {
        rec.compare();
        if (s[z[i]] !== s[i + z[i]]) break;
        z[i]++; rec.write();
        rec.frame({ line: 'extend', note: `Letter '${s[z[i] - 1]}' matches the start's letter, so this position now matches ${z[i]} letter${z[i] === 1 ? '' : 's'} of the start.`, panels: view(i, { [i + z[i] - 1]: 'found', [z[i] - 1]: 'found' }), vars: { i, z: z[i] } });
      }
      if (i + z[i] > r) { l = i; r = i + z[i]; rec.frame({ line: 'box', note: `This match reaches farther right than any before it, so the box moves here.`, panels: view(i, { [i]: 'active' }), vars: { i, l, r } }); }
      else rec.frame({ line: 'box', note: `This position matches ${z[i]} letter${z[i] === 1 ? '' : 's'}. The box stays where it was.`, panels: view(i, { [i]: 'visited' }), vars: { i, l, r } });
    }
    rec.frame({ line: 'done', note: `Done for all ${n} positions. The box only ever moved forward, so letters were read about ${n} times in total instead of ${n} times ${n}.`, panels: view(n - 1), vars: {} });
    return z;
  },
  reference({ s }) {
    return s.split('').map((_, i) => { if (i === 0) return s.length; let k = 0; while (i + k < s.length && s[k] === s[i + k]) k++; return k; });
  },
};
