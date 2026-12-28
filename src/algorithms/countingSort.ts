import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const countingSort: AlgoDef<number[]> = {
  id: 'sort-counting',
  layout: 'columns',
  title: 'Counting Sort',
  summary: 'Count how many times each small integer occurs, turn counts into end positions, then place each element directly.',
  intuition: 'If values are small integers in 0..k you never need to compare. Count occurrences, take prefix sums so count[v] becomes the number of elements <= v (the slot just after the last v), then place elements while walking the input from the right so equal values keep their order.',
  invariant: 'After the prefix step, count[v] is the output index just past the last slot for value v; each placement decrements it.',
  traps: [
    'Only works when the value range k is small relative to n; time and space are O(n + k).',
    'Walk the input from right to left when placing, otherwise the sort is not stable (which radix sort depends on).',
    'Negative numbers need an offset by the minimum.',
    'Decrement before writing: output[--count[v]] = v.',
  ],
  variations: ['Used as the stable digit sort inside radix sort.', 'Bucket sort for uniformly distributed floats.', 'Counting without the output array when sorting plain integers.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 75, title: 'Sort Colors' }, { n: 1122, title: 'Relative Sort Array' }],
  complexity: { time: 'O(n + k)', space: 'O(n + k)', why: 'One pass to count, one over the k counts for prefix sums, one pass to place.' },
  code: [
    { key: 'count', text: 'for (const x of a) count[x]++;' },
    { key: 'prefix', text: 'for (let v = 1; v <= k; v++) count[v] += count[v - 1];' },
    { key: 'place', text: 'for (let i = n - 1; i >= 0; i--) out[--count[a[i]]] = a[i];' },
    { key: 'ret', text: 'return out;' },
  ],
  presets: [
    { label: 'Random', input: [4, 2, 2, 8, 3, 3, 1] },
    { label: 'Already sorted', input: [1, 2, 3, 4, 5] },
    { label: 'All equal', input: [3, 3, 3, 3] },
    { label: 'What if some values never appear?', input: [9, 0, 9, 5, 0] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 0, 9)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 12),
  run(a, rec) {
    const n = a.length;
    const k = Math.max(...a);
    const count = new Array<number>(k + 1).fill(0);
    const out = new Array<number | null>(n).fill(null);
    const view = (ma: Record<number, Mark> = {}, mc: Record<number, Mark> = {}, mo: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'Numbers to sort', items: [...a], marks: ma },
      { kind: 'array' as const, title: `Tally board: one box per value 0 to ${k}`, items: [...count], marks: mc },
      { kind: 'array' as const, title: 'Sorted result, filled in seat by seat', items: [...out], marks: mo },
    ];
    rec.frame({ line: 'count', note: `Instead of comparing numbers, we make one box for every possible value (0 to ${k}) and tally how many times each appears. This only works when the range of values is small.`, panels: view(), vars: { k } });
    for (let i = 0; i < n; i++) {
      count[a[i]]++;
      rec.write();
      rec.frame({ line: 'count', note: `Found a ${a[i]}: put a tally in its box, which now shows ${count[a[i]]}.`, panels: view({ [i]: 'active' }, { [a[i]]: 'active' }), vars: { i } });
    }
    for (let v = 1; v <= k; v++) {
      count[v] += count[v - 1];
      rec.write();
      rec.frame({ line: 'prefix', note: `Add up the boxes so far. Now the box for ${v} says ${count[v]}: that many numbers are ${v} or smaller, which tells us exactly where the ${v}s end in the final list.`, panels: view({}, { [v]: 'active', [v - 1]: 'compare' }), vars: { v } });
    }
    for (let i = n - 1; i >= 0; i--) {
      const v = a[i];
      out[--count[v]] = v;
      rec.write();
      rec.frame({ line: 'place', note: `Take the ${v} and drop it into its seat in the sorted list, then move that box's marker down one. We go from the right so equal numbers keep their original order.`, panels: view({ [i]: 'active' }, { [v]: 'active' }, { [count[v]]: 'found' }), vars: { i, v, slot: count[v] } });
    }
    rec.frame({ line: 'ret', note: `Sorted without ever comparing two numbers: one pass to tally, one to add up, one to place. About ${3 * n + k} steps for ${n} numbers.`, panels: view(), vars: {} });
    return out as number[];
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
