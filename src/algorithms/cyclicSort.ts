import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

export const cyclicSort: AlgoDef<number[]> = {
  id: 'arr-cyclic-sort',
  layout: 'columns',
  title: 'Cyclic Sort: First Missing Positive',
  summary: 'Put every value x in 1..n at index x - 1 by swapping; the first slot that holds the wrong value reveals the missing number.',
  intuition: 'The answer is always in 1..n+1, so the array itself can act as a hash table: value x belongs at index x - 1. Keep swapping the current element to its home until it is out of range or its home already holds the same value. Then scan for the first index i where a[i] != i + 1.',
  invariant: 'Each swap places one value at its home and never moves it again, so there are at most n swaps in total.',
  traps: [
    'Compare a[a[i] - 1] != a[i] before swapping, otherwise duplicates cause an infinite loop.',
    'Ignore values <= 0 and > n: they cannot be the answer.',
    'Do not advance i after a swap (while loop): the swapped-in value is not yet processed.',
    'Mutates the input; mention that (or copy) in an interview.',
  ],
  variations: ['Find the missing number (0..n).', 'Find all duplicates.', 'Find the duplicate number.'],
  problems: [{ n: 41, title: 'First Missing Positive' }, { n: 268, title: 'Missing Number' }, { n: 442, title: 'Find All Duplicates in an Array' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'The inner while looks like nesting, but every swap sends one value home for good, so total swaps are at most n.' },
  code: [
    { key: 'loop', text: 'for (let i = 0; i < n; i++) {' },
    { key: 'swap', text: '  while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) swap(i, a[i] - 1);' },
    { key: 'next', text: '}' },
    { key: 'scan', text: 'for (let i = 0; i < n; i++) if (a[i] !== i + 1) return i + 1;' },
    { key: 'ret', text: 'return n + 1;' },
  ],
  presets: [
    { label: 'Classic', input: [3, 4, -1, 1] },
    { label: 'What if every number is too big?', input: [7, 8, 9, 11, 12] },
    { label: 'Complete 1..n', input: [3, 1, 2, 4] },
    { label: 'What if numbers repeat?', input: [1, 1, 2, 2] },
  ],
  random: (rng) => { const n = randInt(rng, 1, 9); return Array.from({ length: n }, () => randInt(rng, -2, n + 2)); },
  format: (a) => a.join(', '),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    const view = (i: number, hot: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < n; k++) if (a[k] === k + 1) m[k] = 'done';
      Object.assign(m, hot);
      return [
        { kind: 'array' as const, title: 'Numbers: green means already in its own seat', items: [...a], marks: m, pointers: [{ name: 'looking at', index: Math.min(i, n - 1) }] },
        { kind: 'array' as const, title: 'Which number belongs in each seat', items: Array.from({ length: n }, (_, k) => k + 1) },
      ];
    };
    rec.frame({ line: 'loop', note: `Every number from 1 to ${n} has its own seat: 1 in the first seat, 2 in the second, and so on. We will send each number to its seat, then the first empty-looking seat tells us which positive number is missing.`, panels: view(0), vars: { n } });
    for (let i = 0; i < n; i++) {
      for (;;) {
        const x = a[i];
        rec.compare();
        if (!(x >= 1 && x <= n)) { rec.frame({ line: 'swap', note: `${x} has no seat here (we only have seats 1 to ${n}), so leave it alone and move on.`, panels: view(i, { [i]: 'dim' }), vars: { i, x } }); break; }
        if (a[x - 1] === x) { rec.frame({ line: 'swap', note: x - 1 === i ? `${x} is already in its own seat. Move on.` : `${x}'s seat is already taken by another ${x}, so this one is a duplicate. Move on.`, panels: view(i, { [i]: 'visited' }), vars: { i, x } }); break; }
        const j = x - 1;
        [a[i], a[j]] = [a[j], a[i]];
        rec.write(2);
        rec.frame({ line: 'swap', note: `Send ${x} to its own seat. Whatever was sitting there comes back to this spot, and we check it next.`, panels: view(i, { [i]: 'swap', [j]: 'swap' }), vars: { i, x, home: j } });
      }
    }
    for (let i = 0; i < n; i++) {
      rec.compare();
      if (a[i] !== i + 1) {
        rec.frame({ line: 'scan', note: `Seat ${i + 1} holds ${a[i]} instead of ${i + 1}, so ${i + 1} must be missing from the list. It is the first missing positive.`, panels: view(i, { [i]: 'found' }), vars: { i, answer: i + 1 } });
        return i + 1;
      }
      rec.frame({ line: 'scan', note: `Seat ${i + 1} holds ${i + 1}. Correct, keep scanning.`, panels: view(i, { [i]: 'done' }), vars: { i } });
    }
    rec.frame({ line: 'ret', note: `Every seat from 1 to ${n} is filled correctly, so the first missing positive is ${n + 1}. No extra memory was used: numbers only moved within the list.`, panels: view(n - 1), vars: { answer: n + 1 } });
    return n + 1;
  },
  reference(input) {
    const s = new Set(input);
    let k = 1;
    while (s.has(k)) k++;
    return k;
  },
};
