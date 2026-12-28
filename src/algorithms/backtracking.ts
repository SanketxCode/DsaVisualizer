import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { CallTree, arrP, distinctVals, itemsP, parseNums } from './viz';

const show = (p: (number | string)[]) => `[${p.join(',')}]`;

// ---------- Subsets ----------
export const subsets: AlgoDef<{ a: number[] }> = {
  id: 'bt-subsets',
  layout: 'columns',
  title: 'Subsets (Choose, Explore, Undo)',
  summary: 'Build every subset by adding one element at a time and recursing on the elements to its right; every node of the recursion tree is itself a subset.',
  intuition: 'A subset is a path in a tree: at each step you may add any element that comes later in the array. Recording the path at every node, not only at the leaves, gives all 2^n subsets with no duplicates, because order is fixed by the start index.',
  invariant: 'The current path is a subset of a[0..start) chosen in index order, and everything the recursion below can add comes from a[start..n).',
  traps: [
    'Push a copy of the path (path.slice()), not the path itself, or every stored subset ends up empty after undo.',
    'Recurse with i + 1, not start + 1 and not i: that is what prevents reusing an element and prevents duplicates like [1,2] and [2,1].',
    'Do not forget to undo (pop) after the recursive call; that is the whole "backtrack" step.',
    'With duplicate values in the input, sort first and skip a[i] === a[i - 1] when i > start.',
  ],
  variations: ['Subsets II (duplicates): sort and skip repeats at the same level.', 'Bitmask enumeration from 0 to 2^n - 1 gives the same sets without recursion.', 'Combinations of size k: stop when the path has length k.'],
  problems: [{ n: 78, title: 'Subsets' }, { n: 90, title: 'Subsets II' }, { n: 77, title: 'Combinations' }],
  complexity: { time: 'O(n * 2^n)', space: 'O(n) recursion depth, plus the output', why: '2^n subsets, and copying each into the output costs up to n.' },
  code: [
    { key: 'record', text: 'function dfs(start) { out.push([...path]);' },
    { key: 'choose', text: '  for (i = start; i < n; i++) { path.push(a[i]);' },
    { key: 'explore', text: '    dfs(i + 1);' },
    { key: 'undo', text: '    path.pop(); }' },
    { key: 'done', text: '} dfs(0); return out;' },
  ],
  presets: [
    { label: '1, 2, 3', input: { a: [1, 2, 3] } },
    { label: 'What if the input has duplicates? 1, 2, 2', input: { a: [1, 2, 2] } },
    { label: 'Four elements', input: { a: [1, 2, 3, 4] } },
  ],
  random: (rng) => ({ a: distinctVals(rng, randInt(rng, 1, 4), 1, 9) }),
  format: (i) => i.a.join(' '),
  parse: (t) => { const a = parseNums(t, 1, 4, 0, 99); return a ? { a } : null; },
  run({ a }, rec) {
    const t = new CallTree();
    const path: number[] = [];
    const out: string[] = [];
    const view = () => [t.panel('Every box is one subset we can make'), itemsP('Choices made so far', path, 'stack'), itemsP('Recorded subsets', out.map((s) => s || 'empty'))];
    const dfs = (start: number, parent: number | null) => {
      const id = t.add(parent, path.length ? show(path) : '[]');
      t.focus(id);
      out.push(path.join(','));
      rec.frame({ line: 'record', note: `Whatever we have picked so far is already a valid subset, so we save ${show(path)} straight away (${out.length} saved).`, panels: view(), vars: { start, size: out.length } });
      for (let i = start; i < a.length; i++) {
        path.push(a[i]);
        rec.frame({ line: 'choose', note: `Choose: add ${a[i]} to our picks. Going deeper, we may only add numbers that come after it, which is how we avoid making the same subset in two orders.`, panels: view(), vars: { start, i } });
        dfs(i + 1, id);
        path.pop();
        t.focus(id);
        rec.frame({ line: 'undo', note: `Undo: take ${a[i]} back out, so the next branch starts again from ${show(path)}. This step is the 'backtrack'.`, panels: view(), vars: { start, i } });
      }
      t.mark(id, 'done');
    };
    dfs(0, null);
    rec.frame({ line: 'done', note: `Done: ${out.length} subsets, which is 2 to the power ${a.length} (each number is either in or out). ${new Set(out).size < out.length ? `Only ${new Set(out).size} are different, because the repeated number creates copies; sorting and skipping repeats fixes that.` : 'Every one is different.'}`, panels: view(), vars: { count: out.length } });
    return [...out].sort();
  },
  reference({ a }) {
    const out: string[] = [];
    for (let m = 0; m < 1 << a.length; m++) out.push(a.filter((_, i) => m & (1 << i)).join(','));
    return out.sort();
  },
};

// ---------- Permutations ----------
export const permutations: AlgoDef<{ a: number[] }> = {
  id: 'bt-permutations',
  layout: 'columns',
  title: 'Permutations',
  summary: 'Fill positions left to right; at each position try every element not yet used, recurse, then free it again.',
  intuition: 'A permutation is a sequence of n choices where each choice must come from what is left. The recursion tree has n choices at the root, n - 1 at the next level and so on, giving n! leaves.',
  invariant: 'path holds distinct elements, used[i] is true exactly for the elements in path, and any leaf at depth n is a complete permutation.',
  traps: [
    'Reset used[i] = false after the recursive call, or later branches see stale state.',
    'Record at depth n (path.length === n) and copy the path.',
    'With duplicate values you get repeated permutations; sort and skip a[i] equal to a[i - 1] when a[i - 1] is unused.',
    'n! grows fast: n = 10 is already 3.6 million, so say that n is small before you start.',
  ],
  variations: ['Permutations II with duplicates.', 'Swap-based version that permutes in place and avoids the used array.', 'Next permutation computes the successor in O(n) without recursion.'],
  problems: [{ n: 46, title: 'Permutations' }, { n: 47, title: 'Permutations II' }, { n: 31, title: 'Next Permutation' }],
  complexity: { time: 'O(n * n!)', space: 'O(n) recursion depth, plus the output', why: 'n! leaves, each copied in O(n).' },
  code: [
    { key: 'record', text: 'if (path.length === n) { out.push([...path]); return; }' },
    { key: 'choose', text: 'for (i = 0; i < n; i++) { if (used[i]) continue; used[i] = true; path.push(a[i]);' },
    { key: 'explore', text: '  dfs();' },
    { key: 'undo', text: '  path.pop(); used[i] = false; }' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: '1, 2, 3', input: { a: [1, 2, 3] } },
    { label: 'Single', input: { a: [7] } },
    { label: 'Four elements', input: { a: [1, 2, 3, 4] } },
  ],
  random: (rng) => ({ a: distinctVals(rng, randInt(rng, 1, 4), 1, 9) }),
  format: (i) => i.a.join(' '),
  parse: (t) => { const a = parseNums(t, 1, 4, 0, 99); return a && new Set(a).size === a.length ? { a } : null; },
  run({ a }, rec) {
    const t = new CallTree();
    const path: number[] = [];
    const used = a.map(() => false);
    const out: string[] = [];
    const view = () => [t.panel('Every box is a partly built order'), arrP(a, Object.fromEntries(a.map((_, i) => [i, used[i] ? 'dim' : 'active'])) as Record<number, Mark>, [], 'Items still free (dimmed = already placed)'), itemsP('Recorded', out)];
    const dfs = (parent: number | null) => {
      const id = t.add(parent, path.length ? show(path) : '[]');
      t.focus(id);
      if (path.length === a.length) {
        out.push(path.join(','));
        t.mark(id, 'found');
        rec.frame({ line: 'record', note: `Every item is placed, so ${show(path)} is one complete ordering. We save it and go back to try a different choice.`, panels: view(), vars: { count: out.length } });
        return;
      }
      for (let i = 0; i < a.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.push(a[i]);
        rec.frame({ line: 'choose', note: `Choose: put ${a[i]} in the next spot. It was still free, and each item may be used only once, so the choices shrink at every level.`, panels: view(), vars: { depth: path.length, i } });
        dfs(id);
        path.pop(); used[i] = false;
        t.focus(id);
        rec.frame({ line: 'undo', note: `Undo: free ${a[i]} again so a different branch can use it in this spot.`, panels: view(), vars: { depth: path.length, i } });
      }
      t.mark(id, 'done');
    };
    dfs(null);
    rec.frame({ line: 'done', note: `Done: ${out.length} orderings. That is ${a.length}! because there were ${a.length} choices for the first spot, then ${Math.max(a.length - 1, 0)}, and so on down to 1.`, panels: view(), vars: { count: out.length } });
    return [...out].sort();
  },
  reference({ a }) {
    let res: number[][] = [[]];
    for (const x of a) res = res.flatMap((p) => Array.from({ length: p.length + 1 }, (_, k) => [...p.slice(0, k), x, ...p.slice(k)]));
    return res.map((p) => p.join(',')).sort();
  },
};

// ---------- Combination sum ----------
interface CsIn { c: number[]; target: number }
export const combinationSum: AlgoDef<CsIn> = {
  id: 'bt-combination-sum',
  layout: 'columns',
  title: 'Combination Sum',
  summary: 'Pick candidates (reusing is allowed) until they add to the target, recursing from the same index and pruning as soon as the sum overshoots.',
  intuition: 'Each step chooses which candidate to add next, but only from the current index onward, so combinations are not repeated in a different order. Sorting lets you stop the loop at the first candidate that is too big.',
  invariant: 'path is a non-decreasing list of candidates summing to target - remaining, and every candidate you may still add is at index >= start.',
  traps: [
    'Recurse with i (not i + 1) because a number may be reused; recurse with i + 1 for the "each used once" variant.',
    'Start from i, not 0, otherwise [2,3] and [3,2] both appear.',
    'Sort the candidates and break (not continue) once a candidate exceeds remaining, to prune the whole rest of the loop.',
    'Copy the path before storing it.',
  ],
  variations: ['Combination Sum II: each element once, with duplicates in the input (sort and skip equal siblings).', 'Counting the combinations only is a coin-change DP.', 'Combination Sum III restricts to k numbers from 1 to 9.'],
  problems: [{ n: 39, title: 'Combination Sum' }, { n: 40, title: 'Combination Sum II' }, { n: 216, title: 'Combination Sum III' }],
  complexity: { time: 'O(n^(target / min))', space: 'O(target / min) recursion depth', why: 'Depth is at most target divided by the smallest candidate and each level may branch up to n ways; pruning cuts it down in practice.' },
  code: [
    { key: 'hit', text: 'if (remaining === 0) { out.push([...path]); return; }' },
    { key: 'prune', text: 'for (i = start; i < n; i++) { if (c[i] > remaining) break;' },
    { key: 'choose', text: '  path.push(c[i]);' },
    { key: 'explore', text: '  dfs(i, remaining - c[i]);   // i, not i + 1: reuse allowed' },
    { key: 'undo', text: '  path.pop(); }' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: '2, 3, 6, 7 to 7', input: { c: [2, 3, 6, 7], target: 7 } },
    { label: '2, 3, 5 to 8', input: { c: [2, 3, 5], target: 8 } },
    { label: 'What if no combination works?', input: { c: [4, 6], target: 5 } },
  ],
  random: (rng) => ({ c: distinctVals(rng, randInt(rng, 2, 4), 2, 7), target: randInt(rng, 4, 10) }),
  format: (i) => `${i.c.join(' ')} | ${i.target}`,
  run({ c: input, target }, rec) {
    const c = [...input].sort((x, y) => x - y);
    const t = new CallTree();
    const path: number[] = [];
    const out: string[] = [];
    let pruned = 0;
    const view = () => [t.panel(`Each box shows what we picked and how much is left of ${target}`), itemsP('Picks so far', path, 'stack'), arrP(c, {}, [], 'Numbers we may use (sorted, reusable)'), itemsP('Found', out)];
    const dfs = (start: number, remaining: number, parent: number | null) => {
      const id = t.add(parent, `${show(path)} left ${remaining}`);
      t.focus(id);
      if (remaining === 0) {
        out.push(path.join(','));
        t.mark(id, 'found');
        rec.frame({ line: 'hit', note: `Nothing left to add: ${show(path)} adds up to exactly ${target}. Save it as an answer.`, panels: view(), vars: { remaining } });
        return;
      }
      for (let i = start; i < c.length; i++) {
        rec.compare();
        if (c[i] > remaining) {
          pruned++;
          t.mark(t.add(id, `${c[i]} too big`), 'dim');
          rec.frame({ line: 'prune', note: `Pruned: ${c[i]} is bigger than the ${remaining} we still need, and every number after it is even bigger, so this whole branch is cut off without looking further.`, panels: view(), vars: { remaining, i } });
          break;
        }
        path.push(c[i]);
        rec.frame({ line: 'choose', note: `Choose: add ${c[i]}, leaving ${remaining - c[i]} to make. We may pick the same number again, but never go back to a smaller one, so the same combination is not found in two orders.`, panels: view(), vars: { remaining: remaining - c[i], i } });
        dfs(i, remaining - c[i], id);
        path.pop();
        t.focus(id);
        rec.frame({ line: 'undo', note: `Undo: remove ${c[i]} and try the next number instead.`, panels: view(), vars: { remaining, i } });
      }
      if (t.marks[id] !== 'found') t.mark(id, remaining === 0 ? 'found' : 'done');
    };
    dfs(0, target, null);
    rec.frame({ line: 'done', note: out.length ? `Done: ${out.length} combination${out.length === 1 ? '' : 's'} reach ${target}. ${pruned} branch${pruned === 1 ? ' was' : 'es were'} cut off early because the numbers had grown too big.` : `Done: no combination of these numbers reaches ${target}; ${pruned} branches were cut off early.`, panels: view(), vars: { count: out.length } });
    return [...out].sort();
  },
  reference({ c, target }) {
    const dp: number[][][] = Array.from({ length: target + 1 }, () => []);
    dp[0] = [[]];
    for (const coin of [...c].sort((x, y) => x - y)) for (let s = coin; s <= target; s++) for (const combo of dp[s - coin]) dp[s].push([...combo, coin]);
    return dp[target].map((x) => x.join(',')).sort();
  },
};

// ---------- N-Queens ----------
export const nQueens: AlgoDef<{ n: number }> = {
  id: 'bt-n-queens',
  layout: 'columns',
  title: 'N-Queens',
  summary: 'Place one queen per row, trying each column, and backtrack the moment a queen is attacked by an earlier one.',
  intuition: 'Putting exactly one queen in each row already removes row clashes. A column and two diagonals are the only other ways to clash, and each can be tracked in a set. Failing early prunes huge parts of the search.',
  invariant: 'Rows above the current row each hold one queen, and no two of them attack each other (same column, or same r + c, or same r - c).',
  traps: [
    'Diagonals are identified by r - c (one direction) and r + c (the other); mixing them up is the classic bug.',
    'Undo the column and both diagonal marks after returning from recursion.',
    'Counting solutions vs listing boards: copy the board only when you need to print it.',
    'N = 2 and N = 3 have zero solutions; N = 1 has one. Include those in your tests.',
  ],
  variations: ['N-Queens II only counts, which is this exact run.', 'Bitmask version uses three integers for columns and diagonals and is much faster.', 'Sudoku is the same idea with three constraint families.'],
  problems: [{ n: 51, title: 'N-Queens' }, { n: 52, title: 'N-Queens II' }, { n: 37, title: 'Sudoku Solver' }],
  complexity: { time: 'O(n!) in the worst case, far less with pruning', space: 'O(n)', why: 'Row r has at most n - r safe columns, and pruning removes whole subtrees.' },
  code: [
    { key: 'solution', text: 'if (row === n) { count++; return; }' },
    { key: 'try', text: 'for (col = 0; col < n; col++) {' },
    { key: 'conflict', text: '  if (cols.has(col) || d1.has(row - col) || d2.has(row + col)) continue;' },
    { key: 'place', text: '  place queen; dfs(row + 1);' },
    { key: 'undo', text: '  remove queen; }' },
    { key: 'done', text: 'return count;' },
  ],
  presets: [
    { label: '4 queens', input: { n: 4 } },
    { label: '5 queens', input: { n: 5 } },
    { label: 'What if there is no solution? 3 queens', input: { n: 3 } },
    { label: '1 queen', input: { n: 1 } },
  ],
  random: (rng) => ({ n: randInt(rng, 1, 5) }),
  format: (i) => String(i.n),
  parse: (t) => { const n = Number(t); return Number.isInteger(n) && n >= 1 && n <= 5 ? { n } : null; },
  run({ n }, rec) {
    const q: number[] = [];
    const t = new CallTree();
    const ids: number[] = [];
    let count = 0;
    let pruned = 0;
    const view = (marks: Record<string, Mark> = {}) => {
      const cells = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q[r] === c ? 'Q' : '')));
      const m: Record<string, Mark> = { ...marks };
      q.forEach((c, r) => { if (!m[`${r},${c}`]) m[`${r},${c}`] = 'found'; });
      return [t.panel('Search tree: each box is a queen placement, grey = attacked square we skipped'), { kind: 'grid' as const, title: `${n}x${n} board, solutions so far: ${count}`, cells, marks: m }];
    };
    const attacker = (row: number, col: number) => q.findIndex((c, r) => c === col || Math.abs(c - col) === row - r);
    const dfs = (row: number) => {
      if (row === n) {
        count++;
        t.mark(ids[row - 1], 'found');
        rec.frame({ line: 'solution', note: `Every row has a queen and none can attack another. That is solution number ${count}.`, panels: view(), vars: { count } });
        return;
      }
      for (let col = 0; col < n; col++) {
        rec.compare();
        const a = attacker(row, col);
        if (a >= 0) {
          pruned++;
          t.mark(t.add(row ? ids[row - 1] : null, `r${row}c${col} attacked`), 'dim');
          rec.frame({ line: 'conflict', note: `Row ${row}, column ${col}: the queen in row ${a} already attacks this square (same column or diagonal). Placing here can never lead to a solution, so we skip it and do not explore anything below.`, panels: view({ [`${row},${col}`]: 'swap', [`${a},${q[a]}`]: 'compare' }), vars: { row, col } });
          continue;
        }
        q[row] = col;
        ids[row] = t.add(row ? ids[row - 1] : null, `r${row}c${col}`);
        t.focus(ids[row]);
        rec.frame({ line: 'place', note: `Choose: this square is safe, so put a queen at row ${row}, column ${col} and move on to row ${row + 1}.`, panels: view({ [`${row},${col}`]: 'active' }), vars: { row, col } });
        dfs(row + 1);
        q.length = row;
        t.mark(ids[row], t.marks[ids[row]] === 'found' ? 'found' : 'done');
        if (row) t.focus(ids[row - 1]);
        rec.frame({ line: 'undo', note: `Undo: that choice is finished, so lift the queen from column ${col} and try the next column in row ${row}.`, panels: view({ [`${row},${col}`]: 'dim' }), vars: { row, col } });
      }
    };
    rec.frame({ line: 'try', note: 'We place one queen per row. In each row we try the columns left to right, skip squares that are attacked, and back up when a row has no safe square left.', panels: view(), vars: { n } });
    dfs(0);
    rec.frame({ line: 'done', note: `Done: ${count} solution${count === 1 ? '' : 's'} for ${n} queens. Skipping attacked squares cut off ${pruned} dead ends early; blindly trying every placement would mean ${n ** n} boards.`, panels: view(), vars: { count } });
    return count;
  },
  reference({ n }) {
    let count = 0;
    const perm = (p: number[], used: boolean[]) => {
      if (p.length === n) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(p[i] - p[j]) === j - i) return; count++; return; }
      for (let c = 0; c < n; c++) if (!used[c]) { used[c] = true; perm([...p, c], used); used[c] = false; }
    };
    perm([], Array(n).fill(false));
    return count;
  },
};

// ---------- Word search ----------
interface WsIn { board: string[]; word: string }
export const wordSearch: AlgoDef<WsIn> = {
  id: 'bt-word-search',
  layout: 'columns',
  title: 'Word Search',
  summary: 'From every cell, walk the grid one letter at a time, marking cells as used on the way in and freeing them on the way out.',
  intuition: 'The path must spell the word using adjacent cells without reusing one. A depth-first walk with a visited mark explores all such paths and gives up on a path the moment a letter does not match.',
  invariant: 'The cells marked as used are exactly the cells on the current path, and they spell word[0..k).',
  traps: [
    'Unmark the cell on the way back (backtrack), or paths found later wrongly think it is blocked.',
    'Check bounds before reading the cell, and check the visited mark so a cell is not reused.',
    'Stop as soon as one path succeeds; propagate true up the stack rather than exploring everything.',
    'Worst case is exponential. Pruning by counting letters first (does the board even contain the letters?) is a common follow-up.',
  ],
  variations: ['Word Search II searches many words at once using a trie.', 'Allow diagonal moves by adding four more directions.', 'Count the number of distinct paths instead of a yes/no.'],
  problems: [{ n: 79, title: 'Word Search' }, { n: 212, title: 'Word Search II' }],
  complexity: { time: 'O(R * C * 3^L)', space: 'O(L)', why: 'L letters, and after the first move each step has at most 3 unvisited neighbours.' },
  code: [
    { key: 'start', text: 'for each cell (r, c): if (dfs(r, c, 0)) return true;' },
    { key: 'miss', text: 'if (board[r][c] !== word[k]) return false;' },
    { key: 'match', text: 'visited[r][c] = true; k + 1 === L ? return true : try 4 neighbours' },
    { key: 'undo', text: 'visited[r][c] = false; return false;   // dead end: backtrack' },
    { key: 'done', text: 'return found;' },
  ],
  presets: [
    { label: 'Easy: the word snakes through the grid', input: { board: ['ABC', 'DEA', 'BCD'], word: 'ABCD' } },
    { label: 'What if the first path hits a dead end? Watch it back up', input: { board: ['ABA', 'CBC', 'ABA'], word: 'ABAC' } },
    { label: 'What if the word needs the same cell twice?', input: { board: ['AB', 'CD'], word: 'ABA' } },
    { label: 'Every start cell fails fast', input: { board: ['AB', 'CD'], word: 'DDD' } },
  ],
  random: (rng) => {
    const L = 'ABC';
    return { board: Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => L[randInt(rng, 0, 2)]).join('')), word: Array.from({ length: randInt(rng, 2, 4) }, () => L[randInt(rng, 0, 2)]).join('') };
  },
  format: (i) => `${i.board.join(' ')} | ${i.word}`,
  run({ board, word }, rec) {
    const R = board.length, C = board[0].length;
    const used = board.map(() => Array(C).fill(false) as boolean[]);
    let dead: Record<string, Mark> = {};
    let depth = 0, cellsTried = 0;
    const view = (cur?: [number, number, Mark]) => {
      const marks: Record<string, Mark> = { ...dead };
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (used[r][c]) marks[`${r},${c}`] = 'active';
      if (cur) marks[`${cur[0]},${cur[1]}`] = cur[2];
      return [
        { kind: 'grid' as const, title: 'The grid (blue = on the current path, faded = dead end)', cells: board.map((s) => s.split('')), marks },
        { kind: 'array' as const, title: `Letters of "${word}" matched so far`, items: word.split(''), marks: Object.fromEntries(word.split('').map((_, i) => [i, i < depth ? 'found' : 'dim'])) as Record<number, Mark> },
      ];
    };
    const dfs = (r: number, c: number, k: number): boolean => {
      rec.compare();
      cellsTried++;
      if (board[r][c] !== word[k]) {
        dead[`${r},${c}`] = 'dim';
        rec.frame({ line: 'miss', note: `This cell holds ${board[r][c]} but we need ${word[k]} next, so this path stops here without going any further.`, panels: view([r, c, 'swap']), vars: { r, c, k } });
        return false;
      }
      used[r][c] = true;
      depth = k + 1;
      rec.frame({ line: 'match', note: `${board[r][c]} is the letter we need. We lock this cell so the path cannot reuse it${k + 1 === word.length ? ', and that was the last letter, so the word is found.' : ', then look at its neighbours for the next letter.'}`, panels: view([r, c, 'found']), vars: { r, c, k } });
      if (k + 1 === word.length) return true;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= R || nc >= C || used[nr][nc]) continue;
        if (dfs(nr, nc, k + 1)) return true;
      }
      used[r][c] = false;
      dead[`${r},${c}`] = 'dim';
      depth = k;
      rec.frame({ line: 'undo', note: `No neighbour continues the word from here, so we unlock this cell and step back one letter to try a different direction.`, panels: view(), vars: { r, c, k } });
      return false;
    };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      dead = {}; depth = 0;
      if (dfs(r, c, 0)) { rec.frame({ line: 'done', note: `"${word}" exists in the grid, found after looking at ${cellsTried} cell${cellsTried === 1 ? '' : 's'}. Dead ends are abandoned at once instead of checking every possible walk.`, panels: view(), vars: { found: true } }); return true; }
    }
    rec.frame({ line: 'done', note: `Every start cell was tried (${cellsTried} cells looked at in all) and no path spells "${word}".`, panels: view(), vars: { found: false } });
    return false;
  },
  reference({ board, word }) {
    const R = board.length, C = board[0].length;
    // BFS over (cell, visited-mask) states, independent of the recursive solution.
    let cur = new Set<string>();
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (board[r][c] === word[0]) cur.add(`${r},${c},${1 << (r * C + c)}`);
    for (let k = 1; k < word.length; k++) {
      const next = new Set<string>();
      for (const s of cur) {
        const [r, c, m] = s.split(',').map(Number);
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C || m & (1 << (nr * C + nc)) || board[nr][nc] !== word[k]) continue;
          next.add(`${nr},${nc},${m | (1 << (nr * C + nc))}`);
        }
      }
      cur = next;
    }
    return cur.size > 0;
  },
};

// ---------- Generate parentheses ----------
export const parentheses: AlgoDef<{ n: number }> = {
  id: 'bt-parentheses',
  layout: 'columns',
  title: 'Generate Parentheses',
  summary: 'Build strings of n pairs, adding "(" while some remain and ")" only while there is an unmatched "(" to close.',
  intuition: 'A string is valid exactly when no prefix has more closes than opens and the totals match. If you only ever add moves that keep those two rules true, every string you finish is valid and you never explore a dead branch.',
  invariant: 'In every prefix, close <= open <= n.',
  traps: [
    'Add ")" only if close < open; adding it earlier makes an invalid string you must later discard.',
    'The base case is length 2n, not open === n (you still need the closes).',
    'Strings are immutable: passing s + "(" avoids needing an explicit undo, but with a char array you must pop.',
    'The count is the Catalan number, not 2^(2n); say that when asked for complexity.',
  ],
  variations: ['Remove invalid parentheses (BFS or DFS with pruning).', 'Different bracket types add a stack to the validity check.', 'Count only: Catalan DP.'],
  problems: [{ n: 22, title: 'Generate Parentheses' }, { n: 20, title: 'Valid Parentheses' }, { n: 301, title: 'Remove Invalid Parentheses' }],
  complexity: { time: 'O(4^n / sqrt(n))', space: 'O(n) depth, plus the output', why: 'The number of valid strings is the Catalan number C(n), about 4^n / (n^1.5 * sqrt(pi)), and each is built in O(n).' },
  code: [
    { key: 'record', text: 'if (s.length === 2 * n) { out.push(s); return; }' },
    { key: 'open', text: 'if (open < n) dfs(s + "(", open + 1, close);' },
    { key: 'close', text: 'if (close < open) dfs(s + ")", open, close + 1);' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [{ label: 'Two pairs: watch refused moves fade', input: { n: 2 } }, { label: 'Three pairs: 5 valid strings', input: { n: 3 } }, { label: 'What if there is just one pair?', input: { n: 1 } }, { label: 'What if there are four pairs? Count grows fast', input: { n: 4 } }],
  random: (rng) => ({ n: randInt(rng, 1, 4) }),
  format: (i) => String(i.n),
  parse: (t) => { const n = Number(t); return Number.isInteger(n) && n >= 1 && n <= 4 ? { n } : null; },
  run({ n }, rec) {
    const t = new CallTree();
    const out: string[] = [];
    const view = () => [t.panel('Each box is the string built so far (faded = a move we refused)'), itemsP('Finished valid strings', out)];
    const dfs = (s: string, open: number, close: number, parent: number | null) => {
      const id = t.add(parent, s || 'start');
      t.focus(id);
      if (s.length === 2 * n) {
        out.push(s);
        t.mark(id, 'found');
        rec.frame({ line: 'record', note: `All ${n} pairs are placed and no step ever closed something that was not open, so "${s}" is a finished answer.`, panels: view(), vars: { open, close } });
        return;
      }
      if (open < n) {
        rec.frame({ line: 'open', note: `We have opened ${open} of ${n} pairs, so we are allowed to open another.`, panels: view(), vars: { open, close } });
        dfs(s + '(', open + 1, close, id);
        t.focus(id);
      } else {
        t.mark(t.add(id, '( refused'), 'dim');
        rec.frame({ line: 'open', note: `All ${n} opens are already used, so another "(" is refused. That whole branch is never explored.`, panels: view(), vars: { open, close } });
        t.focus(id);
      }
      if (close < open) {
        rec.frame({ line: 'close', note: `There are ${open - close} open bracket${open - close === 1 ? '' : 's'} waiting to be closed, so closing one now keeps the string valid.`, panels: view(), vars: { open, close } });
        dfs(s + ')', open, close + 1, id);
        t.focus(id);
      }
      else {
        t.mark(t.add(id, ') refused'), 'dim');
        rec.frame({ line: 'close', note: `Nothing is open, so a closing bracket here would be invalid. We refuse it instead of building it and throwing it away later.`, panels: view(), vars: { open, close } });
        t.focus(id);
      }
      t.mark(id, t.marks[id] === 'found' ? 'found' : 'done');
    };
    dfs('', 0, 0, null);
    rec.frame({ line: 'done', note: `${out.length} valid strings for ${n} pair${n === 1 ? '' : 's'}. Blindly writing every string of ( and ) would mean ${2 ** (2 * n)} candidates; refusing bad moves early kept us to the ${out.length} good ones.`, panels: view(), vars: { count: out.length } });
    return [...out].sort();
  },
  reference({ n }) {
    const out: string[] = [];
    for (let m = 0; m < 1 << (2 * n); m++) {
      let s = '', bal = 0, ok = true;
      for (let i = 2 * n - 1; i >= 0 && ok; i--) { const open = !!(m & (1 << i)); s += open ? '(' : ')'; bal += open ? 1 : -1; if (bal < 0) ok = false; }
      if (ok && bal === 0) out.push(s);
    }
    return out.sort();
  },
};
