import type { AlgoDef, Mark } from '../engine/types';
import { graphPanel, nodesN, randEdges, rint, toEdges, fmtEdges, type WEdge } from './gutil';

interface In { n: number; edges: WEdge[] }
const key = (a: string, b: string) => `${a}-${b}`;

const dsuFind = (p: Record<string, string>, x: string): string => (p[x] === x ? x : (p[x] = dsuFind(p, p[x])));

export const kruskal: AlgoDef<In> = {
  id: 'graph-kruskal',
  layout: 'columns',
  title: "Kruskal's Minimum Spanning Tree",
  summary: 'Sort edges by weight and add each one unless it would create a cycle (checked with union-find).',
  intuition: 'The cheapest edge that does not close a cycle is always safe to keep (cut property). Going through edges cheapest first and skipping any that join two nodes already connected builds a minimum spanning tree.',
  invariant: 'The chosen edges form a forest that is part of some minimum spanning tree.',
  traps: [
    'Use union-find for the cycle test; a DFS per edge makes it O(E * V).',
    'A disconnected graph has no spanning tree, only a spanning forest with fewer than V - 1 edges. Check the edge count.',
    'Equal weights allow several different MSTs but the same total weight.',
    'Sort first. Forgetting the sort silently gives a spanning tree that is not minimum.',
  ],
  variations: ['Maximum spanning tree: sort descending.', 'Stop as soon as V - 1 edges are chosen.', 'Second-best MST or MST with a forced edge.'],
  problems: [{ n: 1584, title: 'Min Cost to Connect All Points' }, { n: 1135, title: 'Connecting Cities With Minimum Cost' }, { n: 1489, title: 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree' }],
  complexity: { time: 'O(E log E)', space: 'O(V)', why: 'Sorting the edges dominates; union-find operations are nearly constant each.' },
  code: [
    { key: 'sort', text: 'edges.sort((a, b) => a.w - b.w);' },
    { key: 'edge', text: 'for (const [u, v, w] of edges) {' },
    { key: 'find', text: '  const ru = find(u), rv = find(v);' },
    { key: 'cycle', text: '  if (ru === rv) continue;  // would close a cycle' },
    { key: 'take', text: '  union(ru, rv); total += w; used++;' },
    { key: 'done', text: '}  return total;' },
  ],
  presets: [
    { label: 'What if every road has a different price?', input: { n: 5, edges: [['A', 'B', 4], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3], ['C', 'E', 9]] } },
    { label: 'What if some towns cannot be linked at all?', input: { n: 5, edges: [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 2], ['D', 'E', 4]] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 7); return { n, edges: randEdges(rng, n, { extra: 4, connected: rng() < 0.7 }) }; },
  format: (i) => fmtEdges(i.edges) || '(no edges)',
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id);
    const edges = toEdges(input.edges, false);
    const sorted = [...input.edges].sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
    const p: Record<string, string> = Object.fromEntries(ids.map((v) => [v, v]));
    const em: Record<string, Mark> = {}; let total = 0, used = 0, idx = -1;
    const view = () => [
      graphPanel(nodes, edges, {}, em, {}),
      { kind: 'items' as const, title: 'Roads, cheapest first', variant: 'queue' as const, items: sorted.map(([a, b, w]) => `${a}${b}:${w}`), marks: idx >= 0 ? { [idx]: 'active' as Mark } : {} },
      { kind: 'array' as const, title: `Which group each town is in (${ids.join(' ')})`, items: ids.map((v) => dsuFind(p, v)) },
    ];
    rec.frame({ line: 'sort', note: 'Greedy idea: look at the cheapest roads first and keep each one unless it is pointless.', panels: view(), vars: { total } });
    for (const [i, [u, v, w]] of sorted.entries()) {
      idx = i; rec.compare();
      const ru = dsuFind(p, u), rv = dsuFind(p, v);
      em[key(u, v)] = 'active';
      rec.frame({ line: 'find', note: `Next cheapest road: ${u}-${v} (cost ${w}). Are the two ends already connected through roads we kept?`, panels: view(), vars: { u, v, w, total } });
      if (ru === rv) { em[key(u, v)] = 'dim'; rec.frame({ line: 'cycle', note: `${u} and ${v} are already connected, so this road would only make a loop and waste money. Skip it.`, panels: view(), vars: { total } }); continue; }
      p[ru] = rv; total += w; used++; em[key(u, v)] = 'found'; rec.write();
      rec.frame({ line: 'take', note: `These ends are in different groups, so this road connects something new. Keep it. Total cost so far: ${total}.`, panels: view(), vars: { total, used } });
    }
    idx = -1;
    rec.frame({ line: 'done', note: used === input.n - 1 ? `Takeaway: all ${input.n} towns are connected using just ${used} of the ${input.edges.length} roads, costing ${total} instead of ${input.edges.reduce((a, e) => a + e[2], 0)} for all of them. Fewer roads would leave a town cut off.` : `Takeaway: some towns cannot be joined at all, so we linked what we could: ${used} roads costing ${total}.`, panels: view(), vars: { total, used } });
    return { total, edges: used };
  },
  reference(input) {
    // Prim from every unvisited node
    const ids = nodesN(input.n).map((x) => x.id); const seen = new Set<string>(); let total = 0, edges = 0;
    for (const s of ids) {
      if (seen.has(s)) continue; seen.add(s);
      for (;;) {
        let best: WEdge | null = null;
        for (const e of input.edges) { const [a, b, w] = e; if (seen.has(a) !== seen.has(b) && (!best || w < best[2])) best = e; }
        if (!best) break;
        seen.add(best[0]); seen.add(best[1]); total += best[2]; edges++;
      }
    }
    return { total, edges };
  },
};

export const prim: AlgoDef<In> = {
  id: 'graph-prim',
  layout: 'columns',
  title: "Prim's Minimum Spanning Tree",
  summary: 'Grow one tree from a start node, always adding the cheapest edge that leaves the tree (priority queue).',
  intuition: 'At any moment the cheapest edge crossing from the tree to the outside is safe (cut property). Repeatedly taking it grows the tree into a minimum spanning tree, like Dijkstra but comparing single edge weights instead of path totals.',
  invariant: 'The tree is part of some minimum spanning tree and the heap holds candidate edges leaving it.',
  traps: [
    'Dijkstra pushes distance from the source; Prim pushes just the edge weight. Mixing them up gives wrong answers.',
    'Skip heap entries whose far end is already in the tree (lazy deletion).',
    'Prim only spans the start node component. For a disconnected graph restart from other nodes.',
    'Good on dense graphs with an adjacency matrix (O(V^2)); Kruskal is simpler on sparse edge lists.',
  ],
  variations: ['Dense version with an array scan, O(V^2).', 'Maximum spanning tree with a max-heap.', 'Connect points on a plane (complete graph).'],
  problems: [{ n: 1584, title: 'Min Cost to Connect All Points' }, { n: 1135, title: 'Connecting Cities With Minimum Cost' }],
  complexity: { time: 'O(E log V)', space: 'O(V + E)', why: 'Each edge is pushed on the heap at most twice and each push or pop costs log of the heap size.' },
  code: [
    { key: 'init', text: 'inTree.add(start); push all edges of start;' },
    { key: 'pop', text: 'while (heap.length) { const [w, u, v] = heap.popMin();' },
    { key: 'skip', text: '  if (inTree.has(v)) continue;  // both ends already in tree' },
    { key: 'take', text: '  inTree.add(v); total += w;' },
    { key: 'push', text: '  for (const e of adj[v]) if (!inTree.has(e.to)) heap.push(e);' },
    { key: 'done', text: '}  return total;' },
  ],
  presets: [
    { label: 'What if every road has a different price?', input: { n: 5, edges: [['A', 'B', 4], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3], ['C', 'E', 9]] } },
    { label: 'What if a few towns are cut off from A?', input: { n: 5, edges: [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 2], ['D', 'E', 4]] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 7); return { n, edges: randEdges(rng, n, { extra: 4, connected: rng() < 0.7 }) }; },
  format: (i) => `from A; ${fmtEdges(i.edges) || '(no edges)'}`,
  run(input, rec) {
    const nodes = nodesN(input.n); const edges = toEdges(input.edges, false);
    const inTree = new Set<string>(['A']); const em: Record<string, Mark> = {}; let total = 0;
    const heap: { w: number; u: string; v: string }[] = [];
    const addEdges = (v: string) => { for (const [a, b, w] of input.edges) { if (a === v && !inTree.has(b)) heap.push({ w, u: a, v: b }); else if (b === v && !inTree.has(a)) heap.push({ w, u: b, v: a }); } };
    const view = () => {
      const nm: Record<string, Mark> = {}; for (const v of inTree) nm[v] = 'done';
      return [graphPanel(nodes, edges, nm, em, {}), { kind: 'items' as const, title: 'Roads leading out of the tree, cheapest first', variant: 'queue' as const, items: heap.map((h) => `${h.u}${h.v}:${h.w}`) }];
    };
    addEdges('A');
    rec.frame({ line: 'init', note: 'Grow one tree outward from A. Each time, we take the cheapest road that leads to somewhere new.', panels: view(), vars: { total } });
    while (heap.length) {
      heap.sort((a, b) => a.w - b.w || a.v.localeCompare(b.v) || a.u.localeCompare(b.u));
      const { w, u, v } = heap.shift()!; rec.compare();
      if (inTree.has(v)) { rec.frame({ line: 'skip', note: `Road ${u}-${v} (cost ${w}) leads to ${v}, which is already in the tree. It would make a loop, so discard it.`, panels: view(), vars: { u, v, w } }); continue; }
      inTree.add(v); total += w; em[key(u, v)] = 'found'; rec.write();
      rec.frame({ line: 'take', note: `The cheapest road to somewhere new is ${u}-${v} (cost ${w}). The tree grows to include ${v}. Total cost: ${total}.`, panels: view(), vars: { u, v, total } });
      addEdges(v);
      rec.frame({ line: 'push', note: `The new node ${v} offers new roads outward, so they become options.`, panels: view(), vars: { total } });
    }
    rec.frame({ line: 'done', note: `Takeaway: the tree reached ${inTree.size} of ${input.n} town${input.n === 1 ? '' : 's'} for a total cost of ${total}, while the whole road list costs ${input.edges.reduce((a, e) => a + e[2], 0)}. It simply kept taking the cheapest way to somewhere new.`, panels: view(), vars: { total } });
    return { total, covered: inTree.size };
  },
  reference(input) {
    const ids = nodesN(input.n).map((x) => x.id);
    const conn: Record<string, string> = Object.fromEntries(ids.map((v) => [v, v]));
    for (const [a, b] of input.edges) conn[dsuFind(conn, a)] = dsuFind(conn, b);
    const comp = new Set(ids.filter((v) => dsuFind(conn, v) === dsuFind(conn, 'A')));
    const p: Record<string, string> = Object.fromEntries(ids.map((v) => [v, v]));
    let total = 0;
    for (const [a, b, w] of [...input.edges].sort((x, y) => x[2] - y[2])) { if (!comp.has(a)) continue; const ra = dsuFind(p, a), rb = dsuFind(p, b); if (ra !== rb) { p[ra] = rb; total += w; } }
    return { total, covered: comp.size };
  },
};
