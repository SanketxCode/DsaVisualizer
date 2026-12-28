import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { prices: number[] }

export const stock: AlgoDef<In> = {
  id: 'dp-stock',
  title: 'Stock with Cooldown (state machine)',
  summary: 'Maximise profit from unlimited trades where you must wait one day after selling. A three-state DP per day.',
  intuition: 'Each day you are in exactly one state: holding a share, just sold today (cooling down), or free to buy. Each state has a small set of legal predecessors, so one pass of three variables suffices.',
  invariant: 'After day d: hold = best profit ending the day owning a share; sold = best profit if a share was sold today; free = best profit owning nothing and allowed to buy tomorrow.',
  traps: [
    'Selling is only legal from hold, and the next day you cannot buy: sold feeds free, never hold.',
    'hold starts at minus infinity (you own nothing before day 0), not 0.',
    'The answer is max(free, sold) at the end, never hold: unsold shares are worth nothing.',
    'Without the cooldown it collapses to summing every positive day-to-day rise (LC 122).',
  ],
  variations: ['At most k transactions (LC 188) adds a transaction-count dimension.', 'With a transaction fee: subtract the fee when selling.', 'One transaction: track the running minimum (LC 121).'],
  problems: [{ n: 121, title: 'Best Time to Buy and Sell Stock' }, { n: 122, title: 'Best Time to Buy and Sell Stock II' }, { n: 309, title: 'Best Time to Buy and Sell Stock with Cooldown' }],
  complexity: { time: 'O(n)', space: 'O(1) (the table is kept only for display)', why: 'Three constant-time updates per day.' },
  code: [
    { key: 'init', text: 'hold = -inf; sold = -inf; free = 0;' },
    { key: 'loop', text: 'for p of prices:' },
    { key: 'next', text: '  newHold = max(hold, free - p); newSold = hold + p; newFree = max(free, sold);' },
    { key: 'done', text: 'return max(free, sold);' },
  ],
  presets: [
    { label: 'What if we must rest a day after selling? 1 2 3 0 2', input: { prices: [1, 2, 3, 0, 2] } },
    { label: 'What if prices only fall?', input: { prices: [5, 4, 3, 2] } },
    { label: 'What if prices zig-zag? (the rest day hurts)', input: { prices: [1, 5, 1, 5, 1, 5] } },
  ],
  random: (rng) => ({ prices: Array.from({ length: randInt(rng, 1, 8) }, () => randInt(rng, 0, 9)) }),
  format: (i) => i.prices.join(' '),
  parse: (t) => { const prices = parseNumbers(t, 1, 10, 0, 99); return prices ? { prices } : null; },
  run({ prices }, rec) {
    const NEG = -Infinity;
    let hold = NEG;
    let sold = NEG;
    let free = 0;
    const rows: number[][] = [[], [], []];
    const show = (x: number) => (x === NEG ? '-' : x);
    const view = (day: number) => [{
      kind: 'table' as const, title: 'Best profit at the end of each day, by situation (- = cannot be here)',
      rowLabels: ['holding a share', 'just sold (resting)', 'free to buy'], colLabels: prices.map((p, d) => `d${d} $${p}`),
      cells: rows.map((r) => prices.map((_, d) => (d < r.length ? show(r[d]) : ''))), marks: day >= 0 ? { [`0,${day}`]: 'active' as const, [`1,${day}`]: 'active' as const, [`2,${day}`]: 'active' as const } : {},
    }];
    rec.frame({ line: 'init', note: 'Each day we are in one of three situations: holding a share, just sold (resting for a day), or free to buy. Before day 0 we are free with 0 profit.', panels: view(-1), vars: { free } });
    prices.forEach((p, d) => {
      rec.compare(2);
      const nh = Math.max(hold, free - p);
      const ns = hold + p;
      const nf = Math.max(free, sold);
      hold = nh; sold = ns; free = nf;
      rows[0].push(hold); rows[1].push(sold); rows[2].push(free);
      rec.write(3);
      rec.frame({ line: 'next', note: `Day ${d}, price ${p}. Holding a share: best is ${show(hold)} (keep yesterday's share or buy today). Just sold: ${show(sold)} (we sold the share we held at today's price). Free to buy: ${show(free)} (stay free, or come back from the rest day). Each cell only looks at yesterday's column.`, panels: view(d), vars: { day: d, hold: hold === NEG ? null : hold, sold: sold === NEG ? null : sold, free } });
    });
    const ans = Math.max(free, sold);
    rec.frame({ line: 'done', note: `Best profit is ${ans} over ${prices.length} day${prices.length === 1 ? '' : 's'}, using just three numbers per day. Ending while still holding a share is never better, so we only compare the situations where we own nothing.`, panels: view(-1), vars: { answer: ans } });
    return ans;
  },
  reference({ prices }) {
    const go = (d: number, holding: boolean, cool: boolean): number => {
      if (d >= prices.length) return 0;
      let best = go(d + 1, holding, false);
      if (holding) best = Math.max(best, prices[d] + go(d + 1, false, true));
      else if (!cool) best = Math.max(best, -prices[d] + go(d + 1, true, false));
      return best;
    };
    return go(0, false, false);
  },
};
