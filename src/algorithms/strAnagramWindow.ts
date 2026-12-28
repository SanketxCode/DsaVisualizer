import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string; p: string }

export const strAnagramWindow: AlgoDef<In> = {
  id: 'str-anagram-window',
  layout: 'columns',
  title: 'Find All Anagrams: Fixed Window',
  summary: 'Slide a window of the pattern length over the text, maintaining letter counts; a window is an anagram when no count differs from the pattern.',
  intuition: 'An anagram is just the same letter counts. As the window moves one step, only two counts change (the letter leaving and the letter entering), so you can keep a running tally of how many letters are still mismatched instead of recomparing 26 counts.',
  invariant: 'need[c] is the pattern count minus the window count for letter c, and "diff" is the number of letters with need[c] != 0. The window is an anagram exactly when diff is 0.',
  traps: [
    'The window length is fixed at |p|; stop when the text is shorter than the pattern.',
    'Update diff only when a count crosses zero, not on every change.',
    'Remove the outgoing letter before or after adding the incoming one consistently; both orders work if diff is tracked correctly.',
    'Duplicates in the pattern matter: counts, not sets.',
  ],
  variations: ['Permutation in String (return a boolean).', 'Minimum window substring (variable window, same counts).', 'Compare 26-count arrays each step: simpler, O(26 n).'],
  problems: [{ n: 438, title: 'Find All Anagrams in a String' }, { n: 567, title: 'Permutation in String' }, { n: 76, title: 'Minimum Window Substring' }],
  complexity: { time: 'O(n + m)', space: 'O(1) (alphabet size)', why: 'Each character enters and leaves the window once, and each step updates two counts in O(1).' },
  code: [
    { key: 'init', text: 'need[c] = count in p; fill the first window; diff = # letters with need != 0' },
    { key: 'check', text: 'if (diff === 0) out.push(start);' },
    { key: 'out', text: 'remove s[start]: need[c]++ (update diff)' },
    { key: 'in', text: 'add s[start+m]: need[c]-- (update diff)' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: 'Classic', input: { s: 'cbaebabacd', p: 'abc' } },
    { label: 'What if anagrams overlap?', input: { s: 'abab', p: 'ab' } },
    { label: 'Pattern longer', input: { s: 'ab', p: 'abc' } },
    { label: 'What if letters repeat?', input: { s: 'aabaaa', p: 'aab' } },
  ],
  random: (rng) => ({ s: Array.from({ length: randInt(rng, 2, 12) }, () => 'abc'[randInt(rng, 0, 2)]).join(''), p: Array.from({ length: randInt(rng, 1, 3) }, () => 'abc'[randInt(rng, 0, 2)]).join('') }),
  format: (i) => `${i.s} | ${i.p}`,
  parse: (t) => { const [a, b] = t.split(/[|,\s]+/).filter(Boolean); return a && b && /^[a-z]{1,14}$/.test(a) && /^[a-z]{1,5}$/.test(b) ? { s: a, p: b } : null; },
  run({ s, p }, rec) {
    const m = p.length; const out: number[] = [];
    const need: Record<string, number> = {};
    const adj = (c: string, d: number) => { const before = need[c] ?? 0; need[c] = before + d; return (before === 0 ? 1 : 0) - ((need[c]) === 0 ? 1 : 0) ; };
    let diff = 0;
    const view = (st: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'Text: the window slides one letter at a time', items: s.split(''), marks, range: st + m <= s.length ? ([st, st + m - 1] as [number, number]) : undefined, pointers: [] },
      { kind: 'items' as const, title: 'Balance sheet: letters still missing (0 or absent means balanced)', variant: 'set' as const, items: Object.keys(need).sort().map((c) => `${c}: ${need[c]}`) },
      { kind: 'array' as const, title: 'Where anagrams start', items: [...out] },
    ];
    if (m > s.length) {
      rec.frame({ line: 'init', note: 'The pattern is longer than the text, so no piece of the text can be the same size as it.', panels: view(0), vars: { m } });
      rec.frame({ line: 'done', note: 'No anagram is possible when the pattern is longer than the text.', panels: view(0), vars: {} });
      return out;
    }
    for (const c of p) diff += adj(c, +1);
    for (let k = 0; k < m; k++) diff += adj(s[k], -1);
    rec.frame({ line: 'init', note: `Write down the letters the pattern needs, then tick off the letters in the first window "${s.slice(0, m)}". ${diff} letter${diff === 1 ? ' is' : 's are'} still out of balance.`, panels: view(0), vars: { diff } });
    for (let st = 0; st + m <= s.length; st++) {
      const win = (k: Mark) => Object.fromEntries(Array.from({ length: m }, (_, q) => [st + q, k])) as Record<number, Mark>;
      rec.compare();
      if (diff === 0) out.push(st);
      rec.frame({ line: 'check', note: diff === 0 ? `Window "${s.slice(st, st + m)}" is perfectly balanced: same letters, same counts. Anagram found at position ${st}.` : `Window "${s.slice(st, st + m)}" is off by ${diff} letter${diff === 1 ? '' : 's'}, so it is not an anagram.`, panels: view(st, win(diff === 0 ? 'found' : 'dim')), vars: { start: st, diff } });
      if (st + m < s.length) {
        diff += adj(s[st], +1); rec.write();
        rec.frame({ line: 'out', note: `Slide forward: '${s[st]}' falls out of the window, so we are one short of it again.`, panels: view(st, { [st]: 'swap' }), vars: { start: st, diff } });
        diff += adj(s[st + m], -1); rec.write();
        rec.frame({ line: 'in', note: `'${s[st + m]}' comes into the window, which covers one more needed letter. Only two letters changed, so no recounting.`, panels: view(st + 1, { [st + m]: 'active' }), vars: { start: st + 1, diff } });
      }
    }
    rec.frame({ line: 'done', note: out.length ? `Anagrams start at ${out.map((x) => x).join(', ')}. We checked ${s.length - m + 1} windows by updating two letters each, never recounting all ${m}.` : `No window matched. We checked ${s.length - m + 1} windows by updating two letters each.`, panels: view(s.length), vars: { found: out.length } });
    return out;
  },
  reference({ s, p }) {
    const key = (x: string) => [...x].sort().join('');
    const r: number[] = [];
    for (let st = 0; st + p.length <= s.length; st++) if (key(s.slice(st, st + p.length)) === key(p)) r.push(st);
    return r;
  },
};
