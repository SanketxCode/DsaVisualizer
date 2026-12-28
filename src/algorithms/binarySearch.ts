import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[]; target: number }

export const binarySearch: AlgoDef<In> = {
  id: 'arr-binary-search',
  title: 'Binary Search',
  summary: 'Halve the search range each step by comparing the target with the middle of a sorted array.',
  intuition: 'Because the array is sorted, one comparison with the middle tells you which half can still contain the target, so you throw the other half away.',
  invariant: 'If the target exists, it is inside arr[lo..hi] (inclusive).',
  traps: [
    'Use mid = lo + (hi - lo) / 2 in languages with fixed-width ints; (lo + hi) can overflow.',
    'Loop condition lo <= hi (inclusive range). Mixing it with hi = mid causes infinite loops.',
    'Always move past mid: lo = mid + 1 or hi = mid - 1.',
    'Input must be sorted. Duplicates return any matching index, not necessarily the first.',
  ],
  variations: ['First/last occurrence (lower and upper bound).', 'Search in a rotated array.', 'Binary search on the answer (minimise a feasible value).'],
  problems: [{ n: 704, title: 'Binary Search' }, { n: 34, title: 'Find First and Last Position of Element in Sorted Array' }, { n: 33, title: 'Search in Rotated Sorted Array' }, { n: 875, title: 'Koko Eating Bananas' }],
  complexity: { time: 'O(log n)', space: 'O(1)', why: 'The range halves every iteration, so at most log2(n) + 1 iterations.' },
  code: [
    { key: 'init', text: 'let lo = 0, hi = n - 1;' },
    { key: 'loop', text: 'while (lo <= hi) {' },
    { key: 'mid', text: '  const mid = lo + Math.floor((hi - lo) / 2);' },
    { key: 'found', text: '  if (a[mid] === target) return mid;' },
    { key: 'right', text: '  if (a[mid] < target) lo = mid + 1;' },
    { key: 'left', text: '  else hi = mid - 1;' },
    { key: 'end', text: '}' },
    { key: 'miss', text: 'return -1;' },
  ],
  presets: [
    { label: 'Target present', input: { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 } },
    { label: 'Target missing', input: { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 40 } },
    { label: 'First element', input: { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 2 } },
    { label: 'Single element', input: { arr: [7], target: 7 } },
  ],
  random(rng) {
    const set = new Set<number>();
    const n = randInt(rng, 6, 12);
    while (set.size < n) set.add(randInt(rng, 1, 99));
    const arr = [...set].sort((x, y) => x - y);
    const target = rng() < 0.7 ? arr[randInt(rng, 0, n - 1)] : randInt(rng, 1, 99);
    return { arr, target };
  },
  format: (i) => `${i.arr.join(', ')} | target ${i.target}`,
  run({ arr: a, target }, rec) {
    let lo = 0;
    let hi = a.length - 1;
    const view = (mid: number | null, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (k < lo || k > hi) m[k] = 'dim';
      if (mid !== null) m[mid] = marks[mid] ?? 'active';
      return [{ kind: 'array' as const, items: [...a], marks: m, range: hi >= lo ? ([lo, hi] as [number, number]) : undefined, pointers: [{ name: 'lo', index: lo }, ...(hi >= 0 ? [{ name: 'hi', index: hi }] : []), ...(mid !== null ? [{ name: 'mid', index: mid }] : [])] }];
    };
    rec.frame({ line: 'init', note: `Searching for ${target}. The whole array is the search range.`, panels: view(null), vars: { lo, hi, target } });
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      rec.frame({ line: 'mid', note: `Look at the middle of [${lo}..${hi}]: index ${mid}, value ${a[mid]}.`, panels: view(mid), vars: { lo, hi, mid, target } });
      rec.compare();
      if (a[mid] === target) {
        rec.frame({ line: 'found', note: `${a[mid]} equals the target. Found at index ${mid}.`, panels: view(mid, { [mid]: 'found' }), vars: { lo, hi, mid, target } });
        return mid;
      }
      if (a[mid] < target) {
        rec.frame({ line: 'right', note: `${a[mid]} is smaller than ${target}, so the target can only be to the right. Drop the left half: lo = ${mid + 1}.`, panels: view(mid, { [mid]: 'compare' }), vars: { lo, hi, mid, target } });
        lo = mid + 1;
      } else {
        rec.frame({ line: 'left', note: `${a[mid]} is larger than ${target}, so the target can only be to the left. Drop the right half: hi = ${mid - 1}.`, panels: view(mid, { [mid]: 'compare' }), vars: { lo, hi, mid, target } });
        hi = mid - 1;
      }
    }
    rec.frame({ line: 'miss', note: 'The range is empty (lo passed hi), so the target is not in the array.', panels: view(null), vars: { lo, hi, target } });
    return -1;
  },
  reference: ({ arr, target }) => {
    const i = arr.indexOf(target);
    return i;
  },
};
export const binarySearchParse = parseNumbers;
