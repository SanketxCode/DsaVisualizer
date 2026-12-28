import type { AlgoDef, IntervalItem, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { arrP, itemsP } from './viz';

type Iv = [number, number];
const ivP = (iv: Iv[], marks: Record<number, Mark> = {}, title?: string, at?: number) => ({ kind: 'intervals' as const, title, items: iv.map(([start, end]): IntervalItem => ({ start, end })), marks, range: [0, 12] as [number, number], at });
const randIv = (rng: () => number, lo = 1, hi = 6): Iv[] => Array.from({ length: randInt(rng, lo, hi) }, () => { const s = randInt(rng, 0, 10); return [s, s + randInt(rng, 1, Math.min(5, 12 - s))] as Iv; });
const fmtIv = (iv: Iv[]) => iv.map(([a, b]) => `${a}-${b}`).join(' ');
const parseIv = (t: string): { iv: Iv[] } | null => {
  const parts = t.split(/[\s,]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 7) return null;
  const iv: Iv[] = [];
  for (const p of parts) { const m = /^(\d+)-(\d+)$/.exec(p); if (!m) return null; const a = +m[1], b = +m[2]; if (a >= b || b > 12) return null; iv.push([a, b]); }
  return { iv };
};
const cover = (iv: Iv[]) => { const c = Array(13).fill(0); for (const [a, b] of iv) for (let t = a; t < b; t++) c[t]++; return c; };

// ---------- Merge intervals ----------
export const mergeIntervals: AlgoDef<{ iv: Iv[] }> = {
  id: 'greedy-merge-intervals',
  title: 'Merge Intervals',
  summary: 'Sort by start, then sweep: an interval that starts before the last merged one ends is absorbed (extend the end); otherwise it begins a new group.',
  intuition: 'After sorting by start time, any interval that can overlap the current group must come next in the list. So you only compare with the last merged interval, never with the whole result.',
  invariant: 'The merged list is sorted and non-overlapping, and covers exactly the union of the intervals processed so far.',
  traps: [
    'Sort by start first; without it a late short interval can hide an overlap.',
    'When merging, the new end is max(last.end, cur.end), not cur.end: the later interval may be fully inside the earlier one.',
    'Touching intervals such as [1,3] and [3,5] overlap under the usual statement (start <= last.end); read the problem for the strict version.',
    'Do not mutate the input if the caller reuses it; copy before sorting.',
  ],
  variations: ['Insert Interval into a sorted list in O(n).', 'Interval list intersections with two pointers.', 'Employee free time merges everyone, then reads off the gaps.'],
  problems: [{ n: 56, title: 'Merge Intervals' }, { n: 57, title: 'Insert Interval' }, { n: 986, title: 'Interval List Intersections' }],
  complexity: { time: 'O(n log n)', space: 'O(n)', why: 'Sorting dominates; the sweep itself is a single linear pass.' },
  code: [
    { key: 'sort', text: 'intervals.sort((a, b) => a[0] - b[0]);' },
    { key: 'start', text: 'merged = [intervals[0]];' },
    { key: 'merge', text: 'if (cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);   // overlap: extend' },
    { key: 'new', text: 'else merged.push(cur);                                        // gap: new group' },
    { key: 'done', text: 'return merged;' },
  ],
  presets: [
    { label: 'Classic', input: { iv: [[1, 3], [2, 6], [8, 10], [9, 11]] } },
    { label: 'One swallows another', input: { iv: [[1, 10], [2, 3], [4, 5]] } },
    { label: 'What if they only touch?', input: { iv: [[1, 3], [3, 5]] } },
    { label: 'What if the input is unsorted?', input: { iv: [[7, 9], [1, 3], [4, 5]] } },
  ],
  random: (rng) => ({ iv: randIv(rng) }),
  format: (i) => fmtIv(i.iv),
  parse: parseIv,
  run({ iv }, rec) {
    const s = [...iv].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    rec.frame({ line: 'sort', note: 'First, line the intervals up by start time. After that, anything that overlaps must sit right next to it, so a single left-to-right sweep is enough.', panels: [ivP(s, {}, 'Sorted intervals')], vars: { n: s.length } });
    const m: Iv[] = [[...s[0]]];
    rec.frame({ line: 'start', note: `The first interval ${s[0][0]}-${s[0][1]} becomes our current group.`, panels: [ivP(s, { 0: 'active' }, 'Sorted intervals'), ivP(m, { 0: 'done' }, 'Merged')], vars: {} });
    for (let i = 1; i < s.length; i++) {
      const last = m[m.length - 1];
      rec.compare();
      if (s[i][0] <= last[1]) {
        const ne = Math.max(last[1], s[i][1]);
        rec.frame({ line: 'merge', note: `The next interval starts at ${s[i][0]}, before the current group ends at ${last[1]}, so they overlap and belong together. The group stretches to whichever ends later: ${ne}.`, panels: [ivP(s, { [i]: 'active' }, 'Sorted intervals'), ivP(m, { [m.length - 1]: 'compare' }, 'Merged (before)')], vars: { i } });
        last[1] = ne; rec.write();
        rec.frame({ line: 'merge', note: `The group now covers ${last[0]} to ${last[1]}. Later intervals only need to be checked against this one group.`, panels: [ivP(s, { [i]: 'done' }, 'Sorted intervals'), ivP(m, { [m.length - 1]: 'done' }, 'Merged')], vars: { i } });
      } else {
        m.push([...s[i]]); rec.write();
        rec.frame({ line: 'new', note: `This one starts at ${s[i][0]}, after the group ended at ${last[1]}. There is a gap, and since everything after it starts even later, nothing can reach back: it opens a new group.`, panels: [ivP(s, { [i]: 'active' }, 'Sorted intervals'), ivP(m, { [m.length - 1]: 'found' }, 'Merged')], vars: { i } });
      }
    }
    rec.frame({ line: 'done', note: `Done: ${s.length} intervals collapse into ${m.length} separate block${m.length === 1 ? '' : 's'}, using one sweep of ${s.length - 1} comparisons after sorting.`, panels: [ivP(m, Object.fromEntries(m.map((_, i) => [i, 'done'])), 'Merged')], vars: { count: m.length } });
    return m;
  },
  reference({ iv }) {
    const c = cover(iv);
    const out: Iv[] = [];
    for (let t = 0; t < 12; t++) if (c[t] > 0) { if (out.length && out[out.length - 1][1] === t) out[out.length - 1][1] = t + 1; else out.push([t, t + 1]); }
    return out;
  },
};

// ---------- Meeting rooms II ----------
export const meetingRooms: AlgoDef<{ iv: Iv[] }> = {
  id: 'greedy-meeting-rooms',
  title: 'Meeting Rooms II (Sweep Line)',
  summary: 'Sort all starts and all ends separately; sweep through the starts, and a meeting reuses a room if some earlier meeting has already ended by its start.',
  intuition: 'The number of rooms needed equals the largest number of meetings running at the same time. You do not need to know which meeting leaves; only that the earliest ending time is at or before the new start, in which case a room frees up.',
  invariant: 'rooms is the number of meetings among those started so far that have not ended before the current start (the peak so far).',
  traps: [
    'A meeting ending at time t and another starting at t do not conflict: compare with start >= end, not start > end.',
    'Sort starts and ends independently; pairing them by meeting is unnecessary for the count.',
    'Advance the end pointer by one per reuse, not by a loop that frees many at once (that is the heap version).',
    'A min-heap of end times gives the same answer and also tells you which room to assign.',
  ],
  variations: ['Meeting Rooms I: can one person attend all (any overlap means false).', 'Min-heap of end times (assigns rooms).', 'Maximum overlapping intervals, also used for "most crowded time".'],
  problems: [{ n: 253, title: 'Meeting Rooms II' }, { n: 252, title: 'Meeting Rooms' }, { n: 1094, title: 'Car Pooling' }],
  complexity: { time: 'O(n log n)', space: 'O(n)', why: 'Two sorts dominate; the sweep is linear.' },
  code: [
    { key: 'sort', text: 'starts.sort(); ends.sort();' },
    { key: 'reuse', text: 'if (starts[i] >= ends[e]) e++;   // someone left: reuse their room' },
    { key: 'open', text: 'else rooms++;                     // everyone still busy: open a room' },
    { key: 'done', text: 'return rooms;' },
  ],
  presets: [
    { label: 'Classic', input: { iv: [[0, 3], [1, 5], [4, 8], [6, 9]] } },
    { label: 'What if meetings are back to back?', input: { iv: [[1, 3], [3, 5], [5, 7]] } },
    { label: 'What if all overlap?', input: { iv: [[1, 6], [2, 7], [3, 8]] } },
    { label: 'Single meeting', input: { iv: [[2, 4]] } },
  ],
  random: (rng) => ({ iv: randIv(rng) }),
  format: (i) => fmtIv(i.iv),
  parse: parseIv,
  run({ iv }, rec) {
    const starts = iv.map((x) => x[0]).sort((a, b) => a - b);
    const ends = iv.map((x) => x[1]).sort((a, b) => a - b);
    let e = 0, rooms = 0;
    const view = (i: number, hl: Record<number, Mark> = {}) => [
      ivP(iv, hl, 'Meetings (the dashed line is the current start time)', i < starts.length ? starts[i] : undefined),
      arrP(starts, { [i]: 'active' }, [{ name: 'i', index: i }], 'Sorted starts'),
      arrP(ends, e < ends.length ? { [e]: 'compare' } : {}, e < ends.length ? [{ name: 'e', index: e }] : [], 'Sorted ends (e = earliest end not yet freed)'),
    ];
    rec.frame({ line: 'sort', note: 'To count rooms we do not need to know which meeting is which. We only need to know, at each start, whether some earlier meeting has already finished. So sort the start times and the end times separately.', panels: view(0), vars: {} });
    for (let i = 0; i < starts.length; i++) {
      rec.compare();
      if (starts[i] >= ends[e]) {
        rec.frame({ line: 'reuse', note: `A meeting starts at ${starts[i]}, and the earliest meeting to finish ended at ${ends[e]}. That room is already empty, so the new meeting takes it and we need no extra room.`, panels: view(i), vars: { rooms, start: starts[i] } });
        e++;
      } else {
        rooms++;
        rec.frame({ line: 'open', note: `A meeting starts at ${starts[i]}, but even the earliest-finishing one only ends at ${ends[e]}. Every room is busy, so we must open a new one (${rooms} rooms now).`, panels: view(i), vars: { rooms, start: starts[i] } });
      }
    }
    rec.frame({ line: 'done', note: `The busiest moment has ${rooms} meeting${rooms === 1 ? '' : 's'} at once, so ${rooms} room${rooms === 1 ? ' is' : 's are'} needed. Rooms needed = the most overlap at any one time.`, panels: view(starts.length - 1), vars: { rooms } });
    return rooms;
  },
  reference({ iv }) { return Math.max(...cover(iv)); },
};

// ---------- Interval scheduling ----------
export const intervalScheduling: AlgoDef<{ iv: Iv[] }> = {
  id: 'greedy-interval-scheduling',
  title: 'Interval Scheduling (Earliest End First)',
  summary: 'To fit the most non-overlapping intervals, sort by end time and repeatedly take the one that finishes first among those that start after the last chosen end.',
  intuition: 'Finishing as early as possible leaves the most room for everything else. Any optimal schedule can swap its first interval for the one ending earliest without losing anything, which is the exchange argument behind the greedy rule.',
  invariant: 'The chosen set is a maximum-size compatible set among the intervals considered so far, and lastEnd is the earliest possible finish time for that size.',
  traps: [
    'Sort by END time, not by start time and not by length: shortest-first and earliest-start-first both have counterexamples.',
    'Touching intervals (one ends where the next starts) are compatible: use start >= lastEnd.',
    'Non-overlapping Intervals asks for the minimum removed, which is n minus this answer.',
    'Weighted intervals (each has a value) break greedy; that needs DP with binary search.',
  ],
  variations: ['Minimum arrows to burst balloons: same sort-by-end sweep.', 'Weighted job scheduling: DP.', 'Activity selection is this exact problem.'],
  problems: [{ n: 435, title: 'Non-overlapping Intervals' }, { n: 452, title: 'Minimum Number of Arrows to Burst Balloons' }, { n: 646, title: 'Maximum Length of Pair Chain' }],
  complexity: { time: 'O(n log n)', space: 'O(1) extra', why: 'The sort dominates; the sweep is one pass.' },
  code: [
    { key: 'sort', text: 'intervals.sort((a, b) => a[1] - b[1]);   // by end time' },
    { key: 'take', text: 'if (cur[0] >= lastEnd) { count++; lastEnd = cur[1]; }' },
    { key: 'skip', text: 'else /* overlaps the last chosen one: skip */;' },
    { key: 'done', text: 'return count;' },
  ],
  presets: [
    { label: 'Classic', input: { iv: [[1, 3], [2, 4], [3, 5], [0, 7], [5, 9]] } },
    { label: 'What if sorting by start time? (long one blocks many)', input: { iv: [[0, 10], [1, 2], [3, 4], [5, 6]] } },
    { label: 'All overlap', input: { iv: [[1, 5], [2, 6], [3, 7]] } },
    { label: 'Single', input: { iv: [[4, 8]] } },
  ],
  random: (rng) => ({ iv: randIv(rng, 1, 7) }),
  format: (i) => fmtIv(i.iv),
  parse: parseIv,
  run({ iv }, rec) {
    const s = [...iv].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const taken: Record<number, Mark> = {};
    let last = -Infinity, count = 0;
    const view = (i: number, cur: Mark) => [ivP(s, { ...taken, [i]: cur }, 'Sorted by end time (done = chosen, dim = skipped)', last === -Infinity ? undefined : last), itemsP('Chosen', Object.keys(taken).filter((k) => taken[+k] === 'done').map((k) => `${s[+k][0]}-${s[+k][1]}`))];
    rec.frame({ line: 'sort', note: 'The key idea: pick the interval that finishes first. It leaves the most room for everything else, so choosing it can never hurt. That is why we line them up by end time.', panels: [ivP(s, {}, 'Sorted by end time')], vars: {} });
    for (let i = 0; i < s.length; i++) {
      rec.compare();
      if (s[i][0] >= last) {
        count++; last = s[i][1]; taken[i] = 'done'; rec.write();
        rec.frame({ line: 'take', note: `This one starts at ${s[i][0]}, after our last pick ended, so it fits. Take it; we are free again from ${last}.`, panels: view(i, 'done'), vars: { count, lastEnd: last } });
      } else {
        taken[i] = 'dim';
        rec.frame({ line: 'skip', note: `This one starts at ${s[i][0]}, before our last pick ended at ${last}, so it clashes. Skip it: the pick we already made finishes no later, so it is at least as good.`, panels: view(i, 'dim'), vars: { count, lastEnd: last } });
      }
    }
    const byStart = [...iv].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let le = -Infinity, sc = 0;
    for (const x of byStart) if (x[0] >= le) { sc++; le = x[1]; }
    rec.frame({ line: 'done', note: `We can attend ${count} interval${count === 1 ? '' : 's'} without clashes. What if we had sorted by start time instead? That rule would manage only ${sc}${sc < count ? ', because an early-starting long interval blocks many short ones' : ' here, but it can fail on other inputs'}.`, panels: view(-1, 'done'), vars: { count } });
    return count;
  },
  reference({ iv }) {
    let best = 0;
    for (let m = 0; m < 1 << iv.length; m++) {
      const pick = iv.filter((_, i) => m & (1 << i)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if (pick.every((x, i) => !i || pick[i - 1][1] <= x[0])) best = Math.max(best, pick.length);
    }
    return best;
  },
};
