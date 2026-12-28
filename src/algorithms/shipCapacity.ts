import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { w: number[]; days: number }

export const shipCapacity: AlgoDef<In> = {
  id: 'arr-binary-search-answer',
  title: 'Binary Search on the Answer: Ship Packages Within D Days',
  summary: 'When there is nothing sorted to search, search the answer itself: guess a capacity, test it, and halve the guesses.',
  intuition: 'If a ship of some size can finish in time, any bigger ship can too. So the sizes line up as "too small, too small, ... works, works". We only need to find where that switch happens, and halving the range finds it fast. Each guess is tested by simply loading packages day by day.',
  invariant: 'Everything below the low end is known to be too small, and the high end is known to work, so the answer is always between them.',
  traps: [
    'Lower bound must be max(weights), not 1: a smaller capacity cannot even carry the heaviest package.',
    'Use the "smallest feasible" template: if feasible hi = mid, else lo = mid + 1, with while (lo < hi). Do not mix with lo <= hi.',
    'The greedy check must keep packages in order and start a new day only when the next one does not fit.',
    'Monotonicity is the whole justification; say it out loud before coding.',
  ],
  variations: ['Koko eating bananas (min speed).', 'Split array largest sum.', 'Minimise the maximum distance (aggressive cows style, maximise the minimum).'],
  problems: [{ n: 1011, title: 'Capacity To Ship Packages Within D Days' }, { n: 875, title: 'Koko Eating Bananas' }, { n: 410, title: 'Split Array Largest Sum' }],
  complexity: { time: 'O(n log S)', space: 'O(1)', why: 'The search range has size S = sum - max, halved each step (log S), and each feasibility check scans n packages.' },
  code: [
    { key: 'init', text: 'let lo = max(w), hi = sum(w);' },
    { key: 'loop', text: 'while (lo < hi) {' },
    { key: 'mid', text: '  const mid = lo + ((hi - lo) >> 1);' },
    { key: 'check', text: '  const d = daysNeeded(w, mid); // greedy' },
    { key: 'ok', text: '  if (d <= days) hi = mid;' },
    { key: 'no', text: '  else lo = mid + 1;' },
    { key: 'end', text: '}' },
    { key: 'ret', text: 'return lo;' },
  ],
  presets: [
    { label: 'Classic (D=5)', input: { w: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 } },
    { label: 'Tight deadline: one day', input: { w: [3, 2, 2, 4, 1, 4], days: 1 } },
    { label: 'One package per day', input: { w: [1, 2, 3, 1, 1], days: 5 } },
    { label: 'Heavy package sets the floor', input: { w: [1, 1, 9, 1, 1], days: 3 } },
  ],
  random(rng) {
    const n = randInt(rng, 1, 10);
    return { w: Array.from({ length: n }, () => randInt(rng, 1, 9)), days: randInt(rng, 1, n) };
  },
  format: (i) => `${i.w.join(', ')} | days ${i.days}`,
  run({ w, days }, rec) {
    let lo = Math.max(...w);
    let hi = w.reduce((a, b) => a + b, 0);
    const split = (cap: number) => {
      const day: number[] = [];
      let d = 1;
      let load = 0;
      for (const x of w) {
        if (load + x > cap) { d++; load = 0; }
        load += x;
        day.push(d);
      }
      return { d, day };
    };
    const view = (day?: number[], mid?: number) => {
      const m: Record<number, Mark> = {};
      if (day) day.forEach((d, i) => { m[i] = d % 2 ? 'active' : 'compare'; });
      return [
        { kind: 'array' as const, title: 'Packages in order (colour alternates each day)', items: [...w], marks: m },
        { kind: 'array' as const, title: 'Capacities still possible: smallest, guess, largest', items: mid === undefined ? [lo, hi] : [lo, mid, hi], marks: mid === undefined ? {} : { 1: 'active' as Mark } },
      ];
    };
    rec.frame({ line: 'init', note: `The ship must at least carry the heaviest package (${lo}), and ${hi} would carry everything in one day. The best capacity is somewhere in between, so we will keep halving that range.`, panels: view(), vars: { lo, hi, days } });
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      rec.frame({ line: 'mid', note: `Guess the middle: capacity ${mid}. Can the packages be delivered within ${days} day${days === 1 ? '' : 's'} with it?`, panels: view(undefined, mid), vars: { lo, hi, mid, days } });
      rec.compare();
      const { d, day } = split(mid);
      if (d <= days) {
        rec.frame({ line: 'ok', note: `Yes: capacity ${mid} needs only ${d} day${d === 1 ? '' : 's'}. A bigger ship would work too, so we never need to look above ${mid}.`, panels: view(day, mid), vars: { lo, hi, mid, needed: d, days } });
        hi = mid;
      } else {
        rec.frame({ line: 'no', note: `No: capacity ${mid} needs ${d} days, too slow. Anything smaller is slower still, so throw away everything up to ${mid}.`, panels: view(day, mid), vars: { lo, hi, mid, needed: d, days } });
        lo = mid + 1;
      }
    }
    rec.frame({ line: 'ret', note: `The range shrank to one value: ${lo} is the smallest capacity that works. We tested only the guesses above instead of every size from ${Math.max(...w)} to ${w.reduce((a, b) => a + b, 0)}.`, panels: view(split(lo).day), vars: { lo, hi } });
    return lo;
  },
  reference({ w, days }) {
    for (let c = Math.max(...w); ; c++) {
      let d = 1;
      let load = 0;
      for (const x of w) { if (load + x > c) { d++; load = 0; } load += x; }
      if (d <= days) return c;
    }
  },
};
