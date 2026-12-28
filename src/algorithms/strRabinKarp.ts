import type { AlgoDef, Mark } from '../engine/types';
import { randInt } from '../engine/record';

interface In { text: string; pattern: string }
const B = 5; const M = 13;
const val = (c: string) => c.charCodeAt(0) - 96;
const mod = (x: number) => ((x % M) + M) % M;

export const strRabinKarp: AlgoDef<In> = {
  id: 'str-rabin-karp',
  layout: 'columns',
  title: 'Rabin-Karp Rolling Hash',
  summary: 'Slide a window over the text keeping its hash up to date in O(1); only compare characters when the hash equals the pattern hash.',
  intuition: 'Treat a string as a number in base B. Sliding the window by one drops the leading digit and appends a new one, which is a constant amount of arithmetic. Equal strings always have equal hashes, so a different hash rules out a window instantly.',
  invariant: 'hash always equals (sum of val(window[k]) * B^(m-1-k)) mod M for the current window.',
  traps: [
    'Equal hashes do not prove equal strings (a spurious hit): always verify the characters on a hash match.',
    'Subtracting can go negative; normalise the modulo to be non-negative before using it.',
    'Remove the leading digit using B^(m-1) mod M, computed once up front.',
    'This demo uses a tiny modulus (13) on purpose so you can see spurious hits; real code uses a large prime and often two moduli.',
  ],
  variations: ['Search for many patterns at once (hash set of pattern hashes).', 'Longest duplicate substring (binary search on length plus rolling hash).', 'Repeated DNA sequences (rolling hash or 2-bit encoding).'],
  problems: [{ n: 28, title: 'Find the Index of the First Occurrence in a String' }, { n: 187, title: 'Repeated DNA Sequences' }, { n: 1044, title: 'Longest Duplicate Substring' }],
  complexity: { time: 'O(n + m) expected, O(n * m) worst case', space: 'O(1)', why: 'Each roll is O(1). Verification costs O(m) only on hash matches; with a good hash those are rare, but adversarial or tiny moduli make spurious hits frequent.' },
  code: [
    { key: 'init', text: `hp = hash(pattern); hw = hash(text[0..m)); // base ${B}, mod ${M}` },
    { key: 'cmp', text: 'if (hw === hp) verify characters;' },
    { key: 'hit', text: '  if (window === pattern) out.push(s);' },
    { key: 'roll', text: 'hw = ((hw - val(out) * B^(m-1)) * B + val(in)) mod M;' },
    { key: 'done', text: 'return out;' },
  ],
  presets: [
    { label: 'Two matches', input: { text: 'abcabcab', pattern: 'abc' } },
    { label: 'What if two different words share a fingerprint?', input: { text: 'abcdab', pattern: 'aa' } },
    { label: 'Overlapping', input: { text: 'aaaa', pattern: 'aa' } },
    { label: 'What if nothing matches?', input: { text: 'abcdabcd', pattern: 'dd' } },
    { label: 'Pattern longer than text', input: { text: 'ab', pattern: 'abc' } },
  ],
  random: (rng) => ({ text: Array.from({ length: randInt(rng, 2, 12) }, () => 'abc'[randInt(rng, 0, 2)]).join(''), pattern: Array.from({ length: randInt(rng, 1, 3) }, () => 'abc'[randInt(rng, 0, 2)]).join('') }),
  format: (i) => `${i.text} | ${i.pattern}`,
  parse: (t) => { const [a, b] = t.split(/[|,\s]+/).filter(Boolean); return a && b && /^[a-d]{1,14}$/.test(a) && /^[a-d]{1,5}$/.test(b) ? { text: a, pattern: b } : null; },
  run({ text: t, pattern: p }, rec) {
    const m = p.length; const out: number[] = [];
    const hashOf = (s: string) => { let h = 0; for (const c of s) h = mod(h * B + val(c)); return h; };
    const view = (s: number, marks: Record<number, Mark> = {}) => [
      { kind: 'array' as const, title: 'Text: window slides along, one letter at a time', items: t.split(''), marks, range: s + m <= t.length ? ([s, s + m - 1] as [number, number]) : undefined, pointers: s < t.length ? [{ name: 'window start', index: s }] : [] },
      { kind: 'array' as const, title: 'Pattern we want', items: p.split('') },
      { kind: 'array' as const, title: 'Where the pattern starts', items: [...out] },
    ];
    if (m > t.length) {
      rec.frame({ line: 'init', note: 'The pattern is longer than the text, so it cannot fit anywhere.', panels: view(0), vars: { m } });
      rec.frame({ line: 'done', note: 'No match is possible.', panels: view(0), vars: {} });
      return out;
    }
    let pw = 1; for (let k = 0; k < m - 1; k++) pw = (pw * B) % M;
    const hp = hashOf(p); let hw = hashOf(t.slice(0, m));
    rec.frame({ line: 'init', note: `Squash the pattern "${p}" into one number (its fingerprint): ${hp}. Do the same for the first window "${t.slice(0, m)}": ${hw}. Comparing two numbers is much quicker than comparing letters.`, panels: view(0), vars: { hp, hw, pw } });
    for (let s = 0; s + m <= t.length; s++) {
      const win = (k: Mark) => Object.fromEntries(Array.from({ length: m }, (_, q) => [s + q, k])) as Record<number, Mark>;
      rec.compare();
      if (hw !== hp) {
        rec.frame({ line: 'cmp', note: `This window's fingerprint is ${hw}, not ${hp}. Different fingerprints mean different text, so skip it without reading any letters.`, panels: view(s, win('dim')), vars: { s, hw, hp } });
      } else {
        rec.compare(m);
        const eq = t.slice(s, s + m) === p;
        if (eq) out.push(s);
        rec.frame({ line: 'hit', note: eq ? `Fingerprints agree (${hw}), so check the letters: they match. Pattern found at ${s}.` : `Fingerprints agree (${hw}) but the letters differ. This is a false alarm: different text can share a fingerprint, which is why a match must always be double-checked.`, panels: view(s, win(eq ? 'found' : 'swap')), vars: { s, hw, hp, match: eq } });
      }
      if (s + m < t.length) {
        const nh = mod((hw - val(t[s]) * pw) * B + val(t[s + m]));
        rec.write();
        rec.frame({ line: 'roll', note: `Slide: take '${t[s]}' off the front and add '${t[s + m]}' at the back. The new fingerprint is ${nh}, computed in one step from the old one instead of from scratch.`, panels: view(s + 1, { [s]: 'dim', [s + m]: 'active' }), vars: { s, hw: nh } });
        hw = nh;
      }
    }
    rec.frame({ line: 'done', note: out.length ? `Matches start at ${out.join(', ')}. Each of the ${t.length - m + 1} windows cost one quick number update instead of ${m} letter comparisons.` : `No match. Each of the ${t.length - m + 1} windows cost one quick number update.`, panels: view(t.length), vars: { matches: out.length } });
    return out;
  },
  reference({ text, pattern }) {
    const r: number[] = [];
    for (let s = 0; s + pattern.length <= text.length; s++) if (text.startsWith(pattern, s)) r.push(s);
    return r;
  },
};
