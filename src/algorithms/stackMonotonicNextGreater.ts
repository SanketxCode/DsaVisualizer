import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[] }

export const stackNextGreater: AlgoDef<In> = {
  id: 'stack-monotonic-next-greater',
  title: 'Monotonic Stack: Next Greater Element',
  summary: 'Keep a stack of indices whose next greater value is still unknown; a bigger value resolves them all at once.',
  intuition: 'An element waits on the stack until something larger shows up to its right. Because waiting elements are never smaller than those above them, the stack stays decreasing and each arrival pops exactly the ones it beats.',
  invariant: 'The stack holds indices of unresolved elements; their values are non-increasing from bottom to top.',
  traps: [
    'Store indices, not values, so you can write the answer into the right slot (and measure distances).',
    'Strict vs non-strict: pop while arr[top] < x for "strictly greater"; duplicates stay unresolved with this rule.',
    'Elements left on the stack at the end have no greater element: default them to -1.',
    'The inner while looks quadratic, but each index is pushed and popped once: O(n) total.',
  ],
  variations: ['Next greater element in a circular array (loop 2n).', 'Daily temperatures (answer is the index distance).', 'Previous smaller element: scan the other way or pop on the opposite comparison.'],
  problems: [{ n: 496, title: 'Next Greater Element I' }, { n: 503, title: 'Next Greater Element II' }, { n: 739, title: 'Daily Temperatures' }, { n: 901, title: 'Online Stock Span' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'Every index is pushed once and popped at most once, so the total work over all iterations is at most 2n.' },
  code: [
    { key: 'init', text: 'res = Array(n).fill(-1); stack = [];' },
    { key: 'loop', text: 'for (let i = 0; i < n; i++) {' },
    { key: 'pop', text: '  while (stack.length && a[top] < a[i]) res[stack.pop()] = a[i];' },
    { key: 'push', text: '  stack.push(i);' },
    { key: 'end', text: '}' },
    { key: 'done', text: 'return res; // leftovers stay -1' },
  ],
  presets: [
    { label: 'Mixed', input: { arr: [2, 1, 5, 3, 4, 7, 2] } },
    { label: 'Decreasing (none found)', input: { arr: [9, 7, 5, 3, 1] } },
    { label: 'Duplicates', input: { arr: [4, 4, 2, 4, 6] } },
    { label: 'Single', input: { arr: [5] } },
  ],
  random: (rng) => ({ arr: Array.from({ length: randInt(rng, 1, 12) }, () => randInt(rng, 1, 9)) }),
  format: (i) => i.arr.join(', '),
  parse: (t) => { const a = parseNumbers(t, 1, 14, -99, 999); return a ? { arr: a } : null; },
  run({ arr: a }, rec) {
    const res: number[] = a.map(() => -1);
    const stack: number[] = [];
    const view = (i: number, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < a.length; k++) if (res[k] !== -1) m[k] = 'done';
      for (const s of stack) m[s] = 'compare';
      Object.assign(m, marks);
      return [
        { kind: 'array' as const, title: 'Input', items: [...a], marks: m, pointers: i < a.length ? [{ name: 'i', index: i }] : [] },
        { kind: 'items' as const, title: 'Stack of indices (top on the right)', variant: 'stack' as const, items: stack.map((s) => `${s} (${a[s]})`) },
        { kind: 'array' as const, title: 'Next greater (-1 = none yet)', items: [...res], marks: Object.fromEntries(res.map((v, k) => [k, v === -1 ? 'dim' : 'found'])) as Record<number, Mark> },
      ];
    };
    rec.frame({ line: 'init', note: 'Every answer starts at -1 (no greater element found). The stack is empty.', panels: view(0), vars: {} });
    for (let i = 0; i < a.length; i++) {
      while (stack.length) {
        rec.compare();
        const t = stack[stack.length - 1];
        if (a[t] >= a[i]) break;
        stack.pop(); res[t] = a[i]; rec.write();
        rec.frame({ line: 'pop', note: `${a[i]} is greater than ${a[t]} (index ${t}), so ${a[i]} is the next greater element of index ${t}. Pop it and record the answer.`, panels: view(i, { [t]: 'swap', [i]: 'active' }), vars: { i, top: t } });
      }
      stack.push(i);
      rec.frame({ line: 'push', note: stack.length === 1 ? `Stack is empty, so index ${i} (${a[i]}) starts waiting.` : `The top is not smaller than ${a[i]}, so nothing more resolves. Push index ${i}; the stack stays non-increasing.`, panels: view(i, { [i]: 'active' }), vars: { i, size: stack.length } });
    }
    rec.frame({ line: 'done', note: `Indices left on the stack (${stack.length}) never saw a greater value, so they stay -1.`, panels: view(a.length), vars: {} });
    return res;
  },
  reference: ({ arr }) => arr.map((x, i) => { for (let j = i + 1; j < arr.length; j++) if (arr[j] > x) return arr[j]; return -1; }),
};
