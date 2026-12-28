import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { n: number }

export const climbingStairs: AlgoDef<In> = {
  id: 'dp-climbing-stairs',
  title: 'Climbing Stairs',
  summary: 'Count the ways to reach step n taking 1 or 2 steps at a time.',
  intuition: 'The last move onto step i came either from step i-1 (a 1-step) or from step i-2 (a 2-step). Those two groups of paths do not overlap, so the counts simply add.',
  invariant: 'dp[i] is the number of distinct ways to stand on step i, starting from the ground (step 0).',
  traps: [
    'dp[0] = 1, not 0: there is exactly one way to be at the start, which is to do nothing.',
    'The answer is dp[n], so allocate n + 1 cells; n = 1 must not read dp[-1].',
    'It is Fibonacci shifted by one, so only two variables are needed.',
    'Counts grow like Fibonacci; for large n they overflow 32-bit integers.',
  ],
  variations: ['Allow steps of 1, 2 or 3 (tribonacci).', 'Min cost climbing stairs (add per-step costs).', 'Some steps are broken (set dp[i] = 0).'],
  problems: [{ n: 70, title: 'Climbing Stairs' }, { n: 746, title: 'Min Cost Climbing Stairs' }],
  complexity: { time: 'O(n)', space: 'O(n), O(1) with two variables', why: 'Each step is computed once from its two predecessors.' },
  code: [
    { key: 'init', text: 'dp[0] = 1; dp[1] = 1;' },
    { key: 'loop', text: 'for i in 2..n:' },
    { key: 'step', text: '  dp[i] = dp[i-1] + dp[i-2];' },
    { key: 'done', text: 'return dp[n];' },
  ],
  presets: [{ label: 'Small staircase: 5 steps', input: { n: 5 } }, { label: 'What if there is just 1 step?', input: { n: 1 } }, { label: 'What if the staircase is long? 12 steps', input: { n: 12 } }, { label: 'Two steps', input: { n: 2 } }],
  random: (rng) => ({ n: randInt(rng, 1, 12) }),
  format: (i) => `n=${i.n}`,
  parse: (t) => { const n = Number(t.replace(/\D/g, '')); return n >= 1 && n <= 15 ? { n } : null; },
  run({ n }, rec) {
    const dp: (number | null)[] = Array(n + 1).fill(null);
    const view = (marks: Record<number, 'active' | 'compare' | 'done'>) => [{ kind: 'array' as const, title: 'Number of different ways to reach each step', items: dp.map((x) => (x === null ? '?' : x)), marks }];
    dp[0] = 1;
    dp[1] = 1;
    rec.frame({ line: 'init', note: 'There is one way to stand on the ground (do nothing) and one way to reach step 1 (a single small step). Every later step is built from these.', panels: view({ 0: 'done', 1: 'done' }), vars: { n } });
    for (let i = 2; i <= n; i++) {
      dp[i] = (dp[i - 1] as number) + (dp[i - 2] as number);
      rec.write();
      rec.frame({ line: 'step', note: `The last move into step ${i} is either one step up from step ${i - 1} (${dp[i - 1]} ways to get there) or two steps up from step ${i - 2} (${dp[i - 2]} ways). Those two cells are already filled, so we just add them: ${dp[i]}.`, panels: view({ [i]: 'active', [i - 1]: 'compare', [i - 2]: 'compare' }), vars: { i } });
    }
    rec.frame({ line: 'done', note: `There are ${dp[n]} ways to climb ${n} steps. We filled just ${n + 1} cells; listing every sequence of moves one by one would mean writing out all ${dp[n]} of them, and that number grows fast as the staircase gets longer.`, panels: view({ [n]: 'done' }), vars: { answer: dp[n] as number } });
    return dp[n];
  },
  reference({ n }) { const go = (k: number): number => (k < 0 ? 0 : k === 0 ? 1 : go(k - 1) + go(k - 2)); return go(n); },
};
