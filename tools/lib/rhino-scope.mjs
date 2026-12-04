// Rhino (KubeJS 6) treats `const` as function-scoped. A `const` declared inside a nested block (if/else/try/loop body)
// of a handler throws "redeclaration of var" the second time that code runs (RC3 owner playtest: sneak-click on the
// Commission desk, 30_progression_ledger.js). Use `let` in nested blocks. `for (const x of ...)` loop heads load and
// run correctly and are not flagged.

// Blank out comments, strings, regex literals and template text; keep newlines and the braces of `${ }`.
export function stripJs(src) {
  let out = '', i = 0;
  const tpl = [];
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (tpl.length && tpl[tpl.length - 1] === 0) {
      if (c === '`') { tpl.pop(); out += ' '; i++; continue; }
      if (c === '$' && n === '{') { tpl[tpl.length - 1] = 1; out += '${'; i += 2; continue; }
      if (c === '\\') { out += '  '; i += 2; continue; }
      out += c === '\n' ? '\n' : ' '; i++; continue;
    }
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && n === '*') { while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; } out += '  '; i += 2; continue; }
    if (c === "'" || c === '"') { out += ' '; i++; while (i < src.length && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') { out += ' '; i++; } out += ' '; i++; } out += ' '; i++; continue; }
    if (c === '`') { tpl.push(0); out += ' '; i++; continue; }
    if (c === '/') {
      const p = out.replace(/\s+$/, ''), pc = p[p.length - 1];
      if (!pc || '(,=:[!&|?{};+-*%<>~^'.includes(pc) || /\breturn$/.test(p)) {
        out += ' '; i++;
        let cls = false;
        while (i < src.length && src[i] !== '\n') {
          if (src[i] === '\\') { out += '  '; i += 2; continue; }
          if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; else if (src[i] === '/' && !cls) break;
          out += ' '; i++;
        }
        out += ' '; i++; continue;
      }
    }
    if (tpl.length && c === '{') tpl[tpl.length - 1]++;
    if (tpl.length && c === '}') { tpl[tpl.length - 1]--; if (tpl[tpl.length - 1] === 0) { out += '}'; i++; continue; } }
    out += c; i++;
  }
  return out;
}

// Returns [{ line, text }] for every `const` whose nearest enclosing scope is a non-function block.
export function nestedConsts(src) {
  const s = stripJs(src), stack = [], hits = [];
  let line = 1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\n') { line++; continue; }
    if (c === '{') {
      const before = s.slice(0, i).trimEnd();
      let kind = 'obj';
      // For `... ) {`, walk back to the matching '(' and read what precedes it.
      let pre = '';
      if (before.endsWith(')')) {
        let depth = 0, j = before.length - 1;
        for (; j >= 0; j--) { if (before[j] === ')') depth++; else if (before[j] === '(') { depth--; if (depth === 0) break; } }
        pre = before.slice(Math.max(0, j - 60), j).trimEnd();
      }
      if (/=>$/.test(before) || /\bfunction\s*[\w$]*$/.test(pre)) kind = 'fn';
      else if (/\b(if|for|while|catch|switch|with)$/.test(pre)) kind = 'block';
      else if (/\b(else|try|finally|do)$/.test(before) || /[;{}]$/.test(before) || before === '') kind = 'block';
      stack.push(kind);
    } else if (c === '}') stack.pop();
    else if (s.startsWith('const', i) && !/[\w$.]/.test(s[i - 1] || ' ') && !/[\w$]/.test(s[i + 5] || ' ')) {
      if (/\bfor\s*\(\s*$/.test(s.slice(Math.max(0, i - 20), i))) continue;
      const scope = [...stack].reverse().find(k => k !== 'obj');
      if (scope === 'block') hits.push({ line, text: s.slice(i, i + 60).split('\n')[0].trim() });
    }
  }
  return hits;
}
