# AlgoViz: DSA visualiser for SDE-2 interview prep

Owner's goal: visualise every algorithm and concept that matters for SDE-2 interviews, so each one is understood (not memorised) and can be re-derived under pressure. Content quality is the product; UI serves it. Keep the UI calm (the owner dislikes dense screens, see the System Design Hub). Low token use while building.

## 1. What SDE-2 DSA rounds actually test

Medium-to-hard problems in 45 minutes, usually one medium + one medium-hard, plus follow-ups ("now the array doesn't fit in memory", "now concurrent"). They test **pattern recognition, invariants, complexity reasoning and edge cases**, not rare trivia. So the tool must teach:

1. *Why* a step happens (the invariant), not only *what* happens.
2. *Which pattern* a problem signals (a "pattern finder").
3. Complexity as something you can see (operation counters, not just a label).
4. The classic traps (off-by-one, duplicates, overflow, empty input) shown as runnable inputs.

Gap analysis of the current repo: one algorithm, a fixed `AlgorithmStep` shape (i, j, pass, swaps) that only fits sorting, state-machine `step()` per algorithm (error-prone, no step-back), no code/variable sync beyond one highlight, no tests, no navigation. It cannot express graphs, trees, DP tables, recursion trees.

## 2. Curriculum (fixed ids live in `src/curriculum.ts`)

Tiers: **P0** must know cold (about 55), **P1** expected at SDE-2 (about 40), **P2** stretch / senior follow-ups (about 15). Roughly 110 visualisations in 16 tracks.

| Track | P0 | P1 | P2 |
|---|---|---|---|
| Foundations | big-O growth, recursion call stack, amortised array doubling | | |
| Arrays and pointers | binary search, two pointers (pair sum, 3sum, container), sliding window (fixed, variable, min window), prefix sum, Kadane, Dutch flag | binary search on answer, rotated array, difference array, cyclic sort, Boyer-Moore voting, quickselect | median of two sorted arrays |
| Sorting | bubble, selection, insertion, merge, quick, heap | counting, radix | |
| Hashing | hash table (chaining, open addressing), two-sum, subarray sum = K, group anagrams | bloom filter, consistent hashing | |
| Linked lists | reverse, fast/slow cycle (Floyd), merge two, remove nth, LRU cache | copy random pointer, reverse k-group | |
| Stack and queue | valid parentheses, monotonic stack (next greater, histogram), monotonic deque (window max), min stack | expression evaluation | |
| Trees | traversals (4), BST insert/delete/search, height and diameter, LCA, validate BST, trie | serialize, AVL rotations, segment tree, Fenwick, max path sum | Morris, red-black overview |
| Heaps | sift up/down + heapify, top-K, merge K lists, two-heap median | task scheduler | |
| Graphs | BFS, DFS, islands (grid), topological sort (Kahn), cycle detection, Dijkstra, union-find, multi-source BFS | Bellman-Ford, Floyd-Warshall, Kruskal, Prim, bipartite, word ladder, clone graph, Tarjan SCC | bridges, A* |
| Backtracking | subsets, permutations, combination sum, N-Queens, word search, generate parentheses | sudoku, palindrome partition | |
| Dynamic programming | fibonacci (memo vs table), climbing stairs, house robber, coin change, LIS, 0/1 knapsack, LCS, edit distance, grid paths | unbounded knapsack, partition subset, word break, palindromic substring, stock series, matrix chain, DP on trees | bitmask DP, digit DP |
| Greedy and intervals | merge intervals, meeting rooms II (sweep), interval scheduling, jump game | gas station, Huffman | |
| Strings | KMP, Rabin-Karp, anagram window | Z-function, Manacher | |
| Bits | XOR tricks, single number, counting bits, subsets by mask | | |
| Math | sieve, Euclid gcd, fast power | reservoir sampling, Fisher-Yates | |
| Design structures | LRU (shared with linked lists), min stack | LFU, hash map internals | skip list |

Each entry ships with: one-paragraph intuition, the **invariant**, step narration, complexity with the reason, 3 to 5 traps/edge-case inputs, interview variations and follow-ups, and canonical LeetCode problems **by number and title only** (no invented links).

## 2b. Sources: what gets built is what is actually asked

The curriculum is driven by real interview data from **LeetCode (Discuss interview experiences, problem set and its tags) and other interview platforms** (interviewexperiences.in, and others a page can be opened for). Reddit is not used (the browser tool refuses it).

- `src/data/asked.ts` holds DSA questions that candidates reported for SDE-2 level roles. Every entry comes from a page that was opened, is paraphrased, and carries company, post URL, date posted and the algorithm ids it exercises. Nothing is added from memory or inferred.
- Tiers in section 2 are set from this data: an algorithm reported by several companies is P0. Re-tier whenever new reports are added.
- Each algorithm page shows "Asked at" (company, date, link) from this file, plus canonical LeetCode problems by **number and title only**. A problem number is added only when it is certain; otherwise title only.
- Mining continues in waves (parallel agents, each reading specific LeetCode topic pages such as `/discuss/topic/sde-2-2/`), then results are merged into `asked.ts`.
- Same ethos as the System Design Hub reports file (`content/library/interview-reports.js`).

## 3. Architecture

Stack stays: Vite + React 19 + TypeScript + Tailwind 4, static output, works offline, no router dependency (hash routing in about 30 lines).

### Engine: generators record a trace
An algorithm is a plain TypeScript function that calls `rec.frame(...)` to record **frames** (a recorder, not a generator, so recursion and backtracking stay simple); the engine runs it to completion (capped at 4000 frames) and keeps the array of frames. That gives step, step back, scrub, speed, restart and jump-to-end for free, and removes hand-written state machines.

```ts
interface Frame {
  line: string;                  // key into the algorithm's labelled code lines
  note: string;                  // plain-English narration for this step
  panels: Panel[];               // what to draw (see below), immutable snapshot
  vars: Record<string, string | number | boolean | null>; // variables panel
  ops: { comparisons: number; writes: number; extra?: Record<string, number> };
  ask?: { question: string; options: string[]; answer: number }; // optional predict-next-step
}
```

### Panels: compose a few primitives instead of one renderer per algorithm
A frame draws a list of panels, so BFS = `graph` + `queue` + `set`, sliding window = `array` + `map`, Dijkstra = `graph` + `heap` + `table`.

`array` (cells + pointers + ranges), `bars`, `list` (linked), `tree` (binary / trie / general), `graph` (nodes, edges, weights, directed), `grid`, `table` (DP, 2D), `stack`, `queue`, `deque`, `heap` (array + tree), `map`/`set`, `intervals`, `callTree` (recursion), `text` (strings with pointers), `bits`.

Each panel kind is one React component with a typed props object; marks (`active`, `done`, `compare`, `swap`, `visited`, `path`) are semantic, mapped to colours once in the theme (colour-blind-safe, never colour alone: marks also change shape/label).

### Algorithm module contract
```ts
defineAlgo({
  id, title, track, tier,                // id comes from curriculum.ts
  patterns: ['two-pointers'],            // links to the pattern finder
  intuition, invariant, traps[], variations[], problems[{n, title}],
  complexity: { time, space, why },
  code: { lines: { key: 'source text' } }, // displayed code, real and runnable
  inputs: { presets[{label, value}], random(rng), validate(v) },
  run: (input, rec) => result,           // calls rec.frame({...}); returns the answer
  reference: (input) => expected,        // independent implementation for tests
})
```

### Correctness (content quality rule)
Every algorithm has a **reference implementation** and the test suite (vitest) runs the algorithm on presets plus 200 seeded random inputs and compares the final result to the reference (sorting is sorted and a permutation; Dijkstra equals Bellman-Ford; DP equals brute force on small n; BFS levels equal an independent BFS). Narration and traps are reviewed by hand. A frame must never mutate earlier frames (tested by freezing).

### App shell (calm UI)
- Home: tracks as a plain list with "continue where you left off" and the pattern finder entry; no stats wall.
- Algorithm page: left = visualisation panels, right = code with line highlight + variables, bottom = narration and controls (play/pause, step, back, scrub, speed, restart, new random input, edit input).
- Keyboard: space play/pause, arrows step, `r` restart.
- Compare mode (P1): two algorithms on the same input side by side (bubble vs merge, BFS vs DFS, Dijkstra vs Bellman-Ford).
- Progress in localStorage (`algoviz:v1`): status per algorithm (new / practising / confident), bookmarks, last visited, JSON export/import. No accounts, no network.
- Mobile-friendly (about 390px): panels stack, code collapses.
- Accessible: all controls keyboard-operable, narration in an `aria-live` region, reduced-motion respected (no animated transitions, step only).

### Pattern finder
About 18 patterns (two pointers, sliding window, binary search on answer, monotonic stack, prefix sum, BFS/DFS, topological order, union-find, DP 1D/2D, backtracking, heap/top-K, intervals, trie, bit tricks, greedy, graph shortest path, divide and conquer, cyclic sort). Each has: problem signals ("sorted + pair", "longest/shortest substring with constraint"), the template, what to say to the interviewer, linked visualisations, canonical problems.

## 4. Phases

| Phase | Work | Done when |
|---|---|---|
| 0 | This plan, `curriculum.ts` | reviewed |
| 1 | Engine, panels, shell, theme, tests harness, 6 flagship algorithms that exercise every panel family: bubble sort (bars), binary search (array), sliding window (array + map), BFS (graph + queue + set), LCS (table), subsets (callTree) | contract proven, `npm run build` and tests green |
| 2 | Remaining algorithms in parallel by track (about 5 agents), each with reference + tests + reviewed narration | all P0 done |
| 3 | P1 algorithms, pattern finder, compare mode, predict-next-step, progress export | all P1 done |
| 4 | QA in browser (dark/light, 390px, keyboard, reduced motion), P2, deploy | shipped |

Deploy target is undecided (Cloudflare Pages or Vercel). Do not commit, push or deploy without being asked.

## 5. Rules
- Never invent facts, complexities or problem numbers; check each against the algorithm's real behaviour.
- Algorithms are recorder functions (`rec.frame`); no per-algorithm state machines.
- Panels and marks are shared; do not add a one-off renderer unless no panel fits.
- Frame budget: inputs are small by design (n up to about 16 for arrays, 10 nodes for graphs); show scaling with the ops counter instead of big inputs.
- Keep the home screen minimal.
