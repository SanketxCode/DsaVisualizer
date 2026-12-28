import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

export const longestUnique: AlgoDef<string> = {
  id: 'arr-sliding-window-variable',
  title: 'Sliding Window (Variable): Longest Substring Without Repeating Characters',
  summary: 'Grow the window on the right; when a repeat appears, shrink from the left until the window is valid again.',
  intuition: 'A window [l, r] is either valid (all characters distinct) or not. Extending r can only break validity and shrinking l can only restore it, so each index enters and leaves the window once. That is what makes it linear even though it looks like nested loops.',
  invariant: 'After each step, s[l..r] has no repeated character and the set holds exactly those characters; best is the longest such window seen so far.',
  traps: [
    'Shrink with a while loop, not an if: one new character may force several removals.',
    'Update best after the window is valid again, not before.',
    'Window length is r - l + 1.',
    'Using a map of last index lets l jump, but you must take max(l, last+1) so it never moves backwards.',
  ],
  variations: ['Longest substring with at most K distinct characters.', 'Longest repeating character replacement.', 'Max consecutive ones with K flips.'],
  problems: [{ n: 3, title: 'Longest Substring Without Repeating Characters' }, { n: 340, title: 'Longest Substring with At Most K Distinct Characters' }, { n: 424, title: 'Longest Repeating Character Replacement' }],
  complexity: { time: 'O(n)', space: 'O(min(n, alphabet))', why: 'l and r each only move right, so there are at most 2n pointer moves; the set holds at most one entry per distinct character.' },
  code: [
    { key: 'init', text: 'let l = 0, best = 0; const set = new Set();' },
    { key: 'grow', text: 'for (let r = 0; r < s.length; r++) {' },
    { key: 'dup', text: '  while (set.has(s[r])) { set.delete(s[l]); l++; }' },
    { key: 'add', text: '  set.add(s[r]);' },
    { key: 'best', text: '  best = Math.max(best, r - l + 1);' },
    { key: 'ret', text: '} return best;' },
  ],
  presets: [
    { label: 'Classic', input: 'abcabcbb' },
    { label: 'All the same', input: 'aaaaa' },
    { label: 'All distinct', input: 'abcd' },
    { label: 'Repeat far back', input: 'abcdbea' },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 1, 12) }, () => 'abcd'[randInt(rng, 0, 3)]).join(''),
  format: (s) => s,
  parse: (t) => (/^[a-z]{1,14}$/.test(t.trim()) ? t.trim() : null),
  run(s, rec) {
    let l = 0;
    let best = 0;
    const set: string[] = [];
    const view = (r: number, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < s.length; k++) if (k < l || k > r) m[k] = 'dim';
      Object.assign(m, marks);
      return [
        { kind: 'array' as const, title: 's', items: [...s], marks: m, range: r >= l ? ([l, r] as [number, number]) : undefined, pointers: [{ name: 'l', index: Math.min(l, s.length - 1) }, ...(r >= 0 ? [{ name: 'r', index: r }] : [])] },
        { kind: 'items' as const, title: 'chars in window', variant: 'set' as const, items: [...set] },
      ];
    };
    rec.frame({ line: 'init', note: 'Empty window. Extend it one character at a time.', panels: view(-1), vars: { l, best } });
    for (let r = 0; r < s.length; r++) {
      while (set.includes(s[r])) {
        rec.compare();
        rec.frame({ line: 'dup', note: `'${s[r]}' is already in the window, so it is invalid. Drop s[${l}]='${s[l]}' from the left.`, panels: view(r - 1 >= l ? r - 1 : r, { [r]: 'compare', [l]: 'swap' }), vars: { l, r, best } });
        set.splice(set.indexOf(s[l]), 1);
        l++;
        rec.write();
      }
      set.push(s[r]);
      best = Math.max(best, r - l + 1);
      rec.frame({ line: 'best', note: `Add '${s[r]}'. The window [${l}..${r}] has all distinct characters, length ${r - l + 1}; best is ${best}.`, panels: view(r, { [r]: 'active' }), vars: { l, r, len: r - l + 1, best } });
    }
    rec.frame({ line: 'ret', note: `Longest substring without repeats has length ${best}.`, panels: view(s.length - 1), vars: { best } });
    return best;
  },
  reference(s) {
    let b = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (new Set(s.slice(i, j + 1)).size === j - i + 1) b = Math.max(b, j - i + 1);
    return b;
  },
};
