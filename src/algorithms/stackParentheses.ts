import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { s: string }
const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

export const stackParentheses: AlgoDef<In> = {
  id: 'stack-parentheses',
  layout: 'columns',
  title: 'Valid Parentheses',
  summary: 'Push every opener on a stack; each closer must match the opener on top.',
  intuition: 'The most recent unclosed bracket must be the first one to close. That last-in, first-out rule is exactly what a stack gives you.',
  invariant: 'The stack holds exactly the openers seen so far that are still unclosed, in order, and everything popped was matched correctly.',
  traps: [
    'A closer arriving on an empty stack is invalid: check for empty before you pop.',
    'Finishing with a non-empty stack ("((") is invalid, so the answer is stack.length === 0, not "no mismatch seen".',
    'Matching counts is not enough: "([)]" has balanced counts but wrong nesting.',
    'An odd length can never be valid, a cheap early exit.',
  ],
  variations: ['Minimum add to make parentheses valid (track a balance counter).', 'Longest valid parentheses (stack of indices).', 'Remove invalid parentheses (BFS or backtracking).'],
  problems: [{ n: 20, title: 'Valid Parentheses' }, { n: 32, title: 'Longest Valid Parentheses' }, { n: 921, title: 'Minimum Add to Make Parentheses Valid' }, { n: 22, title: 'Generate Parentheses' }],
  complexity: { time: 'O(n)', space: 'O(n)', why: 'One pass; each character is pushed at most once and popped at most once. Worst case "((((" stores n openers.' },
  code: [
    { key: 'init', text: 'const stack = [];' },
    { key: 'loop', text: 'for (const c of s) {' },
    { key: 'push', text: '  if (c in "([{") { stack.push(c); continue; }' },
    { key: 'empty', text: '  if (stack.length === 0) return false;' },
    { key: 'mismatch', text: '  if (stack.pop() !== match[c]) return false;' },
    { key: 'ok', text: '  // matched, keep going' },
    { key: 'end', text: '}' },
    { key: 'done', text: 'return stack.length === 0;' },
  ],
  presets: [
    { label: 'What if the brackets nest properly?', input: { s: '({[]})' } },
    { label: 'What if they close in the wrong order?', input: { s: '([)]' } },
    { label: 'What if one is never closed?', input: { s: '((' } },
    { label: 'What if a closer comes first?', input: { s: ')(' } },
  ],
  random: (rng) => ({ s: Array.from({ length: randInt(rng, 0, 10) }, () => '()[]{}'[randInt(rng, 0, 5)]).join('') }),
  format: (i) => (i.s === '' ? '(empty)' : i.s),
  parse: (t) => (/^[()[\]{}]{0,14}$/.test(t.trim()) ? { s: t.trim() } : null),
  run({ s }, rec) {
    const stack: string[] = [];
    const view = (i: number, m: Mark | null) => [
      { kind: 'array' as const, title: 'The text, one bracket at a time', items: s.split(''), marks: m && i < s.length ? { [i]: m } : {}, pointers: i < s.length ? [{ name: 'now reading', index: i }] : [] },
      { kind: 'items' as const, title: 'Open brackets waiting to be closed (newest on the right)', variant: 'stack' as const, items: [...stack] },
    ];
    rec.frame({ line: 'init', note: 'The newest open bracket must be the first one closed. So we keep a pile of open brackets, and only ever look at the top of it.', panels: view(0, null), vars: { n: s.length } });
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (!(c in PAIRS)) {
        stack.push(c); rec.write();
        rec.frame({ line: 'push', note: `'${c}' opens a bracket that must be closed later, so it goes on the pile.`, panels: view(i, 'active'), vars: { i, c, size: stack.length } });
        continue;
      }
      if (stack.length === 0) {
        rec.frame({ line: 'empty', note: `'${c}' closes a bracket, but nothing is open. Invalid: there is nothing for it to close.`, panels: view(i, 'swap'), vars: { i, c } });
        return false;
      }
      const top = stack.pop()!; rec.compare();
      if (top !== PAIRS[c]) {
        rec.frame({ line: 'mismatch', note: `'${c}' has to close the most recent opener, but that is '${top}'. Brackets must close in the reverse order they opened, so this is invalid.`, panels: view(i, 'swap'), vars: { i, c, top } });
        return false;
      }
      rec.frame({ line: 'ok', note: `'${c}' closes the newest opener '${top}'. That pair is done and leaves the pile.`, panels: view(i, 'found'), vars: { i, c, size: stack.length } });
    }
    rec.frame({ line: 'done', note: stack.length === 0 ? `Takeaway: the text is finished and the pile is empty. All ${s.length} brackets pair up and close newest first, so it is valid.` : `The text is finished but ${stack.length} bracket${stack.length === 1 ? ' is' : 's are'} still waiting to be closed. Invalid.`, panels: view(s.length, null), vars: { size: stack.length } });
    return stack.length === 0;
  },
  reference({ s }) {
    let t = s;
    for (;;) { const u = t.replace('()', '').replace('[]', '').replace('{}', ''); if (u === t) break; t = u; }
    return t === '';
  },
};
