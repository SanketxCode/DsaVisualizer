import type { AlgoDef, Mark, TreeNode } from '../engine/types';
import { randInt } from '../engine/record';
import { distinctVals, fromLevel, itemsP, randTree, toLevel, treeP } from './viz';
import type { BT, Lv } from './viz';

const lv = (t: Lv) => t.map((x) => (x === null ? 'null' : x)).join(' ');
const parseLv = (text: string): { t: Lv } | null => {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length > 15) return null;
  const t: Lv = [];
  for (const p of parts) { if (p === 'null') t.push(null); else { const n = Number(p); if (!Number.isInteger(n) || n < -99 || n > 999) return null; t.push(n); } }
  return t.length === 0 || t[0] !== null ? { t } : null;
};
const vals = (r: BT | null): number[] => (r ? [...vals(r.l), r.v, ...vals(r.r)] : []);
const randLevel = (rng: () => number, lo: number, hi: number, distinct: boolean): Lv => {
  const n = randInt(rng, 1, 7);
  const pool = distinct ? distinctVals(rng, n, 1, 20) : [];
  return toLevel(randTree(rng, n, (i) => (distinct ? pool[i] : randInt(rng, lo, hi))));
};
const bstInsert = (root: BT | null, v: number): BT => {
  const node: BT = { v, l: null, r: null, id: 'v' + v };
  if (!root) return node;
  let c = root;
  for (;;) { if (v < c.v) { if (!c.l) { c.l = node; break; } c = c.l; } else if (v > c.v) { if (!c.r) { c.r = node; break; } c = c.r; } else break; }
  return root;
};

// ---------- Traversals ----------
type Trav = { pre: number[]; in: number[]; post: number[]; level: number[] };
export const traversals: AlgoDef<{ t: Lv }> = {
  id: 'tree-traversals',
  layout: 'columns',
  title: 'Tree Traversals',
  summary: 'Preorder, inorder and postorder differ only in when you visit the node relative to its two subtrees; level order uses a queue instead of recursion.',
  intuition: 'All three depth-first orders walk the same route around the tree. The only difference is when a node is written down: the first time we arrive (preorder), after its left side (inorder), or when we leave it for the last time (postorder). Level order uses a waiting line instead, so it goes row by row.',
  invariant: 'In the recursion, the call stack holds exactly the path from the root to the current node; in level order, the queue holds one frontier of nodes at depths d and d + 1.',
  traps: [
    'Inorder on a BST gives sorted order, which is why it is used for validation and kth smallest.',
    'Postorder is the right order whenever a node needs its children results first (height, delete tree, expression evaluation).',
    'Level order needs the queue size at the start of each level if you must group results per level.',
    'Recursion depth equals tree height; a skewed tree of 10^5 nodes overflows the stack, so know the iterative versions.',
  ],
  variations: ['Iterative DFS with an explicit stack.', 'Morris traversal gives O(1) extra space.', 'Zigzag level order alternates direction per level.'],
  problems: [{ n: 144, title: 'Binary Tree Preorder Traversal' }, { n: 94, title: 'Binary Tree Inorder Traversal' }, { n: 145, title: 'Binary Tree Postorder Traversal' }, { n: 102, title: 'Binary Tree Level Order Traversal' }],
  complexity: { time: 'O(n)', space: 'O(h) for DFS, O(w) for level order', why: 'Every node is visited once; space is the stack depth h or the widest level w.' },
  code: [
    { key: 'pre', text: 'preorder: visit(node); pre(node.left); pre(node.right);' },
    { key: 'in', text: 'inorder: in(node.left); visit(node); in(node.right);' },
    { key: 'post', text: 'postorder: post(node.left); post(node.right); visit(node);' },
    { key: 'level', text: 'level order: queue = [root]; while (queue) { node = queue.shift(); visit(node); push children }' },
    { key: 'done', text: 'return all four orders;' },
  ],
  presets: [
    { label: 'Complete tree', input: { t: [1, 2, 3, 4, 5, 6, 7] } },
    { label: 'Left skewed', input: { t: [3, 2, null, 1] } },
    { label: 'Single node', input: { t: [5] } },
    { label: 'Empty tree', input: { t: [] } },
  ],
  random: (rng) => ({ t: randLevel(rng, 1, 9, true) }),
  format: (i) => lv(i.t),
  parse: parseLv,
  run({ t }, rec) {
    const root = fromLevel(t);
    const done: Record<string, Mark> = {};
    const out: number[] = [];
    const stack: number[] = [];
    const view = (cur: BT | null, title: string) => [treeP(root, { ...done, ...(cur ? { [cur.id]: 'active' as Mark } : {}) }, {}, title), itemsP('Order produced so far', out), itemsP('Nodes we are inside / waiting', [...stack], 'stack')];
    const visit = (n: BT, line: string, what: string, title: string) => { out.push(n.v); done[n.id] = 'done'; rec.frame({ line, note: `${n.v}: ${what}`, panels: view(n, title), vars: { node: n.v, visited: out.length } }); };
    const res: Trav = { pre: [], in: [], post: [], level: [] };
    const dfs = (kind: 'pre' | 'in' | 'post', title: string) => {
      const go = (n: BT | null) => {
        if (!n) return;
        stack.push(n.v);
        if (kind === 'pre') visit(n, 'pre', 'Preorder writes a node down the moment we arrive, before looking at either side. So every parent comes before its children.', title);
        go(n.l);
        if (kind === 'in') visit(n, 'in', 'The whole left side is done and the right side has not started, so we write the node now. In a search tree this gives sorted order.', title);
        go(n.r);
        if (kind === 'post') visit(n, 'post', 'Both sides are finished, so we write the node last. Every child comes before its parent, like deleting a folder after its contents.', title);
        stack.pop();
      };
      for (const k of Object.keys(done)) delete done[k];
      out.length = 0;
      rec.frame({ line: kind, note: root ? `Walking the tree for ${kind}order, beginning at the root.` : `The tree is empty, so ${kind}order has nothing to visit.`, panels: view(null, title), vars: {} });
      go(root);
      res[kind] = [...out];
    };
    dfs('pre', 'Preorder: node, left, right');
    dfs('in', 'Inorder: left, node, right');
    dfs('post', 'Postorder: left, right, node');
    for (const k of Object.keys(done)) delete done[k];
    out.length = 0;
    const q: BT[] = root ? [root] : [];
    rec.frame({ line: 'level', note: 'Level order uses a waiting line instead: the top row first, then the next row, and so on.', panels: view(null, 'Level order'), vars: {} });
    while (q.length) {
      const n = q.shift()!;
      stack.length = 0; stack.push(...q.map((x) => x.v));
      if (n.l) q.push(n.l);
      if (n.r) q.push(n.r);
      stack.length = 0; stack.push(...q.map((x) => x.v));
      visit(n, 'level', 'it was first in line. Its children join the back, behind this row, so a whole row finishes before the next starts.', 'Level order');
    }
    res.level = [...out];
    rec.frame({ line: 'done', note: 'Same tree, four different orders. Depth-first ones differ only in when a node is written; level order goes row by row.', panels: [itemsP('Preorder', res.pre), itemsP('Inorder', res.in), itemsP('Postorder', res.post), itemsP('Level order', res.level)], vars: {} });
    return res;
  },
  reference(input) {
    const root = fromLevel(input.t);
    const pre: number[] = [], inn: number[] = [], post: number[] = [], level: number[] = [];
    const s: BT[] = root ? [root] : [];
    while (s.length) { const n = s.pop()!; pre.push(n.v); if (n.r) s.push(n.r); if (n.l) s.push(n.l); }
    const s2: BT[] = []; let c = root;
    while (c || s2.length) { while (c) { s2.push(c); c = c.l; } const n = s2.pop()!; inn.push(n.v); c = n.r; }
    const s3: BT[] = root ? [root] : [];
    while (s3.length) { const n = s3.pop()!; post.unshift(n.v); if (n.l) s3.push(n.l); if (n.r) s3.push(n.r); }
    const q: BT[] = root ? [root] : [];
    for (let i = 0; i < q.length; i++) { level.push(q[i].v); if (q[i].l) q.push(q[i].l!); if (q[i].r) q.push(q[i].r!); }
    return { pre, in: inn, post, level };
  },
};

// ---------- BST insert / search / delete ----------
type BOp = [string, number];
interface BstIn { vals: number[]; ops: BOp[] }
export const bstOps: AlgoDef<BstIn> = {
  id: 'tree-bst-ops',
  title: 'BST: Insert, Search, Delete',
  summary: 'In a binary search tree every left value is smaller and every right value is larger, so each operation follows one root-to-leaf path. Delete has three cases.',
  intuition: 'At every node one comparison lets us throw away half of what is left: smaller goes left, bigger goes right. To delete a node with two children we replace it by the next bigger value (the smallest on its right), which keeps everything in order.',
  invariant: 'For every node, all values in its left subtree are smaller and all values in its right subtree are larger.',
  traps: [
    'Delete with two children: copy the successor value up, then delete the successor from the right subtree (not the original node again).',
    'Delete with one child: link the parent to that child; with no children: set the parent link to null. Remember to handle deleting the root.',
    'Worst-case height is n when values arrive sorted, so operations degrade to O(n); that is why balanced trees (AVL, red-black) exist.',
    'Decide how duplicates are handled before coding; this visualiser ignores inserts of existing values.',
  ],
  variations: ['Use the inorder predecessor instead of the successor.', 'Kth smallest via inorder traversal or subtree sizes.', 'Balanced versions: AVL rotations.'],
  problems: [{ n: 700, title: 'Search in a Binary Search Tree' }, { n: 701, title: 'Insert into a Binary Search Tree' }, { n: 450, title: 'Delete Node in a BST' }],
  complexity: { time: 'O(h) per operation (O(log n) balanced, O(n) skewed)', space: 'O(1) iterative', why: 'Each step moves one level down and a root-to-leaf path has h nodes.' },
  code: [
    { key: 'init', text: 'build the tree by inserting the starting values' },
    { key: 'walk', text: 'while (cur) { if (x === cur.val) found; else cur = x < cur.val ? cur.left : cur.right; }' },
    { key: 'insert', text: 'attach a new leaf where the walk fell off the tree' },
    { key: 'leaf', text: 'delete, no children: parent link = null' },
    { key: 'one', text: 'delete, one child: parent link = that child' },
    { key: 'two', text: 'delete, two children: val = min(right subtree); delete that min node' },
    { key: 'done', text: 'return inorder values (sorted)' },
  ],
  presets: [
    { label: 'All three cases', input: { vals: [5, 3, 8, 2, 4, 7, 9], ops: [['search', 4], ['insert', 6], ['delete', 3], ['delete', 5]] } },
    { label: 'Search miss', input: { vals: [4, 2, 6], ops: [['search', 5]] } },
    { label: 'Delete the only node', input: { vals: [1], ops: [['delete', 1], ['insert', 3]] } },
    { label: 'Skewed: no benefit from the tree', input: { vals: [1, 2, 3, 4], ops: [['search', 4]] } },
  ],
  random: (rng) => ({ vals: distinctVals(rng, randInt(rng, 1, 6), 1, 9), ops: Array.from({ length: randInt(rng, 1, 4) }, (): BOp => [['insert', 'search', 'delete'][randInt(rng, 0, 2)], randInt(rng, 1, 9)]) }),
  format: (i) => `${i.vals.join(' ')} | ${i.ops.map((o) => o.join(' ')).join(', ')}`,
  run({ vals: init, ops }, rec) {
    let root: BT | null = null;
    for (const v of init) root = bstInsert(root, v);
    const found: boolean[] = [];
    const view = (marks: Record<string, Mark> = {}) => [treeP(root, marks, {}, 'Binary search tree'), itemsP('Inorder (always sorted)', vals(root))];
    rec.frame({ line: 'init', note: `Built by inserting ${init.join(', ')} in that order. Inorder reads ascending because of the BST property.`, panels: view(), vars: { size: init.length } });
    for (const [op, x] of ops) {
      let parent: BT | null = null, cur = root, side: 'l' | 'r' | null = null;
      const trail: Record<string, Mark> = {};
      while (cur && cur.v !== x) {
        rec.compare();
        trail[cur.id] = 'visited';
        rec.frame({ line: 'walk', note: `Looking for ${x}: it is ${x < cur.v ? 'smaller' : 'bigger'} than ${cur.v}, so it can only be on the ${x < cur.v ? 'left' : 'right'}. The whole ${x < cur.v ? 'right' : 'left'} side is ruled out.`, panels: view({ ...trail, [cur.id]: 'active' }), vars: { x, node: cur.v } });
        parent = cur; side = x < cur.v ? 'l' : 'r'; cur = cur[side];
      }
      if (op === 'search') {
        found.push(!!cur);
        rec.frame({ line: 'walk', note: cur ? `Found ${x}, without looking at the parts we ruled out.` : `We walked off the bottom, so ${x} is not in the tree.`, panels: view(cur ? { ...trail, [cur.id]: 'found' } : trail), vars: { x, found: !!cur } });
      } else if (op === 'insert') {
        if (cur) { rec.frame({ line: 'walk', note: `${x} is already in the tree; inserting duplicates is ignored here.`, panels: view({ ...trail, [cur.id]: 'found' }), vars: { x } }); continue; }
        const nn: BT = { v: x, l: null, r: null, id: 'v' + x };
        if (parent && side) parent[side] = nn; else root = nn;
        rec.write();
        rec.frame({ line: 'insert', note: `The search ended at an empty spot, which is exactly where ${x} belongs. It becomes a new leaf.`, panels: view({ [nn.id]: 'found' }), vars: { x } });
      } else {
        if (!cur) { rec.frame({ line: 'walk', note: `${x} is not in the tree, so there is nothing to delete.`, panels: view(trail), vars: { x } }); continue; }
        const set = (n: BT | null) => { if (parent && side) parent[side] = n; else root = n; };
        if (!cur.l && !cur.r) { rec.frame({ line: 'leaf', note: `${x} has no children, so it can simply be removed.`, panels: view({ [cur.id]: 'swap' }), vars: { x } }); set(null); }
        else if (!cur.l || !cur.r) { const child = (cur.l ?? cur.r)!; rec.frame({ line: 'one', note: `${x} has one child (${child.v}), which simply takes its place.`, panels: view({ [cur.id]: 'swap', [child.id]: 'compare' }), vars: { x } }); set(child); }
        else {
          let sp: BT = cur, s = cur.r;
          rec.frame({ line: 'two', note: `${x} has two children, so we cannot just remove it. We need the next bigger value: the smallest one on its right side.`, panels: view({ [cur.id]: 'swap' }), vars: { x } });
          while (s.l) { rec.compare(); rec.frame({ line: 'two', note: `${s.v} still has something smaller to its left, so keep going left.`, panels: view({ [cur.id]: 'swap', [s.id]: 'compare' }), vars: { x } }); sp = s; s = s.l; }
          rec.frame({ line: 'two', note: `${s.v} is the next bigger value. It takes ${x}'s place, and its old spot is removed, so the order is still correct.`, panels: view({ [cur.id]: 'swap', [s.id]: 'found' }), vars: { x, successor: s.v } });
          if (sp === cur) cur.r = s.r; else sp.l = s.r;
          cur.v = s.v; cur.id = 'v' + s.v;
        }
        rec.write();
        rec.frame({ line: 'done', note: `${x} is gone and everything is still in order: smaller on the left, bigger on the right.`, panels: view(), vars: { x } });
      }
    }
    rec.frame({ line: 'done', note: `All operations done. The tree now holds ${vals(root).length} values; each lookup only follows one path from the top.`, panels: view(), vars: { size: vals(root).length } });
    return { sorted: vals(root), found };
  },
  reference({ vals: init, ops }) {
    const s = new Set(init);
    const found: boolean[] = [];
    for (const [op, x] of ops) { if (op === 'insert') s.add(x); else if (op === 'delete') s.delete(x); else found.push(s.has(x)); }
    return { sorted: [...s].sort((a, b) => a - b), found };
  },
};

// ---------- Height and diameter ----------
export const heightDiameter: AlgoDef<{ t: Lv }> = {
  id: 'tree-height-diameter',
  layout: 'columns',
  title: 'Height and Diameter',
  summary: 'One postorder pass: each node computes its height from its children and, at the same time, checks whether the longest path bending at that node is a new best.',
  intuition: 'The longest path in a tree bends at exactly one node (its highest point). Through a node the path is left height + right height. So while returning heights upward, update a global best with lh + rh.',
  invariant: 'When a node returns, its value is the height of its subtree, and best is the largest lh + rh over all nodes finished so far.',
  traps: [
    'The diameter does not have to pass through the root; check every node.',
    'Be precise about units: diameter in edges is lh + rh; in nodes it is lh + rh + 1 (heights counted in nodes).',
    'Recomputing height inside a loop over all nodes is O(n^2); return the height and update the diameter in the same pass.',
    'Empty tree: height 0 and diameter 0, handle null first.',
  ],
  variations: ['Maximum path sum replaces heights by gain values (and ignores negatives).', 'Balanced binary tree check returns -1 for unbalanced.', 'N-ary tree diameter uses the two largest child heights.'],
  problems: [{ n: 104, title: 'Maximum Depth of Binary Tree' }, { n: 543, title: 'Diameter of Binary Tree' }, { n: 110, title: 'Balanced Binary Tree' }, { n: 124, title: 'Binary Tree Maximum Path Sum' }],
  complexity: { time: 'O(n)', space: 'O(h)', why: 'Each node is finished once and the recursion stack is as deep as the tree.' },
  code: [
    { key: 'base', text: 'if (!node) return 0;' },
    { key: 'kids', text: 'const lh = height(node.left), rh = height(node.right);' },
    { key: 'best', text: 'best = Math.max(best, lh + rh);   // path bending here, in edges' },
    { key: 'ret', text: 'return 1 + Math.max(lh, rh);' },
    { key: 'done', text: 'return { height, diameter: best };' },
  ],
  presets: [
    { label: 'What if the longest path skips the root?', input: { t: [1, 2, null, 3, 4, 5, null, 6, null, null, 7] } },
    { label: 'What if the tree is perfectly balanced?', input: { t: [1, 2, 3, 4, 5, 6, 7] } },
    { label: 'What if the tree is a single long chain?', input: { t: [1, 2, null, 3, null, 4, null, 5] } },
    { label: 'What if there is only one node?', input: { t: [1] } },
  ],
  random: (rng) => ({ t: randLevel(rng, 1, 9, false) }),
  format: (i) => lv(i.t),
  parse: parseLv,
  run({ t }, rec) {
    const root = fromLevel(t);
    let best = 0;
    let bestAt = '';
    let bestPath: string[] = [];
    const tags: Record<string, string> = {};
    const marks: Record<string, Mark> = {};
    const view = () => [
      treeP(root, marks, tags, 'The tree (green = longest path so far)'),
      itemsP('Longest path so far (steps)', [best], 'set'),
    ];
    rec.frame({ line: 'base', note: root ? 'Depths are worked out from the bottom up: a node can say how deep it is only after both of its sides have reported.' : 'An empty tree has no nodes and no path.', panels: view(), vars: { best } });
    const h = (n: BT | null): [number, string[]] => {
      if (!n) return [0, []];
      const [lh, lc] = h(n.l);
      const [rh, rc] = h(n.r);
      marks[n.id] = 'active';
      rec.compare();
      let improved = false;
      if (lh + rh > best || !bestPath.length) {
        improved = true;
        best = lh + rh;
        bestAt = String(n.v);
        bestPath = [...[...lc].reverse(), n.id, ...rc];
        for (const k of Object.keys(marks)) if (marks[k] === 'found') marks[k] = 'done';
        for (const id of bestPath) marks[id] = 'found';
      }
      rec.frame({ line: 'best', note: `Standing at ${n.v}: ${lh} step${lh === 1 ? '' : 's'} of depth on the left and ${rh} on the right. Joining the two makes a path of ${lh + rh} that bends here. ${improved ? 'That is the longest so far.' : `The longest so far is still ${best}.`}`, panels: view(), vars: { node: n.v, left: lh, right: rh, best } });
      tags[n.id] = `h=${1 + Math.max(lh, rh)}`;
      if (marks[n.id] !== 'found') marks[n.id] = 'done';
      const chain = lh >= rh ? [...lc, n.id] : [...rc, n.id];
      rec.frame({ line: 'ret', note: `${n.v} reports its depth upward: one more than its deeper side, which is ${1 + Math.max(lh, rh)}.`, panels: view(), vars: { node: n.v, height: 1 + Math.max(lh, rh) } });
      return [1 + Math.max(lh, rh), chain];
    };
    const [height] = h(root);
    rec.frame({ line: 'done', note: root ? `Takeaway: the longest path is ${best} steps (${best + 1} nodes) and it bends at ${bestAt}${bestAt === String(root.v) ? ', the root' : ', not at the root'}. The tree is ${height} levels deep. Every node was visited just once.` : 'Nothing to measure: height 0, longest path 0.', panels: view(), vars: { height, diameter: best } });
    return { height, diameter: best };
  },
  reference({ t }) {
    const root = fromLevel(t);
    if (!root) return { height: 0, diameter: 0 };
    const adj = new Map<string, string[]>();
    const add = (a: string, b: string) => { (adj.get(a) ?? adj.set(a, []).get(a)!).push(b); (adj.get(b) ?? adj.set(b, []).get(b)!).push(a); };
    adj.set(root.id, []);
    const st = [root];
    while (st.length) { const n = st.pop()!; for (const c of [n.l, n.r]) if (c) { add(n.id, c.id); st.push(c); } }
    const bfs = (s: string) => { const d = new Map([[s, 0]]); const q = [s]; for (let i = 0; i < q.length; i++) for (const m of adj.get(q[i])!) if (!d.has(m)) { d.set(m, d.get(q[i])! + 1); q.push(m); } const far = q[q.length - 1]; return { far, dist: d.get(far)!, d }; };
    const a = bfs(root.id);
    const b = bfs(a.far);
    return { height: Math.max(...a.d.values()) + 1, diameter: b.dist };
  },
};

// ---------- Lowest common ancestor ----------
interface LcaIn { t: Lv; p: number; q: number }
export const lca: AlgoDef<LcaIn> = {
  id: 'tree-lca',
  title: 'Lowest Common Ancestor',
  summary: 'Search both subtrees; the first node that receives a hit from the left and from the right (or is itself a target with a hit below) is the lowest common ancestor.',
  intuition: 'Each call answers "is p or q somewhere in my subtree?" by returning the node it found. If a node hears about one target from each side, it is the lowest point where the two paths meet.',
  invariant: 'A call returns null if neither p nor q is in its subtree, otherwise the first of them it met, or the LCA if both are below it.',
  traps: [
    'Return the node as soon as it equals p or q: if the other target is below it, this node is the LCA, and you need not look further.',
    'A node can be an ancestor of itself, so p being the ancestor of q is a valid answer.',
    'Both children returning non-null is the only case where the current node is a new answer; otherwise pass up whichever is non-null.',
    'In a BST you can do better: walk down comparing values with p and q, O(h) and no recursion.',
  ],
  variations: ['LCA in a BST using ordering.', 'With parent pointers: climb like the intersection of two linked lists.', 'Many queries: Euler tour plus sparse table, or binary lifting.'],
  problems: [{ n: 236, title: 'Lowest Common Ancestor of a Binary Tree' }, { n: 235, title: 'Lowest Common Ancestor of a Binary Search Tree' }],
  complexity: { time: 'O(n)', space: 'O(h)', why: 'Each node is visited at most once and the stack is as deep as the tree.' },
  code: [
    { key: 'base', text: 'if (!node || node === p || node === q) return node;' },
    { key: 'kids', text: 'const L = lca(node.left), R = lca(node.right);' },
    { key: 'both', text: 'if (L && R) return node;   // targets are on different sides' },
    { key: 'one', text: 'return L || R;' },
    { key: 'done', text: 'return result;' },
  ],
  presets: [
    { label: 'Different sides', input: { t: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 1 } },
    { label: 'One is the ancestor', input: { t: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 } },
    { label: 'Deep pair', input: { t: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 7, q: 4 } },
    { label: 'p equals q', input: { t: [1, 2, 3], p: 2, q: 2 } },
  ],
  random: (rng) => { const t = randLevel(rng, 1, 9, true); const v = t.filter((x): x is number => x !== null); return { t, p: v[randInt(rng, 0, v.length - 1)], q: v[randInt(rng, 0, v.length - 1)] }; },
  format: (i) => `${lv(i.t)} | ${i.p} ${i.q}`,
  run({ t, p, q }, rec) {
    const root = fromLevel(t)!;
    const marks: Record<string, Mark> = {};
    const tags: Record<string, string> = {};
    const mark = (n: BT) => { if (n.v === p || n.v === q) marks[n.id] = 'compare'; };
    const all: BT[] = [root]; for (let i = 0; i < all.length; i++) { const n = all[i]; if (n.l) all.push(n.l); if (n.r) all.push(n.r); }
    all.forEach(mark);
    const view = (title = `p = ${p}, q = ${q} (dashed). Returned values appear under nodes.`) => [treeP(root, marks, tags, title)];
    let answer = -1;
    const go = (n: BT | null): BT | null => {
      if (!n) return null;
      const keep = marks[n.id];
      marks[n.id] = 'active';
      if (n.v === p || n.v === q) {
        tags[n.id] = `\u2192${n.v}`; marks[n.id] = 'found';
        rec.frame({ line: 'base', note: `${n.v} is one of the two nodes we are looking for. We report it upward and stop: if the other is below, ${n.v} is the answer anyway.`, panels: view(), vars: { node: n.v } });
        return n;
      }
      rec.frame({ line: 'kids', note: `At ${n.v}: ask both sides whether they contain one of our two nodes.`, panels: view(), vars: { node: n.v } });
      const L = go(n.l), R = go(n.r);
      marks[n.id] = keep ?? 'visited';
      let ret: BT | null;
      if (L && R) { ret = n; marks[n.id] = 'found'; answer = n.v; rec.frame({ line: 'both', note: `One node was found on the left and one on the right, so their paths split here. ${n.v} is the lowest shared ancestor.`, panels: view(), vars: { node: n.v } }); }
      else { ret = L ?? R; rec.frame({ line: 'one', note: ret ? `Only one side found something, so we pass that news upward.` : `Neither side contains either node, so nothing to report.`, panels: view(), vars: { node: n.v } }); }
      tags[n.id] = ret ? `\u2192${ret.v}` : '\u2192null';
      return ret;
    };
    const r = go(root)!;
    if (answer < 0) answer = r.v;
    rec.frame({ line: 'done', note: `The lowest common ancestor of ${p} and ${q} is ${answer}: the lowest node that has both of them below it (or is one of them).`, panels: [treeP(root, { ...marks, ...Object.fromEntries(all.filter((n) => n.v === answer).map((n) => [n.id, 'found' as Mark])) }, tags, 'Answer')], vars: { answer } });
    return answer;
  },
  reference({ t, p, q }) {
    const root = fromLevel(t);
    const path = (n: BT | null, x: number, acc: number[]): number[] | null => { if (!n) return null; const a = [...acc, n.v]; if (n.v === x) return a; return path(n.l, x, a) ?? path(n.r, x, a); };
    const a = path(root, p, [])!, b = path(root, q, [])!;
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return a[i - 1];
  },
};

// ---------- Validate BST ----------
export const validateBst: AlgoDef<{ t: Lv }> = {
  id: 'tree-validate-bst',
  layout: 'columns',
  title: 'Validate Binary Search Tree',
  summary: 'Pass a (low, high) window down the tree; every node must lie strictly inside the window, and going left or right narrows it.',
  intuition: 'Checking a node only against its parent is not enough: a node deep in the right subtree must also exceed the ancestors above that parent. The window carries every ancestor constraint along.',
  invariant: 'When visiting a node, all of its ancestors tell us that its value must lie strictly between low and high.',
  traps: [
    'Comparing only with the direct parent accepts invalid trees like 5 with right child 6 whose left child is 4.',
    'Use strict inequalities when duplicates are not allowed (the usual statement).',
    'Initial bounds are -infinity and +infinity, not min or max int: a node may hold the int limit.',
    'Alternative: inorder traversal must be strictly increasing; keep only the previous value.',
  ],
  variations: ['Recover a BST where two nodes are swapped.', 'Largest BST subtree.', 'Kth smallest via inorder.'],
  problems: [{ n: 98, title: 'Validate Binary Search Tree' }, { n: 99, title: 'Recover Binary Search Tree' }, { n: 230, title: 'Kth Smallest Element in a BST' }],
  complexity: { time: 'O(n)', space: 'O(h)', why: 'One visit per node; the recursion goes as deep as the tree.' },
  code: [
    { key: 'check', text: 'if (!node) return true;' },
    { key: 'range', text: 'if (node.val <= low || node.val >= high) return false;' },
    { key: 'kids', text: 'return valid(node.left, low, node.val) && valid(node.right, node.val, high);' },
    { key: 'done', text: 'return result;' },
  ],
  presets: [
    { label: 'What if every node obeys the rule?', input: { t: [5, 3, 8, 1, 4, 7, 9] } },
    { label: 'What if a node only fools its parent?', input: { t: [5, 3, 8, 1, 6] } },
    { label: 'What if two values are equal?', input: { t: [2, 2, 2] } },
  ],
  random: (rng) => {
    if (rng() < 0.5) { let r: BT | null = null; for (const v of distinctVals(rng, randInt(rng, 1, 7), 1, 12)) r = bstInsert(r, v); return { t: toLevel(r) }; }
    return { t: randLevel(rng, 1, 9, false) };
  },
  format: (i) => lv(i.t),
  parse: parseLv,
  run({ t }, rec) {
    const root = fromLevel(t);
    const marks: Record<string, Mark> = {};
    const tags: Record<string, string> = {};
    const view = () => [treeP(root, marks, tags, 'The tree (each node shows the range it must fall in)'), itemsP('Reading the tree left to right (a real search tree climbs)', vals(root), 'set')];
    const f = (x: number) => (x === -Infinity ? '-inf' : x === Infinity ? '+inf' : String(x));
    const go = (n: BT | null, lo: number, hi: number): boolean => {
      if (!n) return true;
      tags[n.id] = `(${f(lo)}, ${f(hi)})`;
      marks[n.id] = 'active';
      rec.compare();
      if (n.v <= lo || n.v >= hi) {
        marks[n.id] = 'swap';
        rec.frame({ line: 'range', note: `${n.v} has to sit between ${f(lo)} and ${f(hi)}, but it does not. It may look fine next to its parent, yet something higher up forbids it, so this is not a search tree.`, panels: view(), vars: { node: n.v, low: f(lo), high: f(hi) } });
        return false;
      }
      rec.frame({ line: 'kids', note: `${n.v} fits its allowed range (${f(lo)} to ${f(hi)}). Its left side now has to stay below ${n.v} and its right side above it, on top of every older limit.`, panels: view(), vars: { node: n.v, low: f(lo), high: f(hi) } });
      const ok = go(n.l, lo, n.v) && go(n.r, n.v, hi);
      if (ok) marks[n.id] = 'done';
      return ok;
    };
    rec.frame({ line: 'check', note: 'The root may be any value, so the allowed range starts out unlimited.', panels: view(), vars: {} });
    const ok = go(root, -Infinity, Infinity);
    rec.frame({ line: 'done', note: ok ? 'Takeaway: every node stayed inside the range handed down by all of its ancestors, so this is a valid search tree. One visit per node was enough.' : 'Takeaway: one node broke its range, so this is not a search tree. Checking only the parent would have missed limits set by higher ancestors.', panels: view(), vars: { valid: ok } });
    return ok;
  },
  reference({ t }) { const v = vals(fromLevel(t)); return v.every((x, i) => !i || v[i - 1] < x); },
};

// ---------- Trie ----------
interface TrieIn { words: string[]; q: string; prefix: string }
interface TN { kids: Map<string, TN>; end: boolean; id: string }
export const trie: AlgoDef<TrieIn> = {
  id: 'tree-trie',
  layout: 'columns',
  title: 'Trie (Prefix Tree)',
  summary: 'Store words as paths of letters from a shared root: words with a common prefix share nodes, so prefix queries cost one step per letter.',
  intuition: 'A hash set can answer "is this word present" but not "does any word start with this". A trie keeps the letters in the tree structure itself, so a prefix is just a node you can reach.',
  invariant: 'The path of letters from the root to a node spells a prefix of some inserted word; a node is marked as a word end only if exactly that string was inserted.',
  traps: [
    'Search and startsWith differ only in the final check: search needs the end-of-word flag, startsWith does not.',
    'Storing "app" and "apple" needs the end flag on the node for "app"; having the node is not enough.',
    'Memory: each node may hold up to 26 child slots. Use a map for sparse tries or an array for speed.',
    'Deleting a word means clearing the flag and pruning nodes that become useless, not just removing the flag.',
  ],
  variations: ['Autocomplete: collect every word below a prefix node.', 'Word Search II uses a trie to prune the grid DFS.', 'Compressed trie (radix tree) merges single-child chains.'],
  problems: [{ n: 208, title: 'Implement Trie (Prefix Tree)' }, { n: 212, title: 'Word Search II' }, { n: 211, title: 'Design Add and Search Words Data Structure' }],
  complexity: { time: 'O(L) per insert or query (L = word length)', space: 'O(total letters)', why: 'Each letter costs one step down the tree and at most one new node.' },
  code: [
    { key: 'insert', text: 'for (ch of word) { node = node.kids[ch] ??= new Node(); }' },
    { key: 'end', text: 'node.end = true;' },
    { key: 'search', text: 'for (ch of q) { node = node.kids[ch]; if (!node) return false; }' },
    { key: 'result', text: 'return node.end;   // for startsWith: return true' },
    { key: 'done', text: '// both queries answered' },
  ],
  presets: [
    { label: 'What if words share a beginning?', input: { words: ['app', 'apple', 'apt'], q: 'app', prefix: 'ap' } },
    { label: 'What if you look up only the start of a word?', input: { words: ['apple'], q: 'app', prefix: 'app' } },
    { label: 'What if the word is not stored?', input: { words: ['cab', 'cat'], q: 'car', prefix: 'ca' } },
  ],
  random: (rng) => {
    const w = () => Array.from({ length: randInt(rng, 1, 3) }, () => 'abc'[randInt(rng, 0, 2)]).join('');
    return { words: Array.from({ length: randInt(rng, 2, 4) }, w), q: w(), prefix: w().slice(0, randInt(rng, 1, 2)) };
  },
  format: (i) => `${i.words.join(' ')} | ${i.q} | ${i.prefix}`,
  run({ words, q, prefix }, rec) {
    const root: TN = { kids: new Map(), end: false, id: '' };
    const countNodes = (n: TN): number => [...n.kids.values()].reduce((a, k) => a + 1 + countNodes(k), 0);
    const marks: Record<string, Mark> = {};
    const stored: string[] = [];
    const view = (title = 'The trie (\u2022 marks the end of a word)') => {
      const nodes: TreeNode[] = [];
      const go = (n: TN, ch: string) => { const keys = [...n.kids.keys()].sort(); nodes.push({ id: n.id || 'root', label: (n.id ? ch : '*') + (n.end ? '\u2022' : ''), kids: keys.map((k) => n.kids.get(k)!.id), edges: keys }); keys.forEach((k) => go(n.kids.get(k)!, k)); };
      go(root, '');
      return [{ kind: 'tree' as const, title, root: 'root', nodes, marks: { ...marks } }, itemsP('Words stored so far', stored, 'set')];
    };
    rec.frame({ line: 'insert', note: `Insert ${words.length} words one letter at a time, reusing any existing node.`, panels: view(), vars: {} });
    for (const w of words) {
      let n = root;
      for (const ch of w) {
        const had = n.kids.has(ch);
        if (!had) n.kids.set(ch, { kids: new Map(), end: false, id: n.id + ch });
        n = n.kids.get(ch)!;
        rec.write();
        rec.frame({ line: 'insert', note: `"${w}": letter ${ch} ${had ? 'already has a node, so follow it (shared prefix)' : 'is new here, so create a node'}.`, panels: view(), vars: { word: w, ch } });
      }
      n.end = true;
      stored.push(w);
      marks[n.id || 'root'] = 'done';
      rec.frame({ line: 'end', note: `Mark the node for "${w}" as a word end. Without this flag the trie could not tell "${w}" from a longer word that merely starts with it.`, panels: view(), vars: { word: w } });
    }
    for (const k of Object.keys(marks)) delete marks[k];
    const walk = (s: string, wantEnd: boolean) => {
      let n: TN | undefined = root;
      let i = 0;
      for (const ch of s) {
        rec.compare();
        n = n.kids.get(ch);
        if (!n) { rec.frame({ line: 'search', note: `No child for "${ch}" after "${s.slice(0, i)}", so "${s}" is not present.`, panels: view(`Looking up "${s}"`), vars: { s, found: false } }); return false; }
        marks[n.id] = 'active'; i++;
        rec.frame({ line: 'search', note: `Followed "${ch}" (${i} of ${s.length}).`, panels: view(`Looking up "${s}"`), vars: { s } });
      }
      const ok = wantEnd ? n.end : true;
      marks[n.id || 'root'] = ok ? 'found' : 'swap';
      rec.frame({ line: 'result', note: wantEnd ? (n.end ? `"${s}" ends on a word-end node: it is a stored word.` : `The path exists but the node is not a word end, so "${s}" is only a prefix of other words.`) : `The path for "${prefix}" exists, so some word starts with it.`, panels: view(`Looking up "${s}"`), vars: { s, found: ok } });
      return ok;
    };
    const hasWord = walk(q, true);
    for (const k of Object.keys(marks)) delete marks[k];
    const hasPrefix = walk(prefix, false);
    rec.frame({ line: 'done', note: `Takeaway: "${q}" ${hasWord ? 'is' : 'is not'} a stored word, and ${hasPrefix ? 'some word does' : 'no word does'} begin with "${prefix}". The ${words.length} words hold ${words.join('').length} letters but the trie needs only ${countNodes(root)} nodes, because shared beginnings are stored once.`, panels: view(), vars: { search: hasWord, startsWith: hasPrefix } });
    return [hasWord, hasPrefix];
  },
  reference({ words, q, prefix }) { return [words.includes(q), words.some((w) => w.startsWith(prefix))]; },
};
