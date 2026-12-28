import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { n: number }

export const bitsCounting: AlgoDef<In> = {
  id: 'bits-counting',
  title: 'Counting Bits',
  summary: 'Compute the number of 1 bits for every integer 0..n in linear time by reusing the answer for i >> 1.',
  intuition: 'Shifting i right drops its lowest bit, giving a smaller number whose popcount is already known. Add 1 back if the dropped bit was set.',
  invariant: 'ones[k] is the popcount of k for all k <= i, and ones[i] = ones[i >> 1] + (i & 1).',
  traps: [
    'Calling popcount per number is O(n log n); the DP is O(n).',
    'i >> 1 < i for i > 0, so the dependency is always already filled.',
    'Use i & 1 for the low bit, not i % 2 on negatives (not an issue here, but a habit).',
    'Equivalent recurrence: ones[i] = ones[i & (i - 1)] + 1, which clears the lowest set bit.',
  ],
  variations: ['Brian Kernighan: x &= x - 1 repeats popcount times.', 'Hamming distance via XOR then popcount.', 'Power of two check: x & (x - 1) === 0.'],
  problems: [{ n: 338, title: 'Counting Bits' }, { n: 191, title: 'Number of 1 Bits' }, { n: 461, title: 'Hamming Distance' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'Each number is one constant-time lookup plus an add.' },
  code: [
    { key: 'init', text: 'ones = Array(n + 1).fill(0);' },
    { key: 'loop', text: 'for i in 1..n:' },
    { key: 'dp', text: '  ones[i] = ones[i >> 1] + (i & 1);' },
    { key: 'done', text: 'return ones;' },
  ],
  presets: [{ label: 'Count up to 5', input: { n: 5 } }, { label: 'What if we reach a power of two? Up to 8 (one single 1-bit)', input: { n: 8 } }, { label: 'What if all bits fill up? Up to 15', input: { n: 15 } }, { label: 'Just zero', input: { n: 0 } }],
  random: (rng) => ({ n: randInt(rng, 0, 20) }),
  format: (i) => `n=${i.n}`,
  parse: (t) => { const n = Number(t.replace(/\D/g, '')); return t.trim() && n <= 31 ? { n } : null; },
  run({ n }, rec) {
    const ones: (number | null)[] = Array(n + 1).fill(null);
    ones[0] = 0;
    const view = (marks: Record<number, 'active' | 'compare' | 'done'>) => [
      { kind: 'array' as const, title: 'Each number written in binary', items: Array.from({ length: n + 1 }, (_, k) => k.toString(2)) },
      { kind: 'array' as const, title: 'How many 1-bits each number has (reused from a smaller number)', items: ones.map((x) => (x === null ? '?' : x)), marks },
    ];
    rec.frame({ line: 'init', note: 'Zero has no 1-bits. Every other number is built from a smaller number we already counted.', panels: view({ 0: 'done' }), vars: { n } });
    for (let i = 1; i <= n; i++) {
      ones[i] = (ones[i >> 1] as number) + (i & 1);
      rec.write();
      rec.frame({ line: 'dp', note: `${i} is ${i.toString(2)} in binary. Chop off the last bit and what is left is ${i >> 1}, already counted (${ones[i >> 1]} ones). Add the chopped bit (${i & 1}) and we get ${ones[i]}, with no need to look at the bits again.`, panels: view({ [i]: 'active', [i >> 1]: 'compare' }), vars: { i } });
    }
    rec.frame({ line: 'done', note: `Done: all ${n + 1} numbers counted with ${n} quick lookups. Counting bit by bit would have taken about ${Array.from({ length: n + 1 }, (_, k) => Math.max(1, k.toString(2).length)).reduce((a, b) => a + b, 0)} bit checks; reusing the smaller number needs just one per number.`, panels: view({}), vars: { n } });
    return ones;
  },
  reference({ n }) { return Array.from({ length: n + 1 }, (_, k) => k.toString(2).replace(/0/g, '').length); },
};
