import type { AlgoDef, Mark, TreeNode } from '../engine/types';
import { randInt } from '../engine/record';
import { arrP, randArr } from './viz';

type Op = { t: 'q'; l: number; r: number } | { t: 'u'; i: number; v: number };
const opStr = (o: Op) => (o.t === 'q' ? `sum(${o.l}..${o.r})` : `a[${o.i}]=${o.v}`);

// ---------- Segment tree ----------
interface SN { lo: number; hi: number; sum: number; l: SN | null; r: SN | null }
const sid = (n: SN) => `${n.lo}_${n.hi}`;
export const segment: AlgoDef<{ a: number[]; ops: Op[] }> = {
  id: 'tree-segment',
  title: 'Segment Tree: Range Sum and Point Update',
  summary: 'A binary tree where each node stores the sum of a range of the array; range queries combine O(log n) nodes and a point update fixes one root-to-leaf path.',
  intuition: 'Any range can be cut into a few pre-computed blocks if the blocks are halves, quarters, and so on. A query descends: a node fully inside the query contributes its stored sum at once, a node fully outside contributes nothing, and only partial overlaps split further, and there are at most two of those per level. An update changes one leaf and recomputes the sums of its ancestors.',
  invariant: 'Every node stores the sum of its range, which always equals left.sum + right.sum, and a query returns the sum of the intersection of its range with the query range.',
  traps: [
    'Three cases per node: disjoint (return 0), fully covered (return the stored sum), partial (recurse both sides). Missing the covered shortcut makes queries O(n).',
    'Use inclusive bounds consistently; mid = floor((lo + hi) / 2), children are [lo, mid] and [mid + 1, hi].',
    'An array-backed tree needs about 4n slots, not 2n, when n is not a power of two.',
    'Range updates need lazy propagation; the point update shown here is the simple case.',
  ],
  variations: ['Min, max or gcd instead of sum (any associative operation).', 'Lazy propagation for range add and range sum.', 'Fenwick tree is a smaller, faster structure for prefix sums with updates.'],
  problems: [{ n: 307, title: 'Range Sum Query - Mutable' }, { n: 315, title: 'Count of Smaller Numbers After Self' }, { n: 218, title: 'The Skyline Problem' }],
  complexity: { time: 'O(n) build, O(log n) per query or update', space: 'O(n)', why: 'The tree has height log n; a query touches at most 4 nodes per level and an update touches one node per level.' },
  code: [
    { key: 'build', text: 'build(lo, hi): if (lo === hi) sum = a[lo]; else sum = build(lo, mid) + build(mid + 1, hi);' },
    { key: 'disjoint', text: 'query(node, l, r): if (node.hi < l || node.lo > r) return 0;   // outside' },
    { key: 'cover', text: '  if (l <= node.lo && node.hi <= r) return node.sum;           // fully inside' },
    { key: 'split', text: '  return query(node.left, l, r) + query(node.right, l, r);     // partial overlap' },
    { key: 'update', text: 'update(node, i, v): descend to leaf i, set it, then node.sum = left.sum + right.sum on the way up' },
    { key: 'done', text: 'return answers;' },
  ],
  presets: [
    { label: 'Queries and an update', input: { a: [2, 1, 5, 3, 4], ops: [{ t: 'q', l: 1, r: 3 }, { t: 'u', i: 2, v: 10 }, { t: 'q', l: 1, r: 3 }] } },
    { label: 'Whole range', input: { a: [1, 2, 3, 4], ops: [{ t: 'q', l: 0, r: 3 }] } },
    { label: 'Single element', input: { a: [7], ops: [{ t: 'q', l: 0, r: 0 }, { t: 'u', i: 0, v: 9 }, { t: 'q', l: 0, r: 0 }] } },
  ],
  random: (rng) => {
    const a = randArr(rng, 1, 6, 0, 9);
    const ops: Op[] = Array.from({ length: randInt(rng, 1, 3) }, () => {
      if (rng() < 0.4) return { t: 'u' as const, i: randInt(rng, 0, a.length - 1), v: randInt(rng, 0, 9) };
      const l = randInt(rng, 0, a.length - 1);
      return { t: 'q' as const, l, r: randInt(rng, l, a.length - 1) };
    });
    return { a, ops };
  },
  format: (i) => `${i.a.join(' ')} | ${i.ops.map(opStr).join(', ')}`,
  run({ a, ops }, rec) {
    const marks: Record<string, Mark> = {};
    const tags: Record<string, string> = {};
    const build = (lo: number, hi: number): SN => {
      if (lo === hi) return { lo, hi, sum: a[lo], l: null, r: null };
      const m = (lo + hi) >> 1;
      const l = build(lo, m), r = build(m + 1, hi);
      return { lo, hi, sum: l.sum + r.sum, l, r };
    };
    const root = build(0, a.length - 1);
    const panel = (title: string) => {
      const nodes: TreeNode[] = [];
      const go = (n: SN) => { nodes.push({ id: sid(n), label: n.sum, kids: [n.l ? sid(n.l) : null, n.r ? sid(n.r) : null] }); tags[sid(n)] = `[${n.lo}..${n.hi}]`; if (n.l) go(n.l); if (n.r) go(n.r); };
      go(root);
      return { kind: 'tree' as const, title, root: sid(root), nodes, marks: { ...marks }, tags: { ...tags } };
    };
    const view = (title = 'Node value = sum of its range (tag)', hi: number[] = []) => [panel(title), arrP(a, Object.fromEntries(hi.map((i) => [i, 'active' as Mark])), [], 'Array')];
    rec.frame({ line: 'build', note: `Built bottom-up: each leaf holds one array value and each parent holds the sum of its two children, so the root holds the total ${root.sum}.`, panels: view(), vars: { total: root.sum } });
    const answers: number[] = [];
    for (const op of ops) {
      Object.keys(marks).forEach((k) => delete marks[k]);
      if (op.t === 'q') {
        let acc = 0;
        const q = (n: SN): number => {
          const id = sid(n);
          rec.compare();
          if (n.hi < op.l || n.lo > op.r) { marks[id] = 'dim'; rec.frame({ line: 'disjoint', note: `[${n.lo}..${n.hi}] does not overlap [${op.l}..${op.r}]: contributes 0, no need to look inside.`, panels: view(`Query ${op.l}..${op.r}`, range(op.l, op.r)), vars: { acc } }); return 0; }
          if (op.l <= n.lo && n.hi <= op.r) { marks[id] = 'found'; acc += n.sum; rec.frame({ line: 'cover', note: `[${n.lo}..${n.hi}] lies entirely inside the query, so its stored sum ${n.sum} is used directly without descending. Running total ${acc}.`, panels: view(`Query ${op.l}..${op.r}`, range(op.l, op.r)), vars: { acc } }); return n.sum; }
          marks[id] = 'active';
          rec.frame({ line: 'split', note: `[${n.lo}..${n.hi}] overlaps the query only partly, so ask both halves.`, panels: view(`Query ${op.l}..${op.r}`, range(op.l, op.r)), vars: { acc } });
          const s = q(n.l!) + q(n.r!);
          marks[id] = 'visited';
          return s;
        };
        const res = q(root);
        answers.push(res);
        rec.frame({ line: 'done', note: `sum(${op.l}..${op.r}) = ${res}, assembled from the green blocks only.`, panels: view(`Query ${op.l}..${op.r}`, range(op.l, op.r)), vars: { answer: res } });
      } else {
        a[op.i] = op.v;
        const path: SN[] = [];
        const up = (n: SN) => {
          path.push(n);
          marks[sid(n)] = 'active';
          if (n.lo === n.hi) { n.sum = op.v; rec.write(); rec.frame({ line: 'update', note: `Reached leaf ${op.i}: set it to ${op.v}.`, panels: view(`Update a[${op.i}] = ${op.v}`, [op.i]), vars: { i: op.i } }); }
          else {
            rec.frame({ line: 'update', note: `Index ${op.i} is in [${n.lo}..${n.hi}]: go to the half that contains it.`, panels: view(`Update a[${op.i}] = ${op.v}`, [op.i]), vars: { i: op.i } });
            up(op.i <= ((n.lo + n.hi) >> 1) ? n.l! : n.r!);
            n.sum = n.l!.sum + n.r!.sum; rec.write();
            marks[sid(n)] = 'swap';
            rec.frame({ line: 'update', note: `Coming back up: recompute [${n.lo}..${n.hi}] = ${n.l!.sum} + ${n.r!.sum} = ${n.sum}. Only the ancestors of the changed leaf can be stale.`, panels: view(`Update a[${op.i}] = ${op.v}`, [op.i]), vars: { sum: n.sum } });
          }
        };
        up(root);
      }
    }
    return answers;
    function range(l: number, r: number) { return Array.from({ length: r - l + 1 }, (_, k) => l + k); }
  },
  reference({ a, ops }) {
    const b = [...a];
    const out: number[] = [];
    for (const o of ops) { if (o.t === 'u') b[o.i] = o.v; else { let s = 0; for (let i = o.l; i <= o.r; i++) s += b[i]; out.push(s); } }
    return out;
  },
};

// ---------- Fenwick tree ----------
type FOp = { t: 'q'; i: number } | { t: 'u'; i: number; d: number };
const fStr = (o: FOp) => (o.t === 'q' ? `prefix(${o.i})` : `add(${o.i}, ${o.d})`);
export const fenwick: AlgoDef<{ a: number[]; ops: FOp[] }> = {
  id: 'tree-fenwick',
  title: 'Fenwick Tree (Binary Indexed Tree)',
  summary: 'An array of partial sums where index i is responsible for the last lowbit(i) elements ending at i; prefix sums and point updates both take O(log n) by jumping with i += lowbit(i) and i -= lowbit(i).',
  intuition: 'Write the prefix length in binary: 6 = 110 = 4 + 2, so the prefix of 6 elements is the block of 4 ending at 4 plus the block of 2 ending at 6. tree[i] stores exactly the block of size lowbit(i) that ends at i, so a query strips the lowest set bit each step. An update must reach every block that contains the changed index, which is found by adding the lowest set bit.',
  invariant: 'tree[i] equals the sum of a[i - lowbit(i) + 1 .. i] (1-indexed), where lowbit(i) = i & -i.',
  traps: [
    'It is 1-indexed: index 0 would loop forever, because 0 & -0 is 0.',
    'Query moves down (i -= i & -i); update moves up (i += i & -i). Mixing them up gives wrong sums or an infinite loop.',
    'Updating with a new value means adding (new - old), so keep the original array too.',
    'A range sum is prefix(r) - prefix(l - 1).',
  ],
  variations: ['Range sum = prefix(r) - prefix(l - 1).', 'Range update with point query using a difference array.', '2D Fenwick for matrices; counting inversions with coordinate compression.'],
  problems: [{ n: 307, title: 'Range Sum Query - Mutable' }, { n: 315, title: 'Count of Smaller Numbers After Self' }, { n: 493, title: 'Reverse Pairs' }],
  complexity: { time: 'O(n) build, O(log n) per query or update', space: 'O(n)', why: 'Each step clears or adds a bit, so at most log2(n) steps; the structure is a single array of n + 1 numbers.' },
  code: [
    { key: 'build', text: 'for (i = 1; i <= n; i++) { tree[i] += a[i]; j = i + (i & -i); if (j <= n) tree[j] += tree[i]; }' },
    { key: 'query', text: 'prefix(i): sum = 0; while (i > 0) { sum += tree[i]; i -= i & -i; }' },
    { key: 'update', text: 'add(i, d): while (i <= n) { tree[i] += d; i += i & -i; }' },
    { key: 'done', text: 'return answers;' },
  ],
  presets: [
    { label: 'Prefix and update', input: { a: [3, 2, -1, 6, 5, 4, -3], ops: [{ t: 'q', i: 6 }, { t: 'u', i: 3, d: 5 }, { t: 'q', i: 6 }] } },
    { label: 'Power of two length', input: { a: [1, 2, 3, 4], ops: [{ t: 'q', i: 4 }, { t: 'q', i: 3 }] } },
    { label: 'Single element', input: { a: [5], ops: [{ t: 'q', i: 1 }, { t: 'u', i: 1, d: 2 }, { t: 'q', i: 1 }] } },
  ],
  random: (rng) => {
    const a = randArr(rng, 1, 8, -5, 9);
    const ops: FOp[] = Array.from({ length: randInt(rng, 1, 3) }, () => (rng() < 0.4 ? { t: 'u' as const, i: randInt(rng, 1, a.length), d: randInt(rng, -4, 4) } : { t: 'q' as const, i: randInt(rng, 1, a.length) }));
    return { a, ops };
  },
  format: (i) => `${i.a.join(' ')} | ${i.ops.map(fStr).join(', ')}`,
  run({ a, ops }, rec) {
    const n = a.length;
    const tree: number[] = new Array(n + 1).fill(0);
    const low = (i: number) => i & -i;
    const bin = (i: number) => i.toString(2);
    const cover = (i: number) => `(${i - low(i)}, ${i}]`;
    const view = (hi: Record<number, Mark> = {}, title = 'tree[i] covers the block shown below it') => [
      arrP(a, {}, [], 'Original array (positions 1 to n)'),
      arrP(tree.slice(1), Object.fromEntries(Object.entries(hi).map(([k, m]) => [Number(k) - 1, m])), [], title),
      arrP(Array.from({ length: n }, (_, k) => cover(k + 1)), {}, [], 'Block covered by tree[i] (positions, i - lowbit(i) < p <= i)'),
    ];
    for (let i = 1; i <= n; i++) {
      tree[i] += a[i - 1];
      const j = i + low(i);
      if (j <= n) tree[j] += tree[i];
      rec.write();
      rec.frame({ line: 'build', note: `Add a[${i}] = ${a[i - 1]} into tree[${i}]${j <= n ? `, then push tree[${i}] = ${tree[i]} to its parent block tree[${j}] (${i} + lowbit ${low(i)})` : ' (no parent block inside the array)'}. Linear-time build.`, panels: view({ [i]: 'active', ...(j <= n ? { [j]: 'compare' as Mark } : {}) }, 'Building tree[]'), vars: { i, parent: j <= n ? j : 'none' } });
    }
    const answers: number[] = [];
    const cur = [...a];
    for (const op of ops) {
      if (op.t === 'q') {
        let s = 0, i = op.i;
        const used: Record<number, Mark> = {};
        rec.frame({ line: 'query', note: `prefix(${op.i}): ${op.i} is ${bin(op.i)} in binary. Each step adds the block ending at i, then removes the lowest set bit.`, panels: view({}, `Query prefix(${op.i})`), vars: { i } });
        while (i > 0) {
          s += tree[i]; used[i] = 'found';
          rec.compare();
          rec.frame({ line: 'query', note: `Take tree[${i}] = ${tree[i]} (block ${cover(i)}). Running sum ${s}. Next i = ${i} - ${low(i)} = ${i - low(i)}.`, panels: view({ ...used, [i]: 'active' }, `Query prefix(${op.i})`), vars: { i, sum: s } });
          i -= low(i);
        }
        answers.push(s);
        rec.frame({ line: 'done', note: `i reached 0: prefix(${op.i}) = ${s}, from only ${Object.keys(used).length} block${Object.keys(used).length === 1 ? '' : 's'}.`, panels: view(used, `Query prefix(${op.i})`), vars: { answer: s } });
      } else {
        cur[op.i - 1] += op.d; a[op.i - 1] += op.d;
        let i = op.i;
        const used: Record<number, Mark> = {};
        while (i <= n) {
          tree[i] += op.d; used[i] = 'swap'; rec.write();
          rec.frame({ line: 'update', note: `Block ${cover(i)} contains position ${op.i}, so add ${op.d} to tree[${i}] (now ${tree[i]}). Next i = ${i} + ${low(i)} = ${i + low(i)}.`, panels: view({ ...used, [i]: 'active' }, `Update add(${op.i}, ${op.d})`), vars: { i, d: op.d } });
          i += low(i);
        }
      }
    }
    return answers;
  },
  reference({ a, ops }) {
    const b = [...a];
    const out: number[] = [];
    for (const o of ops) { if (o.t === 'u') b[o.i - 1] += o.d; else out.push(b.slice(0, o.i).reduce((x, y) => x + y, 0)); }
    return out;
  },
};
