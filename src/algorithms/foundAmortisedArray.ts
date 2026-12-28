import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { pushes: number }

export const foundAmortisedArray: AlgoDef<In> = {
  id: 'found-amortised-array',
  title: 'Amortised Dynamic Array',
  layout: 'columns',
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
  presets: [{ label: 'Nine pushes: see the spikes at 2, 3, 5 and 9', input: { pushes: 9 } }, { label: 'What if we push 32 times? The average still stays flat', input: { pushes: 32 } }],
  random: (rng) => ({ pushes: randInt(rng, 1, 20) }),
  format: (i) => `${i.pushes} pushes`,
  parse: (t) => { const x = Number(t.replace(/\D/g, '')); return Number.isInteger(x) && x >= 1 && x <= 32 ? { pushes: x } : null; },
  run({ pushes }, rec) {
    let cap = 1; let size = 0; let cost = 0;
    const hist: number[] = [];
    const slots = (): (number | null)[] => Array.from({ length: cap }, (_, i) => (i < size ? i + 1 : null));
    const view = (marks: Record<number, Mark> = {}, last = 0) => [
      { kind: 'array' as const, title: `The array's room (${cap} slots). Red slots are being copied`, items: slots(), marks },
      { kind: 'bars' as const, title: 'What each push cost: mostly 1, with rare tall spikes', items: hist.length ? [...hist] : [0], marks: Object.fromEntries(hist.map((h, i) => [i, h > 1 ? 'swap' : 'done'])) as Record<number, Mark> },
      { kind: 'items' as const, title: 'Cost so far', variant: 'set' as const, items: [`total cost ${cost}`, `pushes ${size}`, `average ${size ? (cost / size).toFixed(2) : '0'} per push`, `last push cost ${last}`] },
    ];
    rec.frame({ line: 'init', note: 'The array starts with room for 1 item. Adding an item costs 1 step. When it is full we must move everything into a bigger array, which costs extra. Watch how rarely that happens.', panels: view(), vars: { cap, size, cost } });
    for (let p = 1; p <= pushes; p++) {
      let this_ = 0;
      if (size === cap) {
        const old = cap; cost += size; this_ += size; cap *= 2; rec.write(size);
        rec.frame({ line: 'grow', note: `The array is full. We build one twice as big (${cap} slots) and copy all ${old} item${old === 1 ? '' : 's'} across, so this push costs ${old} extra. The new room means the next ${old} pushes will be cheap.`, panels: view(Object.fromEntries(Array.from({ length: size }, (_, i) => [i, 'swap'])) as Record<number, Mark>, this_), vars: { cap, size, cost } });
      }
      size++; cost++; this_++; rec.write();
      hist.push(this_);
      rec.frame({ line: 'write', note: this_ > 1 ? `The item goes in. That push cost ${this_} in total, a spike. Spread over all ${size} pushes so far it is only ${(cost / size).toFixed(2)} each.` : `The item goes in for 1 step. The average so far is ${(cost / size).toFixed(2)} per push, and it never climbs past 3.`, panels: view({ [size - 1]: 'found' }, this_), vars: { cap, size, cost } });
    }
    rec.frame({ line: 'done', note: `${pushes} pushes cost ${cost} steps in total, about ${(cost / pushes).toFixed(2)} each. A few pushes were expensive, but doubling makes them so rare that the average stays a small constant.`, panels: view(), vars: { cap, size, cost } });
    return { capacity: cap, cost };
  },
  reference({ pushes }) {
    let copies = 0; let c = 1;
    while (c < pushes) { copies += c; c *= 2; }
    return { capacity: c, cost: pushes + copies };
  },
};
