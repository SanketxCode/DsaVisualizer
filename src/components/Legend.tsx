import type { Frame, Mark } from '../engine/types';
import { markFill } from '../panels/theme';

const meaning: Record<Mark, string> = {
  active: 'Looking at now', compare: 'Being compared', swap: 'Swapping', done: 'Finished', visited: 'Already seen', found: 'Found it', dim: 'Ignored',
};
const order: Mark[] = ['active', 'compare', 'swap', 'found', 'done', 'visited', 'dim'];

export function usedMarks(frames: Frame[]): Mark[] {
  const seen = new Set<Mark>();
  for (const f of frames) for (const p of f.panels) {
    const rec = p as unknown as Record<string, unknown>;
    for (const key of ['marks', 'nodeMarks', 'edgeMarks']) {
      const m = rec[key];
      if (m && typeof m === 'object') for (const v of Object.values(m as Record<string, Mark>)) seen.add(v);
    }
  }
  return order.filter((m) => seen.has(m));
}

export function Legend({ marks }: { marks: Mark[] }) {
  if (!marks.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400" aria-label="What the colours mean">
      {marks.map((m) => (
        <li key={m} className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: markFill[m], opacity: 0.85, outline: m === 'compare' ? '1px dashed #fff' : undefined }} aria-hidden />
          {meaning[m]}
        </li>
      ))}
    </ul>
  );
}
