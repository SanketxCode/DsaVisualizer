import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { arrP, itemsP } from './viz';

type LOp = { t: 'put'; k: number; v: number } | { t: 'get'; k: number };
const opS = (o: LOp) => (o.t === 'put' ? `put(${o.k},${o.v})` : `get(${o.k})`);

export const lfu: AlgoDef<{ cap: number; ops: LOp[] }> = {
  id: 'design-lfu',
  title: 'LFU Cache',
  summary: 'Evict the least frequently used key, breaking ties by least recently used. O(1) operations come from a key table plus one ordered bucket of keys per use-count and a running minFreq.',
  intuition: 'Every key lives in exactly one frequency bucket, ordered by when it was last touched. Touching a key moves it from bucket f to the end of bucket f + 1. The key to evict is therefore the oldest entry of the lowest non-empty bucket, which minFreq points at directly, so nothing is ever searched.',
  invariant: 'Each cached key is in the bucket equal to its use count, buckets are ordered oldest-first, and minFreq is the smallest count that has a non-empty bucket.',
  traps: [
    'When the old bucket becomes empty and it was minFreq, minFreq must move up to f + 1.',
    'A put on an existing key updates the value AND counts as a use; a put of a new key resets minFreq to 1.',
    'Evict before inserting a new key when the cache is full, and handle capacity 0 (every put is ignored).',
    'Ties inside the lowest bucket go to the oldest key, so buckets need insertion order (a linked list or an ordered set), not a plain set.',
  ],
  variations: ['LRU cache is the single-bucket version.', 'Frequency decay for long-lived caches (TinyLFU).', 'Thread-safe version with striped locks.'],
  problems: [{ n: 460, title: 'LFU Cache' }, { n: 146, title: 'LRU Cache' }, { n: 432, title: 'All O`one Data Structure' }],
  complexity: { time: 'O(1) per operation', space: 'O(capacity)', why: 'Hash lookups for the key and its bucket, plus removing the oldest entry of an ordered bucket, are all constant time.' },
  code: [
    { key: 'get', text: 'get(k): if (!(k in vals)) return -1; touch(k); return vals[k];' },
    { key: 'touch', text: 'touch(k): move k from bucket f to the end of bucket f + 1; if bucket f was empty and f === minFreq, minFreq++' },
    { key: 'evict', text: 'if (size === cap) { evict the oldest key of buckets[minFreq] }' },
    { key: 'insert', text: 'vals[k] = v; freq[k] = 1; buckets[1].add(k); minFreq = 1;' },
    { key: 'done', text: 'return results;' },
  ],
  presets: [
    { label: 'Classic LeetCode trace', input: { cap: 2, ops: [{ t: 'put', k: 1, v: 1 }, { t: 'put', k: 2, v: 2 }, { t: 'get', k: 1 }, { t: 'put', k: 3, v: 3 }, { t: 'get', k: 2 }, { t: 'get', k: 3 }, { t: 'put', k: 4, v: 4 }, { t: 'get', k: 1 }, { t: 'get', k: 3 }, { t: 'get', k: 4 }] } },
    { label: 'Tie broken by recency', input: { cap: 2, ops: [{ t: 'put', k: 1, v: 1 }, { t: 'put', k: 2, v: 2 }, { t: 'put', k: 3, v: 3 }, { t: 'get', k: 1 }, { t: 'get', k: 2 }] } },
    { label: 'Capacity 1', input: { cap: 1, ops: [{ t: 'put', k: 1, v: 1 }, { t: 'put', k: 2, v: 2 }, { t: 'get', k: 1 }, { t: 'get', k: 2 }] } },
    { label: 'Capacity 0', input: { cap: 0, ops: [{ t: 'put', k: 1, v: 1 }, { t: 'get', k: 1 }] } },
  ],
  random: (rng) => ({ cap: randInt(rng, 0, 3), ops: Array.from({ length: randInt(rng, 3, 10) }, () => (rng() < 0.5 ? { t: 'put' as const, k: randInt(rng, 1, 4), v: randInt(rng, 1, 9) } : { t: 'get' as const, k: randInt(rng, 1, 4) })) }),
  format: (i) => `cap ${i.cap} | ${i.ops.map(opS).join(' ')}`,
  run({ cap, ops }, rec) {
    const vals = new Map<number, number>();
    const freq = new Map<number, number>();
    const buckets = new Map<number, Set<number>>();
    let minFreq = 0;
    const results: number[] = [];
    const view = (hi?: number) => [
      itemsP(`Cache (key:value:count), capacity ${cap}`, [...vals].map(([k, v]) => `${k}:${v}:x${freq.get(k)}`)),
      ...[...buckets].filter(([, s]) => s.size).sort((a, b) => a[0] - b[0]).map(([f, s]) => itemsP(`Bucket use-count ${f}${f === minFreq ? ' (minFreq: eviction candidates)' : ''}, oldest first`, [...s], 'queue')),
      arrP(results, {}, [], `get results so far (highlighted key: ${hi ?? 'none'})`),
    ];
    const touch = (k: number) => {
      const f = freq.get(k)!;
      buckets.get(f)!.delete(k);
      if (!buckets.get(f)!.size && minFreq === f) minFreq = f + 1;
      freq.set(k, f + 1);
      if (!buckets.has(f + 1)) buckets.set(f + 1, new Set());
      buckets.get(f + 1)!.add(k);
      rec.write();
    };
    rec.frame({ line: 'get', note: `Empty cache with capacity ${cap}. Keys will live in use-count buckets; minFreq names the bucket to evict from.`, panels: view(), vars: { cap, minFreq } });
    for (const op of ops) {
      if (op.t === 'get') {
        rec.compare();
        if (!vals.has(op.k)) { results.push(-1); rec.frame({ line: 'get', note: `get(${op.k}) misses: return -1. A miss does not count as a use.`, panels: view(op.k), vars: { minFreq } }); continue; }
        touch(op.k);
        results.push(vals.get(op.k)!);
        rec.frame({ line: 'touch', note: `get(${op.k}) hits: return ${vals.get(op.k)}. The key moves to the end of bucket ${freq.get(op.k)} (one more use, and newest in that bucket). minFreq = ${minFreq}.`, panels: view(op.k), vars: { minFreq } });
      } else if (cap === 0) {
        rec.frame({ line: 'get', note: `put(${op.k}, ${op.v}) with capacity 0: nothing can be stored, so it is ignored.`, panels: view(), vars: { minFreq } });
      } else if (vals.has(op.k)) {
        vals.set(op.k, op.v);
        touch(op.k);
        rec.frame({ line: 'touch', note: `put(${op.k}, ${op.v}) on an existing key updates the value and counts as a use: it moves up to bucket ${freq.get(op.k)}.`, panels: view(op.k), vars: { minFreq } });
      } else {
        if (vals.size === cap) {
          const victim = buckets.get(minFreq)!.values().next().value as number;
          buckets.get(minFreq)!.delete(victim); vals.delete(victim); freq.delete(victim);
          rec.write();
          rec.frame({ line: 'evict', note: `Cache is full. The lowest use-count is ${minFreq}; within that bucket the oldest key is ${victim}, so evict it (least frequently used, ties broken by least recently used).`, panels: view(victim), vars: { minFreq, evicted: victim } });
        }
        vals.set(op.k, op.v); freq.set(op.k, 1);
        if (!buckets.has(1)) buckets.set(1, new Set());
        buckets.get(1)!.add(op.k);
        minFreq = 1;
        rec.write();
        rec.frame({ line: 'insert', note: `Insert ${op.k}:${op.v} with use-count 1, newest in bucket 1. A brand-new key always resets minFreq to 1.`, panels: view(op.k), vars: { minFreq } });
      }
    }
    rec.frame({ line: 'done', note: `Done. get results: [${results.join(', ')}].`, panels: view(), vars: { minFreq } });
    return results;
  },
  reference({ cap, ops }) {
    // brute force: scan for the minimum (count, lastUse)
    const m = new Map<number, { v: number; f: number; t: number }>();
    const out: number[] = [];
    let clock = 0;
    for (const op of ops) {
      clock++;
      if (op.t === 'get') { const e = m.get(op.k); if (!e) out.push(-1); else { e.f++; e.t = clock; out.push(e.v); } continue; }
      if (cap === 0) continue;
      const e = m.get(op.k);
      if (e) { e.v = op.v; e.f++; e.t = clock; continue; }
      if (m.size === cap) { let bk = -1; let bf = Infinity, bt = Infinity; for (const [k, x] of m) if (x.f < bf || (x.f === bf && x.t < bt)) { bk = k; bf = x.f; bt = x.t; } m.delete(bk); }
      m.set(op.k, { v: op.v, f: 1, t: clock });
    }
    return out;
  },
};
