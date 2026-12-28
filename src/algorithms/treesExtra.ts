import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { arrP, itemsP, distinctVals, fromLevel, randTree, toLevel, treeP, type BT, type Lv } from './viz';

const lvs = (t: Lv) => (t.length ? t.map((x) => (x === null ? 'null' : x)).join(' ') : '(empty)');
const randLv = (rng: () => number, nLo: number, nHi: number, lo: number, hi: number): Lv => toLevel(randTree(rng, randInt(rng, nLo, nHi), () => randInt(rng, lo, hi)));
const allNodes = (root: BT | null) => { const o: BT[] = []; const go = (n: BT | null) => { if (!n) return; o.push(n); go(n.l); go(n.r); }; go(root); return o; };

// ---------- Serialize / deserialize ----------
export const serialize: AlgoDef<{ t: Lv }> = {
  id: 'tree-serialize',
  layout: 'columns',
  title: 'Serialize and Deserialize a Binary Tree',
  summary: 'Write the tree as a preorder token list with a marker for every null child, then rebuild it by consuming the tokens in the same order.',
  intuition: 'A preorder walk alone is ambiguous, but if every missing child is written as a null marker, the shape is fully determined: reading a token either ends a branch (marker) or creates a node whose left subtree is read next, then its right. Serialize and deserialize are the same recursion running in lock step over the token stream.',
  invariant: 'Deserialize consumes exactly the tokens that serialize produced for the current subtree, so the shared index always sits at the first token of the next unread subtree.',
  traps: [
    'Without null markers the preorder sequence does not identify a unique tree (two different shapes give the same list).',
    'The token index must be shared across recursive calls (a closure variable or an iterator), not copied per call.',
    'Use a delimiter and handle negative or multi-digit values when splitting the string.',
    'Very deep (skewed) trees overflow the recursion stack; use BFS level order or an explicit stack for those.',
  ],
  variations: ['Level-order (BFS) format, which is what LeetCode displays.', 'Serialize and Deserialize BST needs no null markers: sorted insertion of the preorder rebuilds the tree.', 'Encode N-ary trees by storing child counts.'],
  problems: [{ n: 297, title: 'Serialize and Deserialize Binary Tree' }, { n: 449, title: 'Serialize and Deserialize BST' }, { n: 105, title: 'Construct Binary Tree from Preorder and Inorder Traversal' }],
  complexity: { time: 'O(n)', space: 'O(n) for the string and O(h) recursion', why: 'Every node and every null child is written once and read once.' },
  code: [
    { key: 'ser', text: 'serialize(n): if (!n) { out.push("#"); return; } out.push(n.val); serialize(n.left); serialize(n.right);' },
    { key: 'sdone', text: 'const data = out.join(",");' },
    { key: 'deser', text: 'build(): tok = tokens[i++]; if (tok === "#") return null;' },
    { key: 'make', text: '  node = new Node(tok); node.left = build(); node.right = build(); return node;' },
    { key: 'done', text: 'return build();' },
  ],
  presets: [
    { label: 'What if the tree has gaps?', input: { t: [1, 2, 3, null, null, 4, 5] } },
    { label: 'What if every node leans left?', input: { t: [3, 2, null, 1] } },
    { label: 'What if the tree is empty?', input: { t: [] } },
  ],
  random: (rng) => ({ t: randLv(rng, 0, 7, 0, 9) }),
  format: (i) => lvs(i.t),
  run({ t }, rec) {
    const root = fromLevel(t);
    const tokens: string[] = [];
    rec.frame({ line: 'ser', note: 'To save the tree as a flat list, visit each node, then its left side, then its right side, and write a # wherever a child is missing.', panels: [treeP(root, {}, {}, 'Tree to serialize'), arrP([], {}, [], 'Tokens')], vars: { n: allNodes(root).length } });
    const marks: Record<string, Mark> = {};
    const ser = (n: BT | null) => {
      if (!n) { tokens.push('#'); rec.frame({ line: 'ser', note: 'Nothing here, so write # to tell the reader this branch stops.', panels: [treeP(root, marks, {}, 'Tree to serialize'), arrP(tokens, { [tokens.length - 1]: 'swap' }, [], 'Tokens')], vars: { written: tokens.length } }); return; }
      marks[n.id] = 'active'; tokens.push(String(n.v));
      rec.frame({ line: 'ser', note: `Write ${n.v} first, then everything on its left, then everything on its right.`, panels: [treeP(root, marks, {}, 'Tree to serialize'), arrP(tokens, { [tokens.length - 1]: 'active' }, [], 'Tokens')], vars: { written: tokens.length } });
      ser(n.l); ser(n.r); marks[n.id] = 'done';
    };
    ser(root);
    rec.frame({ line: 'sdone', note: `The tree is now a flat list of ${tokens.length} items: ${tokens.length >> 1} real nodes plus ${tokens.length - (tokens.length >> 1)} # markers for the gaps. Now read it back to rebuild the tree.`, panels: [treeP(root, marks, {}, 'Tree'), arrP(tokens, Object.fromEntries(tokens.map((_, i) => [i, 'done' as Mark])), [], 'Tokens')], vars: { tokens: tokens.length } });
    let i = 0, c = 0;
    let built: BT | null = null;
    const bm: Record<string, Mark> = {};
    const build = (p?: BT, side?: 'l' | 'r'): BT | null => {
      const tok = tokens[i++];
      if (tok === '#') { rec.frame({ line: 'deser', note: `Read a #: there is no child here, so go back up and let the parent fill its other side.`, panels: [treeP(built, bm, {}, 'Tree rebuilt so far'), arrP(tokens, { [i - 1]: 'swap' }, [{ name: 'i', index: Math.min(i, tokens.length - 1) }], 'Tokens')], vars: { i } }); return null; }
      const n: BT = { v: Number(tok), l: null, r: null, id: 'n' + c++ };
      if (!built) built = n;
      else if (p && side) p[side] = n;
      bm[n.id] = 'active';
      rec.frame({ line: 'make', note: `Read ${tok}: make a node, then use the next items to build its left side, then its right side.`, panels: [treeP(built, bm, {}, 'Tree rebuilt so far'), arrP(tokens, { [i - 1]: 'active' }, [{ name: 'i', index: Math.min(i, tokens.length - 1) }], 'Tokens')], vars: { i } });
      build(n, 'l');
      build(n, 'r');
      bm[n.id] = 'done';
      return n;
    };
    const rebuilt = build();
    const level = toLevel(rebuilt);
    rec.frame({ line: 'done', note: `Takeaway: reading the ${tokens.length} items in order rebuilt exactly the same tree. The # markers are what pin down the shape.`, panels: [treeP(rebuilt, Object.fromEntries(allNodes(rebuilt).map((n) => [n.id, 'found' as Mark])), {}, 'Deserialized tree')], vars: { consumed: i } });
    return { s: tokens.join(','), level };
  },
  reference({ t }) {
    const root = fromLevel(t);
    const out: string[] = [];
    const st: (BT | null)[] = [root];
    while (st.length) { const n = st.pop()!; if (!n) { out.push('#'); continue; } out.push(String(n.v)); st.push(n.r, n.l); }
    return { s: out.join(','), level: toLevel(fromLevel(t)) };
  },
};

// ---------- Maximum path sum ----------
export const maxPathSum: AlgoDef<{ t: Lv }> = {
  id: 'tree-max-path-sum',
  layout: 'columns',
  title: 'Binary Tree Maximum Path Sum',
  summary: 'For every node compute the best downward chain that starts there (the gain it can offer its parent), and separately test the best bent path that uses the node as its top.',
  intuition: 'A path has a highest node, where it may bend and use both sides. So each node answers two different questions: (1) to my parent, the best single-sided chain I can extend (value + max(left gain, right gain), never below 0 because a negative branch is simply dropped); (2) to the global answer, the best path bending at me (value + left gain + right gain).',
  invariant: 'gain(n) is the best sum of a downward path starting at n (or just not using that branch, which is 0 for the parent); best is the maximum bent path seen at any node so far.',
  traps: [
    'Return value + max(left, right) upward but update the answer with value + left + right; mixing the two up gives wrong results.',
    'Clamp child gains at 0: dropping a negative branch is allowed, but a path must contain at least one node.',
    'Initialise best to -Infinity (not 0): an all-negative tree must return its largest single value.',
    'The path need not pass through the root and need not end at a leaf.',
  ],
  variations: ['Diameter of a binary tree counts edges instead of values.', 'Longest univalue path (same bent-path pattern).', 'Return the actual path by also storing the best child direction.'],
  problems: [{ n: 124, title: 'Binary Tree Maximum Path Sum' }, { n: 543, title: 'Diameter of Binary Tree' }, { n: 687, title: 'Longest Univalue Path' }],
  complexity: { time: 'O(n)', space: 'O(h)', why: 'One post-order visit per node; the stack is as deep as the tree.' },
  code: [
    { key: 'kids', text: 'const L = Math.max(0, gain(node.left)), R = Math.max(0, gain(node.right));' },
    { key: 'bend', text: 'best = Math.max(best, node.val + L + R);   // path bending at this node' },
    { key: 'ret', text: 'return node.val + Math.max(L, R);          // single chain for the parent' },
    { key: 'done', text: 'return best;' },
  ],
  presets: [
    { label: 'What if the best path skips a bad root?', input: { t: [-10, 9, 20, null, null, 15, 7] } },
    { label: 'What if every value is negative?', input: { t: [-3, -2, -5] } },
    { label: 'What if the tree is bigger and mixed?', input: { t: [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1] } },
  ],
  random: (rng) => ({ t: randLv(rng, 1, 8, -8, 9) }),
  format: (i) => lvs(i.t),
  run({ t }, rec) {
    const root = fromLevel(t)!;
    const marks: Record<string, Mark> = {};
    const tags: Record<string, string> = {};
    let best = -Infinity;
    let bestId = '';
    const view = () => [treeP(root, marks, tags, 'The tree (tag = what a node offers its parent, green = best bend)'), itemsP('Best path sum so far', [best === -Infinity ? 'none yet' : best], 'set')];
    rec.frame({ line: 'kids', note: 'Post-order: each node needs the gains of both children before it can decide anything.', panels: view(), vars: { best: '-inf' } });
    const gain = (n: BT | null): number => {
      if (!n) return 0;
      marks[n.id] = 'active';
      const L = Math.max(0, gain(n.l));
      const R = Math.max(0, gain(n.r));
      marks[n.id] = 'active';
      rec.compare();
      rec.frame({ line: 'kids', note: `At ${n.v}: left gain ${L}, right gain ${R} (a side that would only lose points counts as 0, meaning "skip it").`, panels: view(), vars: { node: n.v, L, R, best: best === -Infinity ? '-inf' : best } });
      const bend = n.v + L + R;
      if (bend > best) { best = bend; if (bestId) marks[bestId] = 'done'; bestId = n.id; }
      const g = n.v + Math.max(L, R);
      rec.frame({ line: 'bend', note: `A path bending at ${n.v} sums to ${n.v} + ${L} + ${R} = ${bend}. Best so far: ${best}.`, panels: view(), vars: { node: n.v, bend, best } });
      tags[n.id] = `gain ${g}`;
      if (n.id !== bestId) marks[n.id] = 'done'; else marks[n.id] = 'found';
      rec.frame({ line: 'ret', note: `A path going up to the parent can follow only ONE side, so ${n.v} offers its better side: ${g}. Using both sides would make a fork the parent cannot continue.`, panels: view(), vars: { node: n.v, gain: g } });
      return g;
    };
    gain(root);
    rec.frame({ line: 'done', note: `Takeaway: the best path adds up to ${best}. Each node offered its parent one side but also checked the path bending at itself, and it needed only one visit per node.`, panels: view(), vars: { best } });
    return best;
  },
  reference({ t }) {
    const root = fromLevel(t)!;
    const ns = allNodes(root);
    const adj = new Map<string, BT[]>(ns.map((n) => [n.id, []]));
    for (const n of ns) for (const c of [n.l, n.r]) if (c) { adj.get(n.id)!.push(c); adj.get(c.id)!.push(n); }
    let best = -Infinity;
    for (const s of ns) {
      const seen = new Set<string>([s.id]);
      const dfs = (u: BT, sum: number) => { best = Math.max(best, sum); for (const w of adj.get(u.id)!) if (!seen.has(w.id)) { seen.add(w.id); dfs(w, sum + w.v); seen.delete(w.id); } };
      dfs(s, s.v);
    }
    return best;
  },
};

// ---------- Morris traversal ----------
interface MN { v: number; id: string; l: MN | null; r: MN | null }
export const morris: AlgoDef<{ t: Lv }> = {
  id: 'tree-morris',
  layout: 'columns',
  title: 'Morris Inorder Traversal (O(1) space)',
  summary: 'Traverse a binary tree inorder with no recursion and no stack by temporarily threading each in-order predecessor back to its ancestor, then removing the thread.',
  intuition: 'Recursion remembers where to come back to after finishing a left subtree. Morris stores that return address inside the tree itself: the rightmost node of the left subtree (the inorder predecessor) has a free right pointer, so point it at the current node. When we later arrive at the current node through that thread, we know the left subtree is done, remove the thread and move right.',
  invariant: 'A thread exists only from a predecessor to an ancestor whose left subtree is still being traversed; when the traversal finishes every thread has been removed and the tree is exactly as it started.',
  traps: [
    'The inner search for the predecessor must stop at pred.right === cur as well as at null, otherwise it loops forever on an existing thread.',
    'Remove the thread (set pred.right = null) before moving on, or the tree is left corrupted.',
    'For preorder, visit when you create the thread; for inorder, visit when you remove it (or when there is no left child).',
    'Total work is still O(n): each edge is walked at most about twice, even though the predecessor search looks nested.',
  ],
  variations: ['Morris preorder (visit at thread creation).', 'Morris postorder is trickier (reverse edge lists).', 'Use for Kth smallest in a BST with O(1) extra space.'],
  problems: [{ n: 94, title: 'Binary Tree Inorder Traversal' }, { n: 230, title: 'Kth Smallest Element in a BST' }, { n: 99, title: 'Recover Binary Search Tree' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'Each edge is followed at most twice (once to create a thread, once to remove it); only pointers are used, no stack.' },
  code: [
    { key: 'noleft', text: 'if (!cur.left) { visit(cur); cur = cur.right; }' },
    { key: 'find', text: 'else { pred = cur.left; while (pred.right && pred.right !== cur) pred = pred.right;' },
    { key: 'thread', text: '  if (!pred.right) { pred.right = cur; cur = cur.left; }   // make thread, go left' },
    { key: 'unthread', text: '  else { pred.right = null; visit(cur); cur = cur.right; } }   // thread found: left done' },
    { key: 'done', text: 'while (cur) ...  // finished, tree restored' },
  ],
  presets: [
    { label: 'What if the tree is full and balanced?', input: { t: [4, 2, 6, 1, 3, 5, 7] } },
    { label: 'What if there is nothing on the left?', input: { t: [1, null, 2, null, 3] } },
  ],
  random: (rng) => ({ t: randLv(rng, 1, 8, 0, 9) }),
  format: (i) => lvs(i.t),
  run({ t }, rec) {
    const shape = fromLevel(t)!;
    const live = fromLevel(t) as unknown as MN;
    const byId = new Map<string, MN>();
    const idx = (n: MN | null) => { if (!n) return; byId.set(n.id, n); idx(n.l); idx(n.r); };
    idx(live);
    const order: number[] = [];
    const threads: Record<string, string> = {};
    const marks: Record<string, Mark> = {};
    const view = (cur: MN | null) => {
      const m = { ...marks };
      if (cur) m[cur.id] = 'active';
      return [treeP(shape, m, threads, 'The tree (a tag marks a temporary shortcut back up)'), arrP(order, Object.fromEntries(order.map((_, i) => [i, 'done' as Mark])), [], 'Visited so far, left to right')];
    };
    let cur: MN | null = live;
    rec.frame({ line: 'noleft', note: 'Start at the root. No list of places to return to is kept; the tree borrows its own empty spots as shortcuts back.', panels: view(cur), vars: { cur: cur.v } });
    while (cur) {
      if (!cur.l) {
        order.push(cur.v); marks[cur.id] = 'done'; rec.write();
        rec.frame({ line: 'noleft', note: `${cur.v} has nothing on its left, so everything before it is already done. Visit it, then step right (this may follow a shortcut back up).`, panels: view(cur), vars: { cur: cur.v } });
        cur = cur.r;
      } else {
        let pred: MN = cur.l;
        while (pred.r && pred.r !== cur) pred = pred.r;
        rec.compare();
        rec.frame({ line: 'find', note: `${cur.v} has a left side to finish first. The last node we will visit there is ${pred.v}, the far right end of that side.`, panels: view(cur), vars: { cur: cur.v, pred: pred.v } });
        if (!pred.r) {
          pred.r = cur; threads[pred.id] = `thread to ${cur.v}`; rec.write();
          rec.frame({ line: 'thread', note: `${pred.v} has an empty right spot, so leave a shortcut from it back to ${cur.v}. This is the note to self that says where to come back to. Now go left.`, panels: view(cur), vars: { cur: cur.v, pred: pred.v } });
          cur = cur.l;
        } else {
          pred.r = null; delete threads[pred.id]; rec.write();
          order.push(cur.v); marks[cur.id] = 'done';
          rec.frame({ line: 'unthread', note: `The shortcut brought us back to ${cur.v}, so its left side is finished. Remove the shortcut (the tree is restored), visit ${cur.v}, then go right.`, panels: view(cur), vars: { cur: cur.v, pred: pred.v } });
          cur = cur.r;
        }
      }
    }
    const restored = JSON.stringify(toLevel(live as unknown as BT)) === JSON.stringify(toLevel(fromLevel(t)));
    rec.frame({ line: 'done', note: `Takeaway: all ${order.length} nodes were visited in order using no stack at all, and every temporary shortcut was removed (tree restored: ${restored ? 'yes' : 'no'}).`, panels: view(null), vars: { restored } });
    return { order, restored };
  },
  reference({ t }) {
    const out: number[] = [];
    const go = (n: BT | null) => { if (!n) return; go(n.l); out.push(n.v); go(n.r); };
    go(fromLevel(t));
    return { order: out, restored: true };
  },
};

// ---------- AVL ----------
interface AN { v: number; id: string; l: AN | null; r: AN | null; h: number }
const hh = (n: AN | null) => (n ? n.h : 0);
const upd = (n: AN) => { n.h = 1 + Math.max(hh(n.l), hh(n.r)); };
const bf = (n: AN | null) => (n ? hh(n.l) - hh(n.r) : 0);
export const avl: AlgoDef<{ a: number[] }> = {
  id: 'tree-avl',
  layout: 'columns',
  title: 'AVL Tree Rotations',
  summary: 'A BST that repairs itself: after each insert, any node whose subtrees differ in height by more than 1 is fixed by one or two rotations (the four cases LL, RR, LR, RL).',
  intuition: 'A plain BST can degrade into a linked list. AVL keeps heights balanced (|left height - right height| <= 1 everywhere), which pins the height at O(log n). A rotation changes the shape locally while preserving the inorder order, so the BST property survives. LL and RR need one rotation; the zig-zag cases LR and RL first rotate the child to turn them into LL or RR.',
  invariant: 'Every node satisfies |balance factor| <= 1 and the BST order holds; after an insert only nodes on the insertion path can be unbalanced, and fixing the lowest one fixes all.',
  traps: [
    'Pick the case from the child balance: left-heavy node with a left-heavy child is LL (rotate right); with a right-heavy child it is LR (rotate left at the child, then right).',
    'Update heights bottom-up after every rotation, in the right order (the node that moved down first, then the new subtree root).',
    'Re-attach the rotated subtree root to the parent (return it from the recursive insert).',
    'Deletion can need rotations at several ancestors, unlike insertion, which needs at most one rebalancing step.',
  ],
  variations: ['Red-black trees relax the rule to fewer rotations (about 2 per insert, 3 per delete).', 'Treap and splay tree balance probabilistically or by access.', 'Deletion with rebalancing up to the root.'],
  problems: [{ n: 108, title: 'Convert Sorted Array to Binary Search Tree' }, { n: 110, title: 'Balanced Binary Tree' }, { n: 450, title: 'Delete Node in a BST' }],
  complexity: { time: 'O(log n) per insert', space: 'O(log n) recursion', why: 'The tree height is at most about 1.44 log2(n), the insert walks one path, and a rebalance is O(1) rotations.' },
  code: [
    { key: 'insert', text: 'insert(node, v): standard BST insert, then update node.height' },
    { key: 'check', text: 'balance = height(left) - height(right);   // > 1 left heavy, < -1 right heavy' },
    { key: 'll', text: 'LL: balance > 1 and balance(left) >= 0  ->  rotateRight(node)' },
    { key: 'rr', text: 'RR: balance < -1 and balance(right) <= 0 ->  rotateLeft(node)' },
    { key: 'lr', text: 'LR: balance > 1 and balance(left) < 0   ->  rotateLeft(left), rotateRight(node)' },
    { key: 'rl', text: 'RL: balance < -1 and balance(right) > 0 ->  rotateRight(right), rotateLeft(node)' },
    { key: 'done', text: 'return node;   // new subtree root' },
  ],
  presets: [
    { label: 'What if numbers arrive in sorted order (1 to 7)?', input: { a: [1, 2, 3, 4, 5, 6, 7] } },
    { label: 'What if the tree leans one way (3, 2, 1)?', input: { a: [3, 2, 1] } },
    { label: 'What if the lean zig-zags (3, 1, 2)?', input: { a: [3, 1, 2] } },
  ],
  random: (rng) => ({ a: distinctVals(rng, randInt(rng, 1, 7), 1, 20) }),
  format: (i) => i.a.join(' '),
  run({ a }, rec) {
    let c = 0;
    let root: AN | null = null;
    const marks: Record<string, Mark> = {};
    let plain: BT | null = null;
    const plainH = (n: BT | null): number => (n ? 1 + Math.max(plainH(n.l), plainH(n.r)) : 0);
    const plainIns = (n: BT | null, v: number): BT => { if (!n) return { v, l: null, r: null, id: 'p' + v }; if (v < n.v) n.l = plainIns(n.l, v); else n.r = plainIns(n.r, v); return n; };
    const view = (title: string) => {
      const tags: Record<string, string> = {};
      const walk = (n: AN | null) => { if (!n) return; tags[n.id] = `h${n.h} ${bf(n) === 0 ? 'even' : bf(n) > 0 ? 'L+' + bf(n) : 'R+' + -bf(n)}`; walk(n.l); walk(n.r); };
      walk(root);
      return [treeP(root as unknown as BT, marks, tags, title), treeP(plain, {}, {}, `The same numbers in a plain tree with no repairs (height ${plainH(plain)})`)];
    };
    const rotR = (y: AN): AN => { const x = y.l!; y.l = x.r; x.r = y; upd(y); upd(x); return x; };
    const rotL = (x: AN): AN => { const y = x.r!; x.r = y.l; y.l = x; upd(x); upd(y); return y; };
    const ins = (n: AN | null, v: number): AN => {
      if (!n) { const nn: AN = { v, id: 'n' + c++, l: null, r: null, h: 1 }; marks[nn.id] = 'found'; return nn; }
      rec.compare();
      if (v < n.v) n.l = ins(n.l, v); else n.r = ins(n.r, v);
      upd(n);
      const b = bf(n);
      if (Math.abs(b) <= 1) return n;
      marks[n.id] = 'swap';
      const kind = b > 1 ? (bf(n.l) >= 0 ? 'll' : 'lr') : (bf(n.r) <= 0 ? 'rr' : 'rl');
      const names = { ll: 'LL (left-left)', rr: 'RR (right-right)', lr: 'LR (left-right zig-zag)', rl: 'RL (right-left zig-zag)' };
      rec.frame({ line: 'check', note: `${n.v} is unbalanced: balance factor ${b}. The heavy side is ${b > 1 ? 'left' : 'right'}, and its child leans ${kind === 'll' || kind === 'rr' ? 'the same way' : 'the opposite way'}, so this is the ${names[kind]} case.`, panels: view('Self-balancing tree (red node is too lopsided; tag = height and lean)'), vars: { node: n.v, balance: b } });
      let out: AN;
      if (kind === 'll') out = rotR(n);
      else if (kind === 'rr') out = rotL(n);
      else if (kind === 'lr') { n.l = rotL(n.l!); upd(n); out = rotR(n); }
      else { n.r = rotR(n.r!); upd(n); out = rotL(n); }
      delete marks[n.id];
      rec.write(kind === 'lr' || kind === 'rl' ? 2 : 1);
      rot = { kind, text: { ll: `Rotate right at ${n.v}: its left child ${out.v} moves up and ${n.v} becomes its right child.`, rr: `Rotate left at ${n.v}: its right child ${out.v} moves up and ${n.v} becomes its left child.`, lr: `First rotate left at the child to straighten the zig-zag into an LL line, then rotate right at ${n.v}. ${out.v} ends up on top.`, rl: `First rotate right at the child to straighten the zig-zag into an RR line, then rotate left at ${n.v}. ${out.v} ends up on top.` }[kind], id: out.id };
      return out;
    };
    let rot: { kind: 'll' | 'rr' | 'lr' | 'rl'; text: string; id: string } | null = null;
    rec.frame({ line: 'insert', note: `Add ${a.join(', ')} one at a time. The left tree repairs itself after each add; the right one never does, so you can compare.`, panels: view('Self-balancing tree (tag = height and lean)'), vars: { n: a.length } });
    for (const v of a) {
      Object.keys(marks).forEach((k) => delete marks[k]);
      rot = null;
      root = ins(root, v);
      plain = plainIns(plain, v);
      if (rot) {
        const r: { kind: 'll' | 'rr' | 'lr' | 'rl'; text: string; id: string } = rot;
        marks[r.id] = 'active';
        rec.frame({ line: r.kind, note: `${r.text} The inorder order is unchanged, so it is still a valid BST, and the heights are now balanced.`, panels: view('Self-balancing tree after the repair'), vars: { inserted: v, height: hh(root) } });
      } else {
        rec.frame({ line: 'insert', note: `Inserted ${v}; every ancestor still has balance factor -1, 0 or 1, so no rotation is needed.`, panels: view('AVL tree'), vars: { inserted: v, height: hh(root) } });
      }
    }
    // verify independently
    const inorder: number[] = [];
    let valid = true;
    const chk = (n: AN | null, lo: number, hi: number): number => {
      if (!n) return 0;
      if (n.v <= lo || n.v >= hi) valid = false;
      const lh = chk(n.l, lo, n.v);
      inorder.push(n.v);
      const rh = chk(n.r, n.v, hi);
      if (Math.abs(lh - rh) > 1) valid = false;
      return 1 + Math.max(lh, rh);
    };
    chk(root, -Infinity, Infinity);
    rec.frame({ line: 'done', note: `Takeaway: with ${a.length} numbers the self-balancing tree is ${hh(root)} level${hh(root) === 1 ? '' : 's'} tall, while the unrepaired tree is ${plainH(plain)}. Fewer levels means every search takes fewer steps.`, panels: view('Self-balancing tree (final)'), vars: { valid, height: hh(root) } });
    return { inorder, valid };
  },
  reference({ a }) { return { inorder: [...a].sort((x, y) => x - y), valid: true }; },
};
