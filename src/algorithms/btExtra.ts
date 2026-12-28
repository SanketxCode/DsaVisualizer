import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { CallTree, arrP, itemsP } from './viz';

// ---------- Sudoku (4x4, boxes 2x2; the code is identical for 9x9 with boxes of 3) ----------
type G = number[][];
const N = 4, B = 2;
const okPlace = (g: G, r: number, c: number, d: number) => {
  for (let i = 0; i < N; i++) if (g[r][i] === d || g[i][c] === d) return false;
  const br = r - (r % B), bc = c - (c % B);
  for (let i = 0; i < B; i++) for (let j = 0; j < B; j++) if (g[br + i][bc + j] === d) return false;
  return true;
};
const baseSol: G = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
const gridStr = (g: G) => g.map((r) => r.join('')).join('/');

export const sudoku: AlgoDef<{ g: G }> = {
  id: 'bt-sudoku',
  layout: 'columns',
  title: 'Sudoku Solver (4x4 board)',
  summary: 'Fill empty cells in order; for each, try every digit that breaks no row, column or box, recurse, and erase the digit if the rest cannot be completed.',
  intuition: 'Sudoku is a search tree with one level per empty cell and at most N children each, but the validity check prunes almost every branch immediately. A dead end (a cell where no digit fits) proves that some earlier guess was wrong, so we return false, undo that guess and try the next digit.',
  invariant: 'Every filled cell is consistent with its row, column and box, and all cells before the current one are filled; the recursion returns true only when the whole board is full.',
  traps: [
    'Return the boolean from the recursive call and stop at the first success; otherwise you undo a correct board while unwinding.',
    'Reset the cell to 0 after a failed branch, or later cells see a stale digit.',
    'Box start is r - r % B (and c - c % B), not r / B; check all three constraints (row, column, box).',
    'Choosing the most constrained empty cell first (or tracking candidates with bitmasks) cuts the search massively on hard 9x9 puzzles.',
  ],
  variations: ['Valid Sudoku only checks a given board without solving.', 'Bitmask sets for rows, columns and boxes make the validity check O(1).', 'Exact cover with Dancing Links for extreme puzzles.'],
  problems: [{ n: 37, title: 'Sudoku Solver' }, { n: 36, title: 'Valid Sudoku' }, { n: 51, title: 'N-Queens' }],
  complexity: { time: 'O(N^(empty cells)) worst case', space: 'O(empty cells) recursion depth', why: 'Each empty cell can branch N ways; pruning by the three constraints makes real puzzles fast, but the worst case stays exponential.' },
  code: [
    { key: 'find', text: 'find the next empty cell (r, c); if none: return true' },
    { key: 'try', text: 'for (d = 1; d <= N; d++) if (ok(r, c, d)) { g[r][c] = d;' },
    { key: 'recurse', text: '  if (solve()) return true;' },
    { key: 'undo', text: '  g[r][c] = 0; }                 // backtrack' },
    { key: 'dead', text: 'return false;                  // no digit fits here' },
    { key: 'done', text: 'solved: every cell is filled' },
  ],
  presets: [
    { label: 'Easy: every blank has one obvious digit', input: { g: [[1, 0, 3, 4], [3, 4, 0, 2], [2, 1, 4, 0], [0, 3, 2, 1]] } },
    { label: 'What if a guess turns out wrong? Watch it get erased', input: { g: [[0, 0, 0, 0], [0, 0, 1, 2], [0, 0, 0, 0], [4, 3, 0, 0]] } },
    { label: 'What if the clues make it impossible?', input: { g: [[1, 2, 0, 0], [0, 0, 1, 0], [0, 0, 0, 3], [0, 0, 0, 0]] } },
  ],
  random: (rng) => {
    const dig = [1, 2, 3, 4].sort(() => rng() - 0.5);
    let g: G = baseSol.map((r) => r.map((v) => dig[v - 1]));
    if (rng() < 0.5) g = [g[1], g[0], g[2], g[3]];
    if (rng() < 0.5) g = [g[0], g[1], g[3], g[2]];
    if (rng() < 0.5) g = [g[2], g[3], g[0], g[1]];
    if (rng() < 0.5) g = g.map((r) => [r[1], r[0], r[2], r[3]]);
    if (rng() < 0.5) g = g.map((r) => [r[2], r[3], r[0], r[1]]);
    const blanks = randInt(rng, 3, 12);
    const cells = Array.from({ length: 16 }, (_, i) => i).sort(() => rng() - 0.5).slice(0, blanks);
    for (const i of cells) g[Math.floor(i / 4)][i % 4] = 0;
    if (rng() < 0.1) g[0][0] = g[0][1] || 1; // sometimes break it: may be unsolvable
    return { g };
  },
  format: (i) => gridStr(i.g),
  run({ g }, rec) {
    const given = g.map((r) => r.map((v) => v !== 0));
    let tries = 0, backs = 0;
    const view = (act?: [number, number], m: Mark = 'active') => {
      const marks: Record<string, Mark> = {};
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (g[r][c] && !given[r][c]) marks[`${r},${c}`] = 'visited';
      if (act) marks[`${act[0]},${act[1]}`] = m;
      return [{ kind: 'grid' as const, title: `The board (grey = clue, blue = our guess). Guesses made: ${tries}, erased: ${backs}`, cells: g.map((row) => row.map((v) => (v ? v : ''))), marks }];
    };
    rec.frame({ line: 'find', note: `Start: ${g.flat().filter((v) => !v).length} empty cells to fill. Givens are fixed and never changed.`, panels: view(), vars: { empty: g.flat().filter((v) => !v).length } });
    let valid = true;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (g[r][c]) { const d = g[r][c]; g[r][c] = 0; if (!okPlace(g, r, c, d)) valid = false; g[r][c] = d; }
    if (!valid) { rec.frame({ line: 'dead', note: 'The given digits already clash in a row, column or box, so no completion exists. Real solvers validate the input first.', panels: view(), vars: { solved: false } }); return null; }
    const solve = (): boolean => {
      let r = -1, c = -1;
      outer: for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (g[i][j] === 0) { r = i; c = j; break outer; }
      if (r < 0) { rec.frame({ line: 'done', note: `The board is full and nothing clashes, so it is solved. It took ${tries} guesses, and ${backs} of them had to be erased; trying all digits in all blanks blindly would be ${N} to the power of the blank count.`, panels: view(), vars: { tries, backs } }); return true; }
      rec.frame({ line: 'find', note: `Next blank is row ${r + 1}, column ${c + 1}. We try each digit, and skip any that already appears in its row, column or box.`, panels: view([r, c]), vars: { r, c } });
      for (let d = 1; d <= N; d++) {
        rec.compare();
        if (!okPlace(g, r, c, d)) continue;
        g[r][c] = d; tries++;
        rec.write();
        rec.frame({ line: 'try', note: `${d} does not repeat in this row, column or little box, so we try it here and move on to the next blank.`, panels: view([r, c], 'compare'), vars: { r, c, d } });
        if (solve()) return true;
        g[r][c] = 0; backs++;
        rec.frame({ line: 'undo', note: `Later blanks got stuck after ${d} went here, so that guess was wrong. We erase it and try the next digit. This step back is backtracking.`, panels: view([r, c], 'swap'), vars: { r, c, d } });
      }
      rec.frame({ line: 'dead', note: `No digit fits in row ${r + 1}, column ${c + 1}. An earlier guess must have been wrong, so we step back and change it.`, panels: view([r, c], 'swap'), vars: { r, c } });
      return false;
    };
    const ok = solve();
    return ok ? gridStr(g) : null;
  },
  reference({ g }) {
    // independent: index-based recursion, validity by scanning the whole board
    const b = g.map((r) => [...r]);
    const valid = () => {
      const units: number[][] = [];
      for (let i = 0; i < N; i++) { units.push(b[i], b.map((r) => r[i])); }
      for (let i = 0; i < N; i += B) for (let j = 0; j < N; j += B) units.push([b[i][j], b[i][j + 1], b[i + 1][j], b[i + 1][j + 1]]);
      return units.every((u) => { const nz = u.filter(Boolean); return new Set(nz).size === nz.length; });
    };
    const rec2 = (k: number): boolean => {
      if (!valid()) return false;
      while (k < 16 && b[Math.floor(k / 4)][k % 4]) k++;
      if (k === 16) return true;
      const r = Math.floor(k / 4), c = k % 4;
      for (let d = 1; d <= 4; d++) { b[r][c] = d; if (rec2(k + 1)) return true; }
      b[r][c] = 0;
      return false;
    };
    return rec2(0) ? gridStr(b) : null;
  },
};

// ---------- Palindrome partitioning ----------
const isPal = (s: string) => s === [...s].reverse().join('');
export const palindromePartition: AlgoDef<{ s: string }> = {
  id: 'bt-palindrome-partition',
  layout: 'columns',
  title: 'Palindrome Partitioning',
  summary: 'Cut the string into pieces that are all palindromes: pick the next piece as any palindromic prefix of what is left, then recurse on the rest.',
  intuition: 'A partition is a sequence of cut positions. At each step the next piece must start where the previous one ended, so you only choose where it ends, and only palindromic choices are allowed. Non-palindromic prefixes are pruned immediately, so only valid partial partitions are explored.',
  invariant: 'path holds palindromic pieces that concatenate to s[0..start); the recursion explores every way to cut s[start..n) into palindromes.',
  traps: [
    'Record the answer when start === n (the whole string is consumed), and push a copy of the path.',
    'Slice is end-exclusive: the piece is s.slice(start, end + 1) for end from start to n - 1.',
    'Single characters are always palindromes, so every string has at least one partition.',
    'Repeated isPal checks cost O(n) each; precompute a boolean table dp[i][j] to make each check O(1).',
  ],
  variations: ['Palindrome Partitioning II asks for the minimum number of cuts and is a DP.', 'Precompute isPal[i][j] with DP over lengths.', 'Restore IP Addresses and Word Break II use the same cut-the-prefix pattern.'],
  problems: [{ n: 131, title: 'Palindrome Partitioning' }, { n: 132, title: 'Palindrome Partitioning II' }, { n: 93, title: 'Restore IP Addresses' }],
  complexity: { time: 'O(n * 2^n)', space: 'O(n) recursion depth, plus the output', why: 'In the worst case (all equal characters) each of the n - 1 gaps is cut or not, giving 2^(n-1) partitions, and each costs O(n) to check and copy.' },
  code: [
    { key: 'record', text: 'if (start === n) { out.push([...path]); return; }' },
    { key: 'cut', text: 'for (end = start; end < n; end++) { piece = s.slice(start, end + 1);' },
    { key: 'skip', text: '  if (!isPal(piece)) continue;      // prune this cut' },
    { key: 'choose', text: '  path.push(piece); dfs(end + 1);' },
    { key: 'undo', text: '  path.pop(); }' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: 'Small example: aab', input: { s: 'aab' } },
    { label: 'What if every cut is allowed? aaaa', input: { s: 'aaaa' } },
    { label: 'What if nothing longer is a palindrome? abc (most cuts get pruned)', input: { s: 'abc' } },
  ],
  random: (rng) => ({ s: Array.from({ length: randInt(rng, 1, 6) }, () => 'ab'[randInt(rng, 0, 1)]).join('') }),
  format: (i) => i.s,
  parse: (t) => (/^[a-z]{1,6}$/.test(t.trim()) ? { s: t.trim() } : null),
  run({ s }, rec) {
    const t = new CallTree();
    const path: string[] = [];
    const out: string[] = [];
    const view = (cur: string) => [t.panel('Each box is the text still left to cut (faded = a cut that was refused)'), arrP(s.split(''), {}, [], cur ? `The word, with the piece being tried: "${cur}"` : 'The word'), itemsP('Pieces chosen so far', path, 'stack'), itemsP('Complete ways to cut it', out)];
    const dfs = (start: number, parent: number | null) => {
      const id = t.add(parent, s.slice(start) || '(end)');
      t.focus(id);
      if (start === s.length) {
        out.push(path.join('|'));
        rec.frame({ line: 'record', note: `Nothing is left to cut, so ${path.join(' | ')} is a complete answer where every piece is a palindrome (${out.length} so far).`, panels: view(''), vars: { start, found: out.length } });
        t.mark(id, 'found');
        return;
      }
      for (let end = start; end < s.length; end++) {
        const piece = s.slice(start, end + 1);
        rec.compare();
        if (!isPal(piece)) {
          const bad = t.add(id, `"${piece}" no`);
          t.mark(bad, 'dim');
          rec.frame({ line: 'skip', note: `"${piece}" does not read the same backwards, so this cut is refused. Every way to continue from it is skipped without looking.`, panels: view(piece), vars: { start, end } });
          continue;
        }
        path.push(piece);
        rec.frame({ line: 'choose', note: `"${piece}" reads the same both ways, so we choose it as the next piece and now cut the rest, "${s.slice(end + 1) || 'nothing left'}".`, panels: view(piece), vars: { start, end } });
        dfs(end + 1, id);
        path.pop();
        t.focus(id);
        rec.frame({ line: 'undo', note: `Take "${piece}" back out and try a longer first piece instead.`, panels: view(piece), vars: { start, end } });
      }
      t.mark(id, 'done');
    };
    dfs(0, null);
    rec.frame({ line: 'done', note: `${out.length} way${out.length === 1 ? '' : 's'} to cut "${s}" into palindromes, out of ${2 ** (s.length - 1)} possible ways to place cuts. Refusing bad pieces early means we never explore the rest of those cuts.`, panels: view(''), vars: { found: out.length } });
    return [...out].sort();
  },
  reference({ s }) {
    const n = s.length, out: string[] = [];
    for (let m = 0; m < 1 << (n - 1); m++) {
      const pieces: string[] = [];
      let from = 0;
      for (let i = 0; i < n - 1; i++) if (m & (1 << i)) { pieces.push(s.slice(from, i + 1)); from = i + 1; }
      pieces.push(s.slice(from));
      if (pieces.every(isPal)) out.push(pieces.join('|'));
    }
    return out.sort();
  },
};
