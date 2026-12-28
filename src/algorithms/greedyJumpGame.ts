import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { nums: number[] }

export const greedyJumpGame: AlgoDef<In> = {
  id: 'greedy-jump-game',
  title: 'Jump Game',
  summary: 'Track the farthest index reachable so far; if you ever stand beyond it, the end is unreachable.',
  intuition: 'You do not need to choose which jump to take. If index i is reachable, then everything from i up to i + nums[i] is reachable too, so the set of reachable indices is always a prefix [0..far]. Extend far as you scan and fail the moment i > far.',
  invariant: 'Every index in [0..far] is reachable, and nothing beyond far is reachable using indices scanned so far.',
  traps: [
    'A zero is only a problem if you cannot jump over it: the check is i > far, not nums[i] === 0.',
    'Use "far = max(far, i + nums[i])", not an assignment, or a short jump shrinks your reach.',
    'Stop early once far >= n - 1; scanning on is harmless but wasteful.',
    'A single element is always reachable (you are already at the end).',
  ],
  variations: ['Jump Game II: minimum jumps (greedy BFS by windows).', 'Jump Game III/VII: reachability with BFS or DP.', 'Video stitching and minimum taps to water a garden use the same farthest-reach idea.'],
  problems: [{ n: 55, title: 'Jump Game' }, { n: 45, title: 'Jump Game II' }, { n: 1326, title: 'Minimum Number of Taps to Open to Water a Garden' }, { n: 1024, title: 'Video Stitching' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'A single left-to-right pass doing constant work per index.' },
  code: [
    { key: 'init', text: 'let far = 0;' },
    { key: 'loop', text: 'for (let i = 0; i < n; i++) {' },
    { key: 'stuck', text: '  if (i > far) return false;' },
    { key: 'extend', text: '  far = Math.max(far, i + nums[i]);' },
    { key: 'win', text: '  if (far >= n - 1) return true;' },
    { key: 'end', text: '}' },
    { key: 'done', text: 'return true;' },
  ],
  presets: [
    { label: 'Reachable', input: { nums: [2, 3, 1, 1, 4] } },
    { label: 'Blocked by a zero', input: { nums: [3, 2, 1, 0, 4] } },
    { label: 'Single element', input: { nums: [0] } },
    { label: 'Zero start', input: { nums: [0, 2, 3] } },
  ],
  random: (rng) => ({ nums: Array.from({ length: randInt(rng, 1, 10) }, () => randInt(rng, 0, 3)) }),
  format: (i) => i.nums.join(', '),
  parse: (t) => { const a = parseNumbers(t, 1, 14, 0, 20); return a ? { nums: a } : null; },
  run({ nums }, rec) {
    const n = nums.length; let far = 0;
    const view = (i: number, marks: Record<number, Mark> = {}) => {
      const m: Record<number, Mark> = {};
      for (let k = 0; k < n; k++) m[k] = k <= far ? 'visited' : 'dim';
      Object.assign(m, marks);
      return [{ kind: 'array' as const, title: 'Max jump length at each index', items: [...nums], marks: m, pointers: [{ name: 'i', index: Math.min(i, n - 1) }, { name: 'far', index: Math.min(far, n - 1) }] }];
    };
    rec.frame({ line: 'init', note: 'Only index 0 is known to be reachable, so far = 0.', panels: view(0), vars: { far } });
    for (let i = 0; i < n; i++) {
      rec.compare();
      if (i > far) {
        rec.frame({ line: 'stuck', note: `Index ${i} is beyond the farthest reachable index (${far}). Nothing can jump this gap, so the end is unreachable.`, panels: view(i, { [i]: 'swap' }), vars: { i, far } });
        return false;
      }
      const nf = Math.max(far, i + nums[i]); rec.write();
      rec.frame({ line: 'extend', note: nf > far ? `Index ${i} is reachable and jumps up to ${nums[i]}, so reach grows to ${i} + ${nums[i]} = ${nf}.` : `Index ${i} reaches only ${i + nums[i]}, not beyond ${far}. Reach stays ${far}.`, panels: view(i, { [i]: 'active' }), vars: { i, far: nf } });
      far = nf;
      if (far >= n - 1) {
        rec.frame({ line: 'win', note: `Reach ${far} covers the last index ${n - 1}. Reachable.`, panels: view(i, { [n - 1]: 'found' }), vars: { far } });
        return true;
      }
    }
    rec.frame({ line: 'done', note: 'Finished the scan.', panels: view(n - 1), vars: { far } });
    return true;
  },
  reference({ nums }) {
    const n = nums.length; const ok = Array(n).fill(false); ok[0] = true;
    for (let i = 0; i < n; i++) if (ok[i]) for (let j = i; j <= Math.min(n - 1, i + nums[i]); j++) ok[j] = true;
    return ok[n - 1];
  },
};
