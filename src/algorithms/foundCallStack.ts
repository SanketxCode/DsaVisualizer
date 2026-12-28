import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { CallTree, itemsP } from './viz';

interface CsIn { fn: 'factorial' | 'fibonacci'; n: number }

export const callStack: AlgoDef<CsIn> = {
  id: 'found-call-stack',
  title: 'Recursion Call Stack',
  summary: 'Every function call pushes a frame holding its arguments and local variables; every return pops one. Recursion is just this stack growing and shrinking, and the recursion tree records the order.',
  intuition: 'A call suspends the caller exactly where it is and starts a fresh frame on top of the stack. Only the top frame runs. When it returns, its value is handed to the frame beneath, which resumes mid-expression. The stack height at any moment is the depth of the current node in the recursion tree, so the space used is the height of the tree, not its size.',
  invariant: 'The stack holds exactly the path from the root call to the call that is running now; each frame below is waiting for the one above it to return.',
  traps: [
    'No base case, or a base case that is never reached (fact(n) calling fact(n) or skipping past 0), grows the stack until stack overflow.',
    'Stack depth is the path length, not the number of calls: fib(n) makes about 2^n calls but never holds more than n frames.',
    'Recursion on large depth (for example 10^5 on a linked list) overflows the call stack; turn it into a loop or an explicit stack.',
    'Plain recursive fibonacci recomputes the same subproblems; the repeated labels in the tree are the signal to add memoisation.',
  ],
  variations: ['Tail recursion can reuse the frame, but JavaScript engines do not guarantee it.', 'Convert any recursion to a loop with an explicit stack.', 'Add a memo map to collapse the fibonacci tree into a chain.'],
  problems: [{ n: 509, title: 'Fibonacci Number' }, { n: 70, title: 'Climbing Stairs' }, { n: 50, title: 'Pow(x, n)' }],
  complexity: { time: 'factorial O(n); fibonacci O(2^n)', space: 'O(n) stack frames', why: 'Time is the number of calls (a chain for factorial, a binary tree for fibonacci). Space is the deepest path, which is n for both.' },
  code: [
    { key: 'call', text: 'function f(n) {              // push a frame for f(n)' },
    { key: 'base', text: '  if (n <= 1) return isFact ? 1 : n;   // base case: pop' },
    { key: 'combine', text: '  const r = combine(f(n - 1), f(n - 2) or n);   // resume with the children' },
    { key: 'ret', text: '  return r;                  // pop the frame, hand r down' },
    { key: 'done', text: '}  // stack is empty again' },
  ],
  presets: [
    { label: 'factorial(4)', input: { fn: 'factorial', n: 4 } },
    { label: 'fibonacci(4)', input: { fn: 'fibonacci', n: 4 } },
    { label: 'fibonacci(5)', input: { fn: 'fibonacci', n: 5 } },
    { label: 'Base case only', input: { fn: 'factorial', n: 0 } },
  ],
  random: (rng) => ({ fn: rng() < 0.5 ? 'factorial' : 'fibonacci', n: randInt(rng, 0, 5) }),
  format: (i) => `${i.fn}(${i.n})`,
  run({ fn, n }, rec) {
    const fact = fn === 'factorial';
    const nm = fact ? 'fact' : 'fib';
    const t = new CallTree();
    const stack: string[] = [];
    let maxDepth = 0, calls = 0;
    const view = () => [t.panel('Recursion tree (value shown once a call returns)'), itemsP('Call stack (top is the last item)', stack, 'stack')];
    const vars = (k: number) => ({ n: k, depth: stack.length, maxDepth, calls });
    const go = (k: number, parent: number | null): number => {
      const id = t.add(parent, `${nm}(${k})`);
      calls++;
      stack.push(`${nm}(${k})`);
      maxDepth = Math.max(maxDepth, stack.length);
      t.focus(id);
      rec.frame({ line: 'call', note: `Call ${nm}(${k}): push a frame. The stack now holds ${stack.length} frame${stack.length > 1 ? 's' : ''}, and the caller waits below.`, panels: view(), vars: vars(k) });
      let r: number;
      if (k <= 1) {
        r = fact ? 1 : k;
        t.nodes[id].label = `${nm}(${k})=${r}`;
        t.mark(id, 'found');
        rec.frame({ line: 'base', note: `${nm}(${k}) is the base case: it returns ${r} immediately without calling anything, which is what stops the recursion.`, panels: view(), vars: vars(k) });
      } else {
        const a = go(k - 1, id);
        t.focus(id);
        let b = 0;
        if (fact) r = k * a;
        else {
          rec.frame({ line: 'combine', note: `${nm}(${k - 1}) returned ${a}. This frame resumes and now needs ${nm}(${k - 2}).`, panels: view(), vars: vars(k) });
          b = go(k - 2, id);
          t.focus(id);
          r = a + b;
        }
        t.nodes[id].label = `${nm}(${k})=${r}`;
        t.mark(id, 'found');
        rec.frame({ line: 'combine', note: fact ? `Back in ${nm}(${k}): the child returned ${a}, so compute ${k} * ${a} = ${r}.` : `Both children are back (${a} and ${b}), so ${nm}(${k}) = ${a} + ${b} = ${r}.`, panels: view(), vars: vars(k) });
      }
      rec.frame({ line: 'ret', note: `Return ${r}: pop the ${nm}(${k}) frame; the value goes to the frame beneath${parent === null ? ' (there is none, so this is the final answer)' : ''}.`, panels: view(), vars: vars(k) });
      stack.pop();
      t.mark(id, 'done');
      if (parent !== null) t.focus(parent);
      return r;
    };
    const res = go(n, null);
    rec.frame({ line: 'done', note: `The stack is empty. ${calls} calls were made but the stack never held more than ${maxDepth} frames: space follows depth, time follows the number of calls.`, panels: view(), vars: { result: res, calls, maxDepth } });
    return res;
  },
  reference({ fn, n }) {
    if (fn === 'factorial') { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
    let a = 0, b = 1;
    for (let i = 0; i < n; i++) [a, b] = [b, a + b];
    return a;
  },
};
