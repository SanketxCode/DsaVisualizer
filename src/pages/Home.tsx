import { useEffect, useMemo, useRef, useState } from 'react';
import { tracks } from '../curriculum';
import { algoById } from '../algorithms/registry';
import { asked } from '../data/asked';
import type { Status } from '../lib/progress';

type Filter = 'core' | 'all' | 'asked' | 'todo';
const filters: { id: Filter; label: string }[] = [
  { id: 'core', label: 'Must know' }, { id: 'asked', label: 'Asked in interviews' }, { id: 'todo', label: 'Not done yet' }, { id: 'all', label: 'Everything' },
];
const accents = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#fb923c', '#f87171', '#2dd4bf', '#c084fc', '#facc15', '#4ade80', '#38bdf8', '#e879f9', '#fb7185', '#a3e635'];
const dot: Record<Status, string> = { new: 'bg-slate-600', practising: 'bg-amber-400', confident: 'bg-emerald-400' };

export function Home({ status, last }: { status: Record<string, Status>; last: string | null }) {
  const [filter, setFilter] = useState<Filter>('core');
  const [q, setQ] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const lastAlgo = last ? algoById(last) : null;
  const askedIds = useMemo(() => new Set(asked.flatMap((a) => a.algos)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === '/' && document.activeElement !== search.current) { e.preventDefault(); search.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const needle = q.trim().toLowerCase();
  const shown = tracks.map((t, ti) => ({
    t, accent: accents[ti % accents.length],
    entries: t.entries.filter((e) => {
      const a = algoById(e.id);
      if (!a) return false;
      if (needle) return (e.title + ' ' + a.summary).toLowerCase().includes(needle);
      if (filter === 'core') return e.tier === 0;
      if (filter === 'asked') return askedIds.has(e.id);
      if (filter === 'todo') return (status[e.id] ?? 'new') !== 'confident';
      return true;
    }),
  })).filter((x) => x.entries.length);
  const total = tracks.flatMap((t) => t.entries).filter((e) => algoById(e.id)).length;
  const done = Object.values(status).filter((s) => s === 'confident').length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <section className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">See how algorithms <span className="text-cyan-300">really</span> work.</h1>
        <p className="mt-3 text-lg text-slate-400">Pick a topic and watch it run, one plain-English step at a time. Built around what candidates are actually asked in SDE-2 interviews.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a topic…  press /" aria-label="Search topics" className="w-full max-w-sm rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-base text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none" />
          <a href="#/roadmap" className="rounded-full border border-cyan-400 px-5 py-3 text-base font-semibold text-cyan-100 hover:bg-cyan-400/10">Follow the roadmap</a>
          {lastAlgo && <a href={`#/a/${lastAlgo.id}`} className="rounded-full bg-cyan-400 px-5 py-3 text-base font-semibold text-slate-950 hover:bg-cyan-300">Continue: {lastAlgo.title} →</a>}
        </div>
        <p className="mt-3 text-sm text-slate-500">{done} of {total} marked "Got it"</p>
      </section>

      {!needle && (
        <div className="mt-8 flex flex-wrap gap-2" role="radiogroup" aria-label="Show">
          {filters.map((f) => (
            <button key={f.id} role="radio" aria-checked={filter === f.id} onClick={() => setFilter(f.id)} className={`rounded-full border px-4 py-1.5 text-sm transition ${filter === f.id ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100' : 'border-slate-700 text-slate-300 hover:border-slate-500'}`}>{f.label}</button>
          ))}
        </div>
      )}

      <div className="mt-8 space-y-12">
        {shown.length === 0 && <p className="text-slate-400">Nothing matches. Try a different word or filter.</p>}
        {shown.map(({ t, accent, entries }) => (
          <section key={t.id} aria-labelledby={`t-${t.id}`}>
            <div className="flex items-baseline gap-3">
              <span className="h-5 w-1.5 rounded-full" style={{ background: accent }} aria-hidden />
              <h2 id={`t-${t.id}`} className="text-xl font-semibold text-white">{t.title}</h2>
              <span className="text-sm text-slate-500">{t.blurb}</span>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((en) => {
                const a = algoById(en.id)!;
                const st = status[en.id] ?? 'new';
                const n = new Set(asked.filter((x) => x.algos.includes(en.id)).map((x) => x.company)).size;
                return (
                  <li key={en.id}>
                    <a href={`#/a/${en.id}`} className="group block h-full rounded-2xl border border-slate-800 bg-slate-900/50 p-4 transition hover:-translate-y-0.5 hover:border-slate-600 hover:bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-white group-hover:text-cyan-200">{en.title}</h3>
                        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dot[st]}`} title={st === 'confident' ? 'Got it' : st === 'practising' ? 'Practising' : 'Not started'} />
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm text-slate-400 sm:mt-1.5 sm:line-clamp-2">{a.summary}</p>
                      {n > 0 && <p className="mt-3 inline-block rounded-full bg-amber-400/10 px-2.5 py-0.5 text-xs text-amber-200">Asked at {n} {n === 1 ? 'company' : 'companies'}</p>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
