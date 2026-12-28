import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { expr: string }
const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };
const apply = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b));
const tokenize = (s: string) => s.match(/\d+|[-+*/()]/g) ?? [];

export const stackExpression: AlgoDef<In> = {
  id: 'stack-expression',
  layout: 'columns',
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
    { label: 'What if multiply must beat add (2+3*4)?', input: { expr: '2+3*4' } },
    { label: 'What if brackets change the order?', input: { expr: '(2+3)*4' } },
    { label: 'What if the same operator repeats (8-3-2)?', input: { expr: '8-3-2' } },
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
      { kind: 'items' as const, title: 'Numbers ready to use (newest on the right)', variant: 'stack' as const, items: [...nums] },
      { kind: 'items' as const, title: 'Operators waiting for their right side', variant: 'stack' as const, items: [...ops] },
      { kind: 'array' as const, title: 'The expression, piece by piece', items: [...toks], marks: i < toks.length ? { [i]: m } : {}, pointers: i < toks.length ? [{ name: 'now reading', index: i }] : [] },
    ];
    const applyTop = (i: number) => {
      const op = ops.pop()!; const b = nums.pop()!; const a = nums.pop()!;
      const v = apply(a, op, b); nums.push(v); rec.write(); rec.compare();
      rec.frame({ line: 'apply', note: `Work out ${a} ${op} ${b} = ${v}. Its right side is complete, so it is safe to calculate now.`, panels: view(i, 'swap'), vars: { a, op, b, result: v } });
    };
    rec.frame({ line: 'num', note: `To evaluate "${expr}" we keep numbers in one pile and operators that are still waiting in another. An operator waits until we know nothing stronger is about to claim its right-hand number.`, panels: view(0, 'dim'), vars: {} });
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (/\d/.test(t)) { nums.push(Number(t)); rec.frame({ line: 'num', note: `${t} is a number, so it goes on the numbers pile.`, panels: view(i), vars: { token: t } }); }
      else if (t === '(') { ops.push(t); rec.frame({ line: 'open', note: 'An opening bracket acts as a wall: operators beneath it must wait until the bracket closes.', panels: view(i), vars: { token: t } }); }
      else if (t === ')') {
        rec.frame({ line: 'close', note: 'A closing bracket means the group is complete, so calculate everything back to the opening bracket.', panels: view(i), vars: { token: t } });
        while (ops[ops.length - 1] !== '(') applyTop(i);
        ops.pop();
        rec.frame({ line: 'close', note: 'Remove the opening bracket. The whole group is now a single number.', panels: view(i), vars: { token: t } });
      } else {
        while (ops.length && ops[ops.length - 1] !== '(' && PREC[ops[ops.length - 1]] >= PREC[t]) {
          rec.frame({ line: 'op', note: `The waiting '${ops[ops.length - 1]}' is at least as strong as the new '${t}', so it must be calculated first.`, panels: view(i), vars: { token: t } });
          applyTop(i);
        }
        ops.push(t);
        rec.frame({ line: 'op', note: `'${t}' joins the waiting operators until its right side is complete.`, panels: view(i), vars: { token: t } });
      }
    }
    while (ops.length) applyTop(toks.length);
    rec.frame({ line: 'done', note: `Takeaway: the answer is ${nums[0]}. Each of the ${toks.length} pieces was handled once, and stronger operators were always calculated before weaker ones.`, panels: view(toks.length), vars: { result: nums[0] } });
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
