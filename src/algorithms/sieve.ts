import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { n: number }

export const sieve: AlgoDef<In> = {
  id: 'math-sieve',
  title: 'Sieve of Eratosthenes',
  summary: 'Find all primes up to n by crossing out multiples of each prime, starting at its square.',
  intuition: 'Every composite has a prime factor no larger than its square root. So for each surviving number p, cross out p*p, p*p+p, ... and whatever is left unmarked is prime.',
  invariant: 'When p is reached unmarked, it is prime, because every smaller prime factor would already have crossed it out.',
  traps: [
    'Start crossing at p * p, not 2p: smaller multiples were hit by smaller primes.',
    'Stop the outer loop when p * p > n.',
    'Index 0 and 1 are not prime; this view starts at 2.',
    'Memory is O(n); for huge ranges use a segmented sieve.',
  ],
  variations: ['Segmented sieve.', 'Linear sieve storing smallest prime factor.', 'Count primes below n (LC 204).'],
  problems: [{ n: 204, title: 'Count Primes' }, { n: 762, title: 'Prime Number of Set Bits in Binary Representation' }],
  complexity: { time: 'O(n log log n)', space: 'O(n)', why: 'Prime p crosses out about n / p numbers, and the sum of n / p over primes grows like n log log n.' },
  code: [
    { key: 'init', text: 'isPrime = Array(n + 1).fill(true)' },
    { key: 'loop', text: 'for p in 2..sqrt(n): if (isPrime[p])' },
    { key: 'cross', text: '  for m = p*p; m <= n; m += p: isPrime[m] = false;' },
    { key: 'done', text: 'return numbers in 2..n still marked prime;' },
  ],
  presets: [{ label: 'Primes up to 30', input: { n: 30 } }, { label: 'What if the limit is a square? Up to 49', input: { n: 49 } }, { label: 'What if there are no primes? Up to 1', input: { n: 1 } }, { label: 'Bigger: up to 60', input: { n: 60 } }],
  random: (rng) => ({ n: randInt(rng, 1, 40) }),
  format: (i) => `n=${i.n}`,
  parse: (t) => { const n = Number(t.replace(/\D/g, '')); return t.trim() && n >= 1 && n <= 60 ? { n } : null; },
  run({ n }, rec) {
    const comp: boolean[] = Array(n + 1).fill(false);
    const nums = Array.from({ length: Math.max(0, n - 1) }, (_, k) => k + 2);
    const view = (p: number, extra: Record<number, Mark>) => {
      const marks: Record<number, Mark> = {};
      nums.forEach((v, k) => { if (comp[v]) marks[k] = 'dim'; });
      if (p >= 2) marks[p - 2] = 'found';
      for (const [k, m] of Object.entries(extra)) marks[Number(k) - 2] = m;
      return [{ kind: 'array' as const, title: 'Numbers up to the limit (faded = crossed out, green = the prime we are using)', items: nums, marks }];
    };
    rec.frame({ line: 'init', note: n < 2 ? 'There are no numbers at or above 2, so there are no primes.' : `Start with every number from 2 to ${n} assumed prime.`, panels: view(0, {}), vars: { n } });
    let crossed = 0;
    for (let p = 2; p * p <= n; p++) {
      rec.compare();
      if (comp[p]) continue;
      const hit: Record<number, Mark> = {};
      for (let m = p * p; m <= n; m += p) { comp[m] = true; hit[m] = 'swap'; rec.write(); crossed++; }
      rec.frame({ line: 'cross', note: `${p} is still unmarked, so it is prime. Cross out its multiples starting at ${p}^2 = ${p * p}; smaller multiples were already removed by smaller primes.`, panels: view(p, hit), vars: { p } });
    }
    const primes = nums.filter((v) => !comp[v]);
    rec.frame({ line: 'done', note: `Everything left is prime: ${primes.join(', ') || 'none'}. That is ${primes.length} primes out of ${Math.max(0, n - 1)} numbers, found with only ${crossed} cross-outs and no division tests at all.`, panels: [{ kind: 'array', title: 'The primes that survived', items: primes, marks: Object.fromEntries(primes.map((_, k) => [k, 'found' as Mark])) }], vars: { count: primes.length } });
    return primes;
  },
  reference({ n }) {
    const out: number[] = [];
    for (let v = 2; v <= n; v++) { let ok = true; for (let d = 2; d < v; d++) if (v % d === 0) { ok = false; break; } if (ok) out.push(v); }
    return out;
  },
};
