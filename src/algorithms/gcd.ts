import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { a: number; b: number }

export const gcd: AlgoDef<In> = {
  id: 'math-gcd',
  title: 'Euclid GCD',
  summary: 'Replace (a, b) with (b, a mod b) until b is 0; the remaining a is the greatest common divisor.',
  intuition: 'Any number dividing both a and b also divides a mod b, and the other way round, so the pair of common divisors never changes while the numbers shrink fast.',
  invariant: 'gcd(a, b) = gcd(b, a mod b), so the answer is the same at every step.',
  traps: [
    'gcd(a, 0) = a, so the loop ends when b hits 0, not a.',
    'If a < b the first step just swaps them; no special case needed.',
    'lcm(a, b) = a / gcd(a, b) * b; multiply after dividing to avoid overflow.',
    'Subtraction-based Euclid is correct but can take O(max) steps; use mod.',
  ],
  variations: ['Extended Euclid gives x, y with ax + by = gcd.', 'gcd of an array by folding.', 'Binary GCD uses shifts.'],
  problems: [{ n: 1071, title: 'Greatest Common Divisor of Strings' }, { n: 1979, title: 'Find Greatest Common Divisor of Array' }, { n: 365, title: 'Water and Jug Problem' }],
  complexity: { time: 'O(log(min(a, b)))', space: 'O(1)', why: 'Every two steps the larger value at least halves (Lame: the worst case is consecutive Fibonacci numbers).' },
  code: [
    { key: 'loop', text: 'while (b !== 0) {' },
    { key: 'step', text: '  [a, b] = [b, a % b];' },
    { key: 'done', text: 'return a;' },
  ],
  presets: [{ label: 'Shrinking pair: 48 and 18', input: { a: 48, b: 18 } }, { label: 'What if they share nothing? 17, 5', input: { a: 17, b: 5 } }, { label: 'What if the first number is smaller? 9 and 21', input: { a: 9, b: 21 } }, { label: 'What if one number is zero? 0 and 7', input: { a: 0, b: 7 } }],
  random: (rng) => ({ a: randInt(rng, 0, 60), b: randInt(rng, 1, 60) }),
  format: (i) => `${i.a} ${i.b}`,
  parse: (t) => { const p = t.split(/[\s,]+/).filter(Boolean).map(Number); return p.length === 2 && p.every((x) => Number.isInteger(x) && x >= 0 && x <= 9999) && p[1] > 0 ? { a: p[0], b: p[1] } : null; },
  run({ a, b }, rec) {
    const view = (x: number, y: number) => [{ kind: 'bars' as const, title: `Current pair: ${x} and ${y} (the pair shrinks, shared divisors stay)`, items: [x, y], marks: { 0: 'active' as const, 1: 'compare' as const } }];
    rec.frame({ line: 'loop', note: `We want the biggest number that divides both ${a} and ${b}. The trick: replace the bigger number by its remainder, and the shared divisors stay exactly the same while the numbers shrink.`, panels: view(a, b), vars: { a, b } });
    const a0 = a, b0 = b;
    let steps = 0;
    while (b !== 0) {
      steps++;
      rec.compare();
      const r = a % b;
      rec.frame({ line: 'step', note: `Dividing ${a} by ${b} leaves ${r}. Anything that divides both ${a} and ${b} also divides ${r}, so we can swap to the smaller pair (${b}, ${r}) without losing any shared divisor.`, panels: view(b, r), vars: { a: b, b: r } });
      a = b;
      b = r;
    }
    rec.frame({ line: 'done', note: `The remainder reached 0, so the last number is divisible by everything in the pair: the answer is ${a}. It took ${steps} step${steps === 1 ? '' : 's'}, whereas testing every candidate divisor from 1 up to ${Math.max(a0, b0)} would take ${Math.max(a0, b0)} checks.`, panels: view(a, 0), vars: { answer: a } });
    return a;
  },
  reference({ a, b }) { let g = 0; for (let d = 1; d <= Math.max(a, b); d++) if (a % d === 0 && b % d === 0) g = d; return g; },
};
