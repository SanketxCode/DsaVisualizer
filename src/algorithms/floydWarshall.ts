import type { AlgoDef, Mark } from '../engine/types';
import { INF, graphPanel, nodesN, randEdges, rint, toEdges, fmtEdges, type WEdge } from './gutil';

interface In { n: number; edges: WEdge[] }
const big = Infinity;

export const floydWarshall: AlgoDef<In> = {
  id: 'graph-floyd-warshall',
  title: 'Floyd-Warshall (All-Pairs Shortest Paths)',
  summary: 'For each intermediate node k, check whether going i to k to j beats the best known i to j.',
  intuition: 'After processing the first k intermediates, dist[i][j] is the shortest path that only passes through those intermediates. Allowing one more node k, the best path either avoids k (old value) or goes i to k and then k to j, both using only earlier intermediates.',
  invariant: 'After phase k, dist[i][j] is the shortest i to j path whose intermediate nodes all come from the first k nodes.',
  traps: [
    'The intermediate node k must be the OUTER loop. Putting it inside breaks the DP.',
    'Guard against infinity: do not compute infinity + negative as a finite number.',
    'Negative edges are fine, but a negative cycle shows up as dist[i][i] < 0 and invalidates the table.',
    'O(V^3) is only OK for roughly V up to 400-500.',
  ],
  variations: ['Transitive closure with booleans (reachability).', 'Track a next[][] matrix to rebuild paths.', 'Detect negative cycles through dist[i][i] < 0.'],
  problems: [{ n: 1334, title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance' }, { n: 743, title: 'Network Delay Time' }, { n: 399, title: 'Evaluate Division' }],
  complexity: { time: 'O(V^3)', space: 'O(V^2)', why: 'Three nested loops over V nodes, constant work per cell; the table is V by V.' },
  code: [
    { key: 'init', text: 'dist[i][i] = 0; dist[u][v] = w for each edge; others Infinity;' },
    { key: 'k', text: 'for (const k of nodes) {   // allow k as an intermediate' },
    { key: 'ij', text: '  for (i) for (j) {' },
    { key: 'relax', text: '    if (dist[i][k] + dist[k][j] < dist[i][j]) dist[i][j] = dist[i][k] + dist[k][j];' },
    { key: 'done', text: '} } return dist;' },
  ],
  presets: [
    { label: 'Detour through B', input: { n: 4, edges: [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 8], ['C', 'D', 2], ['D', 'A', 5]] } },
    { label: 'Negative edge, no negative cycle', input: { n: 4, edges: [['A', 'B', 4], ['A', 'C', 2], ['C', 'B', -1], ['B', 'D', 3]] } },
    { label: 'Single node', input: { n: 1, edges: [] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 5); return { n, edges: randEdges(rng, n, { directed: true, extra: 4, connected: rng() < 0.7 }) }; },
  format: (i) => fmtEdges(i.edges, '>') || '(no edges)',
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id); const n = input.n;
    const d: number[][] = ids.map((_, i) => ids.map((_, j) => (i === j ? 0 : big)));
    for (const [a, b, w] of input.edges) d[ids.indexOf(a)][ids.indexOf(b)] = Math.min(d[ids.indexOf(a)][ids.indexOf(b)], w);
    const edges = toEdges(input.edges, true);
    const view = (k: number, marks: Record<string, Mark> = {}) => {
      const m: Record<string, Mark> = { ...marks };
      return [
        graphPanel(nodes, edges, k >= 0 ? { [ids[k]]: 'active' } : {}, {}, {}),
        { kind: 'table' as const, title: k >= 0 ? `dist[i][j] allowing intermediates up to ${ids[k]}` : 'dist[i][j] with direct edges only', rowLabels: ids, colLabels: ids, cells: d.map((r) => r.map((x) => (x === big ? INF : x))), marks: m },
      ];
    };
    rec.frame({ line: 'init', note: 'Start with direct edges only: 0 on the diagonal, edge weights where an edge exists, infinity elsewhere.', panels: view(-1), vars: {} });
    for (let k = 0; k < n; k++) {
      rec.frame({ line: 'k', note: `Phase ${ids[k]}: now allow ${ids[k]} as an intermediate stop on any path.`, panels: view(k), vars: { k: ids[k] } });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        rec.compare();
        if (d[i][k] !== big && d[k][j] !== big && d[i][k] + d[k][j] < d[i][j]) {
          const old = d[i][j]; d[i][j] = d[i][k] + d[k][j]; rec.write();
          rec.frame({ line: 'relax', note: `${ids[i]} to ${ids[j]}: via ${ids[k]} costs ${d[i][k]} + ${d[k][j]} = ${d[i][j]}, better than ${old === big ? 'infinity' : old}. Update.`, panels: view(k, { [`${i},${j}`]: 'found', [`${i},${k}`]: 'compare', [`${k},${j}`]: 'compare' }), vars: { i: ids[i], j: ids[j], k: ids[k] } });
        }
      }
    }
    rec.frame({ line: 'done', note: 'All phases done. Row i, column j holds the shortest distance from i to j (infinity means unreachable).', panels: view(n - 1), vars: {} });
    return d.map((r) => r.map((x) => (x === big ? null : x)));
  },
  reference(input) {
    const ids = nodesN(input.n).map((x) => x.id);
    return ids.map((s) => { const dist: Record<string, number> = { [s]: 0 }; for (let r = 0; r < input.n; r++) for (const [a, b, w] of input.edges) if (a in dist && (!(b in dist) || dist[a] + w < dist[b])) dist[b] = dist[a] + w; return ids.map((t) => (t in dist ? dist[t] : null)); });
  },
};
