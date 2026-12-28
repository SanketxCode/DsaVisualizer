import type { Cell, Mark, Panel, Pointer } from '../engine/types';
import { baseCell, markClass, markFill, markLabel } from './theme';

const show = (c: Cell) => (c === null ? '' : String(c));

function Pointers({ pointers, index }: { pointers?: Pointer[]; index: number }) {
  const here = (pointers ?? []).filter((p) => p.index === index);
  return <div className="h-5 text-[11px] font-semibold text-cyan-300">{here.map((p) => p.name).join(' ')}</div>;
}

function Title({ text }: { text?: string }) {
  return text ? <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">{text}</h3> : null;
}

function ArrayPanel({ p }: { p: Extract<Panel, { kind: 'array' }> }) {
  return (
    <div>
      <Title text={p.title} />
      <div className="flex flex-wrap gap-1" role="list">
        {p.items.map((v, i) => {
          const m = p.marks?.[i];
          return (
            <div key={i} role="listitem" aria-label={`index ${i}, value ${show(v)}${m ? ', ' + markLabel[m] : ''}`} className="flex flex-col items-center">
              <div className={`flex h-14 w-14 items-center justify-center rounded-lg border text-lg font-semibold transition-colors ${m ? markClass[m] : baseCell}`}>{show(v)}</div>
              <div className="mt-1 text-[11px] text-slate-500">{i}</div>
              <Pointers pointers={p.pointers} index={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BarsPanel({ p }: { p: Extract<Panel, { kind: 'bars' }> }) {
  const max = Math.max(1, ...p.items);
  return (
    <div>
      <Title text={p.title} />
      <div className="flex h-56 items-end gap-1.5" role="list">
        {p.items.map((v, i) => {
          const m: Mark | undefined = p.marks?.[i];
          return (
            <div key={i} role="listitem" aria-label={`position ${i}, value ${v}${m ? ', ' + markLabel[m] : ''}`} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className="mb-1 text-[11px] text-slate-300">{v}</span>
              <div className="w-full rounded-t border border-b-0 transition-all" style={{ height: `${(v / max) * 100}%`, minHeight: 6, background: m ? markFill[m] : '#475569', borderColor: m ? markFill[m] : '#64748b', borderStyle: m === 'compare' ? 'dashed' : 'solid' }} />
              <Pointers pointers={p.pointers} index={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ItemsPanel({ p }: { p: Extract<Panel, { kind: 'items' }> }) {
  return (
    <div>
      <Title text={p.title} />
      <div className={`flex min-h-11 gap-1 rounded-md border border-dashed border-slate-700 p-1 ${p.variant === 'stack' ? 'flex-col-reverse' : 'flex-row flex-wrap'}`} role="list" aria-label={p.title}>
        {p.items.length === 0 && <span className="px-2 py-2 text-xs text-slate-500">empty</span>}
        {p.items.map((v, i) => {
          const m = p.marks?.[i];
          return <div key={i} role="listitem" className={`flex h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-base font-semibold ${m ? markClass[m] : baseCell}`}>{show(v)}</div>;
        })}
      </div>
    </div>
  );
}

function GraphPanel({ p }: { p: Extract<Panel, { kind: 'graph' }> }) {
  const pos = Object.fromEntries(p.nodes.map((n) => [n.id, n]));
  return (
    <div>
      <Title text={p.title} />
      <svg viewBox="0 0 100 90" className="mx-auto h-auto max-h-[36vh] w-full max-w-xl" role="img" aria-label="graph">
        {p.edges.map((e, i) => {
          const a = pos[e.from], b = pos[e.to];
          const m = p.edgeMarks?.[`${e.from}-${e.to}`] ?? p.edgeMarks?.[`${e.to}-${e.from}`];
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={m ? markFill[m] : '#475569'} strokeWidth={m ? 1.6 : 0.8} strokeDasharray={m === 'compare' ? '2 1.5' : undefined} />
              {e.w !== undefined && <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 1.5} fontSize="3.5" fill="#cbd5e1" textAnchor="middle">{e.w}</text>}
            </g>
          );
        })}
        {p.nodes.map((n) => {
          const m = p.nodeMarks?.[n.id];
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={5} fill={m ? markFill[m] : '#1e293b'} fillOpacity={m ? 0.35 : 1} stroke={m ? markFill[m] : '#64748b'} strokeWidth={m === 'found' || m === 'active' ? 1.6 : 0.9} strokeDasharray={m === 'compare' ? '1.5 1' : undefined} />
              <text x={n.x} y={n.y + 1.4} fontSize="4.2" fontWeight="600" fill="#f1f5f9" textAnchor="middle">{n.id}</text>
              {p.labels?.[n.id] !== undefined && <text x={n.x + 6} y={n.y - 5} fontSize="3.6" fill="#67e8f9">{p.labels[n.id]}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TablePanel({ p }: { p: Extract<Panel, { kind: 'table' }> }) {
  return (
    <div className="overflow-x-auto">
      <Title text={p.title} />
      <table className="border-separate border-spacing-1 text-sm">
        <thead><tr><th />{p.colLabels.map((c, j) => <th key={j} className="px-1 text-xs font-semibold text-slate-400">{show(c)}</th>)}</tr></thead>
        <tbody>
          {p.cells.map((row, i) => (
            <tr key={i}>
              <th className="pr-1 text-xs font-semibold text-slate-400">{show(p.rowLabels[i])}</th>
              {row.map((v, j) => {
                const m = p.marks?.[`${i},${j}`];
                return <td key={j} aria-label={m ? markLabel[m] : undefined} className={`h-11 w-11 rounded-md border text-center text-base font-semibold transition-colors ${m ? markClass[m] : baseCell}`}>{show(v)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


interface LNode { id: string; label: string; kids: (string | null)[]; edges?: string[]; mark?: Mark; tag?: string }

function layout(root: string | null, nodes: LNode[]) {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const pos: Record<string, { x: number; d: number }> = {};
  let next = 0;
  let maxD = 0;
  const go = (id: string, d: number): number => {
    maxD = Math.max(maxD, d);
    const kids = by[id].kids;
    const xs: number[] = [];
    kids.forEach((k) => { if (k && by[k]) xs.push(go(k, d + 1)); else if (kids.length > 1) next += 0.6; });
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : next++;
    pos[id] = { x, d };
    return x;
  };
  if (root && by[root]) go(root, 0);
  return { pos, by, width: Math.max(1, next), depth: maxD + 1 };
}

function TreeSvg({ root, nodes, label }: { root: string | null; nodes: LNode[]; label: string }) {
  const { pos, by, width, depth } = layout(root, nodes);
  const maxW = Math.max(9, ...nodes.map((n) => n.label.length * 2.6 + 4));
  const W = Math.max(15, maxW + 3), H = 17; // column wide enough for the widest label, so nodes never clip or overlap
  const vw = Math.max(40, width * W + 6);
  const vh = depth * H + 6;
  const px = (id: string) => 3 + pos[id].x * W + W / 2 - 3;
  const py = (id: string) => 8 + pos[id].d * H;
  if (!root || !pos[root]) return <div className="text-xs text-slate-500">empty</div>;
  return (
    <svg viewBox={`0 0 ${vw} ${vh}`} style={{ width: Math.min(vw * 3.6, 680) }} className="max-w-full" role="img" aria-label={label}>
      {nodes.filter((n) => pos[n.id]).flatMap((n) => n.kids.map((k, i) => (k && pos[k]) ? (
        <g key={`${n.id}>${k}`}>
          <line x1={px(n.id)} y1={py(n.id)} x2={px(k)} y2={py(k)} stroke="#475569" strokeWidth={0.8} />
          {n.edges?.[i] && <text x={(px(n.id) + px(k)) / 2 + 1} y={(py(n.id) + py(k)) / 2} fontSize="3.4" fill="#94a3b8">{n.edges[i]}</text>}
        </g>) : null))}
      {nodes.filter((n) => pos[n.id]).map((n) => {
        const m = by[n.id].mark;
        const w = Math.max(9, n.label.length * 2.6 + 4);
        return (
          <g key={n.id}>
            <rect x={px(n.id) - w / 2} y={py(n.id) - 4} width={w} height={8} rx={2.5} fill={m ? markFill[m] : '#1e293b'} fillOpacity={m ? 0.35 : 1} stroke={m ? markFill[m] : '#64748b'} strokeWidth={m === 'found' || m === 'active' ? 1.5 : 0.8} strokeDasharray={m === 'compare' ? '1.6 1' : undefined}>
              <title>{`${n.label}${m ? ', ' + markLabel[m] : ''}`}</title>
            </rect>
            <text x={px(n.id)} y={py(n.id) + 1.5} fontSize="4" fontWeight="600" fill="#f1f5f9" textAnchor="middle">{n.label}</text>
            {n.tag && <text x={px(n.id)} y={py(n.id) + 8.5} fontSize="3.4" fontWeight="600" fill="#67e8f9" textAnchor="middle">{n.tag}</text>}
          </g>
        );
      })}
    </svg>
  );
}

function CallTreePanel({ p }: { p: Extract<Panel, { kind: 'callTree' }> }) {
  const kids: Record<number, string[]> = {};
  p.nodes.forEach((n) => { if (n.parent !== null) (kids[n.parent] ??= []).push(String(n.id)); });
  const nodes: LNode[] = p.nodes.map((n) => ({ id: String(n.id), label: n.label, kids: kids[n.id] ?? [], mark: p.marks?.[n.id] }));
  const root = p.nodes.find((n) => n.parent === null);
  return <div className="overflow-x-auto"><Title text={p.title} /><TreeSvg root={root ? String(root.id) : null} nodes={nodes} label={p.title ?? 'recursion tree'} /></div>;
}

function TreePanel({ p }: { p: Extract<Panel, { kind: 'tree' }> }) {
  const nodes: LNode[] = p.nodes.map((n) => ({ id: n.id, label: show(n.label), kids: n.kids, edges: n.edges, mark: p.marks?.[n.id], tag: p.tags?.[n.id] }));
  return <div className="overflow-x-auto"><Title text={p.title} /><TreeSvg root={p.root} nodes={nodes} label={p.title ?? 'tree'} /></div>;
}

function ListPanel({ p }: { p: Extract<Panel, { kind: 'list' }> }) {
  return (
    <div className="overflow-x-auto">
      <Title text={p.title} />
      <div className="flex items-start" role="list" aria-label={p.title ?? 'linked list'}>
        {p.items.map((v, i) => {
          const m = p.marks?.[i];
          return (
            <div key={i} role="listitem" aria-label={`node ${i}, value ${show(v)}${m ? ', ' + markLabel[m] : ''}`} className="flex items-start">
              <div className="flex flex-col items-center">
                <div className={`flex h-14 min-w-14 items-center justify-center rounded-lg border px-3 text-lg font-semibold ${m ? markClass[m] : baseCell}`}>{show(v)}</div>
                <Pointers pointers={p.pointers} index={i} />
                {p.cycleTo === i && <div className="text-[10px] text-amber-300">tail loops here</div>}
              </div>
              <div className="px-1 pt-2 text-slate-500" aria-hidden>{i < p.items.length - 1 ? '\u2192' : p.cycleTo !== undefined ? '\u21BA' : '\u2192 null'}</div>
            </div>
          );
        })}
        {p.items.length === 0 && <span className="text-xs text-slate-500">null</span>}
      </div>
    </div>
  );
}

function GridPanel({ p }: { p: Extract<Panel, { kind: 'grid' }> }) {
  return (
    <div className="overflow-x-auto">
      <Title text={p.title} />
      <div role="grid" aria-label={p.title ?? 'grid'} className="inline-flex flex-col gap-1">
        {p.cells.map((row, i) => (
          <div key={i} role="row" className="flex gap-1">
            {row.map((v, j) => {
              const m = p.marks?.[`${i},${j}`];
              return <div key={j} role="gridcell" aria-label={`row ${i}, column ${j}, ${show(v) || 'empty'}${m ? ', ' + markLabel[m] : ''}`} className={`flex h-9 w-9 items-center justify-center rounded border text-sm font-semibold ${m ? markClass[m] : baseCell}`}>{show(v)}</div>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function IntervalsPanel({ p }: { p: Extract<Panel, { kind: 'intervals' }> }) {
  const [lo, hi] = p.range;
  const span = Math.max(1, hi - lo);
  const pct = (x: number) => `${((x - lo) / span) * 100}%`;
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return (
    <div>
      <Title text={p.title} />
      <div className="relative" role="list" aria-label={p.title ?? 'intervals'} style={{ height: p.items.length * 28 + 22 }}>
        {p.at !== undefined && <div className="absolute top-0 bottom-5 border-l-2 border-dashed border-rose-300" style={{ left: pct(p.at) }} aria-label={`sweep line at ${p.at}`}><span className="absolute -top-0.5 left-1 text-[10px] text-rose-300">{p.at}</span></div>}
        {p.items.map((it, i) => {
          const m = p.marks?.[i];
          return (
            <div key={i} role="listitem" aria-label={`interval ${it.start} to ${it.end}${m ? ', ' + markLabel[m] : ''}`} className={`absolute flex h-6 items-center justify-center rounded border px-1 text-[11px] font-semibold ${m ? markClass[m] : baseCell}`} style={{ left: pct(it.start), width: `calc(${pct(it.end)} - ${pct(it.start)})`, top: i * 28 + 8, minWidth: 14 }}>
              {it.label ?? `${it.start}-${it.end}`}
            </div>
          );
        })}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-[10px] text-slate-500">{ticks.length <= 25 ? ticks.map((t) => <span key={t}>{t}</span>) : [lo, hi].map((t) => <span key={t}>{t}</span>)}</div>
      </div>
    </div>
  );
}


const phaseText: Record<string, { label: string; cls: string }> = {
  down: { label: '⬇ Going down: each call asks a smaller question', cls: 'text-cyan-300' },
  base: { label: '■ Base case: the answer is obvious, stop calling', cls: 'text-emerald-300' },
  up: { label: '⬆ Coming back up: answers flow to the callers', cls: 'text-amber-300' },
  overflow: { label: '✖ Stack overflow: it never stopped calling', cls: 'text-rose-300' },
  done: { label: '✔ The first call has its answer', cls: 'text-emerald-300' },
};
const frameClass = { running: 'border-cyan-300 bg-cyan-500/20 text-cyan-50', waiting: 'border-amber-300/70 border-dashed bg-amber-500/10 text-amber-50', returning: 'border-emerald-300 bg-emerald-500/25 text-emerald-50' };
const frameWord = { running: 'running now', waiting: 'waiting', returning: 'returning' };

function FramesPanel({ p }: { p: Extract<Panel, { kind: 'frames' }> }) {
  const ph = p.phase ? phaseText[p.phase] : null;
  const depth = p.frames.length;
  return (
    <div>
      <Title text={p.title ?? 'Call stack (top = running now)'} />
      {ph && <p className={`mb-3 text-sm font-medium ${ph.cls}`}>{ph.label}</p>}
      <div className="flex min-h-24 flex-col-reverse gap-1.5 rounded-xl border border-dashed border-slate-700 p-2" role="list" aria-label="call stack">
        {depth === 0 && <span className="px-2 py-3 text-sm text-slate-500">empty: nothing is running</span>}
        {p.frames.map((f, i) => (
          <div key={i} role="listitem" className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${frameClass[f.status]}`}>
            <span className="font-mono font-semibold">{f.label}</span>
            <span className="text-xs opacity-90">{f.detail ?? frameWord[f.status]}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400" aria-label={`stack depth ${depth} of ${p.limit}`}>
        <span>depth {depth} / {p.limit}</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800"><div className={`h-full transition-all ${p.phase === 'overflow' ? 'bg-rose-400' : 'bg-cyan-400'}`} style={{ width: `${Math.min(100, (depth / p.limit) * 100)}%` }} /></div>
      </div>
    </div>
  );
}

export function PanelView({ panel }: { panel: Panel }) {
  switch (panel.kind) {
    case 'array': return <ArrayPanel p={panel} />;
    case 'bars': return <BarsPanel p={panel} />;
    case 'items': return <ItemsPanel p={panel} />;
    case 'graph': return <GraphPanel p={panel} />;
    case 'table': return <TablePanel p={panel} />;
    case 'callTree': return <CallTreePanel p={panel} />;
    case 'frames': return <FramesPanel p={panel} />;
    case 'tree': return <TreePanel p={panel} />;
    case 'list': return <ListPanel p={panel} />;
    case 'grid': return <GridPanel p={panel} />;
    case 'intervals': return <IntervalsPanel p={panel} />;
    default: return <div className="text-sm text-slate-500">Unknown panel type.</div>;
  }
}
