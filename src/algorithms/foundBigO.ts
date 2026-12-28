import type { AlgoDef, Mark } from '../engine/types';

interface In { maxN: number }
const COLS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'];

export const foundBigO: AlgoDef<In> = {
  id: 'found-big-o',
  layout: 'columns',
  title: 'Big-O Growth',
  summary: 'Count the real operations of six loop shapes as n grows and watch which ones stay tame and which explode.',
  intuition: 'Big-O describes how the work grows with the input, ignoring constants. Doubling n barely changes O(log n), doubles O(n), quadruples O(n^2) and squares O(2^n). At interview sizes (n around 10^5), O(n^2) is already too slow and O(2^n) is hopeless.',
  invariant: 'Each column is the exact number of loop iterations for that shape at the given n; the growth pattern of the column is its Big-O class.',
  traps: [
    'Nested loops are not always n^2: an inner loop that halves its range gives n log n, and one bounded by a constant gives n.',
    'Drop constants and lower terms (3n + 10 is O(n)), but remember constants still matter when comparing two O(n) solutions.',
    'Recursion with two calls per level and no memoisation is exponential; memoisation turns it into a polynomial count of states.',
    'Count the work of built-ins too: str.slice, array.includes and sort are not free.',
  ],
  variations: ['Space complexity: count the memory a recursion or table holds.', 'Amortised cost (see the dynamic array).', 'Best, average and worst case differ for quicksort and hash tables.'],
  problems: [{ n: 1, title: 'Two Sum' }, { n: 704, title: 'Binary Search' }, { n: 509, title: 'Fibonacci Number' }, { n: 78, title: 'Subsets' }],
  complexity: { time: 'Varies by column', space: 'O(1)', why: 'Counting loops use a few integers; the table shown is the visualisation, not part of the algorithms measured.' },
  code: [
    { key: 'const', text: 'O(1):      ops = 1' },
    { key: 'log', text: 'O(log n):  for (k = n; k > 1; k = floor(k / 2)) ops++' },
    { key: 'lin', text: 'O(n):      for (i = 0; i < n; i++) ops++' },
    { key: 'nlogn', text: 'O(n log n): for i in 0..n: for (k = n; k > 1; k /= 2) ops++' },
    { key: 'quad', text: 'O(n^2):    for i in 0..n: for j in 0..n: ops++' },
    { key: 'exp', text: 'O(2^n):    for each of the 2^n subsets: ops++' },
    { key: 'done', text: '// compare how each column grows' },
  ],
  presets: [{ label: 'Small inputs: everything looks fine', input: { maxN: 4 } }, { label: 'What if the input grows to 6?', input: { maxN: 6 } }, { label: 'What if it grows to 12? Watch doubling explode', input: { maxN: 12 } }],
  random: (rng) => ({ maxN: 3 + Math.floor(rng() * 8) }),
  format: (i) => `n up to ${i.maxN}`,
  parse: (t) => { const x = Number(t.replace(/\D/g, '')); return Number.isInteger(x) && x >= 2 && x <= 12 ? { maxN: x } : null; },
  run({ maxN }, rec) {
    const rows: number[][] = [];
    const rl: number[] = [];
    const view = (marks: Record<string, Mark> = {}) => [
      { kind: 'table' as const, title: 'Steps each kind of loop takes as the input size n grows', rowLabels: [...rl], colLabels: COLS, cells: rows.map((r) => [...r]), marks },
      { kind: 'bars' as const, title: 'Latest row as bars: the taller, the slower (order: constant, log, linear, n log n, squared, doubling)', items: rows.length ? [...rows[rows.length - 1]] : [0, 0, 0, 0, 0, 0], marks: { 0: 'done' as Mark, 1: 'done' as Mark, 2: 'active' as Mark, 3: 'compare' as Mark, 4: 'swap' as Mark, 5: 'swap' as Mark } },
    ];
    rec.frame({ line: 'const', note: 'We race six kinds of work against a growing input size n. For each n we count how many steps each one takes. Watch which columns stay calm and which run away.', panels: view(), vars: { maxN } });
    for (let n = 1; n <= maxN; n++) {
      let c = 1; rec.compare();
      let lg = 0; for (let k = n; k > 1; k = Math.floor(k / 2)) lg++;
      let lin = 0; for (let i = 0; i < n; i++) lin++;
      let nl = 0; for (let i = 0; i < n; i++) for (let k = n; k > 1; k = Math.floor(k / 2)) nl++;
      let q = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) q++;
      let e = 0; for (let s = 0; s < 1 << n; s++) e++;
      rows.push([c, lg, lin, nl, q, e]); rl.push(n); rec.write(6);
      const r = rows.length - 1;
      const grow = (col: number, key: string, text: string, note: string) => rec.frame({ line: key, note: `${text} ${note}`, panels: view({ [`${r},${col}`]: 'active' }), vars: { n, ops: rows[r][col] } });
      grow(0, 'const', `With n = ${n}: constant work always takes ${c} step.`, 'It does not care how big the input is.');
      grow(1, 'log', `Logarithmic work takes ${lg}.`, 'Halving the input each time means even huge inputs need only a few steps.');
      grow(2, 'lin', `Linear work takes ${lin}.`, 'It grows in step with the input.');
      grow(3, 'nlogn', `n log n work takes ${nl}.`, 'A little worse than linear. This is the price of good sorting.');
      grow(4, 'quad', `Squared work takes ${q}.`, 'Doubling the input would quadruple this.');
      grow(5, 'exp', `Doubling-per-item work takes ${e}.`, 'Every extra item doubles the work. This is the one that explodes.');
    }
    rec.frame({ line: 'done', note: `At n = ${maxN}: the doubling kind needs ${rows[rows.length - 1][5]} steps, the squared kind ${rows[rows.length - 1][4]}, linear ${rows[rows.length - 1][2]}, and logarithmic only ${rows[rows.length - 1][1]}. Pick the shape of your solution carefully, because the gap only widens as n grows.`, panels: view(Object.fromEntries(Array.from({ length: 6 }, (_, k) => [`${rows.length - 1},${k}`, 'done'])) as Record<string, Mark>), vars: { maxN } });
    return rows;
  },
  reference({ maxN }) {
    return Array.from({ length: maxN }, (_, i) => { const n = i + 1; const lg = Math.floor(Math.log2(n)); return [1, lg, n, n * lg, n * n, 2 ** n]; });
  },
};
