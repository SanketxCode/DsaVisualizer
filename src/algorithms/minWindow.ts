import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string; t: string }

export const minWindow: AlgoDef<In> = {
  id: 'arr-min-window',
  title: 'Minimum Window Substring',
  layout: 'columns',
  summary: 'Expand right until the window covers t, then shrink from the left as far as it stays valid, recording the smallest.',
  intuition: 'The window is valid when it contains every needed letter with enough copies. Expanding makes it valid, shrinking makes it tight. A counter "formed" (how many distinct letters are fully satisfied) makes the validity check O(1).',
  invariant: 'formed equals the number of distinct letters of t whose count in the window is at least required. While formed equals the number required, the window is valid.',
  traps: [
    'Count copies, not just presence: t = "aab" needs two a.',
    'Update formed only when a count crosses the requirement (equal on add, one below on remove), not on every change.',
    'Record the best window inside the shrink loop while it is still valid.',
    'If t is longer than s, or letters are missing, the answer is the empty string.',
  ],
  variations: ['Smallest subarray with sum at least K (positive numbers).', 'Substring with concatenation of all words.', 'Minimum window subsequence (needs DP).'],
  problems: [{ n: 76, title: 'Minimum Window Substring' }, { n: 209, title: 'Minimum Size Subarray Sum' }, { n: 30, title: 'Substring with Concatenation of All Words' }],
  complexity: { time: 'O(|s| + |t|)', space: 'O(alphabet)', why: 'l and r each pass over s once; every add or remove is O(1) thanks to the formed counter.' },
  code: [
    { key: 'init', text: 'need = counts of t; required = distinct letters in t; formed = 0;' },
    { key: 'add', text: 'for (r...) { c = s[r]; have[c]++; if (have[c] === need[c]) formed++;' },
    { key: 'shrink', text: '  while (formed === required) {' },
    { key: 'rec', text: '    if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }' },
    { key: 'rem', text: '    d = s[l]; if (have[d] === need[d]) formed--; have[d]--; l++; }' },
    { key: 'end', text: '}' },
    { key: 'ret', text: 'return bestLen === Infinity ? "" : s.slice(bestL, bestL + bestLen);' },
  ],
  presets: [
    { label: 'Classic', input: { s: 'ADOBECODEBANC', t: 'ABC' } },
    { label: 'What if a letter is needed twice?', input: { s: 'AABAC', t: 'AAB' } },
    { label: 'What if a needed letter is missing?', input: { s: 'AABB', t: 'ABC' } },
    { label: 'Whole string', input: { s: 'ABC', t: 'ABC' } },
  ],
  random(rng) {
    const g = (n: number) => Array.from({ length: n }, () => 'ABC'[randInt(rng, 0, 2)]).join('');
    return { s: g(randInt(rng, 1, 10)), t: g(randInt(rng, 1, 3)) };
  },
  format: (i) => `${i.s} | ${i.t}`,
  run({ s, t }, rec) {
    const need: Record<string, number> = {};
    for (const c of t) need[c] = (need[c] ?? 0) + 1;
    const letters = Object.keys(need).sort();
    const have: Record<string, number> = {};
    for (const c of letters) have[c] = 0;
    const required = letters.length;
    let formed = 0;
    let l = 0;
    let bestLen = Infinity;
    let bestL = 0;
    const view = (r: number, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < s.length; k++) if (k < l || k > r) m[k] = 'dim';
      if (bestLen < Infinity) for (let k = bestL; k < bestL + bestLen; k++) m[k] = m[k] === 'dim' ? 'found' : (m[k] ?? 'found');
      Object.assign(m, marks);
      return [
        { kind: 'array' as const, title: 'The text: window outlined, best window in green', items: [...s], marks: m, range: r >= l ? ([l, r] as [number, number]) : undefined, pointers: r >= 0 ? [{ name: 'left edge', index: Math.min(l, s.length - 1) }, { name: 'right edge', index: r }] : [] },
        { kind: 'array' as const, title: 'Checklist: letters in window / letters needed', items: letters.map((c) => `${c}:${have[c]}/${need[c]}`) },
      ];
    };
    rec.frame({ line: 'init', note: `Goal: find the shortest piece of the text that contains ${letters.map((c) => `${need[c]} ${c}`).join(', ')}. The checklist on the right tracks how close the window is.`, panels: view(-1), vars: { required, formed } });
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      if (c in need) {
        have[c]++;
        if (have[c] === need[c]) formed++;
      }
      rec.write();
      rec.frame({ line: 'add', note: c in need ? `Stretch the window to take in '${c}'. ${formed === required ? 'Every needed letter is now covered, so the window is valid and we can try to shrink it.' : `${formed} of ${required} needed letters are covered, so keep stretching.`}` : `Stretch the window to take in '${c}'. We do not need it, so the checklist is unchanged.`, panels: view(r, { [r]: 'active' }), vars: { l, r, formed, required } });
      while (formed === required) {
        rec.compare();
        if (r - l + 1 < bestLen) {
          bestLen = r - l + 1;
          bestL = l;
          rec.frame({ line: 'rec', note: `This window works and is only ${bestLen} long, the shortest found so far. Highlight it green.`, panels: view(r), vars: { l, r, bestLen } });
        } else {
          rec.frame({ line: 'rec', note: `This window works but is ${r - l + 1} long, no better than the best (${bestLen}).`, panels: view(r), vars: { l, r, bestLen } });
        }
        const d = s[l];
        if (d in need) {
          if (have[d] === need[d]) formed--;
          have[d]--;
        }
        rec.frame({ line: 'rem', note: `Try a tighter window by dropping '${d}' from the left.${d in need ? (formed < required ? ' That letter was needed, so the window breaks. Time to stretch right again.' : ' We had a spare copy, so the window still works.') : ' It was not needed, so the window still works.'}`, panels: view(r, { [l]: 'swap' }), vars: { l, r, formed } });
        l++;
      }
    }
    const ans = bestLen === Infinity ? '' : s.slice(bestL, bestL + bestLen);
    rec.frame({ line: 'ret', note: ans ? `Shortest window is "${ans}": ${ans.length} letters out of ${s.length}. Each edge only moved forward, so about ${2 * s.length} steps in total, not every possible window.` : `No window covers every needed letter, so the answer is empty. Both edges swept the text once (${s.length} letters) to prove it.`, panels: view(s.length - 1), vars: { bestLen: bestLen === Infinity ? null : bestLen } });
    return ans;
  },
  reference({ s, t }) {
    const ok = (w: string) => { const c: Record<string, number> = {}; for (const x of w) c[x] = (c[x] ?? 0) + 1; for (const x of t) { if (!c[x]) return false; c[x]--; } return true; };
    for (let len = t.length; len <= s.length; len++) for (let i = 0; i + len <= s.length; i++) if (ok(s.slice(i, i + len))) return s.slice(i, i + len);
    return '';
  },
};
