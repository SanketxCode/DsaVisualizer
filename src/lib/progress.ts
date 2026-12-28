export type Status = 'new' | 'practising' | 'confident';
interface State { status: Record<string, Status>; last: string | null }
const KEY = 'algoviz:v1';

export function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); return { status: s.status ?? {}, last: s.last ?? null }; }
  } catch { /* storage blocked or corrupt: start fresh */ }
  return { status: {}, last: null };
}
export function save(s: State) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
}
