import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { n: number; ups: [number, number, number][] }

export const differenceArray: AlgoDef<In> = {
  id: 'arr-difference-array',
  title: 'Difference Array: Range Updates',
  summary: 'Apply many "add v to a[l..r]" updates in O(1) each by marking only the two boundaries, then rebuild with one prefix sum.',
  intuition: 'Store changes in steps: add v at l (the value starts to be higher from here) and subtract v at r+1 (it goes back). A running prefix sum of these step markers recovers every element. It is the exact inverse of prefix sums.',
  invariant: 'diff[i] = a[i] - a[i-1], so a[i] is the prefix sum of diff[0..i].',
  traps: [
    'Allocate diff with n + 1 slots so r + 1 = n is a valid write.',
    'Subtract at r + 1, not r: the range is inclusive.',
    'Only rebuild once, after all updates; rebuilding per update loses the benefit.',
    'Works for offline problems (all updates known before reading); online reads in between need a Fenwick or segment tree.',
  ],
  variations: ['Car pooling and corporate flight bookings.', '2D difference array for rectangle updates.', 'Sweep line over event points is the same idea.'],
  problems: [{ n: 370, title: 'Range Addition' }, { n: 1109, title: 'Corporate Flight Bookings' }, { n: 1094, title: 'Car Pooling' }],
  complexity: { time: 'O(n + q)', space: 'O(n)', why: 'Each of q updates is two writes; the final prefix sum is one pass over n values.' },
  code: [
    { key: 'init', text: 'const diff = new Array(n + 1).fill(0);' },
    { key: 'upd', text: 'for (const [l, r, v] of updates) { diff[l] += v; diff[r + 1] -= v; }' },
    { key: 'sum', text: 'let run = 0; for (let i = 0; i < n; i++) { run += diff[i]; a[i] = run; }' },
    { key: 'ret', text: 'return a;' },
  ],
  presets: [
    { label: 'Classic', input: { n: 5, ups: [[1, 3, 2], [2, 4, 3], [0, 2, -2]] } },
    { label: 'Update to the end', input: { n: 4, ups: [[1, 3, 5]] } },
    { label: 'Overlapping', input: { n: 6, ups: [[0, 5, 1], [2, 3, 4], [3, 3, -4]] } },
  ],
  random(rng) {
    const n = randInt(rng, 2, 8);
    const ups: [number, number, number][] = Array.from({ length: randInt(rng, 1, 3) }, () => { const x = randInt(rng, 0, n - 1); const y = randInt(rng, 0, n - 1); return [Math.min(x, y), Math.max(x, y), randInt(rng, -5, 5)]; });
    return { n, ups };
  },
  format: (i) => `n=${i.n} | ${i.ups.map((u) => `[${u.join(',')}]`).join(' ')}`,
  run({ n, ups }, rec) {
    const diff = new Array<number>(n + 1).fill(0);
    const a = new Array<number>(n).fill(0);
    const view = (md: Record<number, Mark> = {}, ma: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'diff (n + 1 slots)', items: [...diff], marks: md },
      { kind: 'array' as const, title: 'result a', items: [...a], marks: ma },
    ];
    rec.frame({ line: 'init', note: 'diff starts all zero. One extra slot at the end absorbs updates that run to the last index.', panels: view(), vars: { n } });
    for (const [l, r, v] of ups) {
      diff[l] += v;
      diff[r + 1] -= v;
      rec.write(2);
      rec.frame({ line: 'upd', note: `Add ${v} to a[${l}..${r}]: diff[${l}] += ${v} (rise starts) and diff[${r + 1}] -= ${v} (rise ends). Only two cells touched, however long the range.`, panels: view({ [l]: 'active', [r + 1]: 'swap' }), vars: { l, r, v } });
    }
    let run = 0;
    for (let i = 0; i < n; i++) {
      run += diff[i];
      a[i] = run;
      rec.write();
      rec.frame({ line: 'sum', note: `Running sum of diff[0..${i}] = ${run}, so a[${i}] = ${run}.`, panels: view({ [i]: 'compare' }, { [i]: 'active' }), vars: { i, run } });
    }
    rec.frame({ line: 'ret', note: 'All updates applied with one pass.', panels: view(), vars: {} });
    return a;
  },
  reference({ n, ups }) {
    const a = new Array<number>(n).fill(0);
    for (const [l, r, v] of ups) for (let i = l; i <= r; i++) a[i] += v;
    return a;
  },
};
