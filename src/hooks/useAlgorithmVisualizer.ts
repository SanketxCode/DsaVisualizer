import { useState, useCallback, useEffect } from 'react';
import type { AlgorithmStep } from '../types/algorithm';
import { algorithmRegistry } from '../algorithms/registry';

const FIXED_ANIMATION_DELAY_MS = 220;

export const useAlgorithmVisualizer = (initialArray: number[], algorithmKey: string) => {
    const [algorithm] = useState(() => algorithmRegistry[algorithmKey]);
    const [state, setState] = useState<AlgorithmStep>(() => algorithm.createInitialState(initialArray));
    const [paused, setPaused] = useState(true);

    const step = useCallback(() => {
        setState(prev => {
            if (prev.isComplete) return prev;
            return algorithm.step(prev);
        });
    }, [algorithm]);

    const reset = useCallback((newArray?: number[]) => {
        const arr = newArray ?? initialArray;
        setState(algorithm.createInitialState(arr));
        setPaused(true);
    }, [algorithm, initialArray]);

    useEffect(() => {
        if (paused || state.isComplete) return;
        const timer = window.setTimeout(step, FIXED_ANIMATION_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [paused, state.isComplete, step]);

    return {
        state,
        step,
        reset,
        paused,
        setPaused,
        algorithm
    };
};
