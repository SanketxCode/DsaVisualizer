import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { words: string[] }

export const hashGroupAnagrams: AlgoDef<In> = {
  id: 'hash-group-anagrams',
  layout: 'columns',
  title: 'Group Anagrams',
  summary: 'Give every word a canonical key (its sorted letters) and bucket words that share a key.',
  intuition: 'Two words are anagrams exactly when they have the same multiset of letters. Sorting the letters (or counting them) produces one canonical form per group, so a map from key to list does all the grouping.',
  invariant: 'Every processed word sits in the bucket whose key equals its canonical form; words with equal keys are always in the same bucket.',
  traps: [
    'The key must be canonical: "eat" and "tea" must give the same string, so sort the characters first.',
    'Use a 26-count key (like "1#0#2...") instead of sorting to get O(n * L) rather than O(n * L log L); separate counts so 11 and 1,1 differ.',
    'Empty strings are anagrams of each other: key "" is valid.',
    'Output order is usually free, but keep first-appearance order here so results are deterministic.',
  ],
  variations: ['Find all anagrams in a string (sliding window).', 'Valid anagram (one count array).', 'Group shifted strings (key = normalised differences).'],
  problems: [{ n: 49, title: 'Group Anagrams' }, { n: 242, title: 'Valid Anagram' }, { n: 438, title: 'Find All Anagrams in a String' }, { n: 249, title: 'Group Shifted Strings' }],
  complexity: { time: 'O(n * L log L)', space: 'O(n * L)', why: 'n words of length L; sorting each key costs L log L (counting keys reduce this to O(L)). Every word is stored once.' },
  code: [
    { key: 'init', text: 'const groups = new Map(); // key -> words' },
    { key: 'loop', text: 'for (const w of words) {' },
    { key: 'key', text: '  const key = [...w].sort().join("");' },
    { key: 'add', text: '  (groups.get(key) ?? groups.set(key, []).get(key)).push(w);' },
    { key: 'end', text: '}' },
    { key: 'done', text: 'return [...groups.values()];' },
  ],
  presets: [
    { label: 'Classic', input: { words: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'] } },
    { label: 'What if there are empty words?', input: { words: ['', 'a', '', 'b'] } },
    { label: 'All one group', input: { words: ['abc', 'cab', 'bca'] } },
    { label: 'What if nothing matches?', input: { words: ['ab', 'cd', 'ef'] } },
  ],
  random: (rng) => ({ words: Array.from({ length: randInt(rng, 1, 8) }, () => Array.from({ length: randInt(rng, 0, 3) }, () => 'abc'[randInt(rng, 0, 2)]).join('')) }),
  format: (i) => i.words.map((w) => (w === '' ? '""' : w)).join(' '),
  parse: (t) => { const w = t.trim().split(/\s+/).map((x) => (x === '""' ? '' : x)); return w.length >= 1 && w.length <= 10 && w.every((x) => /^[a-z]{0,6}$/.test(x)) ? { words: w } : null; },
  run({ words }, rec) {
    const groups = new Map<string, string[]>();
    const view = (i: number) => [
      { kind: 'array' as const, title: 'Words, handled one at a time', items: words.map((w) => (w === '' ? '""' : w)), marks: Object.fromEntries(words.map((_, x) => [x, x < i ? 'done' : x === i ? 'active' : 'dim'])) as Record<number, 'done' | 'active' | 'dim'>, pointers: [{ name: 'this word', index: Math.min(i, words.length - 1) }] },
      { kind: 'items' as const, title: 'Groups: shared letter signature, then its words', variant: 'set' as const, items: [...groups.entries()].map(([k, v]) => `"${k}": ${v.map((w) => (w === '' ? '""' : w)).join(', ')}`) },
    ];
    rec.frame({ line: 'init', note: 'Words made of the same letters are anagrams. We will give each word a signature (its letters in alphabetical order) so anagrams get the identical signature and land in the same group.', panels: view(0), vars: {} });
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const key = [...w].sort().join('');
      rec.frame({ line: 'key', note: `Put the letters of "${w}" in alphabetical order to get the signature "${key}". Every anagram of it gives exactly this signature.`, panels: view(i), vars: { i, key } });
      rec.compare();
      const existed = groups.has(key);
      if (!existed) groups.set(key, []);
      groups.get(key)!.push(w); rec.write();
      rec.frame({ line: 'add', note: existed ? `We have seen signature "${key}" before, so "${w}" joins that group.` : `Nobody has this signature yet, so "${w}" starts a new group.`, panels: view(i + 1), vars: { i, key, groups: groups.size } });
    }
    rec.frame({ line: 'done', note: `${words.length} words fell into ${groups.size} group${groups.size === 1 ? '' : 's'}, with a single look at each word and no word-against-word comparing.`, panels: view(words.length), vars: { groups: groups.size } });
    return [...groups.values()];
  },
  reference({ words }) {
    const out: string[][] = []; const sigs: string[] = [];
    for (const w of words) {
      const cnt = new Array(26).fill(0); for (const ch of w) cnt[ch.charCodeAt(0) - 97]++;
      const sig = cnt.join(',');
      const at = sigs.indexOf(sig);
      if (at < 0) { sigs.push(sig); out.push([w]); } else out[at].push(w);
    }
    return out;
  },
};
