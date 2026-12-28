import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const bubbleSort: AlgoDef<number[]> = {
  id: 'sort-bubble',
  title: 'Bubble Sort',
  summary: 'Compare neighbours and swap them when they are in the wrong order. The biggest value drifts to the right end each pass, like a bubble rising.',
  intuition: 'Whenever the bigger neighbour is on the left it gets pulled along to the right. After one sweep, the biggest value has been carried all the way to the end, so the part still to sort is one shorter. If a whole sweep needs no swaps, everything is already in order.',
  invariant: 'After each sweep, the right end holds the biggest values, already in their final places.',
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
    { label: 'Nearly sorted: stops early', input: [1, 2, 4, 3, 5, 6, 7] },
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
    rec.frame({ line: 'outer', note: 'Each sweep compares neighbours and carries the biggest remaining value to the right end.', panels: view({}), vars: { n } });
    for (let pass = 0; pass < n - 1; pass++) {
      let swapped = false;
      rec.frame({ line: 'init', note: `Sweep ${pass + 1} begins. If it finishes without a single swap, we know the list is sorted.`, panels: view({}), vars: { pass, swapped } });
      for (let j = 0; j < n - pass - 1; j++) {
        rec.compare();
        rec.frame({ line: 'cmp', note: `Look at two neighbours: ${a[j]} and ${a[j + 1]}. Are they in the right order?`, panels: view({ [j]: 'compare', [j + 1]: 'compare' }, [{ name: 'comparing', index: j }]), vars: { pass, j, swapped } });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swapped = true;
          rec.write(2);
          rec.frame({ line: 'swap', note: `${a[j]} is bigger than ${a[j + 1]} but sits to its left, so they are out of order. Swap them, and the bigger one keeps moving right.`, panels: view({ [j]: 'swap', [j + 1]: 'swap' }, [{ name: 'j', index: j }]), vars: { pass, j, swapped } });
        }
      }
      sortedFrom = n - pass - 1;
      rec.frame({ line: 'inner-end', note: `Sweep ${pass + 1} done: ${a[sortedFrom]} drifted to the end and is now in its final place.`, panels: view({}), vars: { pass, swapped } });
      if (!swapped) {
        rec.frame({ line: 'exit', note: 'A whole sweep without a swap means every neighbour pair is in order, so the list is sorted. Stop early, which is why nearly sorted input is quick.', panels: view({}), vars: { pass, swapped } });
        sortedFrom = 0;
        break;
      }
    }
    sortedFrom = 0;
    rec.frame({ line: 'done', note: 'Sorted. Every sweep fixes only one value, so a long shuffled list needs about n sweeps of n comparisons each, which is why this is only good for tiny inputs.', panels: view({}), vars: { n } });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
