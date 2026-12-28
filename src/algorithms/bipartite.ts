import type { AlgoDef, Mark } from '../engine/types';
import { graphPanel, nodesN, randEdges, rint, toEdges, type WEdge } from './gutil';

type Pair = [string, string];
interface In { n: number; edges: Pair[] }
const adjOf = (n: number, es: Pair[]) => { const adj: Record<string, string[]> = Object.fromEntries(nodesN(n).map((x) => [x.id, [] as string[]])); for (const [a, b] of es) { adj[a].push(b); adj[b].push(a); } for (const k of Object.keys(adj)) adj[k].sort(); return adj; };

export const bipartite: AlgoDef<In> = {
  id: 'graph-bipartite',
  layout: 'columns',
  title: 'Bipartite Check (2-colouring)',
  summary: 'Colour nodes with two colours so every edge joins different colours. BFS and give each neighbour the opposite colour; a clash means an odd cycle.',
  intuition: 'If a graph can be split into two teams with every edge crossing between teams, then colours must alternate along every path. Colour the start, give each neighbour the opposite colour, and if you ever find an edge whose ends share a colour, the alternation is impossible.',
  invariant: 'Every coloured node has a colour different from all of its already-coloured neighbours that were processed so far.',
  traps: [
    'The graph may be disconnected: start a new BFS from every uncoloured node.',
    'A graph is bipartite exactly when it has no odd-length cycle.',
    'Check the colour on already-coloured neighbours (equal means failure), do not just skip visited nodes.',
    'Self-loops make a graph non-bipartite.',
  ],
  variations: ['DFS colouring gives the same answer.', 'Union-find with node and enemy-of-node sets.', 'Possible Bipartition: people who dislike each other must be split in two groups.'],
  problems: [{ n: 785, title: 'Is Graph Bipartite?' }, { n: 886, title: 'Possible Bipartition' }],
  complexity: { time: 'O(V + E)', space: 'O(V)', why: 'Every node is queued once and every edge is examined from both ends.' },
  code: [
    { key: 'start', text: 'for (const s of nodes) if (color[s] === undefined) { color[s] = 0; queue.push(s);' },
    { key: 'pop', text: '  while (queue.length) { const u = queue.shift();' },
    { key: 'nbr', text: '    for (const v of adj[u]) {' },
    { key: 'paint', text: '      if (color[v] === undefined) { color[v] = 1 - color[u]; queue.push(v); }' },
    { key: 'ok', text: '      else if (color[v] !== color[u]) continue;  // different colours, fine' },
    { key: 'clash', text: '      else return false;  // same colour on an edge: odd cycle' },
    { key: 'done', text: '} } } return true;' },
  ],
  presets: [
    { label: 'What if the ring has an even number of people?', input: { n: 6, edges: [['A', 'B'], ['B', 'D'], ['D', 'F'], ['F', 'E'], ['E', 'C'], ['C', 'A']] } },
    { label: 'What if three people all know each other?', input: { n: 4, edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']] } },
    { label: 'What if the group is split into two separate crowds?', input: { n: 5, edges: [['A', 'B'], ['C', 'D'], ['D', 'E']] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 8); return { n, edges: randEdges(rng, n, { extra: rint(rng, 0, 3), connected: rng() < 0.6 }).map(([a, b]) => [a, b] as Pair) }; },
  format: (i) => i.edges.map(([a, b]) => `${a}-${b}`).join(' ') || '(no edges)',
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id); const adj = adjOf(input.n, input.edges);
    const edges = toEdges(input.edges.map(([a, b]) => [a, b, 0] as WEdge), false, false);
    const color: Record<string, number> = {}; const queue: string[] = [];
    const view = (cur: string | null, em: Record<string, Mark> = {}, bad: string[] = []) => {
      const nm: Record<string, Mark> = {}; const labels: Record<string, string> = {};
      for (const [v, c] of Object.entries(color)) { nm[v] = c === 0 ? 'found' : 'swap'; labels[v] = c === 0 ? 'red' : 'blue'; }
      if (cur) nm[cur] = 'active'; for (const b of bad) nm[b] = 'compare';
      return [graphPanel(nodes, edges, nm, em, labels), { kind: 'items' as const, title: 'Waiting to be checked (front is next)', variant: 'queue' as const, items: [...queue] }];
    };
    for (const s of ids) {
      if (s in color) continue;
      color[s] = 0; queue.push(s); rec.write();
      rec.frame({ line: 'start', note: `${s} has no colour yet. We start a new piece of the graph here and paint it red.`, panels: view(s), vars: { s } });
      while (queue.length) {
        const u = queue.shift()!;
        rec.frame({ line: 'pop', note: `${u} is ${color[u] === 0 ? 'red' : 'blue'}, so every neighbour must be ${color[u] === 0 ? 'blue' : 'red'}: friends cannot share a colour.`, panels: view(u), vars: { u } });
        for (const v of adj[u]) {
          rec.compare(); const em: Record<string, Mark> = { [`${u}-${v}`]: 'active' };
          if (!(v in color)) { color[v] = 1 - color[u]; queue.push(v); rec.write(); rec.frame({ line: 'paint', note: `${v} has no colour yet, so it gets the opposite one (${color[v] === 0 ? 'red' : 'blue'}).`, panels: view(u, em), vars: { u, v } }); }
          else if (color[v] !== color[u]) rec.frame({ line: 'ok', note: `${v} already has the opposite colour, so this link is fine.`, panels: view(u, em), vars: { u, v } });
          else { rec.frame({ line: 'clash', note: `${u} and ${v} are linked but both ${color[u] === 0 ? 'red' : 'blue'}. The colours cannot alternate here, which means there is a loop with an odd number of links. Two colours are not enough, however you try. Takeaway: a ring with an odd number of links can never alternate.`, panels: view(u, em, [u, v]), vars: { u, v } }); return false; }
        }
      }
    }
    rec.frame({ line: 'done', note: `Takeaway: all ${input.edges.length} links join a red node to a blue one, so the ${input.n} nodes split cleanly into two teams (${Object.values(color).filter((c) => c === 0).length} red, ${Object.values(color).filter((c) => c === 1).length} blue).`, panels: view(null), vars: {} });
    return true;
  },
  reference(input) {
    const adj = adjOf(input.n, input.edges); const col: Record<string, number> = {};
    const go = (u: string, c: number): boolean => { col[u] = c; for (const v of adj[u]) { if (!(v in col)) { if (!go(v, 1 - c)) return false; } else if (col[v] === c) return false; } return true; };
    return nodesN(input.n).every((x) => x.id in col || go(x.id, 0));
  },
};
