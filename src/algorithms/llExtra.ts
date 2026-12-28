import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { fmt, itemsP, listP, parseNums, randArr } from './viz';

// ---------- Copy list with random pointer ----------
interface RN { v: number; next: RN | null; random: RN | null; copy: boolean }
interface CopyIn { vals: number[]; rnd: number[] } // rnd[i] = index of the random target, or -1
const build = (vals: number[], rnd: number[]): RN | null => {
  const ns: RN[] = vals.map((v) => ({ v, next: null, random: null, copy: false }));
  ns.forEach((n, i) => { n.next = ns[i + 1] ?? null; n.random = rnd[i] >= 0 ? ns[rnd[i]] : null; });
  return ns[0] ?? null;
};
const toShape = (head: RN | null): { vals: number[]; rnd: number[] } => {
  const ns: RN[] = [];
  for (let n = head; n; n = n.next) ns.push(n);
  return { vals: ns.map((n) => n.v), rnd: ns.map((n) => (n.random ? ns.indexOf(n.random) : -1)) };
};

export const copyRandom: AlgoDef<CopyIn> = {
  id: 'll-copy-random',
  title: 'Copy List with Random Pointer',
  summary: 'Weave a copy of each node right after its original, set each copy random pointer to the original random target next node, then split the two lists apart: O(1) extra space.',
  intuition: 'The hard part is mapping an original node to its copy. A hash map does it with O(n) space. Instead, put each copy directly after its original: now orig.next IS its copy, so the copy of any random target is simply target.next, with no lookup table. Finally unweave the two lists.',
  invariant: 'After weaving, every original node is immediately followed by its own copy; so for any original node o, the copy of o.random is o.random.next. Splitting must restore the original list exactly.',
  traps: [
    'Set the random pointers in a separate pass after weaving; if you do it while weaving, copies of later nodes do not exist yet.',
    'random may be null: guard it (copy.random = orig.random ? orig.random.next : null).',
    'When splitting, restore the original next pointers too; the input list must not be left modified.',
    'Do not forget the last copy: its next must be null, so guard orig.next when stepping.',
  ],
  variations: ['Hash map version: map each original to its copy, two passes, O(n) space.', 'Clone Graph is the same idea on a general graph (map old to new).', 'Copy a list where each node has a child pointer to a sub-list (flatten and clone).'],
  problems: [{ n: 138, title: 'Copy List with Random Pointer' }, { n: 133, title: 'Clone Graph' }],
  complexity: { time: 'O(n)', space: 'O(1) extra (the copy itself is the output)', why: 'Three linear passes (weave, set random, split) and only a few pointers; the hash-map alternative needs O(n) for the map.' },
  code: [
    { key: 'weave', text: 'for (o = head; o; o = o.next.next) o.next = { val: o.val, next: o.next };' },
    { key: 'random', text: 'for (o = head; o; o = o.next.next) o.next.random = o.random ? o.random.next : null;' },
    { key: 'split', text: 'for (o = head; o; o = o.next) { c = o.next; o.next = c.next; c.next = c.next ? c.next.next : null; }' },
    { key: 'done', text: 'return head.next;   // head of the copy' },
  ],
  presets: [
    { label: 'Mixed random pointers', input: { vals: [7, 13, 11, 10, 1], rnd: [-1, 0, 4, 2, 0] } },
    { label: 'Random to itself', input: { vals: [1, 2], rnd: [0, 0] } },
    { label: 'All null', input: { vals: [3, 4, 5], rnd: [-1, -1, -1] } },
    { label: 'Empty', input: { vals: [], rnd: [] } },
  ],
  random: (rng) => { const vals = randArr(rng, 0, 5, 1, 9); return { vals, rnd: vals.map(() => randInt(rng, -1, vals.length - 1)) }; },
  format: (i) => `${fmt(i.vals)} | ${fmt(i.rnd)}`,
  run({ vals, rnd }, rec) {
    const head = build(vals, rnd);
    const lab = (n: RN) => `${n.v}${n.copy ? "'" : ''}`;
    const chain = (h: RN | null) => { const out: RN[] = []; for (let n = h; n; n = n.next) out.push(n); return out; };
    const view = (h: RN | null, marks: Record<number, Mark> = {}, ptrs: { name: string; index: number }[] = []) => {
      const c = chain(h);
      return [
        listP(c.map(lab), marks, ptrs, 'Main chain (next pointers); a quote mark means a copy'),
        itemsP('Random pointers', c.map((n) => `${lab(n)} -> ${n.random ? lab(n.random) : 'null'}`)),
      ];
    };
    rec.frame({ line: 'weave', note: head ? 'Plan: put each copy right after its original, so a node and its copy are always neighbours.' : 'The list is empty, so there is nothing to copy; return null.', panels: view(head), vars: { n: vals.length } });
    if (!head) { rec.frame({ line: 'done', note: 'Empty input gives an empty copy.', panels: view(null), vars: { intact: true } }); return { vals: [], rnd: [], intact: true }; }
    let step = 0;
    for (let o: RN | null = head; o; o = o.next!.next) {
      o.next = { v: o.v, next: o.next, random: null, copy: true };
      rec.write();
      rec.frame({ line: 'weave', note: `Insert a copy of ${o.v} directly after it. Only next pointers change, so the originals' random pointers are still intact.`, panels: view(head, { [step * 2 + 1]: 'found' }, [{ name: 'o', index: step * 2 }]), vars: { o: o.v } });
      step++;
    }
    step = 0;
    for (let o: RN | null = head; o; o = o.next!.next) {
      const c = o.next!;
      c.random = o.random ? o.random.next : null;
      rec.write();
      rec.frame({ line: 'random', note: o.random ? `${o.v} points at ${o.random.v}, so its copy must point at the copy of ${o.random.v}, which is simply ${o.random.v}.next = ${lab(c.random!)}.` : `${o.v} has a null random pointer, so its copy gets null too.`, panels: view(head, { [step * 2 + 1]: 'found' }, [{ name: 'o', index: step * 2 }]), vars: { o: o.v } });
      step++;
    }
    const copyHead = head.next;
    for (let o: RN | null = head; o; o = o.next) {
      const c: RN = o.next!;
      o.next = c.next;
      c.next = c.next ? c.next.next : null;
      rec.write();
      rec.frame({ line: 'split', note: `Unweave: ${o.v} links to the next original and ${lab(c)} to the next copy. Both lists end up intact and separate.`, panels: [...view(head), ...view(copyHead).slice(0, 1).map((p) => ({ ...p, title: 'Copy list so far' }))], vars: { o: o.v } });
    }
    const cs = toShape(copyHead);
    const orig = toShape(head);
    const intact = JSON.stringify(orig) === JSON.stringify({ vals, rnd }) && chain(copyHead).every((n) => n.copy) && chain(head).every((n) => !n.copy);
    rec.frame({ line: 'done', note: 'The copy has the same values and the same random structure but shares no node with the original, and the original is restored.', panels: view(copyHead), vars: { intact } });
    return { ...cs, intact };
  },
  reference({ vals, rnd }) { return { vals: [...vals], rnd: [...rnd], intact: true }; },
};

// ---------- Reverse in k-groups ----------
interface KN { v: number; next: KN | null }
export const reverseKGroup: AlgoDef<{ a: number[]; k: number }> = {
  id: 'll-reverse-k-group',
  title: 'Reverse Nodes in k-Group',
  summary: 'Reverse the list k nodes at a time. If fewer than k nodes remain at the end, leave them exactly as they are.',
  intuition: 'Treat each group as its own tiny reversal problem: first check that k nodes are available, reverse exactly k pointers, then stitch the reversed group between the tail of the previous group and the start of the next one. The old first node of the group becomes its tail, so it is the natural connection point for the next group.',
  invariant: 'Everything before the current group is final and correctly linked; groupPrev is the tail of that finished part and groupNext is where the unprocessed nodes begin.',
  traps: [
    'Count k nodes ahead BEFORE reversing; reversing first and undoing a short tail costs a second pass and is easy to get wrong.',
    'After reversing a group, its old head is the new tail: link it to the result of the next group (or to the leftover nodes).',
    'Use a dummy node before the head so the first group needs no special case.',
    'k = 1 and k >= length are edge cases: k = 1 changes nothing, and a k larger than the list changes nothing either.',
  ],
  variations: ['Reverse alternate groups of k.', 'Recursive version: reverse the first k, recurse on the rest, link.', 'Swap Nodes in Pairs is k = 2.'],
  problems: [{ n: 25, title: 'Reverse Nodes in k-Group' }, { n: 24, title: 'Swap Nodes in Pairs' }, { n: 92, title: 'Reverse Linked List II' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'Each node is counted once and flipped once; only a handful of pointers are kept.' },
  code: [
    { key: 'check', text: 'let end = groupPrev; for (i = 0; i < k; i++) { end = end.next; if (!end) return dummy.next; }' },
    { key: 'flip', text: 'for (i = 0; i < k; i++) { next = cur.next; cur.next = prev; prev = cur; cur = next; }' },
    { key: 'link', text: 'groupPrev.next = prev; oldHead.next = cur; groupPrev = oldHead;' },
    { key: 'leave', text: 'fewer than k nodes remain: leave them as they are' },
    { key: 'done', text: 'return dummy.next;' },
  ],
  presets: [
    { label: '1..5, k = 2', input: { a: [1, 2, 3, 4, 5], k: 2 } },
    { label: '1..6, k = 3', input: { a: [1, 2, 3, 4, 5, 6], k: 3 } },
    { label: 'k = 1 (no change)', input: { a: [1, 2, 3], k: 1 } },
    { label: 'k bigger than list', input: { a: [1, 2], k: 3 } },
  ],
  random: (rng) => ({ a: randArr(rng, 1, 8, 1, 9), k: randInt(rng, 1, 4) }),
  format: (i) => `${fmt(i.a)} | k=${i.k}`,
  parse: (t) => { const [l, r] = t.split('|'); const a = parseNums(l ?? '', 1, 8, 0, 99); const k = Number((r ?? '').replace(/k\s*=/i, '')); return a && Number.isInteger(k) && k >= 1 && k <= 8 ? { a, k } : null; },
  run({ a, k }, rec) {
    const nodes: KN[] = a.map((v) => ({ v, next: null }));
    nodes.forEach((n, i) => { n.next = nodes[i + 1] ?? null; });
    const dummy: KN = { v: 0, next: nodes[0] ?? null };
    const arr = (h: KN | null) => { const o: number[] = []; for (let n = h; n; n = n.next) o.push(n.v); return o; };
    let gp = dummy;
    let g = 0;
    const view = (note: { done: number; flipped?: number[]; rest?: number[] }) => [
      listP(note.done ? arr(dummy.next).slice(0, note.done) : [], note.done ? Object.fromEntries(Array.from({ length: note.done }, (_, i) => [i, 'done' as Mark])) : {}, [], 'Finished part'),
      listP(note.flipped ?? [], {}, [], 'Current group, reversed so far'),
      listP(note.rest ?? a.slice(note.done), {}, [], 'Not yet processed'),
    ];
    rec.frame({ line: 'check', note: `Group size k = ${k}. A dummy node in front of the head means the first group is not a special case.`, panels: view({ done: 0 }), vars: { k, n: a.length } });
    let done = 0;
    for (;;) {
      let end: KN | null = gp;
      let cnt = 0;
      for (let i = 0; i < k; i++) { end = end!.next; if (!end) break; cnt++; }
      rec.compare(k);
      if (!end) {
        rec.frame({ line: 'leave', note: `Only ${cnt} node${cnt === 1 ? '' : 's'} remain, fewer than k = ${k}, so they stay in their original order.`, panels: view({ done }), vars: { remaining: cnt, k } });
        break;
      }
      g++;
      rec.frame({ line: 'check', note: `Group ${g}: found k = ${k} nodes ahead, so this group can be reversed.`, panels: view({ done }), vars: { group: g } });
      const oldHead = gp.next!;
      let prev: KN | null = end.next;
      let cur: KN | null = oldHead;
      const flipped: number[] = [];
      for (let i = 0; i < k; i++) {
        const nx: KN | null = cur!.next;
        cur!.next = prev;
        prev = cur;
        cur = nx;
        flipped.unshift(prev!.v);
        rec.write();
        rec.frame({ line: 'flip', note: `Flip ${prev!.v} to point at the node before it (initially the first node after the group, so the group stays attached to the rest).`, panels: view({ done, flipped, rest: a.slice(done + flipped.length) }), vars: { i, prev: prev!.v } });
      }
      gp.next = prev;
      gp = oldHead;
      done += k;
      rec.write();
      rec.frame({ line: 'link', note: `Link the previous tail to the new group head (${prev!.v}). The old head ${oldHead.v} is now this group's tail and becomes the connection point for the next group.`, panels: view({ done }), vars: { group: g } });
    }
    const out = arr(dummy.next);
    rec.frame({ line: 'done', note: 'All full groups are reversed; the tail group (if any) is untouched.', panels: [itemsP('Result', out, 'queue')], vars: { groups: g } });
    return out;
  },
  reference({ a, k }) {
    const out: number[] = [];
    for (let i = 0; i < a.length; i += k) { const c = a.slice(i, i + k); out.push(...(c.length === k ? c.reverse() : c)); }
    return out;
  },
};
