import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { expr: string }
const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };
const apply = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b));
const tokenize = (s: string) => s.match(/\d+|[-+*/()]/g) ?? [];

export const stackExpression: AlgoDef<In> = {
  id: 'stack-expression',
  title: 'Expression Evaluation (two stacks)',
  summary: 'Evaluate an infix expression with one stack for numbers and one for operators, applying higher-precedence operators first.',
  intuition: 'An operator can only be applied once you know its right operand is finished. So hold it on a stack, and apply it when a lower-or-equal precedence operator (or a closing parenthesis, or the end) arrives. Parentheses simply act as a barrier on the operator stack.',
  invariant: 'Operators on the stack have strictly increasing precedence from bottom to top within each parenthesis level, so the top is always the next one to apply.',
  traps: [
    'Equal precedence must apply the stacked operator first (>=) to be left-associative: 8 - 3 - 2 is 3, not 7.',
    'Operand order on apply: b = pop(), a = pop(), then a op b. Subtraction and division break if reversed.',
    'Integer division should truncate toward zero (Math.trunc), not floor, for negative results.',
    'Multi-digit numbers must be read as one token. Unary minus needs extra handling (this demo does not support it).',
  ],
  variations: ['Basic Calculator II (no parentheses) with a single stack.', 'Evaluate Reverse Polish Notation (the output of shunting-yard).', 'Convert infix to postfix, then evaluate.'],
  problems: [{ n: 224, title: 'Basic Calculator' }, { n: 227, title: 'Basic Calculator II' }, { n: 150, title: 'Evaluate Reverse Polish Notation' }, { n: 772, title: 'Basic Calculator III' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'Each token is pushed once and each operator is applied (popped) once.' },
  code: [
    { key: 'num', text: 'number: nums.push(value)' },
    { key: 'open', text: '"(": ops.push("(")' },
    { key: 'close', text: '")": while (top !== "(") applyTop(); ops.pop();' },
    { key: 'op', text: 'operator: while (prec(top) >= prec(op)) applyTop(); ops.push(op)' },
    { key: 'apply', text: 'applyTop: b = nums.pop(); a = nums.pop(); nums.push(a op b)' },
    { key: 'done', text: 'while (ops.length) applyTop(); return nums[0];' },
  ],
  presets: [
    { label: 'Precedence', input: { expr: '2+3*4' } },
    { label: 'Parentheses', input: { expr: '(2+3)*4' } },
    { label: 'Left-associative', input: { expr: '8-3-2' } },
    { label: 'Truncating division', input: { expr: '7/2*3-10' } },
  ],
  random(rng) {
    const n = randInt(rng, 2, 4); let s = '';
    const term = () => (rng() < 0.2 ? `(${randInt(rng, 1, 9)}${'+-*'[randInt(rng, 0, 2)]}${randInt(rng, 1, 9)})` : String(randInt(rng, 1, 12)));
    for (let k = 0; k < n; k++) s += (k ? '+-*/'[randInt(rng, 0, 3)] : '') + term();
    return { expr: s };
  },
  format: (i) => i.expr,
  parse: (t) => { const s = t.replace(/\s+/g, ''); if (!/^[\d+\-*/()]{1,30}$/.test(s) || /\/0(?!\d)/.test(s)) return null; return { expr: s }; },
  run({ expr }, rec) {
    const toks = tokenize(expr);
    const nums: number[] = []; const ops: string[] = [];
    const view = (i: number, m: Mark = 'active') => [
      { kind: 'array' as const, title: 'Tokens', items: [...toks], marks: i < toks.length ? { [i]: m } : {}, pointers: i < toks.length ? [{ name: 'i', index: i }] : [] },
      { kind: 'items' as const, title: 'Numbers (top on the right)', variant: 'stack' as const, items: [...nums] },
      { kind: 'items' as const, title: 'Operators (top on the right)', variant: 'stack' as const, items: [...ops] },
    ];
    const applyTop = (i: number) => {
      const op = ops.pop()!; const b = nums.pop()!; const a = nums.pop()!;
      const v = apply(a, op, b); nums.push(v); rec.write(); rec.compare();
      rec.frame({ line: 'apply', note: `Apply ${a} ${op} ${b} = ${v}. The right operand is popped first, so the order is a op b.`, panels: view(i, 'swap'), vars: { a, op, b, result: v } });
    };
    rec.frame({ line: 'num', note: `Evaluate "${expr}" using a stack of numbers and a stack of pending operators.`, panels: view(0, 'dim'), vars: {} });
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (/\d/.test(t)) { nums.push(Number(t)); rec.frame({ line: 'num', note: `${t} is a number: push it on the number stack.`, panels: view(i), vars: { token: t } }); }
      else if (t === '(') { ops.push(t); rec.frame({ line: 'open', note: 'Open parenthesis: push it as a barrier. Operators below it must wait.', panels: view(i), vars: { token: t } }); }
      else if (t === ')') {
        rec.frame({ line: 'close', note: 'Close parenthesis: apply everything back to the matching "(".', panels: view(i), vars: { token: t } });
        while (ops[ops.length - 1] !== '(') applyTop(i);
        ops.pop();
        rec.frame({ line: 'close', note: 'Discard the "(". The group is now a single number.', panels: view(i), vars: { token: t } });
      } else {
        while (ops.length && ops[ops.length - 1] !== '(' && PREC[ops[ops.length - 1]] >= PREC[t]) {
          rec.frame({ line: 'op', note: `Stacked '${ops[ops.length - 1]}' binds at least as tightly as '${t}', so it must be applied before '${t}'.`, panels: view(i), vars: { token: t } });
          applyTop(i);
        }
        ops.push(t);
        rec.frame({ line: 'op', note: `Push '${t}'. It waits until its right operand is complete.`, panels: view(i), vars: { token: t } });
      }
    }
    while (ops.length) applyTop(toks.length);
    rec.frame({ line: 'done', note: `All operators applied. The answer is ${nums[0]}.`, panels: view(toks.length), vars: { result: nums[0] } });
    return nums[0];
  },
  reference({ expr }) {
    const t = tokenize(expr); let p = 0;
    const expression = (): number => { let v = term(); while (t[p] === '+' || t[p] === '-') { const o = t[p++]; const r = term(); v = o === '+' ? v + r : v - r; } return v; };
    const term = (): number => { let v = factor(); while (t[p] === '*' || t[p] === '/') { const o = t[p++]; const r = factor(); v = o === '*' ? v * r : Math.trunc(v / r); } return v; };
    const factor = (): number => { if (t[p] === '(') { p++; const v = expression(); p++; return v; } return Number(t[p++]); };
    return expression();
  },
};
