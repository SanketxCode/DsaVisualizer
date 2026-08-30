import type { Algorithm, AlgorithmStep } from '../types/algorithm';

export const bubbleSort: Algorithm = {
    name: 'Bubble Sort',
    description: 'Bubble Sort compares neighboring values and swaps them if they are in the wrong order. It keeps pushing larger values to the end of the list, one pass at a time.',
    complexity: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        space: 'O(1)',
    },
    isStable: true,
    isInPlace: true,

    code: `for (let i = 0; i < n; i++) {
  for (let j = 0; j < n - i - 1; j++) {
    if (arr[j] > arr[j + 1]) {
      swap(arr[j], arr[j + 1]);
    }
  }
}`,

    getHighlightLine(state: AlgorithmStep): number | null {
        if (state.swappingIndices) return 4;
        if (state.highlights.length > 0) return 3;
        return null;
    },

    createInitialState(array: number[]): AlgorithmStep {
        return {
            description: 'Starting Bubble Sort. We compare neighboring values from left to right.',
            highlights: [],
            isComplete: false,
            pass: 0,
            i: 0,
            j: 0,
            comparisons: 0,
            swaps: 0,
            sortedIndices: [],
            array: [...array],
            swappingIndices: undefined,
        };
    },

    step(state: AlgorithmStep): AlgorithmStep {
        const { array, i, j, comparisons, pass, sortedIndices } = state;
        const n = array.length;

        if (i >= n - 1) {
            return {
                ...state,
                description: 'Sorting complete! Every value is in order from smallest to largest.',
                highlights: [],
                swappingIndices: undefined,
                isComplete: true,
            };
        }

        if (j < n - i - 1) {
            const nextState: AlgorithmStep = {
                ...state,
                array: [...array],
                comparisons: comparisons + 1,
                highlights: [j, j + 1],
            };

            const leftValue = nextState.array[j];
            const rightValue = nextState.array[j + 1];

            if (leftValue > rightValue) {
                [nextState.array[j], nextState.array[j + 1]] = [rightValue, leftValue];
                nextState.swaps += 1;
                nextState.description = `Comparing ${leftValue} and ${rightValue}: ${leftValue} is bigger, so we swap them.`;
                nextState.swappingIndices = [j, j + 1];
            } else {
                nextState.description = `Comparing ${leftValue} and ${rightValue}: ${leftValue} is already smaller, so no swap is needed.`;
                nextState.swappingIndices = undefined;
            }

            nextState.j = j + 1;
            return nextState;
        }

        const lastSortedIndex = n - 1 - i;
        const newSorted = [...sortedIndices, lastSortedIndex];

        return {
            ...state,
            description: `Pass ${pass + 1} complete. ${state.array[lastSortedIndex]} is now in its final position on the right side.`,
            i: i + 1,
            j: 0,
            pass: pass + 1,
            highlights: [lastSortedIndex],
            sortedIndices: newSorted,
            swappingIndices: undefined,
        };
    },
};
