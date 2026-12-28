import type { AlgoDef, Mark } from '../engine/types';
import { ALL_NODES, graphPanel, rint } from './gutil';

interface In { begin: string; end: string; words: string[] }
const diff1 = (a: string, b: string) => { let c = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) c++; return c === 1; };
const ALPHA = 'abc';
const allWords = (() => { const o: string[] = []; for (const x of ALPHA) for (const y of ALPHA) for (const z of ALPHA) o.push(x + y + z); return o; })();

export const wordLadder: AlgoDef<In> = {
  id: 'graph-word-ladder',
  layout: 'columns',
  title: 'Word Ladder (BFS on an implicit graph)',
  summary: 'Words are nodes; two words are joined when they differ in one letter. BFS finds the shortest transformation sequence.',
  intuition: 'You never build the graph. From a word, change each letter position to a wildcard and look up all words matching that pattern: they are exactly its neighbours. BFS then gives the minimum number of words in the sequence.',
  invariant: 'All words at ladder length L are processed before any word at length L + 1, so the first time end is reached is the shortest.',
  traps: [
    'Return the number of WORDS in the sequence (edges + 1), and 0 if end is not in the word list.',
    'Comparing every pair of words is O(N^2 * L); the wildcard buckets make neighbour lookup O(L) per word.',
    'Mark words visited when queued, otherwise the queue explodes.',
    'Begin word does not need to be in the list, but end must be.',
  ],
  variations: ['Bidirectional BFS from both ends halves the search depth.', 'Word Ladder II: return all shortest paths (BFS for distances then DFS back).', 'Minimum Genetic Mutation uses the same idea.'],
  problems: [{ n: 127, title: 'Word Ladder' }, { n: 126, title: 'Word Ladder II' }, { n: 433, title: 'Minimum Genetic Mutation' }],
  complexity: { time: 'O(N * L^2)', space: 'O(N * L)', why: 'N words, each makes L wildcard patterns, and building a pattern string costs O(L).' },
  code: [
    { key: 'init', text: 'queue = [[begin, 1]]; seen = {begin};' },
    { key: 'pop', text: 'while (queue.length) { const [w, len] = queue.shift();' },
    { key: 'pat', text: '  for (let i = 0; i < L; i++) { const p = w.slice(0, i) + "*" + w.slice(i + 1);' },
    { key: 'goal', text: '    for (const x of buckets[p]) { if (x === end) return len + 1;' },
    { key: 'visit', text: '      if (!seen.has(x)) { seen.add(x); queue.push([x, len + 1]); } } }' },
    { key: 'none', text: '} return 0;' },
  ],
  presets: [
    { label: 'What if there are several ways to change cab into bba?', input: { begin: 'cab', end: 'bba', words: ['cbb', 'bab', 'bbb', 'bba', 'cba'] } },
    { label: 'What if the target word is not allowed?', input: { begin: 'aaa', end: 'ccc', words: ['aab', 'abb', 'bbb'] } },
    { label: 'What if the target is allowed but unreachable?', input: { begin: 'aaa', end: 'ccc', words: ['aab', 'ccc', 'cca'] } },
  ],
  random: (rng) => {
    const pool = [...allWords]; for (let i = pool.length - 1; i > 0; i--) { const j = rint(rng, 0, i); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const begin = pool[0]; const words = pool.slice(1, 1 + rint(rng, 3, 6));
    const end = rng() < 0.85 ? words[rint(rng, 0, words.length - 1)] : pool[8];
    return { begin, end, words };
  },
  format: (i) => `${i.begin} to ${i.end}; list: ${i.words.join(' ')}`,
  run(input, rec) {
    const list = [input.begin, ...input.words];
    const ids = list.filter((w, i) => list.indexOf(w) === i);
    const nodes = ids.map((w, i) => ({ id: w, x: ALL_NODES[i].x, y: ALL_NODES[i].y }));
    const edges: { from: string; to: string }[] = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (diff1(ids[i], ids[j])) edges.push({ from: ids[i], to: ids[j] });
    const L = input.begin.length; const buckets: Record<string, string[]> = {};
    for (const w of ids) for (let i = 0; i < L; i++) (buckets[w.slice(0, i) + '*' + w.slice(i + 1)] ??= []).push(w);
    const len: Record<string, number> = { [input.begin]: 1 }; const queue = [input.begin];
    const view = (cur: string | null, em: Record<string, Mark> = {}) => {
      const nm: Record<string, Mark> = {}; for (const k of Object.keys(len)) nm[k] = 'visited'; for (const q of queue) nm[q] = 'compare'; if (cur) nm[cur] = 'active';
      nm[input.end] = nm[input.end] ?? 'found';
      const labels: Record<string, string> = {}; for (const [k, v] of Object.entries(len)) labels[k] = String(v);
      return [graphPanel(nodes, edges, nm, em, labels), { kind: 'items' as const, title: 'Words waiting to be tried (front is next)', variant: 'queue' as const, items: [...queue] }];
    };
    if (!input.words.includes(input.end)) {
      rec.frame({ line: 'init', note: `The target ${input.end} is not an allowed word, so no ladder can ever end on it. Checking this first saves all the searching.`, panels: view(null), vars: {} });
      rec.frame({ line: 'none', note: 'Takeaway: answer 0. A target that is not on the allowed list can never be reached, however many steps you try.', panels: view(null), vars: {} });
      return 0;
    }
    rec.frame({ line: 'init', note: `Start at ${input.begin}, a ladder of 1 word. Lines join words that differ by exactly one letter. The target is ${input.end}.`, panels: view(null), vars: { begin: input.begin } });
    while (queue.length) {
      const w = queue.shift()!;
      rec.frame({ line: 'pop', note: `Next word in line: ${w}, reached with a ladder of ${len[w]} word${len[w] === 1 ? '' : 's'}. Try changing each of its letters.`, panels: view(w), vars: { w, len: len[w] } });
      for (let i = 0; i < L; i++) {
        const p = w.slice(0, i) + '*' + w.slice(i + 1);
        for (const x of buckets[p]) {
          if (x === w) continue; rec.compare();
          const em: Record<string, Mark> = { [`${w}-${x}`]: 'active' };
          if (x === input.end) { len[x] = len[w] + 1; rec.frame({ line: 'goal', note: `Takeaway: changing one letter of ${w} (${p}, any letter in the star) gives ${x}, the target. The shortest ladder is ${len[x]} words long, because shorter ladders are always tried before longer ones.`, panels: view(w, em), vars: { w, x, len: len[x] } }); return len[x]; }
          if (x in len) continue;
          len[x] = len[w] + 1; queue.push(x); rec.write();
          rec.frame({ line: 'visit', note: `Swapping the starred letter in ${p} gives ${x}, a word we have not seen. It is ${len[x]} words into a ladder, so it joins the back of the line.`, panels: view(w, em), vars: { w, x, len: len[x] } });
        }
      }
    }
    rec.frame({ line: 'none', note: `Takeaway: answer 0. Every reachable word (${Object.keys(len).length}) was tried and none leads to ${input.end}.`, panels: view(null), vars: {} });
    return 0;
  },
  reference(input) {
    if (!input.words.includes(input.end)) return 0;
    const ids = [input.begin, ...input.words]; const d: Record<string, number> = { [input.begin]: 1 };
    for (let r = 0; r < ids.length; r++) for (const a of ids) for (const b of ids) if (a in d && diff1(a, b) && (!(b in d) || d[a] + 1 < d[b])) d[b] = d[a] + 1;
    return d[input.end] ?? 0;
  },
};
