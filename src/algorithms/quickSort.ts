import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const quickSort: AlgoDef<number[]> = {
  id: 'sort-quick',
  title: 'Quick Sort (Lomuto partition)',
  summary: 'Pick a pivot, partition so smaller values are left of it and larger right, then sort each side.',
  intuition: 'After partitioning, the pivot is in its final sorted position, and nothing needs to cross it again. That leaves two independent smaller problems. If the pivot splits evenly you get log n levels; if it always lands at an end you get n levels.',
  invariant: 'During partition, a[lo..i] are values <= pivot, a[i+1..j-1] are values > pivot, and a[hi] is the pivot.',
  traps: [
    'Worst case O(n^2) when the pivot is always the min or max (e.g. already sorted input with a last-element pivot). Randomise or use median-of-three.',
    'Many duplicates also degrade Lomuto; use 3-way partition (Dutch flag).',
    'Recursion depth can reach n; recurse on the smaller side first to bound the stack at O(log n).',
    'Not stable.',
  ],
  variations: ['Hoare partition (fewer swaps).', 'Randomised pivot.', 'Quickselect uses one side only (kth element in O(n) average).', 'Introsort falls back to heap sort on deep recursion.'],
  problems: [{ n: 912, title: 'Sort an Array' }, { n: 215, title: 'Kth Largest Element in an Array' }, { n: 75, title: 'Sort Colors' }],
  complexity: { time: 'O(n log n) average, O(n^2) worst', space: 'O(log n) average stack, O(n) worst', why: 'Balanced splits give log n levels of O(n) partitioning; a split that peels off one element each time gives n levels.' },
  code: [
    { key: 'base', text: 'function qs(lo, hi) { if (lo >= hi) return;' },
    { key: 'pivot', text: '  const p = a[hi]; let i = lo - 1;' },
    { key: 'cmp', text: '  for (let j = lo; j < hi; j++) if (a[j] <= p) {' },
    { key: 'swap', text: '    i++; [a[i], a[j]] = [a[j], a[i]]; }' },
    { key: 'place', text: '  [a[i + 1], a[hi]] = [a[hi], a[i + 1]];' },
    { key: 'rec', text: '  qs(lo, i); qs(i + 2, hi);' },
    { key: 'ret', text: '}' },
  ],
  presets: [
    { label: 'Random', input: [10, 80, 30, 90, 40, 50, 70] },
    { label: 'Already sorted (worst case)', input: [1, 2, 3, 4, 5, 6, 7] },
    { label: 'Duplicates', input: [3, 3, 1, 3, 2, 3, 1] },
    { label: 'Reversed', input: [7, 6, 5, 4, 3, 2, 1] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 10) }, () => randInt(rng, 1, 99)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 12, 0, 999),
  run(input, rec) {
    const a = [...input];
    const fixed = new Set<number>();
    const view = (lo: number, hi: number, hot: Record<number, Mark> = {}, ptr: { name: string; index: number }[] = []) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (k < lo || k > hi) m[k] = 'dim';
      for (const k of fixed) m[k] = 'done';
      Object.assign(m, hot);
      return [{ kind: 'bars' as const, items: [...a], marks: m, pointers: ptr }];
    };
    const qs = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) { fixed.add(lo); rec.frame({ line: 'base', note: `a[${lo}] alone is already in place.`, panels: view(lo, hi), vars: { lo, hi } }); return; }
      const p = a[hi];
      let i = lo - 1;
      rec.frame({ line: 'pivot', note: `Partition a[${lo}..${hi}] around pivot ${p} (the last element).`, panels: view(lo, hi, { [hi]: 'active' }), vars: { lo, hi, pivot: p } });
      for (let j = lo; j < hi; j++) {
        rec.compare();
        if (a[j] <= p) {
          i++;
          [a[i], a[j]] = [a[j], a[i]];
          rec.write(2);
          rec.frame({ line: 'swap', note: `${a[i]} <= pivot ${p}: move it into the small zone (index ${i}).`, panels: view(lo, hi, { [hi]: 'active', [i]: 'swap', [j]: 'swap' }, [{ name: 'i', index: Math.max(i, 0) }, { name: 'j', index: j }]), vars: { i, j, pivot: p } });
        } else {
          rec.frame({ line: 'cmp', note: `${a[j]} > pivot ${p}: leave it in the large zone.`, panels: view(lo, hi, { [hi]: 'active', [j]: 'compare' }, [{ name: 'j', index: j }]), vars: { i, j, pivot: p } });
        }
      }
      [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
      rec.write(2);
      fixed.add(i + 1);
      rec.frame({ line: 'place', note: `Put the pivot ${p} at index ${i + 1}, between the smaller and larger values. It is now in its final position.`, panels: view(lo, hi, { [i + 1]: 'found' }), vars: { pivotIndex: i + 1 } });
      qs(lo, i);
      qs(i + 2, hi);
    };
    qs(0, a.length - 1);
    rec.frame({ line: 'ret', note: 'Sorted.', panels: view(0, a.length - 1), vars: {} });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
