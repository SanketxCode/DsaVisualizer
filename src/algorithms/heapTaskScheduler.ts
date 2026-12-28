import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';
import { arrP, itemsP } from './viz';

export const taskScheduler: AlgoDef<{ tasks: string; n: number }> = {
  id: 'heap-task-scheduler',
  layout: 'columns',
  title: 'Task Scheduler (cooldown)',
  summary: 'Each time unit, run the task with the most remaining copies that is not cooling down; a max-heap picks it and a cooldown queue holds tasks until they may run again. Idle slots appear only when nothing is ready.',
  intuition: 'The most frequent task is the bottleneck: its copies must be spaced n units apart, and everything else can be tucked into the gaps. Greedily running the task with the largest remaining count keeps the bottleneck from being stranded at the end with long idle waits.',
  invariant: 'The heap holds exactly the tasks that still have copies left and are off cooldown; the cooldown queue holds tasks that ran within the last n units, ordered by when they become ready.',
  traps: [
    'Cooldown n means n units BETWEEN two equal tasks, so the next run is at time t + n + 1, not t + n.',
    'Put the task back with its decremented count only when it becomes ready, not immediately.',
    'If the heap is empty but the cooldown queue is not, time still advances (an idle slot).',
    'The closed form (maxFreq - 1) * (n + 1) + (number of tasks with maxFreq) is a lower bound; the answer is the max of it and the task count.',
  ],
  variations: ['Closed-form O(1) answer from the maximum frequency.', 'Reorganize String (no two equal adjacent) is n = 1 with output.', 'Return the actual schedule, as shown here.'],
  problems: [{ n: 621, title: 'Task Scheduler' }, { n: 767, title: 'Reorganize String' }, { n: 358, title: 'Rearrange String k Distance Apart' }],
  complexity: { time: 'O(T log 26) = O(T)', space: 'O(1) (at most 26 task types)', why: 'Each time unit does a constant number of heap operations on at most 26 entries.' },
  code: [
    { key: 'release', text: 'while (cool.length && cool[0].ready <= t) heap.push(cool.shift());' },
    { key: 'run', text: 'if (heap.length) { x = heap.pop(); x.count--; if (x.count) cool.push({ ...x, ready: t + n + 1 }); }' },
    { key: 'idle', text: 'else idle;   // nothing ready this unit' },
    { key: 'done', text: 'return t;   // when heap and cool are both empty' },
  ],
  presets: [
    { label: 'What if the same task needs a 2-step rest?', input: { tasks: 'AAABBB', n: 2 } },
    { label: 'What if there is no rest needed?', input: { tasks: 'AAABBB', n: 0 } },
    { label: 'What if one task dominates the list?', input: { tasks: 'AAAAAABCDEFG', n: 2 } },
    { label: 'What if there is only one kind of task?', input: { tasks: 'AAA', n: 2 } },
  ],
  random: (rng) => ({ tasks: Array.from({ length: randInt(rng, 1, 8) }, () => 'ABCD'[randInt(rng, 0, 3)]).join(''), n: randInt(rng, 0, 3) }),
  format: (i) => `${i.tasks} | n=${i.n}`,
  parse: (t) => { const [a, b] = t.split('|'); const n = Number((b ?? '').replace(/n\s*=/i, '')); const s = (a ?? '').trim(); return /^[A-Z]{1,12}$/.test(s) && Number.isInteger(n) && n >= 0 && n <= 4 ? { tasks: s, n } : null; },
  run({ tasks, n }, rec) {
    const cnt = new Map<string, number>();
    for (const ch of tasks) cnt.set(ch, (cnt.get(ch) ?? 0) + 1);
    let heap = [...cnt].map(([k, c]) => ({ k, c }));
    const cool: { k: string; c: number; ready: number }[] = [];
    const slots: string[] = [];
    const sortHeap = () => heap.sort((x, y) => y.c - x.c || x.k.localeCompare(y.k));
    const view = (hi: Mark = 'active') => [
      arrP(slots, slots.length ? { [slots.length - 1]: hi } : {}, [], 'Schedule so far (one box per time unit, - means idle)'),
      itemsP('Ready to run (task:copies left, most copies first)', heap.map((x) => `${x.k}:${x.c}`), 'queue'),
      itemsP(`Resting (task:copies left @ time it may run again; rest = ${n})`, cool.map((x) => `${x.k}:${x.c}@${x.ready}`), 'queue'),
    ];
    sortHeap();
    rec.frame({ line: 'release', note: `The most frequent task (${heap[0].k}, ${heap[0].c} copies) is the bottleneck, since its copies need spacing out. Each time unit we run the ready task with the most copies left, so the bottleneck is never left stranded at the end.`, panels: view(), vars: { t: 0, n } });
    let t = 0;
    while (heap.length || cool.length) {
      t++;
      let released = 0;
      while (cool.length && cool[0].ready <= t) { const x = cool.shift()!; heap.push({ k: x.k, c: x.c }); released++; }
      sortHeap();
      if (released) rec.frame({ line: 'release', note: `Time ${t}: ${released} task${released > 1 ? 's have' : ' has'} finished resting and can run again.`, panels: view(), vars: { t } });
      rec.compare();
      if (heap.length) {
        const x = heap.shift()!;
        slots.push(x.k);
        x.c--;
        if (x.c > 0) cool.push({ k: x.k, c: x.c, ready: t + n + 1 });
        rec.write();
        rec.frame({ line: 'run', note: `Time ${t}: run ${x.k}, the ready task with the most copies left. ${x.c > 0 ? `It must now rest until time ${t + n + 1}, leaving ${n} unit${n === 1 ? '' : 's'} before the next ${x.k}.` : `${x.k} is finished.`}`, panels: view('found'), vars: { t, ran: x.k } });
      } else {
        slots.push('-');
        rec.frame({ line: 'idle', note: `Time ${t}: nothing is ready and everything left is resting, so the machine sits idle. Idle time appears only when there are too few different tasks to fill the gaps.`, panels: view('dim'), vars: { t } });
      }
    }
    rec.frame({ line: 'done', note: `Takeaway: ${tasks.length} task${tasks.length === 1 ? '' : 's'} take ${t} time units, of which ${slots.filter((x) => x === '-').length} ${slots.filter((x) => x === '-').length === 1 ? 'was' : 'were'} idle.`, panels: view('done'), vars: { total: t } });
    return t;
  },
  reference({ tasks, n }) {
    const f = new Map<string, number>();
    for (const ch of tasks) f.set(ch, (f.get(ch) ?? 0) + 1);
    const mx = Math.max(...f.values());
    const cm = [...f.values()].filter((v) => v === mx).length;
    return Math.max(tasks.length, (mx - 1) * (n + 1) + cm);
  },
};
