import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { mode: 'water' | 'rain'; h: number[] }

export const containerWater: AlgoDef<In> = {
  id: 'arr-two-pointers-container',
  title: 'Two Pointers: Container With Most Water and Trapping Rain Water',
  summary: 'Stand at both ends and walk inward. The side that is holding you back is the one you discard.',
  intuition: 'A container holds as much as its shorter wall allows, times the distance between the walls. If you move the taller wall inward you lose width and the short wall still limits you, so that can never help: always give up the shorter wall. For rain water, each bar holds water up to the lower of the tallest wall on its left and on its right; the lower side is already settled, so you can count its water right away.',
  invariant: 'Everything outside the two walls has already been proven no better than the best container so far (or already has its water counted).',
  traps: [
    'Container: always discard the shorter wall. Moving the taller one can never improve the answer. With equal heights either side is fine.',
    'Rain water: settle the lower side first and use that side\'s own tallest wall as the water level. Using the other side\'s wall overcounts.',
    'Rain water: a bar taller than everything before it holds no water; it just raises the water level for what follows.',
    'Trying every pair is O(n^2); interviewers expect the one-pass two-wall version.',
  ],
  variations: ['Rain water with prefix and suffix max arrays (O(n) space).', 'Rain water with a monotonic stack.', 'Trapping Rain Water II on a 2D grid uses a min-heap.'],
  problems: [{ n: 11, title: 'Container With Most Water' }, { n: 42, title: 'Trapping Rain Water' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'Each step moves one pointer inward by one, so the pointers cross after at most n - 1 steps.' },
  code: [
    { key: 'init', text: 'let l = 0, r = n - 1, best = 0;' },
    { key: 'loop', text: 'while (l < r) {' },
    { key: 'area', text: '  best = max(best, min(h[l], h[r]) * (r - l));' },
    { key: 'moveL', text: '  if (h[l] < h[r]) l++;' },
    { key: 'moveR', text: '  else r--;' },
    { key: 'rinit', text: 'let l = 0, r = n - 1, lm = 0, rm = 0, total = 0;' },
    { key: 'rcmp', text: 'while (l < r) { if (h[l] < h[r]) {' },
    { key: 'rleft', text: '  if (h[l] >= lm) lm = h[l]; else total += lm - h[l]; l++;' },
    { key: 'rright', text: '} else { if (h[r] >= rm) rm = h[r]; else total += rm - h[r]; r--; } }' },
    { key: 'done', text: 'return best (or total);' },
  ],
  presets: [
    { label: 'Container: tall walls far apart', input: { mode: 'water', h: [9, 1, 1, 1, 1, 1, 1, 9] } },
    { label: 'Container: classic', input: { mode: 'water', h: [1, 8, 6, 2, 5, 4, 8, 3, 7] } },
    { label: 'Container: two bars', input: { mode: 'water', h: [1, 1] } },
    { label: 'Rain: classic', input: { mode: 'rain', h: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] } },
    { label: 'Rain: ascending (no water)', input: { mode: 'rain', h: [1, 2, 3, 4, 5] } },
    { label: 'Rain: valley between two towers', input: { mode: 'rain', h: [5, 0, 0, 0, 5] } },
    { label: 'Rain: deep well', input: { mode: 'rain', h: [4, 2, 0, 3, 2, 5] } },
  ],
  random(rng) {
    const mode = rng() < 0.5 ? 'water' : 'rain';
    return { mode, h: Array.from({ length: randInt(rng, 2, 10) }, () => randInt(rng, 0, 9)) };
  },
  format: (i) => `${i.mode} | ${i.h.join(', ')}`,
  run({ mode, h }, rec) {
    const n = h.length;
    let l = 0;
    let r = n - 1;
    const water = new Array<number>(n).fill(0);
    const view = (marks: Record<number, Mark>) => {
      const m: Record<number, Mark> = {};
      if (mode === 'water') for (let k = 0; k < n; k++) if (k < l || k > r) m[k] = 'dim';
      if (mode === 'rain') for (let k = 0; k < n; k++) if (k < l || k > r) m[k] = 'done';
      for (const k of Object.keys(marks)) m[+k] = marks[+k];
      const ps = [{ kind: 'bars' as const, items: [...h], marks: m, pointers: [{ name: mode === 'water' ? 'left wall' : 'left', index: l }, { name: mode === 'water' ? 'right wall' : 'right', index: r }] }];
      return mode === 'rain' ? [...ps, { kind: 'array' as const, title: 'water above each bar', items: [...water] }] : ps;
    };
    if (mode === 'water') {
      let best = 0;
      rec.frame({ line: 'init', note: 'Start with the widest container possible: one wall at each end. Width is as large as it will ever be, so this is our first candidate.', panels: view({ [l]: 'active', [r]: 'active' }), vars: { l, r, best } });
      while (l < r) {
        const area = Math.min(h[l], h[r]) * (r - l);
        rec.compare();
        const better = area > best;
        if (better) best = area;
        rec.frame({ line: 'area', note: `Water level is the shorter wall, ${Math.min(h[l], h[r])}, and the walls are ${r - l} apart, so this container holds ${area}. ${better ? 'That is the best so far.' : `The best so far is still ${best}.`}`, panels: view({ [l]: 'compare', [r]: 'compare' }), vars: { l, r, area, best } });
        if (h[l] < h[r]) {
          rec.frame({ line: 'moveL', note: `The left wall (${h[l]}) is the shorter one. Any narrower container that keeps it is still capped at ${h[l]}, so it cannot beat this one. Safe to discard the left wall.`, panels: view({ [l]: 'swap', [r]: 'active' }), vars: { l, r, best } });
          l++;
        } else {
          rec.frame({ line: 'moveR', note: `The right wall (${h[r]}) is not taller than the left (${h[l]}), so it is the limit. Any narrower container keeping it cannot do better. Safe to discard the right wall.`, panels: view({ [r]: 'swap', [l]: 'active' }), vars: { l, r, best } });
          r--;
        }
      }
      rec.frame({ line: 'done', note: `The walls met after ${n - 1} steps instead of checking all ${(n * (n - 1)) / 2} pairs. The biggest container holds ${best}.`, panels: view({}), vars: { best } });
      return best;
    }
    let lm = 0;
    let rm = 0;
    let total = 0;
    rec.frame({ line: 'rinit', note: 'Walk inward from both ends, remembering the tallest wall seen on each side. Water can only sit below those walls.', panels: view({}), vars: { l, r, lm, rm, total } });
    while (l < r) {
      rec.compare();
      if (h[l] < h[r]) {
        rec.frame({ line: 'rcmp', note: `The left bar (${h[l]}) is lower than the right (${h[r]}). Somewhere on the right there is a wall at least that tall, so the left side\'s water level depends only on the tallest wall on its own left.`, panels: view({ [l]: 'compare', [r]: 'active' }), vars: { l, r, lm, rm, total } });
        if (h[l] >= lm) {
          lm = h[l];
          rec.frame({ line: 'rleft', note: `This bar (${h[l]}) is the tallest on the left so far, so it holds no water. It becomes the new left water level.`, panels: view({ [l]: 'found' }), vars: { l, r, lm, rm, total } });
        } else {
          water[l] = lm - h[l];
          total += water[l];
          rec.write();
          rec.frame({ line: 'rleft', note: `This bar is lower than the left wall (${lm}), so ${water[l]} unit${water[l] === 1 ? '' : 's'} of water sit on top of it. Total so far: ${total}.`, panels: view({ [l]: 'found' }), vars: { l, r, lm, rm, total } });
        }
        l++;
      } else {
        rec.frame({ line: 'rcmp', note: `The right bar (${h[r]}) is not higher than the left (${h[l]}). The left has a wall at least that tall, so the right side\'s water level depends only on the tallest wall on its own right.`, panels: view({ [r]: 'compare', [l]: 'active' }), vars: { l, r, lm, rm, total } });
        if (h[r] >= rm) {
          rm = h[r];
          rec.frame({ line: 'rright', note: `This bar (${h[r]}) is the tallest on the right so far, so it holds no water. It becomes the new right water level.`, panels: view({ [r]: 'found' }), vars: { l, r, lm, rm, total } });
        } else {
          water[r] = rm - h[r];
          total += water[r];
          rec.write();
          rec.frame({ line: 'rright', note: `This bar is lower than the right wall (${rm}), so ${water[r]} unit${water[r] === 1 ? '' : 's'} of water sit on top of it. Total so far: ${total}.`, panels: view({ [r]: 'found' }), vars: { l, r, lm, rm, total } });
        }
        r--;
      }
    }
    rec.frame({ line: 'done', note: `Every bar is settled after one pass of ${n} bars. ${total} units of water are trapped in total.`, panels: view({}), vars: { total } });
    return total;
  },
  reference({ mode, h }) {
    const n = h.length;
    if (mode === 'water') {
      let b = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) b = Math.max(b, Math.min(h[i], h[j]) * (j - i));
      return b;
    }
    let t = 0;
    for (let i = 0; i < n; i++) t += Math.max(0, Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - h[i]);
    return t;
  },
};
