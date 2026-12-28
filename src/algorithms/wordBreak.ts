import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string; dict: string[] }

export const wordBreak: AlgoDef<In> = {
  id: 'dp-word-break',
  title: 'Word Break',
  summary: 'Decide whether a string can be split into a sequence of dictionary words.',
  intuition: 'A prefix of length i is breakable if some shorter breakable prefix j is followed by a dictionary word s[j..i). So we only ever ask about prefix lengths.',
  invariant: 'dp[i] is true iff the first i characters of s can be segmented into dictionary words.',
  traps: [
    'dp[0] = true (the empty prefix) is the seed; without it nothing ever becomes true.',
    'dp[i] is about the prefix s[0..i), so the word being tested is s.slice(j, i), not s[i].',
    'Greedy longest-word-first fails: "cars" with {car, ca, rs} takes car then is stuck on s, yet ca + rs works.',
    'Use a hash set for the dictionary and break out of the inner loop once dp[i] is true.',
  ],
  variations: ['Return all sentences (Word Break II) with memoised backtracking.', 'Trie to prune the inner loop by max word length.', 'Minimum number of words.'],
  problems: [{ n: 139, title: 'Word Break' }, { n: 140, title: 'Word Break II' }, { n: 472, title: 'Concatenated Words' }],
  complexity: { time: 'O(n^2) substring checks (times word length for hashing)', space: 'O(n)', why: 'Each prefix i tries every split point j < i.' },
  code: [
    { key: 'init', text: 'dp = Array(n + 1).fill(false); dp[0] = true;' },
    { key: 'loop', text: 'for i in 1..n:' },
    { key: 'split', text: '  for j in 0..i-1: if (dp[j] && dict.has(s.slice(j, i))) { dp[i] = true; break; }' },
    { key: 'done', text: 'return dp[n];' },
  ],
  presets: [
    { label: 'Easy: two words glue together', input: { s: 'leetcode', dict: ['leet', 'code'] } },
    { label: 'What if the longest word is a trap? (cars)', input: { s: 'cars', dict: ['car', 'ca', 'rs'] } },
    { label: 'What if a word is reused? (applepenapple)', input: { s: 'applepenapple', dict: ['apple', 'pen'] } },
    { label: 'Single letter', input: { s: 'a', dict: ['a'] } },
  ],
  random: (rng) => {
    const w = () => Array.from({ length: randInt(rng, 1, 3) }, () => 'ab'[randInt(rng, 0, 1)]).join('');
    return { s: Array.from({ length: randInt(rng, 1, 8) }, () => 'ab'[randInt(rng, 0, 1)]).join(''), dict: [w(), w(), w()] };
  },
  format: (i) => `${i.s} | ${i.dict.join(' ')}`,
  run({ s, dict }, rec) {
    const n = s.length;
    const set = new Set(dict);
    const dp: boolean[] = Array(n + 1).fill(false);
    dp[0] = true;
    let tries = 0;
    const view = (marks: Record<number, 'active' | 'compare' | 'found' | 'done'>, cm: Record<number, 'active' | 'found'> = {}) => [
      { kind: 'array' as const, title: 'The text to cut into words', items: s.split(''), marks: cm },
      { kind: 'array' as const, title: 'Can the text before this point be cut cleanly? (T = yes, F = no)', items: dp.map((x) => (x ? 'T' : 'F')), marks },
    ];
    rec.frame({ line: 'init', note: `Each cell says whether the text up to that point can be cut into dictionary words (${[...set].join(', ')}). Nothing before the start is trivially fine.`, panels: view({ 0: 'done' }), vars: { n } });
    for (let i = 1; i <= n; i++) {
      let hit = -1;
      for (let j = 0; j < i; j++) {
        rec.compare();
        tries++;
        if (dp[j] && set.has(s.slice(j, i))) { dp[i] = true; hit = j; rec.write(); break; }
      }
      if (hit >= 0) {
        const cm: Record<number, 'active' | 'found'> = {};
        for (let k = hit; k < i; k++) cm[k] = 'found';
        rec.frame({ line: 'split', note: `The text up to here can be broken: everything before the cut (marked) was already fine, and what is left, "${s.slice(hit, i)}", is a word.`, panels: view({ [i]: 'found', [hit]: 'compare' }, cm), vars: { i, j: hit } });
      } else {
        rec.frame({ line: 'split', note: `No earlier cut works: none of the good earlier points is followed by a dictionary word that ends here. So this point cannot be reached.`, panels: view({ [i]: 'active' }), vars: { i } });
      }
    }
    rec.frame({ line: 'done', note: `${dp[n] ? 'The whole text can be cut into dictionary words.' : 'The whole text cannot be cut into dictionary words.'} We looked at ${tries} possible cuts in total; every cell reused the answers of earlier cells instead of restarting from scratch.`, panels: view({ [n]: dp[n] ? 'done' : 'active' }), vars: { answer: dp[n] } });
    return dp[n];
  },
  reference({ s, dict }) {
    const go = (i: number): boolean => i === s.length || dict.some((w) => w.length > 0 && s.startsWith(w, i) && go(i + w.length));
    return go(0);
  },
};
