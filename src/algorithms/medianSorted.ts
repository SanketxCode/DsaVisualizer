import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: number[]; b: number[] }

export const medianSorted: AlgoDef<In> = {
  id: 'arr-median-two-sorted',
  title: 'Median of Two Sorted Arrays',
  summary: 'Binary search for a cut in the shorter array so that the left parts of both arrays form the lower half of the merged order.',
  intuition: 'The median splits the combined elements into a lower half and an upper half. Choose i elements from A and j = half - i from B for the lower half. The cut is correct exactly when every left element is <= every right element, which only needs two cross checks (A left vs B right, B left vs A right) because each array is already sorted. i is binary searched.',
  invariant: 'The valid cut count i for the shorter array lies in [lo, hi]. A cut that fails because A left > B right means take fewer from A; the other failure means take more.',
  traps: [
    'Binary search on the SHORTER array so that j = half - i is always within range.',
    'Use -Infinity and +Infinity for missing neighbours at the array edges instead of special cases.',
    'half = floor((m + n + 1) / 2) so the left side gets the extra element when the total is odd.',
    'Even total: average of max(left) and min(right). Odd total: max(left).',
  ],
  variations: ['K-th smallest of two sorted arrays.', 'Merge-based O(m + n) approach as the baseline answer.'],
  problems: [{ n: 4, title: 'Median of Two Sorted Arrays' }],
  complexity: { time: 'O(log(min(m, n)))', space: 'O(1)', why: 'The search range is the length of the shorter array and halves each step.' },
  code: [
    { key: 'init', text: 'if (A.length > B.length) swap(A, B); let lo = 0, hi = A.length;' },
    { key: 'loop', text: 'while (lo <= hi) { const i = (lo + hi) >> 1, j = half - i;' },
    { key: 'edges', text: '  const aL = A[i-1] ?? -Inf, aR = A[i] ?? Inf, bL = B[j-1] ?? -Inf, bR = B[j] ?? Inf;' },
    { key: 'ok', text: '  if (aL <= bR && bL <= aR) return median(aL, aR, bL, bR);' },
    { key: 'less', text: '  if (aL > bR) hi = i - 1;' },
    { key: 'more', text: '  else lo = i + 1;' },
    { key: 'end', text: '}' },
  ],
  presets: [
    { label: 'Odd total', input: { a: [1, 3], b: [2] } },
    { label: 'Even total', input: { a: [1, 2], b: [3, 4] } },
    { label: 'One empty', input: { a: [], b: [2, 3] } },
    { label: 'Disjoint ranges', input: { a: [1, 2, 3], b: [10, 11, 12, 13] } },
    { label: 'Interleaved', input: { a: [1, 4, 7, 9], b: [2, 3, 8] } },
  ],
  random(rng) {
    const g = (n: number) => Array.from({ length: n }, () => randInt(rng, 1, 20)).sort((x, y) => x - y);
    const m = randInt(rng, 0, 6);
    return { a: g(m), b: g(randInt(rng, m === 0 ? 1 : 0, 6)) };
  },
  format: (i) => `[${i.a.join(', ')}] | [${i.b.join(', ')}]`,
  run(input, rec) {
    let A = input.a;
    let B = input.b;
    let swapped = false;
    if (A.length > B.length) { [A, B] = [B, A]; swapped = true; }
    const m = A.length;
    const n = B.length;
    const half = Math.floor((m + n + 1) / 2);
    let lo = 0;
    let hi = m;
    const view = (i: number, j: number) => {
      const ma: Record<number, Mark> = {};
      const mb: Record<number, Mark> = {};
      for (let k = 0; k < i; k++) ma[k] = 'visited';
      for (let k = 0; k < j; k++) mb[k] = 'visited';
      return [
        { kind: 'array' as const, title: swapped ? 'shorter array (second input)' : 'shorter array A', items: [...A], marks: ma },
        { kind: 'array' as const, title: swapped ? 'longer array (first input)' : 'longer array B', items: [...B], marks: mb },
      ];
    };
    rec.frame({ line: 'init', note: `Total ${m + n} elements, so the lower half has ${half}. Binary search how many of those come from the shorter array (0..${m}).`, panels: view(0, 0), vars: { m, n, half } });
    while (lo <= hi) {
      const i = (lo + hi) >> 1;
      const j = half - i;
      const aL = i > 0 ? A[i - 1] : -Infinity;
      const aR = i < m ? A[i] : Infinity;
      const bL = j > 0 ? B[j - 1] : -Infinity;
      const bR = j < n ? B[j] : Infinity;
      const f = (x: number) => (Number.isFinite(x) ? String(x) : x > 0 ? '+inf' : '-inf');
      rec.compare(2);
      const vars = { lo, hi, i, j, aLeft: f(aL), aRight: f(aR), bLeft: f(bL), bRight: f(bR) };
      rec.frame({ line: 'edges', note: `Take ${i} from the shorter array and ${j} from the longer for the lower half (shaded). Neighbours at the cut: A ${f(aL)} | ${f(aR)}, B ${f(bL)} | ${f(bR)}.`, panels: view(i, j), vars });
      if (aL <= bR && bL <= aR) {
        const med = (m + n) % 2 ? Math.max(aL, bL) : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
        rec.frame({ line: 'ok', note: `${f(aL)} <= ${f(bR)} and ${f(bL)} <= ${f(aR)}: every left element is <= every right element. Median = ${med}.`, panels: view(i, j), vars: { ...vars, median: med } });
        return med;
      }
      if (aL > bR) {
        rec.frame({ line: 'less', note: `A left ${f(aL)} > B right ${f(bR)}: we took too many from A. hi = ${i - 1}.`, panels: view(i, j), vars });
        hi = i - 1;
      } else {
        rec.frame({ line: 'more', note: `B left ${f(bL)} > A right ${f(aR)}: we took too few from A. lo = ${i + 1}.`, panels: view(i, j), vars });
        lo = i + 1;
      }
    }
    return NaN;
  },
  reference({ a, b }) {
    const s = [...a, ...b].sort((x, y) => x - y);
    const n = s.length;
    return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  },
};
