import type { AlgoDef, GraphEdge, GraphNode, Mark } from '../engine/types';

interface In { nodes: GraphNode[]; edges: [string, string][]; start: string }

const A: GraphNode[] = [
  { id: 'A', x: 50, y: 10 }, { id: 'B', x: 20, y: 35 }, { id: 'C', x: 80, y: 35 },
  { id: 'D', x: 8, y: 70 }, { id: 'E', x: 38, y: 70 }, { id: 'F', x: 66, y: 70 }, { id: 'G', x: 92, y: 70 },
];
const B: GraphNode[] = [
  { id: 'S', x: 10, y: 50 }, { id: 'P', x: 35, y: 20 }, { id: 'Q', x: 35, y: 80 }, { id: 'R', x: 62, y: 50 }, { id: 'T', x: 90, y: 50 }, { id: 'U', x: 62, y: 12 },
];

function adjacency(i: In): Record<string, string[]> {
  const adj: Record<string, string[]> = {};
  for (const n of i.nodes) adj[n.id] = [];
  for (const [a, b] of i.edges) { adj[a].push(b); adj[b].push(a); }
  for (const k of Object.keys(adj)) adj[k].sort();
  return adj;
}

export const bfs: AlgoDef<In> = {
  id: 'graph-bfs',
  layout: 'columns',
  title: 'Breadth-First Search',
  summary: 'Explore a graph level by level using a queue; the first time you reach a node is by a shortest path (in edges).',
  intuition: 'Think of ripples in a pond. The waiting line (a queue) is first-in first-out, so everything 1 step away is handled before anything 2 steps away. That is why the first time you reach a node is always by a shortest route.',
  invariant: 'The queue holds nodes in non-decreasing distance order, and every node in it already has its final distance.',
  traps: [
    'Mark a node visited when you enqueue it, not when you dequeue it, or it can be queued many times.',
    'BFS gives shortest paths only when every edge costs the same. With weights use Dijkstra.',
    'Disconnected graphs: nodes not reachable from the start never get a distance.',
    'Use a real queue (index pointer or deque). Array.shift() is O(n) in many languages.',
  ],
  variations: ['Multi-source BFS: start with several nodes in the queue.', 'BFS on a grid or an implicit state graph (word ladder).', '0-1 BFS with a deque for edges of cost 0 or 1.'],
  problems: [{ n: 102, title: 'Binary Tree Level Order Traversal' }, { n: 994, title: 'Rotting Oranges' }, { n: 127, title: 'Word Ladder' }, { n: 200, title: 'Number of Islands' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'Each node enters the queue once and each edge is looked at once from each end.' },
  code: [
    { key: 'init', text: 'dist = { [start]: 0 }; queue = [start];' },
    { key: 'loop', text: 'while (queue.length) {' },
    { key: 'pop', text: '  const u = queue.shift();' },
    { key: 'nbr', text: '  for (const v of adj[u]) {' },
    { key: 'check', text: '    if (v in dist) continue;' },
    { key: 'visit', text: '    dist[v] = dist[u] + 1; queue.push(v);' },
    { key: 'end', text: '  }' },
    { key: 'done', text: '}' },
  ],
  presets: [
    { label: 'Tree-like graph', input: { nodes: A, edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['C', 'G']], start: 'A' } },
    { label: 'With a cycle', input: { nodes: B, edges: [['S', 'P'], ['S', 'Q'], ['P', 'R'], ['Q', 'R'], ['R', 'T'], ['P', 'U']], start: 'S' } },
    { label: 'Long way vs short cut', input: { nodes: A, edges: [['A', 'B'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['A', 'C'], ['C', 'F']], start: 'A' } },
    { label: 'Disconnected', input: { nodes: A, edges: [['A', 'B'], ['B', 'D'], ['C', 'F'], ['F', 'G']], start: 'A' } },
  ],
  random: (rng) => {
    const nodes = rng() < 0.5 ? A : B;
    const ids = nodes.map((n) => n.id);
    const edges: [string, string][] = [];
    for (let k = 1; k < ids.length; k++) if (rng() < 0.85) edges.push([ids[Math.floor(rng() * k)], ids[k]]);
    for (let k = 0; k < 2; k++) { const a = ids[Math.floor(rng() * ids.length)]; const b = ids[Math.floor(rng() * ids.length)]; if (a !== b && !edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) edges.push([a, b]); }
    return { nodes, edges, start: ids[0] };
  },
  format: (i) => `start ${i.start}; ${i.edges.map(([a, b]) => `${a}-${b}`).join(' ')}`,
  run(input, rec) {
    const adj = adjacency(input);
    const dist: Record<string, number> = { [input.start]: 0 };
    const queue: string[] = [input.start];
    const order: string[] = [];
    const edges: GraphEdge[] = input.edges.map(([from, to]) => ({ from, to }));
    const view = (cur: string | null, edgeMarks: Record<string, Mark> = {}) => {
      const nodeMarks: Record<string, Mark> = {};
      for (const k of Object.keys(dist)) nodeMarks[k] = 'visited';
      for (const q of queue) nodeMarks[q] = 'compare';
      for (const o of order) nodeMarks[o] = 'done';
      if (cur) nodeMarks[cur] = 'active';
      const labels: Record<string, string> = {};
      for (const [k, d] of Object.entries(dist)) labels[k] = String(d);
      return [
        { kind: 'graph' as const, nodes: input.nodes, edges, nodeMarks, edgeMarks, labels },
        { kind: 'items' as const, title: 'Waiting to visit (front is next)', variant: 'queue' as const, items: [...queue] },
        { kind: 'items' as const, title: 'Finished, in order', variant: 'set' as const, items: [...order] },
      ];
    };
    rec.frame({ line: 'init', note: `We start at ${input.start}, which is 0 steps from itself. It goes into the waiting line.`, panels: view(null), vars: { start: input.start } });
    while (queue.length) {
      const u = queue.shift()!;
      rec.frame({ line: 'pop', note: `Take the node at the front of the line: ${u}, ${dist[u]} step${dist[u] === 1 ? '' : 's'} from the start. Everything closer has already been handled, so we now look at who ${u} can reach.`, panels: view(u), vars: { u, dist: dist[u] } });
      for (const v of adj[u]) {
        rec.compare();
        const key = `${u}-${v}`;
        const em: Record<string, Mark> = { [key]: 'active', [`${v}-${u}`]: 'active' };
        if (v in dist) {
          rec.frame({ line: 'check', note: `${v} was already reached (${dist[v]} step${dist[v] === 1 ? '' : 's'}) by a route at least as short, so we ignore this way in.`, panels: view(u, em), vars: { u, v } });
          continue;
        }
        dist[v] = dist[u] + 1;
        queue.push(v);
        rec.write();
        rec.frame({ line: 'visit', note: `${v} is new, so it is ${dist[v]} step${dist[v] === 1 ? '' : 's'} away. It joins the back of the line, behind everything that is closer.`, panels: view(u, em), vars: { u, v, dist: dist[v] } });
      }
      order.push(u);
      rec.frame({ line: 'end', note: `${u} is finished. Its neighbours are now waiting their turn.`, panels: view(null), vars: { u } });
    }
    rec.frame({ line: 'done', note: `The line is empty. ${Object.keys(dist).length} of ${input.nodes.length} nodes were reached, spread over ${Math.max(...Object.values(dist)) + 1} level${Math.max(...Object.values(dist)) ? 's' : ''}; the farthest is ${Math.max(...Object.values(dist))} step${Math.max(...Object.values(dist)) === 1 ? '' : 's'} away.${Object.keys(dist).length < input.nodes.length ? ' The rest cannot be reached at all.' : ''}`, panels: view(null), vars: {} });
    return Object.fromEntries(Object.entries(dist).sort(([a], [b]) => a.localeCompare(b)));
  },
  reference(input) {
    const adj = adjacency(input);
    const dist: Record<string, number> = {};
    let frontier = [input.start];
    let d = 0;
    while (frontier.length) {
      const next: string[] = [];
      for (const u of frontier) if (!(u in dist)) { dist[u] = d; next.push(...adj[u]); }
      frontier = next.filter((x) => !(x in dist));
      d++;
    }
    return Object.fromEntries(Object.entries(dist).sort(([a], [b]) => a.localeCompare(b)));
  },
};
