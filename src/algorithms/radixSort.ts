import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

export const radixSort: AlgoDef<number[]> = {
  id: 'sort-radix',
  layout: 'columns',
  title: 'Radix Sort (LSD)',
  summary: 'Sort by the last digit, then the next, and so on, using a stable sort at each digit.',
  intuition: 'Sorting by the least significant digit first and then stably by each higher digit leaves the array sorted: the last pass dominates the order, and stability preserves the earlier passes as tie-breakers. Each pass is a counting sort over only 10 buckets.',
  invariant: 'After the pass on digit d, the array is sorted by its lowest d + 1 digits.',
  traps: [
    'Each digit pass MUST be stable, otherwise earlier passes are lost.',
    'The number of passes is the digit count of the largest value.',
    'Start from the least significant digit (LSD). MSD radix is a different recursive algorithm.',
    'Negative numbers need to be separated or offset.',
  ],
  variations: ['MSD radix sort for strings.', 'Larger base (256) means fewer passes.', 'Sorting 32-bit integers in 4 passes of 8 bits.'],
  problems: [{ n: 164, title: 'Maximum Gap' }, { n: 912, title: 'Sort an Array' }],
  complexity: { time: 'O(d (n + b))', space: 'O(n + b)', why: 'd passes (digits of the maximum), each a counting sort over n items and b = 10 buckets.' },
  code: [
    { key: 'loop', text: 'for (let exp = 1; max / exp >= 1; exp *= 10) {' },
    { key: 'digit', text: '  digit(x) = Math.floor(x / exp) % 10; count digits, prefix sums' },
    { key: 'place', text: '  for (i = n - 1; i >= 0; i--) out[--count[digit(a[i])]] = a[i];' },
    { key: 'copy', text: '  a = out; }' },
    { key: 'ret', text: 'return a;' },
  ],
  presets: [
    { label: 'Classic', input: [170, 45, 75, 90, 802, 24, 2, 66] },
    { label: 'What if all numbers have the same length?', input: [321, 123, 213, 132, 312] },
    { label: 'Already sorted', input: [5, 12, 40, 100] },
    { label: 'What if numbers repeat?', input: [33, 3, 33, 13, 3] },
  ],
  random: (rng) => Array.from({ length: randInt(rng, 3, 9) }, () => randInt(rng, 0, rng() < 0.5 ? 99 : 999)),
  format: (a) => a.join(', '),
  parse: (t) => parseNumbers(t, 2, 10, 0, 999),
  run(input, rec) {
    let a = [...input];
    const n = a.length;
    const max = Math.max(...a);
    for (let exp = 1; Math.floor(max / exp) >= 1 || exp === 1; exp *= 10) {
      const dig = (x: number) => Math.floor(x / exp) % 10;
      const count = new Array<number>(10).fill(0);
      for (const x of a) count[dig(x)]++;
      for (let d = 1; d < 10; d++) count[d] += count[d - 1];
      rec.write(10);
      const out = new Array<number | null>(n).fill(null);
      const view = (ma: Record<number, Mark> = {}, mo: Record<number, Mark> = {}) => [
        { kind: 'array' as const, title: 'Numbers in their current order', items: [...a], marks: ma },
        { kind: 'array' as const, title: `Only the ${exp === 1 ? 'ones' : exp + 's'} digit of each number`, items: a.map(dig), marks: ma },
        { kind: 'array' as const, title: 'Result of this pass', items: [...out], marks: mo },
      ];
      rec.frame({ line: 'digit', note: `Sort by one digit only: the ${exp === 1 ? 'ones' : exp + 's'} digit. Later passes handle bigger digits, and because each pass keeps ties in their earlier order, the earlier work is never undone.`, panels: view(), vars: { exp } });
      for (let i = n - 1; i >= 0; i--) {
        const d = dig(a[i]);
        out[--count[d]] = a[i];
        rec.write();
        rec.frame({ line: 'place', note: `${a[i]} has digit ${d}, so it goes in the next free seat among the ${d}s. Going from the right keeps numbers with the same digit in their old order, which is the secret of this method.`, panels: view({ [i]: 'active' }, { [count[d]]: 'found' }), vars: { exp, i, digit: d } });
      }
      a = out as number[];
      rec.frame({ line: 'copy', note: `Now the numbers are in order by their last ${String(exp).length} digit${String(exp).length === 1 ? '' : 's'}. Each pass adds one more digit of correctness.`, panels: [{ kind: 'array' as const, title: 'Numbers after this pass', items: [...a] }], vars: { exp } });
      if (Math.floor(max / exp) < 10) break;
    }
    rec.frame({ line: 'ret', note: `All ${String(max).length} digit pass${String(max).length === 1 ? '' : 'es'} done, so the ${n} numbers are fully sorted without ever comparing two numbers directly.`, panels: [{ kind: 'array' as const, title: 'Sorted numbers', items: [...a] }], vars: {} });
    return a;
  },
  reference: (input) => [...input].sort((x, y) => x - y),
};
