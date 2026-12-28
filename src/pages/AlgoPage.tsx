import { useEffect, useMemo, useState } from 'react';
import { algoById } from '../algorithms/registry';
import { mulberry32, runTrace } from '../engine/record';
import { PanelView } from '../panels/Panels';
import { usePlayer } from '../hooks/usePlayer';
import { asked } from '../data/asked';
import { entryById } from '../curriculum';
import type { Status } from '../lib/progress';

export function AlgoPage({ id, status, onStatus }: { id: string; status: Status; onStatus: (s: Status) => void }) {
  const algo = algoById(id)!;
  const [input, setInput] = useState(algo.presets[0].input);
  const [text, setText] = useState(algo.format(algo.presets[0].input));
  const [bad, setBad] = useState(false);
  const [seed, setSeed] = useState(1);
  const trace = useMemo(() => runTrace(algo, input), [algo, input]);
  const p = usePlayer(trace.frames.length, trace);
  const frame = trace.frames[p.index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); p.next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); p.prev(); }
      else if (e.key === ' ') { e.preventDefault(); p.setPlaying(); }
      else if (e.key === 'r') p.restart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p]);

  const apply = (v: typeof input) => { setInput(v); setText(algo.format(v)); setBad(false); };
  const askedHere = asked.filter((a) => a.algos.includes(id));
  const btn = 'rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-slate-100 hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-40';

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <a href="#/" className="text-sm text-cyan-300 hover:underline">← All algorithms</a>
      <header className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{algo.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">{algo.summary}</p>
        </div>
        <label className="text-sm text-slate-300">Status{' '}
          <select value={status} onChange={(e) => onStatus(e.target.value as Status)} className="ml-1 rounded-md border border-slate-600 bg-slate-800 px-2 py-1">
            <option value="new">New</option><option value="practising">Practising</option><option value="confident">Confident</option>
          </select>
        </label>
      </header>

      <section className="mt-4 flex flex-wrap items-center gap-2" aria-label="Input">
        <select aria-label="Preset input" className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm" onChange={(e) => apply(algo.presets[Number(e.target.value)].input)} defaultValue="">
          <option value="" disabled>Preset…</option>
          {algo.presets.map((pr, i) => <option key={i} value={i}>{pr.label}</option>)}
        </select>
        <button className={btn} onClick={() => { const s = seed + 1; setSeed(s); apply(algo.random(mulberry32(s * 7919))); }}>New random input</button>
        {algo.parse ? (
          <input aria-label="Edit input" value={text} onChange={(e) => { setText(e.target.value); const v = algo.parse!(e.target.value); if (v) { setInput(v); setBad(false); } else setBad(true); }}
            className={`min-w-0 flex-1 rounded-md border bg-slate-900 px-2 py-1.5 text-sm ${bad ? 'border-rose-400' : 'border-slate-600'}`} />
        ) : <code className="text-xs text-slate-400">{algo.format(input)}</code>}
        {bad && <span className="text-xs text-rose-300">Not a valid input for this algorithm.</span>}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4" aria-label="Visualisation">
          {frame.panels.map((pn, i) => <PanelView key={i} panel={pn} />)}
        </section>
        <aside className="space-y-3">
          <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-[12.5px] leading-6" aria-label="Code">
            {algo.code.map((c) => <div key={c.key} className={`whitespace-pre rounded px-1 ${c.key === frame.line ? 'bg-cyan-500/25 text-white' : 'text-slate-400'}`}>{c.text}</div>)}
          </pre>
          <dl className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm" aria-label="Variables">
            {Object.entries(frame.vars).length === 0 && <span className="text-slate-500">No variables yet.</span>}
            {Object.entries(frame.vars).map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-slate-400">{k}</dt><dd className="font-mono text-slate-100">{String(v)}</dd></div>)}
            <div className="mt-2 flex justify-between border-t border-slate-800 pt-2 text-xs text-slate-400"><span>comparisons {frame.ops.comparisons}</span><span>writes {frame.ops.writes}</span></div>
          </dl>
        </aside>
      </div>

      <section className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4" aria-label="Controls">
        <p className="min-h-12 text-base text-slate-100" role="status" aria-live="polite">{frame.note}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className={btn} onClick={p.restart} aria-label="Restart">⏮</button>
          <button className={btn} onClick={p.prev} disabled={p.index === 0} aria-label="Step back">◀ Back</button>
          <button className={`${btn} min-w-24 border-cyan-400`} onClick={p.setPlaying}>{p.playing ? 'Pause' : p.index >= p.last ? 'Done' : 'Play'}</button>
          <button className={btn} onClick={p.next} disabled={p.index >= p.last} aria-label="Step forward">Next ▶</button>
          <input type="range" min={0} max={p.last} value={p.index} onChange={(e) => p.setIndex(Number(e.target.value))} aria-label="Step" className="min-w-32 flex-1" />
          <span className="text-xs text-slate-400">{p.index + 1} / {trace.frames.length}</span>
          <label className="text-xs text-slate-400">Speed{' '}
            <select value={p.speed} onChange={(e) => p.setSpeed(Number(e.target.value))} className="rounded border border-slate-600 bg-slate-800 px-1 py-0.5">
              <option value={0.5}>0.5x</option><option value={1}>1x</option><option value={2}>2x</option><option value={4}>4x</option>
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Keys: space play/pause, ← → step, r restart.</p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 p-4"><h2 className="font-semibold text-white">Intuition</h2><p className="mt-1 text-sm text-slate-300">{algo.intuition}</p>
          <h3 className="mt-3 font-semibold text-white">Invariant</h3><p className="mt-1 text-sm text-slate-300">{algo.invariant}</p>
          <h3 className="mt-3 font-semibold text-white">Complexity</h3><p className="mt-1 text-sm text-slate-300">Time {algo.complexity.time}. Space {algo.complexity.space}. {algo.complexity.why}</p></div>
        <div className="rounded-xl border border-slate-800 p-4"><h2 className="font-semibold text-white">Traps</h2><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{algo.traps.map((t) => <li key={t}>{t}</li>)}</ul>
          <h3 className="mt-3 font-semibold text-white">Variations</h3><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{algo.variations.map((t) => <li key={t}>{t}</li>)}</ul></div>
        <div className="rounded-xl border border-slate-800 p-4"><h2 className="font-semibold text-white">Practise on LeetCode</h2><ul className="mt-1 space-y-1 text-sm text-slate-300">{algo.problems.map((q) => <li key={q.n}>#{q.n} {q.title}</li>)}</ul></div>
        <div className="rounded-xl border border-slate-800 p-4"><h2 className="font-semibold text-white">Reported in interviews</h2>
          {askedHere.length === 0 ? <p className="mt-1 text-sm text-slate-500">No candidate report mapped to this yet.</p> :
            <ul className="mt-1 space-y-1 text-sm text-slate-300">{askedHere.map((a, i) => <li key={i}>{a.company}: {a.problem}{a.lc ? ` (#${a.lc})` : ''}, <a className="text-cyan-300 hover:underline" href={a.url} target="_blank" rel="noreferrer">post, {a.posted}</a></li>)}</ul>}
        </div>
      </section>
      <p className="mt-6 text-xs text-slate-600">{entryById(id)?.title}</p>
    </div>
  );
}
