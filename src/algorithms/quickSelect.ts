import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: number[]; k: number }

export const quickSelect: AlgoDef<In> = {
  id: 'arr-quickselect',
  title: 'Quickselect: k-th Smallest',
  summary: 'Partition like quicksort, but only recurse into the side that contains the k-th position.',
  intuition: 'After a partition the pivot sits at its final sorted index p. If p equals the target index you are done; if the target is left of p only the left side matters, otherwise only the right. You throw away one side every time, so the work is n + n/2 + n/4 + ... on average.',
  invariant: 'The element that would be at sorted index k-1 is always inside a[lo..hi].',
  traps: [
    'Worst case is O(n^2) with a bad pivot (sorted input and last-element pivot). Use a random pivot or median of medians.',
    'k is 1-based for "k-th smallest"; the target index is k - 1.',
    'For k-th LARGEST the target index is n - k.',
    'It mutates the array; for a heap alternative see top-K with a min-heap in O(n log k).',
  ],
  variations: ['K-th largest (target index n - k).', 'Top K frequent via bucket or quickselect.', 'Median of medians for guaranteed O(n).'],
  problems: [{ n: 215, title: 'Kth Largest Element in an Array' }, { n: 973, title: 'K Closest Points to Origin' }, { n: 347, title: 'Top K Frequent Elements' }],
  complexity: { time: 'O(n) average, O(n^2) worst', space: 'O(1)', why: 'Each round partitions the live range once and discards a side; with balanced pivots the sizes sum to about 2n.' },
  code: [
    { key: 'init', text: 'let lo = 0, hi = n - 1; const t = k - 1;' },
    { key: 'loop', text: 'while (lo <= hi) { const p = partition(lo, hi); // Lomuto, last = pivot' },
    { key: 'hit', text: '  if (p === t) return a[p];' },
    { key: 'goL', text: '  if (t < p) hi = p - 1;' },
    { key: 'goR', text: '  else lo = p + 1;' },
    { key: 'end', text: '}' },
  ],
  presets: [
    { label: '3rd smallest', input: { a: [7, 10, 4, 3, 20, 15], k: 3 } },
    { label: 'Smallest', input: { a: [9, 4, 8, 1, 6], k: 1 } },
    { label: 'What if we ask for the largest?', input: { a: [9, 4, 8, 1, 6], k: 5 } },
    { label: 'What if numbers repeat?', input: { a: [3, 3, 3, 1, 2, 2], k: 4 } },
  ],
  random(rng) { const n = randInt(rng, 1, 10); return { a: Array.from({ length: n }, () => randInt(rng, 1, 30)), k: randInt(rng, 1, n) }; },
  format: (i) => `${i.a.join(', ')} | k=${i.k}`,
  run({ a: input, k }, rec) {
    const a = [...input];
    const t = k - 1;
    let lo = 0;
    let hi = a.length - 1;
    const view = (hot: Record<number, Mark> = {}, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = {};
      for (let x = 0; x < a.length; x++) if (x < lo || x > hi) m[x] = 'dim';
      Object.assign(m, hot);
      return [{ kind: 'bars' as const, title: 'Numbers as bars: greyed-out ones are ruled out, the arrow marks where the answer would sit if sorted', items: [...a], marks: m, pointers: [{ name: 'answer seat', index: t }, ...ptr] }];
    };
    rec.frame({ line: 'init', note: `We want number ${k} in sorted order, but without sorting everything. Trick: split the numbers around a pivot, then only keep digging on the side that holds our answer seat.`, panels: view(), vars: { k, target: t } });
    while (lo <= hi) {
      const pv = a[hi];
      let i = lo - 1;
      for (let j = lo; j < hi; j++) {
        rec.compare();
        if (a[j] <= pv) { i++; [a[i], a[j]] = [a[j], a[i]]; rec.write(2); }
      }
      [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
      rec.write(2);
      const p = i + 1;
      rec.frame({ line: 'loop', note: `The pivot ${pv} is now in its final sorted seat: smaller numbers are to its left and bigger ones to its right. We do not know the order inside each side, and we do not need to.`, panels: view({ [p]: 'active' }), vars: { lo, hi, p, target: t } });
      if (p === t) {
        rec.frame({ line: 'hit', note: `The pivot landed exactly on the answer seat, so ${a[p]} is number ${k} in sorted order. We never sorted the rest.`, panels: view({ [p]: 'found' }), vars: { answer: a[p] } });
        return a[p];
      }
      if (t < p) {
        rec.frame({ line: 'goL', note: `Our answer seat is left of the pivot, so the whole right side can be thrown away.`, panels: view({ [p]: 'compare' }), vars: { lo, hi, p } });
        hi = p - 1;
      } else {
        rec.frame({ line: 'goR', note: `Our answer seat is right of the pivot, so the whole left side can be thrown away.`, panels: view({ [p]: 'compare' }), vars: { lo, hi, p } });
        lo = p + 1;
      }
    }
    return -1;
  },
  reference: ({ a, k }) => [...a].sort((x, y) => x - y)[k - 1],
};
