import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const mergeSort: AlgoDef<number[]> = {
  id: 'sort-merge',
  title: 'Merge Sort',
  summary: 'Split in half, sort each half recursively, then merge the two sorted halves.',
  intuition: 'Merging two sorted lists is easy and linear: keep taking the smaller front element. So sort by splitting until single elements (trivially sorted), then merge back up. There are log n levels and each level does O(n) merge work.',
  invariant: 'After sort(lo, hi) returns, a[lo..hi] is sorted. During a merge, the output buffer holds the smallest elements of both halves in order.',
  traps: [
    'Take from the left half on ties (<=) to keep the sort stable.',
    'Do not forget to copy the leftover tail of whichever half is not exhausted.',
    'It needs O(n) extra space for the merge buffer.',
    'Compute mid as lo + (hi - lo) / 2 to avoid overflow in fixed-width languages.',
  ],
  variations: ['Bottom-up (iterative) merge sort.', 'Counting inversions during the merge.', 'Merge sort for linked lists needs no extra array.', 'External sorting of data that does not fit in memory.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 148, title: 'Sort List' }, { n: 315, title: 'Count of Smaller Numbers After Self' }],
  complexity: { time: 'O(n log n) in every case', space: 'O(n)', why: 'The recursion has log n levels; merging all segments on one level touches each element once, O(n).' },
  code: [
    { key: 'base', text: 'function sort(lo, hi) { if (lo >= hi) return;' },
    { key: 'split', text: '  const mid = lo + ((hi - lo) >> 1); sort(lo, mid); sort(mid + 1, hi);' },
    { key: 'cmp', text: '  while (i <= mid && j <= hi) {' },
    { key: 'takeL', text: '    if (a[i] <= a[j]) buf.push(a[i++]);' },
    { key: 'takeR', text: '    else buf.push(a[j++]);' },
    { key: 'rest', text: '  } buf.push(...leftovers);' },
    { key: 'copy', text: '  copy buf back into a[lo..hi];' },
    { key: 'ret', text: '}' },
  ],
  presets: [
    { label: 'Random', input: [38, 27, 43, 3, 9, 82, 10] },
    { label: 'Already sorted', input: [1, 2, 3, 4, 5, 6, 7, 8] },
    { label: 'Reversed', input: [8, 7, 6, 5, 4, 3, 2, 1] },
    { label: 'Duplicates', input: [5, 2, 5, 1, 2, 5] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    let buf: number[] = [];
    const view = (lo: number, hi: number, hot: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (k < lo || k > hi) m[k] = 'dim';
      Object.assign(m, hot);
      return [{ kind: 'bars' as const, title: `sorting a[${lo}..${hi}]`, items: [...a], marks: m }, { kind: 'array' as const, title: 'merge buffer', items: [...buf] }];
    };
    const sort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = lo + ((hi - lo) >> 1);
      rec.frame({ line: 'split', note: `Split a[${lo}..${hi}] into [${lo}..${mid}] and [${mid + 1}..${hi}] and sort each.`, panels: view(lo, hi), vars: { lo, mid, hi } });
      sort(lo, mid);
      sort(mid + 1, hi);
      buf = [];
      let i = lo;
      let j = mid + 1;
      while (i <= mid && j <= hi) {
        rec.compare();
        if (a[i] <= a[j]) {
          buf.push(a[i]);
          rec.frame({ line: 'takeL', note: `${a[i]} <= ${a[j]}: take ${a[i]} from the left half (ties go left, keeping the sort stable).`, panels: view(lo, hi, { [i]: 'compare', [j]: 'compare' }), vars: { i, j } });
          i++;
        } else {
          buf.push(a[j]);
          rec.frame({ line: 'takeR', note: `${a[j]} < ${a[i]}: take ${a[j]} from the right half.`, panels: view(lo, hi, { [i]: 'compare', [j]: 'compare' }), vars: { i, j } });
          j++;
        }
      }
      while (i <= mid) buf.push(a[i++]);
      while (j <= hi) buf.push(a[j++]);
      rec.frame({ line: 'rest', note: 'One half is exhausted; the rest of the other is already sorted, so append it.', panels: view(lo, hi), vars: { lo, hi } });
      for (let k = 0; k < buf.length; k++) a[lo + k] = buf[k];
      rec.write(buf.length);
      const hot: Record<number, Mark> = {};
      for (let k = lo; k <= hi; k++) hot[k] = 'done';
      rec.frame({ line: 'copy', note: `Copy the merged result back: a[${lo}..${hi}] is now sorted.`, panels: view(lo, hi, hot), vars: { lo, hi } });
    };
    sort(0, a.length - 1);
    buf = [];
    const all: Record<number, Mark> = {};
    for (let k = 0; k < a.length; k++) all[k] = 'done';
    rec.frame({ line: 'ret', note: 'Sorted.', panels: view(0, a.length - 1, all), vars: {} });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
