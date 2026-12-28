import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { servers: string[]; keys: string[]; added: string }
const R = 16;
const pos = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h += s.charCodeAt(i) * (i + 3); return h % R; };

export const hashConsistent: AlgoDef<In> = {
  id: 'hash-consistent',
  layout: 'columns',
  title: 'Consistent Hashing',
  summary: 'Place servers and keys on a ring; each key belongs to the first server clockwise. Adding a server moves only the keys it takes over.',
  intuition: 'With key mod N, changing N remaps almost every key. On a ring, a server only owns the arc just before it, so a new server steals keys only from its clockwise neighbour and everything else stays put: about 1/N of the keys move.',
  invariant: 'Every key is stored on the nearest server at or clockwise after its ring position; ownership of other arcs is unaffected by a join or leave.',
  traps: [
    'A single position per server gives uneven arcs; real systems use many virtual nodes per server for balance.',
    'Wrap around: a key past the last server belongs to the first server on the ring.',
    'Hash servers and keys with the same function and ring so their positions are comparable.',
    'On a removal, the leaving server\'s keys all go to its clockwise neighbour, which can overload it (virtual nodes spread this).',
  ],
  variations: ['Virtual nodes for even load.', 'Replication: store each key on the next R distinct servers.', 'Rendezvous (highest random weight) hashing as an alternative.'],
  problems: [{ n: 146, title: 'LRU Cache' }, { n: 705, title: 'Design HashSet' }],
  complexity: { time: 'O(log S) per lookup with a sorted ring (binary search)', space: 'O(S)', why: 'The ring is a sorted array of server positions; finding the first position at or after the key is a binary search.' },
  code: [
    { key: 'ring', text: `pos(name) = hash(name) mod ${R}; ring = servers sorted by pos` },
    { key: 'assign', text: 'owner(key) = first server with pos >= pos(key), else the first server' },
    { key: 'join', text: 'add a server to the ring' },
    { key: 'move', text: 'recompute owners; only keys in the new arc change' },
    { key: 'done', text: 'return moved keys' },
  ],
  presets: [
    { label: 'Add a fourth server to three', input: { servers: ['S1', 'S2', 'S3'], keys: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'], added: 'S4' } },
    { label: 'What if a server joins a tiny ring of two?', input: { servers: ['A', 'B'], keys: ['u1', 'u2', 'u3', 'u4', 'u5'], added: 'S9' } },
  ],
  random: (rng) => ({ servers: Array.from({ length: randInt(rng, 1, 4) }, (_, i) => `S${i + 1}`), keys: Array.from({ length: randInt(rng, 3, 8) }, (_, i) => `k${i + 1}`), added: `S${randInt(rng, 5, 9)}` }),
  format: (i) => `servers ${i.servers.join(' ')} | add ${i.added} | ${i.keys.length} keys`,
  run({ servers, keys, added }, rec) {
    const ownerOf = (key: string, ring: string[]) => {
      const kp = pos(key);
      return [...ring].sort((a, b) => pos(a) - pos(b) || a.localeCompare(b)).find((s) => pos(s) >= kp) ?? [...ring].sort((a, b) => pos(a) - pos(b) || a.localeCompare(b))[0];
    };
    const view = (ring: string[], assign: Record<string, string>, hl: Record<string, Mark> = {}) => {
      const slots: string[][] = Array.from({ length: R }, () => []);
      for (const s of ring) slots[pos(s)].push(s);
      for (const k of keys) slots[pos(k)].push(k);
      const marks: Record<number, Mark> = {};
      slots.forEach((c, i) => { if (c.length) marks[i] = c.some((x) => ring.includes(x)) ? 'compare' : 'visited'; });
      for (const [k, m] of Object.entries(hl)) marks[pos(k)] = m;
      return [
        { kind: 'array' as const, title: `The ring (positions 0 to ${R - 1}, read left to right and wrap around): servers and keys sit on it`, items: slots.map((c) => c.join('/') || null), marks },
        { kind: 'items' as const, title: 'Which server holds each key', variant: 'set' as const, items: Object.entries(assign).map(([k, s]) => `${k} -> ${s}`) },
      ];
    };
    rec.frame({ line: 'ring', note: `Servers and keys are both placed on a circle by their hash. A key belongs to the first server found going clockwise from it. Because only neighbours matter, adding a server should disturb very little.`, panels: view(servers, {}), vars: { servers: servers.length } });
    const before: Record<string, string> = {};
    for (const k of keys) {
      before[k] = ownerOf(k, servers); rec.compare();
      rec.frame({ line: 'assign', note: `Key ${k} sits at spot ${pos(k)}. Walk clockwise until a server appears: that is ${before[k]}, so ${before[k]} stores ${k}.`, panels: view(servers, { ...before }, { [k]: 'active', [before[k]]: 'found' }), vars: { key: k, owner: before[k] } });
    }
    const ring2 = [...servers, added];
    rec.frame({ line: 'join', note: `A new server ${added} joins the ring at spot ${pos(added)}. It can only take keys from the stretch just before it, so everything else should stay put.`, panels: view(ring2, { ...before }, { [added]: 'active' }), vars: { added } });
    const after: Record<string, string> = {}; const moved: string[] = [];
    for (const k of keys) {
      after[k] = ownerOf(k, ring2);
      if (after[k] !== before[k]) { moved.push(k); rec.write(); }
      rec.frame({ line: 'move', note: after[k] !== before[k] ? `${k} now reaches ${after[k]} first, so it moves from ${before[k]}.` : `${k} still belongs to ${after[k]}. No data has to move.`, panels: view(ring2, { ...after }, { [k]: after[k] !== before[k] ? 'swap' : 'dim' }), vars: { key: k, moved: after[k] !== before[k] } });
    }
    rec.frame({ line: 'done', note: `Only ${moved.length} of ${keys.length} keys moved${moved.length ? ` (${moved.join(', ')})` : ''}. With the simple "hash mod number of servers" rule, ${keys.filter((k) => pos(k) % servers.length !== pos(k) % (servers.length + 1)).length} of them would have moved.`, panels: view(ring2, { ...after }), vars: { moved: moved.length } });
    return { before, after, moved };
  },
  reference({ servers, keys, added }) {
    const own = (key: string, ring: string[]) => ring.reduce((best, s) => { const d = (pos(s) - pos(key) + R) % R; const bd = (pos(best) - pos(key) + R) % R; return d < bd || (d === bd && s < best) ? s : best; });
    const ring2 = [...servers, added];
    const before: Record<string, string> = {}; const after: Record<string, string> = {}; const moved: string[] = [];
    for (const k of keys) { before[k] = own(k, servers); after[k] = own(k, ring2); if (before[k] !== after[k]) moved.push(k); }
    return { before, after, moved };
  },
};
