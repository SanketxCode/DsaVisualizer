import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

export const longestUnique: AlgoDef<string> = {
  id: 'arr-sliding-window-variable',
  title: 'Sliding Window (Variable): Longest Substring Without Repeating Characters',
  summary: 'Stretch the window to the right. The moment it breaks the rule, shrink it from the left until it is fine again.',
  intuition: 'A window is either valid (no repeated letter) or not. Stretching it can only break it, and shrinking it can only repair it. Since every letter enters once and leaves once, the whole walk is one pass, even though it looks like loops inside loops.',
  invariant: 'After every step the window has no repeated letter, and the board shows exactly the letters inside it.',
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
    { label: 'Window shrinks a lot', input: 'abcdefga' },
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
        { kind: 'array' as const, title: 'The text, with the current window highlighted', items: [...s], marks: m, range: r >= l ? ([l, r] as [number, number]) : undefined, pointers: [{ name: 'window start', index: Math.min(l, s.length - 1) }, ...(r >= 0 ? [{ name: 'window end', index: r }] : [])] },
        { kind: 'items' as const, title: 'Letters currently inside the window', variant: 'set' as const, items: [...set] },
      ];
    };
    rec.frame({ line: 'init', note: 'Start with an empty window and stretch it one letter at a time. We will keep the longest window that has no repeated letter.', panels: view(-1), vars: { l, best } });
    for (let r = 0; r < s.length; r++) {
      while (set.includes(s[r])) {
        rec.compare();
        rec.frame({ line: 'dup', note: `A second '${s[r]}' would break the rule. The only fix is to drop letters from the left, starting with '${s[l]}', until the old '${s[r]}' is gone.`, panels: view(r - 1 >= l ? r - 1 : r, { [r]: 'compare', [l]: 'swap' }), vars: { l, r, best } });
        set.splice(set.indexOf(s[l]), 1);
        l++;
        rec.write();
      }
      set.push(s[r]);
      best = Math.max(best, r - l + 1);
      rec.frame({ line: 'best', note: `'${s[r]}' joins the window. Every letter inside is different, and the window is ${r - l + 1} long. The longest so far is ${best}.`, panels: view(r, { [r]: 'active' }), vars: { l, r, len: r - l + 1, best } });
    }
    rec.frame({ line: 'ret', note: `The longest stretch with no repeated letter is ${best}. The window start and end each only moved forward, so at most ${2 * s.length} moves for ${s.length} letters.`, panels: view(s.length - 1), vars: { best } });
    return best;
  },
  reference(s) {
    let b = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (new Set(s.slice(i, j + 1)).size === j - i + 1) b = Math.max(b, j - i + 1);
    return b;
  },
};
