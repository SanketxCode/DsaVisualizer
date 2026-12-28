import { stages } from '../roadmap';
import { entryById } from '../curriculum';
import { algoById } from '../algorithms/registry';
import { asked } from '../data/asked';
import type { Status } from '../lib/progress';

const dot: Record<Status, string> = { new: 'border-slate-600', practising: 'border-amber-400 bg-amber-400/40', confident: 'border-emerald-400 bg-emerald-400' };

export function Roadmap({ status, onStatus }: { status: Record<string, Status>; onStatus: (id: string, s: Status) => void }) {
  const st = (id: string): Status => status[id] ?? 'new';
  const ready = (ids: string[]) => ids.filter((id) => algoById(id));
  const all = stages.flatMap((s) => ready(s.ids));
  const done = all.filter((id) => st(id) === 'confident').length;
  const nextId = all.find((id) => st(id) !== 'confident') ?? null;
  const nextStage = stages.findIndex((s) => nextId && s.ids.includes(nextId));
  const askedIds = new Set(asked.flatMap((a) => a.algos));
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight text-white">Your roadmap</h1>
      <p className="mt-3 text-lg text-slate-400">One path through everything an SDE-2 interview asks, in the order that makes each topic easier than the last.</p>

      <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-end justify-between gap-4">
          <div><div className="text-3xl font-bold text-white">{pct}%</div><div className="text-sm text-slate-400">{done} of {all.length} topics marked "Got it"</div></div>
          {nextId && <a href={`#/a/${nextId}`} className="rounded-full bg-cyan-400 px-5 py-3 text-base font-semibold text-slate-950 hover:bg-cyan-300">{done === 0 ? 'Start' : 'Next up'}: {entryById(nextId)?.title} →</a>}
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress"><div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${pct}%` }} /></div>
      </div>

      <ol className="mt-10">
        {stages.map((stage, si) => {
          const ids = ready(stage.ids);
          const n = ids.filter((id) => st(id) === 'confident').length;
          const complete = ids.length > 0 && n === ids.length;
          const current = si === nextStage;
          return (
            <li key={stage.id} className="relative pb-10 pl-14 last:pb-0">
              {si < stages.length - 1 && <span className="absolute left-[19px] top-10 h-full w-0.5 bg-slate-800" aria-hidden />}
              <span className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold ${complete ? 'border-emerald-400 bg-emerald-400 text-slate-950' : current ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200' : 'border-slate-700 text-slate-400'}`} aria-hidden>{complete ? '✓' : si + 1}</span>
              <details open={current} className="group">
                <summary className="cursor-pointer list-none">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-xl font-semibold text-white group-hover:text-cyan-200">{stage.title}</h2>
                    <span className="text-xs text-slate-500">{n}/{ids.length} · {stage.pace}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{stage.goal}</p>
                </summary>
                <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                  <p className="text-sm text-slate-300"><span className="font-medium text-white">Why now: </span>{stage.why}</p>
                  <ul className="mt-3 space-y-1">
                    {ids.map((id) => {
                      const e = entryById(id)!;
                      const s = st(id);
                      return (
                        <li key={id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-800/60">
                          <button onClick={() => onStatus(id, s === 'confident' ? 'new' : 'confident')} aria-label={s === 'confident' ? `Unmark ${e.title}` : `Mark ${e.title} as got it`} aria-pressed={s === 'confident'} title="Mark as got it"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[11px] text-slate-950 ${dot[s]}`}>{s === 'confident' ? '✓' : ''}</button>
                          <a href={`#/a/${id}`} className={`flex-1 text-[15px] hover:text-cyan-200 ${id === nextId ? 'font-semibold text-cyan-100' : 'text-slate-200'}`}>{e.title}</a>
                          {askedIds.has(id) && <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-200">asked</span>}
                          {id === nextId && <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[11px] text-cyan-200">next</span>}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 border-t border-slate-800 pt-3 text-sm text-slate-400"><span className="font-medium text-slate-200">You are ready to move on when: </span>{stage.checkpoint}</p>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
