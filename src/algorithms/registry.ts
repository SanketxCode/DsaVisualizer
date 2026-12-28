import type { AlgoDef } from '../engine/types';

// Every file in this folder that exports an AlgoDef (an object with `id` and `run`) is registered automatically,
// so adding an algorithm never edits this file (parallel work stays conflict-free).
const modules = import.meta.glob('./*.ts', { eager: true }) as Record<string, Record<string, unknown>>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const algorithms: AlgoDef<any>[] = Object.entries(modules)
  .filter(([path]) => !path.endsWith('registry.ts'))
  .flatMap(([, mod]) => Object.values(mod))
  .filter((v): v is AlgoDef => typeof v === 'object' && v !== null && 'id' in v && 'run' in v)
  .sort((a, b) => a.id.localeCompare(b.id));

export const algoById = (id: string) => algorithms.find((a) => a.id === id);
