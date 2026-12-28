import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { a: number[]; target: number }

export const pairSum: AlgoDef<In> = {
  id: 'arr-two-pointers-pair',
  title: 'Two Pointers: Pair Sum in a Sorted Array',
  summary: 'Hold the smallest and the largest number. Too small a total? Take a bigger left number. Too big? Take a smaller right number.',
  intuition: 'In a sorted list you can steer the total: moving the left pointer right makes it bigger, moving the right pointer left makes it smaller. Each step also proves that one number can never be part of the answer, so we never need to try every pair.',
  invariant: 'If a valid pair exists, both of its numbers are still inside the highlighted range.',
  traps: [
    'Requires a sorted array. On unsorted input use a hash map or sort first (losing original indices).',
    'Use l < r, not l <= r, so an element is not paired with itself.',
    'Duplicates: you usually only need existence or one pair; counting all pairs needs extra care.',
    'Two Sum II is 1-indexed; return values as the problem states.',
  ],
  variations: ['3Sum and 4Sum fix one or two elements then run this.', 'Count pairs with sum less than target.', 'Closest pair sum to a target.'],
  problems: [{ n: 167, title: 'Two Sum II - Input Array Is Sorted' }, { n: 1, title: 'Two Sum' }, { n: 15, title: '3Sum' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'Every iteration moves a pointer inward, so at most n - 1 iterations.' },
  code: [
    { key: 'init', text: 'let l = 0, r = n - 1;' },
    { key: 'loop', text: 'while (l < r) {' },
    { key: 'sum', text: '  const s = a[l] + a[r];' },
    { key: 'hit', text: '  if (s === target) return true;' },
    { key: 'small', text: '  if (s < target) l++;' },
    { key: 'big', text: '  else r--;' },
    { key: 'end', text: '}' },
    { key: 'miss', text: 'return false;' },
  ],
  presets: [
    { label: 'Pair exists', input: { a: [2, 7, 11, 15, 19, 24], target: 26 } },
    { label: 'No pair', input: { a: [1, 3, 5, 8, 12], target: 20 } },
    { label: 'Pair at the two extremes', input: { a: [1, 4, 6, 9, 20], target: 21 } },
    { label: 'Duplicates', input: { a: [1, 2, 2, 2, 5], target: 4 } },
    { label: 'Needs the same value twice', input: { a: [3, 6, 9], target: 6 } },
  ],
  random(rng) {
    const a = Array.from({ length: randInt(rng, 2, 10) }, () => randInt(rng, 0, 20)).sort((x, y) => x - y);
    return { a, target: randInt(rng, 0, 40) };
  },
  format: (i) => `${i.a.join(', ')} | target ${i.target}`,
  parse: (t) => { const v = parseNumbers(t.replace(/\|.*$/, ''), 2, 12, 0, 99); const m = t.match(/target\s*(-?\d+)/); return v && m ? { a: [...v].sort((x, y) => x - y), target: +m[1] } : null; },
  run({ a, target }, rec) {
    let l = 0;
    let r = a.length - 1;
    let steps = 0;
    const view = (marks: Record<number, Mark>) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (k < l || k > r) m[k] = 'dim';
      Object.assign(m, marks);
      return [{ kind: 'array' as const, items: [...a], marks: m, range: l <= r ? ([l, r] as [number, number]) : undefined, pointers: [{ name: 'small end', index: l }, { name: 'large end', index: Math.max(r, 0) }] }];
    };
    rec.frame({ line: 'init', note: `We need two numbers that add up to ${target}. Start with the smallest and the largest, because that gives us a way to steer the total up or down.`, panels: view({}), vars: { l, r, target } });
    while (l < r) {
      const s = a[l] + a[r];
      steps++;
      rec.compare();
      if (s === target) {
        rec.frame({ line: 'hit', note: `${a[l]} + ${a[r]} = ${s}, exactly the target. Found it, after looking at only ${steps} of the ${(a.length * (a.length - 1)) / 2} possible pairs.`, panels: view({ [l]: 'found', [r]: 'found' }), vars: { l, r, sum: s, target } });
        return true;
      }
      if (s < target) {
        rec.frame({ line: 'small', note: `${a[l]} + ${a[r]} = ${s}, too small. ${a[l]} is paired with the largest number left and still falls short, so it can never work. Discard it and try a bigger left number.`, panels: view({ [l]: 'compare', [r]: 'active' }), vars: { l, r, sum: s, target } });
        l++;
      } else {
        rec.frame({ line: 'big', note: `${a[l]} + ${a[r]} = ${s}, too big. ${a[r]} is paired with the smallest number left and is still too much, so it can never work. Discard it and try a smaller right number.`, panels: view({ [r]: 'compare', [l]: 'active' }), vars: { l, r, sum: s, target } });
        r--;
      }
    }
    rec.frame({ line: 'miss', note: `The two ends met and every number has been ruled out, so no pair adds up to ${target}. It took ${steps} steps, not all ${(a.length * (a.length - 1)) / 2} pairs.`, panels: view({}), vars: { l, r, target } });
    return false;
  },
  reference({ a, target }) {
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === target) return true;
    return false;
  },
};
