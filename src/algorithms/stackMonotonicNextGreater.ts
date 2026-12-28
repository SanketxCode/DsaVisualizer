import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[] }

export const stackNextGreater: AlgoDef<In> = {
  id: 'stack-monotonic-next-greater',
  layout: 'columns',
  title: 'Monotonic Stack: Next Greater Element',
  summary: 'Keep a stack of indices whose next greater value is still unknown; a bigger value resolves them all at once.',
  intuition: 'Every number waits in a pile until a bigger number shows up on its right. A new number answers every waiting number it beats at once, and those leave the pile. Each number joins the pile once and leaves once, so the whole scan is quick.',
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
    { label: 'Increasing (each answered at once)', input: { arr: [1, 2, 3, 4, 5] } },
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
        { kind: 'array' as const, title: 'Numbers (scanning left to right)', items: [...a], marks: m, pointers: i < a.length ? [{ name: 'i', index: i }] : [] },
        { kind: 'items' as const, title: 'Waiting for a bigger number (top is the newest)', variant: 'stack' as const, items: stack.map((s) => `${s} (${a[s]})`) },
        { kind: 'array' as const, title: 'Answer: next bigger number to the right (-1 = none yet)', items: [...res], marks: Object.fromEntries(res.map((v, k) => [k, v === -1 ? 'dim' : 'found'])) as Record<number, Mark> },
      ];
    };
    rec.frame({ line: 'init', note: 'Nobody has found a bigger number yet, so every answer starts as -1. We scan left to right and keep the unanswered ones waiting.', panels: view(0), vars: {} });
    for (let i = 0; i < a.length; i++) {
      while (stack.length) {
        rec.compare();
        const t = stack[stack.length - 1];
        if (a[t] >= a[i]) break;
        stack.pop(); res[t] = a[i]; rec.write();
        rec.frame({ line: 'pop', note: `${a[i]} is bigger than the waiting ${a[t]}, so ${a[i]} is the first bigger number to its right. ${a[t]}'s wait is over and it leaves the pile.`, panels: view(i, { [t]: 'swap', [i]: 'active' }), vars: { i, top: t } });
      }
      stack.push(i);
      rec.frame({ line: 'push', note: stack.length === 1 ? `Nobody is waiting, so ${a[i]} joins the pile to wait for something bigger.` : `${a[i]} cannot answer anyone else, so it joins the pile too. The pile always goes from big (bottom) to small (top), which is why only the top ever needs checking.`, panels: view(i, { [i]: 'active' }), vars: { i, size: stack.length } });
    }
    rec.frame({ line: 'done', note: `Scan finished. ${a.length - stack.length} of ${a.length} numbers found a bigger one; the ${stack.length} still waiting never did, so they stay -1.`, panels: view(a.length), vars: {} });
    return res;
  },
  reference: ({ arr }) => arr.map((x, i) => { for (let j = i + 1; j < arr.length; j++) if (arr[j] > x) return arr[j]; return -1; }),
};
