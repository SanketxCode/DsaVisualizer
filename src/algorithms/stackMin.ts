import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

type Op = ['push', number] | ['pop'] | ['top'] | ['getMin'];
interface In { ops: Op[] }

export const stackMin: AlgoDef<In> = {
  id: 'stack-min',
  layout: 'columns',
  title: 'Min Stack',
  summary: 'A stack that also returns its minimum in O(1), by storing the running minimum next to each element.',
  intuition: 'The minimum only changes when you push or pop. If each entry remembers "the minimum of everything at or below me", then popping simply reveals the previous minimum, with no search.',
  invariant: 'mins[k] is the minimum of vals[0..k], so mins[top] is the minimum of the whole stack.',
  traps: [
    'Push the new minimum even when it equals the current one in the single-stack-of-pairs design, or a pop will lose it.',
    'Calling pop, top or getMin on an empty stack: define the behaviour (the problem usually guarantees non-empty).',
    'A separate min-stack must push on <= (not <), otherwise duplicates of the minimum break after a pop.',
    'Tracking a single min variable fails: after popping the minimum you cannot recover the previous one.',
  ],
  variations: ['Max stack (also needs pop of the max element: use a stack plus a sorted structure).', 'O(1) extra space trick: store value - min differences.', 'Queue with O(1) min using two stacks.'],
  problems: [{ n: 155, title: 'Min Stack' }, { n: 716, title: 'Max Stack' }, { n: 232, title: 'Implement Queue using Stacks' }],
  complexity: { time: 'O(1) per operation', space: 'O(n)', why: 'Each operation touches only the top of two parallel stacks; the second stack doubles the memory.' },
  code: [
    { key: 'init', text: 'vals = []; mins = [];' },
    { key: 'push', text: 'push(x): vals.push(x); mins.push(Math.min(x, mins.at(-1) ?? x));' },
    { key: 'pop', text: 'pop(): vals.pop(); mins.pop();' },
    { key: 'top', text: 'top(): return vals.at(-1);' },
    { key: 'getMin', text: 'getMin(): return mins.at(-1);' },
    { key: 'done', text: '// all operations done' },
  ],
  presets: [
    { label: 'What if the smallest gets removed?', input: { ops: [['push', 5], ['push', 2], ['push', 7], ['getMin'], ['pop'], ['pop'], ['getMin'], ['top']] } },
    { label: 'What if the smallest value appears twice?', input: { ops: [['push', 3], ['push', 1], ['push', 1], ['pop'], ['getMin'], ['pop'], ['getMin']] } },
    { label: 'What if every new value is smaller?', input: { ops: [['push', 9], ['push', 6], ['push', 3], ['getMin'], ['pop'], ['getMin']] } },
  ],
  random: (rng) => {
    const ops: Op[] = [['push', randInt(rng, 1, 9)]];
    let size = 1;
    const n = randInt(rng, 3, 10);
    for (let k = 0; k < n; k++) {
      const r = rng();
      if (r < 0.45 || size === 0) { ops.push(['push', randInt(rng, 1, 9)]); size++; }
      else if (r < 0.65) { ops.push(['pop']); size--; }
      else if (r < 0.8) ops.push(['top']);
      else ops.push(['getMin']);
    }
    return { ops };
  },
  format: (i) => i.ops.map((o) => (o[0] === 'push' ? `push(${o[1]})` : `${o[0]}()`)).join(' '),
  run({ ops }, rec) {
    const vals: number[] = [];
    const mins: number[] = [];
    const out: (number | null)[] = [];
    const view = () => [
      { kind: 'items' as const, title: 'The stack of values (newest on the right)', variant: 'stack' as const, items: [...vals] },
      { kind: 'items' as const, title: 'Smallest value at or below each one (the note beside it)', variant: 'stack' as const, items: [...mins] },
      { kind: 'array' as const, title: 'Answers given so far', items: [...out] },
    ];
    rec.frame({ line: 'init', note: 'Two piles side by side: the values, and next to each one, the smallest value in the pile up to that point.', panels: view(), vars: { ops: ops.length } });
    for (const op of ops) {
      if (op[0] === 'push') {
        const x = op[1];
        const m = mins.length ? Math.min(x, mins[mins.length - 1]) : x;
        rec.compare();
        vals.push(x); mins.push(m); rec.write(2);
        rec.frame({ line: 'push', note: `Add ${x}. The smallest below it was ${mins.length > 1 ? mins[mins.length - 2] : 'nothing'}, so the smallest so far is now ${m}, and we write that next to it.`, panels: view(), vars: { x, min: m } });
      } else if (op[0] === 'pop') {
        const x = vals.pop()!; mins.pop(); rec.write(2);
        rec.frame({ line: 'pop', note: `Remove ${x} from both piles. The smallest goes back to ${mins.length ? mins[mins.length - 1] : 'nothing'} instantly, because it was already written down.`, panels: view(), vars: { popped: x } });
      } else if (op[0] === 'top') {
        out.push(vals[vals.length - 1]);
        rec.frame({ line: 'top', note: `The newest value is ${vals[vals.length - 1]}.`, panels: view(), vars: { top: vals[vals.length - 1] } });
      } else {
        out.push(mins[mins.length - 1]);
        rec.frame({ line: 'getMin', note: `The smallest value is just the note on top: ${mins[mins.length - 1]}. No searching needed.`, panels: view(), vars: { min: mins[mins.length - 1] } });
      }
    }
    rec.frame({ line: 'done', note: `Takeaway: ${ops.length} operations, each a single quick step, even finding the smallest. Writing the answer down beside each value is what made popping safe: the previous smallest was already waiting.`, panels: view(), vars: {} });
    return out;
  },
  reference({ ops }) {
    const s: number[] = []; const out: number[] = [];
    for (const o of ops) { if (o[0] === 'push') s.push(o[1]); else if (o[0] === 'pop') s.pop(); else if (o[0] === 'top') out.push(s[s.length - 1]); else out.push(Math.min(...s)); }
    return out;
  },
};
