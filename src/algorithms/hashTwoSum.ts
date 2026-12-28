import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { arr: number[]; target: number }

export const hashTwoSum: AlgoDef<In> = {
  id: 'hash-two-sum',
  title: 'Two Sum with a Hash Map',
  summary: 'For each number, ask the map whether its complement was already seen. One pass, O(1) lookups.',
  intuition: 'A pair (i, j) sums to the target exactly when, at the later index j, the value target - a[j] has already appeared. Remembering seen values in a map turns the inner search of the brute force into one lookup.',
  invariant: 'Before processing index j, the map holds every value in a[0..j) mapped to its first index.',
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
    { label: 'Self-pair trap', input: { arr: [3, 2, 4], target: 6 } },
    { label: 'No pair', input: { arr: [1, 2, 3], target: 10 } },
  ],
  random: (rng) => ({ arr: Array.from({ length: randInt(rng, 2, 10) }, () => randInt(rng, -4, 9)), target: randInt(rng, -2, 14) }),
  format: (i) => `${i.arr.join(', ')} | target ${i.target}`,
  run({ arr: a, target }, rec) {
    const seen = new Map<number, number>();
    const view = (j: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: `Input (target ${target})`, items: [...a], marks: { ...Object.fromEntries([...seen.values()].map((v) => [v, 'visited'])), ...marks } as Record<number, Mark>, pointers: [{ name: 'j', index: Math.min(j, a.length - 1) }] },
      { kind: 'items' as const, title: 'Map: value -> index', variant: 'set' as const, items: [...seen.entries()].map(([v, i]) => `${v} -> ${i}`) },
    ];
    rec.frame({ line: 'init', note: 'The map starts empty. It will remember each value and the index where it first appeared.', panels: view(0), vars: { target } });
    for (let j = 0; j < a.length; j++) {
      const need = target - a[j];
      rec.frame({ line: 'need', note: `a[${j}] = ${a[j]}. To reach ${target} we need ${target} - ${a[j]} = ${need}.`, panels: view(j, { [j]: 'active' }), vars: { j, need } });
      rec.compare();
      if (seen.has(need)) {
        const i = seen.get(need)!;
        rec.frame({ line: 'hit', note: `${need} is already in the map at index ${i}. ${a[i]} + ${a[j]} = ${target}. Return [${i}, ${j}].`, panels: view(j, { [j]: 'found', [i]: 'found' }), vars: { i, j } });
        return [i, j];
      }
      if (!seen.has(a[j])) { seen.set(a[j], j); rec.write(); }
      rec.frame({ line: 'store', note: `${need} has not been seen, so remember ${a[j]} at index ${j} and move on.`, panels: view(j, { [j]: 'compare' }), vars: { j } });
    }
    rec.frame({ line: 'miss', note: 'Every number was checked and no complement was found. No pair exists.', panels: view(a.length - 1), vars: {} });
    return [];
  },
  reference({ arr, target }) {
    for (let j = 0; j < arr.length; j++) for (let i = 0; i < j; i++) if (arr[i] + arr[j] === target) return [i, j];
    return [];
  },
};
