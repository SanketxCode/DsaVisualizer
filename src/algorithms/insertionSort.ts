import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const insertionSort: AlgoDef<number[]> = {
  id: 'sort-insertion',
  title: 'Insertion Sort',
  summary: 'Like sorting playing cards in your hand: take the next card and slide it left to where it belongs.',
  intuition: 'The cards on the left are always in order. Pick up the next card, push every bigger card one step right, and drop the card into the gap. If the card is already in the right spot it does not move at all, so nearly sorted data is nearly free.',
  invariant: 'The cards to the left of the one in hand are the original ones, in sorted order.',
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
    { label: 'Nearly sorted: little work', input: [1, 2, 4, 3, 5, 6] },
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
    rec.frame({ line: 'outer', note: 'One card on its own is already sorted. Take the others one at a time and place each in order.', panels: view({}), vars: { n } });
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      rec.frame({ line: 'key', note: `Pick up ${key}. Everything to its left is sorted, so we only need to find ${key}'s spot among them.`, panels: view({ [i]: 'active' }, [{ name: 'card in hand', index: i }]), vars: { i, key } });
      while (j >= 0) {
        rec.compare();
        if (a[j] > key) {
          a[j + 1] = a[j];
          rec.write();
          rec.frame({ line: 'shift', note: `${a[j]} is bigger than ${key}, so ${key} belongs further left. Push ${a[j]} one step right to open a gap.`, panels: view({ [j + 1]: 'swap', [j]: 'compare' }, [{ name: 'comparing', index: j }]), vars: { i, j, key } });
          j--;
        } else {
          rec.frame({ line: 'shift', note: `${a[j]} is not bigger than ${key}, so the gap is in the right spot. Stop pushing.`, panels: view({ [j]: 'compare' }, [{ name: 'j', index: j }]), vars: { i, j, key } });
          break;
        }
      }
      a[j + 1] = key;
      rec.write();
      sorted = i + 1;
      rec.frame({ line: 'place', note: `Put ${key} into the gap. The first ${i + 1} cards are sorted again.`, panels: view({ [j + 1]: 'found' }), vars: { i, key } });
    }
    rec.frame({ line: 'end', note: 'Sorted. Already-sorted cards cost almost nothing, but a reversed list makes every card travel all the way left, which is the slow case.', panels: view({}), vars: { n } });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
