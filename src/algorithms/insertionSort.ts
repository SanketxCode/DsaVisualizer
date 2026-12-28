import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const insertionSort: AlgoDef<number[]> = {
  id: 'sort-insertion',
  title: 'Insertion Sort',
  summary: 'Take each element and slide it left into its place among the already sorted prefix.',
  intuition: 'Like sorting playing cards in your hand: the left part is sorted; pick the next card, shift larger cards right, and drop it in the gap. On nearly sorted data it does almost no work.',
  invariant: 'Before processing index i, a[0..i-1] contains the original first i elements in sorted order.',
  traps: [
    'Save the key before shifting: shifting overwrites its slot.',
    'Shift while a[j] > key (strictly) to keep the sort stable.',
    'Guard j >= 0 before reading a[j].',
    'It is O(n^2) worst case (reversed input) but O(n) on sorted input.',
  ],
  variations: ['Binary insertion sort cuts comparisons, not shifts.', 'Used inside hybrid sorts (Timsort, introsort) for small or nearly sorted ranges.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 147, title: 'Insertion Sort List' }],
  complexity: { time: 'O(n^2) worst and average, O(n) best', space: 'O(1)', why: 'Each element may shift past every earlier one (n^2/2 shifts worst case); on sorted input each needs one comparison.' },
  code: [
    { key: 'outer', text: 'for (let i = 1; i < n; i++) {' },
    { key: 'key', text: '  const key = a[i]; let j = i - 1;' },
    { key: 'shift', text: '  while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }' },
    { key: 'place', text: '  a[j + 1] = key;' },
    { key: 'end', text: '}' },
  ],
  presets: [
    { label: 'Random', input: [12, 11, 13, 5, 6, 7] },
    { label: 'Already sorted (best case)', input: [1, 2, 3, 4, 5, 6] },
    { label: 'Reversed (worst case)', input: [6, 5, 4, 3, 2, 1] },
    { label: 'Duplicates (stable)', input: [3, 1, 3, 2, 1, 3] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    let sorted = 1;
    const view = (hot: Record<number, Mark>, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < sorted; k++) m[k] = 'done';
      Object.assign(m, hot);
      return [{ kind: 'bars' as const, items: [...a], marks: m, pointers: ptr }];
    };
    rec.frame({ line: 'outer', note: 'The first element alone is a sorted prefix. Insert the rest one by one.', panels: view({}), vars: { n } });
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      rec.frame({ line: 'key', note: `Pick up key = ${key} from index ${i}.`, panels: view({ [i]: 'active' }, [{ name: 'i', index: i }]), vars: { i, key } });
      while (j >= 0) {
        rec.compare();
        if (a[j] > key) {
          a[j + 1] = a[j];
          rec.write();
          rec.frame({ line: 'shift', note: `${a[j]} > ${key}: shift it one slot right (index ${j} to ${j + 1}) to make room.`, panels: view({ [j + 1]: 'swap', [j]: 'compare' }, [{ name: 'j', index: j }]), vars: { i, j, key } });
          j--;
        } else {
          rec.frame({ line: 'shift', note: `${a[j]} <= ${key}: the gap is in the right place, stop shifting.`, panels: view({ [j]: 'compare' }, [{ name: 'j', index: j }]), vars: { i, j, key } });
          break;
        }
      }
      a[j + 1] = key;
      rec.write();
      sorted = i + 1;
      rec.frame({ line: 'place', note: `Drop key ${key} into index ${j + 1}. The prefix of length ${i + 1} is sorted.`, panels: view({ [j + 1]: 'found' }), vars: { i, key } });
    }
    rec.frame({ line: 'end', note: 'Sorted.', panels: view({}), vars: { n } });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
