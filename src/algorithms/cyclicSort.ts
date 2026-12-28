import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

export const cyclicSort: AlgoDef<number[]> = {
  id: 'arr-cyclic-sort',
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
    { label: 'Duplicates and big values', input: [7, 8, 9, 11, 12] },
    { label: 'Complete 1..n', input: [3, 1, 2, 4] },
    { label: 'Duplicates', input: [1, 1, 2, 2] },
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
      return [{ kind: 'array' as const, items: [...a], marks: m, pointers: [{ name: 'i', index: Math.min(i, n - 1) }] }];
    };
    rec.frame({ line: 'loop', note: `Goal: value x belongs at index x - 1 (for x in 1..${n}). The answer is in 1..${n + 1}.`, panels: view(0), vars: { n } });
    for (let i = 0; i < n; i++) {
      for (;;) {
        const x = a[i];
        rec.compare();
        if (!(x >= 1 && x <= n)) { rec.frame({ line: 'swap', note: `${x} is outside 1..${n}, it cannot be the answer. Leave it and move on.`, panels: view(i, { [i]: 'dim' }), vars: { i, x } }); break; }
        if (a[x - 1] === x) { rec.frame({ line: 'swap', note: `Index ${x - 1} already holds ${x}${x - 1 === i ? ' (this is its home)' : ' (a duplicate)'}. Move on.`, panels: view(i, { [i]: 'visited' }), vars: { i, x } }); break; }
        const j = x - 1;
        [a[i], a[j]] = [a[j], a[i]];
        rec.write(2);
        rec.frame({ line: 'swap', note: `Send ${x} to its home index ${j}. The value that came back to index ${i} is examined next.`, panels: view(i, { [i]: 'swap', [j]: 'swap' }), vars: { i, x, home: j } });
      }
    }
    for (let i = 0; i < n; i++) {
      rec.compare();
      if (a[i] !== i + 1) {
        rec.frame({ line: 'scan', note: `a[${i}] = ${a[i]} but ${i + 1} should be here: ${i + 1} is the first missing positive.`, panels: view(i, { [i]: 'found' }), vars: { i, answer: i + 1 } });
        return i + 1;
      }
      rec.frame({ line: 'scan', note: `a[${i}] = ${i + 1} is correct.`, panels: view(i, { [i]: 'done' }), vars: { i } });
    }
    rec.frame({ line: 'ret', note: `Every slot 1..${n} is filled, so the answer is ${n + 1}.`, panels: view(n - 1), vars: { answer: n + 1 } });
    return n + 1;
  },
  reference(input) {
    const s = new Set(input);
    let k = 1;
    while (s.has(k)) k++;
    return k;
  },
};
