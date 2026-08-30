import { useState, useCallback, useEffect } from 'react';
import type { AlgorithmStep } from '../types/algorithm';
import { algorithmRegistry } from '../algorithms/registry';

const FIXED_ANIMATION_DELAY_MS = 450;

export const useAlgorithmVisualizer = (initialArray: number[], algorithmKey: string) => {
    const [algorithm] = useState(() => algorithmRegistry[algorithmKey]);
    const [state, setState] = useState<AlgorithmStep>(() => algorithm.createInitialState(initialArray));
    const [paused, setPaused] = useState(true);
    const [isAutoMode, setIsAutoMode] = useState(true);

    const step = useCallback(() => {
        setState(prev => {
            if (prev.isComplete) {
                return prev;
            }
            return algorithm.step(prev);
        });
    }, [algorithm]);

    const reset = useCallback((newArray?: number[]) => {
        const arr = newArray ?? initialArray;
        setState(algorithm.createInitialState(arr));
        setPaused(true);
    }, [algorithm, initialArray]);

    const togglePause = useCallback(() => {
        setPaused(prev => !prev);
    }, []);

    const pause = useCallback(() => {
        setPaused(true);
    }, []);

    const resume = useCallback(() => {
        setPaused(false);
    }, []);

    useEffect(() => {
        if (paused || !isAutoMode) {
            return;
        }

        if (state.isComplete) {
            setPaused(true);
            return;
        }

        const timer = window.setTimeout(() => {
            setState(prev => {
                if (prev.isComplete) {
                    return prev;
                }
                return algorithm.step(prev);
            });
        }, FIXED_ANIMATION_DELAY_MS);

        return () => window.clearTimeout(timer);
    }, [paused, isAutoMode, state, algorithm]);

    return {
        state,
        step,
        reset,
        paused,
        setPaused,
        togglePause,
        pause,
        resume,
        isAutoMode,
        setIsAutoMode,
        algorithm
    };
};
