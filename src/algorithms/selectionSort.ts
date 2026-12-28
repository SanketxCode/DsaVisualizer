import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const selectionSort: AlgoDef<number[]> = {
  id: 'sort-selection',
  title: 'Selection Sort',
  summary: 'Scan the unsorted part for the smallest value and move it to the front. Repeat for the next place.',
  intuition: 'Fill the positions from left to right. For each position, look at everything still unsorted, find the smallest, and swap it in. It makes very few swaps, but it always scans everything left, even when the list was already sorted.',
  invariant: 'The finished part on the left holds the smallest values, in order, and never moves again.',
  traps: [
    'Always O(n^2) comparisons, even for sorted input: it has no early exit.',
    'It is not stable: the long-distance swap can jump an equal value over another.',
    'Skip the swap when the minimum is already at position i.',
    'Track the index of the minimum, not just its value.',
  ],
  variations: ['Selecting both min and max per pass.', 'Heap sort is selection sort with a heap to find the max quickly.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 75, title: 'Sort Colors' }],
  complexity: { time: 'O(n^2) in every case', space: 'O(1)', why: 'The inner scan always runs over the whole unsorted suffix: n-1 + n-2 + ... + 1 comparisons.' },
  code: [
    { key: 'outer', text: 'for (let i = 0; i < n - 1; i++) {' },
    { key: 'min', text: '  let m = i;' },
    { key: 'scan', text: '  for (let j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;' },
    { key: 'swap', text: '  if (m !== i) [a[i], a[m]] = [a[m], a[i]];' },
    { key: 'end', text: '}' },
  ],
  presets: [
    { label: 'Random', input: [29, 10, 14, 37, 13, 5, 21] },
    { label: 'Already sorted', input: [1, 2, 3, 4, 5, 6] },
    { label: 'Reversed', input: [6, 5, 4, 3, 2, 1] },
    { label: 'Scans everything even if sorted', input: [1, 2, 3, 4, 5, 6, 7] },
    { label: 'Duplicates (not stable)', input: [4, 4, 2, 4, 1, 2] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    let sorted = 0;
    const view = (hot: Record<number, Mark>, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < sorted; k++) m[k] = 'done';
      Object.assign(m, hot);
      return [{ kind: 'bars' as const, items: [...a], marks: m, pointers: ptr }];
    };
    rec.frame({ line: 'outer', note: 'Each round finds the smallest value that is still unsorted and puts it in the next place on the left.', panels: view({}), vars: { n } });
    for (let i = 0; i < n - 1; i++) {
      let m = i;
      rec.frame({ line: 'min', note: `Round ${i + 1}: for now, guess that ${a[i]} is the smallest of what is left. Scan the rest to check.`, panels: view({ [i]: 'active' }, [{ name: 'next place', index: i }]), vars: { i, min: a[m] } });
      for (let j = i + 1; j < n; j++) {
        rec.compare();
        const lower = a[j] < a[m];
        if (lower) m = j;
        rec.frame({ line: 'scan', note: lower ? `${a[j]} is smaller than our current smallest, so it becomes the new candidate.` : `${a[j]} is not smaller than ${a[m]}, so the candidate stays.`, panels: view({ [m]: 'active', [j]: 'compare' }, [{ name: 'i', index: i }, { name: 'scanning', index: j }]), vars: { i, j, minIdx: m } });
      }
      if (m !== i) {
        [a[i], a[m]] = [a[m], a[i]];
        rec.write(2);
        rec.frame({ line: 'swap', note: `Scan finished: ${a[m]} is the smallest left. Swap it into the next place, and it never moves again.`, panels: view({ [i]: 'swap', [m]: 'swap' }), vars: { i, minIdx: m } });
      } else {
        rec.frame({ line: 'swap', note: `${a[i]} is already the smallest left, so it stays put.`, panels: view({ [i]: 'found' }), vars: { i } });
      }
      sorted = i + 1;
    }
    sorted = n;
    rec.frame({ line: 'end', note: 'Sorted. At most one swap per round, but every round scans the whole unsorted rest, so the amount of checking does not depend on how sorted the input was.', panels: view({}), vars: { n } });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
