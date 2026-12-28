import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const dutchFlag: AlgoDef<number[]> = {
  id: 'arr-dutch-flag',
  layout: 'columns',
  title: 'Dutch National Flag: Sort Colors',
  summary: 'Three pointers partition an array of 0, 1, 2 into three zones in one pass.',
  intuition: 'Keep four regions: zeros on the left, ones next, unknown in the middle, twos on the right. Look at the first unknown element and send it to the right zone. Each step shrinks the unknown region by one.',
  invariant: 'a[0..lo-1] are 0, a[lo..mid-1] are 1, a[mid..hi] are unknown, a[hi+1..] are 2.',
  traps: [
    'When you swap with hi, do NOT advance mid: the element that came from hi is unexamined.',
    'When you swap with lo, advance both: what came from lo is a known 1 (or mid itself).',
    'The loop runs while mid <= hi (inclusive), not mid < hi.',
    'The same idea works for quicksort 3-way partition with duplicates.',
  ],
  variations: ['3-way quicksort partition around a pivot.', 'Partition around a pivot value (LeetCode 2161).', 'Move zeros to the end (a two-region version).'],
  problems: [{ n: 75, title: 'Sort Colors' }, { n: 215, title: 'Kth Largest Element in an Array' }, { n: 283, title: 'Move Zeroes' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'mid advances or hi retreats on every step, so at most n steps; each does constant work, in place.' },
  code: [
    { key: 'init', text: 'let lo = 0, mid = 0, hi = n - 1;' },
    { key: 'loop', text: 'while (mid <= hi) {' },
    { key: 'zero', text: '  if (a[mid] === 0) { swap(lo, mid); lo++; mid++; }' },
    { key: 'one', text: '  else if (a[mid] === 1) mid++;' },
    { key: 'two', text: '  else { swap(mid, hi); hi--; }' },
    { key: 'end', text: '}' },
  ],
  presets: [
    { label: 'Classic', input: [2, 0, 2, 1, 1, 0] },
    { label: 'Already sorted', input: [0, 0, 1, 1, 2, 2] },
    { label: 'What if it starts fully reversed?', input: [2, 2, 1, 1, 0, 0] },
    { label: 'What if there are no 1s?', input: [2, 0, 2, 0, 2] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 2, 11) }, () => randInt(rng, 0, 2)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 14, 0, 2),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    let lo = 0, mid = 0, hi = n - 1;
    const view = (hot: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < lo; k++) m[k] = 'done';
      for (let k = lo; k < mid; k++) m[k] = 'visited';
      for (let k = hi + 1; k < n; k++) m[k] = 'done';
      Object.assign(m, hot);
      const c = (x: number) => Math.max(0, Math.min(n - 1, x));
      return [
        { kind: 'array' as const, title: 'Colours: 0s on the left, 2s on the right, unsorted in between', items: [...a], marks: m, pointers: [{ name: 'next 1 goes here', index: c(lo) }, { name: 'looking at', index: c(mid) }, { name: 'next 2 goes here', index: c(hi) }] },
        { kind: 'array' as const, title: 'Zone sizes: 0s, 1s, not yet looked at, 2s', items: [lo, mid - lo, Math.max(0, hi - mid + 1), n - 1 - hi], marks: { 0: 'done' as Mark, 1: 'visited' as Mark, 2: 'active' as Mark, 3: 'done' as Mark } },
      ];
    };
    rec.frame({ line: 'init', note: 'Nothing is sorted yet. We will grow a zone of 0s on the left and a zone of 2s on the right, and the 1s end up in the middle on their own.', panels: view(), vars: { lo, mid, hi } });
    while (mid <= hi) {
      rec.compare();
      if (a[mid] === 0) {
        [a[lo], a[mid]] = [a[mid], a[lo]];
        rec.write(2);
        rec.frame({ line: 'zero', note: `A 0 belongs on the left. Swap it into the 0 zone, which grows by one, and move on.`, panels: view({ [lo]: 'swap', [mid]: 'swap' }), vars: { lo, mid, hi } });
        lo++; mid++;
      } else if (a[mid] === 1) {
        rec.frame({ line: 'one', note: 'A 1 is already in the right area (the middle). Just move on.', panels: view({ [mid]: 'active' }), vars: { lo, mid, hi } });
        mid++;
      } else {
        [a[mid], a[hi]] = [a[hi], a[mid]];
        rec.write(2);
        rec.frame({ line: 'two', note: `A 2 belongs on the right. Swap it to the 2 zone. We do not move on yet, because the number that just arrived has not been looked at.`, panels: view({ [mid]: 'swap', [hi]: 'swap' }), vars: { lo, mid, hi } });
        hi--;
      }
    }
    rec.frame({ line: 'end', note: `No unlooked numbers remain: ${lo} zeros, ${mid - lo} ones, ${n - 1 - hi} twos, all sorted in a single pass over ${n} numbers.`, panels: view(), vars: { lo, mid, hi } });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
