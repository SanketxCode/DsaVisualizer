import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { ratings: number[] }

export const greedyCandy: AlgoDef<In> = {
  id: 'greedy-candy',
  title: 'Candy (two passes)',
  summary: 'Give everyone one candy, then fix left-neighbour constraints in a left-to-right pass and right-neighbour constraints in a right-to-left pass.',
  intuition: 'Each child compares with two neighbours, which is hard to satisfy in one sweep. Split it: a left pass guarantees "higher than the left neighbour means more candy", a right pass guarantees the same for the right neighbour, and taking the max of the two keeps both true with the fewest candies.',
  invariant: 'After the left pass, candy[i] is the minimum satisfying all left-side constraints. After the right pass, candy[i] = max(left value, right value), which satisfies both sides and is minimal.',
  traps: [
    'Equal ratings impose no constraint: a child with the same rating as a neighbour can still get just 1.',
    'In the right pass use max(candy[i], candy[i+1] + 1), not an assignment, or you erase the left-pass result.',
    'A single left-to-right pass is not enough: a descending run like 3, 2, 1 needs the right pass.',
    'Sum with a number type that will not overflow when n is large (ratings are small, but the total can reach about n^2 / 2 in a long ramp).',
  ],
  variations: ['One-pass O(1) space version counting up/down slopes and the peak.', 'Product of array except self (same left-then-right two-pass pattern).', 'Trapping rain water (left max and right max passes).'],
  problems: [{ n: 135, title: 'Candy' }, { n: 238, title: 'Product of Array Except Self' }, { n: 42, title: 'Trapping Rain Water' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'Two linear passes over a candy array of length n.' },
  code: [
    { key: 'init', text: 'candy = Array(n).fill(1);' },
    { key: 'left', text: 'for (i = 1; i < n; i++) if (r[i] > r[i-1]) candy[i] = candy[i-1] + 1;' },
    { key: 'right', text: 'for (i = n-2; i >= 0; i--) if (r[i] > r[i+1]) candy[i] = Math.max(candy[i], candy[i+1] + 1);' },
    { key: 'done', text: 'return sum(candy);' },
  ],
  presets: [
    { label: 'Classic: why one pass is not enough (1 0 2)', input: { ratings: [1, 0, 2] } },
    { label: 'What if neighbours are equal?', input: { ratings: [1, 2, 2] } },
    { label: 'What if a valley sits in the middle?', input: { ratings: [5, 3, 1, 3, 5] } },
    { label: 'What if ratings only fall? (the right pass does the work)', input: { ratings: [4, 3, 2, 1] } },
  ],
  random: (rng) => ({ ratings: Array.from({ length: randInt(rng, 1, 10) }, () => randInt(rng, 1, 5)) }),
  format: (i) => i.ratings.join(', '),
  parse: (t) => { const a = parseNumbers(t, 1, 14, 0, 99); return a ? { ratings: a } : null; },
  run({ ratings: r }, rec) {
    const n = r.length;
    const c: number[] = Array(n).fill(1);
    const view = (marks: Record<number, Mark> = {}, p?: number) => [
      { kind: 'bars' as const, title: 'Rating of each child (taller = higher)', items: [...r], marks, pointers: p === undefined ? [] : [{ name: 'child', index: p }] },
      { kind: 'array' as const, title: 'Candies given so far', items: [...c], marks },
    ];
    rec.frame({ line: 'init', note: 'Everyone needs at least one candy, so start everybody at 1. Then we fix each neighbour rule one direction at a time.', panels: view(), vars: { n } });
    for (let i = 1; i < n; i++) {
      rec.compare();
      if (r[i] > r[i - 1]) {
        c[i] = c[i - 1] + 1; rec.write();
        rec.frame({ line: 'left', note: `Looking left: this child has a higher rating than the one on the left, so they must get more candy than that neighbour: ${c[i]}.`, panels: view({ [i]: 'found', [i - 1]: 'compare' }, i), vars: { i, candy: c[i] } });
      } else {
        rec.frame({ line: 'left', note: `Looking left: this child is not rated higher than the left neighbour, so the left side asks for nothing extra.`, panels: view({ [i]: 'dim', [i - 1]: 'compare' }, i), vars: { i, candy: c[i] } });
      }
    }
    for (let i = n - 2; i >= 0; i--) {
      rec.compare();
      if (r[i] > r[i + 1]) {
        const v = Math.max(c[i], c[i + 1] + 1);
        const was = c[i]; c[i] = v; rec.write();
        rec.frame({ line: 'right', note: `Looking right: this child is rated higher than the right neighbour, so they need at least ${c[i + 1] + 1}. We keep the larger of that and what the left pass gave (${was}), so both neighbours are happy: ${v}.`, panels: view({ [i]: 'found', [i + 1]: 'compare' }, i), vars: { i, candy: v } });
      } else {
        rec.frame({ line: 'right', note: `Looking right: not rated higher than the right neighbour, so nothing extra is needed.`, panels: view({ [i]: 'dim', [i + 1]: 'compare' }, i), vars: { i, candy: c[i] } });
      }
    }
    const total = c.reduce((a, b) => a + b, 0);
    rec.frame({ line: 'done', note: `Both directions are satisfied with the fewest candies possible: ${total} in total. That is ${total - n} more than the minimum of one each, and every extra candy was forced by a higher-rated neighbour.`, panels: view(Object.fromEntries(c.map((_, k) => [k, 'done'])) as Record<number, Mark>), vars: { total } });
    return total;
  },
  reference({ ratings: r }) {
    const c = r.map(() => 1);
    for (let changed = true; changed; ) {
      changed = false;
      for (let i = 0; i < r.length; i++) {
        if (i > 0 && r[i] > r[i - 1] && c[i] <= c[i - 1]) { c[i] = c[i - 1] + 1; changed = true; }
        if (i < r.length - 1 && r[i] > r[i + 1] && c[i] <= c[i + 1]) { c[i] = c[i + 1] + 1; changed = true; }
      }
    }
    return c.reduce((a, b) => a + b, 0);
  },
};
