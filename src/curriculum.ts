/* Fixed curriculum. Ids are stable (progress is stored by id). Tiers: 0 = must know cold, 1 = expected at SDE-2, 2 = stretch.
   Re-tier from src/data/asked.ts as more reports are added. */
export type Tier = 0 | 1 | 2;
export interface Entry { id: string; title: string; tier: Tier }
export interface Track { id: string; title: string; blurb: string; entries: Entry[] }

const e = (id: string, title: string, tier: Tier): Entry => ({ id, title, tier });

export const tracks: Track[] = [
  { id: 'foundations', title: 'Foundations', blurb: 'Growth rates, the call stack and amortised cost.', entries: [
    e('found-big-o', 'Big-O growth', 0), e('found-call-stack', 'Recursion call stack', 0), e('found-amortised-array', 'Amortised dynamic array', 0)] },
  { id: 'arrays', title: 'Arrays and pointers', blurb: 'Two pointers, sliding window, binary search and prefix tricks.', entries: [
    e('arr-binary-search', 'Binary search', 0), e('arr-binary-search-answer', 'Binary search on the answer', 0),
    e('arr-two-pointers-pair', 'Two pointers: pair sum', 0), e('arr-two-pointers-container', 'Two pointers: container and rain water', 0), e('arr-three-sum', '3Sum', 0),
    e('arr-sliding-window-fixed', 'Sliding window: fixed size', 0), e('arr-sliding-window-variable', 'Sliding window: variable size', 0), e('arr-min-window', 'Minimum window substring', 0),
    e('arr-prefix-sum', 'Prefix sums', 0), e('arr-kadane', 'Kadane', 0), e('arr-dutch-flag', 'Dutch national flag', 0),
    e('arr-binary-search-rotated', 'Search in rotated array', 1), e('arr-difference-array', 'Difference array', 1), e('arr-cyclic-sort', 'Cyclic sort', 1), e('arr-boyer-moore', 'Boyer-Moore voting', 1), e('arr-quickselect', 'Quickselect', 1),
    e('arr-median-two-sorted', 'Median of two sorted arrays', 2)] },
  { id: 'sorting', title: 'Sorting', blurb: 'Compare the classics and know when each wins.', entries: [
    e('sort-bubble', 'Bubble sort', 0), e('sort-selection', 'Selection sort', 0), e('sort-insertion', 'Insertion sort', 0), e('sort-merge', 'Merge sort', 0), e('sort-quick', 'Quick sort', 0), e('sort-heap', 'Heap sort', 0),
    e('sort-counting', 'Counting sort', 1), e('sort-radix', 'Radix sort', 1)] },
  { id: 'hashing', title: 'Hashing', blurb: 'Hash tables, collisions and the maps behind many array problems.', entries: [
    e('hash-table', 'Hash table: chaining and probing', 0), e('hash-two-sum', 'Two sum with a map', 0), e('hash-subarray-sum-k', 'Subarray sum equals K', 0), e('hash-group-anagrams', 'Group anagrams', 0),
    e('hash-bloom-filter', 'Bloom filter', 1), e('hash-consistent', 'Consistent hashing', 1)] },
  { id: 'lists', title: 'Linked lists', blurb: 'Pointer surgery, fast and slow pointers, and LRU.', entries: [
    e('ll-reverse', 'Reverse a list', 0), e('ll-cycle-floyd', 'Cycle detection (Floyd)', 0), e('ll-merge-two', 'Merge two sorted lists', 0), e('ll-remove-nth', 'Remove nth from end', 0), e('ll-lru-cache', 'LRU cache', 0),
    e('ll-copy-random', 'Copy list with random pointer', 1), e('ll-reverse-k-group', 'Reverse in k-groups', 1)] },
  { id: 'stacks', title: 'Stacks and queues', blurb: 'Monotonic structures and matching problems.', entries: [
    e('stack-parentheses', 'Valid parentheses', 0), e('stack-monotonic-next-greater', 'Monotonic stack: next greater', 0), e('stack-histogram', 'Largest rectangle in histogram', 0), e('deque-window-max', 'Monotonic deque: window max', 0), e('stack-min', 'Min stack', 0),
    e('stack-expression', 'Expression evaluation', 1)] },
  { id: 'trees', title: 'Trees', blurb: 'Traversals, BSTs, LCA, tries and range-query trees.', entries: [
    e('tree-traversals', 'Tree traversals', 0), e('tree-bst-ops', 'BST insert, search, delete', 0), e('tree-height-diameter', 'Height and diameter', 0), e('tree-lca', 'Lowest common ancestor', 0), e('tree-validate-bst', 'Validate BST', 0), e('tree-trie', 'Trie', 0),
    e('tree-serialize', 'Serialize and deserialize', 1), e('tree-avl', 'AVL rotations', 1), e('tree-segment', 'Segment tree', 1), e('tree-fenwick', 'Fenwick tree', 1), e('tree-max-path-sum', 'Maximum path sum', 1),
    e('tree-morris', 'Morris traversal', 2)] },
  { id: 'heaps', title: 'Heaps', blurb: 'Priority queues, top-K and streaming medians.', entries: [
    e('heap-sift', 'Heap: sift up, sift down, heapify', 0), e('heap-top-k', 'Top-K elements', 0), e('heap-merge-k', 'Merge K sorted lists', 0), e('heap-median-stream', 'Median of a stream', 0),
    e('heap-task-scheduler', 'Task scheduler', 1)] },
  { id: 'graphs', title: 'Graphs', blurb: 'Traversal, shortest paths, ordering and connectivity.', entries: [
    e('graph-bfs', 'Breadth-first search', 0), e('graph-dfs', 'Depth-first search', 0), e('graph-grid-islands', 'Number of islands (grid)', 0), e('graph-multisource-bfs', 'Multi-source BFS', 0), e('graph-topo-kahn', 'Topological sort (Kahn)', 0), e('graph-cycle', 'Cycle detection', 0), e('graph-dijkstra', 'Dijkstra', 0), e('graph-union-find', 'Union-find', 0),
    e('graph-bellman-ford', 'Bellman-Ford', 1), e('graph-floyd-warshall', 'Floyd-Warshall', 1), e('graph-kruskal', 'Kruskal', 1), e('graph-prim', 'Prim', 1), e('graph-bipartite', 'Bipartite check', 1), e('graph-word-ladder', 'Word ladder', 1), e('graph-clone', 'Clone graph', 1), e('graph-scc', 'Strongly connected components', 1),
    e('graph-bridges', 'Bridges and articulation points', 2), e('graph-astar', 'A*', 2)] },
  { id: 'backtracking', title: 'Backtracking', blurb: 'Choose, explore, undo, with the recursion tree visible.', entries: [
    e('bt-subsets', 'Subsets', 0), e('bt-permutations', 'Permutations', 0), e('bt-combination-sum', 'Combination sum', 0), e('bt-n-queens', 'N-Queens', 0), e('bt-word-search', 'Word search', 0), e('bt-parentheses', 'Generate parentheses', 0),
    e('bt-sudoku', 'Sudoku solver', 1), e('bt-palindrome-partition', 'Palindrome partitioning', 1)] },
  { id: 'dp', title: 'Dynamic programming', blurb: 'Overlapping subproblems, tables and the order they fill.', entries: [
    e('dp-fibonacci', 'Fibonacci: recursion, memo, table', 0), e('dp-climbing-stairs', 'Climbing stairs', 0), e('dp-house-robber', 'House robber', 0), e('dp-coin-change', 'Coin change', 0), e('dp-lis', 'Longest increasing subsequence', 0), e('dp-knapsack-01', '0/1 knapsack', 0), e('dp-lcs', 'Longest common subsequence', 0), e('dp-edit-distance', 'Edit distance', 0), e('dp-grid-paths', 'Grid paths', 0),
    e('dp-knapsack-unbounded', 'Unbounded knapsack', 1), e('dp-partition-subset', 'Partition equal subset sum', 1), e('dp-word-break', 'Word break', 1), e('dp-palindromic-substring', 'Longest palindromic substring', 1), e('dp-stock', 'Stock buy and sell series', 1), e('dp-matrix-chain', 'Matrix chain multiplication', 1), e('dp-on-trees', 'DP on trees', 1),
    e('dp-bitmask', 'Bitmask DP', 2), e('dp-digit', 'Digit DP', 2)] },
  { id: 'greedy', title: 'Greedy and intervals', blurb: 'Local choices that are provably global, and interval sweeps.', entries: [
    e('greedy-merge-intervals', 'Merge intervals', 0), e('greedy-meeting-rooms', 'Meeting rooms II (sweep)', 0), e('greedy-interval-scheduling', 'Interval scheduling', 0), e('greedy-jump-game', 'Jump game', 0), e('greedy-candy', 'Candy', 0),
    e('greedy-gas-station', 'Gas station', 1), e('greedy-huffman', 'Huffman coding', 1)] },
  { id: 'strings', title: 'Strings', blurb: 'Pattern matching and rolling hashes.', entries: [
    e('str-kmp', 'KMP', 0), e('str-rabin-karp', 'Rabin-Karp', 0), e('str-anagram-window', 'Anagram search window', 0),
    e('str-z', 'Z-function', 1), e('str-manacher', 'Manacher', 1)] },
  { id: 'bits', title: 'Bit manipulation', blurb: 'XOR tricks and masks.', entries: [
    e('bits-xor', 'XOR tricks and single number', 0), e('bits-counting', 'Counting bits', 0), e('bits-subsets-mask', 'Subsets by bitmask', 0)] },
  { id: 'math', title: 'Math', blurb: 'Number tricks that show up as follow-ups.', entries: [
    e('math-sieve', 'Sieve of Eratosthenes', 0), e('math-gcd', 'Euclid gcd', 0), e('math-fast-power', 'Fast exponentiation', 0),
    e('math-reservoir', 'Reservoir sampling', 1), e('math-fisher-yates', 'Fisher-Yates shuffle', 1)] },
  { id: 'design', title: 'Design structures', blurb: 'Structures that combine the basics.', entries: [
    e('design-lfu', 'LFU cache', 1), e('design-hashmap', 'Hash map internals', 1), e('design-skip-list', 'Skip list', 2)] },
];

export const allEntries: Entry[] = tracks.flatMap((t) => t.entries);
export const entryById = (id: string) => allEntries.find((x) => x.id === id);
export const trackOf = (id: string) => tracks.find((t) => t.entries.some((x) => x.id === id));
