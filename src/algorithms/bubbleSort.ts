import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const bubbleSort: AlgoDef<number[]> = {
  id: 'sort-bubble',
  title: 'Bubble Sort',
  summary: 'Repeatedly compare neighbours and swap them if they are out of order; the largest value "bubbles" to the end each pass.',
  intuition: 'After one full pass the largest unsorted value has been carried all the way to the right, so the unsorted part shrinks by one each pass.',
  invariant: 'After pass k, the last k elements are the k largest values, in their final positions.',
  traps: [
    'Without the "swapped" early exit it is always O(n²), even for sorted input.',
    'The inner loop must stop at n - pass - 1, or you compare against already sorted values.',
    'It is stable only if you swap on strictly greater (">"), not on ">=".',
  ],
  variations: ['Early exit when a pass makes no swap (best case O(n)).', 'Cocktail shaker sort alternates directions.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 75, title: 'Sort Colors' }],
  complexity: { time: 'O(n²) average and worst, O(n) best with early exit', space: 'O(1)', why: 'Two nested loops over n elements; the early exit stops after a pass with no swaps.' },
  code: [
    { key: 'outer', text: 'for (let pass = 0; pass < n - 1; pass++) {' },
    { key: 'init', text: '  let swapped = false;' },
    { key: 'inner', text: '  for (let j = 0; j < n - pass - 1; j++) {' },
    { key: 'cmp', text: '    if (a[j] > a[j + 1]) {' },
    { key: 'swap', text: '      [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true;' },
    { key: 'close', text: '    }' },
    { key: 'inner-end', text: '  }' },
    { key: 'exit', text: '  if (!swapped) break;' },
    { key: 'done', text: '}' },
  ],
  presets: [
    { label: 'Random', input: [38, 27, 43, 3, 9, 82, 10] },
    { label: 'Already sorted', input: [1, 2, 3, 4, 5, 6, 7] },
    { label: 'Reversed', input: [7, 6, 5, 4, 3, 2, 1] },
    { label: 'Duplicates', input: [4, 2, 4, 1, 2, 4, 1] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 5, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    const n = a.length;
    let sortedFrom = n;
    const view = (marks: Record<number, Mark>, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = { ...marks };
      for (let k = sortedFrom; k < n; k++) m[k] = m[k] ?? 'done';
      return [{ kind: 'bars' as const, items: [...a], marks: m, pointers: ptr }];
    };
    rec.frame({ line: 'outer', note: 'Start. Each pass will carry the largest unsorted value to the right end.', panels: view({}), vars: { n } });
    for (let pass = 0; pass < n - 1; pass++) {
      let swapped = false;
      rec.frame({ line: 'init', note: `Pass ${pass + 1}: no swap seen yet.`, panels: view({}), vars: { pass, swapped } });
      for (let j = 0; j < n - pass - 1; j++) {
        rec.compare();
        rec.frame({ line: 'cmp', note: `Compare ${a[j]} and ${a[j + 1]}.`, panels: view({ [j]: 'compare', [j + 1]: 'compare' }, [{ name: 'j', index: j }]), vars: { pass, j, swapped } });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swapped = true;
          rec.write(2);
          rec.frame({ line: 'swap', note: `${a[j + 1]} is bigger than ${a[j]}, so swap them.`, panels: view({ [j]: 'swap', [j + 1]: 'swap' }, [{ name: 'j', index: j }]), vars: { pass, j, swapped } });
        }
      }
      sortedFrom = n - pass - 1;
      rec.frame({ line: 'inner-end', note: `Pass ${pass + 1} done: ${a[sortedFrom]} is in its final place.`, panels: view({}), vars: { pass, swapped } });
      if (!swapped) {
        rec.frame({ line: 'exit', note: 'No swaps in this pass, so the array is already sorted. Stop early.', panels: view({}), vars: { pass, swapped } });
        sortedFrom = 0;
        break;
      }
    }
    sortedFrom = 0;
    rec.frame({ line: 'done', note: 'Sorted.', panels: view({}), vars: { n } });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
