import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { fromLevel, randTree, toLevel, treeP, type BT, type Lv } from './viz';

const lvs = (t: Lv) => t.map((x) => (x === null ? 'null' : x)).join(' ');
export const houseRobber3: AlgoDef<{ t: Lv }> = {
  id: 'dp-on-trees',
  title: 'DP on Trees (House Robber III)',
  summary: 'Each node returns two numbers computed from its children: the best total if this node is robbed, and the best total if it is skipped. The answer is the better of the two at the root.',
  intuition: 'A decision at a node only constrains its children, never anything deeper. So each subtree can summarise itself with two states: "I take my own value, so my children must be skipped" and "I skip myself, so each child may independently be taken or skipped". Combining two small tuples bottom-up replaces an exponential search with one post-order pass.',
  invariant: 'For every visited node, rob = value + skip(left) + skip(right) and skip = max(rob, skip)(left) + max(rob, skip)(right), both for that subtree only.',
  traps: [
    'Skipping a node does not force the children to be taken: skip = best(left) + best(right) where best = max(rob, skip).',
    'Plain recursion with two options per node recomputes subtrees (exponential); return the pair instead of memoising by node.',
    'Null children contribute (0, 0).',
    'Greedy by level parity (rob all odd levels or all even levels) is wrong, for example a path of 3 nodes with a heavy middle.',
  ],
  variations: ['Binary Tree Cameras uses three states per node.', 'Maximum independent set on any tree.', 'Tree DP with rerooting for answers per root.'],
  problems: [{ n: 337, title: 'House Robber III' }, { n: 968, title: 'Binary Tree Cameras' }, { n: 124, title: 'Binary Tree Maximum Path Sum' }],
  complexity: { time: 'O(n)', space: 'O(h)', why: 'One post-order visit per node doing O(1) work; the recursion stack is the tree height.' },
  code: [
    { key: 'kids', text: 'const [lr, ls] = dfs(node.left), [rr, rs] = dfs(node.right);   // (rob, skip)' },
    { key: 'rob', text: 'const rob = node.val + ls + rs;                  // children must be skipped' },
    { key: 'skip', text: 'const skip = Math.max(lr, ls) + Math.max(rr, rs); // children are free' },
    { key: 'done', text: 'return Math.max(...dfs(root));' },
  ],
  presets: [
    { label: 'What if skipping the middle layer pays off? 3 2 3 . 3 . 1', input: { t: [3, 2, 3, null, 3, null, 1] } },
    { label: 'What if the heavy node is in the middle? 1 4 . 2', input: { t: [1, 4, null, 2] } },
    { label: 'What if the leaves are worth most? 3 4 5 1 3 . 1', input: { t: [3, 4, 5, 1, 3, null, 1] } },
  ],
  random: (rng) => ({ t: toLevel(randTree(rng, randInt(rng, 1, 9), () => randInt(rng, 1, 9))) }),
  format: (i) => lvs(i.t),
  run({ t }, rec) {
    const root = fromLevel(t)!;
    const marks: Record<string, Mark> = {};
    const tags: Record<string, string> = {};
    const view = () => [treeP(root, marks, tags, 'Each house shows two numbers: best loot if it is robbed / best loot if it is skipped (its subtree)')];
    rec.frame({ line: 'kids', note: 'Each house must know two answers for each of its children: the best loot if the child is robbed, and the best if it is skipped. So we solve the bottom houses first and work upwards.', panels: view(), vars: { n: t.length } });
    const dfs = (n: BT | null): [number, number] => {
      if (!n) return [0, 0];
      marks[n.id] = 'active';
      const [lr, ls] = dfs(n.l);
      const [rr, rs] = dfs(n.r);
      marks[n.id] = 'active';
      rec.compare(2);
      const rob = n.v + ls + rs;
      rec.frame({ line: 'rob', note: `If we rob this house (${n.v}), the houses directly below it are off limits, so we take its loot plus what the children give when skipped: ${n.v} + ${ls} + ${rs} = ${rob}.`, panels: view(), vars: { node: n.v, rob } });
      const skip = Math.max(lr, ls) + Math.max(rr, rs);
      tags[n.id] = `${rob} / ${skip}`;
      marks[n.id] = 'done';
      rec.frame({ line: 'skip', note: `If we skip this house, each child is free to choose its better option (robbed or skipped), so we add the larger of each: ${Math.max(lr, ls)} + ${Math.max(rr, rs)} = ${skip}. Both answers now sit on the house for its parent to use.`, panels: view(), vars: { node: n.v, rob, skip } });
      return [rob, skip];
    };
    const [a, b] = dfs(root);
    marks[root.id] = 'found';
    rec.frame({ line: 'done', note: `At the top the better choice is ${a > b ? 'robbing' : 'skipping'} the root, for a best total of ${Math.max(a, b)}. Each house was solved once (${t.filter((x) => x !== null).length} houses), instead of testing every allowed set of houses.`, panels: view(), vars: { answer: Math.max(a, b) } });
    return Math.max(a, b);
  },
  reference({ t }) {
    // brute force over all independent sets
    const root = fromLevel(t)!;
    const ns: BT[] = [];
    const par: (number | null)[] = [];
    const go = (n: BT | null, p: number | null) => { if (!n) return; const i = ns.length; ns.push(n); par.push(p); go(n.l, i); go(n.r, i); };
    go(root, null);
    let best = 0;
    for (let m = 0; m < 1 << ns.length; m++) {
      let ok = true, sum = 0;
      for (let i = 0; i < ns.length && ok; i++) if (m & (1 << i)) { sum += ns[i].v; const p = par[i]; if (p !== null && m & (1 << p)) ok = false; }
      if (ok) best = Math.max(best, sum);
    }
    return best;
  },
};
