import type { GraphEdge, GraphNode, Mark, Panel } from '../engine/types';

export const ALL_NODES: GraphNode[] = [
  { id: 'A', x: 10, y: 45 }, { id: 'B', x: 30, y: 12 }, { id: 'C', x: 30, y: 78 }, { id: 'D', x: 54, y: 12 },
  { id: 'E', x: 54, y: 78 }, { id: 'F', x: 76, y: 28 }, { id: 'G', x: 76, y: 62 }, { id: 'H', x: 92, y: 45 },
];
export const nodesN = (n: number): GraphNode[] => ALL_NODES.slice(0, n);
export type WEdge = [string, string, number];

export const rint = (rng: () => number, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

/** Random edge list on the first n nodes. Tree skeleton (a to an earlier node) plus extra edges; no duplicate pairs. */
export function randEdges(rng: () => number, n: number, opts: { directed?: boolean; wlo?: number; whi?: number; extra?: number; connected?: boolean } = {}): WEdge[] {
  const ids = ALL_NODES.slice(0, n).map((x) => x.id);
  const { directed = false, wlo = 1, whi = 9, extra = 3, connected = true } = opts;
  const edges: WEdge[] = [];
  const has = (a: string, b: string) => edges.some(([x, y]) => (x === a && y === b) || (!directed && x === b && y === a));
  for (let k = 1; k < n; k++) {
    if (connected || rng() < 0.8) {
      const p = ids[Math.floor(rng() * k)];
      edges.push(directed && rng() < 0.3 ? [ids[k], p, rint(rng, wlo, whi)] : [p, ids[k], rint(rng, wlo, whi)]);
    }
  }
  for (let t = 0; t < extra; t++) {
    const a = ids[Math.floor(rng() * n)], b = ids[Math.floor(rng() * n)];
    if (a !== b && !has(a, b)) edges.push([a, b, rint(rng, wlo, whi)]);
  }
  return edges;
}

export const toEdges = (es: WEdge[], directed: boolean, weighted = true): GraphEdge[] =>
  es.map(([from, to, w]) => (weighted ? { from, to, w, directed } : { from, to, directed }));

export function graphPanel(nodes: GraphNode[], edges: GraphEdge[], nodeMarks: Record<string, Mark> = {}, edgeMarks: Record<string, Mark> = {}, labels: Record<string, string> = {}, title?: string): Panel {
  return { kind: 'graph', title, nodes, edges, nodeMarks, edgeMarks, labels };
}

export const INF = '∞';
export const sortObj = <T>(o: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
export const fmtEdges = (es: WEdge[], sep = '-') => es.map(([a, b, w]) => `${a}${sep}${b}:${w}`).join(' ');
export function parseWEdges(text: string, sep: string): WEdge[] | null {
  const out: WEdge[] = [];
  for (const t of text.split(/[\s,]+/).filter(Boolean)) {
    const m = t.match(new RegExp(`^([A-H])${sep}([A-H]):(-?\\d+)$`));
    if (!m || m[1] === m[2]) return null;
    out.push([m[1], m[2], Number(m[3])]);
  }
  return out;
}
