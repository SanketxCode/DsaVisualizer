import React from 'react';

interface Props {
    array: number[];
    highlights: number[];
    swappingIndices?: [number, number];
    sortedIndices: number[];
    state: {
        i: number;
        j: number;
    };
}

export const BarChart: React.FC<Props> = ({ array, highlights, swappingIndices, sortedIndices, state }) => {
    const maxValue = Math.max(...array, 1);
    const leftSwapIndex = swappingIndices?.[0] ?? -1;
    const rightSwapIndex = swappingIndices?.[1] ?? -1;
    const highlightSet = React.useMemo(() => new Set(highlights), [highlights]);
    const sortedSet = React.useMemo(() => new Set(sortedIndices), [sortedIndices]);
    const swapSet = React.useMemo(() => new Set(swappingIndices ?? []), [swappingIndices]);
    const activeComparison = swappingIndices ?? (highlights.length >= 2 ? [highlights[0], highlights[1]] as [number, number] : undefined);
    const comparisonLeft = activeComparison ? activeComparison[0] : state.j;
    const comparisonRight = activeComparison ? activeComparison[1] : state.j + 1;
    const displayI = state.i;
    const comparisonCenter = activeComparison ? (comparisonLeft + comparisonRight) / 2 : state.j;
    const labelPosition = `${((comparisonCenter + 0.5) / Math.max(array.length, 1)) * 100}%`;

    return (
        <div className="relative overflow-x-auto rounded-2xl border border-slate-700 bg-slate-900/80 p-3 shadow-lg shadow-slate-950/30 sm:p-4">
            {activeComparison && (
                <div className="pointer-events-none absolute inset-x-0 top-1 flex justify-center">
                    <div
                        className="absolute -translate-x-1/2 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300"
                        style={{ left: labelPosition }}
                    >
                        i = {displayI}
                    </div>
                </div>
            )}
            <div className="flex h-72 min-w-max items-end justify-center gap-1.5 overflow-visible rounded-xl bg-slate-950/60 p-2 pt-7 sm:gap-3 sm:p-3">
                {array.map((value, idx) => {
                    const isHighlight = highlightSet.has(idx);
                    const isSwapping = swapSet.has(idx);
                    const isSorted = sortedSet.has(idx);
                    const isLeftCompared = idx === comparisonLeft;
                    const isRightCompared = idx === comparisonRight;

                    const swapOffset =
                        idx === leftSwapIndex
                            ? 'translateX(20px) translateY(-10px)'
                            : idx === rightSwapIndex
                                ? 'translateX(-20px) translateY(-10px)'
                                : 'translateX(0px) translateY(0px)';

                    return (
                        <div key={idx} className="flex w-[clamp(1.6rem,4vw,2.75rem)] flex-none flex-col items-center justify-end gap-1">
                            {isLeftCompared && (
                                <div className="mb-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-amber-300 sm:text-[9px]">
                                    j
                                </div>
                            )}
                            {isRightCompared && (
                                <div className="mb-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-amber-300 sm:text-[9px]">
                                    j+1
                                </div>
                            )}
                            <div
                                className="relative transition-transform duration-200 ease-out"
                                style={{
                                    transform: isSwapping ? swapOffset : 'translateX(0px) translateY(0px)',
                                    zIndex: isSwapping ? 20 : 1,
                                }}
                            >
                                <div
                                    className={`bubble-visual ${isSwapping ? 'bubble-swap' : ''} ${isSorted ? 'bubble-sorted' : ''}`}
                                    style={{
                                        background: isSwapping ? '#fb7185' : isSorted ? '#34d399' : isHighlight ? '#fbbf24' : '#22d3ee',
                                        height: `${Math.max((value / maxValue) * 100, 18)}%`,
                                        width: 'clamp(22px, 7vw, 42px)',
                                        minWidth: '22px',
                                        minHeight: '22px',
                                    }}
                                    title={`Value ${value}`}
                                >
                                    <span className="bubble-value">{value}</span>
                                </div>
                                {isSwapping && <div className="bubble-ring" />}
                            </div>
                            <div className="text-[8px] font-semibold text-slate-300 sm:text-[9px]">{idx}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
