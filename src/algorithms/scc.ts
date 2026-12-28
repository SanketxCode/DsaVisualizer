import type { AlgoDef, Mark } from '../engine/types';
import { graphPanel, nodesN, randEdges, rint, toEdges, type WEdge } from './gutil';

type Pair = [string, string];
interface In { n: number; edges: Pair[] }
const dirAdj = (n: number, es: Pair[]) => { const adj: Record<string, string[]> = Object.fromEntries(nodesN(n).map((x) => [x.id, [] as string[]])); for (const [a, b] of es) adj[a].push(b); for (const k of Object.keys(adj)) adj[k].sort(); return adj; };
const sortGroups = (g: string[][]) => g.map((x) => [...x].sort()).sort((a, b) => a[0].localeCompare(b[0]));

export const scc: AlgoDef<In> = {
  id: 'graph-scc',
  title: "Strongly Connected Components (Tarjan)",
  summary: 'A strongly connected component is a maximal set of nodes that can all reach each other. Tarjan finds them all in one DFS using discovery indexes and low-links.',
  intuition: 'During DFS, low[u] is the smallest discovery index reachable from u by tree edges followed by at most one edge back to a node still on the stack. If low[u] equals idx[u], nothing in u\'s subtree can reach above u, so u is the root of a component: pop the stack down to u.',
  invariant: 'The stack holds nodes that are visited but not yet assigned to a component; each can still reach some earlier node on the stack.',
  traps: [
    'Update low[u] from a neighbour already visited only if that neighbour is still ON the stack. Visited nodes of finished components must be ignored (cross edges).',
    'After a tree edge, use low[u] = min(low[u], low[v]); for a back edge, use idx[v].',
    'Component membership is for DIRECTED graphs; for undirected graphs plain connected components are enough.',
    'Condensing each SCC to one node always yields a DAG, which you can then topologically sort.',
  ],
  variations: ['Kosaraju: DFS for finish order, then DFS on the reversed graph.', 'Condensation graph plus topological DP.', '2-SAT uses SCCs of the implication graph.'],
  problems: [{ n: 1192, title: 'Critical Connections in a Network' }, { n: 802, title: 'Find Eventual Safe States' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'One DFS visits each node and edge once; stack and index arrays are O(V).' },
  code: [
    { key: 'enter', text: 'idx[u] = low[u] = counter++; stack.push(u); onStack[u] = true;' },
    { key: 'nbr', text: 'for (const v of adj[u]) {' },
    { key: 'tree', text: '  if (idx[v] === undefined) { dfs(v); low[u] = Math.min(low[u], low[v]); }' },
    { key: 'back', text: '  else if (onStack[v]) low[u] = Math.min(low[u], idx[v]);' },
    { key: 'cross', text: '  // else: v is in a finished component, ignore' },
    { key: 'root', text: 'if (low[u] === idx[u]) { pop stack down to u: that is one SCC }' },
  ],
  presets: [
    { label: 'Two cycles joined by a bridge edge', input: { n: 6, edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'D']] } },
    { label: 'DAG (every node alone)', input: { n: 4, edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']] } },
    { label: 'Single big cycle', input: { n: 4, edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 7); return { n, edges: randEdges(rng, n, { directed: true, extra: rint(rng, 1, 5), connected: rng() < 0.7 }).map(([a, b]) => [a, b] as Pair) }; },
  format: (i) => i.edges.map(([a, b]) => `${a}>${b}`).join(' ') || '(no edges)',
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id); const adj = dirAdj(input.n, input.edges);
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), true, false);
    const idx: Record<string, number> = {}; const low: Record<string, number> = {}; const onStack = new Set<string>(); const stack: string[] = [];
    const comps: string[][] = []; const compOf: Record<string, number> = {}; let counter = 0;
    const view = (cur: string | null, em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {}; const labels: Record<string, string> = {};
      for (const v of Object.keys(idx)) { nm[v] = 'visited'; labels[v] = `${idx[v]}/${low[v]}`; }
      for (const v of Object.keys(compOf)) nm[v] = 'done';
      for (const v of stack) if (!(v in compOf)) nm[v] = 'compare';
      if (cur) nm[cur] = 'active';
      return [graphPanel(nodes, edges, nm, em, labels), { kind: 'items' as const, title: 'Tarjan stack (labels are index/low)', variant: 'stack' as const, items: [...stack] },
        { kind: 'items' as const, title: 'Components found', variant: 'set' as const, items: comps.map((c) => `{${c.join('')}}`) }];
    };
    const dfs = (u: string) => {
      idx[u] = low[u] = counter++; stack.push(u); onStack.add(u); rec.write();
      rec.frame({ line: 'enter', note: `Discover ${u}: index ${idx[u]}, low-link ${low[u]}. Push it on the stack.`, panels: view(u), vars: { u, idx: idx[u] } });
      for (const v of adj[u]) {
        rec.compare(); const em: Record<string, Mark> = { [`${u}-${v}`]: 'active' };
        if (!(v in idx)) {
          rec.frame({ line: 'tree', note: `${v} is undiscovered: recurse into it.`, panels: view(u, em), vars: { u, v } });
          dfs(v);
          const before = low[u]; low[u] = Math.min(low[u], low[v]);
          rec.frame({ line: 'tree', note: `Back from ${v} (low ${low[v]}): low[${u}] = min(${before}, ${low[v]}) = ${low[u]}.`, panels: view(u, em), vars: { u, v, low: low[u] } });
        } else if (onStack.has(v)) {
          const before = low[u]; low[u] = Math.min(low[u], idx[v]);
          rec.frame({ line: 'back', note: `${v} is still on the stack, so ${u} can reach back to it: low[${u}] = min(${before}, idx[${v}] = ${idx[v]}) = ${low[u]}.`, panels: view(u, em), vars: { u, v, low: low[u] } });
        } else {
          rec.frame({ line: 'cross', note: `${v} already belongs to a finished component. It cannot lead back into the current one, so ignore this edge.`, panels: view(u, em), vars: { u, v } });
        }
      }
      if (low[u] === idx[u]) {
        const comp: string[] = []; let w: string;
        do { w = stack.pop()!; onStack.delete(w); comp.push(w); compOf[w] = comps.length; } while (w !== u);
        comps.push(comp.sort());
        rec.frame({ line: 'root', note: `low[${u}] equals idx[${u}]: nothing below ${u} reaches above it, so ${u} roots a component. Pop the stack down to ${u}: {${comp.join(', ')}}.`, panels: view(u), vars: { u, size: comp.length } });
      }
    };
    for (const v of ids) if (!(v in idx)) dfs(v);
    return sortGroups(comps);
  },
  reference(input) {
    const ids = nodesN(input.n).map((x) => x.id); const adj = dirAdj(input.n, input.edges);
    const reach = (s: string) => { const seen = new Set([s]); const st = [s]; while (st.length) { const u = st.pop()!; for (const v of adj[u]) if (!seen.has(v)) { seen.add(v); st.push(v); } } return seen; };
    const R: Record<string, Set<string>> = Object.fromEntries(ids.map((v) => [v, reach(v)]));
    const done = new Set<string>(); const out: string[][] = [];
    for (const v of ids) { if (done.has(v)) continue; const g = ids.filter((u) => R[v].has(u) && R[u].has(v)); g.forEach((x) => done.add(x)); out.push(g); }
    return sortGroups(out);
  },
};
