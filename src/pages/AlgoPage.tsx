import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { algoById } from '../algorithms/registry';
import { mulberry32, runTrace } from '../engine/record';
import { PanelView } from '../panels/Panels';
import { usePlayer } from '../hooks/usePlayer';
import { asked } from '../data/asked';
import { entryById, trackOf } from '../curriculum';
import type { Status } from '../lib/progress';
import { Legend, usedMarks } from '../components/Legend';
import { ControlBar } from '../components/ControlBar';

const statuses: { id: Status; label: string }[] = [{ id: 'new', label: 'New' }, { id: 'practising', label: 'Practising' }, { id: 'confident', label: 'Got it' }];

export function AlgoPage({ id, status, onStatus }: { id: string; status: Status; onStatus: (s: Status) => void }) {
  const algo = algoById(id)!;
  const track = trackOf(id);
  const siblings = (track?.entries ?? []).filter((e) => algoById(e.id));
  const at = siblings.findIndex((e) => e.id === id);
  const [input, setInput] = useState(algo.presets[0].input);
  const [text, setText] = useState(algo.format(algo.presets[0].input));
  const [editing, setEditing] = useState(false);
  const [bad, setBad] = useState(false);
  const [seed, setSeed] = useState(1);
  const [tab, setTab] = useState<'watch' | 'learn'>('watch');
  const trace = useMemo(() => runTrace(algo, input), [algo, input]);
  const marks = useMemo(() => usedMarks(trace.frames), [trace]);
  const p = usePlayer(trace.frames.length, trace);
  const frame = trace.frames[p.index];
  const key = JSON.stringify(input);
  const stageRef = useRef<HTMLDivElement>(null);
  const [minH, setMinH] = useState(0);
  useEffect(() => setMinH(0), [trace]);
  // Keep the stage at the tallest height seen for this input, so the page does not jump while stepping.
  useLayoutEffect(() => { const h = stageRef.current?.offsetHeight ?? 0; if (h > minH) setMinH(h); });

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
  const chip = (on: boolean) => `shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${on ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100' : 'border-slate-700 text-slate-300 hover:border-slate-500'}`;
  const prev = siblings[at - 1];
  const next = siblings[at + 1];

  const picker = (
        <div className="flex rounded-full border border-slate-700 p-0.5 text-xs sm:text-sm" role="radiogroup" aria-label="Your progress">
          {statuses.map((s) => (
            <button key={s.id} role="radio" aria-checked={status === s.id} onClick={() => onStatus(s.id)} className={`rounded-full px-2.5 py-1 transition sm:px-3 sm:py-1.5 ${status === s.id ? 'bg-slate-200 font-medium text-slate-900' : 'text-slate-400 hover:text-white'}`}>{s.label}</button>
          ))}
        </div>
  );
  return (
    <div className="mx-auto max-w-5xl px-4 pb-40 pt-5 sm:px-6">
      <nav className="flex items-center justify-between text-sm" aria-label="Breadcrumb">
        <a href="#/" className="min-w-0 truncate text-slate-400 hover:text-white">← {track?.title ?? 'All topics'}</a>
        <span className="flex shrink-0 gap-3 sm:gap-4">
          {prev && <a href={`#/a/${prev.id}`} className="text-slate-400 hover:text-white" aria-label={`Previous: ${prev.title}`} title={prev.title}>‹<span className="hidden sm:inline"> {prev.title}</span><span className="sm:hidden"> Prev</span></a>}
          {next && <a href={`#/a/${next.id}`} className="text-cyan-300 hover:text-cyan-200" aria-label={`Next: ${next.title}`} title={next.title}><span className="hidden sm:inline">{next.title} </span><span className="sm:hidden">Next </span>›</a>}
        </span>
      </nav>

      <header className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{algo.title}</h1>
          <p className="mt-1.5 text-sm text-slate-300 sm:text-base [@media(max-height:820px)]:hidden">{algo.summary}</p>
        </div>
        <div className="hidden sm:block">{picker}</div>
      </header>

      <div className="mt-4 flex gap-6 border-b border-slate-800" role="tablist">
        {(['watch', 'learn'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`-mb-px border-b-2 pb-2 text-base font-medium transition ${tab === t ? 'border-cyan-400 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>{t === 'watch' ? 'Watch it work' : 'Learn the idea'}</button>
        ))}
      </div>

      {tab === 'watch' ? (
        <>
          <div className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Choose an input">
            <span className="mr-1 shrink-0 text-sm text-slate-500">Try:</span>
            {algo.presets.map((pr, i) => <button key={i} className={chip(JSON.stringify(pr.input) === key)} onClick={() => apply(pr.input)}>{pr.label}</button>)}
            <button className={chip(false)} onClick={() => { const s = seed + 1; setSeed(s); apply(algo.random(mulberry32(s * 7919))); }}>🎲 Random</button>
            {algo.parse && <button className={chip(editing)} onClick={() => setEditing((v) => !v)} aria-expanded={editing}>✎ My own</button>}
          </div>
          {editing && algo.parse && (
            <div className="mt-2">
              <input aria-label="Type your own input" autoFocus value={text} onChange={(e) => { setText(e.target.value); const v = algo.parse!(e.target.value); if (v) { setInput(v); setBad(false); } else setBad(true); }}
                className={`w-full rounded-lg border bg-slate-900 px-3 py-2 text-base ${bad ? 'border-rose-400' : 'border-slate-600'}`} />
              <p className={`mt-1 text-xs ${bad ? 'text-rose-300' : 'text-slate-500'}`}>{bad ? 'That is not a valid input for this one.' : 'Type values and the animation updates instantly.'}</p>
            </div>
          )}

          <section className="mt-4 rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-900/50 p-4 sm:p-6" aria-label="Visualisation">
            <div className="sticky top-14 z-10 mb-6 rounded-xl border border-cyan-400/40 bg-slate-900 px-3 py-1.5 shadow-lg shadow-slate-950/60 sm:px-4 sm:py-3" role="status" aria-live="polite">
              <p className="hidden text-[11px] font-medium uppercase tracking-wider text-cyan-300 sm:block">Step {p.index + 1}</p>
              <p className="mt-0.5 max-h-[15vh] min-h-10 overflow-y-auto text-sm leading-snug text-white sm:max-h-none sm:min-h-12 sm:text-xl"><span className="mr-1.5 text-[11px] font-medium text-cyan-300 sm:hidden">{p.index + 1}.</span>{frame.note}</p>
            </div>
            <div ref={stageRef} style={{ minHeight: minH || undefined }} className={algo.layout === 'columns' ? 'grid items-start gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : 'flex min-h-56 flex-col justify-center gap-8'}>
              {frame.panels.map((pn, i) => <PanelView key={i} panel={pn} />)}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <Legend marks={marks} />
              {(frame.ops.comparisons > 0 || frame.ops.writes > 0) && <span className="text-xs text-slate-500" title="Comparisons and writes so far: how much work the algorithm has done">work so far: {frame.ops.comparisons} comparisons · {frame.ops.writes} writes</span>}
            </div>
          </section>


          {p.index >= p.last && (
            <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-4" aria-label="Finished">
              <p className="text-base text-emerald-100">That is the whole run. Did it click?</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => onStatus(status === 'confident' ? 'practising' : 'confident')} aria-pressed={status === 'confident'} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${status === 'confident' ? 'border-emerald-300 bg-emerald-300 text-slate-950' : 'border-emerald-300/60 text-emerald-100 hover:bg-emerald-300/10'}`}>{status === 'confident' ? '✓ Got it' : 'Mark as Got it'}</button>
                {next ? <a href={`#/a/${next.id}`} className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Next: {next.title} →</a> : <a href="#/roadmap" className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Back to the roadmap →</a>}
              </div>
            </section>
          )}
          <section className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 p-4"><h2 className="text-xs font-medium uppercase tracking-wider text-slate-500">The idea</h2><p className="mt-1 text-sm leading-relaxed text-slate-300">{algo.intuition}</p></div>
            <div className="rounded-2xl border border-slate-800 p-4"><h2 className="text-xs font-medium uppercase tracking-wider text-slate-500">Always true</h2><p className="mt-1 text-sm leading-relaxed text-slate-300">{algo.invariant}</p></div>
          </section>
          <p className="mt-3 text-center text-xs text-slate-600">Space to play or pause · ← → to step · R to restart</p>
        </>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-3 sm:hidden"><span className="text-sm text-slate-400">Your progress</span>{picker}</div>
          <Card title="The idea"><p>{algo.intuition}</p></Card>
          <Card title="Always true"><p>{algo.invariant}</p></Card>
          <Card title="How fast is it?">
            <div className="flex flex-wrap gap-3"><Pill label="Time" value={algo.complexity.time} /><Pill label="Memory" value={algo.complexity.space} /></div>
            <p className="mt-2">{algo.complexity.why}</p>
          </Card>
          <Card title="Watch out for"><List items={algo.traps} /></Card>
          <Card title="Common twists"><List items={algo.variations} /></Card>
          <Card title="Practise on LeetCode">
            <ul className="flex flex-wrap gap-2">{algo.problems.map((q) => <li key={q.n} className="rounded-full border border-slate-700 px-3 py-1 text-sm">#{q.n} {q.title}</li>)}</ul>
          </Card>
          <Card title="Reported in real interviews">
            {askedHere.length === 0 ? <p className="text-slate-500">No candidate report is mapped to this yet.</p> :
              <ul className="space-y-2">{askedHere.map((a, i) => <li key={i}><strong className="text-white">{a.company}</strong>: {a.problem}{a.lc ? ` (#${a.lc})` : ''} <a className="text-cyan-300 hover:underline" href={a.url} target="_blank" rel="noreferrer">read the post ({a.posted})</a></li>)}</ul>}
          </Card>
          <details className="rounded-2xl border border-slate-800 p-4">
            <summary className="cursor-pointer text-sm font-medium text-slate-300">Reference code (optional)</summary>
            <pre className="mt-3 overflow-x-auto text-[13px] leading-6 text-slate-300">{algo.code.map((c) => c.text).join('\n')}</pre>
          </details>
          <p className="text-xs text-slate-600">{entryById(id)?.title}</p>
        </div>
      )}
      {tab === 'watch' && <ControlBar index={p.index} last={p.last} playing={p.playing} speed={p.speed} onToggle={p.setPlaying} onNext={p.next} onPrev={p.prev} onRestart={p.restart} onSeek={p.setIndex} onSpeed={p.setSpeed} />}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-slate-800 p-5"><h2 className="text-sm font-semibold text-white">{title}</h2><div className="mt-2 space-y-2 text-[15px] leading-relaxed text-slate-300">{children}</div></section>;
}
function List({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-1.5 pl-5">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}
function Pill({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-800/70 px-3 py-2"><div className="text-[11px] uppercase tracking-wider text-slate-500">{label}</div><div className="font-mono text-sm text-cyan-200">{value}</div></div>;
}
