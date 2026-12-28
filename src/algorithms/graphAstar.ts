import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { itemsP } from './viz';

type P = [number, number];
const find = (rows: string[], ch: string): P => { for (let r = 0; r < rows.length; r++) { const c = rows[r].indexOf(ch); if (c >= 0) return [r, c]; } return [0, 0]; };
const D: P[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const bfsLen = (rows: string[]): { len: number; seen: number } => {
  const R = rows.length, C = rows[0].length;
  const s = find(rows, 'S'), g = find(rows, 'G');
  const dist = rows.map((r) => r.split('').map(() => -1));
  dist[s[0]][s[1]] = 0;
  const q: P[] = [s];
  let seen = 0;
  for (let i = 0; i < q.length; i++) {
    const [r, c] = q[i]; seen++;
    if (r === g[0] && c === g[1]) return { len: dist[r][c], seen };
    for (const [dr, dc] of D) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nc >= 0 && nr < R && nc < C && rows[nr][nc] !== '#' && dist[nr][nc] < 0) { dist[nr][nc] = dist[r][c] + 1; q.push([nr, nc]); } }
  }
  return { len: -1, seen };
};

export const astar: AlgoDef<{ rows: string[] }> = {
  id: 'graph-astar',
  layout: 'columns',
  title: 'A* Search on a Grid',
  summary: 'Dijkstra with a compass: always expand the open cell with the smallest f = g (cost so far) + h (Manhattan distance to the goal), so the search leans toward the goal instead of spreading in all directions.',
  intuition: 'BFS and Dijkstra explore everything closer than the goal, in every direction. A* adds an optimistic estimate of the remaining distance. Cells that are close to the start but point away from the goal get a large f and wait; cells on the way get a small f and are explored first. As long as the estimate never exceeds the true distance (admissible), the first time the goal is popped its cost is optimal.',
  invariant: 'When a cell is popped with the smallest f, g(cell) is the true shortest distance to it (the heuristic is consistent on a 4-connected grid with unit steps), and f never underestimates the best path through that cell.',
  traps: [
    'The heuristic must never overestimate: Manhattan distance is safe for 4-direction moves, but not if diagonal moves are allowed.',
    'With an overestimating heuristic A* is still fast but can return a non-shortest path.',
    'Return when the GOAL is popped from the open list, not when it is first pushed; the first push may carry a worse g.',
    'h = 0 turns A* into Dijkstra (BFS on a unit grid), and a perfect h makes it walk straight to the goal.',
  ],
  variations: ['Weighted A* trades optimality for speed (f = g + w * h).', 'Bidirectional search and IDA* reduce memory.', 'Octile or Euclidean heuristics for 8-direction movement.'],
  problems: [{ n: 1091, title: 'Shortest Path in Binary Matrix' }, { n: 773, title: 'Sliding Puzzle' }, { n: 752, title: 'Open the Lock' }],
  complexity: { time: 'O(b^d) worst case; O(V log V) with a good heuristic on a grid', space: 'O(V)', why: 'In the worst case the heuristic is useless and every cell is expanded, like Dijkstra; a heap makes each pop O(log V).' },
  code: [
    { key: 'init', text: 'open = [start]; g[start] = 0; f = g + manhattan(start, goal);' },
    { key: 'pop', text: 'cur = open.popMin(by f); if (cur === goal) return g[cur];' },
    { key: 'relax', text: 'for each neighbour n: if (g[cur] + 1 < g[n]) { g[n] = g[cur] + 1; open.push(n, f = g[n] + h(n)); }' },
    { key: 'none', text: 'return -1;   // open list ran dry: goal unreachable' },
    { key: 'done', text: 'return g[goal];' },
  ],
  presets: [
    { label: 'What if the way is wide open?', input: { rows: ['S....', '.....', '.....', '....G'] } },
    { label: 'What if a wall blocks the straight line?', input: { rows: ['S.#..', '..#..', '..#..', '....G'] } },
    { label: 'What if the goal is walled in?', input: { rows: ['S#.', '##.', '..G'] } },
  ],
  random: (rng) => {
    const R = randInt(rng, 1, 4), C = randInt(rng, R === 1 ? 2 : 1, 5);
    const rows = Array.from({ length: R }, () => Array.from({ length: C }, () => (rng() < 0.25 ? '#' : '.')).join(''));
    const g = rows.map((s) => s.split(''));
    g[0][0] = 'S'; g[R - 1][C - 1] = 'G';
    return { rows: g.map((x) => x.join('')) };
  },
  format: (i) => i.rows.join(' / '),
  run({ rows }, rec) {
    const R = rows.length, C = rows[0].length;
    const s = find(rows, 'S'), goal = find(rows, 'G');
    const h = (r: number, c: number) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);
    const g = rows.map((r) => r.split('').map(() => Infinity));
    const parent = new Map<string, string>();
    const open: { r: number; c: number; f: number; hh: number; seq: number }[] = [];
    const closed = new Set<string>();
    let seq = 0, expanded = 0, curCell: P | null = null;
    const key = (r: number, c: number) => `${r},${c}`;
    const view = (path: string[] = []) => {
      const marks: Record<string, Mark> = {};
      const cells = rows.map((row, r) => row.split('').map((ch, c) => {
        if (ch === '#') { marks[key(r, c)] = 'dim'; return '#'; }
        if (ch === 'S') return 'S';
        if (ch === 'G') return 'G';
        return g[r][c] === Infinity ? '' : g[r][c] + h(r, c);
      }));
      for (const k of closed) marks[k] = 'visited';
      for (const o of open) marks[key(o.r, o.c)] = 'compare';
      if (curCell) marks[key(curCell[0], curCell[1])] = 'active';
      for (const k of path) marks[k] = 'found';
      marks[key(s[0], s[1])] = marks[key(s[0], s[1])] ?? 'active';
      return [{ kind: 'grid' as const, title: 'The map (number = steps so far + straight-line guess to goal; outlined = waiting, shaded = searched, dim = wall)', cells, marks }, itemsP('Cells searched so far', [expanded], 'set')];
    };
    g[s[0]][s[1]] = 0;
    open.push({ r: s[0], c: s[1], f: h(s[0], s[1]), hh: h(s[0], s[1]), seq: seq++ });
    rec.frame({ line: 'init', note: `We start at S with 0 steps taken and a guess of ${h(s[0], s[1])} more to reach G (counting squares ignoring walls). It is the only cell waiting.`, panels: view(), vars: { f: h(s[0], s[1]) } });
    while (open.length) {
      open.sort((a, b) => a.f - b.f || a.hh - b.hh || a.seq - b.seq);
      const cur = open.shift()!;
      const k = key(cur.r, cur.c);
      if (closed.has(k)) continue;
      rec.compare(open.length + 1);
      curCell = [cur.r, cur.c];
      if (cur.r === goal[0] && cur.c === goal[1]) {
        const path: string[] = [];
        for (let x: string | undefined = k; x; x = parent.get(x)) path.push(x);
        const bfs = bfsLen(rows);
        rec.frame({ line: 'pop', note: `Takeaway: the goal is the most promising cell, so we are done. The shortest route is ${g[cur.r][cur.c]} steps. The guess let us search only ${expanded} cell${expanded === 1 ? '' : 's'}; a search with no guess (plain breadth-first) would have searched ${bfs.seen} on this same map.`, panels: view(path), vars: { length: g[cur.r][cur.c], expanded, bfsExpanded: bfs.seen } });
        return g[cur.r][cur.c];
      }
      closed.add(k); expanded++;
      rec.frame({ line: 'pop', note: `Search the waiting cell with the smallest total, ${cur.f} (${g[cur.r][cur.c]} steps taken + ${h(cur.r, cur.c)} guessed to go). Ties go to the cell that looks closer to the goal.`, panels: view(), vars: { r: cur.r, c: cur.c, g: g[cur.r][cur.c] } });
      for (const [dr, dc] of D) {
        const nr = cur.r + dr, nc = cur.c + dc;
        if (nr < 0 || nc < 0 || nr >= R || nc >= C || rows[nr][nc] === '#') continue;
        const ng = g[cur.r][cur.c] + 1;
        if (ng < g[nr][nc]) {
          g[nr][nc] = ng; parent.set(key(nr, nc), k); rec.write();
          open.push({ r: nr, c: nc, f: ng + h(nr, nc), hh: h(nr, nc), seq: seq++ });
        }
      }
      rec.frame({ line: 'relax', note: `Its neighbours are one step further and join the waiting cells. Those pointing toward the goal have a small guess, so they will be searched soon.`, panels: view(), vars: { open: open.length } });
    }
    curCell = null;
    rec.frame({ line: 'none', note: `Takeaway: nothing is left waiting and the goal was never reached, so it cannot be reached. ${expanded} cell${expanded === 1 ? '' : 's'} had to be searched to prove it.`, panels: view(), vars: { expanded } });
    return -1;
  },
  reference({ rows }) { return bfsLen(rows).len; },
};
