import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const heapSort: AlgoDef<number[]> = {
  id: 'sort-heap',
  layout: 'columns',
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
    { label: 'What if it is already sorted?', input: [1, 2, 3, 4, 5, 6, 7] },
    { label: 'What if it is reversed?', input: [7, 6, 5, 4, 3, 2, 1] },
    { label: 'Duplicates', input: [3, 1, 3, 2, 2, 3] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    let end = n;
    let hs = n;
    const view = (hot: Record<number, Mark> = {}, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = {};
      for (let k = end; k < n; k++) m[k] = 'done';
      Object.assign(m, hot);
      const tm: Record<string, Mark> = {};
      for (const [k, v] of Object.entries(hot)) if (Number(k) < hs && v !== 'dim') tm[k] = v;
      const nodes = Array.from({ length: Math.max(hs, 1) }, (_, k) => ({ id: String(k), label: a[k], kids: [2 * k + 1, 2 * k + 2].filter((x) => x < hs).map(String) }));
      return [
        { kind: 'bars' as const, title: 'The numbers as bars: the tallest ones settle on the right', items: [...a], marks: m, pointers: ptr },
        { kind: 'tree' as const, title: 'The same numbers as a heap: every parent is at least as big as its children', root: '0', nodes, marks: tm },
      ];
    };
    const siftDown = (start: number, size: number) => {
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
          rec.frame({ line: 'sw', note: `The bigger child is larger than its parent, so they trade places. The small number sinks one level.`, panels: view({ [i]: 'swap', [c]: 'swap' }), vars: { i, child: c, size } });
          i = c;
        } else {
          rec.frame({ line: 'cmp', note: `This parent is at least as big as both children, so it has sunk far enough. This part of the heap is in order.`, panels: view({ [i]: 'found', [c]: 'compare' }), vars: { i, child: c, size } });
          break;
        }
      }
    };
    rec.frame({ line: 'build', note: 'First, arrange the numbers into a heap, a tree where every parent is at least as big as its children. That guarantees the biggest number is at the top.', panels: view(), vars: { n } });
    for (let i = (n >> 1) - 1; i >= 0; i--) {
      rec.frame({ line: 'cmp', note: `Check ${a[i]}: if a child is bigger, it must sink below it. We start from the bottom so the small trees are fixed first.`, panels: view({ [i]: 'active' }), vars: { i } });
      siftDown(i, n);
    }
    rec.frame({ line: 'build', note: `The heap is ready. The biggest number, ${a[0]}, sits at the top.`, panels: view({ 0: 'found' }), vars: { max: a[0] } });
    for (end = n - 1; end > 0; end--) {
      hs = end + 1;
      [a[0], a[end]] = [a[end], a[0]];
      rec.write(2);
      const e = end;
      end = e;
      rec.frame({ line: 'ext', note: `Take the biggest number off the top and put it at the end. ${a[e]} is now in its final place, and the heap gets one smaller.`, panels: view({ 0: 'swap', [e]: 'swap' }), vars: { end: e } });
      end = e;
      hs = e;
      rec.frame({ line: 'fix', note: `The number that was at the end is now on top and is probably too small for the job. Let it sink until the heap is in order again.`, panels: view({ 0: 'active' }), vars: { size: e } });
      siftDown(0, e);
    }
    end = 0; hs = 1;
    rec.frame({ line: 'ret', note: `Sorted. Each of the ${n} numbers was pulled off the top once, and fixing the heap takes at most about ${Math.max(1, Math.floor(Math.log2(n)))} sinking steps, so roughly ${n * Math.max(1, Math.floor(Math.log2(n)))} steps in all.`, panels: view(), vars: {} });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
