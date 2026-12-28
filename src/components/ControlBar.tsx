interface P {
  index: number; last: number; playing: boolean; speed: number;
  onToggle: () => void; onNext: () => void; onPrev: () => void; onRestart: () => void; onSeek: (i: number) => void; onSpeed: (s: number) => void;
}
const speeds = [0.5, 1, 2, 4];

export function ControlBar(p: P) {
  const atEnd = p.index >= p.last;
  const round = 'flex h-11 w-11 items-center justify-center rounded-full border border-slate-600 bg-slate-800 text-slate-100 transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-35';
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/90 backdrop-blur" role="group" aria-label="Playback controls">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:py-3">
        <div className="order-1 flex items-center gap-2">
          <button className={round} onClick={p.onRestart} aria-label="Restart" title="Restart (R)">↺</button>
          <button className={round} onClick={p.onPrev} disabled={p.index === 0} aria-label="Previous step" title="Back (←)">‹</button>
          <button onClick={atEnd ? p.onRestart : p.onToggle} className="flex h-12 min-w-28 items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 text-base font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white" title="Play / pause (Space)">
            {atEnd ? '↺ Replay' : p.playing ? '❚❚ Pause' : '▶ Play'}
          </button>
          <button className={round} onClick={p.onNext} disabled={atEnd} aria-label="Next step" title="Next (→)">›</button>
        </div>
        <div className="order-3 flex w-full min-w-48 items-center gap-3 sm:order-2 sm:w-auto sm:flex-1">
          <input type="range" min={0} max={p.last} value={p.index} onChange={(e) => p.onSeek(Number(e.target.value))} aria-label="Step" className="h-2 w-full cursor-pointer accent-cyan-400" />
          <span className="w-16 shrink-0 text-right text-xs tabular-nums text-slate-400">{p.index + 1} / {p.last + 1}</span>
        </div>
        <button className="order-2 flex h-11 min-w-11 items-center justify-center rounded-full border border-slate-600 px-2 text-xs font-medium text-slate-200 sm:hidden" onClick={() => p.onSpeed(speeds[(speeds.indexOf(p.speed) + 1) % speeds.length])} aria-label={`Speed ${p.speed}x, tap to change`}>{p.speed}x</button>
        <div className="hidden items-center gap-1 sm:order-3 sm:flex" role="radiogroup" aria-label="Speed">
          {speeds.map((s) => (
            <button key={s} role="radio" aria-checked={p.speed === s} onClick={() => p.onSpeed(s)} className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${p.speed === s ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:bg-slate-800'}`}>{s}x</button>
          ))}
        </div>
      </div>
    </div>
  );
}
