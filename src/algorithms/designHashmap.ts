import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

type Op = ['put', number, number] | ['get', number] | ['remove', number];
interface In { ops: Op[] }

export const designHashmap: AlgoDef<In> = {
  id: 'design-hashmap',
  title: 'Hash Map Internals (resizing)',
  summary: 'A chained hash map that doubles its bucket array and rehashes every entry when the load factor passes 0.75.',
  intuition: 'Chains stay short only while entries per bucket stay small. So the map tracks size / capacity (the load factor), and when it exceeds a threshold it allocates twice as many buckets and re-inserts every entry, since each key\'s bucket depends on the capacity.',
  invariant: 'Every entry lives in the chain of bucket (key mod capacity), and size / capacity <= 0.75 after each put.',
  traps: [
    'A key\'s bucket changes when capacity changes, so a resize must rehash every entry, not copy the chains over.',
    'put on an existing key must overwrite the value, not add a second node (and not bump the size).',
    'remove must unlink the node from the chain; get on a missing key returns a sentinel (-1 here).',
    'Resizing makes a single put O(n), but doubling keeps the amortised cost O(1).',
  ],
  variations: ['Open addressing with tombstones.', 'Java HashMap turns long chains into balanced trees (treeify).', 'Concurrent maps shard locks per bucket range.'],
  problems: [{ n: 706, title: 'Design HashMap' }, { n: 705, title: 'Design HashSet' }, { n: 460, title: 'LFU Cache' }],
  complexity: { time: 'O(1) amortised average per operation; O(n) worst case', space: 'O(n)', why: 'Resizes double capacity so their total cost is bounded by 2n; with a bounded load factor each chain has O(1) expected length.' },
  code: [
    { key: 'init', text: 'cap = 4; buckets = cap empty lists; size = 0;' },
    { key: 'put', text: 'put(k, v): find k in bucket k % cap; update, else append; size++' },
    { key: 'resize', text: 'if (size / cap > 0.75) { cap *= 2; rehash every entry }' },
    { key: 'get', text: 'get(k): scan bucket k % cap, return value or -1' },
    { key: 'remove', text: 'remove(k): unlink k from bucket k % cap; size--' },
    { key: 'done', text: '// all operations done' },
  ],
  presets: [
    { label: 'Triggers a resize', input: { ops: [['put', 1, 10], ['put', 5, 50], ['put', 9, 90], ['put', 2, 20], ['get', 5], ['get', 7]] } },
    { label: 'Update and remove', input: { ops: [['put', 3, 1], ['put', 3, 2], ['get', 3], ['remove', 3], ['get', 3]] } },
    { label: 'All collide', input: { ops: [['put', 4, 1], ['put', 8, 2], ['put', 12, 3], ['get', 8], ['remove', 4], ['get', 12]] } },
  ],
  random: (rng) => ({ ops: Array.from({ length: randInt(rng, 3, 10) }, (): Op => { const r = rng(); const k = randInt(rng, 0, 12); return r < 0.55 ? ['put', k, randInt(rng, 1, 99)] : r < 0.85 ? ['get', k] : ['remove', k]; }) }),
  format: (i) => i.ops.map((o) => `${o[0]}(${o.slice(1).join(',')})`).join(' '),
  run({ ops }, rec) {
    let cap = 4; let size = 0;
    let buckets: [number, number][][] = Array.from({ length: cap }, () => []);
    const gets: number[] = [];
    const view = (marks: Record<string, Mark> = {}) => {
      const cols = Math.max(1, ...buckets.map((b) => b.length));
      return [
        { kind: 'table' as const, title: `Buckets (capacity ${cap}, size ${size}, load ${(size / cap).toFixed(2)}); cells show key:value`, rowLabels: Array.from({ length: cap }, (_, r) => r), colLabels: Array.from({ length: cols }, (_, c) => c), cells: buckets.map((b) => Array.from({ length: cols }, (_, c) => (c < b.length ? `${b[c][0]}:${b[c][1]}` : null))), marks },
        { kind: 'array' as const, title: 'get results', items: [...gets] },
      ];
    };
    rec.frame({ line: 'init', note: 'Start with 4 empty buckets. The map will grow itself when it gets crowded.', panels: view(), vars: { cap } });
    for (const op of ops) {
      const k = op[1]; const b = k % cap; const chain = buckets[b];
      const at = chain.findIndex((e) => e[0] === k); rec.compare(Math.max(1, chain.length));
      if (op[0] === 'put') {
        if (at >= 0) { chain[at][1] = op[2]; rec.write(); rec.frame({ line: 'put', note: `put(${k}, ${op[2]}): bucket ${b} already has key ${k}, so overwrite its value. Size is unchanged.`, panels: view({ [`${b},${at}`]: 'found' }), vars: { k, bucket: b } }); }
        else {
          chain.push([k, op[2]]); size++; rec.write();
          rec.frame({ line: 'put', note: `put(${k}, ${op[2]}): ${k} mod ${cap} = ${b}. ${chain.length > 1 ? 'The bucket already had entries, so append to the chain (a collision).' : 'The bucket was empty.'} Load is now ${(size / cap).toFixed(2)}.`, panels: view({ [`${b},${chain.length - 1}`]: chain.length > 1 ? 'swap' : 'found' }), vars: { k, bucket: b, size } });
          if (size / cap > 0.75) {
            const old = cap; cap *= 2;
            const nb: [number, number][][] = Array.from({ length: cap }, () => []);
            for (const bk of buckets) for (const e of bk) { nb[e[0] % cap].push(e); rec.write(); }
            buckets = nb;
            rec.frame({ line: 'resize', note: `Load ${(size / old).toFixed(2)} is over 0.75. Double the capacity to ${cap} and re-insert every entry: k mod ${cap} differs from k mod ${old}, so entries move buckets and chains shrink.`, panels: view(), vars: { cap, size } });
          }
        }
      } else if (op[0] === 'get') {
        const v = at >= 0 ? chain[at][1] : -1; gets.push(v);
        rec.frame({ line: 'get', note: at >= 0 ? `get(${k}): bucket ${b}, found value ${v} after scanning the chain.` : `get(${k}): bucket ${b} has no key ${k}. Return -1.`, panels: view(at >= 0 ? { [`${b},${at}`]: 'found' } : {}), vars: { k, bucket: b, value: v } });
      } else {
        if (at >= 0) { chain.splice(at, 1); size--; rec.write(); }
        rec.frame({ line: 'remove', note: at >= 0 ? `remove(${k}): unlink it from bucket ${b}. Size is ${size}.` : `remove(${k}): bucket ${b} does not contain it. Nothing to do.`, panels: view(), vars: { k, bucket: b, size } });
      }
    }
    rec.frame({ line: 'done', note: `Final: ${size} entr${size === 1 ? 'y' : 'ies'} in ${cap} buckets.`, panels: view(), vars: { cap, size } });
    return { gets, size };
  },
  reference({ ops }) {
    const m = new Map<number, number>(); const gets: number[] = [];
    for (const o of ops) { if (o[0] === 'put') m.set(o[1], o[2]); else if (o[0] === 'get') gets.push(m.get(o[1]) ?? -1); else m.delete(o[1]); }
    return { gets, size: m.size };
  },
};
