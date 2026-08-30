import { useState } from 'react';
import { useAlgorithmVisualizer } from './hooks/useAlgorithmVisualizer';
import { BarChart } from './components/BarChart';

const createRandomArray = (size: number) =>
    Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);

function App() {
    const [arraySize, setArraySize] = useState(18);
    const [array, setArray] = useState<number[]>(() => createRandomArray(18));
    const [algoKey] = useState('bubbleSort');

    const { state, step, reset, paused, pause, resume, algorithm, isAutoMode, setIsAutoMode } = useAlgorithmVisualizer(array, algoKey);

    const generateArray = (size = arraySize) => {
        const newArray = createRandomArray(size);
        setArray(newArray);
        reset(newArray);
    };

    const handleSizeChange = (size: number) => {
        setArraySize(size);
        generateArray(size);
    };

    const handlePrimaryAction = () => {
        if (isAutoMode) {
            if (paused) {
                resume();
            } else {
                pause();
            }
            return;
        }

        if (!state.isComplete) {
            step();
        }
    };

    const handleModeChange = (nextMode: 'auto' | 'manual') => {
        const nextAutoMode = nextMode === 'auto';
        setIsAutoMode(nextAutoMode);

        if (nextAutoMode) {
            resume();
            return;
        }

        pause();
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <div className="mx-auto max-w-7xl p-3 sm:p-5 md:p-10">
                <header className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-cyan-400 sm:text-sm">Beginner DSA</p>
                        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl md:text-4xl">AlgoViz</h1>
                        <p className="mt-1 text-sm text-slate-400">Bubble Sort visualized step by step in plain English.</p>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300 sm:text-sm">
                        <span className="font-semibold text-cyan-300">Current algorithm:</span> Bubble Sort
                    </div>
                </header>

                <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:gap-8">
                    <div className="space-y-6">
                        <BarChart
                            array={state.array}
                            highlights={state.highlights}
                            swappingIndices={state.swappingIndices}
                            sortedIndices={state.sortedIndices}
                            state={{ i: state.i, j: state.j }}
                        />

                        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-3 shadow-lg shadow-slate-950/30">
                            <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[0.2em] text-slate-300">
                                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-cyan-400" />Unsorted</div>
                                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-400" />Comparing</div>
                                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-rose-400" />Swapping</div>
                                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-emerald-400" />Sorted</div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/30">
                            <div className="mb-4 flex flex-wrap gap-2">
                                <button
                                    onClick={() => handleModeChange('auto')}
                                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${isAutoMode ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                                >
                                    Auto
                                </button>
                                <button
                                    onClick={() => handleModeChange('manual')}
                                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${!isAutoMode ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                                >
                                    Manual
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2 sm:gap-3">
                                <button onClick={() => generateArray()} className="rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-cyan-500 sm:px-4 sm:py-2">Generate Array</button>
                                <button onClick={handlePrimaryAction} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 sm:px-4 sm:py-2">
                                    {isAutoMode ? (paused ? 'Start' : 'Running') : 'Next'}
                                </button>
                                {!paused && isAutoMode && (
                                    <button onClick={pause} className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-600 sm:px-4 sm:py-2">Pause</button>
                                )}
                                <button onClick={() => reset()} className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-600 sm:px-4 sm:py-2">Reset</button>
                            </div>

                            <div className="mt-5">
                                <label className="block text-sm text-slate-300">
                                    <span className="mb-2 flex items-center justify-between">
                                        <span>Array Size</span>
                                        <span className="text-cyan-300">{arraySize}</span>
                                    </span>
                                    <input
                                        type="range"
                                        min="5"
                                        max="32"
                                        value={arraySize}
                                        onChange={(event) => handleSizeChange(Number(event.target.value))}
                                        className="w-full accent-cyan-500"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
                            <h2 className="mb-3 text-xl font-semibold text-white">What is happening?</h2>
                            <p className="text-slate-300">{state.description}</p>
                            <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                                <div className="rounded-lg bg-slate-800/80 p-3">
                                    <span className="text-slate-400">Comparisons:</span>
                                    <div className="mt-1 text-2xl font-bold text-white">{state.comparisons}</div>
                                </div>
                                <div className="rounded-lg bg-slate-800/80 p-3">
                                    <span className="text-slate-400">Swaps:</span>
                                    <div className="mt-1 text-2xl font-bold text-white">{state.swaps}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <aside className="space-y-6">
                        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
                            <h2 className="mb-4 text-xl font-semibold text-white">Why it works</h2>
                            <ul className="space-y-3 text-sm text-slate-300">
                                <li>• Compare two neighboring values.</li>
                                <li>• If the left one is bigger, swap them.</li>
                                <li>• Keep moving forward and the biggest number bubbles to the end.</li>
                                <li>• Repeat until the whole list is sorted.</li>
                            </ul>
                        </div>

                        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
                            <h2 className="mb-4 text-xl font-semibold text-white">Complexity</h2>
                            <table className="w-full text-left text-sm text-slate-300">
                                <tbody>
                                    <tr className="border-b border-slate-800">
                                        <td className="py-2">Best Case</td>
                                        <td className="py-2 text-right text-white">{algorithm?.complexity.best}</td>
                                    </tr>
                                    <tr className="border-b border-slate-800">
                                        <td className="py-2">Average Case</td>
                                        <td className="py-2 text-right text-white">{algorithm?.complexity.average}</td>
                                    </tr>
                                    <tr className="border-b border-slate-800">
                                        <td className="py-2">Worst Case</td>
                                        <td className="py-2 text-right text-white">{algorithm?.complexity.worst}</td>
                                    </tr>
                                    <tr>
                                        <td className="py-2">Space</td>
                                        <td className="py-2 text-right text-white">{algorithm?.complexity.space}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
                            <h2 className="mb-4 text-xl font-semibold text-white">Pseudo-code</h2>
                            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-sm text-cyan-200">
                                <code>
                                    {algorithm?.code.split('\n').map((line, index) => (
                                        <div key={index} className={algorithm?.getHighlightLine(state) === index + 1 ? 'rounded bg-yellow-500/20 px-1 py-0.5 text-yellow-200' : ''}>
                                            {line}
                                        </div>
                                    ))}
                                </code>
                            </pre>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}

export default App;
