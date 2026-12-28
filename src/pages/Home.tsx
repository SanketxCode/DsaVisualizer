import { tracks } from '../curriculum';
import { algoById } from '../algorithms/registry';
import type { Status } from '../lib/progress';

const tierLabel = ['Must know', 'Expected', 'Stretch'];

export function Home({ status, last }: { status: Record<string, Status>; last: string | null }) {
  const lastAlgo = last ? algoById(last) : null;
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-8">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-400">SDE-2 prep</p>
      <h1 className="mt-1 text-3xl font-bold text-white">AlgoViz</h1>
      <p className="mt-2 max-w-xl text-sm text-slate-400">Watch each algorithm run step by step, then see where candidates were actually asked it.</p>
      {lastAlgo && <a href={`#/a/${lastAlgo.id}`} className="mt-4 inline-block rounded-md border border-cyan-400 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-500/10">Continue: {lastAlgo.title}</a>}
      <div className="mt-8 space-y-8">
        {tracks.map((t) => (
          <section key={t.id} aria-labelledby={`t-${t.id}`}>
            <h2 id={`t-${t.id}`} className="text-lg font-semibold text-white">{t.title}</h2>
            <p className="text-sm text-slate-500">{t.blurb}</p>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {t.entries.map((en) => {
                const ready = !!algoById(en.id);
                const st = status[en.id] ?? 'new';
                const inner = (<><span>{en.title}</span><span className="text-[11px] text-slate-500">{ready ? (st === 'new' ? tierLabel[en.tier] : st) : 'coming soon'}</span></>);
                return <li key={en.id}>{ready
                  ? <a href={`#/a/${en.id}`} className="flex items-center justify-between rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-100 hover:border-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">{inner}</a>
                  : <div className="flex items-center justify-between rounded-md border border-slate-800 px-3 py-2 text-sm text-slate-600">{inner}</div>}</li>;
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
