import type { AlgoDef, Mark } from '../engine/types';
import { INF, graphPanel, nodesN, randEdges, rint, sortObj, toEdges, fmtEdges, type WEdge } from './gutil';

interface In { n: number; edges: WEdge[]; start: string }

function dijkstraRef(i: In) {
  const ids = nodesN(i.n).map((x) => x.id);
  const d: Record<string, number> = { [i.start]: 0 };
  for (let r = 0; r < i.n; r++) for (const [a, b, w] of i.edges) if (a in d && (!(b in d) || d[a] + w < d[b])) d[b] = d[a] + w;
  return sortObj(Object.fromEntries(ids.filter((x) => x in d).map((x) => [x, d[x]])));
}

export const dijkstra: AlgoDef<In> = {
  id: 'graph-dijkstra',
  layout: 'columns',
  title: "Dijkstra's Shortest Path",
  summary: 'Greedily settle the closest unsettled node using a min-priority queue, relaxing its outgoing edges.',
  intuition: 'Always walk to the closest place we have not finished yet. Nothing can beat it later, because any other route would first have to pass through somewhere at least as far away. Each time we settle a node we check whether it opens a cheaper route to its neighbours.',
  invariant: 'When a node is popped with its smallest distance, that distance is final. Every other tentative distance is an upper bound on the true one.',
  traps: [
    'Dijkstra breaks with negative edge weights. Use Bellman-Ford instead.',
    'A node can be pushed several times with different distances. Skip a popped entry whose distance is larger than the recorded one (lazy deletion).',
    'Initialise every distance to infinity except the start, and keep unreachable nodes at infinity in the answer.',
    'Compare against the recorded distance before pushing, otherwise the heap grows needlessly.',
  ],
  variations: ['Stop early when the target is popped.', 'Track parents to rebuild the path.', 'Dijkstra on a grid or on states such as (node, stops used).'],
  problems: [{ n: 743, title: 'Network Delay Time' }, { n: 1631, title: 'Path With Minimum Effort' }, { n: 787, title: 'Cheapest Flights Within K Stops' }, { n: 1514, title: 'Path with Maximum Probability' }],
  complexity: { time: 'O((V + E) log V)', space: 'O(V + E)', why: 'Each edge can push one heap entry (log V each), and each node is expanded once.' },
  code: [
    { key: 'init', text: 'dist[start] = 0; pq.push([0, start]);' },
    { key: 'loop', text: 'while (pq.length) {' },
    { key: 'pop', text: '  const [d, u] = pq.popMin();' },
    { key: 'stale', text: '  if (d > dist[u]) continue;' },
    { key: 'edge', text: '  for (const [v, w] of adj[u]) {' },
    { key: 'relax', text: '    if (d + w < dist[v]) { dist[v] = d + w; pq.push([dist[v], v]); }' },
    { key: 'skip', text: '    // else: no improvement' },
    { key: 'end', text: '  }' },
    { key: 'done', text: '}' },
  ],
  presets: [
    { label: 'Shortcut beats direct edge', input: { n: 5, start: 'A', edges: [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3]] } },
    { label: 'Cheap road in many steps', input: { n: 4, start: 'A', edges: [['A', 'D', 10], ['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1]] } },
    { label: 'Unreachable node', input: { n: 4, start: 'A', edges: [['A', 'B', 2], ['B', 'C', 3], ['D', 'A', 1]] } },
    { label: 'Single node', input: { n: 1, start: 'A', edges: [] } },
  ],
  random: (rng) => { const n = rint(rng, 3, 7); return { n, start: 'A', edges: randEdges(rng, n, { directed: true, extra: 4, connected: rng() < 0.7 }) }; },
  format: (i) => `start ${i.start}; ${fmtEdges(i.edges, '>')}`,
  run(input, rec) {
    const nodes = nodesN(input.n);
    const ids = nodes.map((x) => x.id);
    const edges = toEdges(input.edges, true);
    const dist: Record<string, number> = { [input.start]: 0 };
    const settled = new Set<string>();
    const pq: [number, string][] = [[0, input.start]];
    const view = (cur: string | null, em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {};
      for (const [, v] of pq) nm[v] = 'compare';
      for (const s of settled) nm[s] = 'done';
      if (cur) nm[cur] = 'active';
      const labels: Record<string, string> = {};
      for (const k of ids) labels[k] = k in dist ? String(dist[k]) : INF;
      return [
        graphPanel(nodes, edges, nm, em, labels),
        { kind: 'table' as const, title: 'Best known cost so far (infinity = not found yet)', rowLabels: ['dist'], colLabels: ids, cells: [ids.map((k) => (k in dist ? dist[k] : INF))] },
        { kind: 'items' as const, title: 'Next closest first', variant: 'queue' as const, items: pq.map(([d, v]) => `${v}:${d}`) },
      ];
    };
    rec.frame({ line: 'init', note: `We start at ${input.start}, which costs 0 to reach. Everywhere else is unknown for now (infinity).`, panels: view(null), vars: { start: input.start } });
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
      const [d, u] = pq.shift()!;
      rec.frame({ line: 'pop', note: `Pick the closest unfinished place: ${u}, at cost ${d}. Nothing cheaper can still turn up, so this cost is final.`, panels: view(u), vars: { u, d } });
      if (d > dist[u]) { rec.frame({ line: 'stale', note: `This is an old, worse entry for ${u} (${d}); a better route (${dist[u]}) was found since. We ignore it.`, panels: view(null), vars: { u, d } }); continue; }
      settled.add(u);
      for (const [a, v, w] of input.edges) {
        if (a !== u) continue;
        rec.compare();
        const em: Record<string, Mark> = { [`${a}-${v}`]: 'active' };
        if (!(v in dist) || d + w < dist[v]) {
          const old = v in dist ? String(dist[v]) : 'infinity';
          dist[v] = d + w; pq.push([d + w, v]); rec.write();
          rec.frame({ line: 'relax', note: `Going through ${u} to ${v} costs ${d} + ${w} = ${d + w}, which beats what we knew (${old}). A shortcut found, so we remember it.`, panels: view(u, em), vars: { u, v, w, cand: d + w } });
        } else {
          rec.frame({ line: 'skip', note: `Going this way to ${v} would cost ${d + w}, no better than ${dist[v]}. We keep the old route.`, panels: view(u, em), vars: { u, v, w } });
        }
      }
      rec.frame({ line: 'end', note: `${u} is finished with a final cost of ${d}.`, panels: view(null), vars: { u } });
    }
    rec.frame({ line: 'done', note: `Done. ${Object.keys(dist).length} of ${input.n} places are reachable; the farthest costs ${Math.max(...Object.values(dist))}.${Object.keys(dist).length < input.n ? ' The ones left at infinity cannot be reached.' : ''}`, panels: view(null), vars: {} });
    return sortObj(dist);
  },
  reference: dijkstraRef,
};
