import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { n: number }

export const fibonacci: AlgoDef<In> = {
  id: 'dp-fibonacci',
  title: 'Fibonacci: recursion, memo, table',
  summary: 'The same recurrence three ways: plain recursion repeats work exponentially, memoisation caches it, a table fills it bottom-up.',
  intuition: 'fib(n) needs fib(n-1) and fib(n-2), which both need fib(n-2) and so on. Plain recursion recomputes the same subproblems; remembering each answer once turns an exponential tree into a straight line.',
  invariant: 'memo[k] and table[k] are either unknown or exactly fib(k); once known they never change.',
  traps: [
    'Plain recursion makes 2*fib(n+1) - 1 calls, which is exponential in n, not O(n).',
    'Memoisation still uses O(n) call-stack depth; the table version avoids recursion entirely.',
    'Only the last two values are ever needed, so the table can be reduced to two variables for O(1) space.',
    'Overlapping subproblems are the test for DP: if each subproblem were solved only once (like merge sort) caching would not help.',
  ],
  variations: ['Two-variable rolling version.', 'Matrix exponentiation for O(log n).', 'Same shape as climbing stairs and tribonacci.'],
  problems: [{ n: 509, title: 'Fibonacci Number' }, { n: 70, title: 'Climbing Stairs' }, { n: 1137, title: 'N-th Tribonacci Number' }],
  complexity: { time: 'O(n) with memo or table; O(2^n) plain recursion', space: 'O(n)', why: 'Each of the n + 1 subproblems is computed once when cached; uncached recursion recomputes them.' },
  code: [
    { key: 'naive', text: 'fib(n) = n < 2 ? n : fib(n-1) + fib(n-2)   // no cache' },
    { key: 'memo', text: 'memo[k] ??= fib(k-1) + fib(k-2)            // top-down with cache' },
    { key: 'hit', text: 'if (memo[k] != null) return memo[k];       // cache hit' },
    { key: 'table', text: 'for k in 2..n: t[k] = t[k-1] + t[k-2]       // bottom-up' },
    { key: 'done', text: 'return t[n];' },
  ],
  presets: [{ label: 'n = 8', input: { n: 8 } }, { label: 'n = 0', input: { n: 0 } }, { label: 'n = 1', input: { n: 1 } }, { label: 'n = 12', input: { n: 12 } }],
  random: (rng) => ({ n: randInt(rng, 0, 12) }),
  format: (i) => `n=${i.n}`,
  parse: (t) => { const n = Number(t.replace(/\D/g, '')); return t.trim() !== '' && n >= 0 && n <= 14 ? { n } : null; },
  run({ n }, rec) {
    let naiveCalls = 0;
    const naive = (k: number): number => { naiveCalls++; return k < 2 ? k : naive(k - 1) + naive(k - 2); };
    const perN: number[] = [];
    for (let k = 0; k <= n; k++) { naiveCalls = 0; naive(k); perN.push(naiveCalls); }
    rec.frame({ line: 'naive', note: `Plain recursion: fib(${n}) makes ${perN[n]} calls. The bars show calls for fib(0)..fib(${n}); they grow by roughly 1.6x each step.`, panels: [{ kind: 'bars', title: 'Calls made by plain recursion for fib(k)', items: perN, marks: { [n]: 'swap' } }], vars: { naiveCalls: perN[n] } });

    const memo: (number | null)[] = Array(n + 1).fill(null);
    let calls = 0;
    let hits = 0;
    const view = (arr: (number | null)[], title: string, marks: Record<number, 'active' | 'found' | 'compare' | 'done'>) => [{ kind: 'array' as const, title, items: arr.map((x) => (x === null ? '?' : x)), marks }];
    const go = (k: number): number => {
      calls++;
      if (k < 2) { memo[k] = k; return k; }
      if (memo[k] !== null) {
        hits++;
        rec.frame({ line: 'hit', note: `fib(${k}) is already cached as ${memo[k]}: return at once, no recursion below it.`, panels: view(memo, 'memo[k] (? = not computed yet)', { [k]: 'found' }), vars: { calls, cacheHits: hits } });
        return memo[k]!;
      }
      const a = go(k - 1);
      const b = go(k - 2);
      memo[k] = a + b;
      rec.write();
      rec.frame({ line: 'memo', note: `fib(${k}) = fib(${k - 1}) + fib(${k - 2}) = ${a} + ${b} = ${a + b}, stored in memo[${k}].`, panels: view(memo, 'memo[k] (? = not computed yet)', { [k]: 'active', [k - 1]: 'compare', [k - 2]: 'compare' }), vars: { calls, cacheHits: hits } });
      return memo[k]!;
    };
    const viaMemo = go(n);
    rec.frame({ line: 'memo', note: `Memoised recursion finished with ${calls} calls (${hits} cache hits) versus ${perN[n]} for plain recursion.`, panels: view(memo, 'memo[k]', { [n]: 'done' }), vars: { calls, cacheHits: hits, naiveCalls: perN[n] } });

    const t: (number | null)[] = Array(n + 1).fill(null);
    t[0] = 0;
    if (n >= 1) t[1] = 1;
    rec.frame({ line: 'table', note: 'Bottom-up: seed the base cases fib(0) = 0 and fib(1) = 1, then fill left to right so dependencies are always ready.', panels: view(t, 'table[k]', n >= 1 ? { 0: 'done', 1: 'done' } : { 0: 'done' }), vars: { n } });
    for (let k = 2; k <= n; k++) {
      t[k] = (t[k - 1] as number) + (t[k - 2] as number);
      rec.write();
      rec.frame({ line: 'table', note: `table[${k}] = table[${k - 1}] + table[${k - 2}] = ${t[k]}. No recursion, just one addition.`, panels: view(t, 'table[k]', { [k]: 'active', [k - 1]: 'compare', [k - 2]: 'compare' }), vars: { k } });
    }
    rec.frame({ line: 'done', note: `fib(${n}) = ${t[n]}. Both cached versions agree (${viaMemo}).`, panels: view(t, 'table[k]', { [n]: 'done' }), vars: { answer: t[n] as number } });
    return t[n];
  },
  reference({ n }) { let a = 0; let b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; },
};
