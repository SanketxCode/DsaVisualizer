import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { itemsP } from './viz';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const gridStr = (g: number[][]) => g.map((r) => r.join('')).join(' ');
const parseGrid = (vals: string) => (t: string): { g: number[][] } | null => {
  const rows = t.split(/[\s,]+/).filter(Boolean);
  if (rows.length < 1 || rows.length > 5 || !rows.every((r) => r.length === rows[0].length && r.length <= 6 && new RegExp(`^[${vals}]+$`).test(r))) return null;
  return { g: rows.map((r) => r.split('').map(Number)) };
};
const randGrid = (rng: () => number, w: number[]) => {
  const R = randInt(rng, 2, 4), C = randInt(rng, 2, 5);
  return { g: Array.from({ length: R }, () => Array.from({ length: C }, () => { const x = rng() * w.reduce((a, b) => a + b, 0); let s = 0; for (let k = 0; k < w.length; k++) { s += w[k]; if (x < s) return k; } return 0; })) };
};

// ---------- Number of islands ----------
export const gridIslands: AlgoDef<{ g: number[][] }> = {
  id: 'graph-grid-islands',
  title: 'Number of Islands (Grid Flood Fill)',
  summary: 'Scan the grid; each time you meet unvisited land, count a new island and flood-fill all land connected to it so it is never counted again.',
  intuition: 'The grid is an implicit graph where each land cell connects to its four neighbours. The number of islands is the number of connected components, and a flood fill from any cell visits exactly its component.',
  invariant: 'Every land cell already flooded belongs to an island that has been counted once; a land cell found by the scan that is not flooded must start a new island.',
  traps: [
    'Mark a cell visited when you enqueue or push it, not when you pop it, or the same cell is queued repeatedly.',
    'Check bounds before reading a neighbour (row and column can go negative or past the end).',
    'Diagonal cells are not neighbours unless the problem says so (the usual statement uses 4 directions).',
    'Recursive DFS can overflow the stack on a large grid; use an explicit stack or BFS, and mention it.',
  ],
  variations: ['Max area of island: count cells during the fill.', 'Number of islands in a stream of land additions: union-find.', 'Matrix too large for memory: process in chunks or use union-find with boundary merging.'],
  problems: [{ n: 200, title: 'Number of Islands' }, { n: 695, title: 'Max Area of Island' }, { n: 130, title: 'Surrounded Regions' }],
  complexity: { time: 'O(R * C)', space: 'O(R * C) worst case for the queue and visited marks', why: 'Each cell is visited a constant number of times: once by the scan and at most once by a flood fill.' },
  code: [
    { key: 'scan', text: 'for (r) for (c) if (grid[r][c] === 1 && !seen[r][c]) {' },
    { key: 'new', text: '  islands++; queue = [[r, c]]; seen[r][c] = true;' },
    { key: 'flood', text: '  while (queue.length) { [r, c] = queue.pop(); push each unseen land neighbour (mark seen) }' },
    { key: 'done', text: '} return islands;' },
  ],
  presets: [
    { label: 'Three islands', input: { g: [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]] } },
    { label: 'One big island', input: { g: [[1, 1], [1, 1]] } },
    { label: 'All water', input: { g: [[0, 0], [0, 0]] } },
    { label: 'Diagonal is not connected', input: { g: [[1, 0], [0, 1]] } },
  ],
  random: (rng) => randGrid(rng, [1, 1]),
  format: (i) => gridStr(i.g),
  parse: parseGrid('01'),
  run({ g }, rec) {
    const R = g.length, C = g[0].length;
    const lab = g.map((r) => r.map(() => 0));
    let count = 0;
    const view = (extra: Record<string, Mark> = {}) => {
      const marks: Record<string, Mark> = {};
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) marks[`${r},${c}`] = g[r][c] === 0 ? 'dim' : lab[r][c] ? 'done' : 'visited';
      return [{ kind: 'grid' as const, title: `Islands counted: ${count} (labelled cells show their island number; dim = water)`, cells: g.map((row, r) => row.map((_v, c) => (g[r][c] === 0 ? '~' : lab[r][c] || 'L'))), marks: { ...marks, ...extra } }];
    };
    rec.frame({ line: 'scan', note: 'We look at every cell in turn. Water (~) is ignored. Land marked L has not been claimed by any island yet.', panels: view(), vars: { islands: 0 } });
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (g[r][c] !== 1 || lab[r][c]) continue;
      count++; lab[r][c] = count;
      rec.frame({ line: 'new', note: `Found land that no earlier island reached, so this is a brand new island: number ${count}. Now we spread out from here to claim all of it.`, panels: view({ [`${r},${c}`]: 'active' }), vars: { islands: count, r, c } });
      const st: [number, number][] = [[r, c]];
      while (st.length) {
        const [cr, cc] = st.pop()!;
        for (const [dr, dc] of D4) {
          const nr = cr + dr, nc = cc + dc;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] !== 1 || lab[nr][nc]) continue;
          lab[nr][nc] = count; st.push([nr, nc]); rec.write();
          rec.frame({ line: 'flood', note: `This land touches island ${count} (up, down, left or right), so it belongs to it. Claiming it now means we never count it twice.`, panels: view({ [`${nr},${nc}`]: 'active', [`${cr},${cc}`]: 'compare' }), vars: { islands: count } });
        }
      }
    }
    rec.frame({ line: 'done', note: `Done: ${count} island${count === 1 ? '' : 's'}. Each one is a group of land cells joined up, down, left or right; diagonals do not join.`, panels: view(), vars: { islands: count } });
    return count;
  },
  reference({ g }) {
    const R = g.length, C = g[0].length;
    const p = Array.from({ length: R * C }, (_, i) => i);
    const f = (x: number): number => (p[x] === x ? x : (p[x] = f(p[x])));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c]) { if (r + 1 < R && g[r + 1][c]) p[f(r * C + c)] = f((r + 1) * C + c); if (c + 1 < C && g[r][c + 1]) p[f(r * C + c)] = f(r * C + c + 1); }
    const roots = new Set<number>();
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c]) roots.add(f(r * C + c));
    return roots.size;
  },
};

// ---------- Multi-source BFS: rotting oranges ----------
export const multiSourceBfs: AlgoDef<{ g: number[][] }> = {
  id: 'graph-multisource-bfs',
  title: 'Multi-Source BFS (Rotting Oranges)',
  summary: 'Start the BFS with every rotten orange in the queue at once; each round of the queue is one minute of spreading.',
  intuition: 'All sources spread at the same speed, so a single BFS that begins with all of them at distance 0 gives each cell its distance to the nearest source. The number of rounds until nothing changes is the time taken.',
  invariant: 'After round t the queue holds exactly the oranges that rotted at minute t, and every fresh orange within distance t of a source has rotted.',
  traps: [
    'Process the queue one level at a time (snapshot its size) so you can count minutes; counting every pop as a minute is wrong.',
    'Count fresh oranges at the start; if any remain after the BFS, the answer is -1.',
    'If there are no fresh oranges the answer is 0 even if there are no rotten ones either.',
    'Do not run a separate BFS per source: that is slower and does not give the minimum over sources directly.',
  ],
  variations: ['01 Matrix: distance to nearest zero from every cell.', 'Walls and Gates: distance to nearest gate.', 'Grid infection: same pattern, and a follow-up asks what to do when the matrix is too big for memory.'],
  problems: [{ n: 994, title: 'Rotting Oranges' }, { n: 542, title: '01 Matrix' }, { n: 286, title: 'Walls and Gates' }],
  complexity: { time: 'O(R * C)', space: 'O(R * C)', why: 'Each cell enters the queue at most once and has four neighbours.' },
  code: [
    { key: 'init', text: 'queue = all rotten cells; fresh = count of fresh cells; minutes = 0;' },
    { key: 'round', text: 'while (queue.length && fresh > 0) { for (size = queue.length; size--; ) {' },
    { key: 'spread', text: '  pop (r, c); each fresh neighbour: make it rotten, fresh--, queue.push }' },
    { key: 'tick', text: '  minutes++; }' },
    { key: 'done', text: 'return fresh === 0 ? minutes : -1;' },
  ],
  presets: [
    { label: 'Takes 4 minutes', input: { g: [[2, 1, 1], [1, 1, 0], [0, 1, 1]] } },
    { label: 'Unreachable orange', input: { g: [[2, 1, 1], [0, 1, 1], [1, 0, 1]] } },
    { label: 'Two sources', input: { g: [[2, 1, 1, 2]] } },
    { label: 'Nothing fresh', input: { g: [[0, 2]] } },
  ],
  random: (rng) => randGrid(rng, [1, 3, 1]),
  format: (i) => gridStr(i.g),
  parse: parseGrid('012'),
  run({ g: input }, rec) {
    const g = input.map((r) => [...r]);
    const R = g.length, C = g[0].length;
    let q: [number, number][] = [];
    let fresh = 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (g[r][c] === 2) q.push([r, c]); if (g[r][c] === 1) fresh++; }
    let minutes = 0;
    const view = (hl: Record<string, Mark> = {}) => {
      const marks: Record<string, Mark> = {};
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) marks[`${r},${c}`] = g[r][c] === 0 ? 'dim' : g[r][c] === 2 ? 'swap' : 'visited';
      return [{ kind: 'grid' as const, title: `Minute ${minutes}. R = rotten, F = fresh, . = empty`, cells: g.map((row) => row.map((v) => (v === 2 ? 'R' : v === 1 ? 'F' : '.'))), marks: { ...marks, ...hl } }, itemsP('Spreading right now', q.map(([r, c]) => `(${r},${c})`), 'queue')];
    };
    rec.frame({ line: 'init', note: `All ${q.length} rotten oranges start spreading at the same moment, so they all go in the line together. ${fresh} fresh oranges are waiting to be reached.`, panels: view(), vars: { fresh, sources: q.length } });
    while (q.length && fresh > 0) {
      const next: [number, number][] = [];
      const size = q.length;
      rec.frame({ line: 'round', note: `Minute ${minutes + 1}: only the ${size} oranges rotten right now spread. Anything they infect rots one minute later, so time moves in whole rounds.`, panels: view(Object.fromEntries(q.map(([r, c]) => [`${r},${c}`, 'active' as Mark]))), vars: { minute: minutes + 1, size } });
      const hit: Record<string, Mark> = {};
      for (const [r, c] of q) for (const [dr, dc] of D4) {
        const nr = r + dr, nc = c + dc;
        rec.compare();
        if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] !== 1) continue;
        g[nr][nc] = 2; fresh--; next.push([nr, nc]); hit[`${nr},${nc}`] = 'found'; rec.write();
      }
      minutes++;
      q = next;
      rec.frame({ line: 'tick', note: `${next.length} more orange${next.length === 1 ? '' : 's'} rotted this minute. ${fresh} fresh left.`, panels: view(hit), vars: { minutes, fresh } });
    }
    rec.frame({ line: 'done', note: fresh === 0 ? `Everything is rotten after ${minutes} minute${minutes === 1 ? '' : 's'}. That is the distance to the farthest orange from its nearest rotten one.` : `${fresh} fresh orange${fresh === 1 ? ' is' : 's are'} not reachable from any rotten one, so the answer is -1.`, panels: view(), vars: { answer: fresh === 0 ? minutes : -1 } });
    return fresh === 0 ? minutes : -1;
  },
  reference({ g: input }) {
    let g = input.map((r) => [...r]);
    const R = g.length, C = g[0].length;
    let t = 0;
    for (;;) {
      const n = g.map((r) => [...r]);
      let changed = false;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 1 && D4.some(([dr, dc]) => g[r + dr]?.[c + dc] === 2)) { n[r][c] = 2; changed = true; }
      if (!changed) break;
      g = n; t++;
    }
    return g.some((r) => r.includes(1)) ? -1 : t;
  },
};
