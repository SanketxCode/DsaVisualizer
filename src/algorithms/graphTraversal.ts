import type { AlgoDef, GraphNode, Mark } from '../engine/types';
import { ALL_NODES, graphPanel, nodesN, randEdges, rint, toEdges, type WEdge } from './gutil';

type Pair = [string, string];
const fmt = (es: Pair[], sep: string) => es.map(([a, b]) => `${a}${sep}${b}`).join(' ');
const pairs = (es: WEdge[]): Pair[] => es.map(([a, b]) => [a, b]);
const undirAdj = (nodes: GraphNode[], es: Pair[]) => {
  const adj: Record<string, string[]> = Object.fromEntries(nodes.map((n) => [n.id, [] as string[]]));
  for (const [a, b] of es) { adj[a].push(b); adj[b].push(a); }
  for (const k of Object.keys(adj)) adj[k].sort();
  return adj;
};
const dirAdj = (nodes: GraphNode[], es: Pair[]) => {
  const adj: Record<string, string[]> = Object.fromEntries(nodes.map((n) => [n.id, [] as string[]]));
  for (const [a, b] of es) adj[a].push(b);
  for (const k of Object.keys(adj)) adj[k].sort();
  return adj;
};

/* ---------------- DFS ---------------- */
interface DIn { n: number; edges: Pair[]; start: string }
export const dfs: AlgoDef<DIn> = {
  id: 'graph-dfs',
  layout: 'columns',
  title: 'Depth-First Search',
  summary: 'Go as deep as possible along one path, then backtrack. Uses recursion (the call stack) and a visited set.',
  intuition: 'Like exploring a maze: keep walking down one corridor until it dead-ends, then back up to the last junction and try the next corridor. The stack remembers the way back, and last-in first-out is why we finish one branch before starting another.',
  invariant: 'Every node on the call stack is "in progress" and every node off it that has been visited is completely explored.',
  traps: [
    'Mark visited when you first enter a node. Marking on exit lets cycles recurse forever.',
    'A recursive DFS can overflow the stack on a long path (about 10^4 to 10^5 nodes). Use an explicit stack for big inputs.',
    'Visiting order depends on neighbour order, so do not assert a specific order unless you fix it.',
    'To cover a disconnected graph, start DFS from every unvisited node (components).',
  ],
  variations: ['Iterative DFS with an explicit stack.', 'Pre-order versus post-order (post-order powers topological sort).', 'Connected components and cycle detection.'],
  problems: [{ n: 133, title: 'Clone Graph' }, { n: 547, title: 'Number of Provinces' }, { n: 797, title: 'All Paths From Source to Target' }, { n: 200, title: 'Number of Islands' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'Each node is entered once and each edge is checked from both ends; the stack and visited set hold at most V nodes.' },
  code: [
    { key: 'enter', text: 'function dfs(u) {  visited.add(u); order.push(u);' },
    { key: 'nbr', text: '  for (const v of adj[u]) {' },
    { key: 'seen', text: '    if (visited.has(v)) continue;' },
    { key: 'rec', text: '    dfs(v);' },
    { key: 'exit', text: '  }  // u fully explored, return' },
    { key: 'done', text: '}' },
  ],
  presets: [
    { label: 'Branching tree', input: { n: 7, start: 'A', edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['C', 'G']] } },
    { label: 'With a cycle', input: { n: 5, start: 'A', edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E']] } },
    { label: 'Disconnected', input: { n: 6, start: 'A', edges: [['A', 'B'], ['B', 'C'], ['D', 'E']] } },
    { label: 'One long corridor', input: { n: 6, start: 'A', edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F']] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 8); return { n, start: 'A', edges: pairs(randEdges(rng, n, { extra: 2, connected: rng() < 0.6 })) }; },
  format: (i) => `start ${i.start}; ${fmt(i.edges, '-')}`,
  run(input, rec) {
    const nodes = nodesN(input.n);
    const adj = undirAdj(nodes, input.edges);
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), false, false);
    const visited = new Set<string>(); const order: string[] = []; const stack: string[] = []; const finished = new Set<string>();
    const view = (em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {};
      for (const v of visited) nm[v] = 'visited';
      for (const v of finished) nm[v] = 'done';
      if (stack.length) nm[stack[stack.length - 1]] = 'active';
      const labels: Record<string, string> = {}; order.forEach((v, i) => { labels[v] = String(i + 1); });
      return [graphPanel(nodes, edges, nm, em, labels),
        { kind: 'items' as const, title: 'Path back (top is where we are)', variant: 'stack' as const, items: [...stack] },
        { kind: 'items' as const, title: 'Visit order', variant: 'set' as const, items: [...order] }];
    };
    const go = (u: string) => {
      visited.add(u); order.push(u); stack.push(u); rec.write();
      rec.frame({ line: 'enter', note: `Arrive at ${u} (visit number ${order.length}). It goes on top of the path, so we always know the way back.`, panels: view(), vars: { u } });
      for (const v of adj[u]) {
        rec.compare();
        const em: Record<string, Mark> = { [`${u}-${v}`]: 'active' };
        if (visited.has(v)) { rec.frame({ line: 'seen', note: `${v} has been visited already, so we do not walk into it again. This is what stops us circling a loop forever.`, panels: view(em), vars: { u, v } }); continue; }
        rec.frame({ line: 'rec', note: `${v} is new, so we go deeper into it right away and leave ${u}'s other neighbours for later.`, panels: view(em), vars: { u, v } });
        go(v);
      }
      stack.pop(); finished.add(u);
      rec.frame({ line: 'exit', note: `Dead end: ${u} has nothing new left. We step back to ${stack.length ? stack[stack.length - 1] : 'the start, so the search is over'} and try its next option.`, panels: view(), vars: { u } });
    };
    go(input.start);
    rec.frame({ line: 'done', note: `Done. We reached ${order.length} of ${input.n} nodes, going deep first: ${order.join(', ')}.${order.length < input.n ? ' The others are in a separate piece of the graph.' : ''}`, panels: view(), vars: {} });
    return order;
  },
  reference(input) {
    const adj = undirAdj(nodesN(input.n), input.edges);
    const seen = new Set<string>(); const out: string[] = []; const st = [input.start];
    while (st.length) { const u = st.pop()!; if (seen.has(u)) continue; seen.add(u); out.push(u); for (const v of [...adj[u]].reverse()) if (!seen.has(v)) st.push(v); }
    return out;
  },
};

/* ---------------- Topological sort (Kahn) ---------------- */
function validOrder(order: string[], es: Pair[]) {
  const pos = new Map(order.map((v, i) => [v, i]));
  return es.every(([a, b]) => pos.get(a)! < pos.get(b)!);
}
function hasDirectedCycle(n: number, es: Pair[]) {
  const nodes = nodesN(n); const adj = dirAdj(nodes, es); const color: Record<string, number> = {};
  const go = (u: string): boolean => { color[u] = 1; for (const v of adj[u]) { if (color[v] === 1) return true; if (!color[v] && go(v)) return true; } color[u] = 2; return false; };
  return nodes.some((x) => !color[x.id] && go(x.id));
}
interface TIn { n: number; edges: Pair[] }
export const topoKahn: AlgoDef<TIn> = {
  id: 'graph-topo-kahn',
  layout: 'columns',
  title: 'Topological Sort (Kahn)',
  summary: 'Repeatedly remove a node with in-degree 0, lowering its neighbours in-degrees. If you cannot remove them all there is a cycle.',
  intuition: 'Think of course prerequisites. A course with nothing left to wait for can be taken now; taking it frees the courses that were waiting on it. If courses remain but each one is still waiting on another, they wait on each other in a circle and no order exists.',
  invariant: 'The queue holds exactly the unprocessed nodes whose prerequisites have all been processed (in-degree 0).',
  traps: [
    'If the output has fewer than V nodes, the graph has a cycle: there is no valid order.',
    'Compute in-degrees for every node first, including nodes with no edges.',
    'Many valid orders usually exist. Validate by checking each edge goes forward, not by comparing to one expected list.',
    'Edge direction: for "a needs b" decide whether the edge is b to a, and keep it consistent.',
  ],
  variations: ['DFS post-order reversed gives another topological order.', 'Lexicographically smallest order with a min-heap.', 'Longest path in a DAG / parallel course scheduling by levels.'],
  problems: [{ n: 207, title: 'Course Schedule' }, { n: 210, title: 'Course Schedule II' }, { n: 310, title: 'Minimum Height Trees' }, { n: 269, title: 'Alien Dictionary' }],
  complexity: { time: 'O(V + E)', space: 'O(V + E)', why: 'Each node is queued once and each edge decrements one in-degree once.' },
  code: [
    { key: 'init', text: 'indeg = count incoming edges; queue = nodes with indeg 0;' },
    { key: 'pop', text: 'while (queue.length) { const u = queue.shift(); order.push(u);' },
    { key: 'dec', text: '  for (const v of adj[u]) { indeg[v]--;' },
    { key: 'push', text: '    if (indeg[v] === 0) queue.push(v); }' },
    { key: 'ok', text: '}  return order.length === n ? order : CYCLE;' },
    { key: 'cycle', text: 'return CYCLE; // some nodes never reached indegree 0' },
  ],
  presets: [
    { label: 'Course prerequisites (DAG)', input: { n: 6, edges: [['A', 'C'], ['B', 'C'], ['C', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F']] } },
    { label: 'Contains a cycle', input: { n: 5, edges: [['A', 'B'], ['B', 'C'], ['C', 'B'], ['C', 'D'], ['A', 'E']] } },
    { label: 'No edges', input: { n: 3, edges: [] } },
  ],
  random: (rng) => {
    const n = rint(rng, 2, 8); const es: Pair[] = [];
    const ids = ALL_NODES.slice(0, n).map((x) => x.id); const cyc = rng() < 0.4;
    for (let t = 0; t < n + 1; t++) {
      const a = rint(rng, 0, n - 1), b = rint(rng, 0, n - 1);
      if (a === b || (!cyc && a > b)) continue;
      if (!es.some(([x, y]) => x === ids[a] && y === ids[b])) es.push([ids[a], ids[b]]);
    }
    return { n, edges: es };
  },
  format: (i) => fmt(i.edges, '>') || '(no edges)',
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id);
    const adj = dirAdj(nodes, input.edges);
    const indeg: Record<string, number> = Object.fromEntries(ids.map((v) => [v, 0]));
    for (const [, b] of input.edges) indeg[b]++;
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), true, false);
    const queue = ids.filter((v) => indeg[v] === 0); const order: string[] = [];
    const view = (cur: string | null, em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {};
      for (const v of order) nm[v] = 'done';
      for (const v of queue) nm[v] = 'compare';
      if (cur) nm[cur] = 'active';
      const labels: Record<string, string> = {}; for (const v of ids) if (!order.includes(v)) labels[v] = `in ${indeg[v]}`;
      return [graphPanel(nodes, edges, nm, em, labels),
        { kind: 'table' as const, title: 'Prerequisites still waiting on', rowLabels: ['in'], colLabels: ids, cells: [ids.map((v) => indeg[v])] },
        { kind: 'items' as const, title: 'Ready now (nothing left to wait for)', variant: 'queue' as const, items: [...queue] },
        { kind: 'items' as const, title: 'Order decided so far', variant: 'set' as const, items: [...order] }];
    };
    rec.frame({ line: 'init', note: `First count how many prerequisites each node is waiting on. Ones waiting on nothing (${queue.join(', ') || 'none'}) are ready right away.`, panels: view(null), vars: { queued: queue.length } });
    while (queue.length) {
      const u = queue.shift()!; order.push(u); rec.write();
      rec.frame({ line: 'pop', note: `${u} is ready, so it goes next in the order. Nothing it depended on is left undone.`, panels: view(u), vars: { u } });
      for (const v of adj[u]) {
        indeg[v]--; rec.compare();
        const em: Record<string, Mark> = { [`${u}-${v}`]: 'active' };
        rec.frame({ line: 'dec', note: `${u} is done, so ${v} has one less thing to wait for (${indeg[v]} left).`, panels: view(u, em), vars: { u, v, indeg: indeg[v] } });
        if (indeg[v] === 0) { queue.push(v); rec.frame({ line: 'push', note: `${v} is not waiting on anything now, so it becomes ready.`, panels: view(u, em), vars: { v } }); }
      }
    }
    if (order.length === input.n) {
      rec.frame({ line: 'ok', note: `All ${input.n} nodes got a place, so a valid order exists: every node comes after what it depends on.`, panels: view(null), vars: { placed: order.length } });
    } else {
      rec.frame({ line: 'cycle', note: `Nothing is ready, yet only ${order.length} of ${input.n} nodes are placed. The rest wait on each other in a circle, so no valid order exists.`, panels: view(null), vars: { placed: order.length } });
    }
    return { acyclic: order.length === input.n, orderValid: order.length === input.n && validOrder(order, input.edges) };
  },
  reference: (i) => { const c = hasDirectedCycle(i.n, i.edges); return { acyclic: !c, orderValid: !c }; },
};

/* ---------------- Cycle detection ---------------- */
interface CIn { n: number; directed: boolean; edges: Pair[] }
function refCycle(i: CIn): boolean {
  if (i.directed) return hasDirectedCycle(i.n, i.edges);
  const p: Record<string, string> = Object.fromEntries(nodesN(i.n).map((x) => [x.id, x.id]));
  const f = (x: string): string => (p[x] === x ? x : (p[x] = f(p[x])));
  for (const [a, b] of i.edges) { const ra = f(a), rb = f(b); if (ra === rb) return true; p[ra] = rb; }
  return false;
}
export const cycle: AlgoDef<CIn> = {
  id: 'graph-cycle',
  title: 'Cycle Detection (directed and undirected)',
  summary: 'DFS with three colours finds cycles in directed graphs; DFS with a parent check finds them in undirected graphs.',
  intuition: 'Directed: a cycle exists exactly when DFS meets a node that is still on the current path (grey). Undirected: meeting a visited node that is not the one you just came from means two different routes join, which closes a cycle.',
  invariant: 'Grey nodes are exactly the current DFS path. Black nodes are fully explored and cannot be part of a cycle through the current path.',
  traps: [
    'In a directed graph a visited node is NOT automatically a cycle (it may be black from another branch). Only a grey node is.',
    'In an undirected graph skip the parent edge, otherwise every edge looks like a 2-node cycle.',
    'Run DFS from every unvisited node: the cycle may be in another component.',
    'Parallel edges in an undirected multigraph are a cycle even though the parent check hides them; track edge ids if they can occur.',
  ],
  variations: ['Undirected: union-find reports a cycle when an edge joins two nodes already connected.', 'Directed: Kahn leftover nodes also prove a cycle.', 'Find the actual cycle by keeping parent pointers.'],
  problems: [{ n: 207, title: 'Course Schedule' }, { n: 684, title: 'Redundant Connection' }, { n: 261, title: 'Graph Valid Tree' }, { n: 802, title: 'Find Eventual Safe States' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'One DFS over all nodes and edges; colours and the recursion path take O(V).' },
  code: [
    { key: 'enter', text: 'function dfs(u, parent) { color[u] = GREY;' },
    { key: 'nbr', text: '  for (const v of adj[u]) {' },
    { key: 'par', text: '    if (!directed && v === parent) continue;' },
    { key: 'hit', text: '    if (color[v] === GREY || (!directed && color[v] === BLACK)) return true; // cycle' },
    { key: 'rec', text: '    if (color[v] === WHITE && dfs(v, u)) return true;' },
    { key: 'exit', text: '  } color[u] = BLACK; return false; }' },
    { key: 'none', text: 'return false; // no cycle found' },
  ],
  presets: [
    { label: 'Directed with cycle', input: { n: 5, directed: true, edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B'], ['A', 'E']] } },
    { label: 'Directed DAG (diamond)', input: { n: 4, directed: true, edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']] } },
    { label: 'Undirected with cycle', input: { n: 5, directed: false, edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E']] } },
    { label: 'Undirected tree', input: { n: 5, directed: false, edges: [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']] } },
  ],
  random: (rng) => {
    const n = rint(rng, 2, 7); const directed = rng() < 0.5;
    const es = pairs(randEdges(rng, n, { directed, extra: rint(rng, 0, 2), connected: rng() < 0.6 }));
    return { n, directed, edges: es };
  },
  format: (i) => `${i.directed ? 'directed' : 'undirected'}; ${fmt(i.edges, i.directed ? '>' : '-')}`,
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id);
    const adj = input.directed ? dirAdj(nodes, input.edges) : undirAdj(nodes, input.edges);
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), input.directed, false);
    const color: Record<string, 0 | 1 | 2> = Object.fromEntries(ids.map((v) => [v, 0]));
    const path: string[] = [];
    const view = (em: Record<string, Mark> = {}, extra: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {};
      for (const v of ids) if (color[v] === 1) nm[v] = 'active'; else if (color[v] === 2) nm[v] = 'done';
      return [graphPanel(nodes, edges, { ...nm, ...extra }, em), { kind: 'items' as const, title: 'Path we are on right now', variant: 'stack' as const, items: [...path] }];
    };
    const go = (u: string, parent: string | null): boolean => {
      color[u] = 1; path.push(u); rec.write();
      rec.frame({ line: 'enter', note: `Step onto ${u}. It is on our current path (grey) until we finish exploring from it.`, panels: view(), vars: { u, parent } });
      for (const v of adj[u]) {
        rec.compare();
        const em: Record<string, Mark> = { [`${u}-${v}`]: 'active' };
        if (!input.directed && v === parent) { rec.frame({ line: 'par', note: `${v} is just where we came from. Walking back along the same road is not a loop, so we skip it.`, panels: view(em), vars: { u, v } }); continue; }
        if (color[v] === 1 || (!input.directed && color[v] === 2)) {
          rec.frame({ line: 'hit', note: input.directed ? `${v} is already on our current path, so this road leads back to where we are still walking: a loop (cycle).` : `${v} was reached already by another road, so two different routes meet: that is a loop (cycle).`, panels: view(em, { [v]: 'swap' }), vars: { u, v } });
          return true;
        }
        if (color[v] === 2) { rec.frame({ line: 'hit', note: `${v} was fully explored earlier and does not lead back to our path, so no loop here.`, panels: view(em), vars: { u, v } }); continue; }
        rec.frame({ line: 'rec', note: `${v} is new, so we explore from it.`, panels: view(em), vars: { u, v } });
        if (go(v, u)) return true;
      }
      color[u] = 2; path.pop();
      rec.frame({ line: 'exit', note: `Everything from ${u} is explored with no loop, so it leaves the path (black).`, panels: view(), vars: { u } });
      return false;
    };
    for (const v of ids) if (color[v] === 0 && go(v, null)) return true;
    rec.frame({ line: 'none', note: 'Every node is explored and no road led back onto the path, so there is no cycle.', panels: view(), vars: {} });
    return false;
  },
  reference: refCycle,
};
