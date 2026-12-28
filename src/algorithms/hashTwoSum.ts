import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { arr: number[]; target: number }

export const hashTwoSum: AlgoDef<In> = {
  id: 'hash-two-sum',
  title: 'Two Sum with a Hash Map',
  summary: 'For each number, ask one question: have I already seen the partner that completes the total? A memory of past numbers answers instantly.',
  intuition: 'Every pair has a later member. When we reach it, its partner (the target minus this number) has already gone by. If we remember past numbers in a lookup table, we replace "scan everything before" with a single instant lookup.',
  invariant: 'Before looking at a number, the memory holds every number to its left and where it was.',
  traps: [
    'Check for the complement before inserting the current number, or an element pairs with itself (target 6, value 3).',
    'Duplicates are fine: [3, 3] with target 6 works because the first 3 is stored before the second is checked.',
    'Return indices, not values, so store value -> index.',
    'If the array is sorted or you need all pairs without extra memory, two pointers is the better tool.',
  ],
  variations: ['Sorted input: two pointers in O(1) space.', 'Count all pairs (map of counts).', '3Sum / 4Sum: fix one or two numbers, reduce to two sum.', 'Two Sum as a stream or data structure (add / find).'],
  problems: [{ n: 1, title: 'Two Sum' }, { n: 167, title: 'Two Sum II - Input Array Is Sorted' }, { n: 653, title: 'Two Sum IV - Input is a BST' }, { n: 170, title: 'Two Sum III - Data structure design' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'One pass with O(1) average map operations; the map can hold up to n entries.' },
  code: [
    { key: 'init', text: 'const seen = new Map(); // value -> index' },
    { key: 'loop', text: 'for (let j = 0; j < n; j++) {' },
    { key: 'need', text: '  const need = target - a[j];' },
    { key: 'hit', text: '  if (seen.has(need)) return [seen.get(need), j];' },
    { key: 'store', text: '  if (!seen.has(a[j])) seen.set(a[j], j);' },
    { key: 'end', text: '}' },
    { key: 'miss', text: 'return []; // no pair' },
  ],
  presets: [
    { label: 'Classic', input: { arr: [2, 7, 11, 15], target: 9 } },
    { label: 'Duplicates', input: { arr: [3, 3], target: 6 } },
    { label: 'Partner appears much later', input: { arr: [8, 1, 5, 9, 4, 3], target: 7 } },
    { label: 'Self-pair trap', input: { arr: [3, 2, 4], target: 6 } },
    { label: 'No pair', input: { arr: [1, 2, 3], target: 10 } },
  ],
  random: (rng) => ({ arr: Array.from({ length: randInt(rng, 2, 10) }, () => randInt(rng, -4, 9)), target: randInt(rng, -2, 14) }),
  format: (i) => `${i.arr.join(', ')} | target ${i.target}`,
  run({ arr: a, target }, rec) {
    const seen = new Map<number, number>();
    const view = (j: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: `Input (target ${target})`, items: [...a], marks: { ...Object.fromEntries([...seen.values()].map((v) => [v, 'visited'])), ...marks } as Record<number, Mark>, pointers: [{ name: 'now', index: Math.min(j, a.length - 1) }] },
      { kind: 'items' as const, title: 'Memory: number seen -> where it was', variant: 'set' as const, items: [...seen.entries()].map(([v, i]) => `${v} -> ${i}`) },
    ];
    rec.frame({ line: 'init', note: 'Our memory starts empty. As we walk, we will remember each number and where we saw it, so partners can be found without looking back.', panels: view(0), vars: { target } });
    for (let j = 0; j < a.length; j++) {
      const need = target - a[j];
      rec.frame({ line: 'need', note: `Now at ${a[j]}. To reach ${target} we would need a partner of ${need}. Is ${need} in memory?`, panels: view(j, { [j]: 'active' }), vars: { j, need } });
      rec.compare();
      if (seen.has(need)) {
        const i = seen.get(need)!;
        rec.frame({ line: 'hit', note: `Yes: ${need} was seen at position ${i}. ${a[i]} + ${a[j]} = ${target}. Done after looking at ${j + 1} of ${a.length} numbers, with one instant lookup each.`, panels: view(j, { [j]: 'found', [i]: 'found' }), vars: { i, j } });
        return [i, j];
      }
      if (!seen.has(a[j])) { seen.set(a[j], j); rec.write(); }
      rec.frame({ line: 'store', note: `${need} is not in memory, so no earlier number pairs with ${a[j]}. Remember ${a[j]} (it might be someone else's partner) and move on.`, panels: view(j, { [j]: 'compare' }), vars: { j } });
    }
    rec.frame({ line: 'miss', note: `Every number was checked and no partner was ever in memory, so no pair adds up to ${target}. That took one pass over ${a.length} numbers.`, panels: view(a.length - 1), vars: {} });
    return [];
  },
  reference({ arr, target }) {
    for (let j = 0; j < arr.length; j++) for (let i = 0; i < j; i++) if (arr[i] + arr[j] === target) return [i, j];
    return [];
  },
};
