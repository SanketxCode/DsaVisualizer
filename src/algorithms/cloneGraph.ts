import type { AlgoDef, Mark } from '../engine/types';
import { graphPanel, nodesN, randEdges, rint, toEdges, type WEdge } from './gutil';

type Pair = [string, string];
interface In { n: number; edges: Pair[]; start: string }
interface GNode { val: string; nbrs: GNode[] }
const adjOf = (n: number, es: Pair[]) => { const adj: Record<string, string[]> = Object.fromEntries(nodesN(n).map((x) => [x.id, [] as string[]])); for (const [a, b] of es) { adj[a].push(b); adj[b].push(a); } for (const k of Object.keys(adj)) adj[k].sort(); return adj; };
const canon = (root: GNode) => { const out: Record<string, string[]> = {}; const seen = new Set<GNode>([root]); const st = [root]; while (st.length) { const u = st.pop()!; out[u.val] = u.nbrs.map((x) => x.val).sort(); for (const v of u.nbrs) if (!seen.has(v)) { seen.add(v); st.push(v); } } return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b))); };

export const cloneGraph: AlgoDef<In> = {
  id: 'graph-clone',
  layout: 'columns',
  title: 'Clone Graph (DFS with a map)',
  summary: 'Deep-copy a connected graph. A hash map from original node to its copy both avoids infinite loops and keeps shared neighbours shared.',
  intuition: 'Create the copy of a node before visiting its neighbours and record it in the map. When DFS later reaches the same original node by another path, the map hands back the existing copy instead of making a new one.',
  invariant: 'map holds exactly one copy for every original node discovered so far, and each copy is registered before its neighbours are processed.',
  traps: [
    'Insert into the map BEFORE recursing into neighbours, otherwise cycles recurse forever.',
    'Return the mapped copy for visited nodes. Creating a second copy breaks the structure.',
    'Key the map by node identity (object), not by a value that can repeat.',
    'Handle the empty graph (null input).',
  ],
  variations: ['BFS version with a queue.', 'Copy List with Random Pointer uses the same map idea.', 'Iterative DFS with a stack.'],
  problems: [{ n: 133, title: 'Clone Graph' }, { n: 138, title: 'Copy List with Random Pointer' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'Every node is copied once and every edge is followed once; the map and recursion hold O(V).' },
  code: [
    { key: 'enter', text: 'function clone(u) { if (map.has(u)) return map.get(u);' },
    { key: 'make', text: '  const c = new Node(u.val); map.set(u, c);   // register BEFORE recursing' },
    { key: 'nbr', text: '  for (const v of u.neighbors) {' },
    { key: 'link', text: '    c.neighbors.push(clone(v));' },
    { key: 'hit', text: '    // map hit: reuse the existing copy' },
    { key: 'ret', text: '  } return c; }' },
    { key: 'done', text: 'return clone(start);' },
  ],
  presets: [
    { label: 'What if the graph loops back on itself?', input: { n: 4, start: 'A', edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']] } },
    { label: 'What if the graph is a simple chain?', input: { n: 4, start: 'A', edges: [['A', 'B'], ['B', 'C'], ['C', 'D']] } },
  ],
  random: (rng) => { const n = rint(rng, 1, 7); return { n, start: 'A', edges: randEdges(rng, n, { extra: 3 }).map(([a, b]) => [a, b] as Pair) }; },
  format: (i) => `start ${i.start}; ${i.edges.map(([a, b]) => `${a}-${b}`).join(' ') || '(no edges)'}`,
  run(input, rec) {
    const nodes = nodesN(input.n); const adj = adjOf(input.n, input.edges);
    const orig: Record<string, GNode> = Object.fromEntries(nodes.map((x) => [x.id, { val: x.id, nbrs: [] as GNode[] }]));
    for (const [a, b] of input.edges) { orig[a].nbrs.push(orig[b]); orig[b].nbrs.push(orig[a]); }
    const map = new Map<GNode, GNode>(); const stack: string[] = [];
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), false, false);
    const view = (cur: string | null, em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {}; for (const k of map.keys()) nm[k.val] = 'visited'; if (cur) nm[cur] = 'active';
      const cn = [...map.values()]; const cedges: { from: string; to: string }[] = []; const seen = new Set<string>();
      for (const c of cn) for (const v of c.nbrs) { const k = [c.val, v.val].sort().join('-'); if (!seen.has(k)) { seen.add(k); cedges.push({ from: c.val, to: v.val }); } }
      const copy = graphPanel(cn.map((c) => nodes.find((x) => x.id === c.val)!), cedges, Object.fromEntries(cn.map((c) => [c.val, 'done' as Mark])), {}, {}, 'The copy being built');
      return [graphPanel(nodes, edges, nm, em, {}, 'The original graph'), copy,
        { kind: 'items' as const, title: 'Nodes we are still in the middle of copying', variant: 'stack' as const, items: [...stack] },
        { kind: 'items' as const, title: 'Notebook: original -> its copy', variant: 'set' as const, items: [...map.keys()].map((k) => `${k.val} -> ${k.val}'`) }];
    };
    const clone = (u: GNode): GNode => {
      rec.compare();
      if (map.has(u)) { rec.frame({ line: 'hit', note: `We have been to ${u.val} before, and the notebook already holds its copy ${u.val}'. Reuse it instead of copying again; this is what stops us going round a loop forever.`, panels: view(stack[stack.length - 1] ?? null), vars: { u: u.val } }); return map.get(u)!; }
      const c: GNode = { val: u.val, nbrs: [] }; map.set(u, c); stack.push(u.val); rec.write();
      rec.frame({ line: 'make', note: `Make a new copy ${u.val}' and write it in the notebook immediately, before looking at any neighbour, so a loop back here finds it.`, panels: view(u.val), vars: { u: u.val } });
      for (const v of adj[u.val]) {
        const vv = orig[v];
        rec.frame({ line: 'nbr', note: `Now copy ${u.val}'s neighbour ${v}.`, panels: view(u.val, { [`${u.val}-${v}`]: 'active' }), vars: { u: u.val, v } });
        const cv = clone(vv); c.nbrs.push(cv);
        rec.frame({ line: 'link', note: `Connect the copies: ${u.val}' joins ${v}'.`, panels: view(u.val, { [`${u.val}-${v}`]: 'found' }), vars: { u: u.val, v } });
      }
      stack.pop();
      rec.frame({ line: 'ret', note: `${u.val} has all its neighbours connected, so its copy is complete. Go back to what we were doing before.`, panels: view(stack[stack.length - 1] ?? null), vars: { u: u.val } });
      return c;
    };
    const root = clone(orig[input.start]);
    rec.frame({ line: 'done', note: `Takeaway: ${map.size} node${map.size === 1 ? '' : 's'} copied exactly once each, and ${input.edges.length} link${input.edges.length === 1 ? '' : 's'} recreated between the copies. The notebook is what kept shared neighbours shared.`, panels: view(null), vars: { copied: map.size } });
    const distinct = [...map.entries()].every(([o, c]) => o !== c);
    return { adj: canon(root), distinct };
  },
  reference(input) {
    const adj = adjOf(input.n, input.edges);
    return { adj: Object.fromEntries(Object.entries(adj).sort(([a], [b]) => a.localeCompare(b))), distinct: true };
  },
};
