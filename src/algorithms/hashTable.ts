import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

type Mode = 'chaining' | 'probing';
interface In { mode: Mode; keys: number[]; query: number }
const SIZE = 7;
const hash = (k: number) => ((k % SIZE) + SIZE) % SIZE;

export const hashTable: AlgoDef<In> = {
  id: 'hash-table',
  title: 'Hash Table: Chaining and Probing',
  summary: 'A formula turns any key into a bucket number, so you can jump straight to where it lives. When two keys want the same bucket, they share it or take the next free one.',
  intuition: 'Instead of searching, you compute where a key must be: its bucket number. Two different keys can get the same bucket (a collision), so you need a plan: either every bucket holds a small list (chaining), or a key moves on to the next empty slot (probing). Lookups stay fast as long as the table is not too full.',
  invariant: 'With chaining a key is always in its home bucket\'s list. With probing a key is in its home slot or the next free one, never past an empty slot.',
  traps: [
    'Load factor matters: as n/m grows, chains lengthen and probe runs explode. Real tables resize (double) at around 0.7 to 0.75.',
    'Probing needs tombstones for deletes; emptying a slot would cut a probe run and make later keys unreachable.',
    'Linear probing creates clusters (primary clustering): collisions beget collisions.',
    'Use hash modulo with a non-negative result (negative keys in some languages give negative remainders). Prefer a prime or well-mixed size.',
  ],
  variations: ['Quadratic probing or double hashing to reduce clustering.', 'Robin Hood hashing and cuckoo hashing.', 'Resize and rehash when the load factor passes a threshold.'],
  problems: [{ n: 705, title: 'Design HashSet' }, { n: 706, title: 'Design HashMap' }, { n: 1, title: 'Two Sum' }],
  complexity: { time: 'O(1) average, O(n) worst case', space: 'O(n + m)', why: 'With a good hash and bounded load factor each bucket or probe run has O(1) expected length; if everything collides it degenerates to a list or a linear scan.' },
  code: [
    { key: 'init', text: `table = new Array(${SIZE}); // m = ${SIZE}, hash(k) = k % m` },
    { key: 'hash', text: 'let i = hash(key);' },
    { key: 'chain', text: 'chaining: if (!table[i].includes(key)) table[i].push(key);' },
    { key: 'probe', text: 'probing: while (table[i] !== null && table[i] !== key) i = (i + 1) % m;' },
    { key: 'place', text: 'probing: table[i] = key;' },
    { key: 'search', text: 'search(q): start at hash(q), scan the chain / probe run until found or empty' },
    { key: 'done', text: 'return found;' },
  ],
  presets: [
    { label: 'Chaining with collisions', input: { mode: 'chaining', keys: [15, 22, 8, 29, 3, 10], query: 29 } },
    { label: 'Linear probing with a cluster', input: { mode: 'probing', keys: [15, 22, 8, 1, 3], query: 1 } },
    { label: 'Everything collides (worst case)', input: { mode: 'chaining', keys: [7, 14, 21, 28, 35], query: 35 } },
    { label: 'Probing wraps around', input: { mode: 'probing', keys: [6, 13, 20, 1], query: 5 } },
    { label: 'Duplicate key and missing query', input: { mode: 'chaining', keys: [4, 11, 4], query: 18 } },
  ],
  random(rng) {
    const mode: Mode = rng() < 0.5 ? 'chaining' : 'probing';
    const distinct = new Set<number>();
    const n = randInt(rng, 2, mode === 'probing' ? SIZE : 10);
    const keys: number[] = [];
    while (keys.length < n) {
      const k = randInt(rng, 0, 40);
      if (mode === 'probing' && !distinct.has(k) && distinct.size >= SIZE) continue;
      distinct.add(k); keys.push(k);
    }
    return { mode, keys, query: rng() < 0.6 ? keys[randInt(rng, 0, keys.length - 1)] : randInt(rng, 0, 40) };
  },
  format: (i) => `${i.mode} | ${i.keys.join(', ')} | query ${i.query}`,
  run({ mode, keys, query }, rec) {
    const chains: number[][] = Array.from({ length: SIZE }, () => []);
    const slots: (number | null)[] = Array(SIZE).fill(null);
    const view = (marks: Record<string, Mark> = {}, amarks: Record<number, Mark> = {}, ptr?: number) => {
      if (mode === 'chaining') {
        const cols = Math.max(1, ...chains.map((c) => c.length));
        return [{ kind: 'table' as const, title: `Buckets (hash = key mod ${SIZE}); columns are chain positions`, rowLabels: Array.from({ length: SIZE }, (_, r) => r), colLabels: Array.from({ length: cols }, (_, c) => c), cells: chains.map((c) => Array.from({ length: cols }, (_, x) => (x < c.length ? c[x] : null))), marks }];
      }
      return [{ kind: 'array' as const, title: `Slots 0..${SIZE - 1} (empty = blank)`, items: [...slots], marks: amarks, pointers: ptr === undefined ? [] : [{ name: 'i', index: ptr }] }];
    };
    rec.frame({ line: 'init', note: `An empty table with ${SIZE} buckets. The bucket for a key is its remainder after dividing by ${SIZE}. Collisions are handled by ${mode === 'chaining' ? 'chaining: a bucket can hold a short list' : 'probing: a key takes the next free slot'}.`, panels: view(), vars: { m: SIZE } });
    for (const key of keys) {
      let i = hash(key);
      rec.frame({ line: 'hash', note: `Store ${key}. Its remainder after dividing by ${SIZE} is ${i}, so bucket ${i} is its home. No searching needed to find where to go.`, panels: view({ [`${i},0`]: 'active' }, { [i]: 'active' }, i), vars: { key, home: i } });
      if (mode === 'chaining') {
        rec.compare(chains[i].length);
        if (chains[i].includes(key)) {
          rec.frame({ line: 'chain', note: `${key} is already in this bucket, so nothing changes.`, panels: view({ [`${i},${chains[i].indexOf(key)}`]: 'found' }), vars: { key } });
        } else {
          chains[i].push(key); rec.write();
          const note = chains[i].length > 1 ? `Collision: bucket ${i} already holds ${chains[i].slice(0, -1).join(', ')}. ${key} simply joins the list in that bucket.` : `Bucket ${i} was empty, so ${key} sits here alone.`;
          rec.frame({ line: 'chain', note, panels: view({ [`${i},${chains[i].length - 1}`]: chains[i].length > 1 ? 'swap' : 'found' }), vars: { key, chainLen: chains[i].length } });
        }
      } else {
        let steps = 0;
        while (slots[i] !== null && slots[i] !== key) {
          rec.compare();
          rec.frame({ line: 'probe', note: `Collision: slot ${i} is taken by ${slots[i]}. Walk on to the next slot (${(i + 1) % SIZE}).`, panels: view({}, { [i]: 'swap' }, i), vars: { key, i } });
          i = (i + 1) % SIZE; steps++;
          if (steps > SIZE) throw new Error('table full');
        }
        if (slots[i] === key) {
          rec.frame({ line: 'probe', note: `${key} is already stored here, so nothing changes.`, panels: view({}, { [i]: 'found' }, i), vars: { key, i } });
        } else {
          slots[i] = key; rec.write();
          rec.frame({ line: 'place', note: `Slot ${i} is free${steps ? ` after ${steps} step${steps === 1 ? '' : 's'} past taken slots` : ''}. ${key} goes here.`, panels: view({}, { [i]: 'found' }, i), vars: { key, slot: i, probes: steps } });
        }
      }
    }
    let found = false;
    let i = hash(query);
    if (mode === 'chaining') {
      found = chains[i].includes(query); rec.compare(chains[i].length);
      rec.frame({ line: 'search', note: `Look up ${query}: jump straight to bucket ${i} and scan only its ${chains[i].length} item${chains[i].length === 1 ? '' : 's'}. ${found ? 'Found it.' : 'Not there.'} The other buckets never needed a look.`, panels: view(found ? { [`${i},${chains[i].indexOf(query)}`]: 'found' } : {}), vars: { query, found } });
    } else {
      for (let s = 0; s < SIZE && slots[i] !== null; s++) {
        rec.compare();
        if (slots[i] === query) { found = true; break; }
        rec.frame({ line: 'search', note: `Look up ${query}: slot ${i} holds ${slots[i]}, not ${query}. Keys that collided sit further along, so keep walking.`, panels: view({}, { [i]: 'compare' }, i), vars: { query, i } });
        i = (i + 1) % SIZE;
      }
      rec.frame({ line: 'search', note: found ? `Slot ${i} holds ${query}. Found it.` : `An empty slot means ${query} would have been placed here if it existed. It is not stored.`, panels: view({}, found ? { [i]: 'found' } : {}, i), vars: { query, found } });
    }
    rec.frame({ line: 'done', note: `${found ? 'Found' : 'Not found'}: ${query}. We only touched one bucket, not all ${keys.length} keys. When many keys crowd into few buckets this slows down, which is why real tables grow as they fill.`, panels: view(), vars: { found } });
    return { table: mode === 'chaining' ? chains : slots, found };
  },
  reference({ mode, keys, query }) {
    if (mode === 'chaining') {
      const table = Array.from({ length: SIZE }, (_, b) => keys.filter((k, idx) => hash(k) === b && keys.indexOf(k) === idx));
      return { table, found: keys.includes(query) };
    }
    const slots: (number | null)[] = Array(SIZE).fill(null);
    for (const k of new Set(keys)) { let p = hash(k); while (slots[p] !== null) p = (p + 1) % SIZE; slots[p] = k; }
    return { table: slots, found: keys.includes(query) };
  },
};
