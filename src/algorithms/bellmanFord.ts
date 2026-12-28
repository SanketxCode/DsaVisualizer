import type { AlgoDef, Mark } from '../engine/types';
import { INF, graphPanel, nodesN, randEdges, rint, sortObj, toEdges, fmtEdges, type WEdge } from './gutil';

interface In { n: number; edges: WEdge[]; start: string; k: number }

function ref(i: In) {
  const ids = nodesN(i.n).map((x) => x.id);
  const inf = Infinity;
  if (i.k === 0) {
    const d: Record<string, Record<string, number>> = {};
    for (const a of ids) { d[a] = {}; for (const b of ids) d[a][b] = a === b ? 0 : inf; }
    for (const [a, b, w] of i.edges) d[a][b] = Math.min(d[a][b], w);
    for (const m of ids) for (const a of ids) for (const b of ids) if (d[a][m] + d[m][b] < d[a][b]) d[a][b] = d[a][m] + d[m][b];
    for (const v of ids) if (d[i.start][v] < inf && d[v][v] < 0) return { negativeCycle: true, dist: {} };
    return { negativeCycle: false, dist: sortObj(Object.fromEntries(ids.filter((v) => d[i.start][v] < inf).map((v) => [v, d[i.start][v]]))) };
  }
  // best cost using at most k+1 edges: layered DP
  let cur: Record<string, number> = Object.fromEntries(ids.map((v) => [v, v === i.start ? 0 : inf]));
  for (let j = 0; j < i.k + 1; j++) {
    const nxt = { ...cur };
    for (const [a, b, w] of i.edges) nxt[b] = Math.min(nxt[b], cur[a] + w);
    cur = nxt;
  }
  return { negativeCycle: false, dist: sortObj(Object.fromEntries(ids.filter((v) => cur[v] < inf).map((v) => [v, cur[v]]))) };
}

export const bellmanFord: AlgoDef<In> = {
  id: 'graph-bellman-ford',
  layout: 'columns',
  title: 'Bellman-Ford (with K-stops variant)',
  summary: 'Relax every edge repeatedly. After r rounds each distance is the best over paths of at most r edges.',
  intuition: 'A shortest path without cycles has at most V - 1 edges. Round r fixes the best path using r edges, so V - 1 rounds are enough. If round V still improves something, a negative cycle is reachable. Stop after K + 1 rounds and you answer "cheapest with at most K stops".',
  invariant: 'After round r, dist[v] is the minimum cost over all paths from the start that use at most r edges.',
  traps: [
    'In the K-stops variant relax from a snapshot of the previous round. Relaxing in place lets a path use more than K + 1 edges inside one round.',
    'K stops means K + 1 edges (the stops are the nodes in between).',
    'Do not relax from a node whose distance is still infinity: infinity + negative weight must stay infinity.',
    'Negative cycle: one extra round that still improves a distance proves it; the distances are then meaningless.',
  ],
  variations: ['Early exit when a round changes nothing.', 'SPFA: a queue-based Bellman-Ford.', 'Detect and print the negative cycle through parent pointers.'],
  problems: [{ n: 787, title: 'Cheapest Flights Within K Stops' }, { n: 743, title: 'Network Delay Time' }, { n: 1334, title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance' }],
  complexity: { time: 'O(V * E)', space: 'O(V)', why: 'Up to V rounds, each scanning all E edges. The K-stops version is O(K * E).' },
  code: [
    { key: 'init', text: 'dist = Array(n).fill(Infinity); dist[src] = 0;' },
    { key: 'round', text: 'for (let r = 1; r <= rounds; r++) {' },
    { key: 'snap', text: '  const prev = [...dist];' },
    { key: 'edge', text: '  for (const [u, v, w] of edges) {' },
    { key: 'relax', text: '    if (prev[u] + w < dist[v]) dist[v] = prev[u] + w;' },
    { key: 'skip', text: '    // no improvement from this edge' },
    { key: 'stop', text: '  if (nothingChanged) break;' },
    { key: 'neg', text: 'if (round V still improves) return NEGATIVE_CYCLE;' },
    { key: 'done', text: 'return dist;' },
  ],
  presets: [
    { label: 'What if one road pays you back (a negative cost)?', input: { n: 5, start: 'A', k: 0, edges: [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -3], ['B', 'D', 2], ['D', 'E', 1]] } },
    { label: 'What if a loop keeps paying you forever?', input: { n: 4, start: 'A', k: 0, edges: [['A', 'B', 1], ['B', 'C', -2], ['C', 'B', 1], ['C', 'D', 3]] } },
    { label: 'What if you may only take 1 stop?', input: { n: 4, start: 'A', k: 1, edges: [['A', 'B', 100], ['B', 'C', 100], ['C', 'D', 100], ['B', 'D', 600], ['A', 'C', 500]] } },
  ],
  random: (rng) => {
    const n = rint(rng, 2, 6);
    const edges = randEdges(rng, n, { directed: true, wlo: -2, whi: 8, extra: 3, connected: rng() < 0.8 });
    return { n, start: 'A', edges, k: rng() < 0.5 ? 0 : rint(rng, 0, 3) };
  },
  format: (i) => `start ${i.start}, k=${i.k}${i.k === 0 ? ' (unlimited)' : ''}; ${fmtEdges(i.edges, '>')}`,
  run(input, rec) {
    const nodes = nodesN(input.n);
    const ids = nodes.map((x) => x.id);
    const edges = toEdges(input.edges, true);
    const limited = input.k > 0;
    const rounds = limited ? input.k + 1 : input.n - 1;
    let dist: Record<string, number> = { [input.start]: 0 };
    const view = (round: number, em: Record<string, Mark> = {}, nm: Record<string, Mark> = {}) => {
      const labels: Record<string, string> = {};
      for (const k of ids) labels[k] = k in dist ? String(dist[k]) : INF;
      return [
        graphPanel(nodes, edges, { ...Object.fromEntries(Object.keys(dist).map((k) => [k, 'visited' as Mark])), ...nm }, em, labels),
        { kind: 'table' as const, title: `Best known cost to each place (using at most ${round} road${round === 1 ? '' : 's'})`, rowLabels: ['cost'], colLabels: ids, cells: [ids.map((k) => (k in dist ? dist[k] : INF))] },
      ];
    };
    rec.frame({ line: 'init', note: limited ? `We start at ${input.start} (cost 0); everywhere else is unknown. With ${input.k} stop${input.k === 1 ? '' : 's'} allowed, a trip can use at most ${rounds} roads, so we do ${rounds} sweep${rounds === 1 ? '' : 's'}.` : `We start at ${input.start} (cost 0); everywhere else is unknown. A best route never needs more than ${rounds} roads, so we sweep over every road ${rounds} time${rounds === 1 ? '' : 's'}, then once more to check for a money-making loop.`, panels: view(0), vars: { rounds } });
    const pass = (r: number, check: boolean): boolean => {
      const prev = { ...dist };
      let changed = false;
      for (const [u, v, w] of input.edges) {
        rec.compare();
        const em: Record<string, Mark> = { [`${u}-${v}`]: 'active' };
        if (u in prev && (!(v in dist) || prev[u] + w < dist[v])) {
          const old = v in dist ? String(dist[v]) : 'infinity';
          dist[v] = prev[u] + w; changed = true; rec.write();
          rec.frame({ line: 'relax', note: `Going ${u} to ${v} costs ${prev[u]} + ${w} = ${prev[u] + w}, which beats ${old === 'infinity' ? 'not being able to get there at all' : old}.${check ? ' It is still getting cheaper in the extra sweep, which only happens with a loop that pays you.' : ''}`, panels: view(r, em, { [v]: 'found' }), vars: { round: r, u, v, w } });
        } else {
          rec.frame({ line: 'skip', note: u in prev ? `Going this way costs ${prev[u] + w}, which is no better than the ${dist[v]} we already have.` : `We cannot reach ${u} yet, so this road cannot help yet.`, panels: view(r, em), vars: { round: r, u, v, w } });
        }
      }
      return changed;
    };
    for (let r = 1; r <= rounds; r++) {
      rec.frame({ line: 'round', note: `Sweep ${r}: try every road once, using only the costs we had when the previous sweep ended. After sweep ${r}, each cost is the best using at most ${r} road${r === 1 ? '' : 's'}.`, panels: view(r - 1), vars: { round: r } });
      const changed = pass(r, false);
      if (!changed) { rec.frame({ line: 'stop', note: `Sweep ${r} found nothing cheaper, so more sweeps cannot help. Stop early.`, panels: view(r), vars: { round: r } }); break; }
    }
    if (!limited) {
      rec.frame({ line: 'round', note: `One extra sweep. A best route never needs this many roads, so if anything still gets cheaper there must be a loop that pays you.`, panels: view(rounds), vars: { round: input.n } });
      if (pass(input.n, true)) {
        rec.frame({ line: 'neg', note: 'Takeaway: something kept getting cheaper, so a loop that pays you each time round is reachable. There is no cheapest route: you could always go round once more.', panels: view(rounds), vars: {} });
        return { negativeCycle: true, dist: {} };
      }
    }
    rec.frame({ line: 'done', note: limited ? `Takeaway: after ${rounds} sweep${rounds === 1 ? '' : 's'}, these are the cheapest costs using at most ${input.k} stop${input.k === 1 ? '' : 's'}. A cheaper trip with more stops may exist, but it is not allowed.` : `Takeaway: the extra sweep found nothing cheaper, so there is no money-making loop and these costs are final. It took ${rounds} sweeps over ${input.edges.length} roads.`, panels: view(rounds), vars: {} });
    return { negativeCycle: false, dist: sortObj(dist) };
  },
  reference: ref,
};
