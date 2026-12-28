import type { CallNode, Cell, Mark, Panel, Pointer, TreeNode } from '../engine/types';
import { randInt } from '../engine/record';

export const arrP = (items: Cell[], marks: Record<number, Mark> = {}, pointers: Pointer[] = [], title?: string): Panel =>
  ({ kind: 'array', title, items: [...items], marks: { ...marks }, pointers: pointers.map((p) => ({ ...p })) });
export const listP = (items: Cell[], marks: Record<number, Mark> = {}, pointers: Pointer[] = [], title?: string, cycleTo?: number): Panel =>
  ({ kind: 'list', title, items: [...items], marks: { ...marks }, pointers: pointers.map((p) => ({ ...p })), cycleTo });
export const itemsP = (title: string, items: Cell[], variant: 'stack' | 'queue' | 'set' = 'set'): Panel => ({ kind: 'items', title, variant, items: [...items] });
export const randArr = (rng: () => number, minN: number, maxN: number, lo: number, hi: number) =>
  Array.from({ length: randInt(rng, minN, maxN) }, () => randInt(rng, lo, hi));
export const sortedArr = (rng: () => number, minN: number, maxN: number, lo: number, hi: number) => randArr(rng, minN, maxN, lo, hi).sort((a, b) => a - b);
export const fmt = (a: unknown[]) => a.join(' ');
export const parseNums = (text: string, min: number, max: number, lo = -99, hi = 999): number[] | null => {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length < min || parts.length > max) return null;
  const n = parts.map(Number);
  return n.every((x) => Number.isInteger(x) && x >= lo && x <= hi) ? n : null;
};

/** Recursion tree recorder. */
export class CallTree {
  nodes: CallNode[] = [];
  marks: Record<number, Mark> = {};
  add(parent: number | null, label: string) { const id = this.nodes.length; this.nodes.push({ id, parent, label }); return id; }
  mark(id: number, m?: Mark) { if (m) this.marks[id] = m; else delete this.marks[id]; }
  /** Mark exactly one node as current; finished nodes stay 'done'. */
  focus(id: number | null) { for (const k of Object.keys(this.marks)) if (this.marks[+k] === 'active') this.marks[+k] = 'visited'; if (id !== null) this.marks[id] = 'active'; }
  panel(title = 'Recursion tree'): Panel { return { kind: 'callTree', title, nodes: this.nodes.map((n) => ({ ...n })), marks: { ...this.marks } }; }
}

// ----- binary trees from LeetCode style level-order arrays -----
export type Lv = (number | null)[];
export interface BT { v: number; l: BT | null; r: BT | null; id: string }
export function fromLevel(t: Lv): BT | null {
  if (!t.length || t[0] === null) return null;
  let c = 0;
  const mk = (v: number): BT => ({ v, l: null, r: null, id: 'n' + c++ });
  const root = mk(t[0]);
  const q = [root];
  let i = 1;
  while (q.length && i < t.length) {
    const n = q.shift()!;
    if (i < t.length && t[i] !== null) { n.l = mk(t[i] as number); q.push(n.l); }
    i++;
    if (i < t.length && t[i] !== null) { n.r = mk(t[i] as number); q.push(n.r); }
    i++;
  }
  return root;
}
export function toLevel(root: BT | null): Lv {
  const out: Lv = [];
  const q: (BT | null)[] = [root];
  while (q.length) { const n = q.shift()!; if (!n) { out.push(null); continue; } out.push(n.v); q.push(n.l, n.r); }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
/** Tree panel; ids are node ids. */
export function treeP(root: BT | null, marks: Record<string, Mark> = {}, tags: Record<string, string> = {}, title?: string): Panel {
  const nodes: TreeNode[] = [];
  const go = (n: BT | null) => { if (!n) return; nodes.push({ id: n.id, label: n.v, kids: [n.l?.id ?? null, n.r?.id ?? null] }); go(n.l); go(n.r); };
  go(root);
  return { kind: 'tree', title, root: root?.id ?? null, nodes, marks: { ...marks }, tags: { ...tags } };
}
/** Random binary tree shape with values drawn by `val`. */
export function randTree(rng: () => number, n: number, val: (i: number) => number): BT | null {
  let c = 0;
  const mk = (): BT => ({ v: val(c), l: null, r: null, id: 'n' + c++ });
  const root = mk();
  const all = [root];
  while (all.length < n) {
    const p = all[Math.floor(rng() * all.length)];
    const side = rng() < 0.5 ? 'l' : 'r';
    if (!p[side]) { const nn = mk(); p[side] = nn; all.push(nn); }
  }
  return root;
}
export const distinctVals = (rng: () => number, n: number, lo = 1, hi = 20): number[] => {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
};
export class MinHeap {
  a: number[] = [];
  push(x: number) { this.a.push(x); let i = this.a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.a[p] <= this.a[i]) break; [this.a[p], this.a[i]] = [this.a[i], this.a[p]]; i = p; } }
  pop() {
    const top = this.a[0]; const last = this.a.pop()!;
    if (this.a.length) { this.a[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < this.a.length && this.a[l] < this.a[m]) m = l; if (r < this.a.length && this.a[r] < this.a[m]) m = r; if (m === i) break; [this.a[m], this.a[i]] = [this.a[i], this.a[m]]; i = m; } }
    return top;
  }
}
