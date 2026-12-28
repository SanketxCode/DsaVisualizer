import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const boyerMoore: AlgoDef<number[]> = {
  id: 'arr-boyer-moore',
  layout: 'columns',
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
    { label: 'What if the majority starts first?', input: [3, 3, 4, 2, 3, 3, 1] },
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
      return [
        { kind: 'array' as const, title: 'Votes, read one at a time', items: [...a], marks: m, pointers: i >= 0 && i < a.length ? [{ name: 'this vote', index: i }] : [] },
        { kind: 'array' as const, title: 'Leader so far, and its lead', items: [cand === null ? '-' : cand, count], marks: { 0: 'active' as Mark, 1: count > 0 ? ('found' as Mark) : ('dim' as Mark) } },
      ];
    };
    rec.frame({ line: 'init', note: 'Imagine a vote where each different pair cancels out: one vote for a candidate cancels one vote against. A true majority has more than half, so it cannot be cancelled completely. We keep one leader and its lead.', panels: view(-1), vars: { cand, count } });
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      if (count === 0) {
        cand = x;
        rec.frame({ line: 'vote', note: `The lead has dropped to zero, so everything before cancelled out evenly. ${x} becomes the new leader.`, panels: view(i, { [i]: 'active' }), vars: { i, cand, count } });
      }
      rec.compare();
      count += x === cand ? 1 : -1;
      rec.frame({ line: 'cnt', note: x === cand ? `${x} backs the leader, so the lead grows to ${count}.` : `${x} is against the leader, so one vote each cancels out and the lead shrinks to ${count}.`, panels: view(i, { [i]: x === cand ? 'found' : 'compare' }), vars: { i, cand, count } });
    }
    const freq = a.filter((x) => x === cand).length;
    const hot: Record<number, Mark> = {};
    a.forEach((x, k) => { if (x === cand) hot[k] = 'found'; });
    rec.frame({ line: 'verify', note: `The survivor is ${cand}, but surviving is not proof. Count its real votes: ${freq} of ${a.length}, and it needs more than ${a.length / 2}.`, panels: view(a.length, hot), vars: { cand, freq, n: a.length } });
    const ans = freq > a.length / 2 ? (cand as number) : -1;
    rec.frame({ line: 'ret', note: ans === -1 ? `${cand} does not have more than half, so there is no majority. The cancelling trick only guarantees the right answer when a majority exists.` : `${ans} is the majority: it outlasted all the cancelling, using just two numbers of memory.`, panels: view(a.length, hot), vars: { answer: ans } });
    return ans;
  },
  reference(a) {
    const c = new Map<number, number>();
    for (const x of a) c.set(x, (c.get(x) ?? 0) + 1);
    for (const [k, v] of c) if (v > a.length / 2) return k;
    return -1;
  },
};
