import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { arrP } from './viz';

// ---------- Bitmask DP: travelling salesman ----------
const INF = 1e9;
const sh = (v: number) => (v >= INF ? '\u221e' : v);
export const bitmaskTsp: AlgoDef<{ d: number[][] }> = {
  id: 'dp-bitmask',
  title: 'Bitmask DP: Travelling Salesman',
  summary: 'Encode "which cities are already visited" as the bits of an integer. dp[mask][j] is the cheapest way to start at city 0, visit exactly the cities in mask and end at j; the answer closes the loop back to 0.',
  intuition: 'Brute force tries all n! orders, but the future of a route depends only on WHICH cities are visited and where you stand, not on the order you visited them in. That is 2^n subsets times n end cities, each filled in O(n): O(n^2 * 2^n), which is far smaller than n! for n around 15 to 20.',
  invariant: 'dp[mask][j] (bit j set in mask, bit 0 always set) is the minimum cost of a path that starts at 0, visits exactly the cities in mask and ends at j.',
  traps: [
    'Fill masks in increasing numeric order: every predecessor mask (mask without bit j) is numerically smaller, so it is ready.',
    'Use a large sentinel for unreachable states, but not so large that adding two of them overflows.',
    'The base state is dp[1][0] = 0 (only city 0 visited, standing on it).',
    'Remember the return leg: the answer is min over j of dp[full][j] + dist[j][0] for a closed tour.',
  ],
  variations: ['Shortest Hamiltonian path (no return leg).', 'Shortest Path Visiting All Nodes (BFS over (node, mask) states).', 'Subset DP for partitioning work (assign tasks to workers, minimum cost).'],
  problems: [{ n: 847, title: 'Shortest Path Visiting All Nodes' }, { n: 943, title: 'Find the Shortest Superstring' }, { n: 1879, title: 'Minimum XOR Sum of Two Arrays' }],
  complexity: { time: 'O(n^2 * 2^n)', space: 'O(n * 2^n)', why: '2^n masks times n end cities, each computed from up to n predecessors.' },
  code: [
    { key: 'init', text: 'dp[1][0] = 0;                 // only city 0 visited, standing at 0' },
    { key: 'state', text: 'for (mask = 1; mask < 2^n; mask += 2)          // bit 0 always set' },
    { key: 'trans', text: '  for j in mask, j != 0: dp[mask][j] = min over i in mask\\{j} of dp[mask ^ (1 << j)][i] + d[i][j]' },
    { key: 'close', text: 'answer = min over j of dp[full][j] + d[j][0];' },
  ],
  presets: [
    { label: 'Small tour: 4 cities', input: { d: [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]] } },
    { label: 'What if there are only 2 cities?', input: { d: [[0, 7], [3, 0]] } },
    { label: 'What if there are 5 cities? Orders explode, states do not', input: { d: [[0, 2, 9, 10, 7], [1, 0, 6, 4, 3], [15, 7, 0, 8, 3], [6, 3, 12, 0, 11], [9, 7, 5, 6, 0]] } },
  ],
  random: (rng) => { const n = randInt(rng, 2, 5); return { d: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : randInt(rng, 1, 9)))) }; },
  format: (i) => i.d.map((r) => r.join(' ')).join(' / '),
  run({ d }, rec) {
    const n = d.length, full = (1 << n) - 1;
    const masks: number[] = [];
    for (let m = 1; m <= full; m += 2) masks.push(m);
    const dp = masks.map(() => new Array<number>(n).fill(INF));
    const rowOf = (m: number) => masks.indexOf(m);
    const view = (marks: Record<string, Mark> = {}) => [{ kind: 'table' as const, title: 'Cheapest trip from city 0 that visits exactly the cities in each row (1 = visited), ending at the column city', rowLabels: masks.map((m) => m.toString(2).padStart(n, '0')), colLabels: Array.from({ length: n }, (_, j) => `end ${j}`), cells: dp.map((r) => r.map(sh)), marks }];
    dp[0][0] = 0;
    rec.frame({ line: 'init', note: `Each row is a set of visited cities written in binary (a 1 means visited; the rightmost digit is city 0). We start at city 0 having visited only it, which costs 0. There are ${masks.length * n} combinations to fill, not every possible order of visiting.`, panels: view({ '0,0': 'found' }), vars: { n, states: masks.length * n } });
    for (const mask of masks) {
      for (let j = 1; j < n; j++) {
        if (!(mask & (1 << j))) continue;
        const prev = mask ^ (1 << j);
        let best = INF, from = -1;
        for (let i = 0; i < n; i++) {
          if (!(prev & (1 << i))) continue;
          rec.compare();
          const v = dp[rowOf(prev)][i] + d[i][j];
          if (v < best) { best = v; from = i; }
        }
        dp[rowOf(mask)][j] = best; rec.write();
        const marks: Record<string, Mark> = { [`${rowOf(mask)},${j}`]: 'active' };
        if (from >= 0) marks[`${rowOf(prev)},${from}`] = 'compare';
        rec.frame({ line: 'trans', note: best >= INF ? `This set of cities cannot end at city ${j}.` : `To end at city ${j} after visiting this set, the cheapest last hop comes from city ${from}: the earlier trip cost ${dp[rowOf(prev)][from]}, plus ${d[from][j]} for the hop, makes ${best}. The marked cell is the smaller trip it builds on; the order of the earlier cities no longer matters, only which ones were visited.`, panels: view(marks), vars: { mask, j, value: sh(best) } });
      }
    }
    let ans = INF, last = -1;
    for (let j = 0; j < n; j++) { if (j === 0 && n > 1) continue; const v = dp[rowOf(full)][j] + d[j][0]; rec.compare(); if (v < ans) { ans = v; last = j; } }
    if (n === 1) ans = 0;
    const marks: Record<string, Mark> = last >= 0 ? { [`${rowOf(full)},${last}`]: 'found' } : {};
    rec.frame({ line: 'close', note: `All cities visited (mask ${full.toString(2)}). Add the cost of returning home to city 0 from each possible last city; the best round trip costs ${ans}${last >= 0 ? `, with city ${last} visited last` : ''}. We filled ${masks.length * n} cells, whereas trying every visiting order would mean ${Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 1).reduce((a, b) => a * b, 1)} full routes, and that gap becomes enormous with more cities.`, panels: view(marks), vars: { answer: ans } });
    return ans;
  },
  reference({ d }) {
    const n = d.length;
    const rest = Array.from({ length: n - 1 }, (_, i) => i + 1);
    let best = INF;
    const go = (path: number[], used: boolean[]) => {
      if (path.length === rest.length) { let c = d[0][path[0]]; for (let i = 0; i + 1 < path.length; i++) c += d[path[i]][path[i + 1]]; c += d[path[path.length - 1]][0]; best = Math.min(best, c); return; }
      for (const x of rest) if (!used[x]) { used[x] = true; go([...path, x], used); used[x] = false; }
    };
    if (n === 1) return 0;
    go([], new Array(n).fill(false));
    return best;
  },
};

// ---------- Digit DP ----------
export const digitDp: AlgoDef<{ n: number; s: number }> = {
  id: 'dp-digit',
  title: 'Digit DP: Count Numbers up to N with Digit Sum S',
  summary: 'Build numbers digit by digit from the most significant side. A "tight" flag tracks whether the prefix still equals N prefix (so the next digit is capped); once the prefix is smaller, the rest is free and the answer depends only on (position, sum so far), which memoises.',
  intuition: 'Counting 0..N one by one is too slow when N is 10^18, but the numbers share structure: once a prefix is strictly below N, every completion is allowed, and how many completions give the target depends only on how many digits remain and the sum already used. Only the single path hugging N (tight) needs special handling.',
  invariant: 'f(pos, sum, tight) counts completions of the remaining digits so that the final digit sum equals S and the number stays <= N; non-tight states depend only on (pos, sum).',
  traps: [
    'Cap the digit at N[pos] only while tight, and stay tight only if you pick exactly that cap.',
    'Memoise only non-tight states; a tight state is visited once per position and its answer depends on N.',
    'Leading zeros add 0 to the sum so they are harmless here; for properties like "distinct digits" you need a started flag too.',
    'Count 0 correctly: with S = 0 only the number 0 qualifies, and counting [L, R] is count(R) - count(L - 1).',
  ],
  variations: ['Count numbers in [L, R]: count(R) - count(L - 1).', 'Numbers with no repeated digits needs a bitmask of used digits and a started flag.', 'Count numbers divisible by k: state is (pos, remainder, tight).'],
  problems: [{ n: 233, title: 'Number of Digit One' }, { n: 2376, title: 'Count Special Integers' }, { n: 902, title: 'Numbers At Most N Given Digit Set' }, { n: 2719, title: 'Count of Integers' }],
  complexity: { time: 'O(digits * maxSum * 10)', space: 'O(digits * maxSum)', why: 'There are digits x sum states (plus one tight state per position), each trying 10 digits.' },
  code: [
    { key: 'enter', text: 'f(pos, sum, tight): if (sum > S) return 0; if (pos === len) return sum === S ? 1 : 0;' },
    { key: 'memo', text: 'if (!tight && memo[pos][sum] known) return it;' },
    { key: 'loop', text: 'for (d = 0; d <= (tight ? digit[pos] : 9); d++) total += f(pos + 1, sum + d, tight && d === digit[pos]);' },
    { key: 'store', text: 'if (!tight) memo[pos][sum] = total; return total;' },
  ],
  presets: [
    { label: 'Count numbers up to 99 whose digits add to 9', input: { n: 99, s: 9 } },
    { label: 'What if the limit is not all nines? Up to 250, digits add to 7', input: { n: 250, s: 7 } },
    { label: 'Only the number 0 qualifies', input: { n: 0, s: 0 } },
    { label: 'What if the digit sum is impossible?', input: { n: 99, s: 25 } },
  ],
  random: (rng) => ({ n: randInt(rng, 0, 999), s: randInt(rng, 0, 14) }),
  format: (i) => `N=${i.n}, S=${i.s}`,
  run({ n, s }, rec) {
    const digs = String(n).split('').map(Number);
    const len = digs.length;
    const memo = new Map<string, number>();
    let hits = 0, computed = 0;
    const view = (pos: number, sum: number, mk: Record<string, Mark> = {}) => {
      const cells = Array.from({ length: len }, (_, p) => Array.from({ length: s + 1 }, (_, q) => (memo.has(`${p},${q}`) ? memo.get(`${p},${q}`)! : '')));
      return [
        arrP(digs, { [Math.min(pos, len - 1)]: 'active' }, [], `Digits of ${n} (the highlighted one is being chosen)`),
        { kind: 'table' as const, title: 'Saved answers: how many ways to finish from this digit position, given the digit sum so far', rowLabels: digs.map((_, i) => `pos ${i}`), colLabels: Array.from({ length: s + 1 }, (_, i) => i), cells, marks: { ...mk, [`${Math.min(pos, len - 1)},${Math.min(sum, s)}`]: 'active' as Mark } },
      ];
    };
    const f = (pos: number, sum: number, tight: boolean): number => {
      if (sum > s) return 0;
      if (pos === len) return sum === s ? 1 : 0;
      const k = `${pos},${sum}`;
      if (!tight && memo.has(k)) { hits++; return memo.get(k)!; }
      computed++;
      rec.frame({ line: tight ? 'loop' : 'enter', note: tight ? `So far the number matches the limit exactly, so this digit cannot go above ${digs[pos]} or the number would be too big.` : `The number is already below the limit, so any digit 0 to 9 is allowed here. We have not seen this situation before, so we work it out.`, panels: view(pos, sum), vars: { pos, sum, tight } });
      let total = 0;
      const cap = tight ? digs[pos] : 9;
      for (let d = 0; d <= cap; d++) { rec.compare(); total += f(pos + 1, sum + d, tight && d === cap); }
      if (!tight) { memo.set(k, total); rec.write(); }
      rec.frame({ line: 'store', note: tight ? `Hugging the limit at this digit gives ${total} valid numbers. It is not saved, because it only happens once.` : `This situation gives ${total} valid numbers. We save it, so any other prefix that reaches the same spot with the same digit sum can reuse it (${hits} reuses so far).`, panels: view(pos, sum, { [`${pos},${Math.min(sum, s)}`]: 'found' }), vars: { pos, sum, total } });
      return total;
    };
    const res = f(0, 0, true);
    rec.frame({ line: 'store', note: `${res} number${res === 1 ? '' : 's'} in [0, ${n}] have digit sum ${s}. Only ${computed} situations were worked out and ${hits} answers were reused, instead of checking all ${n + 1} numbers one by one.`, panels: view(0, 0), vars: { answer: res, computed, hits } });
    return res;
  },
  reference({ n, s }) {
    let c = 0;
    for (let x = 0; x <= n; x++) if (String(x).split('').reduce((a, ch) => a + Number(ch), 0) === s) c++;
    return c;
  },
};
