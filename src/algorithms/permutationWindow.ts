import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string; p: string }

export const permutationWindow: AlgoDef<In> = {
  id: 'arr-sliding-window-fixed',
  title: 'Sliding Window (Fixed Size): Permutation in String',
  summary: 'Slide a fixed-size window along the text. Each step only one letter enters and one leaves, so there is never a recount.',
  intuition: 'A rearrangement of the pattern is any text with the same letter counts. Rather than recounting every window from scratch, keep a tally of what is still missing: the letter entering the window reduces it, the letter leaving adds it back. The window is a match when nothing is missing.',
  invariant: 'The tally always equals what the pattern needs minus what the window has. A match means every number in the tally is zero.',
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
    { label: 'Almost: one letter short', input: { s: 'abxab', p: 'abb' } },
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
        { kind: 'array' as const, title: 'The text, with the sliding window highlighted', items: [...s], marks: mk, range: r >= 0 ? ([lo, Math.min(r, s.length - 1)] as [number, number]) : undefined, pointers: r >= 0 ? [{ name: 'window end', index: r }] : [] },
        { kind: 'array' as const, title: 'Still missing per letter (all zeros means a match)', items: letters.map((c) => `${c}:${diff[c]}`) },
      ];
    };
    if (m > s.length) {
      rec.frame({ line: 'init', note: `The pattern has ${m} letters but the text only has ${s.length}, so no window of that size can exist.`, panels: view(-1), vars: { m } });
      rec.frame({ line: 'miss', note: 'No match is possible.', panels: view(-1), vars: { m } });
      return false;
    }
    rec.frame({ line: 'init', note: `The window will always be ${m} letters wide. The board shows how many of each letter the pattern still needs; we want every number to reach 0.`, panels: view(-1), vars: { m } });
    for (let r = 0; r < s.length; r++) {
      diff[s[r]]--;
      rec.write();
      rec.frame({ line: 'add', note: `A new letter '${s[r]}' slides into the window, so we need one fewer '${s[r]}' (now ${diff[s[r]]}).`, panels: view(r, { [r]: 'active' }), vars: { r } });
      if (r >= m) {
        diff[s[r - m]]++;
        rec.write();
        rec.frame({ line: 'rem', note: `The window got too wide, so the oldest letter '${s[r - m]}' falls out and we need that letter again (now ${diff[s[r - m]]}).`, panels: view(r), vars: { r } });
      }
      if (r >= m - 1) {
        rec.compare();
        const ok = letters.every((c) => diff[c] === 0);
        rec.frame({ line: 'chk', note: ok ? 'Nothing is missing and nothing is extra: this window is a rearrangement of the pattern.' : 'Something is still missing or extra, so this window is not a match. Slide on.', panels: view(r, ok ? Object.fromEntries(Array.from({ length: m }, (_, k) => [r - m + 1 + k, 'found' as Mark])) : {}), vars: { r, match: ok } });
        if (ok) return true;
      }
    }
    rec.frame({ line: 'miss', note: `All ${s.length - m + 1} windows checked with ${s.length} slides, not ${s.length - m + 1} full recounts. None matched.`, panels: view(s.length - 1), vars: {} });
    return false;
  },
  reference({ s, p }) {
    const key = (x: string) => [...x].sort().join('');
    const t = key(p);
    for (let i = 0; i + p.length <= s.length; i++) if (key(s.slice(i, i + p.length)) === t) return true;
    return false;
  },
};
