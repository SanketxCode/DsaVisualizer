export type Mark = 'active' | 'compare' | 'swap' | 'done' | 'visited' | 'found' | 'dim';
export type Cell = string | number | null;

export interface Pointer { name: string; index: number }

export type Panel =
  | { kind: 'array'; title?: string; items: Cell[]; marks?: Record<number, Mark>; pointers?: Pointer[]; range?: [number, number] }
  | { kind: 'bars'; title?: string; items: number[]; marks?: Record<number, Mark>; pointers?: Pointer[] }
  | { kind: 'items'; title: string; variant: 'stack' | 'queue' | 'set'; items: Cell[]; marks?: Record<number, Mark> }
  | { kind: 'graph'; title?: string; nodes: GraphNode[]; edges: GraphEdge[]; nodeMarks?: Record<string, Mark>; edgeMarks?: Record<string, Mark>; labels?: Record<string, string> }
  | { kind: 'table'; title?: string; rowLabels: Cell[]; colLabels: Cell[]; cells: Cell[][]; marks?: Record<string, Mark> }
  | { kind: 'callTree'; title?: string; nodes: CallNode[]; marks?: Record<number, Mark> }
  | { kind: 'frames'; title?: string; frames: StackFrame[]; limit: number; phase?: 'down' | 'base' | 'up' | 'overflow' | 'done' }
  | { kind: 'list'; title?: string; items: Cell[]; marks?: Record<number, Mark>; pointers?: Pointer[]; cycleTo?: number }
  | { kind: 'tree'; title?: string; root: string | null; nodes: TreeNode[]; marks?: Record<string, Mark>; tags?: Record<string, string> }
  | { kind: 'grid'; title?: string; cells: Cell[][]; marks?: Record<string, Mark> }
  | { kind: 'intervals'; title?: string; items: IntervalItem[]; marks?: Record<number, Mark>; range: [number, number]; at?: number };

export interface TreeNode { id: string; label: Cell; kids: (string | null)[]; edges?: string[] }
export interface IntervalItem { start: number; end: number; label?: string }

export interface GraphNode { id: string; x: number; y: number }
export interface GraphEdge { from: string; to: string; w?: number; directed?: boolean }
export interface StackFrame { label: string; status: 'running' | 'waiting' | 'returning'; detail?: string }
export interface CallNode { id: number; parent: number | null; label: string; x?: number }

export type VarValue = string | number | boolean | null;

export interface Ops { comparisons: number; writes: number }

export interface Frame {
  line: string;
  note: string;
  panels: Panel[];
  vars: Record<string, VarValue>;
  ops: Ops;
}

export interface FrameInput {
  line: string;
  note: string;
  panels: Panel[];
  vars?: Record<string, VarValue>;
}

export interface Recorder {
  frame(f: FrameInput): void;
  compare(n?: number): void;
  write(n?: number): void;
}

export interface Problem { n: number; title: string }

export interface AlgoDef<I = unknown> {
  id: string;
  layout?: 'columns'; // draw the first two panels side by side (concept lessons)
  title: string;
  summary: string;
  intuition: string;
  invariant: string;
  traps: string[];
  variations: string[];
  problems: Problem[];
  complexity: { time: string; space: string; why: string };
  code: { key: string; text: string }[];
  presets: { label: string; input: I }[];
  random: (rng: () => number) => I;
  format: (input: I) => string;
  parse?: (text: string) => I | null;
  run: (input: I, rec: Recorder) => unknown;
  reference: (input: I) => unknown;
}
