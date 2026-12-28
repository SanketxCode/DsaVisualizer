import type { AlgoDef, Mark } from '../engine/types';
import { mulberry32, randInt } from '../engine/record';

interface In { stream: number[]; k: number; seed: number }
interface Out { size: number; subset: boolean }

export const reservoir: AlgoDef<In> = {
  id: 'math-reservoir',
  title: 'Reservoir Sampling',
  summary: 'Keep a uniform random sample of k items from a stream of unknown length using O(k) memory.',
  intuition: 'Fill the reservoir with the first k items. Item number i (1-based) then enters with probability k / i, replacing a random slot. A short induction shows every item seen so far has the same chance k / i of being present.',
  invariant: 'After i items, each of them is in the reservoir with probability exactly min(1, k / i).',
  traps: [
    'The replacement slot must be uniform in 0..k-1, and the entry probability k / i uses the 1-based index i.',
    'Draw j = random in [0, i) (0-based i) and replace only if j < k; that single draw does both.',
    'The stream length is not known up front; do not first count it.',
    'Seeded here so the demo is reproducible; real code uses a real RNG.',
  ],
  variations: ['k = 1: keep the current item with probability 1/i.', 'Weighted reservoir sampling (A-Res).', 'Random node from a linked list (LC 382).'],
  problems: [{ n: 382, title: 'Linked List Random Node' }, { n: 398, title: 'Random Pick Index' }],
  complexity: { time: 'O(n)', space: 'O(k)', why: 'One constant-time step per stream item.' },
  code: [
    { key: 'fill', text: 'for i < k: reservoir[i] = stream[i]' },
    { key: 'draw', text: 'for i >= k: j = random integer in [0, i]' },
    { key: 'replace', text: '  if (j < k) reservoir[j] = stream[i];' },
    { key: 'done', text: 'return reservoir;' },
  ],
  presets: [
    { label: 'Keep 3 of a stream of 8', input: { stream: [10, 20, 30, 40, 50, 60, 70, 80], k: 3, seed: 7 } },
    { label: 'What if we keep just 1? Later items rarely win', input: { stream: [1, 2, 3, 4, 5], k: 1, seed: 3 } },
    { label: 'What if the stream is shorter than the sample?', input: { stream: [4, 5], k: 5, seed: 1 } },
    { label: 'What if we keep everything?', input: { stream: [1, 2, 3], k: 3, seed: 9 } },
  ],
  random: (rng) => ({ stream: Array.from({ length: randInt(rng, 1, 9) }, (_, i) => i * 3 + randInt(rng, 0, 2)), k: randInt(rng, 1, 4), seed: randInt(rng, 1, 1000) }),
  format: (i) => `stream=[${i.stream}] k=${i.k} seed=${i.seed}`,
  run({ stream, k, seed }, rec) {
    const rng = mulberry32(seed);
    const res: number[] = [];
    const view = (i: number, marks: Record<number, Mark>) => [
      { kind: 'array' as const, title: 'Items arriving one at a time (we never see the future)', items: stream, marks: i >= 0 ? { [i]: 'active' as Mark } : {} },
      { kind: 'array' as const, title: `Our sample so far (room for ${k})`, items: res.length ? res : ['empty'], marks },
    ];
    rec.frame({ line: 'fill', note: `The first ${Math.min(k, stream.length)} items always go straight into the reservoir. The random draws use seed ${seed}, so the run repeats.`, panels: view(-1, {}), vars: { k, seed } });
    stream.forEach((x, i) => {
      if (i < k) {
        res.push(x);
        rec.write();
        rec.frame({ line: 'fill', note: `Item ${i + 1} (${x}): the reservoir is not full yet, so it is kept.`, panels: view(i, { [res.length - 1]: 'found' }), vars: { i } });
        return;
      }
      const j = Math.floor(rng() * (i + 1));
      rec.compare();
      if (j < k) {
        const old = res[j];
        res[j] = x;
        rec.write();
        rec.frame({ line: 'replace', note: `Item ${i + 1} (${x}) rolled a lucky number: its chance of getting in was ${k} out of ${i + 1}. It kicks out ${old} from the sample.`, panels: view(i, { [j]: 'found' }), vars: { i, j } });
      } else {
        rec.frame({ line: 'draw', note: `Item ${i + 1} (${x}) only had a ${k} out of ${i + 1} chance and did not get it, so it is skipped and the sample stays as it is.`, panels: view(i, {}), vars: { i, j } });
      }
    });
    rec.frame({ line: 'done', note: `Final sample: [${res.join(', ')}]. Every one of the ${stream.length} items had the same ${Math.min(k, stream.length)} in ${stream.length} chance of ending up here, even though we only ever stored ${Math.min(k, stream.length)} of them.`, panels: view(-1, {}), vars: { size: res.length } });
    const pool = [...stream];
    const subset = res.every((x) => { const p = pool.indexOf(x); if (p < 0) return false; pool.splice(p, 1); return true; });
    return { size: res.length, subset } as Out;
  },
  reference({ stream, k }) { return { size: Math.min(k, stream.length), subset: true } as Out; },
};
