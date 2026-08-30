export interface AlgorithmStep {
    description: string;
    highlights: number[];
    swappingIndices?: [number, number];
    isComplete: boolean;
    pass: number;
    i: number;
    j: number;
    comparisons: number;
    swaps: number;
    sortedIndices: number[];
    array: number[];
}

export interface Algorithm {
    name: string;
    description: string;
    complexity: {
        best: string;
        average: string;
        worst: string;
        space: string;
    };
    isStable: boolean;
    isInPlace: boolean;
    code: string;
    getHighlightLine(state: AlgorithmStep): number | null;

    // Returns the initial state for the algorithm
    createInitialState(array: number[]): AlgorithmStep;

    // Advances the algorithm by one step
    step(state: AlgorithmStep): AlgorithmStep;
}
