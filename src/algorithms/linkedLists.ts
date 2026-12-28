import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { fmt, itemsP, listP, parseNums, randArr, sortedArr } from './viz';

// ---------- Reverse a list ----------
export const reverseList: AlgoDef<{ a: number[] }> = {
  id: 'll-reverse',
  layout: 'columns',
  title: 'Reverse a Linked List',
  summary: 'Walk the list once, pointing each node back at the node before it, using three pointers: prev, cur and next.',
  intuition: 'Reversing is just turning every arrow around, one node at a time. The danger: the moment we turn an arrow, we lose the way to the rest of the list. So first we remember what comes next, then turn the arrow, then step forward.',
  invariant: 'prev is the head of the already-reversed part, cur is the head of the part not yet visited, and the two parts together hold every node.',
  traps: [
    'Save next = cur.next before setting cur.next = prev, or the tail of the list is lost.',
    'Return prev (not cur) at the end, because cur is null by then.',
    'Handle the empty list and a one-node list; the loop simply does not run, and prev is null for the empty list.',
    'The original head becomes the tail and must end up pointing to null; starting prev as null does that.',
  ],
  variations: ['Recursive version uses O(n) stack.', 'Reverse a sub-range [left, right] (Reverse Linked List II).', 'Reverse in groups of k.'],
  problems: [{ n: 206, title: 'Reverse Linked List' }, { n: 92, title: 'Reverse Linked List II' }, { n: 25, title: 'Reverse Nodes in k-Group' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'One visit per node and only three pointers of extra state.' },
  code: [
    { key: 'init', text: 'let prev = null, cur = head;' },
    { key: 'save', text: 'while (cur) { const next = cur.next;   // keep the rest' },
    { key: 'flip', text: '  cur.next = prev;                       // flip the arrow' },
    { key: 'advance', text: '  prev = cur; cur = next; }' },
    { key: 'done', text: 'return prev;' },
  ],
  presets: [
    { label: 'Five nodes', input: { a: [1, 2, 3, 4, 5] } },
    { label: 'Two nodes', input: { a: [1, 2] } },
    { label: 'One node', input: { a: [7] } },
    { label: 'Empty list', input: { a: [] } },
  ],
  random: (rng) => ({ a: randArr(rng, 0, 8, 1, 9) }),
  format: (i) => fmt(i.a),
  parse: (t) => { const a = parseNums(t, 0, 8, 0, 99); return a ? { a } : null; },
  run({ a }, rec) {
    let k = 0; // nodes already reversed
    const view = (nextShown: boolean, marks: { rev?: Record<number, Mark>; rest?: Record<number, Mark> } = {}) => {
      const rev = a.slice(0, k).reverse();
      const rest = a.slice(k);
      return [
        listP(rev, marks.rev ?? {}, rev.length ? [{ name: 'previous', index: 0 }] : [], 'Already turned around (arrows point back)'),
        listP(rest, marks.rest ?? {}, rest.length ? [{ name: 'current', index: 0 }, ...(nextShown && rest.length > 1 ? [{ name: 'next', index: 1 }] : [])] : [], 'Still to do (current and next)'),
      ];
    };
    rec.frame({ line: 'init', note: a.length ? 'Nothing is turned around yet. We stand on the first node and will work our way to the end.' : 'The list is empty, so there is nothing to reverse.', panels: view(false), vars: { prev: 'null', cur: a.length ? a[0] : 'null' } });
    while (k < a.length) {
      rec.frame({ line: 'save', note: `First remember who comes next (${a[k + 1] ?? 'nobody'}). Once we turn this arrow around, that is the only way we could still find the rest of the list.`, panels: view(true, { rest: { 0: 'active' } }), vars: { cur: a[k], next: a[k + 1] ?? 'null' } });
      rec.write();
      rec.frame({ line: 'flip', note: `Now turn ${a[k]}'s arrow around so it points back at ${k === 0 ? 'nothing (it becomes the new end)' : a[k - 1]}. It joins the reversed part.`, panels: view(true, { rest: { 0: 'swap' } }), vars: { cur: a[k], prev: k === 0 ? 'null' : a[k - 1] } });
      k++;
      rec.frame({ line: 'advance', note: `Step forward: ${a[k - 1]} is now the last one turned around, and we move on to ${a[k] ?? 'the end of the list'}.`, panels: view(false, { rev: { 0: 'done' } }), vars: { prev: a[k - 1], cur: a[k] ?? 'null' } });
    }
    rec.frame({ line: 'done', note: `We ran off the end, so every arrow is turned around. ${a.length ? `The old last node, ${a[a.length - 1]}, is the new first node. It took ${a.length} step${a.length === 1 ? '' : 's'}, one per node, with no extra list.` : ''}`, panels: view(false, { rev: Object.fromEntries(a.map((_, i) => [i, 'done'])) }), vars: { head: a.length ? a[a.length - 1] : 'null' } });
    return [...a].reverse();
  },
  reference({ a }) { const out: number[] = []; for (let i = a.length - 1; i >= 0; i--) out.push(a[i]); return out; },
};

// ---------- Floyd cycle ----------
interface CycIn { vals: number[]; pos: number }
export const floydCycle: AlgoDef<CycIn> = {
  id: 'll-cycle-floyd',
  title: "Cycle Detection (Floyd's Tortoise and Hare)",
  summary: 'Move one pointer one step and another two steps: if the list has a cycle they must meet inside it, and restarting one from the head finds the cycle entrance.',
  intuition: 'Inside a loop, the fast pointer closes the gap to the slow pointer by exactly one node each step, so it cannot jump over it. Once they meet, the distance from the head to the entrance equals the distance from the meeting point onward to the entrance, so two pointers moving one step at a time meet there.',
  invariant: 'While both pointers are in the cycle, the gap from fast back to slow shrinks by one each step. Phase 2: head and meeting point are the same number of steps from the entrance.',
  traps: [
    'Check fast and fast.next for null before stepping twice, or you crash on lists without a cycle.',
    'Compare nodes, not values: different nodes may hold equal values.',
    'The meeting point is generally not the entrance; you need the second phase to find it.',
    'A hash set also works in O(n) space; mention it and then the O(1) approach.',
  ],
  variations: ['Find the cycle length: keep one pointer fixed and count steps until it returns.', 'Find the duplicate number (Floyd on array indices).', 'Happy number detection.'],
  problems: [{ n: 141, title: 'Linked List Cycle' }, { n: 142, title: 'Linked List Cycle II' }, { n: 287, title: 'Find the Duplicate Number' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'Slow enters the cycle within n steps and fast catches it in at most one more lap.' },
  code: [
    { key: 'init', text: 'let slow = head, fast = head;' },
    { key: 'step', text: 'while (fast && fast.next) { slow = slow.next; fast = fast.next.next;' },
    { key: 'meet', text: '  if (slow === fast) break; }   // inside the cycle' },
    { key: 'none', text: 'if (!fast || !fast.next) return null;   // reached the end: no cycle' },
    { key: 'restart', text: 'slow = head; while (slow !== fast) { slow = slow.next; fast = fast.next; }' },
    { key: 'done', text: 'return slow;   // cycle entrance' },
  ],
  presets: [
    { label: 'Cycle back to index 1', input: { vals: [3, 2, 0, -4], pos: 1 } },
    { label: 'No cycle (fast falls off the end)', input: { vals: [1, 2, 3, 4], pos: -1 } },
    { label: 'Whole list loops', input: { vals: [1, 2, 3], pos: 0 } },
    { label: 'Single node loops to itself', input: { vals: [5], pos: 0 } },
  ],
  random: (rng) => { const vals = randArr(rng, 1, 8, 0, 9); return { vals, pos: randInt(rng, -1, vals.length - 1) }; },
  format: (i) => `${fmt(i.vals)} | ${i.pos}`,
  run({ vals, pos }, rec) {
    const n = vals.length;
    const nx = (i: number) => (i < 0 ? -1 : i + 1 < n ? i + 1 : pos);
    const view = (s: number, f: number, marks: Record<number, Mark> = {}) => [listP(vals, marks, [...(s >= 0 ? [{ name: 'slow', index: s }] : []), ...(f >= 0 ? [{ name: 'fast', index: f }] : [])], pos >= 0 ? `Tail links back to index ${pos}` : 'Tail links to null', pos >= 0 ? pos : undefined)];
    let slow = 0, fast = 0;
    rec.frame({ line: 'init', note: 'A slow walker and a fast walker both start at the head. If the path loops, the fast one will lap the slow one.', panels: view(0, 0), vars: { slow: 0, fast: 0 } });
    let met = false;
    while (fast >= 0 && nx(fast) >= 0) {
      slow = nx(slow); fast = nx(nx(fast));
      rec.compare();
      rec.frame({ line: 'step', note: `Slow takes 1 step, fast takes 2. ${fast < 0 ? 'Fast has fallen off the end.' : 'On a loop the gap between them shrinks by one each time, so fast cannot jump over slow.'}`, panels: view(slow, fast), vars: { slow, fast } });
      if (fast >= 0 && slow === fast) {
        met = true;
        rec.frame({ line: 'meet', note: `They stand on the same node. Fast can only catch up with slow by going round a loop, so the list has a cycle.`, panels: view(slow, fast, { [slow]: 'found' }), vars: { slow, fast } });
        break;
      }
    }
    if (!met) {
      rec.frame({ line: 'none', note: 'Fast reached the end of the list. A path that ends cannot loop, so there is no cycle.', panels: view(slow, -1), vars: { slow } });
      return -1;
    }
    slow = 0;
    rec.frame({ line: 'restart', note: `Next, find where the loop starts. Put slow back at the head and move both one step at a time. The head and the meeting point are equally far from the loop entrance, so they will meet exactly there.`, panels: view(slow, fast), vars: { slow, fast } });
    while (slow !== fast) {
      slow = nx(slow); fast = nx(fast);
      rec.frame({ line: 'restart', note: `Both take one step, still not at the same node.`, panels: view(slow, fast), vars: { slow, fast } });
    }
    rec.frame({ line: 'done', note: `They meet again at index ${slow}: that is where the loop begins. Only two pointers and no extra memory were needed, however long the list is.`, panels: view(slow, fast, { [slow]: 'found' }), vars: { entrance: slow } });
    return slow;
  },
  reference({ vals, pos }) {
    const n = vals.length;
    const seen = new Set<number>();
    let i = 0;
    while (i >= 0) { if (seen.has(i)) return i; seen.add(i); i = i + 1 < n ? i + 1 : pos; }
    return -1;
  },
};

// ---------- Merge two sorted lists ----------
export const mergeTwo: AlgoDef<{ a: number[]; b: number[] }> = {
  id: 'll-merge-two',
  layout: 'columns',
  title: 'Merge Two Sorted Lists',
  summary: 'Repeatedly take the smaller front node of the two lists and append it to the result; when one list runs out, attach the rest of the other.',
  intuition: 'Each list is already sorted, so the smallest unplaced value is always at the front of one of them. Comparing just two numbers per step is enough.',
  invariant: 'The result so far holds the smallest values of both lists in sorted order, and every value still in a or b is at least as large as the last value in the result.',
  traps: [
    'Use a dummy head node so you do not special-case the first node.',
    'When one list is exhausted, link the remainder in one step (tail.next = rest) instead of looping.',
    'On equal values take from the first list: that keeps the merge stable.',
    'Relink the existing nodes (O(1) extra space); creating new nodes costs O(n) memory.',
  ],
  variations: ['Merge K sorted lists with a heap.', 'Merge sort for linked lists uses this as its combine step.', 'Merge sorted arrays in place from the back.'],
  problems: [{ n: 21, title: 'Merge Two Sorted Lists' }, { n: 23, title: 'Merge k Sorted Lists' }, { n: 148, title: 'Sort List' }],
  complexity: { time: 'O(n + m)', space: 'O(1)', why: 'Each step places one node, and the pointers only move forward.' },
  code: [
    { key: 'init', text: 'const dummy = new Node(0); let tail = dummy;' },
    { key: 'cmp', text: 'while (a && b) { if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }' },
    { key: 'link', text: '  tail = tail.next; }' },
    { key: 'rest', text: 'tail.next = a || b;   // attach the leftover list' },
    { key: 'done', text: 'return dummy.next;' },
  ],
  presets: [
    { label: 'What if the two lists take turns?', input: { a: [1, 3, 5], b: [2, 4, 6] } },
    { label: 'What if one list is entirely smaller?', input: { a: [1, 2], b: [5, 6, 7] } },
    { label: 'What if both lists have the same value?', input: { a: [1, 2, 2], b: [2, 3] } },
  ],
  random: (rng) => ({ a: sortedArr(rng, 0, 5, 1, 9), b: sortedArr(rng, 0, 5, 1, 9) }),
  format: (i) => `${fmt(i.a)} | ${fmt(i.b)}`,
  parse: (t) => { const [x, y = ''] = t.split('|'); const a = parseNums(x, 0, 6, 0, 99), b = parseNums(y, 0, 6, 0, 99); return a && b && [a, b].every((l) => l.every((v, i) => !i || l[i - 1] <= v)) ? { a, b } : null; },
  run({ a, b }, rec) {
    const out: number[] = [];
    let i = 0, j = 0;
    const view = (ma: Record<number, Mark> = {}, mb: Record<number, Mark> = {}) => [
      listP(a.slice(i), ma, a.length > i ? [{ name: 'next from first', index: 0 }] : [], 'First list (what is left)'),
      listP(b.slice(j), mb, b.length > j ? [{ name: 'next from second', index: 0 }] : [], 'Second list (what is left)'),
      listP(out, out.length ? { [out.length - 1]: 'found' } : {}, out.length ? [{ name: 'last placed', index: out.length - 1 }] : [], 'The merged list so far'),
    ];
    rec.frame({ line: 'init', note: 'Both lists are already in order, so the smallest unplaced number is always at the front of one of them. We only ever compare those two fronts.', panels: view(), vars: {} });
    while (i < a.length && j < b.length) {
      rec.compare();
      const fromA = a[i] <= b[j];
      rec.frame({ line: 'cmp', note: `Compare the two fronts: ${a[i]} against ${b[j]}. ${fromA ? `${a[i]} is ${a[i] === b[j] ? 'equal, and ties go to the first list' : 'smaller'}, so it goes next.` : `${b[j]} is smaller, so it goes next.`}`, panels: view(fromA ? { 0: 'active' } : {}, fromA ? {} : { 0: 'active' }), vars: { a: a[i], b: b[j] } });
      if (fromA) { out.push(a[i]); i++; } else { out.push(b[j]); j++; }
      rec.write();
      rec.frame({ line: 'link', note: `Place ${out[out.length - 1]} at the end of the merged list and move on to the next number in the list it came from.`, panels: view(), vars: { size: out.length } });
    }
    if (i < a.length || j < b.length) {
      const rest = i < a.length ? a.slice(i) : b.slice(j);
      out.push(...rest); i = a.length; j = b.length;
      rec.frame({ line: 'rest', note: `One list has run out. Whatever is left in the other is already in order and bigger than everything placed, so it is attached in one go: ${rest.join(', ')}.`, panels: view(), vars: { size: out.length } });
    }
    rec.frame({ line: 'done', note: `Takeaway: ${a.length + b.length} numbers merged in order with at most ${a.length + b.length - 1} comparisons, never looking back. Each number was looked at once.`, panels: view(), vars: { size: out.length } });
    return out;
  },
  reference({ a, b }) { return [...a, ...b].sort((x, y) => x - y); },
};

// ---------- Remove nth from end ----------
export const removeNth: AlgoDef<{ a: number[]; n: number }> = {
  id: 'll-remove-nth',
  layout: 'columns',
  title: 'Remove Nth Node From End',
  summary: 'Send a fast pointer n steps ahead, then move fast and slow together; when fast reaches the last node, slow sits just before the node to delete.',
  intuition: 'The gap between the pointers stays n. When the front pointer hits the end, the back pointer is exactly n nodes from the end, so you find the position in one pass without knowing the length.',
  invariant: 'After the head start, fast is always exactly n nodes ahead of slow.',
  traps: [
    'Start both pointers at a dummy node in front of head, otherwise deleting the head itself needs a special case.',
    'Stop when fast.next is null (fast on the last node), so slow lands one node before the target.',
    'Advance fast exactly n steps first, not n - 1 or n + 1.',
    'Assume n is valid unless the statement says otherwise; ask.',
  ],
  variations: ['Find the middle node (slow and fast at different speeds).', 'Rotate list by k.', 'Two-pass version counts the length first.'],
  problems: [{ n: 19, title: 'Remove Nth Node From End of List' }, { n: 61, title: 'Rotate List' }, { n: 876, title: 'Middle of the Linked List' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'A single pass with two pointers.' },
  code: [
    { key: 'init', text: 'const dummy = new Node(0, head); let fast = dummy, slow = dummy;' },
    { key: 'lead', text: 'for (let k = 0; k < n; k++) fast = fast.next;   // head start' },
    { key: 'walk', text: 'while (fast.next) { fast = fast.next; slow = slow.next; }' },
    { key: 'cut', text: 'slow.next = slow.next.next;   // skip the target' },
    { key: 'done', text: 'return dummy.next;' },
  ],
  presets: [
    { label: 'What if we remove the 2nd from the end?', input: { a: [1, 2, 3, 4, 5], n: 2 } },
    { label: 'What if the one to remove is the very first?', input: { a: [1, 2, 3], n: 3 } },
    { label: 'What if the one to remove is the very last?', input: { a: [1, 2, 3], n: 1 } },
  ],
  random: (rng) => { const a = randArr(rng, 1, 8, 1, 9); return { a, n: randInt(rng, 1, a.length) }; },
  format: (i) => `${fmt(i.a)} | ${i.n}`,
  run({ a, n }, rec) {
    const items = ['dummy', ...a];
    let fast = 0, slow = 0;
    const view = (marks: Record<number, Mark> = {}) => [listP(items, marks, [{ name: 'follower', index: slow }, { name: 'scout', index: fast }], `Remove node number ${n} from the end (without knowing the length)`), itemsP('Gap between scout and follower', [fast - slow], 'set')];
    rec.frame({ line: 'init', note: 'We cannot count from the end, so two walkers do it for us. Both start on a blank spot before the list, so even removing the first item is handled the same way.', panels: view(), vars: { n } });
    for (let k = 0; k < n; k++) {
      fast++;
      rec.frame({ line: 'lead', note: `The scout walks ahead alone: step ${k + 1} of ${n}. The gap to the follower is now ${fast - slow}.`, panels: view({ [fast]: 'compare' }), vars: { gap: fast - slow } });
    }
    while (fast < items.length - 1) {
      fast++; slow++;
      rec.compare();
      rec.frame({ line: 'walk', note: `Both walk one step, so the gap stays ${n}. ${fast === items.length - 1 ? 'The scout is on the last node, so stop.' : 'The scout has not reached the end yet.'}`, panels: view({ [fast]: 'compare', [slow]: 'active' }), vars: { gap: fast - slow } });
    }
    const target = slow + 1;
    const out = a.filter((_, i) => i !== target - 1);
    rec.write();
    rec.frame({ line: 'cut', note: `The scout is at the end, so the follower is ${n} places behind it: just before the one to remove. Link it past ${items[target]} and that item drops out.`, panels: view({ [target]: 'swap', [slow]: 'active' }), vars: { removed: items[target] } });
    rec.frame({ line: 'done', note: `Takeaway: ${items[target]} is gone after a single walk of ${a.length} steps. The gap of ${n} did all the counting from the end for us.`, panels: [listP(out, {}, [], 'Result')], vars: {} });
    return out;
  },
  reference({ a, n }) { const c = [...a]; c.splice(a.length - n, 1); return c; },
};

// ---------- LRU cache ----------
type Op = [string, number, number?];
interface LruIn { cap: number; ops: Op[] }
export const lruCache: AlgoDef<LruIn> = {
  id: 'll-lru-cache',
  title: 'LRU Cache',
  summary: 'A hash map for O(1) lookup plus a doubly linked list ordered by recency: every get or put moves the key to the front, and when full the node at the back is evicted.',
  intuition: 'A cache that forgets the item you have not used for the longest time. You need two things in O(1): find an entry by key (hash map) and move or remove an entry from the middle of an ordering (doubly linked list, because you hold a pointer to the node). Neither structure alone can do both.',
  invariant: 'The list runs from most recently used (front) to least recently used (back), has at most cap nodes, and the map contains exactly the keys in the list.',
  traps: [
    'A get that hits also counts as a use: it must move the node to the front.',
    'put on an existing key updates the value and moves it to the front; it must not evict anything.',
    'Evict before inserting (or check size > cap after) so the cache never exceeds capacity.',
    'Use dummy head and tail nodes so insert and remove never touch null; and the map must be updated on eviction.',
  ],
  variations: ['LFU cache tracks use counts, with frequency buckets.', 'TTL expiry (IP heartbeat style) adds a timestamp and lazy or periodic cleanup.', 'Thread-safe version needs a lock around the pair of structures.'],
  problems: [{ n: 146, title: 'LRU Cache' }, { n: 460, title: 'LFU Cache' }],
  complexity: { time: 'O(1) per operation', space: 'O(capacity)', why: 'Map lookup is O(1) and moving a node in a doubly linked list is a handful of pointer updates.' },
  code: [
    { key: 'init', text: 'map = new Map(); list = doubly linked list with dummy head and tail;' },
    { key: 'get', text: 'get(k): if (!map.has(k)) return -1; moveToFront(map.get(k)); return value;' },
    { key: 'update', text: 'put(k, v) existing: node.val = v; moveToFront(node);' },
    { key: 'insert', text: 'put(k, v) new: addToFront(new Node(k, v)); map.set(k, node);' },
    { key: 'evict', text: 'if (size > cap) { remove tail node; map.delete(tail.key); }' },
    { key: 'done', text: '// all operations processed' },
  ],
  presets: [
    { label: 'Classic (cap 2)', input: { cap: 2, ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]] } },
    { label: 'Update existing key', input: { cap: 2, ops: [['put', 1, 1], ['put', 2, 2], ['put', 1, 10], ['put', 3, 3], ['get', 1], ['get', 2]] } },
    { label: 'Recently used survives', input: { cap: 2, ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 1], ['get', 2]] } },
    { label: 'Capacity 1', input: { cap: 1, ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['get', 2]] } },
  ],
  random: (rng) => ({ cap: randInt(rng, 1, 3), ops: Array.from({ length: randInt(rng, 4, 9) }, (): Op => (rng() < 0.55 ? ['put', randInt(rng, 1, 4), randInt(rng, 1, 9)] : ['get', randInt(rng, 1, 4)])) }),
  format: (i) => `cap ${i.cap}: ${i.ops.map((o) => o.join(' ')).join(', ')}`,
  run({ cap, ops }, rec) {
    const list: [number, number][] = []; // front = most recent
    const gets: number[] = [];
    const view = (marks: Record<number, Mark> = {}) => [
      listP(list.map(([k, v]) => `${k}:${v}`), marks, list.length ? [{ name: 'MRU', index: 0 }, ...(list.length > 1 ? [{ name: 'LRU', index: list.length - 1 }] : [])] : [], `Newest on the left, oldest on the right (capacity ${cap}, key:value)`),
      itemsP('Lookup table: keys we hold', list.map(([k]) => k).sort((a, b) => a - b)),
    ];
    rec.frame({ line: 'init', note: `An empty cache that holds ${cap} item${cap === 1 ? '' : 's'}. The lookup table finds an item instantly; the list keeps them in order of use, newest first, oldest last.`, panels: view(), vars: { cap } });
    for (const op of ops) {
      const idx = list.findIndex(([k]) => k === op[1]);
      if (op[0] === 'get') {
        rec.compare();
        if (idx < 0) { gets.push(-1); rec.frame({ line: 'get', note: `Asked for ${op[1]}, but it is not in the cache (a miss), so nothing changes.`, panels: view(), vars: { key: op[1], result: -1 } }); continue; }
        const [e] = list.splice(idx, 1); list.unshift(e); rec.write(); gets.push(e[1]);
        rec.frame({ line: 'get', note: `Found ${op[1]} (value ${e[1]}). Since it was just used, it moves to the front as the most recently used.`, panels: view({ 0: 'found' }), vars: { key: op[1], result: e[1] } });
      } else if (idx >= 0) {
        list.splice(idx, 1); list.unshift([op[1], op[2]!]); rec.write();
        rec.frame({ line: 'update', note: `${op[1]} is already stored, so we just update it and move it to the front. No room needed.`, panels: view({ 0: 'active' }), vars: { key: op[1], value: op[2]! } });
      } else {
        list.unshift([op[1], op[2]!]); rec.write();
        rec.frame({ line: 'insert', note: `${op[1]} is new. It goes at the front as the most recently used.`, panels: view({ 0: 'active' }), vars: { key: op[1], value: op[2]! } });
        if (list.length > cap) {
          const last = list.length - 1;
          const gone = list[last];
          rec.frame({ line: 'evict', note: `Too many items (${list.length} but room for ${cap}). We drop the one unused for the longest: ${gone[0]}, at the back of the list.`, panels: view({ [last]: 'swap' }), vars: { evicted: gone[0] } });
          list.pop();
          rec.frame({ line: 'evict', note: `${gone[0]} is gone from both the list and the lookup table.`, panels: view(), vars: { size: list.length } });
        }
      }
    }
    rec.frame({ line: 'done', note: `Done. The cache keeps ${list.length} item${list.length === 1 ? '' : 's'}, newest to oldest: ${list.map(([k]) => k).join(', ') || 'empty'}. Every step was a quick move, never a search.`, panels: view(), vars: { size: list.length } });
    return { gets, order: list.map(([k, v]) => `${k}:${v}`) };
  },
  reference({ cap, ops }) {
    const m = new Map<number, number>();
    const gets: number[] = [];
    for (const [t, k, v] of ops) {
      if (t === 'get') { if (!m.has(k)) gets.push(-1); else { const x = m.get(k)!; m.delete(k); m.set(k, x); gets.push(x); } }
      else { m.delete(k); m.set(k, v!); if (m.size > cap) m.delete(m.keys().next().value!); }
    }
    return { gets, order: [...m.entries()].reverse().map(([k, v]) => `${k}:${v}`) };
  },
};
