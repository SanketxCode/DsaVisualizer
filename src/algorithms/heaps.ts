import type { AlgoDef, Mark, Panel, TreeNode } from '../engine/types';
import { randInt } from '../engine/record';
import { MinHeap, arrP, fmt, itemsP, parseNums, randArr } from './viz';

const heapTree = (h: number[], marks: Record<number, Mark> = {}, title = 'Heap as a tree'): Panel => {
  const nodes: TreeNode[] = h.map((v, i) => ({ id: 'h' + i, label: v, kids: [2 * i + 1 < h.length ? 'h' + (2 * i + 1) : null, 2 * i + 2 < h.length ? 'h' + (2 * i + 2) : null] }));
  return { kind: 'tree', title, root: h.length ? 'h0' : null, nodes, marks: Object.fromEntries(Object.entries(marks).map(([i, m]) => ['h' + i, m])) };
};
const heapView = (h: number[], marks: Record<number, Mark> = {}) => [heapTree(h, marks), arrP(h, marks, [], 'Same heap as an array (children of i are 2i+1, 2i+2)')];

// ---------- Heap: sift up, sift down, heapify ----------
interface SiftIn { a: number[]; ins: number }
export const heapSift: AlgoDef<SiftIn> = {
  id: 'heap-sift',
  title: 'Heap: Sift Up, Sift Down, Heapify',
  summary: 'A min-heap is an array viewed as a tree where every parent is no larger than its children. Sift down repairs it after the root changes, sift up after a new leaf, and heapify builds one in O(n).',
  intuition: 'The shape is fixed (a complete tree packed into an array), so only values move. A bad value swaps with its smaller child on the way down, or with its parent on the way up, until the parent-child order holds again. That path is at most the tree height, log n.',
  invariant: 'Apart from the single element being moved, every parent is <= its children, and the shape is a complete binary tree.',
  traps: [
    'Sift down swaps with the smaller child; swapping with the larger one can break the order on the other side.',
    'Check that the right child exists (index < size) before reading it.',
    'Heapify goes from the last parent (n/2 - 1) down to 0 and sifts down; going upward from 0 gives the wrong order.',
    'Heapify is O(n), not O(n log n): most nodes are near the bottom and travel only a step or two.',
  ],
  variations: ['Max-heap flips the comparisons.', 'Priority queue with decrease-key needs an index map.', 'Heap sort is heapify then repeated extract.'],
  problems: [{ n: 215, title: 'Kth Largest Element in an Array' }, { n: 1046, title: 'Last Stone Weight' }, { n: 703, title: 'Kth Largest Element in a Stream' }],
  complexity: { time: 'O(log n) per insert or extract, O(n) heapify', space: 'O(1) extra', why: 'A move travels along one root-to-leaf path of height log n; heapify sums to O(n) because few nodes sit high up.' },
  code: [
    { key: 'heapify', text: 'for (i = (n >> 1) - 1; i >= 0; i--) siftDown(i);' },
    { key: 'down', text: 'siftDown(i): smallest = min of node and its children; if (smallest !== i) swap and repeat' },
    { key: 'up', text: 'siftUp(i): while (i > 0 && h[parent] > h[i]) { swap; i = parent }' },
    { key: 'extract', text: 'extract: out.push(h[0]); h[0] = h.pop(); siftDown(0);' },
    { key: 'done', text: 'return out;   // ascending' },
  ],
  presets: [
    { label: 'Reverse sorted', input: { a: [9, 8, 7, 6, 5, 4], ins: 1 } },
    { label: 'Already a heap', input: { a: [1, 3, 2, 7, 4, 5], ins: 6 } },
    { label: 'Duplicates', input: { a: [4, 4, 2, 2], ins: 3 } },
    { label: 'Single element', input: { a: [5], ins: 2 } },
  ],
  random: (rng) => ({ a: randArr(rng, 1, 8, 1, 20), ins: randInt(rng, 1, 20) }),
  format: (i) => `${fmt(i.a)} | ${i.ins}`,
  run({ a, ins }, rec) {
    const h = [...a];
    const out: number[] = [];
    const extra = () => [itemsP('Extracted in order', out, 'queue')];
    const down = (i: number, n: number, why: string) => {
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        rec.compare(); if (l < n && h[l] < h[m]) m = l;
        if (r < n) rec.compare(); if (r < n && h[r] < h[m]) m = r;
        const mk: Record<number, Mark> = { [i]: 'active' }; if (l < n) mk[l] = 'compare'; if (r < n) mk[r] = 'compare';
        if (m === i) { rec.frame({ line: 'down', note: `${why}: ${h[i]} is no larger than its ${l < n ? 'children' : 'children (none)'}, so it is in place. Stop.`, panels: [...heapView(h.slice(0, n), { ...mk, [i]: 'done' }), ...extra()], vars: { i } }); return; }
        rec.frame({ line: 'down', note: `${why}: ${h[i]} is larger than its smaller child ${h[m]}, so swap with that child (the smaller child must become the parent).`, panels: [...heapView(h.slice(0, n), { ...mk, [m]: 'swap' }), ...extra()], vars: { i, child: m } });
        [h[i], h[m]] = [h[m], h[i]]; rec.write(); i = m;
      }
    };
    rec.frame({ line: 'heapify', note: `Array ${a.join(', ')} drawn as a complete tree. Heapify repairs it from the last parent upward.`, panels: [...heapView(h), ...extra()], vars: { n: h.length } });
    for (let i = (h.length >> 1) - 1; i >= 0; i--) down(i, h.length, `Heapify at index ${i}`);
    rec.frame({ line: 'heapify', note: 'Heapify done: every parent is <= its children.', panels: [...heapView(h), ...extra()], vars: { root: h[0] } });
    h.push(ins);
    let i = h.length - 1;
    rec.frame({ line: 'up', note: `Insert ${ins} as the next leaf (the shape stays complete), then sift it up while it is smaller than its parent.`, panels: [...heapView(h, { [i]: 'active' }), ...extra()], vars: { ins } });
    while (i > 0) {
      const p = (i - 1) >> 1;
      rec.compare();
      if (h[p] <= h[i]) { rec.frame({ line: 'up', note: `Parent ${h[p]} <= ${h[i]}: the order holds. Stop.`, panels: [...heapView(h, { [i]: 'done', [p]: 'compare' }), ...extra()], vars: { i } }); break; }
      rec.frame({ line: 'up', note: `Parent ${h[p]} > ${h[i]}, so swap them: the smaller value belongs higher.`, panels: [...heapView(h, { [i]: 'swap', [p]: 'swap' }), ...extra()], vars: { i } });
      [h[p], h[i]] = [h[i], h[p]]; rec.write(); i = p;
    }
    while (h.length) {
      out.push(h[0]);
      rec.frame({ line: 'extract', note: `The minimum is always the root: take ${h[0]}. Move the last leaf to the root and sift it down.`, panels: [...heapView(h, { 0: 'found' }), ...extra()], vars: { min: h[0] } });
      const last = h.pop()!;
      if (h.length) { h[0] = last; down(0, h.length, 'Sift down the new root'); }
    }
    rec.frame({ line: 'done', note: 'The heap is empty and the extracted values are in ascending order, which is heap sort.', panels: extra(), vars: { count: out.length } });
    return out;
  },
  reference({ a, ins }) { return [...a, ins].sort((x, y) => x - y); },
};

// ---------- Top K ----------
export const topK: AlgoDef<{ a: number[]; k: number }> = {
  id: 'heap-top-k',
  title: 'Top K Largest (Min-Heap of Size K)',
  summary: 'Keep a min-heap of the k largest values seen so far; a new value only matters if it beats the smallest of them, which sits at the root.',
  intuition: 'To know the k largest you only need to be able to throw away the smallest candidate quickly. A min-heap hands you that smallest one in O(1) and replaces it in O(log k), so the whole pass is O(n log k) with O(k) memory, and it works on a stream.',
  invariant: 'After each element the heap holds the k largest values seen so far (or all of them if fewer than k), and its root is the k-th largest.',
  traps: [
    'Use a MIN-heap for the k largest (and a max-heap for the k smallest); it feels backwards but the root is the one you evict.',
    'Compare with the root before pushing: a value not larger than the root never enters.',
    'The root is the k-th largest element, a common direct answer (Kth Largest Element).',
    'Sorting is simpler at O(n log n); a heap wins when k is small or the data is a stream. Quickselect is O(n) average.',
  ],
  variations: ['Kth largest in a stream (heap persists between calls).', 'Top K frequent elements: heap keyed by count.', 'K closest points: max-heap by distance of size k.'],
  problems: [{ n: 215, title: 'Kth Largest Element in an Array' }, { n: 347, title: 'Top K Frequent Elements' }, { n: 973, title: 'K Closest Points to Origin' }],
  complexity: { time: 'O(n log k)', space: 'O(k)', why: 'n elements, each costing at most one O(log k) heap operation.' },
  code: [
    { key: 'fill', text: 'if (heap.size < k) heap.push(x);' },
    { key: 'cmp', text: 'else if (x > heap.peek()) { heap.pop(); heap.push(x); }' },
    { key: 'skip', text: 'else /* x <= root: not among the k largest */;' },
    { key: 'done', text: 'return heap contents, largest first;' },
  ],
  presets: [
    { label: 'k = 3', input: { a: [3, 1, 5, 12, 2, 11, 7], k: 3 } },
    { label: 'k = 1 (maximum)', input: { a: [4, 9, 2], k: 1 } },
    { label: 'k = n', input: { a: [2, 1, 3], k: 3 } },
    { label: 'Duplicates', input: { a: [5, 5, 5, 1, 5], k: 2 } },
  ],
  random: (rng) => { const a = randArr(rng, 1, 12, 1, 30); return { a, k: randInt(rng, 1, a.length) }; },
  format: (i) => `${fmt(i.a)} | ${i.k}`,
  run({ a, k }, rec) {
    const h = new MinHeap();
    const view = (i: number, extra: Record<number, Mark> = {}) => [arrP(a, { ...Object.fromEntries(Array.from({ length: i }, (_, x) => [x, 'dim' as Mark])), [i]: 'active', ...extra }, [{ name: 'x', index: i }], `Stream, keeping the ${k} largest`), ...heapView([...h.a])];
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      if (h.a.length < k) {
        h.push(x); rec.write();
        rec.frame({ line: 'fill', note: `The heap has room (${h.a.length} of ${k}), so ${x} goes in.`, panels: view(i), vars: { x, size: h.a.length } });
        continue;
      }
      rec.compare();
      if (x > h.a[0]) {
        const old = h.pop(); h.push(x); rec.write(2);
        rec.frame({ line: 'cmp', note: `${x} > root ${old}. The root is the smallest of the current top ${k}, so ${old} is out and ${x} is in.`, panels: view(i), vars: { x, evicted: old } });
      } else {
        rec.frame({ line: 'skip', note: `${x} <= root ${h.a[0]}: at least ${k} values are already as large, so ${x} cannot be in the top ${k}. Skip.`, panels: view(i, { [i]: 'dim' }), vars: { x, root: h.a[0] } });
      }
    }
    const res = [...h.a].sort((x, y) => y - x);
    rec.frame({ line: 'done', note: `Top ${k}, largest first: ${res.join(', ')}. The k-th largest is ${res[res.length - 1]}.`, panels: heapView([...h.a]), vars: { kth: res[res.length - 1] } });
    return res;
  },
  reference({ a, k }) { return [...a].sort((x, y) => y - x).slice(0, k); },
};

// ---------- Merge K sorted lists ----------
export const mergeK: AlgoDef<{ lists: number[][] }> = {
  id: 'heap-merge-k',
  title: 'Merge K Sorted Lists',
  summary: 'Keep the current front of each list in a min-heap; pop the smallest, output it, and push the next value from the same list.',
  intuition: 'The overall smallest unplaced value must be the front of one of the k lists, so the heap only ever needs k entries. Picking the winner costs O(log k) instead of scanning all k fronts.',
  invariant: 'The heap holds exactly one entry per non-exhausted list: its smallest unplaced value. Everything output so far is <= everything still unplaced.',
  traps: [
    'Push the successor from the same list right after popping, or that list silently stops contributing.',
    'Start by pushing the first element of every non-empty list; empty lists must be skipped.',
    'The heap entry must remember which list it came from (store the list index with the value).',
    'Comparing k fronts by scanning is O(k) per step; the heap makes it O(log k). Divide and conquer pairwise merging has the same O(N log k).',
  ],
  variations: ['Smallest range covering elements from K lists.', 'K-way merge in external sorting.', 'Merge two lists is the k = 2 case.'],
  problems: [{ n: 23, title: 'Merge k Sorted Lists' }, { n: 632, title: 'Smallest Range Covering Elements from K Lists' }, { n: 378, title: 'Kth Smallest Element in a Sorted Matrix' }],
  complexity: { time: 'O(N log k)', space: 'O(k)', why: 'N total elements each pass through a heap of at most k entries.' },
  code: [
    { key: 'init', text: 'for each list i with items: heap.push([list[i][0], i, 0]);' },
    { key: 'pop', text: 'while (heap.size) { const [v, i, j] = heap.pop(); out.push(v);' },
    { key: 'push', text: '  if (j + 1 < list[i].length) heap.push([list[i][j + 1], i, j + 1]); }' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: 'Three lists', input: { lists: [[1, 4, 7], [2, 5, 8], [3, 6, 9]] } },
    { label: 'Uneven lengths', input: { lists: [[1, 2, 3, 4], [5], [0, 6]] } },
    { label: 'One empty list', input: { lists: [[], [1, 3], [2]] } },
    { label: 'Duplicates across lists', input: { lists: [[1, 1], [1, 2]] } },
  ],
  random: (rng) => ({ lists: Array.from({ length: randInt(rng, 2, 3) }, () => randArr(rng, 0, 4, 1, 9).sort((x, y) => x - y)) }),
  format: (i) => i.lists.map((l) => l.join(',')).join(' | '),
  run({ lists }, rec) {
    const pos = lists.map(() => 0);
    const h = new MinHeap(); // value * 10 + list index
    const out: number[] = [];
    const view = (marks: Record<number, Mark>[] = []) => [
      ...lists.map((l, i) => arrP(l, { ...Object.fromEntries(l.map((_, j) => [j, j < pos[i] ? 'dim' : 'visited'])), ...(marks[i] ?? {}) } as Record<number, Mark>, pos[i] < l.length ? [{ name: 'front', index: pos[i] }] : [], `List ${i}`)),
      itemsP('Min-heap: one front per list (value from list)', [...h.a].map((e) => `${Math.floor(e / 10)} (L${e % 10})`)),
      itemsP('Merged output', out, 'queue'),
    ];
    lists.forEach((l, i) => { if (l.length) { h.push(l[0] * 10 + i); pos[i] = 0; rec.write(); } else pos[i] = 0; });
    rec.frame({ line: 'init', note: 'Put the first value of every non-empty list into the heap. The smallest of all values is one of these.', panels: view(), vars: { size: h.a.length } });
    while (h.a.length) {
      const e = h.pop();
      const v = Math.floor(e / 10), i = e % 10;
      out.push(v); rec.compare(h.a.length + 1);
      const j = pos[i];
      rec.frame({ line: 'pop', note: `Pop the smallest front: ${v} from list ${i}. Nothing smaller is left anywhere, so it is next in the output.`, panels: view([...lists.map((): Record<number, Mark> => ({})).map((m, x) => (x === i ? { [j]: 'found' as Mark } : m))]), vars: { v, list: i } });
      pos[i]++;
      if (pos[i] < lists[i].length) {
        h.push(lists[i][pos[i]] * 10 + i); rec.write();
        rec.frame({ line: 'push', note: `List ${i}'s next value, ${lists[i][pos[i]]}, becomes its new front and enters the heap.`, panels: view(), vars: { list: i, pushed: lists[i][pos[i]] } });
      } else rec.frame({ line: 'push', note: `List ${i} is exhausted; nothing to push.`, panels: view(), vars: { list: i } });
    }
    rec.frame({ line: 'done', note: 'Heap empty: all lists consumed and the output is sorted.', panels: view(), vars: { size: out.length } });
    return out;
  },
  reference({ lists }) { return lists.flat().sort((x, y) => x - y); },
};

// ---------- Median of a stream ----------
export const medianStream: AlgoDef<{ a: number[] }> = {
  id: 'heap-median-stream',
  title: 'Median of a Data Stream (Two Heaps)',
  summary: 'Keep the smaller half in a max-heap and the larger half in a min-heap, balanced in size; the median is at the tops.',
  intuition: 'The median only depends on the middle one or two values. If the lower half sits in a max-heap and the upper half in a min-heap, the two tops are exactly those middle values, and each new number is placed with O(log n) work.',
  invariant: 'Every value in low is <= every value in high, and low has the same size as high or one more.',
  traps: [
    'After each insert, rebalance so the size difference stays at most one, with the extra element in low.',
    'Even count: the median is the average of both tops, and it may be a .5 value.',
    'Route the new number through the other heap first (push to low, move its top to high) to keep the ordering invariant simple.',
    'A sorted array gives O(n) insertion; a balanced tree O(log n) but heavier; two heaps is the standard answer.',
  ],
  variations: ['Sliding window median needs lazy deletion or a multiset.', 'If values are small integers, a counting array or bucket works.', 'Fixed range of numbers: buckets plus a running count.'],
  problems: [{ n: 295, title: 'Find Median from Data Stream' }, { n: 480, title: 'Sliding Window Median' }],
  complexity: { time: 'O(log n) per insert, O(1) per median', space: 'O(n)', why: 'A constant number of heap pushes and pops per element; the median reads two roots.' },
  code: [
    { key: 'add', text: 'low.push(x); high.push(low.pop());   // x ends up on the correct side' },
    { key: 'balance', text: 'if (high.size > low.size) low.push(high.pop());' },
    { key: 'median', text: 'median = low.size > high.size ? low.top : (low.top + high.top) / 2;' },
    { key: 'done', text: 'return medians;' },
  ],
  presets: [
    { label: 'Classic', input: { a: [5, 15, 1, 3] } },
    { label: 'Ascending', input: { a: [1, 2, 3, 4, 5] } },
    { label: 'Descending', input: { a: [9, 7, 5, 3] } },
    { label: 'Single', input: { a: [4] } },
  ],
  random: (rng) => ({ a: randArr(rng, 1, 9, 1, 20) }),
  format: (i) => fmt(i.a),
  parse: (t) => { const a = parseNums(t, 1, 10, -99, 99); return a ? { a } : null; },
  run({ a }, rec) {
    const low = new MinHeap(); // stores negatives: acts as a max-heap
    const high = new MinHeap();
    const meds: number[] = [];
    const view = (i: number) => [
      arrP(a, { ...Object.fromEntries(Array.from({ length: i }, (_, x) => [x, 'dim' as Mark])), [i]: 'active' }, [{ name: 'x', index: i }], 'Stream'),
      itemsP('Low half (max-heap), largest first', [...low.a].map((v) => -v).sort((x, y) => y - x)),
      itemsP('High half (min-heap), smallest first', [...high.a].sort((x, y) => x - y)),
      itemsP('Medians so far', meds, 'queue'),
    ];
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      low.push(-x); high.push(-low.pop()); rec.write(2);
      rec.frame({ line: 'add', note: `Add ${x} to the low half, then move the low half's largest to the high half. This guarantees nothing in low is bigger than anything in high, wherever ${x} belongs.`, panels: view(i), vars: { x } });
      if (high.a.length > low.a.length) {
        low.push(-high.pop()); rec.write(2);
        rec.frame({ line: 'balance', note: 'The high half got bigger than the low half. Move its smallest back so low is equal or one larger.', panels: view(i), vars: { low: low.a.length, high: high.a.length } });
      }
      const lt = -low.a[0];
      const m = low.a.length > high.a.length ? lt : (lt + high.a[0]) / 2;
      meds.push(m);
      rec.frame({ line: 'median', note: low.a.length > high.a.length ? `Odd count: the median is the top of low, ${m}.` : `Even count: the median is the average of the two tops, (${lt} + ${high.a[0]}) / 2 = ${m}.`, panels: view(i), vars: { median: m } });
    }
    rec.frame({ line: 'done', note: 'Every prefix of the stream has its median, each found without sorting.', panels: view(a.length - 1), vars: {} });
    return meds;
  },
  reference({ a }) { return a.map((_, i) => { const s = a.slice(0, i + 1).sort((x, y) => x - y); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }); },
};
