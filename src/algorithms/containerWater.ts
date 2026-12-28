import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { mode: 'water' | 'rain'; h: number[] }

export const containerWater: AlgoDef<In> = {
  id: 'arr-two-pointers-container',
  title: 'Two Pointers: Container With Most Water and Trapping Rain Water',
  summary: 'Two pointers start at both ends and move inward; the side that limits the answer is the one you move.',
  intuition: 'Container: the area is limited by the shorter wall times the width. Moving the taller wall inward can only shrink the width without raising the limit, so only moving the shorter wall can ever help. Rain water: the water above a bar is set by the smaller of the tallest wall on its left and on its right. The pointer on the lower side already knows its limit (its own running max), so it can be settled without knowing the other side exactly.',
  invariant: 'Container: every pair that uses a wall outside [l, r] has already been proven no better than best. Rain: all bars left of l and right of r have their water counted, and the smaller of leftMax and rightMax is the true limit for the side being processed.',
  traps: [
    'Container: move the shorter wall. Moving the taller one can never improve the answer, and equal heights can move either side.',
    'Rain water: compare h[l] < h[r] to choose the side, then use that side own running max. Using the wrong side max gives an overcount.',
    'Rain water: water at a bar is max(0, limit - height). A bar taller than the running max updates the max and holds no water.',
    'Brute force is O(n^2) for container and O(n^2) for rain (scan both sides per bar); interviewers expect the O(n) pointer version.',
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
    { label: 'Container: classic', input: { mode: 'water', h: [1, 8, 6, 2, 5, 4, 8, 3, 7] } },
    { label: 'Container: two bars', input: { mode: 'water', h: [1, 1] } },
    { label: 'Rain: classic', input: { mode: 'rain', h: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] } },
    { label: 'Rain: ascending (no water)', input: { mode: 'rain', h: [1, 2, 3, 4, 5] } },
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
      const ps = [{ kind: 'bars' as const, items: [...h], marks: m, pointers: [{ name: 'l', index: l }, { name: 'r', index: r }] }];
      return mode === 'rain' ? [...ps, { kind: 'array' as const, title: 'water above each bar', items: [...water] }] : ps;
    };
    if (mode === 'water') {
      let best = 0;
      rec.frame({ line: 'init', note: 'Start with the widest container: walls at both ends.', panels: view({ [l]: 'active', [r]: 'active' }), vars: { l, r, best } });
      while (l < r) {
        const area = Math.min(h[l], h[r]) * (r - l);
        rec.compare();
        const better = area > best;
        if (better) best = area;
        rec.frame({ line: 'area', note: `Area = min(${h[l]}, ${h[r]}) x width ${r - l} = ${area}. ${better ? 'New best.' : `Not better than best ${best}.`}`, panels: view({ [l]: 'compare', [r]: 'compare' }), vars: { l, r, area, best } });
        if (h[l] < h[r]) {
          rec.frame({ line: 'moveL', note: `Left wall ${h[l]} is shorter, so it limits every container that keeps it. Narrower containers cannot beat this one with it, so discard it: l++.`, panels: view({ [l]: 'swap', [r]: 'active' }), vars: { l, r, best } });
          l++;
        } else {
          rec.frame({ line: 'moveR', note: `Right wall ${h[r]} is not taller than left ${h[l]}, so it is the limit. Discard it: r--.`, panels: view({ [r]: 'swap', [l]: 'active' }), vars: { l, r, best } });
          r--;
        }
      }
      rec.frame({ line: 'done', note: `Pointers met. Largest container area is ${best}.`, panels: view({}), vars: { best } });
      return best;
    }
    let lm = 0;
    let rm = 0;
    let total = 0;
    rec.frame({ line: 'rinit', note: 'Walk inward from both ends, tracking the tallest wall seen on each side.', panels: view({}), vars: { l, r, lm, rm, total } });
    while (l < r) {
      rec.compare();
      if (h[l] < h[r]) {
        rec.frame({ line: 'rcmp', note: `h[l]=${h[l]} < h[r]=${h[r]}: the right side already has a wall at least this tall, so the left side is limited only by its own max lm.`, panels: view({ [l]: 'compare', [r]: 'active' }), vars: { l, r, lm, rm, total } });
        if (h[l] >= lm) {
          lm = h[l];
          rec.frame({ line: 'rleft', note: `Bar ${h[l]} is a new left max (${lm}); it holds no water.`, panels: view({ [l]: 'found' }), vars: { l, r, lm, rm, total } });
        } else {
          water[l] = lm - h[l];
          total += water[l];
          rec.write();
          rec.frame({ line: 'rleft', note: `Bar ${h[l]} sits under left max ${lm}: it holds ${water[l]} units. Total ${total}.`, panels: view({ [l]: 'found' }), vars: { l, r, lm, rm, total } });
        }
        l++;
      } else {
        rec.frame({ line: 'rcmp', note: `h[l]=${h[l]} >= h[r]=${h[r]}: the left side has a wall at least this tall, so the right side is limited only by its own max rm.`, panels: view({ [r]: 'compare', [l]: 'active' }), vars: { l, r, lm, rm, total } });
        if (h[r] >= rm) {
          rm = h[r];
          rec.frame({ line: 'rright', note: `Bar ${h[r]} is a new right max (${rm}); it holds no water.`, panels: view({ [r]: 'found' }), vars: { l, r, lm, rm, total } });
        } else {
          water[r] = rm - h[r];
          total += water[r];
          rec.write();
          rec.frame({ line: 'rright', note: `Bar ${h[r]} sits under right max ${rm}: it holds ${water[r]} units. Total ${total}.`, panels: view({ [r]: 'found' }), vars: { l, r, lm, rm, total } });
        }
        r--;
      }
    }
    rec.frame({ line: 'done', note: `Pointers met. Total trapped water is ${total}.`, panels: view({}), vars: { total } });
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
