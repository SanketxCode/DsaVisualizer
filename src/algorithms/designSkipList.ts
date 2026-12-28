import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { distinctVals, listP } from './viz';

const LV = 3;
interface SK { k: number; next: (SK | null)[] }
export const skipList: AlgoDef<{ keys: number[]; lv: number[]; find: number[] }> = {
  id: 'design-skip-list',
  title: 'Skip List',
  summary: 'A sorted linked list with extra express lanes: each node also appears on higher levels with decreasing probability, so search can skip over many nodes at once and runs in O(log n) expected time.',
  intuition: 'Searching a plain sorted list is a walk node by node. An express lane lets you jump several nodes; a second lane above lets you jump even further. Start at the top lane, move right while the next key is smaller than the target, drop down a level when you would overshoot, and repeat. Random level heights keep the lanes evenly spaced on average without any rebalancing.',
  invariant: 'Every lane is sorted, each higher lane is a subsequence of the lane below, and the search cursor is always at the last node strictly smaller than the target on the current lane.',
  traps: [
    'The "update" array (the last node before the key at each level) must be collected during the search; inserting needs it to splice at every level.',
    'Compare with < while moving right, then check next === key only at the bottom level.',
    'The level of a new node is random (flip a coin: p = 1/2 or 1/4); the input fixes the heights here so the run is repeatable.',
    'Worst case is O(n) if the random heights are unlucky; the guarantee is expected O(log n), unlike balanced trees.',
  ],
  variations: ['Redis sorted sets use a skip list with p = 1/4.', 'Deletion uses the same update array in reverse.', 'Skip lists are easy to make concurrent because insertions only change local pointers.'],
  problems: [{ n: 1206, title: 'Design Skiplist' }, { n: 706, title: 'Design HashMap' }, { n: 705, title: 'Design HashSet' }],
  complexity: { time: 'O(log n) expected for search, insert and delete', space: 'O(n) expected (about 2n pointers for p = 1/2)', why: 'Each level holds about half the nodes of the level below, so a search crosses O(1) nodes per level over O(log n) levels.' },
  code: [
    { key: 'start', text: 'cur = head; for (lvl = TOP; lvl >= 0; lvl--) {' },
    { key: 'right', text: '  while (cur.next[lvl] && cur.next[lvl].key < target) cur = cur.next[lvl];   // move right' },
    { key: 'down', text: '  update[lvl] = cur; }   // drop down one level' },
    { key: 'link', text: 'insert: for (l < height) { node.next[l] = update[l].next[l]; update[l].next[l] = node; }' },
    { key: 'found', text: 'cur = cur.next[0]; return cur && cur.key === target;' },
  ],
  presets: [
    { label: 'Express lanes: build 6 keys, then search 3', input: { keys: [3, 6, 7, 9, 12, 19], lv: [1, 2, 1, 3, 1, 2], find: [9, 8, 19] } },
    { label: 'What if no key gets an express lane? (just a plain list)', input: { keys: [2, 4, 6], lv: [1, 1, 1], find: [4, 5] } },
    { label: 'Keys inserted out of order still end up sorted', input: { keys: [10, 5, 8], lv: [2, 3, 1], find: [5, 10] } },
  ],
  random: (rng) => { const keys = distinctVals(rng, randInt(rng, 1, 6), 1, 20); return { keys, lv: keys.map(() => randInt(rng, 1, LV)), find: Array.from({ length: 2 }, () => randInt(rng, 1, 20)) }; },
  format: (i) => `keys ${i.keys.join(' ')} | heights ${i.lv.join(' ')} | find ${i.find.join(' ')}`,
  run({ keys, lv, find }, rec) {
    const head: SK = { k: -Infinity, next: new Array(LV).fill(null) };
    let comparisons = 0;
    const view = (cur: SK | null, cand: SK | null, upTo: number) => {
      const out = [];
      for (let l = LV - 1; l >= 0; l--) {
        const items: string[] = ['H'];
        const nodes: SK[] = [head];
        for (let n = head.next[l]; n; n = n.next[l]) { items.push(String(n.k)); nodes.push(n); }
        const marks: Record<number, Mark> = {};
        nodes.forEach((n, i) => { if (n === cand) marks[i] = 'compare'; if (n === cur) marks[i] = 'active'; });
        out.push(listP(items, marks, [], `Lane ${l}${l === 0 ? ' (the slow lane with every key)' : l === LV - 1 ? ' (the fastest express lane)' : ''}${l === upTo ? ', where we are now' : ''}`));
      }
      return out;
    };
    const descend = (target: number, update: SK[] | null, kind: string) => {
      let cur = head;
      for (let l = LV - 1; l >= 0; l--) {
        while (cur.next[l] && cur.next[l]!.k < target) {
          comparisons++; rec.compare();
          rec.frame({ line: 'right', note: `The next stop on this lane is ${cur.next[l]!.k}, still below ${target}, so we ride right and skip every key in between.`, panels: view(cur, cur.next[l], l), vars: { target, level: l } });
          cur = cur.next[l]!;
        }
        comparisons++; rec.compare();
        if (update) update[l] = cur;
        rec.frame({ line: 'down', note: cur.next[l] ? `The next stop, ${cur.next[l]!.k}, would overshoot ${target}, so we stay and ${l > 0 ? 'drop down to a slower lane for finer steps' : `look at it (${kind})`}.` : `Nothing further on this lane; ${l > 0 ? 'drop down to a slower lane' : 'the lane ends'}.`, panels: view(cur, cur.next[l], l), vars: { target, level: l } });
      }
      return cur;
    };
    rec.frame({ line: 'start', note: 'An empty skip list is a stack of lanes over the same sorted keys: the bottom lane has every key, and each lane above has about half as many, so you can leap far on top and refine below. Heights here are fixed by the presets (normally coin flips).', panels: view(null, null, -1), vars: { levels: LV } });
    keys.forEach((k, idx) => {
      const update: SK[] = new Array(LV).fill(head);
      descend(k, update, 'insert position');
      const node: SK = { k, next: new Array(LV).fill(null) };
      for (let l = 0; l < lv[idx]; l++) { node.next[l] = update[l].next[l]; update[l].next[l] = node; rec.write(); }
      rec.frame({ line: 'link', note: `Insert ${k} on ${lv[idx]} lane${lv[idx] === 1 ? '' : 's'}: it is linked in right where each of those lanes passed it. ${lv[idx] > 1 ? 'Taller keys become express stops that later searches can use.' : 'It sits only on the slow lane.'}`, panels: view(node, null, -1), vars: { key: k, height: lv[idx] } });
    });
    const res: boolean[] = [];
    for (const t of find) {
      const cur = descend(t, null, 'final check');
      const nx = cur.next[0];
      const ok = !!nx && nx.k === t;
      res.push(ok);
      rec.frame({ line: 'found', note: ok ? `On the slow lane, the next key is ${t}, so it is present.` : `On the slow lane, the next key is ${nx ? nx.k : 'nothing'}, not ${t}, so ${t} is absent.`, panels: view(cur, nx, 0), vars: { target: t, found: ok, comparisons } });
    }
    rec.frame({ line: 'found', note: `All ${find.length} search${find.length === 1 ? '' : 'es'} done. Together with building the list we made ${comparisons} comparisons; walking a plain sorted list from the start would cost up to ${keys.length} comparisons for each single search.`, panels: view(null, null, -1), vars: { comparisons } });
    const sorted: number[] = [];
    for (let n = head.next[0]; n; n = n.next[0]) sorted.push(n.k);
    return { sorted, res };
  },
  reference({ keys, find }) { return { sorted: [...keys].sort((a, b) => a - b), res: find.map((t) => keys.includes(t)) }; },
};
