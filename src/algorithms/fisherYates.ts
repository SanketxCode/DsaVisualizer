import type { AlgoDef, Mark } from '../engine/types';
import { mulberry32, randInt } from '../engine/record';

interface In { arr: number[]; seed: number }

export const fisherYates: AlgoDef<In> = {
  id: 'math-fisher-yates',
  title: 'Fisher-Yates Shuffle',
  summary: 'Shuffle an array in place so every permutation is equally likely, by swapping each position with a random earlier-or-equal one.',
  intuition: 'Walk i from the end. Pick a uniformly random position j in 0..i and swap. Position i is then fixed with every remaining element equally likely, and the rest is a smaller shuffle of the same kind.',
  invariant: 'Positions i+1..n-1 hold a uniformly random arrangement and are never touched again.',
  traps: [
    'j must be in 0..i inclusive. Choosing j from 0..n-1 every time is the classic biased shuffle (n^n outcomes cannot divide n! evenly).',
    'Sorting with a random comparator is also biased and can be slow.',
    'Use a real RNG; Math.random() % n adds modulo bias in other languages.',
    'Seeded here only so the demo is reproducible.',
  ],
  variations: ['Forward version with j in i..n-1.', 'Inside-out shuffle building a new array.', 'Shuffle an Array (LC 384).'],
  problems: [{ n: 384, title: 'Shuffle an Array' }, { n: 528, title: 'Random Pick with Weight' }],
  complexity: { time: 'O(n)', space: 'O(1) in place', why: 'One random draw and one swap per position.' },
  code: [
    { key: 'loop', text: 'for (i = n - 1; i > 0; i--) {' },
    { key: 'pick', text: '  j = random integer in [0, i];' },
    { key: 'swap', text: '  swap(a[i], a[j]);' },
    { key: 'done', text: 'return a;  // a uniform random permutation' },
  ],
  presets: [
    { label: 'Shuffle 6 cards', input: { arr: [1, 2, 3, 4, 5, 6], seed: 5 } },
    { label: 'What if some values repeat?', input: { arr: [1, 1, 2, 2], seed: 11 } },
    { label: 'What if there are only two cards? (a coin flip)', input: { arr: [7, 8], seed: 3 } },
  ],
  random: (rng) => ({ arr: Array.from({ length: randInt(rng, 1, 8) }, () => randInt(rng, 0, 9)), seed: randInt(rng, 1, 1000) }),
  format: (i) => `[${i.arr}] seed=${i.seed}`,
  run({ arr, seed }, rec) {
    const rng = mulberry32(seed);
    const a = [...arr];
    const view = (marks: Record<number, Mark>, from: number) => [{ kind: 'array' as const, title: 'The cards (green = already settled, faded = still to shuffle)', items: a, marks: { ...Object.fromEntries(a.map((_, k) => [k, k > from ? 'done' as Mark : 'dim' as Mark])), ...marks } }];
    rec.frame({ line: 'loop', note: `Start from the last position. Random draws are seeded (${seed}) so the run repeats.`, panels: view({}, a.length), vars: { seed } });
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      rec.frame({ line: 'pick', note: `Pick a random card from the unsettled part, including the last one itself (spot ${j + 1}). Every unsettled card is equally likely to be chosen for the last spot.`, panels: view({ [i]: 'active', [j]: 'compare' }, i), vars: { i, j } });
      [a[i], a[j]] = [a[j], a[i]];
      rec.write(2);
      rec.frame({ line: 'swap', note: `Swap the chosen card into spot ${i + 1}. That spot is now settled for good and never touched again.`, panels: view({ [i]: 'swap', [j]: 'swap' }, i - 1), vars: { i, j } });
    }
    rec.frame({ line: 'done', note: `Done in ${Math.max(0, a.length - 1)} swaps. All ${Array.from({ length: a.length }, (_, k) => k + 1).reduce((x, y) => x * y, 1)} possible orders were equally likely, because each spot was filled by a fair pick from what was left.`, panels: view({}, -1), vars: {} });
    return [...a].sort((x, y) => x - y);
  },
  reference({ arr }) { return [...arr].sort((x, y) => x - y); },
};
