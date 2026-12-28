import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { AlgoPage } from './pages/AlgoPage';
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
      {algo ? <AlgoPage key={algo.id} id={algo.id} status={state.status[algo.id] ?? 'new'} onStatus={(s) => setStatus(algo.id, s)} /> : <Home status={state.status} last={state.last} />}
    </div>
  );
}
