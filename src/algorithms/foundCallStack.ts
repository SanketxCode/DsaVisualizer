import type { AlgoDef, CallNode, Mark, StackFrame } from '../engine/types';
import { randInt } from '../engine/record';

type Fn = 'fact' | 'fib' | 'sum';
interface In { fn: Fn; n: number; memo: boolean; base: boolean }

const LIMIT = 10; // pretend stack limit, tiny on purpose so overflow is visible
const OVERFLOW = 'overflow';
const name = (fn: Fn) => (fn === 'fact' ? 'fact' : fn === 'fib' ? 'fib' : 'sum');
const limits: Record<Fn, number> = { fact: 8, fib: 6, sum: 8 };

export const foundCallStack: AlgoDef<In> = {
  id: 'found-call-stack',
  title: 'Recursion and the Call Stack',
  layout: 'columns',
  summary: 'A function solves a big problem by asking a smaller copy of itself, until the question is so small the answer is obvious.',
  intuition: 'Each call is a new row on the call stack. It waits there until the call it made returns an answer. Calls pile up on the way down, then answers flow back up and the rows disappear one by one.',
  invariant: 'Every call asks a strictly smaller question, so the chain of calls must hit the base case; each call can only finish after the call above it has returned.',
  traps: [
    'No base case, or one that is never reached: the stack grows until it overflows. Switch the base case off to watch it happen.',
    'The question must shrink every call (n - 1, half the list...). Calling with the same n is an infinite loop in disguise.',
    'Plain Fibonacci recomputes the same values many times (about 2^n calls). Turn on caching to see the repeats vanish.',
    'Real stacks are limited (thousands of frames). Deep recursion on a long list needs a loop or an explicit stack.',
  ],
  variations: ['Memoisation (cache answers) turns repeated recursion into dynamic programming.', 'Tail recursion lets some languages reuse the frame.', 'Convert recursion to a loop with your own stack.'],
  problems: [{ n: 509, title: 'Fibonacci Number' }, { n: 70, title: 'Climbing Stairs' }, { n: 50, title: 'Pow(x, n)' }, { n: 206, title: 'Reverse Linked List' }],
  complexity: { time: 'factorial and sum: O(n). Fibonacci: O(2^n) plain, O(n) with caching', space: 'O(n) stack depth', why: 'One call per value of n for factorial and sum; plain Fibonacci branches into two calls each time. Depth is the longest chain of waiting calls.' },
  code: [
    { key: 'call', text: 'function f(n) {' },
    { key: 'base', text: '  if (n <= 1) return 1;          // base case' },
    { key: 'recurse', text: '  const smaller = f(n - 1);      // wait for the smaller question' },
    { key: 'return', text: '  return n * smaller;            // combine and hand the answer back' },
    { key: 'done', text: '}' },
  ],
  presets: [
    { label: 'Factorial of 4', input: { fn: 'fact', n: 4, memo: false, base: true } },
    { label: 'Sum 1 to 5', input: { fn: 'sum', n: 5, memo: false, base: true } },
    { label: 'Fibonacci of 4', input: { fn: 'fib', n: 4, memo: false, base: true } },
    { label: 'Fibonacci of 5 with caching', input: { fn: 'fib', n: 5, memo: true, base: true } },
    { label: 'No base case (overflow)', input: { fn: 'fact', n: 4, memo: false, base: false } },
  ],
  random: (rng) => {
    const fn = (['fact', 'sum', 'fib'] as Fn[])[randInt(rng, 0, 2)];
    return { fn, n: randInt(rng, 1, fn === 'fib' ? 5 : 6), memo: fn === 'fib' && rng() < 0.5, base: rng() < 0.85 };
  },
  format: (i) => `${i.fn} ${i.n}${i.memo ? ' memo' : ''}${i.base ? '' : ' nobase'}`,
  parse: (t) => {
    const m = t.trim().toLowerCase().match(/^(fact|fib|sum)\s+(\d{1,2})((?:\s+(?:memo|nobase))*)$/);
    if (!m) return null;
    const fn = m[1] as Fn;
    const n = Number(m[2]);
    if (n < 0 || n > limits[fn]) return null;
    return { fn, n, memo: /memo/.test(m[3]) && fn === 'fib', base: !/nobase/.test(m[3]) };
  },
  run({ fn, n: n0, memo, base }, rec) {
    const nodes: CallNode[] = [];
    const marks: Record<number, Mark> = {};
    const stack: StackFrame[] = [];
    const cache = new Map<number, number>();
    let calls = 0;
    const label = (m: number) => `${name(fn)}(${m})`;
    const draw = (phase: 'down' | 'base' | 'up' | 'overflow' | 'done') => [
      { kind: 'frames' as const, frames: stack.map((f) => ({ ...f })), limit: LIMIT, phase },
      { kind: 'callTree' as const, title: 'Every call that happens (the call tree)', nodes: nodes.map((x) => ({ ...x })), marks: { ...marks } },
    ];
    const isBase = (m: number) => (fn === 'fib' ? m <= 1 : m <= (fn === 'sum' ? 0 : 1));
    const baseValue = (m: number) => (fn === 'fib' ? m : 1 * (fn === 'sum' ? 0 : 1));
    const needs = (m: number) => (fn === 'fib' ? `${label(m - 1)} and ${label(m - 2)}` : label(m - 1));

    class Overflow extends Error {}
    const call = (m: number, parent: number | null): number => {
      const id = nodes.length;
      calls++;
      nodes.push({ id, parent, label: label(m) });
      marks[id] = 'active';
      stack.push({ label: label(m), status: 'running' });
      if (stack.length > LIMIT) {
        marks[id] = 'swap';
        rec.frame({ line: 'call', note: `Stack overflow! ${stack.length} calls are waiting and there is no room for more. Nothing ever told it to stop, so it kept asking smaller and smaller questions forever.`, panels: draw('overflow'), vars: { depth: stack.length } });
        throw new Overflow();
      }
      rec.frame({ line: 'call', note: parent === null ? `Start: call ${label(m)}. It is the first row on the stack.` : `Going down: ${label(m)} is called and becomes the running call (top of the stack). The caller waits underneath.`, panels: draw('down'), vars: { n: m } });

      if (memo && cache.has(m)) {
        marks[id] = 'visited';
        nodes[id].label = `${label(m)} = ${cache.get(m)} (cached)`;
        stack[stack.length - 1] = { label: label(m), status: 'returning', detail: `cached: ${cache.get(m)}` };
        rec.frame({ line: 'base', note: `${label(m)} was already worked out earlier, so it is read from the cache instead of being recomputed. This is why caching removes the repeated work.`, panels: draw('base'), vars: { n: m } });
        stack.pop();
        return cache.get(m)!;
      }

      let value: number;
      if (base && isBase(m)) {
        value = baseValue(m);
        marks[id] = 'found';
        stack[stack.length - 1] = { label: label(m), status: 'returning', detail: `base case, returns ${value}` };
        rec.frame({ line: 'base', note: `Base case: ${label(m)} is small enough to answer directly, so it returns ${value} without calling anything.`, panels: draw('base'), vars: { n: m, value } });
      } else {
        stack[stack.length - 1] = { label: label(m), status: 'waiting', detail: `waiting for ${needs(m)}` };
        const a = call(m - 1, id);
        stack[stack.length - 1] = { label: label(m), status: 'waiting', detail: `got ${a}${fn === 'fib' ? ', still needs ' + label(m - 2) : ''}` };
        marks[id] = 'active';
        if (fn === 'fib') {
          rec.frame({ line: 'recurse', note: `Back in ${label(m)}: ${label(m - 1)} returned ${a}. Now it asks its second question, ${label(m - 2)}.`, panels: draw('up'), vars: { n: m, a } });
          const b = call(m - 2, id);
          value = a + b;
        } else {
          value = fn === 'fact' ? m * a : m + a;
        }
        marks[id] = 'done';
        stack[stack.length - 1] = { label: label(m), status: 'returning', detail: `returns ${value}` };
        rec.frame({ line: 'return', note: fn === 'fib' ? `Coming back up: both answers are in, so ${label(m)} = ${value}.` : `Coming back up: ${label(m)} = ${m} ${fn === 'fact' ? '×' : '+'} ${fn === 'fact' ? value / m : value - m} = ${value}.`, panels: draw('up'), vars: { n: m, value } });
      }
      nodes[id].label = `${label(m)} = ${value}`;
      if (memo) cache.set(m, value);
      if (marks[id] === 'found') marks[id] = 'done';
      stack.pop();
      return value;
    };

    let result: number | string;
    try {
      result = call(n0, null);
      rec.frame({ line: 'done', note: `Done: ${label(n0)} = ${result}, after ${calls} calls in total.${fn === 'fib' && !memo && n0 >= 4 ? ' Try the caching preset to see how many calls disappear.' : ''}`, panels: draw('done'), vars: { calls } });
    } catch (e) {
      if (!(e instanceof Overflow)) throw e;
      result = OVERFLOW;
    }
    return result;
  },
  reference({ fn, n, base }) {
    if (!base) return OVERFLOW;
    if (fn === 'fact') { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }
    if (fn === 'sum') return (n * (n + 1)) / 2;
    let a = 0, b = 1;
    for (let k = 0; k < n; k++) [a, b] = [b, a + b];
    return a;
  },
};
