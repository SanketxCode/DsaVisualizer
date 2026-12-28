import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { coins: number[]; amount: number }

export const coinChange: AlgoDef<In> = {
  id: 'dp-coin-change',
  title: 'Coin Change (fewest coins)',
  summary: 'Find the minimum number of coins that sum to an amount, or -1 if impossible.',
  intuition: 'To make amount a, the last coin you add is some coin c, leaving a - c to be made optimally. Try every coin and keep the cheapest, building up from amount 0.',
  invariant: 'dp[a] is the fewest coins summing exactly to a, or infinity if no combination works.',
  traps: [
    'Greedy (largest coin first) fails: coins [1, 3, 4], amount 6 gives 4+1+1 = 3 coins greedily but 3+3 = 2 is optimal.',
    'Initialise dp with infinity (not 0) except dp[0] = 0, and skip a - c when dp[a - c] is infinity.',
    'Return -1, not infinity, when dp[amount] is still unreachable.',
    'This counts minimum coins; counting combinations (LC 518) needs coins in the outer loop to avoid counting orderings.',
  ],
  variations: ['Count the number of combinations (coin change II).', 'BFS over amounts gives the same answer level by level.', 'Unbounded knapsack with value 1 per item.'],
  problems: [{ n: 322, title: 'Coin Change' }, { n: 518, title: 'Coin Change II' }, { n: 279, title: 'Perfect Squares' }],
  complexity: { time: 'O(amount * coins)', space: 'O(amount)', why: 'Each amount tries each coin once.' },
  code: [
    { key: 'init', text: 'dp = [0, inf, inf, ... ]  // length amount + 1' },
    { key: 'loop', text: 'for a in 1..amount:' },
    { key: 'try', text: '  for c of coins: if (c <= a) dp[a] = min(dp[a], dp[a-c] + 1);' },
    { key: 'unreach', text: '  // dp[a] stays inf when no coin leads to a reachable remainder' },
    { key: 'done', text: 'return dp[amount] === inf ? -1 : dp[amount];' },
  ],
  presets: [
    { label: 'Greedy fails: 1,3,4 -> 6', input: { coins: [1, 3, 4], amount: 6 } },
    { label: '1,2,5 -> 11', input: { coins: [1, 2, 5], amount: 11 } },
    { label: 'Impossible: 2 -> 3', input: { coins: [2], amount: 3 } },
    { label: 'Amount zero', input: { coins: [5, 7], amount: 0 } },
  ],
  random: (rng) => {
    const k = randInt(rng, 1, 3);
    const set = new Set<number>();
    while (set.size < k) set.add(randInt(rng, 1, 7));
    return { coins: [...set], amount: randInt(rng, 0, 14) };
  },
  format: (i) => `coins=[${i.coins}] amount=${i.amount}`,
  run({ coins, amount }, rec) {
    const INF = Infinity;
    const dp: number[] = Array(amount + 1).fill(INF);
    dp[0] = 0;
    const view = (marks: Record<number, 'active' | 'compare' | 'done' | 'found'>) => [{ kind: 'array' as const, title: 'dp[a] = fewest coins for amount a (inf = unreachable)', items: dp.map((x) => (x === INF ? '\u221e' : x)), marks }];
    rec.frame({ line: 'init', note: `Zero coins make amount 0. Every other amount starts unreachable. Coins: [${coins.join(', ')}].`, panels: view({ 0: 'done' }), vars: { amount } });
    for (let a = 1; a <= amount; a++) {
      const marks: Record<number, 'active' | 'compare' | 'done' | 'found'> = { [a]: 'active' };
      let bestCoin = -1;
      for (const c of coins) {
        rec.compare();
        if (c <= a && dp[a - c] !== INF) {
          marks[a - c] = 'compare';
          if (dp[a - c] + 1 < dp[a]) { dp[a] = dp[a - c] + 1; bestCoin = c; }
        }
      }
      rec.write();
      if (dp[a] === INF) rec.frame({ line: 'unreach', note: `No coin leaves a reachable remainder for ${a}, so dp[${a}] stays unreachable.`, panels: view(marks), vars: { a } });
      else rec.frame({ line: 'try', note: `Amount ${a}: best last coin is ${bestCoin}, leaving ${a - bestCoin} (needs ${dp[a - bestCoin]} coins), so dp[${a}] = ${dp[a]}.`, panels: view({ ...marks, [a]: 'found' }), vars: { a, coin: bestCoin } });
    }
    const ans = dp[amount] === INF ? -1 : dp[amount];
    rec.frame({ line: 'done', note: ans === -1 ? `Amount ${amount} cannot be formed, return -1.` : `The fewest coins for ${amount} is ${ans}.`, panels: view({ [amount]: ans === -1 ? 'active' : 'done' }), vars: { answer: ans } });
    return ans;
  },
  reference({ coins, amount }) {
    let level = new Set([0]);
    const seen = new Set([0]);
    for (let steps = 0; level.size; steps++) {
      if (level.has(amount)) return steps;
      const next = new Set<number>();
      for (const x of level) for (const c of coins) { const y = x + c; if (y <= amount && !seen.has(y)) { seen.add(y); next.add(y); } }
      level = next;
    }
    return -1;
  },
};
