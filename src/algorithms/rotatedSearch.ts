import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: number[]; target: number }

export const rotatedSearch: AlgoDef<In> = {
  id: 'arr-binary-search-rotated',
  title: 'Search in a Rotated Sorted Array',
  summary: 'At every midpoint one half is still sorted; check whether the target lies in that sorted half to decide which side to keep.',
  intuition: 'A rotation splits a sorted array into two sorted runs. Cut anywhere and at least one side contains no rotation point, so it is plainly sorted and you can test the target against its ends. If the target is inside that sorted range keep it, otherwise the target must be in the other half.',
  invariant: 'If the target exists, it is inside a[lo..hi].',
  traps: [
    'Decide which half is sorted with a[lo] <= a[mid] (the <= matters when lo == mid).',
    'Range checks must be half-open on the mid side: a[lo] <= t < a[mid] or a[mid] < t <= a[hi].',
    'This version assumes distinct values. With duplicates a[lo] == a[mid] == a[hi] cannot decide, and the worst case degrades to O(n).',
    'An array that is not rotated (rotation 0) is just the normal sorted case.',
  ],
  variations: ['Find the minimum in a rotated array.', 'Search with duplicates (LeetCode 81).', 'Find the rotation count.'],
  problems: [{ n: 33, title: 'Search in Rotated Sorted Array' }, { n: 81, title: 'Search in Rotated Sorted Array II' }, { n: 153, title: 'Find Minimum in Rotated Sorted Array' }],
  complexity: { time: 'O(log n)', space: 'O(1)', why: 'Each step discards half of the current range, like plain binary search.' },
  code: [
    { key: 'init', text: 'let lo = 0, hi = n - 1;' },
    { key: 'loop', text: 'while (lo <= hi) { const mid = lo + ((hi - lo) >> 1);' },
    { key: 'found', text: '  if (a[mid] === t) return mid;' },
    { key: 'leftSorted', text: '  if (a[lo] <= a[mid]) { // left half sorted' },
    { key: 'goLeft', text: '    if (a[lo] <= t && t < a[mid]) hi = mid - 1; else lo = mid + 1;' },
    { key: 'rightSorted', text: '  } else { // right half sorted' },
    { key: 'goRight', text: '    if (a[mid] < t && t <= a[hi]) lo = mid + 1; else hi = mid - 1; }' },
    { key: 'miss', text: '} return -1;' },
  ],
  presets: [
    { label: 'Target in right run', input: { a: [4, 5, 6, 7, 0, 1, 2], target: 0 } },
    { label: 'Target in left run', input: { a: [4, 5, 6, 7, 0, 1, 2], target: 5 } },
    { label: 'Not present', input: { a: [4, 5, 6, 7, 0, 1, 2], target: 3 } },
    { label: 'Not rotated', input: { a: [1, 2, 3, 4, 5], target: 4 } },
    { label: 'Single element', input: { a: [1], target: 0 } },
  ],
  random(rng) {
    const set = new Set<number>();
    const n = randInt(rng, 1, 10);
    while (set.size < n) set.add(randInt(rng, 1, 40));
    const s = [...set].sort((x, y) => x - y);
    const k = randInt(rng, 0, n - 1);
    const a = [...s.slice(k), ...s.slice(0, k)];
    return { a, target: rng() < 0.7 ? a[randInt(rng, 0, n - 1)] : randInt(rng, 1, 40) };
  },
  format: (i) => `${i.a.join(', ')} | target ${i.target}`,
  run({ a, target }, rec) {
    let lo = 0;
    let hi = a.length - 1;
    const view = (mid: number | null, hot: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (k < lo || k > hi) m[k] = 'dim';
      if (mid !== null) m[mid] = 'active';
      Object.assign(m, hot);
      return [{ kind: 'array' as const, items: [...a], marks: m, range: lo <= hi ? ([lo, hi] as [number, number]) : undefined, pointers: [{ name: 'lo', index: Math.max(lo, 0) }, { name: 'hi', index: Math.max(hi, 0) }, ...(mid !== null ? [{ name: 'mid', index: mid }] : [])] }];
    };
    rec.frame({ line: 'init', note: `Looking for ${target} in a rotated sorted array.`, panels: view(null), vars: { lo, hi, target } });
    while (lo <= hi) {
      const mid = lo + ((hi - lo) >> 1);
      rec.compare();
      if (a[mid] === target) {
        rec.frame({ line: 'found', note: `a[${mid}] = ${a[mid]} is the target. Found.`, panels: view(mid, { [mid]: 'found' }), vars: { lo, hi, mid } });
        return mid;
      }
      if (a[lo] <= a[mid]) {
        const inside = a[lo] <= target && target < a[mid];
        rec.frame({ line: 'leftSorted', note: `a[lo]=${a[lo]} <= a[mid]=${a[mid]}, so [lo..mid] has no rotation point and is sorted.`, panels: view(mid, Object.fromEntries(Array.from({ length: mid - lo + 1 }, (_, k) => [lo + k, k === mid - lo ? 'active' : 'visited' as Mark]))), vars: { lo, hi, mid } });
        rec.frame({ line: 'goLeft', note: inside ? `${target} is between ${a[lo]} and ${a[mid]}, so it can only be in the sorted left half: hi = ${mid - 1}.` : `${target} is not in the range [${a[lo]}, ${a[mid]}) of the sorted left half, so look right: lo = ${mid + 1}.`, panels: view(mid), vars: { lo, hi, mid, inLeft: inside } });
        if (inside) hi = mid - 1; else lo = mid + 1;
      } else {
        const inside = a[mid] < target && target <= a[hi];
        rec.frame({ line: 'rightSorted', note: `a[lo]=${a[lo]} > a[mid]=${a[mid]}, so the rotation point is on the left and [mid..hi] is sorted.`, panels: view(mid, Object.fromEntries(Array.from({ length: hi - mid + 1 }, (_, k) => [mid + k, k === 0 ? 'active' : 'visited' as Mark]))), vars: { lo, hi, mid } });
        rec.frame({ line: 'goRight', note: inside ? `${target} is between ${a[mid]} and ${a[hi]}, so it can only be in the sorted right half: lo = ${mid + 1}.` : `${target} is not in (${a[mid]}, ${a[hi]}] of the sorted right half, so look left: hi = ${mid - 1}.`, panels: view(mid), vars: { lo, hi, mid, inRight: inside } });
        if (inside) lo = mid + 1; else hi = mid - 1;
      }
    }
    rec.frame({ line: 'miss', note: 'The range is empty: the target is not in the array.', panels: view(null), vars: { lo, hi } });
    return -1;
  },
  reference: ({ a, target }) => a.indexOf(target),
};
