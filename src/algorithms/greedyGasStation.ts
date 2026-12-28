import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { gas: number[]; cost: number[] }

export const greedyGasStation: AlgoDef<In> = {
  id: 'greedy-gas-station',
  title: 'Gas Station',
  summary: 'One pass: if the tank goes negative, no start up to here works, so restart from the next station.',
  intuition: 'If you start at s and first run dry at station f, then starting at any station between s and f fails too (they would arrive at f with even less fuel). So the next candidate is f + 1. And if total gas is at least total cost, the last surviving candidate must complete the circle.',
  invariant: 'No start in [0..start) can finish the circuit, and the tank holds the fuel you would have starting from start and reaching i.',
  traps: [
    'Check total gas >= total cost separately; the final tank only covers the part after start, not the wrapped part before it.',
    'Reset the tank to 0 and move start to i + 1 (not i) when the tank goes negative.',
    'Work with net[i] = gas[i] - cost[i]; the problem is about prefix sums of the net array.',
    'If several starts are valid (possible with zero net), this solution returns the smallest one.',
  ],
  variations: ['Return all valid starting stations.', 'Minimum initial energy / health (same prefix sum reasoning).', 'Circular array maximum subarray.'],
  problems: [{ n: 134, title: 'Gas Station' }, { n: 2272, title: 'Substring With Largest Variance' }, { n: 918, title: 'Maximum Sum Circular Subarray' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'A single pass with a few running totals.' },
  code: [
    { key: 'init', text: 'let tank = 0, total = 0, start = 0;' },
    { key: 'net', text: 'for (i...) { net = gas[i] - cost[i]; tank += net; total += net;' },
    { key: 'reset', text: '  if (tank < 0) { start = i + 1; tank = 0; } }' },
    { key: 'done', text: 'return total >= 0 ? start : -1;' },
  ],
  presets: [
    { label: 'Classic: the tank runs dry, so skip ahead', input: { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] } },
    { label: 'What if there is not enough gas?', input: { gas: [2, 3, 4], cost: [3, 4, 3] } },
    { label: 'What if station 0 already works?', input: { gas: [5, 1, 2], cost: [4, 2, 2] } },
    { label: 'What if fuel exactly matches the cost everywhere?', input: { gas: [1, 1], cost: [1, 1] } },
  ],
  random: (rng) => { const n = randInt(rng, 2, 8); return { gas: Array.from({ length: n }, () => randInt(rng, 0, 5)), cost: Array.from({ length: n }, () => randInt(rng, 0, 5)) }; },
  format: (i) => `gas ${i.gas.join(' ')} | cost ${i.cost.join(' ')}`,
  run({ gas, cost }, rec) {
    const n = gas.length; let tank = 0; let total = 0; let start = 0;
    const net = gas.map((g, k) => g - cost[k]);
    const view = (i: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'Fuel you can take at each station', items: [...gas], marks },
      { kind: 'array' as const, title: 'Fuel needed to reach the next station', items: [...cost], marks },
      { kind: 'array' as const, title: 'Net fuel gained or lost at each station (red = loses fuel)', items: [...net], marks: { ...Object.fromEntries(net.map((v, k) => [k, v < 0 ? 'swap' : 'visited'])), ...marks } as Record<number, Mark>, pointers: [{ name: 'now', index: Math.min(i, n - 1) }, { name: 'trip starts', index: Math.min(start, n - 1) }] },
    ];
    rec.frame({ line: 'init', note: 'Pretend the trip starts at station 0 with an empty tank, and drive forward, keeping track of the fuel in the tank.', panels: view(0), vars: { tank, total, start } });
    for (let i = 0; i < n; i++) {
      tank += net[i]; total += net[i]; rec.compare();
      rec.frame({ line: 'net', note: `At station ${i} we fill ${gas[i]} and spend ${cost[i]} to reach the next one, a net change of ${net[i]}. The tank now holds ${tank}.`, panels: view(i, { [i]: 'active' }), vars: { i, tank, total, start } });
      if (tank < 0) {
        start = i + 1; tank = 0;
        rec.frame({ line: 'reset', note: `The tank ran dry. Any start between our old start and here would have arrived with even less fuel, so none of them can work either. Skip them all and restart from station ${i + 1}.`, panels: view(i, { [i]: 'swap' }), vars: { i, tank, start } });
      }
    }
    const ans = total >= 0 ? start : -1;
    rec.frame({ line: 'done', note: total >= 0 ? `Across the whole circle there is ${total} more fuel than needed, so a full lap is possible, and starting at station ${start} works. We drove around just once (${n} stops) instead of trying all ${n} starting points around the whole circle.` : `Overall the stations give ${-total} less fuel than the trip burns, so no starting point can make it.`, panels: view(n - 1, ans >= 0 ? { [ans]: 'found' } : {}), vars: { total, start } });
    return ans;
  },
  reference({ gas, cost }) {
    const n = gas.length;
    for (let s = 0; s < n; s++) { let t = 0; let ok = true; for (let k = 0; k < n; k++) { const i = (s + k) % n; t += gas[i] - cost[i]; if (t < 0) { ok = false; break; } } if (ok) return s; }
    return -1;
  },
};
