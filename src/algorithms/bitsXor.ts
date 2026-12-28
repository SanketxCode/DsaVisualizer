import type { AlgoDef } from '../engine/types';
import { randInt } from '../engine/record';
import { parseNumbers } from './util';

interface In { arr: number[] }

const bits = (x: number) => x.toString(2).padStart(5, '0').split('');

export const bitsXor: AlgoDef<In> = {
  id: 'bits-xor',
  layout: 'columns',
  title: 'XOR Trick: Single Number',
  summary: 'Every value appears twice except one. XOR everything and the pairs cancel, leaving the odd one out.',
  intuition: 'XOR is its own inverse (x ^ x = 0), commutative and associative, with 0 as identity. Order does not matter, so duplicates annihilate in pairs wherever they sit.',
  invariant: 'acc equals the XOR of every element seen so far; since pairs cancel, acc = XOR of the values with odd count among them.',
  traps: [
    'It only works when the duplicate count is even; three copies leave one behind.',
    'It needs O(1) space and no sorting, which is the whole point versus a hash map.',
    'For two unique numbers (LC 260), XOR gives a ^ b; split by any set bit of it.',
    'Missing number can be solved the same way by XOR-ing indices and values.',
  ],
  variations: ['Two single numbers.', 'Single number II (others appear 3 times) with bit counting mod 3.', 'Missing number via XOR with 0..n.'],
  problems: [{ n: 136, title: 'Single Number' }, { n: 260, title: 'Single Number III' }, { n: 268, title: 'Missing Number' }],
  complexity: { time: 'O(n)', space: 'O(1)', why: 'One pass with a single accumulator.' },
  code: [
    { key: 'init', text: 'let acc = 0;' },
    { key: 'loop', text: 'for (const x of arr) {' },
    { key: 'xor', text: '  acc ^= x;   // pairs cancel' },
    { key: 'done', text: 'return acc;' },
  ],
  presets: [
    { label: '4 1 2 1 2', input: { arr: [4, 1, 2, 1, 2] } },
    { label: 'Single element', input: { arr: [9] } },
    { label: 'What if the single one is in the middle?', input: { arr: [5, 3, 3, 7, 5] } },
    { label: 'Includes zero', input: { arr: [0, 6, 6] } },
  ],
  random: (rng) => {
    const pairs = randInt(rng, 0, 4);
    const arr = [randInt(rng, 0, 30)];
    for (let i = 0; i < pairs; i++) { const x = randInt(rng, 0, 30); arr.push(x, x); }
    for (let i = arr.length - 1; i > 0; i--) { const j = randInt(rng, 0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return { arr };
  },
  format: (i) => i.arr.join(' '),
  parse: (t) => { const arr = parseNumbers(t, 1, 11, 0, 31); return arr ? { arr } : null; },
  run({ arr }, rec) {
    let acc = 0;
    const view = (i: number) => [
      { kind: 'array' as const, title: 'The numbers (every one appears twice except one)', items: arr, marks: i >= 0 ? { [i]: 'active' as const } : {} },
      { kind: 'array' as const, title: `Running result in binary = ${acc} (lit bit = 1)`, items: bits(acc), marks: Object.fromEntries(bits(acc).map((b, k) => [k, b === '1' ? 'found' as const : 'dim' as const])) },
    ];
    rec.frame({ line: 'init', note: 'Start with a blank row of bits, all 0. Mixing in a number flips the bits where that number has a 1. Mixing the same number in twice flips them back, as if it was never there.', panels: view(-1), vars: { acc } });
    arr.forEach((x, i) => {
      const before = acc;
      acc ^= x;
      rec.write();
      rec.frame({ line: 'xor', note: `Mix in ${x}: its 1-bits flip the matching bits (${before} becomes ${acc}). ${arr.slice(0, i).includes(x) ? `We have seen ${x} before, so this flips back exactly what it flipped the first time: the pair cancels out.` : 'Nothing has cancelled this number yet, so it leaves its mark on the bits.'}`, panels: view(i), vars: { i, x, acc } });
    });
    rec.frame({ line: 'done', note: `Done: every pair cancelled itself, so the bits left over spell the one number without a partner: ${acc}. We used no extra memory, just one running number.`, panels: view(-1), vars: { answer: acc } });
    return acc;
  },
  reference({ arr }) {
    const c = new Map<number, number>();
    for (const x of arr) c.set(x, (c.get(x) ?? 0) + 1);
    for (const [x, k] of c) if (k % 2) return x;
    return 0;
  },
};
