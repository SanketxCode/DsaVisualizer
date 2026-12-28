import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { rows: number; cols: number; blocked: [number, number][] }

export const gridPaths: AlgoDef<In> = {
  id: 'dp-grid-paths',
  title: 'Unique Paths with Obstacles',
  summary: 'Count paths from the top-left to the bottom-right moving only right or down, avoiding blocked cells.',
  intuition: 'A cell can only be entered from above or from the left, so its path count is the sum of those two neighbours. A blocked cell contributes nothing.',
  invariant: 'dp[r][c] is the number of right/down paths from (0,0) to (r,c); it is 0 for blocked cells.',
  traps: [
    'A blocked start or end cell means the answer is 0; handle it before filling.',
    'First row and column are not "all 1": an obstacle zeros everything after it along that edge.',
    'Blocked cells must be set to 0, not skipped, so later cells do not read stale values.',
    'Path counts overflow 32-bit ints quickly on large grids (the 2D product is binomial).',
  ],
  variations: ['No obstacles: the answer is C(rows + cols - 2, rows - 1).', 'Minimum path sum (LC 64): min instead of sum.', 'Roll to a single row of size cols.'],
  problems: [{ n: 62, title: 'Unique Paths' }, { n: 63, title: 'Unique Paths II' }, { n: 64, title: 'Minimum Path Sum' }],
  complexity: { time: 'O(rows * cols)', space: 'O(rows * cols), O(cols) with a rolling row', why: 'One constant-time cell per grid square.' },
  code: [
    { key: 'init', text: 'dp[0][0] = blocked(0,0) ? 0 : 1;' },
    { key: 'loop', text: 'for each cell (r, c) in row-major order:' },
    { key: 'block', text: '  if (blocked(r, c)) dp[r][c] = 0;' },
    { key: 'sum', text: '  else dp[r][c] = (r ? dp[r-1][c] : 0) + (c ? dp[r][c-1] : 0);' },
    { key: 'done', text: 'return dp[rows-1][cols-1];' },
  ],
  presets: [
    { label: '3x3, centre blocked', input: { rows: 3, cols: 3, blocked: [[1, 1]] } },
    { label: '3x4 open', input: { rows: 3, cols: 4, blocked: [] } },
    { label: 'What if walls cut the way?', input: { rows: 3, cols: 3, blocked: [[0, 1], [1, 0]] } },
    { label: 'What if the start is blocked?', input: { rows: 2, cols: 2, blocked: [[0, 0]] } },
  ],
  random: (rng) => {
    const rows = randInt(rng, 1, 5);
    const cols = randInt(rng, 1, 5);
    const blocked: [number, number][] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (rng() < 0.2) blocked.push([r, c]);
    return { rows, cols, blocked };
  },
  format: (i) => `${i.rows}x${i.cols} blocked=${i.blocked.map((b) => `(${b})`).join('') || 'none'}`,
  run({ rows, cols, blocked }, rec) {
    const wall = new Set(blocked.map(([r, c]) => `${r},${c}`));
    const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
    const view = (marks: Record<string, Mark>) => {
      const m: Record<string, Mark> = { ...marks };
      for (const k of wall) if (!m[k]) m[k] = 'dim';
      return [{
        kind: 'table' as const, title: 'Number of ways to reach each square (X = blocked)',
        rowLabels: Array.from({ length: rows }, (_, r) => r), colLabels: Array.from({ length: cols }, (_, c) => c),
        cells: dp.map((row, r) => row.map((x, c) => (wall.has(`${r},${c}`) ? 'X' : x))), marks: m,
      }];
    };
    rec.frame({ line: 'init', note: wall.has('0,0') ? 'The start itself is blocked, so no path can even begin.' : 'There is exactly one way to be at the start: begin there. Every other square will be filled from squares we already know.', panels: view({}), vars: { rows, cols } });
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        rec.compare();
        const key = `${r},${c}`;
        if (wall.has(key)) {
          dp[r][c] = 0;
          rec.frame({ line: 'block', note: `This square is blocked, so no path can go through it. It counts 0, and squares next to it get nothing from it.`, panels: view({ [key]: 'swap' }), vars: { r, c } });
        } else if (r === 0 && c === 0) {
          dp[r][c] = 1;
          rec.write();
          rec.frame({ line: 'init', note: 'The start square: 1 way to be here.', panels: view({ [key]: 'found' }), vars: { r, c } });
        } else {
          const up = r > 0 ? dp[r - 1][c] : 0;
          const left = c > 0 ? dp[r][c - 1] : 0;
          dp[r][c] = up + left;
          rec.write();
          const mk: Record<string, Mark> = { [key]: 'found' };
          if (r > 0) mk[`${r - 1},${c}`] = 'compare';
          if (c > 0) mk[`${r},${c - 1}`] = 'compare';
          rec.frame({ line: 'sum', note: `You can only arrive from the square above (${up} ways) or the square to the left (${left} ways), and both are already filled. So this square has ${up} + ${left} = ${dp[r][c]} ways.`, panels: view(mk), vars: { r, c } });
        }
      }
    }
    rec.frame({ line: 'done', note: `${dp[rows - 1][cols - 1]} different paths reach the bottom-right corner. We filled ${rows * cols} squares instead of walking every path one by one.`, panels: view({ [`${rows - 1},${cols - 1}`]: 'done' }), vars: { answer: dp[rows - 1][cols - 1] } });
    return dp[rows - 1][cols - 1];
  },
  reference({ rows, cols, blocked }) {
    const wall = new Set(blocked.map(([r, c]) => `${r},${c}`));
    const go = (r: number, c: number): number => {
      if (r >= rows || c >= cols || wall.has(`${r},${c}`)) return 0;
      if (r === rows - 1 && c === cols - 1) return 1;
      return go(r + 1, c) + go(r, c + 1);
    };
    return go(0, 0);
  },
};
