import type { AlgoDef } from '../engine/types';
import { bubbleSort } from './bubbleSort';
import { binarySearch } from './binarySearch';
import { bfs } from './bfs';
import { lcs } from './lcs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const algorithms: AlgoDef<any>[] = [bubbleSort, binarySearch, bfs, lcs];
export const algoById = (id: string) => algorithms.find((a) => a.id === id);
