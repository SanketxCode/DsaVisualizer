import { useCallback, useEffect, useState } from 'react';

export function usePlayer(length: number, resetKey: unknown) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = Math.max(0, length - 1);

  useEffect(() => { setIndex(0); setPlaying(false); }, [resetKey]);

  useEffect(() => {
    if (!playing) return;
    if (index >= last) { setPlaying(false); return; }
    const t = window.setTimeout(() => setIndex((i) => Math.min(i + 1, last)), 700 / speed);
    return () => window.clearTimeout(t);
  }, [playing, index, last, speed]);

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const restart = useCallback(() => { setIndex(0); setPlaying(false); }, []);
  const toggle = useCallback(() => setPlaying((p) => (index >= last ? false : !p)), [index, last]);
  return { index, setIndex, playing, setPlaying: toggle, speed, setSpeed, next, prev, restart, last };
}
