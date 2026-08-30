import type { Algorithm } from '../types/algorithm';
import { bubbleSort } from './bubbleSort';

export const algorithmRegistry: Record<string, Algorithm> = {
    'bubbleSort': bubbleSort,
};
