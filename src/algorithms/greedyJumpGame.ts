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
    { label: 'What if a zero blocks the way?', input: { nums: [3, 2, 1, 0, 4] } },
    { label: 'Single element', input: { nums: [0] } },
    { label: 'What if we cannot even start?', input: { nums: [0, 2, 3] } },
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
      return [{ kind: 'array' as const, title: 'Each square lists how far you can jump from it (shaded = reachable so far)', items: [...nums], marks: m, pointers: [{ name: 'i', index: Math.min(i, n - 1) }, { name: 'far', index: Math.min(far, n - 1) }] }];
    };
    rec.frame({ line: 'init', note: 'We stand on the first square. Instead of tracking every possible path, we only remember one thing: the farthest square we can possibly reach so far.', panels: view(0), vars: { far } });
    for (let i = 0; i < n; i++) {
      rec.compare();
      if (i > far) {
        rec.frame({ line: 'stuck', note: `Square ${i} is past the farthest square we can reach (${far}). Every square before it jumped too short, so this gap can never be crossed and the end is out of reach.`, panels: view(i, { [i]: 'swap' }), vars: { i, far } });
        return false;
      }
      const nf = Math.max(far, i + nums[i]); rec.write();
      rec.frame({ line: 'extend', note: nf > far ? `We can stand here, and from here we can jump up to ${nums[i]} squares. That stretches our farthest reach to ${nf}. Every square up to it is reachable too, since we can take shorter jumps.` : `We can stand here, but its jump only gets us to ${i + nums[i]}, which is no further than ${far}. Our reach does not change.`, panels: view(i, { [i]: 'active' }), vars: { i, far: nf } });
      far = nf;
      if (far >= n - 1) {
        rec.frame({ line: 'win', note: `Our reach (${far}) now covers the last square. Done: the end is reachable, and we only needed one pass over the squares.`, panels: view(i, { [n - 1]: 'found' }), vars: { far } });
        return true;
      }
    }
    rec.frame({ line: 'done', note: 'We checked every square without getting stuck, so the end is reachable.', panels: view(n - 1), vars: { far } });
    return true;
  },
  reference({ nums }) {
    const n = nums.length; const ok = Array(n).fill(false); ok[0] = true;
    for (let i = 0; i < n; i++) if (ok[i]) for (let j = i; j <= Math.min(n - 1, i + nums[i]); j++) ok[j] = true;
    return ok[n - 1];
  },
};
