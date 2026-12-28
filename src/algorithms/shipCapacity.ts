import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { w: number[]; days: number }

export const shipCapacity: AlgoDef<In> = {
  id: 'arr-binary-search-answer',
  title: 'Binary Search on the Answer: Ship Packages Within D Days',
  summary: 'When you cannot search the data, binary search the answer itself: find the smallest capacity for which a greedy check says "feasible".',
  intuition: 'Packages must ship in order, in at most D days. If capacity C works then any larger capacity works too, so feasibility is monotonic over C. That lets you binary search C between the heaviest package (lower bound) and the sum of all (upper bound), testing each candidate with a simple greedy simulation.',
  invariant: 'The answer is always inside [lo, hi]: everything below lo is infeasible, and hi is known (or assumed) feasible.',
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
    { label: 'One day', input: { w: [3, 2, 2, 4, 1, 4], days: 1 } },
    { label: 'One package per day', input: { w: [1, 2, 3, 1, 1], days: 5 } },
    { label: 'Heavy package dominates', input: { w: [1, 1, 9, 1, 1], days: 3 } },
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
    const view = (day?: number[]) => {
      const m: Record<number, Mark> = {};
      if (day) day.forEach((d, i) => { m[i] = d % 2 ? 'active' : 'compare'; });
      return [{ kind: 'array' as const, title: 'packages (colour alternates by day)', items: [...w], marks: m }];
    };
    rec.frame({ line: 'init', note: `The answer lies between the heaviest package (${lo}) and everything in one day (${hi}). Binary search that range.`, panels: view(), vars: { lo, hi, days } });
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      rec.frame({ line: 'mid', note: `Try capacity ${mid}, the middle of [${lo}, ${hi}].`, panels: view(), vars: { lo, hi, mid, days } });
      rec.compare();
      const { d, day } = split(mid);
      if (d <= days) {
        rec.frame({ line: 'ok', note: `Greedy packing with capacity ${mid} needs ${d} day(s) <= ${days}. Feasible, so the answer is ${mid} or smaller: hi = ${mid}.`, panels: view(day), vars: { lo, hi, mid, needed: d, days } });
        hi = mid;
      } else {
        rec.frame({ line: 'no', note: `Capacity ${mid} needs ${d} days > ${days}. Infeasible, and so is anything smaller: lo = ${mid + 1}.`, panels: view(day), vars: { lo, hi, mid, needed: d, days } });
        lo = mid + 1;
      }
    }
    rec.frame({ line: 'ret', note: `lo == hi == ${lo}: the smallest feasible capacity.`, panels: view(split(lo).day), vars: { lo, hi } });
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
