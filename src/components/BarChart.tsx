import React from 'react';

interface Props {
    array: number[];
    highlights: number[];
    swappingIndices?: [number, number];
    sortedIndices: number[];
}

export const BarChart: React.FC<Props> = ({ array, highlights, swappingIndices, sortedIndices }) => {
    const maxValue = Math.max(...array, 1);
    const leftSwapIndex = swappingIndices?.[0] ?? -1;
    const rightSwapIndex = swappingIndices?.[1] ?? -1;

    return (
        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-4 shadow-lg shadow-slate-950/30">
            <div className="flex h-72 items-end justify-center gap-1.5 overflow-hidden rounded-xl bg-slate-950/60 p-3">
                {array.map((value, idx) => {
                    const isHighlight = highlights.includes(idx);
                    const isSwapping = swappingIndices?.includes(idx);
                    const isSorted = sortedIndices.includes(idx);

                    let color = 'bg-cyan-500';
                    if (isSorted) color = 'bg-emerald-500';
                    else if (isSwapping) color = 'bg-rose-500';
                    else if (isHighlight) color = 'bg-amber-400';

                    const swapOffset =
                        idx === leftSwapIndex
                            ? 'translateX(18px)'
                            : idx === rightSwapIndex
                                ? 'translateX(-18px)'
                                : 'translateX(0px)';

                    return (
                        <div key={`${idx}-${value}`} className="flex flex-1 min-w-[10px] flex-col items-center justify-end gap-2">
                            <span className="text-[10px] font-medium text-slate-300">{value}</span>
                            <div
                                className={`w-full rounded-t-md border border-white/10 transition-all duration-300 ${color} ${
                                    isSwapping ? 'bubble-swap' : ''
                                }`}
                                style={{
                                    height: `${(value / maxValue) * 100}%`,
                                    transform: isSwapping ? swapOffset : 'translateX(0px)',
                                    boxShadow: isSwapping ? '0 0 18px rgba(251, 113, 133, 0.95), 0 0 30px rgba(250, 204, 21, 0.7)' : undefined,
                                    filter: isSwapping ? 'drop-shadow(0 0 12px rgba(251, 113, 133, 0.9))' : undefined,
                                }}
                                title={`Value ${value}`}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
