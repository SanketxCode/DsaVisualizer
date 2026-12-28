import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';

interface In { base: number; exp: number; mod: number }

export const fastPower: AlgoDef<In> = {
  id: 'math-fast-power',
  title: 'Fast Exponentiation',
  summary: 'Compute base^exp mod m in O(log exp) by squaring the base and multiplying it in for each set bit of the exponent.',
  intuition: 'Write the exponent in binary. base^13 = base^8 * base^4 * base^1, and the powers base^1, base^2, base^4, base^8 come from repeated squaring.',
  invariant: 'result * base^exp_remaining = original base^exp (mod m) at the start of every iteration.',
  traps: [
    'Take the modulus after every multiplication, or intermediate values overflow.',
    'In 64-bit languages, multiplying two values below 1e9+7 fits; above that you need 128-bit or mulmod.',
    'exp = 0 returns 1 (mod m), including for base 0.',
    'Negative exponents need a modular inverse (Fermat or extended Euclid), not this loop.',
  ],
  variations: ['Recursive halving: pow(x, n) = pow(x*x, n/2).', 'Matrix exponentiation for Fibonacci.', 'Modular inverse via x^(p-2) when p is prime.'],
  problems: [{ n: 50, title: 'Pow(x, n)' }, { n: 372, title: 'Super Pow' }, { n: 1922, title: 'Count Good Numbers' }],
  complexity: { time: 'O(log exp)', space: 'O(1)', why: 'The exponent halves each iteration.' },
  code: [
    { key: 'init', text: 'result = 1; b = base % mod; e = exp;' },
    { key: 'loop', text: 'while (e > 0) {' },
    { key: 'mul', text: '  if (e & 1) result = result * b % mod;' },
    { key: 'sq', text: '  b = b * b % mod; e >>= 1;' },
    { key: 'done', text: 'return result;' },
  ],
  presets: [{ label: 'Fast: 3 to the power 13 (keep last 2 digits)', input: { base: 3, exp: 13, mod: 100 } }, { label: 'What if the exponent is a power of two? 2^10', input: { base: 2, exp: 10, mod: 1000 } }, { label: 'What if the exponent is 0?', input: { base: 7, exp: 0, mod: 13 } }, { label: 'What if the exponent is huge? 3^40', input: { base: 3, exp: 40, mod: 97 } }],
  random: (rng) => ({ base: randInt(rng, 0, 12), exp: randInt(rng, 0, 40), mod: randInt(rng, 1, 97) }),
  format: (i) => `${i.base}^${i.exp} mod ${i.mod}`,
  run({ base, exp, mod }, rec) {
    let result = 1 % mod;
    let b = base % mod;
    let e = exp;
    const view = () => [
      { kind: 'array' as const, title: `Exponent left (${e}) written in binary; the last digit decides`, items: e.toString(2).split(''), marks: { [e.toString(2).length - 1]: 'active' as const } },
      { kind: 'array' as const, title: 'Left: answer so far. Right: the base raised to the current power of two', items: [result, b], marks: { 0: 'found' as const, 1: 'compare' as const } },
    ];
    rec.frame({ line: 'init', note: `We want ${base} multiplied by itself ${exp} times, but not one multiplication at a time. We keep squaring the base, which doubles the power each time, and use the exponent's binary digits to decide which squares to include.`, panels: view(), vars: { result, b, e } });
    while (e > 0) {
      rec.compare();
      if (e & 1) {
        const before = result;
        result = (result * b) % mod;
        rec.write();
        rec.frame({ line: 'mul', note: `The exponent's lowest binary digit is 1, so this power of the base is part of the answer. Multiply it in: ${before} x ${b} = ${result} (keeping only the remainder mod ${mod}).`, panels: view(), vars: { result, b, e } });
      }
      const ob = b;
      b = (b * b) % mod;
      e = Math.floor(e / 2);
      rec.frame({ line: 'sq', note: `Square the base (${ob} becomes ${b}) so it stands for twice the power, and drop one binary digit of the exponent (now ${e}). Half the work is gone every round.`, panels: view(), vars: { result, b, e } });
    }
    rec.frame({ line: 'done', note: `${base}^${exp} mod ${mod} = ${result}, found in about ${exp > 0 ? Math.floor(Math.log2(exp)) + 1 : 0} rounds instead of ${exp} multiplications.`, panels: view(), vars: { answer: result } });
    return result;
  },
  reference({ base, exp, mod }) { let r = 1n; for (let i = 0; i < exp; i++) r = (r * BigInt(base)) % BigInt(mod); return Number(r % BigInt(mod)); },
};
