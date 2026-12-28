import type { AlgoDef, Mark } from '../engine/types';
import { graphPanel, nodesN, rint, toEdges, type WEdge } from './gutil';

type Pair = [string, string];
interface In { n: number; ops: Pair[] }

export const unionFind: AlgoDef<In> = {
  id: 'graph-union-find',
  title: 'Union-Find (Disjoint Set Union)',
  summary: 'Track which nodes are connected. find() returns a set representative; union() merges two sets. Path compression and union by rank make both almost O(1).',
  intuition: 'Every group has one leader. Two nodes are in the same group exactly when they have the same leader. To merge groups, the leader of the smaller group follows the leader of the bigger one, and anyone we look up gets pointed straight at the leader so the next lookup is quick.',
  invariant: 'parent[] encodes a forest. Following parent pointers from any node reaches the root of its set, and rank[root] is an upper bound on the tree height.',
  traps: [
    'Union the roots (find(a), find(b)), never a and b themselves.',
    'If both roots are equal the nodes are already connected: do not union, and do not decrement the component count. This is how you detect a cycle.',
    'Rank is only updated when two equal ranks merge. Path compression makes rank an upper bound, not the exact height.',
    'Without compression and rank, a chain gives O(n) finds.',
  ],
  variations: ['Track component sizes and the largest component.', 'Weighted union-find (store ratio to the parent), as in Evaluate Division.', 'Offline connectivity with deletions by processing in reverse.'],
  problems: [{ n: 547, title: 'Number of Provinces' }, { n: 684, title: 'Redundant Connection' }, { n: 323, title: 'Number of Connected Components in an Undirected Graph' }, { n: 990, title: 'Satisfiability of Equality Equations' }],
  complexity: { time: 'O(m * alpha(n)) for m operations', space: 'O(n)', why: 'With path compression and union by rank each operation costs the inverse Ackermann function, below 5 for any practical n.' },
  code: [
    { key: 'init', text: 'parent[i] = i; rank[i] = 0; count = n;' },
    { key: 'op', text: 'for (const [a, b] of unions) {' },
    { key: 'find', text: '  const ra = find(a), rb = find(b);  // find() compresses the path' },
    { key: 'same', text: '  if (ra === rb) continue;  // already connected' },
    { key: 'rank', text: '  if (rank[ra] < rank[rb]) parent[ra] = rb;' },
    { key: 'rank2', text: '  else if (rank[ra] > rank[rb]) parent[rb] = ra;' },
    { key: 'tie', text: '  else { parent[rb] = ra; rank[ra]++; }  count--;' },
    { key: 'done', text: '}  return count;' },
  ],
  presets: [
    { label: 'Chain then merge', input: { n: 6, ops: [['A', 'B'], ['B', 'C'], ['D', 'E'], ['C', 'E'], ['A', 'D']] } },
    { label: 'Path compression in action', input: { n: 6, ops: [['A', 'B'], ['C', 'D'], ['A', 'C'], ['E', 'F'], ['A', 'E'], ['D', 'F']] } },
    { label: 'A redundant link (loop)', input: { n: 4, ops: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']] } },
    { label: 'Single node, no ops', input: { n: 1, ops: [] } },
  ],
  random: (rng) => { const n = rint(rng, 2, 8); const ids = nodesN(n).map((x) => x.id); const ops: Pair[] = []; const m = rint(rng, 1, n + 2); for (let k = 0; k < m; k++) { const a = ids[rint(rng, 0, n - 1)], b = ids[rint(rng, 0, n - 1)]; if (a !== b) ops.push([a, b]); } return { n, ops }; },
  format: (i) => `${i.n} nodes; ${i.ops.map(([a, b]) => `${a}-${b}`).join(' ') || '(none)'}`,
  run(input, rec) {
    const nodes = nodesN(input.n); const ids = nodes.map((x) => x.id);
    const parent: Record<string, string> = Object.fromEntries(ids.map((v) => [v, v]));
    const rank: Record<string, number> = Object.fromEntries(ids.map((v) => [v, 0]));
    let count = input.n; const done: Pair[] = [];
    const view = (hi: string[] = [], em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {}; for (const v of hi) nm[v] = 'active';
      const labels: Record<string, string> = {}; for (const v of ids) if (parent[v] === v) labels[v] = `root r${rank[v]}`;
      const marks: Record<number, Mark> = {}; hi.forEach((v) => { marks[ids.indexOf(v)] = 'active'; });
      return [
        graphPanel(nodes, toEdges(done.map(([a, b]) => [a, b, 0] as WEdge), false, false), nm, em, labels),
        { kind: 'array' as const, title: `Who each node follows (nodes ${ids.join(' ')})`, items: ids.map((v) => parent[v]), marks },
        { kind: 'array' as const, title: 'How tall each group tree is', items: ids.map((v) => rank[v]) },
      ];
    };
    const find = (x: string): string => {
      const path: string[] = []; let r = x;
      while (parent[r] !== r) { path.push(r); r = parent[r]; rec.compare(); }
      for (const p of path) if (parent[p] !== r) { parent[p] = r; rec.write(); }
      return r;
    };
    rec.frame({ line: 'init', note: `Everyone starts alone as their own leader, so there are ${count} separate groups.`, panels: view(), vars: { count } });
    for (const [a, b] of input.ops) {
      const pa = parent[a], pb = parent[b];
      const ra = find(a), rb = find(b);
      const compressed = parent[a] !== pa || parent[b] !== pb;
      rec.frame({ line: 'find', note: `${a} belongs to the group led by ${ra}, and ${b} to the group led by ${rb}.${compressed ? ' While looking, we pointed the nodes on the way straight at their leader to make future lookups quick.' : ''}`, panels: view([a, b]), vars: { a, b, ra, rb } });
      if (ra === rb) { rec.frame({ line: 'same', note: `Same leader (${ra}): ${a} and ${b} are already connected, so there is nothing to merge. As a road, this one would close a loop.`, panels: view([ra]), vars: { ra, rb, count } }); continue; }
      done.push([a, b]); count--; rec.write();
      if (rank[ra] < rank[rb]) { parent[ra] = rb; rec.frame({ line: 'rank', note: `Merge: ${ra}'s group is shorter, so it follows ${rb}. Putting the short tree under the tall one keeps lookups quick.`, panels: view([ra, rb]), vars: { count } }); }
      else if (rank[ra] > rank[rb]) { parent[rb] = ra; rec.frame({ line: 'rank2', note: `Merge: ${rb}'s group is shorter, so it follows ${ra}.`, panels: view([ra, rb]), vars: { count } }); }
      else { parent[rb] = ra; rank[ra]++; rec.frame({ line: 'tie', note: `Both groups are equally tall, so either can lead. ${rb} follows ${ra}, and the tree grows one level taller. This is the only time it grows.`, panels: view([ra, rb]), vars: { count } }); }
    }
    rec.frame({ line: 'done', note: `Done: ${count} group${count === 1 ? '' : 's'} left from ${input.n} nodes after ${input.n - count} successful merge${input.n - count === 1 ? '' : 's'}.`, panels: view(), vars: { count } });
    const groups: Record<string, string[]> = {};
    for (const v of ids) (groups[find(v)] ??= []).push(v);
    return Object.values(groups).map((g) => g.sort()).sort((x, y) => x[0].localeCompare(y[0]));
  },
  reference(input) {
    const ids = nodesN(input.n).map((x) => x.id); const seen = new Set<string>(); const out: string[][] = [];
    for (const s of ids) {
      if (seen.has(s)) continue;
      const comp: string[] = []; const st = [s]; seen.add(s);
      while (st.length) { const u = st.pop()!; comp.push(u); for (const [a, b] of input.ops) { const w = a === u ? b : b === u ? a : null; if (w && !seen.has(w)) { seen.add(w); st.push(w); } } }
      out.push(comp.sort());
    }
    return out.sort((x, y) => x[0].localeCompare(y[0]));
  },
};
