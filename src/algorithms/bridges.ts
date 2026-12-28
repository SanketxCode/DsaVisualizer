import type { AlgoDef, Mark } from '../engine/types';
import { graphPanel, nodesN, randEdges, rint, toEdges, type WEdge } from './gutil';

type Pair = [string, string];
interface In { n: number; edges: Pair[] }
const adjOf = (n: number, es: Pair[]) => { const adj: Record<string, string[]> = Object.fromEntries(nodesN(n).map((x) => [x.id, [] as string[]])); for (const [a, b] of es) { adj[a].push(b); adj[b].push(a); } for (const k of Object.keys(adj)) adj[k].sort(); return adj; };
const comps = (n: number, es: Pair[], skipNode: string | null) => {
  const adj = adjOf(n, es); const seen = new Set<string>(); let c = 0;
  for (const { id } of nodesN(n)) { if (id === skipNode || seen.has(id)) continue; c++; const st = [id]; seen.add(id); while (st.length) { const u = st.pop()!; for (const v of adj[u]) if (v !== skipNode && !seen.has(v)) { seen.add(v); st.push(v); } } }
  return c;
};
const ekey = (a: string, b: string) => [a, b].sort().join('-');

export const bridges: AlgoDef<In> = {
  id: 'graph-bridges',
  layout: 'columns',
  title: 'Bridges and Articulation Points',
  summary: 'One DFS with discovery times and low-links finds every edge (bridge) and node (articulation point) whose removal disconnects the graph.',
  intuition: 'low[v] is the earliest discovery time reachable from v\'s subtree using one back edge. If low[v] is greater than tin[u] for child v of u, the subtree of v has no way back around u, so edge u-v is the only link: a bridge. If low[v] >= tin[u], the subtree cannot escape without passing u: u is an articulation point.',
  invariant: 'When DFS finishes a node v, low[v] is the smallest discovery time of any node reachable from v\'s subtree by tree edges plus one back edge.',
  traps: [
    'Do not treat the edge back to the parent as a back edge (skip it once).',
    'Bridge test is low[v] > tin[u] (strict). Articulation test is low[v] >= tin[u] (non-strict).',
    'The DFS root is an articulation point only if it has two or more DFS children, not by the low test.',
    'With parallel edges, skip the parent by edge id, not by node, or real bridges look like cycles.',
  ],
  variations: ['Count 2-edge-connected components after removing bridges.', 'Block-cut tree for biconnected components.', 'Critical Connections in a Network asks for the bridges directly.'],
  problems: [{ n: 1192, title: 'Critical Connections in a Network' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'A single DFS touches every node and edge once.' },
  code: [
    { key: 'enter', text: 'tin[u] = low[u] = timer++;' },
    { key: 'par', text: 'for (const v of adj[u]) { if (v === parent) continue;' },
    { key: 'back', text: '  if (visited[v]) low[u] = Math.min(low[u], tin[v]);' },
    { key: 'tree', text: '  else { dfs(v, u); low[u] = Math.min(low[u], low[v]);' },
    { key: 'bridge', text: '    if (low[v] > tin[u]) bridges.push([u, v]);' },
    { key: 'art', text: '    if (low[v] >= tin[u] && parent !== -1) articulation.add(u); children++; }' },
    { key: 'rootart', text: '} if (parent === -1 && children > 1) articulation.add(u);' },
    { key: 'done', text: 'return { bridges, articulation };' },
  ],
  presets: [
    { label: 'What if two loops hang on a single link?', input: { n: 6, edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'D']] } },
    { label: 'What if the network is a plain chain?', input: { n: 4, edges: [['A', 'B'], ['B', 'C'], ['C', 'D']] } },
    { label: 'What if everything is one ring?', input: { n: 4, edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 8); return { n, edges: randEdges(rng, n, { extra: rint(rng, 0, 3), connected: rng() < 0.6 }).map(([a, b]) => [a, b] as Pair) }; },
  format: (i) => i.edges.map(([a, b]) => `${a}-${b}`).join(' ') || '(no edges)',
  run(input, rec) {
    const nodes = nodesN(input.n); const adj = adjOf(input.n, input.edges);
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), false, false);
    const tin: Record<string, number> = {}; const low: Record<string, number> = {}; let timer = 0;
    const bridgeList: string[] = []; const art = new Set<string>(); const em: Record<string, Mark> = {}; const stack: string[] = [];
    const view = (cur: string | null) => {
      const nm: Record<string, Mark> = {}; const labels: Record<string, string> = {};
      for (const v of Object.keys(tin)) { nm[v] = 'visited'; labels[v] = `${tin[v]}/${low[v]}`; }
      for (const v of art) nm[v] = 'swap'; if (cur) nm[cur] = 'active';
      return [graphPanel(nodes, edges, nm, { ...em }, labels), { kind: 'items' as const, title: 'Path walked so far (node labels: order found / earliest reachable)', variant: 'stack' as const, items: [...stack] },
        { kind: 'items' as const, title: 'Links that would split the network', variant: 'set' as const, items: [...bridgeList] }, { kind: 'items' as const, title: 'Nodes that would split the network', variant: 'set' as const, items: [...art].sort() }];
    };
    const dfs = (u: string, parent: string | null) => {
      tin[u] = low[u] = timer++; stack.push(u); let children = 0; rec.write();
      rec.frame({ line: 'enter', note: `Arrive at ${u} (number ${tin[u]}). So far the earliest spot it can get back to is itself.`, panels: view(u), vars: { u, tin: tin[u] } });
      for (const v of adj[u]) {
        rec.compare();
        if (v === parent) { rec.frame({ line: 'par', note: `${v} is where we just came from. Walking straight back is not a second route, so skip it.`, panels: view(u), vars: { u, v } }); continue; }
        if (v in tin) {
          const b = low[u]; low[u] = Math.min(low[u], tin[v]); em[ekey(u, v)] = em[ekey(u, v)] ?? 'compare';
          rec.frame({ line: 'back', note: `${v} was already visited, so ${u} has a second way round${tin[v] < b ? `, reaching back to spot ${tin[v]}` : ''}. That link is part of a ring.`, panels: view(u), vars: { u, v, low: low[u] } });
        } else {
          em[ekey(u, v)] = 'active';
          dfs(v, u); children++;
          const b = low[u]; low[u] = Math.min(low[u], low[v]);
          rec.frame({ line: 'tree', note: `Back from ${v}. ${low[v] < b ? `Its side can loop back to spot ${low[v]}, so ${u} inherits that escape route.` : `Nothing on its side loops back any earlier.`}`, panels: view(u), vars: { u, v } });
          if (low[v] > tin[u]) { bridgeList.push(ekey(u, v)); em[ekey(u, v)] = 'swap'; rec.frame({ line: 'bridge', note: `Everything beyond ${v} has no way back to ${u} except this one link. Cut ${u}-${v} and that part is cut off: it is a bridge.`, panels: view(u), vars: { u, v } }); }
          else em[ekey(u, v)] = 'found';
          if (low[v] >= tin[u] && parent !== null) { art.add(u); rec.frame({ line: 'art', note: `Everything beyond ${v} can only get back through ${u} itself. Remove ${u} and that part is cut off: ${u} is a critical node.`, panels: view(u), vars: { u, v } }); }
        }
      }
      stack.pop();
      if (parent === null && children > 1) { art.add(u); rec.frame({ line: 'rootart', note: `${u} is where the walk started and it had ${children} separate branches that never met, so removing ${u} splits them apart: a critical node.`, panels: view(u), vars: { u, children } }); }
    };
    for (const { id } of nodes) if (!(id in tin)) dfs(id, null);
    rec.frame({ line: 'done', note: `Takeaway: ${bridgeList.length} link${bridgeList.length === 1 ? '' : 's'} and ${art.size} node${art.size === 1 ? '' : 's'} out of ${input.edges.length} links and ${input.n} nodes are single points of failure. One walk over the network found them all.`, panels: view(null), vars: { bridges: bridgeList.length, critical: art.size } });
    return { bridges: [...bridgeList].sort(), articulation: [...art].sort() };
  },
  reference(input) {
    const base = comps(input.n, input.edges, null); const br: string[] = []; const ar: string[] = [];
    for (const [a, b] of input.edges) if (comps(input.n, input.edges.filter(([x, y]) => !(x === a && y === b)), null) > base) br.push(ekey(a, b));
    for (const { id } of nodesN(input.n)) {
      const rest = input.edges.filter(([x, y]) => x !== id && y !== id); const isolated = input.edges.length - rest.length === 0 ? 1 : 0;
      if (comps(input.n, rest, id) > base - isolated) ar.push(id);
    }
    return { bridges: br.sort(), articulation: ar.sort() };
  },
};
