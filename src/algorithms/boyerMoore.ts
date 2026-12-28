import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const boyerMoore: AlgoDef<number[]> = {
  id: 'arr-boyer-moore',
  title: 'Boyer-Moore Voting: Majority Element',
  summary: 'Keep one candidate and a counter; matching votes add, different votes cancel. A true majority always survives.',
  intuition: 'Pair each occurrence of the majority with a different element and cancel them in pairs. Since the majority is more than half, it cannot be fully cancelled. The counter simulates this cancelling in O(1) memory. The survivor is only a candidate, so a second pass verifies it.',
  invariant: 'In the prefix scanned so far, after cancelling count pairs of different elements, only count copies of candidate remain unpaired.',
  traps: [
    'The survivor is only guaranteed to be right if a majority exists. If it might not, run a verification pass (this is what the reference answer does).',
    'Majority means strictly more than n / 2.',
    'When count hits 0, adopt the current element as the new candidate (and count it as 1).',
    'For "more than n / 3" keep two candidates and two counters.',
  ],
  variations: ['Majority element II (more than n/3).', 'Check majority in a streaming setting.'],
  problems: [{ n: 169, title: 'Majority Element' }, { n: 229, title: 'Majority Element II' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'Two linear passes (vote, then verify) and only two variables.' },
  code: [
    { key: 'init', text: 'let cand = null, count = 0;' },
    { key: 'vote', text: 'for (const x of a) { if (count === 0) cand = x;' },
    { key: 'cnt', text: '  count += x === cand ? 1 : -1; }' },
    { key: 'verify', text: 'const freq = a.filter((x) => x === cand).length;' },
    { key: 'ret', text: 'return freq > n / 2 ? cand : -1;' },
  ],
  presets: [
    { label: 'Majority at the end', input: [2, 2, 1, 1, 1, 2, 2] },
    { label: 'Majority first', input: [3, 3, 4, 2, 3, 3, 1] },
    { label: 'No majority (survivor is a trap)', input: [1, 2, 3, 1, 2] },
    { label: 'Single element', input: [5] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 1, 11) }, () => randInt(rng, 1, 3)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 1, 14, 0, 99),
  run(a, rec) {
    let cand: number | null = null;
    let count = 0;
    const view = (i: number, hot: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < i; k++) m[k] = 'visited';
      Object.assign(m, hot);
      return [{ kind: 'array' as const, items: [...a], marks: m, pointers: i >= 0 && i < a.length ? [{ name: 'i', index: i }] : [] }];
    };
    rec.frame({ line: 'init', note: 'No candidate yet, count 0.', panels: view(-1), vars: { cand, count } });
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      if (count === 0) {
        cand = x;
        rec.frame({ line: 'vote', note: `Count is 0, so everything before was cancelled out. Adopt ${x} as the candidate.`, panels: view(i, { [i]: 'active' }), vars: { i, cand, count } });
      }
      rec.compare();
      count += x === cand ? 1 : -1;
      rec.frame({ line: 'cnt', note: x === cand ? `${x} matches the candidate ${cand}: count goes up to ${count}.` : `${x} differs from candidate ${cand}: they cancel one-for-one, count goes down to ${count}.`, panels: view(i, { [i]: x === cand ? 'found' : 'compare' }), vars: { i, cand, count } });
    }
    const freq = a.filter((x) => x === cand).length;
    const hot: Record<number, Mark> = {};
    a.forEach((x, k) => { if (x === cand) hot[k] = 'found'; });
    rec.frame({ line: 'verify', note: `Survivor is ${cand}. Verify: it appears ${freq} of ${a.length} times (needs more than ${a.length / 2}).`, panels: view(a.length, hot), vars: { cand, freq, n: a.length } });
    const ans = freq > a.length / 2 ? (cand as number) : -1;
    rec.frame({ line: 'ret', note: ans === -1 ? 'Not a majority, so there is no majority element.' : `${ans} is the majority element.`, panels: view(a.length, hot), vars: { answer: ans } });
    return ans;
  },
  reference(a) {
    const c = new Map<number, number>();
    for (const x of a) c.set(x, (c.get(x) ?? 0) + 1);
    for (const [k, v] of c) if (v > a.length / 2) return k;
    return -1;
  },
};
