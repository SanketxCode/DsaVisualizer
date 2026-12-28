/* The guided path through the curriculum. Order follows dependencies (each stage uses ideas from the one before)
   and the interview reports in src/data/asked.ts. Ids must exist in curriculum.ts; a test checks that every
   "must know" entry appears here exactly once. */
export interface Stage {
  id: string;
  title: string;
  goal: string;
  why: string;
  checkpoint: string;
  pace: string;
  ids: string[];
}

export const stages: Stage[] = [
  { id: 'foundations', title: 'Think in growth and recursion', goal: 'Read the cost of code and understand the call stack.', why: 'Every later topic is judged by Big-O, and trees, graphs, backtracking and DP all rest on recursion.', checkpoint: 'You can say why plain Fibonacci is slow, and what a base case does.', pace: '2 to 3 days',
    ids: ['found-big-o', 'found-call-stack', 'found-amortised-array'] },
  { id: 'arrays', title: 'Arrays, pointers and hashing', goal: 'Solve most array and string questions in one pass.', why: 'These patterns are the most reported in real interviews, and they turn O(n²) loops into O(n).', checkpoint: 'Given a problem, you can say whether it wants two pointers, a sliding window, a prefix sum or a hash map, and why.', pace: '1 week',
    ids: ['arr-binary-search', 'arr-two-pointers-pair', 'arr-two-pointers-container', 'arr-sliding-window-fixed', 'arr-sliding-window-variable', 'arr-min-window', 'arr-prefix-sum', 'arr-kadane', 'hash-two-sum', 'hash-subarray-sum-k', 'hash-group-anagrams', 'hash-table'] },
  { id: 'sorting', title: 'Sorting and searching smarter', goal: 'Know how the main sorts work and when binary search applies beyond sorted arrays.', why: 'Sorting is the first step of many solutions, and "binary search on the answer" shows up at SDE-2.', checkpoint: 'You can explain merge sort vs quick sort trade-offs and spot a binary-search-on-answer problem.', pace: '4 to 5 days',
    ids: ['sort-bubble', 'sort-selection', 'sort-insertion', 'sort-merge', 'sort-quick', 'sort-heap', 'arr-binary-search-answer', 'arr-three-sum', 'arr-dutch-flag', 'str-anagram-window', 'str-rabin-karp', 'str-kmp'] },
  { id: 'linear', title: 'Stacks, queues and linked lists', goal: 'Use the right container and move pointers without losing nodes.', why: 'Monotonic stacks and LRU caches are classic follow-ups, and list pointer work is a common warm-up.', checkpoint: 'You can reverse a list, detect a cycle, and explain why a monotonic stack is O(n).', pace: '1 week',
    ids: ['stack-parentheses', 'stack-min', 'stack-monotonic-next-greater', 'stack-histogram', 'deque-window-max', 'll-reverse', 'll-cycle-floyd', 'll-merge-two', 'll-remove-nth', 'll-lru-cache'] },
  { id: 'trees', title: 'Trees and heaps', goal: 'Move through trees confidently and keep the best items with a heap.', why: 'Tree recursion is the next step after recursion basics; heaps solve top-K and streaming questions.', checkpoint: 'You can write any traversal, find a lowest common ancestor, and say when a heap beats sorting.', pace: '1 week',
    ids: ['tree-traversals', 'tree-bst-ops', 'tree-height-diameter', 'tree-validate-bst', 'tree-lca', 'tree-trie', 'heap-sift', 'heap-top-k', 'heap-merge-k', 'heap-median-stream'] },
  { id: 'graphs', title: 'Graphs', goal: 'Traverse, order and find shortest paths.', why: 'Graph questions (islands, rotting oranges, schedules, shortest routes) appear again and again in reports.', checkpoint: 'You know when to pick BFS, DFS, topological sort, union-find or Dijkstra, and can justify it.', pace: '1.5 weeks',
    ids: ['graph-bfs', 'graph-dfs', 'graph-grid-islands', 'graph-multisource-bfs', 'graph-topo-kahn', 'graph-cycle', 'graph-union-find', 'graph-dijkstra'] },
  { id: 'backtracking', title: 'Backtracking', goal: 'Try every choice, undo it, and prune dead ends.', why: 'It builds on recursion and tree thinking, and leads straight into dynamic programming.', checkpoint: 'You can draw the choice tree for subsets, permutations and N-Queens.', pace: '4 to 5 days',
    ids: ['bt-subsets', 'bt-permutations', 'bt-combination-sum', 'bt-parentheses', 'bt-word-search', 'bt-n-queens'] },
  { id: 'dp', title: 'Dynamic programming', goal: 'Turn repeated recursion into a table.', why: 'DP is the hardest topic for most candidates and appears in bar-raiser rounds.', checkpoint: 'For a new problem you can say what the state means, what it depends on, and the order to fill it.', pace: '2 weeks',
    ids: ['dp-fibonacci', 'dp-climbing-stairs', 'dp-house-robber', 'dp-grid-paths', 'dp-coin-change', 'dp-lis', 'dp-knapsack-01', 'dp-lcs', 'dp-edit-distance'] },
  { id: 'greedy', title: 'Greedy and intervals', goal: 'Spot when a local choice is always safe.', why: 'Interval and scheduling questions are short, common and easy to get wrong without a plan.', checkpoint: 'You can merge intervals, count meeting rooms, and say why the greedy choice is correct.', pace: '3 to 4 days',
    ids: ['greedy-merge-intervals', 'greedy-meeting-rooms', 'greedy-interval-scheduling', 'greedy-jump-game', 'greedy-candy'] },
  { id: 'tricks', title: 'Bits and math tricks', goal: 'Pick up the quick tricks that make follow-ups easy.', why: 'Small, high-payoff topics that interviewers use as extras.', checkpoint: 'You can use XOR to find a single number and compute gcd and fast powers.', pace: '2 days',
    ids: ['bits-xor', 'bits-counting', 'bits-subsets-mask', 'math-gcd', 'math-fast-power', 'math-sieve'] },
  { id: 'levelup', title: 'Level up for SDE-2', goal: 'Cover the harder topics seniors are asked as follow-ups.', why: 'Once the core is solid, these separate a good answer from a strong one.', checkpoint: 'You can handle "now with weights", "now with ranges" and "now with limits" follow-ups.', pace: 'ongoing',
    ids: ['graph-bellman-ford', 'graph-kruskal', 'graph-scc', 'tree-segment', 'tree-fenwick', 'dp-knapsack-unbounded', 'dp-partition-subset', 'dp-word-break', 'dp-stock', 'design-lfu', 'll-reverse-k-group', 'tree-serialize', 'arr-quickselect', 'arr-binary-search-rotated'] },
];
