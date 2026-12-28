import type { AlgoDef, Mark, Panel } from '../engine/types';
import { CallTree } from './viz';
import { randInt } from '../engine/record';

interface In { n: number }

export const fibonacci: AlgoDef<In> = {
  id: 'dp-fibonacci',
  title: 'Fibonacci: why remembering answers matters',
  layout: 'columns',
  summary: 'See how plain recursion asks the same question over and over, how a notebook (memoisation) removes the repeats, and how a table avoids recursion altogether.',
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
  presets: [{ label: 'Small: n = 5', input: { n: 5 } }, { label: 'Overlapping subproblems: n = 6', input: { n: 6 } }, { label: 'Explosion in numbers: n = 12', input: { n: 12 } }, { label: 'Just a starting value: n = 1', input: { n: 1 } }],
  random: (rng) => ({ n: randInt(rng, 0, 12) }),
  format: (i) => `n=${i.n}`,
  parse: (t) => { const n = Number(t.replace(/\D/g, '')); return t.trim() !== '' && n >= 0 && n <= 14 ? { n } : null; },
  run({ n }, rec) {
    const m = Math.min(n, 6); // the call tree is drawn for at most fib(6) so it stays readable
    const lab = (k: number) => `fib(${k})`;
    const perN: number[] = [];
    const cnt = (k: number): number => (k < 2 ? 1 : 1 + cnt(k - 1) + cnt(k - 2));
    for (let k = 0; k <= n; k++) perN.push(cnt(k));
    const counts = Array(m + 1).fill(0);
    const countsP = (title: string) => ({ kind: 'array' as const, title, items: counts.map((x) => (x === 0 ? '-' : x + 'x')), marks: Object.fromEntries(counts.map((x, k) => [k, x > 1 ? 'swap' : x === 1 ? 'done' : 'dim'])) as Record<number, Mark> });

    // Phase 1: plain recursion, watch the same question get asked again and again
    const tree = new CallTree();
    let calls = 0;
    const plain = (k: number, parent: number | null): number => {
      const id = tree.add(parent, lab(k));
      calls++;
      counts[k]++;
      tree.focus(id);
      const repeat = counts[k] > 1;
      if (repeat) tree.mark(id, 'swap');
      rec.frame({ line: 'naive', note: repeat ? `${lab(k)} again! This exact question was already answered earlier in the tree, but plain recursion has no memory, so it works it out from scratch (${counts[k]} times now).` : `Going down: to know ${lab(k)} we have to ask for ${k < 2 ? 'nothing, it is a starting value' : lab(k - 1) + ' and ' + lab(k - 2)}.`, panels: [tree.panel('Plain recursion: every call that happens'), countsP('How many times each fib(k) is computed')], vars: { calls } });
      const v = k < 2 ? k : plain(k - 1, id) + plain(k - 2, id);
      if (!repeat) tree.mark(id, 'done');
      return v;
    };
    plain(m, null);
    rec.frame({ line: 'naive', note: `Plain recursion made ${calls} calls to answer only ${m + 1} different questions. Red boxes are wasted repeats, and the waste roughly multiplies by 1.6 for every step up in n${n > m ? ` (fib(${n}) would need ${perN[n]} calls)` : ''}.`, panels: [tree.panel('Plain recursion: every call that happens'), countsP('How many times each fib(k) is computed')], vars: { calls, naiveCalls: perN[n] } });

    // Phase 2: same recursion but remembering answers
    const t2 = new CallTree();
    const memo: (number | null)[] = Array(m + 1).fill(null);
    const view = (arr: (number | null)[], title: string, marks: Record<number, Mark>): Panel => ({ kind: 'array', title, items: arr.map((x) => (x === null ? '?' : x)), marks });
    let mcalls = 0;
    let hits = 0;
    const go = (k: number, parent: number | null): number => {
      const id = t2.add(parent, lab(k));
      mcalls++;
      t2.focus(id);
      if (memo[k] !== null) {
        hits++;
        t2.mark(id, 'dim');
        rec.frame({ line: 'hit', note: `${lab(k)} is already in the notebook (${memo[k]}), so we just read it. No new questions below it: a whole branch of the tree is skipped.`, panels: [t2.panel('With a notebook (memo): calls that happen'), view(memo, 'Notebook: answer for each fib(k), ? = not known yet', { [k]: 'found' })], vars: { calls: mcalls, cacheHits: hits } });
        return memo[k]!;
      }
      const v = k < 2 ? k : go(k - 1, id) + go(k - 2, id);
      memo[k] = v;
      rec.write();
      t2.mark(id, 'done');
      rec.frame({ line: 'memo', note: k < 2 ? `${lab(k)} is a starting value: ${v}. Write it in the notebook.` : `Both answers are back, so ${lab(k)} = ${v}. Write it in the notebook so nobody ever has to compute it again.`, panels: [t2.panel('With a notebook (memo): calls that happen'), view(memo, 'Notebook: answer for each fib(k), ? = not known yet', { [k]: 'active' })], vars: { calls: mcalls, cacheHits: hits } });
      return v;
    };
    go(m, null);
    rec.frame({ line: 'memo', note: `With a notebook the tree shrinks from ${calls} calls to ${mcalls} (${hits} lookups instead of recomputing). Each different question is answered exactly once.`, panels: [t2.panel('With a notebook (memo): calls that happen'), view(memo, 'Notebook', { [m]: 'done' })], vars: { calls: mcalls, cacheHits: hits } });

    // Phase 3: skip the recursion, fill the answers in order
    const t: (number | null)[] = Array(n + 1).fill(null);
    t[0] = 0;
    if (n >= 1) t[1] = 1;
    rec.frame({ line: 'table', note: 'Even simpler: we know which answers are needed, so fill them in order from the smallest. Start with the two starting values, fib(0) = 0 and fib(1) = 1.', panels: [view(t, 'Each cell = fib(k), filled left to right', n >= 1 ? { 0: 'done', 1: 'done' } : { 0: 'done' })], vars: { n } });
    for (let k = 2; k <= n; k++) {
      t[k] = (t[k - 1] as number) + (t[k - 2] as number);
      rec.write();
      rec.frame({ line: 'table', note: `To fill this cell we only need the two cells just before it (${t[k - 2]} and ${t[k - 1]}), and both are already filled. So nothing is computed twice: ${t[k - 2]} + ${t[k - 1]} = ${t[k]}.`, panels: [view(t, 'Each cell = fib(k), filled left to right', { [k]: 'active', [k - 1]: 'compare', [k - 2]: 'compare' })], vars: { k } });
    }
    rec.frame({ line: 'done', note: `fib(${n}) = ${t[n]}. The table needed ${Math.max(n - 1, 0)} additions, while plain recursion needs ${perN[n]} calls for the same answer.`, panels: [view(t, 'Each cell = fib(k), filled left to right', { [n]: 'done' })], vars: { answer: t[n] as number } });
    return t[n];
  },
  reference({ n }) { let a = 0; let b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; },
};
