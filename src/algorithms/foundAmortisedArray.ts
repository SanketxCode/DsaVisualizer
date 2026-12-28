import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { pushes: number }

export const foundAmortisedArray: AlgoDef<In> = {
  id: 'found-amortised-array',
  title: 'Amortised Dynamic Array',
  summary: 'Push onto an array that doubles when full: most pushes cost 1, a few cost n, yet the average per push stays constant.',
  intuition: 'A resize copies every element, which is expensive, but it makes room for as many more pushes as there are elements now. The copy costs are 1 + 2 + 4 + ... which sum to less than 2n, so spreading them across n pushes gives under 3 operations per push.',
  invariant: 'Total cost after n pushes = n writes + (sum of the sizes copied at resizes), and that sum is always less than 2n.',
  traps: [
    'Amortised is not average-case over random inputs: it is a guaranteed bound on the total cost of any sequence of operations.',
    'Growing by a constant (+10) instead of a factor makes the total O(n^2) over n pushes.',
    'A single push can still take O(n); amortised O(1) does not help a hard real-time deadline.',
    'Shrinking at exactly half full can thrash (push/pop at the boundary); shrink at quarter full.',
  ],
  variations: ['Growth factor 1.5 versus 2 (memory reuse versus fewer copies).', 'Amortised analysis by the aggregate, accounting (credits) or potential method.', 'Hash table resizing follows the same argument.'],
  problems: [{ n: 1472, title: 'Design Browser History' }, { n: 622, title: 'Design Circular Queue' }, { n: 641, title: 'Design Circular Deque' }],
  complexity: { time: 'O(1) amortised per push', space: 'O(n)', why: 'Resizes happen at sizes 1, 2, 4, 8, ...; their copy costs form a geometric series bounded by 2n, so n pushes cost under 3n in total.' },
  code: [
    { key: 'init', text: 'cap = 1; size = 0; cost = 0;' },
    { key: 'grow', text: 'if (size === cap) { copy size items into a new array of cap * 2; cost += size; }' },
    { key: 'write', text: 'data[size++] = x; cost += 1;' },
    { key: 'done', text: 'amortised = cost / pushes' },
  ],
  presets: [{ label: '9 pushes', input: { pushes: 9 } }, { label: '16 pushes', input: { pushes: 16 } }, { label: '1 push', input: { pushes: 1 } }],
  random: (rng) => ({ pushes: randInt(rng, 1, 20) }),
  format: (i) => `${i.pushes} pushes`,
  parse: (t) => { const x = Number(t.replace(/\D/g, '')); return Number.isInteger(x) && x >= 1 && x <= 32 ? { pushes: x } : null; },
  run({ pushes }, rec) {
    let cap = 1; let size = 0; let cost = 0;
    const slots = (): (number | null)[] => Array.from({ length: cap }, (_, i) => (i < size ? i + 1 : null));
    const view = (marks: Record<number, Mark> = {}, last = 0) => [
      { kind: 'array' as const, title: `Backing array (capacity ${cap})`, items: slots(), marks },
      { kind: 'items' as const, title: 'Cost so far', variant: 'set' as const, items: [`total cost ${cost}`, `pushes ${size}`, `average ${size ? (cost / size).toFixed(2) : '0'} per push`, `last push cost ${last}`] },
    ];
    rec.frame({ line: 'init', note: 'Start with capacity 1 and no elements. Every write costs 1; a resize also costs one per element copied.', panels: view(), vars: { cap, size, cost } });
    for (let p = 1; p <= pushes; p++) {
      let this_ = 0;
      if (size === cap) {
        const old = cap; cost += size; this_ += size; cap *= 2; rec.write(size);
        rec.frame({ line: 'grow', note: `Full (${old} of ${old}). Allocate capacity ${cap} and copy ${old} element(s): this push pays ${old} extra.`, panels: view(Object.fromEntries(Array.from({ length: size }, (_, i) => [i, 'swap'])) as Record<number, Mark>, this_), vars: { cap, size, cost } });
      }
      size++; cost++; this_++; rec.write();
      rec.frame({ line: 'write', note: `Write element ${size}. Total cost ${cost} over ${size} pushes: ${(cost / size).toFixed(2)} per push, always under 3.`, panels: view({ [size - 1]: 'found' }, this_), vars: { cap, size, cost } });
    }
    rec.frame({ line: 'done', note: `${pushes} pushes cost ${cost} operations, about ${(cost / pushes).toFixed(2)} each. Constant on average even though single pushes sometimes cost n.`, panels: view(), vars: { cap, size, cost } });
    return { capacity: cap, cost };
  },
  reference({ pushes }) {
    let copies = 0; let c = 1;
    while (c < pushes) { copies += c; c *= 2; }
    return { capacity: c, cost: pushes + copies };
  },
};
