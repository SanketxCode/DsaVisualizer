import type { Cell, Mark, Panel, Pointer } from '../engine/types';
import { baseCell, markClass, markFill, markLabel } from './theme';

const show = (c: Cell) => (c === null ? '' : String(c));

function Pointers({ pointers, index }: { pointers?: Pointer[]; index: number }) {
  const here = (pointers ?? []).filter((p) => p.index === index);
  return <div className="h-5 text-[11px] font-semibold text-cyan-300">{here.map((p) => p.name).join(' ')}</div>;
}

function Title({ text }: { text?: string }) {
  return text ? <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">{text}</h3> : null;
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
              <div className={`flex h-11 w-11 items-center justify-center rounded-md border text-sm font-semibold transition-colors ${m ? markClass[m] : baseCell}`}>{show(v)}</div>
              <div className="mt-0.5 text-[10px] text-slate-500">{i}</div>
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
      <div className="flex h-48 items-end gap-1" role="list">
        {p.items.map((v, i) => {
          const m: Mark | undefined = p.marks?.[i];
          return (
            <div key={i} role="listitem" aria-label={`position ${i}, value ${v}${m ? ', ' + markLabel[m] : ''}`} className="flex flex-1 flex-col items-center justify-end">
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
          return <div key={i} role="listitem" className={`flex h-9 min-w-9 items-center justify-center rounded border px-2 text-sm font-semibold ${m ? markClass[m] : baseCell}`}>{show(v)}</div>;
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
      <svg viewBox="0 0 100 90" className="w-full max-w-md" role="img" aria-label="graph">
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
                return <td key={j} aria-label={m ? markLabel[m] : undefined} className={`h-9 w-9 rounded border text-center font-semibold transition-colors ${m ? markClass[m] : baseCell}`}>{show(v)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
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
    default: return <div className="text-sm text-slate-500">Panel type "{panel.kind}" is not drawn yet.</div>;
  }
}
