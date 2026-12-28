import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { AlgoPage } from './pages/AlgoPage';
import { Roadmap } from './pages/Roadmap';
import { algoById } from './algorithms/registry';
import { load, save, type Status } from './lib/progress';

const route = () => window.location.hash.replace(/^#\/?/, '');

export default function App() {
  const [path, setPath] = useState(route());
  const [state, setState] = useState(load);
  useEffect(() => {
    const on = () => setPath(route());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const id = path.startsWith('a/') ? path.slice(2) : null;
  const algo = id ? algoById(id) : null;

  useEffect(() => { if (algo && state.last !== algo.id) { const s = { ...state, last: algo.id }; setState(s); save(s); } }, [algo, state]);
  const setStatus = (aid: string, s: Status) => { const next = { ...state, status: { ...state.status, [aid]: s } }; setState(next); save(next); };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#/" className="text-lg font-bold tracking-tight text-white">Algo<span className="text-cyan-300">Viz</span></a>
          <nav className="flex items-center gap-5 text-sm" aria-label="Main">
            <a href="#/" className={path === '' ? 'text-white' : 'text-slate-400 hover:text-white'}>Topics</a>
            <a href="#/roadmap" className={path === 'roadmap' ? 'text-white' : 'text-slate-400 hover:text-white'}>Roadmap</a>
          </nav>
        </div>
      </header>
      {path === 'roadmap' ? <Roadmap status={state.status} onStatus={setStatus} /> : algo ? <AlgoPage key={algo.id} id={algo.id} status={state.status[algo.id] ?? 'new'} onStatus={(s) => setStatus(algo.id, s)} /> : <>
        {id && <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6" role="status"><p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">We could not find a topic called "{id}". Pick one below or search for it.</p></div>}
        <Home status={state.status} last={state.last} />
      </>}
    </div>
  );
}
