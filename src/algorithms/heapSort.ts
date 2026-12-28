import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const heapSort: AlgoDef<number[]> = {
  id: 'sort-heap',
  title: 'Heap Sort',
  summary: 'Build a max-heap in the array, then repeatedly swap the max to the end and restore the heap.',
  intuition: 'A max-heap keeps the largest value at index 0, with children of index i at 2i+1 and 2i+2. Swap the root with the last heap slot (the largest goes to its final place), shrink the heap, and sift the new root down. Repeat n times.',
  invariant: 'During extraction, a[0..end] is a valid max-heap and a[end+1..] holds the largest values in sorted order.',
  traps: [
    'Build the heap bottom-up starting at index n/2 - 1 (O(n)), not by n inserts (O(n log n)).',
    'After swapping, the heap size shrinks by one, so sift down only within [0, end).',
    'In siftDown choose the LARGER child to swap with, and stop if the parent is already >= both.',
    'Not stable, and poor cache behaviour in practice versus quicksort.',
  ],
  variations: ['Min-heap version sorts descending.', 'Partial heap sort gives top-K in O(n log k).', 'Used as the fallback in introsort.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 215, title: 'Kth Largest Element in an Array' }, { n: 347, title: 'Top K Frequent Elements' }],
  complexity: { time: 'O(n log n) in every case', space: 'O(1)', why: 'Heapify is O(n); each of n extractions sifts down at most log n levels.' },
  code: [
    { key: 'build', text: 'for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n);' },
    { key: 'cmp', text: 'siftDown(i, size): pick the larger child c of i' },
    { key: 'sw', text: '  if (a[c] > a[i]) { swap(i, c); i = c; } else break;' },
    { key: 'ext', text: 'for (let end = n - 1; end > 0; end--) { swap(0, end);' },
    { key: 'fix', text: '  siftDown(0, end); }' },
    { key: 'ret', text: 'return a;' },
  ],
  presets: [
    { label: 'Random', input: [4, 10, 3, 5, 1, 8, 7] },
    { label: 'Already sorted', input: [1, 2, 3, 4, 5, 6, 7] },
    { label: 'Reversed', input: [7, 6, 5, 4, 3, 2, 1] },
    { label: 'Duplicates', input: [3, 1, 3, 2, 2, 3] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    let end = n;
    const view = (hot: Record<number, Mark> = {}, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = {};
      for (let k = end; k < n; k++) m[k] = 'done';
      Object.assign(m, hot);
      return [{ kind: 'bars' as const, items: [...a], marks: m, pointers: ptr }];
    };
    const siftDown = (start: number, size: number, line: string) => {
      let i = start;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        if (l >= size) break;
        let c = l;
        if (r < size) { rec.compare(); if (a[r] > a[l]) c = r; }
        rec.compare();
        if (a[c] > a[i]) {
          [a[i], a[c]] = [a[c], a[i]];
          rec.write(2);
          rec.frame({ line: 'sw', note: `Larger child ${a[i]} (index ${c}) beats parent: swap, parent index ${i} moves down to ${c}.`, panels: view({ [i]: 'swap', [c]: 'swap' }), vars: { i, child: c, size } });
          i = c;
        } else {
          rec.frame({ line: line === 'build' ? 'cmp' : 'cmp', note: `Parent ${a[i]} (index ${i}) is >= its larger child ${a[c]}: heap property holds here.`, panels: view({ [i]: 'found', [c]: 'compare' }), vars: { i, child: c, size } });
          break;
        }
      }
    };
    rec.frame({ line: 'build', note: 'Step 1: turn the array into a max-heap, sifting down from the last parent (index n/2 - 1) to the root.', panels: view(), vars: { n } });
    for (let i = (n >> 1) - 1; i >= 0; i--) {
      rec.frame({ line: 'cmp', note: `Sift down index ${i} (value ${a[i]}).`, panels: view({ [i]: 'active' }), vars: { i } });
      siftDown(i, n, 'build');
    }
    rec.frame({ line: 'build', note: `Heap built: the maximum ${a[0]} is at index 0.`, panels: view({ 0: 'found' }), vars: { max: a[0] } });
    for (end = n - 1; end > 0; end--) {
      [a[0], a[end]] = [a[end], a[0]];
      rec.write(2);
      const e = end;
      end = e;
      rec.frame({ line: 'ext', note: `Swap the max with the last heap slot (index ${e}). ${a[e]} is now in its final place.`, panels: view({ 0: 'swap', [e]: 'swap' }), vars: { end: e } });
      end = e;
      rec.frame({ line: 'fix', note: `Heap shrinks to indexes 0..${e - 1}. The new root ${a[0]} may violate the heap: sift it down.`, panels: view({ 0: 'active' }), vars: { size: e } });
      siftDown(0, e, 'ext');
    }
    end = 0;
    rec.frame({ line: 'ret', note: 'Sorted.', panels: view(), vars: {} });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
