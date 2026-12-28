import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { freqs: number[] }
interface Node { label: string; w: number; l?: Node; r?: Node }

export const greedyHuffman: AlgoDef<In> = {
  id: 'greedy-huffman',
  title: 'Huffman Coding',
  summary: 'Repeatedly merge the two lightest nodes; frequent symbols end up near the root with short codes.',
  intuition: 'The two rarest symbols should be the deepest (longest codes), and they can be siblings. Merge them into one node whose weight is their sum and repeat. Each merge adds its weight to the total cost once for every bit it will cost, so always merging the smallest pair minimises the total.',
  invariant: 'The queue holds roots of a forest; the total encoded length equals the sum of all merge weights so far plus what the remaining forest will add.',
  traps: [
    'You need a min-heap: re-sorting a list each time works but is O(n^2 log n).',
    'Ties give different but equally optimal trees; the total cost is the same.',
    'A single symbol needs 1 bit by convention in practice, though the merge cost is 0.',
    'Codes must be prefix-free: symbols only at leaves guarantees it.',
  ],
  variations: ['Build with two queues in O(n) when the input is pre-sorted.', 'Optimal merge pattern / connect sticks (same greedy).', 'Adaptive Huffman for streams.'],
  problems: [{ n: 1167, title: 'Minimum Cost to Connect Sticks' }, { n: 1199, title: 'Minimum Time to Build Blocks' }],
  complexity: { time: 'O(n log n)', space: 'O(n)', why: 'n - 1 merges, each with two heap pops and one push costing O(log n).' },
  code: [
    { key: 'init', text: 'heap = all symbols by weight; cost = 0;' },
    { key: 'pop', text: 'while (heap.size > 1) { a = heap.pop(); b = heap.pop();' },
    { key: 'merge', text: '  heap.push(node(a + b)); cost += a + b; }' },
    { key: 'codes', text: 'walk the tree: left = 0, right = 1' },
    { key: 'done', text: 'return cost; // total weighted code length' },
  ],
  presets: [
    { label: 'Classic: one common symbol, several rare ones', input: { freqs: [5, 9, 12, 13, 16, 45] } },
    { label: 'What if all symbols are equally common? (no shortcut)', input: { freqs: [1, 1, 1, 1] } },
    { label: 'What if each symbol is twice as common as the last?', input: { freqs: [1, 2, 4, 8, 16] } },
  ],
  random: (rng) => ({ freqs: Array.from({ length: randInt(rng, 1, 8) }, () => randInt(rng, 1, 20)) }),
  format: (i) => i.freqs.join(', '),
  parse: (t) => { const a = parseNumbers(t, 1, 10, 1, 99); return a ? { freqs: a } : null; },
  run({ freqs }, rec) {
    let id = 0;
    let heap: Node[] = freqs.map((w, k) => ({ label: String.fromCharCode(97 + k), w }));
    let cost = 0; const merges: string[] = [];
    const sortHeap = () => heap.sort((x, y) => x.w - y.w || x.label.localeCompare(y.label));
    const view = () => [
      { kind: 'items' as const, title: 'Waiting pieces (lightest on the left)', variant: 'queue' as const, items: heap.map((h) => `${h.label}:${h.w}`) },
      { kind: 'items' as const, title: 'Merges done so far (each adds its weight to the total cost)', variant: 'set' as const, items: [...merges] },
    ];
    sortHeap();
    rec.frame({ line: 'init', note: `Every symbol starts as a one-node tree weighted by its frequency (${heap.map((h) => h.w).join(', ')}).`, panels: view(), vars: { cost } });
    while (heap.length > 1) {
      sortHeap();
      const a = heap.shift()!; const b = heap.shift()!; rec.compare(2);
      rec.frame({ line: 'pop', note: `Take the two lightest: ${a.label}:${a.w} and ${b.label}:${b.w}. They will become siblings at the deepest level.`, panels: view(), vars: { a: a.w, b: b.w } });
      const m: Node = { label: `#${++id}`, w: a.w + b.w, l: a, r: b };
      heap.push(m); sortHeap(); cost += m.w; rec.write();
      merges.push(`${a.label} + ${b.label} = ${m.w}`);
      rec.frame({ line: 'merge', note: `Merge into ${m.label}:${m.w}. Each bit of every code below it costs this weight once, so the cost grows by ${m.w}. Total ${cost}.`, panels: view(), vars: { merged: m.w, cost } });
    }
    const codes: string[] = [];
    const walk = (n: Node, pre: string) => { if (!n.l) codes.push(`${n.label}:${n.w} -> ${pre || '0'}`); else { walk(n.l, pre + '0'); walk(n.r!, pre + '1'); } };
    walk(heap[0], '');
    rec.frame({ line: 'codes', note: 'Reading the tree from the root gives each symbol its code. Heavier symbols are shallower, so their codes are shorter.', panels: [...view(), { kind: 'items' as const, title: 'Final bit codes (0 = left, 1 = right)', variant: 'set' as const, items: codes }], vars: { cost } });
    rec.frame({ line: 'done', note: `Total weighted code length is ${cost}. ${freqs.length > 1 ? `A fixed-length code would cost ${Math.ceil(Math.log2(freqs.length)) * freqs.reduce((a, b) => a + b, 0)}, so giving common symbols short codes saves ${Math.ceil(Math.log2(freqs.length)) * freqs.reduce((a, b) => a + b, 0) - cost}.` : 'With one symbol there is nothing to compress.'}`, panels: view(), vars: { cost } });
    return cost;
  },
  reference({ freqs }) {
    const a = [...freqs]; let cost = 0;
    while (a.length > 1) { a.sort((x, y) => y - x); const s = a.pop()! + a.pop()!; cost += s; a.push(s); }
    return cost;
  },
};
