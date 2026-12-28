/* DSA questions reported by candidates for SDE-2 level roles.
   Every entry comes from a page that was opened and is paraphrased from it. Reports are anonymous and unverified.
   Add only what a real page says. `lc` is the LeetCode problem number, only when certain. */
export interface Asked {
  company: string;
  url: string;
  source: 'leetcode.com' | 'interviewexperiences.in';
  posted: string; // YYYY-MM-DD
  level: string;
  problem: string;
  lc?: number;
  algos: string[]; // curriculum ids
}

const LC = 'https://leetcode.com/discuss/post/';
const AMZ = LC + '8512004/amazon-sde2-interview-experience-oa-phon-jhvj/';
const MS = LC + '7433909/microsoft-sde-2-india-dec-2025-rejected-myk37/';

export const asked: Asked[] = [
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Binary search on the answer (online assessment)', algos: ['arr-binary-search-answer'] },
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Count stepping numbers in a range, solved with BFS', algos: ['graph-bfs'] },
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Capacity to ship packages within D days', lc: 1011, algos: ['arr-binary-search-answer'] },
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Container with most water', lc: 11, algos: ['arr-two-pointers-container'] },
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Trapping rain water (follow-up to the previous)', lc: 42, algos: ['arr-two-pointers-container'] },
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Cheapest flights within K stops', lc: 787, algos: ['graph-bellman-ford', 'graph-dijkstra'] },
  { company: 'Amazon', url: AMZ, source: 'leetcode.com', posted: '2026-09-09', level: 'SDE2, 3.3 years', problem: 'Knapsack-style problem in the bar-raiser round; greedy failed, DP needed', algos: ['dp-knapsack-01'] },
  { company: 'Amazon', url: LC + '8585902/amazon-sde2-interview-experience-by-anon-o9t8/', source: 'leetcode.com', posted: '2026-10-24', level: 'SDE2, 5 years, Hyderabad', problem: 'Rotting-oranges style grid problem', lc: 994, algos: ['graph-multisource-bfs'] },
  { company: 'Cohesity', url: LC + '8584602/cohesity-mts-2-role-interview-experience-f4az/', source: 'leetcode.com', posted: '2026-10-23', level: 'MTS-2', problem: 'LRU cache with eviction', lc: 146, algos: ['ll-lru-cache'] },
  { company: 'Cohesity', url: LC + '8605041/cohesity-mts-3-interview-experience-by-v-r3np/', source: 'leetcode.com', posted: '2026-11-08', level: 'MTS-3, Bengaluru', problem: 'Two DSA problems on two pointers and graphs (exact problems not shared)', algos: ['arr-two-pointers-pair', 'graph-bfs', 'graph-dfs'] },
  { company: 'SmartCoin (Olyv)', url: LC + '8382688/smartcoin-olyv-sde-2-9th-june-2026-rejec-rdqi/', source: 'leetcode.com', posted: '2026-07-07', level: 'SDE-2', problem: 'Trapping rain water', lc: 42, algos: ['arr-two-pointers-container'] },
  { company: 'SmartCoin (Olyv)', url: LC + '8382688/smartcoin-olyv-sde-2-9th-june-2026-rejec-rdqi/', source: 'leetcode.com', posted: '2026-07-07', level: 'SDE-2', problem: 'Candy', lc: 135, algos: ['greedy-candy'] },
  { company: 'Microsoft', url: MS, source: 'leetcode.com', posted: '2025-12-23', level: 'SDE-2, India', problem: 'Permutation in string', lc: 567, algos: ['arr-sliding-window-fixed'] },
  { company: 'Microsoft', url: MS, source: 'leetcode.com', posted: '2025-12-23', level: 'SDE-2, India', problem: 'Track IP addresses that expire without a heartbeat (LRU-style)', algos: ['ll-lru-cache'] },
  { company: 'Microsoft', url: LC + '7417317/microsoft-sde-2-interview-azure-data-fac-t1km/', source: 'leetcode.com', posted: '2025-12-16', level: 'SDE-2, 3+ years, Azure Data Factory', problem: 'Grid infection (islands style), then the matrix too large for memory', algos: ['graph-grid-islands', 'graph-multisource-bfs'] },
];
