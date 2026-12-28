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
    { label: 'What if greedy? Coins 1,3,4 make 6', input: { coins: [1, 3, 4], amount: 6 } },
    { label: 'Normal: coins 1,2,5 make 11', input: { coins: [1, 2, 5], amount: 11 } },
    { label: 'What if impossible? Only coin 2, make 3', input: { coins: [2], amount: 3 } },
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
    const view = (marks: Record<number, 'active' | 'compare' | 'done' | 'found' | 'dim'>) => [{ kind: 'array' as const, title: 'Fewest coins needed to make each amount (\u221e = impossible)', items: dp.map((x) => (x === INF ? '\u221e' : x)), marks }];
    rec.frame({ line: 'init', note: `We build the answer from small amounts up. Amount 0 needs zero coins, and everything else is unknown for now. Coins available: ${coins.join(', ')}.`, panels: view({ 0: 'done' }), vars: { amount } });
    let lookups = 0;
    for (let a = 1; a <= amount; a++) {
      const marks: Record<number, 'active' | 'compare' | 'done' | 'found' | 'dim'> = { [a]: 'active' };
      let bestCoin = -1;
      for (const c of coins) {
        rec.compare();
        if (c <= a) lookups++;
        if (c <= a && dp[a - c] !== INF) {
          marks[a - c] = 'compare';
          if (dp[a - c] + 1 < dp[a]) { dp[a] = dp[a - c] + 1; bestCoin = c; }
        }
      }
      rec.write();
      const opts = coins.filter((c) => c <= a && dp[a - c] !== INF).map((c) => `${c} (leaves ${a - c}, which needs ${dp[a - c]})`);
      if (dp[a] === INF) rec.frame({ line: 'unreach', note: `For amount ${a}, no coin leaves an amount we can make, so ${a} is impossible with these coins.`, panels: view(marks), vars: { a } });
      else rec.frame({ line: 'try', note: `To make ${a}, try each coin as the last one: ${opts.join(', ')}. The best is coin ${bestCoin}, so ${a} needs ${dp[a]} coin${dp[a] === 1 ? '' : 's'}. We only look at amounts already filled in.`, panels: view({ ...marks, [a]: 'found' }), vars: { a, coin: bestCoin } });
    }
    const ans = dp[amount] === INF ? -1 : dp[amount];
    let rem = amount;
    let gc = 0;
    for (const c of [...coins].sort((x, y) => y - x)) { const k = Math.floor(rem / c); gc += k; rem -= k * c; }
    const greedy = rem === 0 ? gc : -1;
    rec.frame({ line: 'done', note: ans === -1 ? `Amount ${amount} cannot be formed with these coins.` : `The fewest coins for ${amount} is ${ans}. We filled ${amount} cells (${lookups} lookups) instead of trying every possible combination of coins.${greedy !== ans ? ` Taking the biggest coin each time would have given ${greedy === -1 ? 'no answer' : greedy + ' coins'}, so greedy is not safe here.` : ''}`, panels: view({ [amount]: ans === -1 ? 'active' : 'done' }), vars: { answer: ans } });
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
