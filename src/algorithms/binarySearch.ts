import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[]; target: number }

export const binarySearch: AlgoDef<In> = {
  id: 'arr-binary-search',
  title: 'Binary Search',
  summary: 'In a sorted list, one look at the middle lets you throw half of the list away. Repeat until it is found or nothing is left.',
  intuition: 'Because the list is sorted, everything left of the middle is smaller and everything right of it is bigger. Compare the target with the middle and one whole half is ruled out, with no need to look at it. It only works on sorted data: on shuffled data that reasoning breaks.',
  invariant: 'If the target is in the list at all, it is inside the highlighted range.',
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
    { label: 'Target at the very end', input: { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 91 } },
    { label: 'Target smaller than everything', input: { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 1 } },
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
    let looks = 0;
    const view = (mid: number | null, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (k < lo || k > hi) m[k] = 'dim';
      if (mid !== null) m[mid] = marks[mid] ?? 'active';
      return [{ kind: 'array' as const, items: [...a], marks: m, range: hi >= lo ? ([lo, hi] as [number, number]) : undefined, pointers: [{ name: 'range start', index: lo }, ...(hi >= 0 ? [{ name: 'range end', index: hi }] : []), ...(mid !== null ? [{ name: 'middle', index: mid }] : [])] }];
    };
    rec.frame({ line: 'init', note: `We are looking for ${target} in a sorted list of ${a.length}. At the start, any position could hold it.`, panels: view(null), vars: { lo, hi, target } });
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      looks++;
      rec.frame({ line: 'mid', note: `Peek at the middle of what is left: it holds ${a[mid]}. Is that our ${target}, too small, or too big?`, panels: view(mid), vars: { lo, hi, mid, target } });
      rec.compare();
      if (a[mid] === target) {
        rec.frame({ line: 'found', note: `Found ${target} at position ${mid}. It took ${looks} peek${looks === 1 ? '' : 's'} in a list of ${a.length}; checking one by one could have taken ${a.length}.`, panels: view(mid, { [mid]: 'found' }), vars: { lo, hi, mid, target } });
        return mid;
      }
      if (a[mid] < target) {
        rec.frame({ line: 'right', note: `${a[mid]} is smaller than ${target}. Everything to its left is smaller still, so ${target} cannot be there. Discard the left half.`, panels: view(mid, { [mid]: 'compare' }), vars: { lo, hi, mid, target } });
        lo = mid + 1;
      } else {
        rec.frame({ line: 'left', note: `${a[mid]} is bigger than ${target}. Everything to its right is bigger still, so ${target} cannot be there. Discard the right half.`, panels: view(mid, { [mid]: 'compare' }), vars: { lo, hi, mid, target } });
        hi = mid - 1;
      }
    }
    rec.frame({ line: 'miss', note: `Nothing is left to search, so ${target} is not in the list. We found that out in just ${looks} peek${looks === 1 ? '' : 's'} for ${a.length} items.`, panels: view(null), vars: { lo, hi, target } });
    return -1;
  },
  reference: ({ arr, target }) => {
    const i = arr.indexOf(target);
    return i;
  },
};
export const binarySearchParse = parseNumbers;
