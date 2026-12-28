import type { Mark } from '../engine/types';

// Marks never rely on colour alone: each has a distinct border style and a short label for screen readers.
export const markClass: Record<Mark, string> = {
  active: 'bg-cyan-500/25 border-cyan-300 text-cyan-50',
  compare: 'bg-amber-500/25 border-amber-300 border-dashed text-amber-50',
  swap: 'bg-rose-500/30 border-rose-300 text-rose-50',
  done: 'bg-emerald-500/20 border-emerald-400 text-emerald-50',
  visited: 'bg-indigo-500/25 border-indigo-300 text-indigo-50',
  found: 'bg-emerald-500/40 border-emerald-200 border-2 text-white',
  dim: 'bg-slate-800/40 border-slate-700 text-slate-500',
};
export const markFill: Record<Mark, string> = {
  active: '#22d3ee', compare: '#fbbf24', swap: '#fb7185', done: '#34d399', visited: '#818cf8', found: '#6ee7b7', dim: '#334155',
};
export const baseCell = 'bg-slate-800/70 border-slate-600 text-slate-100';
export const markLabel: Record<Mark, string> = {
  active: 'current', compare: 'comparing', swap: 'swapping', done: 'done', visited: 'visited', found: 'found', dim: 'out of range',
};
