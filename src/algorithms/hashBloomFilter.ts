import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { add: string[]; queries: string[] }
const M = 16;
const base = (w: string) => { let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 10007; return h; };
const positions = (w: string) => { const h = base(w); return [h % M, (h * 3 + 5) % M, (h * 7 + 11) % M]; };

export const hashBloomFilter: AlgoDef<In> = {
  id: 'hash-bloom-filter',
  title: 'Bloom Filter',
  summary: 'A bit array plus k hash functions: answers "definitely not present" or "possibly present" using very little memory.',
  intuition: 'Adding an item sets k bits. If any of an item\'s k bits is 0, it was certainly never added. If all are 1, it was probably added, but other items may have set those same bits, a false positive. You trade a small error rate for a huge memory saving.',
  invariant: 'A bit is 1 if and only if at least one added item hashes to it, so "any bit 0" proves absence; "all bits 1" proves nothing.',
  traps: [
    'No false negatives, but false positives are possible; the filter can never say "definitely present".',
    'You cannot delete an item (clearing a bit may break others). Use a counting Bloom filter if deletes are needed.',
    'The false positive rate rises as the array fills; size m and k from the expected number of items n (k about (m / n) ln 2).',
    'The hash functions must be independent and uniformly distributed; this demo uses three simple deterministic ones with m = 16 so collisions are easy to see.',
  ],
  variations: ['Counting Bloom filter for deletes.', 'Cuckoo filter (supports deletes, better space).', 'Use in front of a database or cache to skip lookups for keys that cannot exist.'],
  problems: [{ n: 705, title: 'Design HashSet' }, { n: 1396, title: 'Design Underground System' }],
  complexity: { time: 'O(k) per add and per query', space: 'O(m) bits', why: 'Each operation hashes the item k times and touches k bits, independent of how many items were added.' },
  code: [
    { key: 'init', text: `bits = new Array(${M}).fill(0); // k = 3 hash functions` },
    { key: 'add', text: 'add(x): for each h in hashes: bits[h(x)] = 1' },
    { key: 'query', text: 'query(x): return hashes.every(h => bits[h(x)] === 1)' },
    { key: 'done', text: '// "false" is certain, "true" is only probable' },
  ],
  presets: [
    { label: 'Mixed queries', input: { add: ['cat', 'dog', 'fish'], queries: ['cat', 'bird', 'dog', 'eel'] } },
    { label: 'Nearly full array', input: { add: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], queries: ['x', 'y', 'z', 'a'] } },
    { label: 'Empty filter', input: { add: [], queries: ['hello'] } },
  ],
  random: (rng) => {
    const w = () => Array.from({ length: randInt(rng, 1, 3) }, () => 'abcdef'[randInt(rng, 0, 5)]).join('');
    return { add: Array.from({ length: randInt(rng, 0, 5) }, w), queries: Array.from({ length: randInt(rng, 1, 4) }, w) };
  },
  format: (i) => `add ${i.add.join(' ') || '(none)'} | query ${i.queries.join(' ')}`,
  run({ add, queries }, rec) {
    const bits: number[] = Array(M).fill(0);
    const out: boolean[] = [];
    const view = (hl: number[] = [], m: Mark = 'active') => [
      { kind: 'array' as const, title: `Bit array (m = ${M})`, items: [...bits], marks: Object.fromEntries([...bits.map((b, k) => [k, b ? 'visited' : 'dim']), ...hl.map((k) => [k, m])]) as Record<number, Mark> },
      { kind: 'array' as const, title: 'Query answers (true = possibly present)', items: out.map(String) },
    ];
    rec.frame({ line: 'init', note: `All ${M} bits start at 0. Each item will use three hash functions to choose three bit positions.`, panels: view(), vars: { m: M, k: 3 } });
    for (const w of add) {
      const ps = positions(w); for (const p of ps) { bits[p] = 1; rec.write(); }
      rec.frame({ line: 'add', note: `add("${w}"): the hashes point to bits ${ps.join(', ')}. Set them all to 1.`, panels: view(ps, 'found'), vars: { item: w } });
    }
    for (const w of queries) {
      const ps = positions(w);
      rec.compare(ps.length);
      const zero = ps.find((p) => bits[p] === 0);
      const res = zero === undefined;
      out.push(res);
      rec.frame({ line: 'query', note: res ? `query("${w}"): bits ${ps.join(', ')} are all 1, so it is possibly present (it may be a false positive).` : `query("${w}"): bit ${zero} is 0. If "${w}" had been added that bit would be 1, so it is definitely absent.`, panels: view(ps, res ? 'compare' : 'swap'), vars: { item: w, result: res } });
    }
    rec.frame({ line: 'done', note: `${bits.filter(Boolean).length} of ${M} bits are set. The fuller the array, the more false positives.`, panels: view(), vars: { set: bits.filter(Boolean).length } });
    return out;
  },
  reference({ add, queries }) {
    const set = new Set<number>(add.flatMap((w) => positions(w)));
    return queries.map((q) => positions(q).every((p) => set.has(p)));
  },
};
