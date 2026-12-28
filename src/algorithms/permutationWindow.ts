import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string; p: string }

export const permutationWindow: AlgoDef<In> = {
  id: 'arr-sliding-window-fixed',
  title: 'Sliding Window (Fixed Size): Permutation in String',
  summary: 'Slide a window of length |p| over s, updating letter counts by one add and one remove per step.',
  intuition: 'A permutation of p is any string with the same letter counts. A window of exactly |p| characters is a permutation when its counts equal p. Instead of recounting each window, update the counts: add the new right character, remove the one that left. Each step is O(1).',
  invariant: 'diff[c] = (count of c in p) - (count of c in the current window). The window is a permutation exactly when every diff is 0.',
  traps: [
    'The window size is fixed to |p|: remove the left character as soon as the window would be longer.',
    'If |p| > |s| the answer is false immediately.',
    'Compare counts, not sorted strings per window (that is O(n m log m)).',
    'Update the counts before checking; checking before the first full window is built gives false positives.',
  ],
  variations: ['Find all anagram start indices (LeetCode 438).', 'Maximum sum of a size-k subarray.', 'Maintain a match counter so each check is O(1) instead of O(alphabet).'],
  problems: [{ n: 567, title: 'Permutation in String' }, { n: 438, title: 'Find All Anagrams in a String' }],
  complexity: { time: 'O(n + 26n) which is O(n) for a fixed alphabet', space: 'O(1)', why: 'Each character enters and leaves the window once; comparing a fixed-size count array costs a constant.' },
  code: [
    { key: 'init', text: 'diff[c] = count of c in p; // need minus have' },
    { key: 'add', text: 'for (r = 0; r < s.length; r++) { diff[s[r]]--;' },
    { key: 'rem', text: '  if (r >= m) diff[s[r - m]]++;' },
    { key: 'chk', text: '  if (all diff === 0) return true;' },
    { key: 'end', text: '}' },
    { key: 'miss', text: 'return false;' },
  ],
  presets: [
    { label: 'Permutation exists', input: { s: 'eidbaooo', p: 'ab' } },
    { label: 'No permutation', input: { s: 'eidboaoo', p: 'ab' } },
    { label: 'Pattern longer than text', input: { s: 'ab', p: 'abc' } },
    { label: 'Repeated letters', input: { s: 'abcbaab', p: 'aab' } },
  ],
  random(rng) {
    const g = (n: number) => Array.from({ length: n }, () => 'abc'[randInt(rng, 0, 2)]).join('');
    return { s: g(randInt(rng, 1, 10)), p: g(randInt(rng, 1, 4)) };
  },
  format: (i) => `${i.s} | ${i.p}`,
  run({ s, p }, rec) {
    const m = p.length;
    const letters = [...new Set([...s, ...p])].sort();
    const diff: Record<string, number> = {};
    for (const c of letters) diff[c] = 0;
    for (const c of p) diff[c]++;
    const view = (r: number, marks: Record<number, Mark> = {}) => {
      const lo = Math.max(0, r - m + 1);
      const mk: Record<number, Mark> = {};
      for (let k = 0; k < s.length; k++) if (k < lo || k > r) mk[k] = 'dim';
      Object.assign(mk, marks);
      return [
        { kind: 'array' as const, title: 's', items: [...s], marks: mk, range: r >= 0 ? ([lo, Math.min(r, s.length - 1)] as [number, number]) : undefined, pointers: r >= 0 ? [{ name: 'r', index: r }] : [] },
        { kind: 'array' as const, title: 'diff = need - have (all zero means match)', items: letters.map((c) => `${c}:${diff[c]}`) },
      ];
    };
    if (m > s.length) {
      rec.frame({ line: 'init', note: `p (${m}) is longer than s (${s.length}), so no window of that size exists.`, panels: view(-1), vars: { m } });
      rec.frame({ line: 'miss', note: 'So the answer is false.', panels: view(-1), vars: { m } });
      return false;
    }
    rec.frame({ line: 'init', note: `Window size is |p| = ${m}. diff starts as the letter counts of p; the window must bring every entry to 0.`, panels: view(-1), vars: { m } });
    for (let r = 0; r < s.length; r++) {
      diff[s[r]]--;
      rec.write();
      rec.frame({ line: 'add', note: `Add s[${r}]='${s[r]}' to the window: diff['${s[r]}'] drops to ${diff[s[r]]}.`, panels: view(r, { [r]: 'active' }), vars: { r } });
      if (r >= m) {
        diff[s[r - m]]++;
        rec.write();
        rec.frame({ line: 'rem', note: `The window is now too long, so remove s[${r - m}]='${s[r - m]}': diff['${s[r - m]}'] rises to ${diff[s[r - m]]}.`, panels: view(r), vars: { r } });
      }
      if (r >= m - 1) {
        rec.compare();
        const ok = letters.every((c) => diff[c] === 0);
        rec.frame({ line: 'chk', note: ok ? 'Every diff is 0: this window is a permutation of p.' : 'Some diff is not 0, so this window is not a permutation.', panels: view(r, ok ? Object.fromEntries(Array.from({ length: m }, (_, k) => [r - m + 1 + k, 'found' as Mark])) : {}), vars: { r, match: ok } });
        if (ok) return true;
      }
    }
    rec.frame({ line: 'miss', note: 'All windows checked; none matched.', panels: view(s.length - 1), vars: {} });
    return false;
  },
  reference({ s, p }) {
    const key = (x: string) => [...x].sort().join('');
    const t = key(p);
    for (let i = 0; i + p.length <= s.length; i++) if (key(s.slice(i, i + p.length)) === t) return true;
    return false;
  },
};
