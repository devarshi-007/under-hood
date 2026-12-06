// Lesson · Bytecode & Virtual Machines
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .lkb-pg{width:min(97%,900px);height:100%;display:flex;flex-direction:column;gap:8px;padding:8px 4px 64px;margin:auto}
    .lkb-pg textarea,.lkb-in{font:600 14px/1.5 var(--mono);background:var(--code-bg);color:var(--code-ink);border:2px solid var(--line);border-radius:11px;padding:8px 12px;resize:none;outline:none;flex:0 0 auto}
    .lkb-pg textarea:focus,.lkb-in:focus{border-color:var(--accent)} .lkb-in{width:100%;font-size:16px}
    .lkb-grid{flex:1;min-height:0;display:grid;grid-template-columns:1.25fr 120px 1fr;gap:10px}
    .lkb-col{border:1.5px solid var(--line);background:var(--panel);border-radius:11px;padding:6px 8px;overflow:auto;min-height:0}
    .lkb-col h5{margin:2px 0 6px;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
    .lkb-row{display:flex;gap:8px;font:700 12.5px/1.35 var(--mono);padding:2px 6px;border-radius:6px;cursor:default;white-space:nowrap}
    .lkb-row i{font-style:normal;color:var(--ink3);width:26px;text-align:right;flex:none} .lkb-row b{width:62px;flex:none;color:var(--accent)} .lkb-row.on{background:var(--on);color:#2a1d00} .lkb-row.on i,.lkb-row.on b{color:#2a1d00}
    .lkb-row.fn{color:var(--ink2);font-weight:800;margin-top:4px} .lkb-row[data-id]{cursor:pointer} .lkb-row[data-id]:hover{background:var(--panel2)} .lkb-row.sel{background:var(--accent-soft)} .lkb-row.on.sel{background:var(--on)}
    .lkb-stk{display:flex;flex-direction:column-reverse;gap:4px;min-height:40px}
    .lkb-stk div{font:800 14px var(--mono);text-align:center;border:2px solid var(--ink);border-radius:7px;background:var(--panel2);padding:2px 0} .lkb-stk div:last-child{background:var(--on);border-color:var(--on);color:#2a1d00}
    .lkb-kv{font:700 13px var(--mono);display:flex;justify-content:space-between;padding:2px 4px;border-radius:5px} .lkb-kv.hot{background:var(--on-soft)} .lkb-kv span{color:var(--ink2)}
    .lkb-two{display:flex;gap:10px;flex:1;min-height:0} .lkb-two>.lkb-col{flex:1}
    .lkb-card{border:1.5px solid var(--line);background:var(--panel);border-radius:12px;padding:8px 12px;font-size:13.5px} .lkb-card b{color:var(--accent-ink)}
    .lkb-hex{display:flex;flex-wrap:wrap;gap:3px} .lkb-hex span{font:700 13px var(--mono);border:1.5px solid var(--line);background:var(--panel);border-radius:6px;padding:2px 5px;cursor:pointer} .lkb-hex span.sel{outline:2.5px solid var(--on)}
    .lkb-s0{background:#4f86e833!important}.lkb-s1{background:#e08a0033!important}.lkb-s2{background:#16867d33!important}.lkb-s3{background:#9b6ad633!important}.lkb-s4{background:#d1497a33!important}.lkb-s5{background:#6aa84f33!important}
    .lkb-err{border:1.5px solid var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--panel));border-radius:10px;padding:10px 14px;font:700 13px var(--mono)}
    svg .lkb-n rect{fill:var(--panel);stroke:var(--ink3);stroke-width:1.6} svg .lkb-n text{fill:var(--ink);font:700 12px var(--mono);text-anchor:middle;dominant-baseline:central}
    svg .lkb-n.sel rect{fill:var(--on);stroke:var(--on)} svg .lkb-n.sel text{fill:#2a1d00} svg .lkb-n{cursor:pointer}
    svg .lkb-e{stroke:var(--ink3);stroke-width:1.5;fill:none} svg .lkb-bd circle{fill:var(--accent)} svg .lkb-bd text{fill:#fff;font:800 10px var(--mono);text-anchor:middle;dominant-baseline:central}
    svg .lkb-h rect{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .lkb-h.on rect{fill:var(--on);stroke:var(--on)} svg .lkb-h text{fill:var(--ink);font:800 12px var(--mono);text-anchor:middle;dominant-baseline:central} svg .lkb-h.on text{fill:#2a1d00}
    svg .lkb-c rect{fill:var(--panel);stroke:var(--ink3);stroke-width:1.5} svg .lkb-c.on rect{fill:var(--on);stroke:var(--on)} svg .lkb-c text{fill:var(--ink);font:700 11px var(--mono);text-anchor:middle;dominant-baseline:central} svg .lkb-c.on text{fill:#2a1d00}
    svg .lkb-t{fill:var(--ink);font:700 12.5px var(--mono)} svg .lkb-s{fill:var(--ink2);font:700 11px var(--sans);letter-spacing:.1em;text-transform:uppercase} svg .lkb-m{fill:var(--ink2);font:600 12.5px var(--sans)}
    svg .lkb-ln{stroke:var(--ink3);stroke-width:1.6;fill:none} svg .lkb-ln.on{stroke:var(--on);stroke-width:3} svg .lkb-disp rect{fill:var(--bad);stroke:none;opacity:.88} svg .lkb-disp text{fill:#fff;font:800 12px var(--mono);text-anchor:middle;dominant-baseline:central}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;

  // =====================================================================
  // Mini language (same grammar as the interpreter lesson) → AST
  // =====================================================================
  class MiniErr extends Error { constructor(kind, msg) { super(msg); this.kind = kind; } }
  const KW = new Set(['let', 'fn', 'if', 'else', 'while', 'return', 'true', 'false']);
  function lex(src) {
    const t = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (/[0-9]/.test(c)) { let j = i; while (/[0-9]/.test(src[j] || '')) j++; t.push({ k: 'num', v: src.slice(i, j) }); i = j; continue; }
      if (/[A-Za-z_]/.test(c)) { let j = i; while (/\w/.test(src[j] || '')) j++; const w = src.slice(i, j); t.push({ k: KW.has(w) ? 'kw' : 'id', v: w }); i = j; continue; }
      const two = src.substr(i, 2);
      if (['<=', '>=', '==', '!='].includes(two)) { t.push({ k: 'op', v: two }); i += 2; continue; }
      if ('+-*/%<>=(){},;'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }
      throw new MiniErr('SyntaxError', `unexpected character '${c}'`);
    }
    t.push({ k: 'eof', v: 'end of input' }); return t;
  }
  function parse(src, exprOnly) {
    const toks = lex(src); let p = 0, nid = 0;
    const mk = (t, o) => ({ t, id: nid++, ...o });
    const at = v => toks[p].v === v && toks[p].k !== 'num' && toks[p].k !== 'id';
    const fail = m => { throw new MiniErr('SyntaxError', m); };
    const eat = v => { if (!at(v)) fail(`expected '${v}' but found '${toks[p].v}'`); return toks[p++]; };
    const ident = () => { if (toks[p].k !== 'id') fail(`expected a name but found '${toks[p].v}'`); return toks[p++].v; };
    const block = () => { eat('{'); const body = []; while (!at('}')) { if (toks[p].k === 'eof') fail("expected '}' but found end of input"); body.push(stmt()); } eat('}'); return mk('block', { body }); };
    const primary = () => { const x = toks[p];
      if (x.k === 'num') { p++; return mk('num', { v: +x.v }); }
      if (x.k === 'kw' && (x.v === 'true' || x.v === 'false')) { p++; return mk('bool', { v: x.v === 'true' }); }
      if (x.k === 'id') { p++; return mk('var', { n: x.v }); }
      if (at('(')) { p++; const e = expr(); eat(')'); return e; }
      return fail(`expected a value but found '${x.v}'`); };
    const call = () => { let e = primary(); while (at('(')) { p++; const args = []; if (!at(')')) { args.push(expr()); while (at(',')) { p++; args.push(expr()); } } eat(')'); e = mk('call', { f: e, args }); } return e; };
    const unary = () => { if (at('-')) { p++; return mk('neg', { e: unary() }); } return call(); };
    const bin = (ops, next) => () => { let l = next(); while (toks[p].k === 'op' && ops.includes(toks[p].v)) { const op = toks[p++].v; l = mk('bin', { op, l, r: next() }); } return l; };
    const mul = bin(['*', '/', '%'], unary), add = bin(['+', '-'], mul), cmp = bin(['<', '>', '<=', '>=', '==', '!='], add);
    const expr = cmp;
    const stmt = () => { const x = toks[p];
      if (x.k === 'kw') {
        if (x.v === 'let') { p++; const n = ident(); eat('='); const e = expr(); eat(';'); return mk('let', { n, e }); }
        if (x.v === 'fn') { p++; const n = ident(); eat('('); const ps = []; if (!at(')')) { ps.push(ident()); while (at(',')) { p++; ps.push(ident()); } } eat(')'); return mk('fn', { n, ps, b: block() }); }
        if (x.v === 'if') { p++; eat('('); const c = expr(); eat(')'); const a = block(); let b = null; if (toks[p].v === 'else') { p++; b = toks[p].v === 'if' ? mk('block', { body: [stmt()] }) : block(); } return mk('if', { c, a, b }); }
        if (x.v === 'while') { p++; eat('('); const c = expr(); eat(')'); return mk('while', { c, b: block() }); }
        if (x.v === 'return') { p++; const e = expr(); eat(';'); return mk('ret', { e }); }
      }
      if (x.k === 'id' && toks[p + 1].v === '=' && toks[p + 1].k === 'op') { p++; p++; const e = expr(); eat(';'); return mk('set', { n: x.v, e }); }
      const e = expr(); eat(';'); return e; };
    if (exprOnly) { const e = expr(); if (toks[p].k !== 'eof') fail(`unexpected '${toks[p].v}' after the expression`); return { ast: e, toks }; }
    const body = []; while (toks[p].k !== 'eof') body.push(stmt());
    return { ast: mk('prog', { body }), toks };
  }
  const OPN = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', '%': 'MOD', '<': 'LT', '>': 'GT', '<=': 'LE', '>=': 'GE', '==': 'EQ', '!=': 'NE' };
  const BYTE = { PUSH: 1, LOAD: 2, STORE: 3, ADD: 16, SUB: 17, MUL: 18, DIV: 19, MOD: 20, NEG: 21, LT: 32, GT: 33, LE: 34, GE: 35, EQ: 36, NE: 37, JUMP: 48, JZ: 49, CALL: 50, RET: 51, PRINT: 52, POP: 53, HALT: 255 };
  const hx = n => n.toString(16).padStart(2, '0');

  // ---------- stack-machine compiler (whole programs) ----------
  function compile(ast) {
    const code = [], fns = {}; const fnNodes = ast.body.filter(s => s.t === 'fn');
    fnNodes.forEach((f, i) => fns[f.n] = { idx: i, ps: f.ps, n: f.n, entry: -1, names: [...f.ps] });
    const emit = (op, a, b, extra) => { code.push({ op, a, b, ...extra }); return code.length - 1; };
    const err = (k, m) => { throw new MiniErr(k, m); };
    const slot = (sc, name, create) => { let i = sc.names.indexOf(name); if (i < 0) { if (!create) err('NameError', `name '${name}' is not defined (this VM has no closures or globals inside functions)`); sc.names.push(name); i = sc.names.length - 1; } return i; };
    const cexp = (n, sc) => {
      switch (n.t) {
        case 'num': case 'bool': emit('PUSH', n.v); break;
        case 'var': emit('LOAD', slot(sc, n.n, false), null, { name: n.n }); break;
        case 'neg': cexp(n.e, sc); emit('NEG'); break;
        case 'bin': cexp(n.l, sc); cexp(n.r, sc); emit(OPN[n.op]); break;
        case 'call': { if (n.f.t !== 'var' || !fns[n.f.n]) err('NameError', `function '${n.f.n || '?'}' is not defined (only top-level fn declarations)`); const f = fns[n.f.n]; if (n.args.length !== f.ps.length) err('TypeError', `${f.n}() takes ${f.ps.length} argument(s)`); n.args.forEach(a => cexp(a, sc)); emit('CALL', f.idx, n.args.length, { name: f.n }); break; }
        default: err('SyntaxError', 'not an expression');
      }
    };
    const cst = (n, sc, inFn) => {
      switch (n.t) {
        case 'let': cexp(n.e, sc); emit('STORE', slot(sc, n.n, true), null, { name: n.n }); break;
        case 'set': cexp(n.e, sc); emit('STORE', slot(sc, n.n, false), null, { name: n.n }); break;
        case 'ret': if (!inFn) err('SyntaxError', "'return' outside a function"); cexp(n.e, sc); emit('RET'); break;
        case 'while': { const top = code.length; cexp(n.c, sc); const jz = emit('JZ', -1); n.b.body.forEach(s => cst(s, sc, inFn)); emit('JUMP', top); code[jz].a = code.length; break; }
        case 'if': { cexp(n.c, sc); const jz = emit('JZ', -1); n.a.body.forEach(s => cst(s, sc, inFn)); if (n.b) { const j = emit('JUMP', -1); code[jz].a = code.length; n.b.body.forEach(s => cst(s, sc, inFn)); code[j].a = code.length; } else code[jz].a = code.length; break; }
        case 'fn': if (inFn) err('SyntaxError', 'functions must be declared at the top level'); break;
        case 'call': if (n.f.t === 'var' && n.f.n === 'print') { if (n.args.length !== 1) err('TypeError', 'print takes one argument'); cexp(n.args[0], sc); emit('PRINT'); break; } cexp(n, sc); emit('POP'); break;
        default: cexp(n, sc); emit('POP');
      }
    };
    const main = { names: [] };
    ast.body.forEach(s => cst(s, main, false)); emit('HALT');
    fnNodes.forEach(f => { const F = fns[f.n]; F.entry = code.length; const sc = { names: F.names }; f.b.body.forEach(s => cst(s, sc, true)); emit('PUSH', 0); emit('RET'); });
    return { code, fns, mainNames: main.names };
  }
  const insText = (P, ins) => ins.op === 'PUSH' ? `PUSH  ${ins.a}` : ins.op === 'LOAD' || ins.op === 'STORE' ? `${ins.op.padEnd(5)} ${ins.name}` : ins.op === 'JZ' || ins.op === 'JUMP' ? `${ins.op.padEnd(5)} → ${ins.a}` : ins.op === 'CALL' ? `CALL  ${ins.name}/${ins.b}` : ins.op;

  // ---------- the VM ----------
  function vm0(P) { return { P, ip: 0, stack: [], frames: [{ ret: -1, fn: 'main', names: P.mainNames, vals: [] }], out: [], steps: 0, done: false, err: null, last: null }; }
  const FNAME = P => Object.values(P.fns);
  function vmStep(m) {
    if (m.done) return;
    const P = m.P, ins = P.code[m.ip], S = m.stack, F = m.frames[m.frames.length - 1]; m.steps++; m.last = m.ip; let nx = m.ip + 1;
    const bin = f => { const b = S.pop(), a = S.pop(); S.push(f(a, b)); };
    switch (ins.op) {
      case 'PUSH': S.push(ins.a); break;
      case 'LOAD': S.push(F.vals[ins.a] === undefined ? 0 : F.vals[ins.a]); break;
      case 'STORE': F.vals[ins.a] = S.pop(); break;
      case 'POP': S.pop(); break;
      case 'ADD': bin((a, b) => a + b); break; case 'SUB': bin((a, b) => a - b); break; case 'MUL': bin((a, b) => a * b); break;
      case 'DIV': bin((a, b) => { if (b === 0) { m.err = 'ZeroDivisionError: division by zero'; return 0; } return a / b; }); break;
      case 'MOD': bin((a, b) => { if (b === 0) { m.err = 'ZeroDivisionError: modulo by zero'; return 0; } return a % b; }); break;
      case 'NEG': S.push(-S.pop()); break;
      case 'LT': bin((a, b) => a < b); break; case 'GT': bin((a, b) => a > b); break; case 'LE': bin((a, b) => a <= b); break; case 'GE': bin((a, b) => a >= b); break; case 'EQ': bin((a, b) => a === b); break; case 'NE': bin((a, b) => a !== b); break;
      case 'JZ': if (!S.pop()) nx = ins.a; break;
      case 'JUMP': nx = ins.a; break;
      case 'PRINT': m.out.push(String(S.pop())); break;
      case 'CALL': { const f = FNAME(P)[ins.a], vals = S.splice(S.length - ins.b, ins.b); m.frames.push({ ret: m.ip + 1, fn: f.n, names: f.names, vals }); nx = f.entry; break; }
      case 'RET': { const v = S.pop(), fr = m.frames.pop(); S.push(v); nx = fr.ret; break; }
      case 'HALT': m.done = true; nx = m.ip; break;
    }
    m.ip = nx; if (m.err || m.steps > 5000) { m.done = true; m.err = m.err || 'step limit'; }
  }
  const OPDESC = { PUSH: 'push a constant', LOAD: 'push a local variable', STORE: 'pop into a local variable', POP: 'discard the top value', ADD: 'pop two, push the sum', SUB: 'pop two, push the difference', MUL: 'pop two, push the product', DIV: 'pop two, push the quotient', MOD: 'pop two, push the remainder', NEG: 'negate the top value', LT: 'pop two, push a < b', GT: 'pop two, push a > b', LE: 'pop two, push a <= b', GE: 'pop two, push a >= b', EQ: 'pop two, push a == b', NE: 'pop two, push a != b', JZ: 'pop; jump if it was false', JUMP: 'jump unconditionally', CALL: 'pop the arguments, push a new frame, jump to the function', RET: 'pop the result, pop the frame, resume the caller', PRINT: 'pop and print', HALT: 'stop' };
  const OPHL = { PUSH: 2, LOAD: 3, STORE: 4, POP: 4, ADD: 5, SUB: 5, MUL: 5, DIV: 5, MOD: 5, NEG: 5, LT: 5, GT: 5, LE: 5, GE: 5, EQ: 5, NE: 5, JZ: 6, JUMP: 7, CALL: 8, RET: 9, PRINT: 10, HALT: 11 };
  const VMJS = ['for (;;) {', '  const ins = code[ip++];', "  switch (ins.op) {", "    case 'PUSH':  stack.push(ins.arg); break;", "    case 'LOAD':  stack.push(frame.locals[ins.arg]); break;", "    case 'STORE': frame.locals[ins.arg] = stack.pop(); break;", "    case 'ADD':   { const b = stack.pop(), a = stack.pop(); stack.push(a + b); break; }", "    case 'JZ':    if (!stack.pop()) ip = ins.arg; break;", "    case 'JUMP':  ip = ins.arg; break;", "    case 'CALL':  frames.push(newFrame(ins, stack)); ip = entry(ins); break;", "    case 'RET':   { const v = stack.pop(); ip = frames.pop().ret; stack.push(v); break; }", "    case 'PRINT': output(stack.pop()); break;", "    case 'HALT':  return;", '  }', '}'];
  const VMHL = { PUSH: 3, LOAD: 4, STORE: 5, POP: 5, ADD: 6, SUB: 6, MUL: 6, DIV: 6, MOD: 6, NEG: 6, LT: 6, GT: 6, LE: 6, GE: 6, EQ: 6, NE: 6, JZ: 7, JUMP: 8, CALL: 9, RET: 10, PRINT: 11, HALT: 12 };

  // ---------- tree helpers (for step 1) ----------
  const kids = n => ({ bin: () => [n.l, n.r], neg: () => [n.e] }[n.t] || (() => []))();
  const lab = n => ({ num: () => String(n.v), bool: () => String(n.v), var: () => n.n, bin: () => n.op, neg: () => '-' }[n.t] || (() => '?'))();
  function emitExpr(ast) {
    const o = []; const go = n => { if (n.t === 'bin') { go(n.l); go(n.r); o.push({ op: OPN[n.op], text: OPN[n.op], id: n.id, bytes: [BYTE[OPN[n.op]]] }); } else if (n.t === 'neg') { go(n.e); o.push({ op: 'NEG', text: 'NEG', id: n.id, bytes: [BYTE.NEG] }); } else if (n.t === 'num' || n.t === 'bool') o.push({ op: 'PUSH', text: 'PUSH  ' + n.v, id: n.id, bytes: [BYTE.PUSH, +n.v & 255] }); else if (n.t === 'var') o.push({ op: 'LOAD', text: 'LOAD  ' + n.n, id: n.id, bytes: [BYTE.LOAD, n.n.charCodeAt(0) & 255] }); else throw new MiniErr('SyntaxError', 'only expressions here'); };
    go(ast); return o;
  }
  function treeSVG(ast, order, sel) {
    let cur = 10, maxD = 0; const pos = new Map();
    const place = (n, d) => { maxD = Math.max(maxD, d); const ks = kids(n), w = Math.max(38, lab(n).length * 8 + 16);
      if (!ks.length) { pos.set(n.id, { n, cx: cur + w / 2, d, w }); cur += w + 14; return; }
      ks.forEach(k => place(k, d + 1)); const a = pos.get(ks[0].id), b = pos.get(ks[ks.length - 1].id); pos.set(n.id, { n, cx: (a.cx + b.cx) / 2, d, w }); cur = Math.max(cur, (a.cx + b.cx) / 2 + w / 2 + 14); };
    place(ast, 0); const W = cur + 10, H = (maxD + 1) * 58 + 24; let e = '', nd = '';
    pos.forEach(p => kids(p.n).forEach(k => { const q = pos.get(k.id); e += `<path class="lkb-e" d="M${p.cx} ${p.d * 58 + 38} L${q.cx} ${q.d * 58 + 18}"/>`; }));
    pos.forEach(p => { const y = p.d * 58 + 12; nd += `<g class="lkb-n ${sel === p.n.id ? 'sel' : ''}" data-id="n${p.n.id}"><rect x="${p.cx - p.w / 2}" y="${y}" width="${p.w}" height="26" rx="7"/><text x="${p.cx}" y="${y + 13}">${esc(lab(p.n))}</text></g>`;
      const k = order.get(p.n.id); if (k) nd += `<g class="lkb-bd"><circle cx="${p.cx + p.w / 2}" cy="${y}" r="9"/><text x="${p.cx + p.w / 2}" y="${y + 1}">${k}</text></g>`; });
    return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="max-height:100%">${e}${nd}</svg>`;
  }

  // ---------- 3. register-machine compiler for expressions ----------
  const VALS = { a: 2, b: 3, c: 7, d: 4 };
  const vOf = n => VALS[n] !== undefined ? VALS[n] : 5;
  const OPF = { ADD: (a, b) => a + b, SUB: (a, b) => a - b, MUL: (a, b) => a * b, DIV: (a, b) => a / b, MOD: (a, b) => a % b, LT: (a, b) => +(a < b), GT: (a, b) => +(a > b), LE: (a, b) => +(a <= b), GE: (a, b) => +(a >= b), EQ: (a, b) => +(a === b), NE: (a, b) => +(a !== b) };
  function compileBoth(ast) {
    const st = emitExpr(ast), names = []; const nv = n => { if (n.t === 'var' && !names.includes(n.n)) names.push(n.n); kids(n).forEach(nv); }; nv(ast);
    let top = names.length; const reg = [], base = names.length;
    const gen = n => {
      if (n.t === 'var') return { r: names.indexOf(n.n) };
      if (n.t === 'num' || n.t === 'bool') return { k: +n.v };
      const b0 = top;
      if (n.t === 'neg') { const x = gen(n.e); top = b0; const t = top++; reg.push({ op: 'UNM', d: t, x }); return { r: t }; }
      const l = gen(n.l); top = b0 + (l.r !== undefined && l.r >= base ? 1 : 0); const r = gen(n.r); top = b0; const t = top++;
      reg.push({ op: OPN[n.op], d: t, x: l, y: r }); return { r: t };
    };
    const res = gen(ast);
    const o = x => x.k !== undefined ? '#' + x.k : 'r' + x.r;
    return { stack: st, reg, names, res, nregs: Math.max(top, base + 1), rtext: i => i.op === 'UNM' ? `UNM  r${i.d}, ${o(i.x)}` : `${i.op.padEnd(4)} r${i.d}, ${o(i.x)}, ${o(i.y)}` };
  }
  function runStack(code, k) {
    const S = [];
    for (let i = 0; i < Math.min(k, code.length); i++) { const c = code[i];
      if (c.op === 'PUSH') S.push(c.text.split(/\s+/)[1] === 'true' ? 1 : +c.text.split(/\s+/)[1]); else if (c.op === 'LOAD') S.push(vOf(c.text.split(/\s+/)[1])); else if (c.op === 'NEG') S.push(-S.pop()); else { const b = S.pop(), a = S.pop(); S.push(OPF[c.op](a, b)); } }
    return S;
  }
  function runReg(B, k) {
    const R = []; B.names.forEach((n, i) => R[i] = vOf(n)); let last = -1;
    const val = x => x.k !== undefined ? x.k : R[x.r];
    for (let i = 0; i < Math.min(k, B.reg.length); i++) { const q = B.reg[i]; R[q.d] = q.op === 'UNM' ? -val(q.x) : OPF[q.op](val(q.x), val(q.y)); last = q.d; }
    return { R, last };
  }

  // ---------- 4/5. real disassembly players ----------
  const PY = (() => {
    const rows = [
      { off: 0, op: 'RESUME', arg: '0', src: 1, exp: 'Bookkeeping at the start of every function (used for tracing and by the specializing interpreter). It does not touch the stack.', fx: () => {} },
      { off: 2, op: 'LOAD_FAST', arg: '0 (a)', src: 2, exp: 'Push local variable #0, <b>a</b>, onto the stack. "Fast" means locals live in an array indexed by number, not in a dictionary.', fx: s => s.stack.push(s.loc.a) },
      { off: 4, op: 'LOAD_CONST', arg: '1 (2)', src: 2, exp: 'Push constant #1 from the code object\'s constants table: the number 2.', fx: s => s.stack.push(2) },
      { off: 6, op: 'BINARY_OP', arg: '5 (*)', src: 2, exp: 'Pop two values, apply the operator the argument selects (5 is multiply), push the result. The two bytes after it are an inline cache for the specializing interpreter.', fx: s => { const b = s.stack.pop(), a = s.stack.pop(); s.stack.push(a * b); } },
      { off: 10, op: 'LOAD_FAST', arg: '1 (b)', src: 2, exp: 'Push local variable #1, <b>b</b>.', fx: s => s.stack.push(s.loc.b) },
      { off: 12, op: 'BINARY_OP', arg: '0 (+)', src: 2, exp: 'Same instruction, different argument: 0 selects add. One generic opcode; the types are checked at run time.', fx: s => { const b = s.stack.pop(), a = s.stack.pop(); s.stack.push(a + b); } },
      { off: 16, op: 'STORE_FAST', arg: '2 (c)', src: 2, exp: 'Pop the top of the stack into local variable #2, <b>c</b>.', fx: s => { s.loc.c = s.stack.pop(); } },
      { off: 18, op: 'LOAD_FAST', arg: '2 (c)', src: 3, exp: 'Push <b>c</b> again.', fx: s => s.stack.push(s.loc.c) },
      { off: 20, op: 'LOAD_CONST', arg: '2 (10)', src: 3, exp: 'Push constant #2: the number 10.', fx: s => s.stack.push(10) },
      { off: 22, op: 'COMPARE_OP', arg: '68 (>)', src: 3, exp: 'Pop two values, compare them with the operator the argument selects (here <code>&gt;</code>), push True or False.', fx: s => { const b = s.stack.pop(), a = s.stack.pop(); s.stack.push(a > b); } },
      { off: 26, op: 'POP_JUMP_IF_FALSE', arg: '2 (to 32)', src: 3, exp: 'Pop the top of the stack. If it was false, jump to offset 32; otherwise fall through to the next instruction. This is how <code>if</code> compiles.', fx: s => { if (!s.stack.pop()) return { to: 13 }; } },
      { off: 28, op: 'LOAD_FAST', arg: '2 (c)', src: 4, exp: 'Push <b>c</b> as the value to return.', fx: s => s.stack.push(s.loc.c) },
      { off: 30, op: 'RETURN_VALUE', arg: '', src: 4, exp: 'Pop the top of the stack and return it to the caller; this frame ends.', fx: s => { s.ret = s.stack.pop(); return { end: 1 }; } },
      { off: 32, op: 'RETURN_CONST', arg: '3 (0)', src: 5, exp: 'Return constant #3 (0) directly: a fused instruction added in Python 3.12 for the common "return a constant".', fx: s => { s.ret = 0; return { end: 1 }; } },
    ];
    return { rows, srcs: ['def f(a, b):', '    c = a * 2 + b', '    if c > 10:', '        return c', '    return 0'], locNames: ['a', 'b', 'c'], title: 'python3 -m dis (Python 3.12.8)' };
  })();
  const JV = (() => {
    const rows = [
      { off: 0, op: 'iload_0', arg: '', src: 2, exp: 'Push int local variable #0 (<b>a</b>). The <b>i</b> prefix means int: the JVM has separate typed instructions.', fx: s => s.stack.push(s.loc.a) },
      { off: 1, op: 'iconst_2', arg: '', src: 2, exp: 'Push the int constant 2 (a one-byte instruction: there are special forms for small constants -1 to 5).', fx: s => s.stack.push(2) },
      { off: 2, op: 'imul', arg: '', src: 2, exp: 'Pop two ints, push their product. The i means int; doubles use dmul. No run-time type check: the verifier proved the types before the code ran.', fx: s => { const b = s.stack.pop(), a = s.stack.pop(); s.stack.push(Math.imul(a, b)); } },
      { off: 3, op: 'iload_1', arg: '', src: 2, exp: 'Push int local #1 (<b>b</b>).', fx: s => s.stack.push(s.loc.b) },
      { off: 4, op: 'iadd', arg: '', src: 2, exp: 'Pop two ints, push their sum (wrapping on overflow, as Java specifies).', fx: s => { const b = s.stack.pop(), a = s.stack.pop(); s.stack.push((a + b) | 0); } },
      { off: 5, op: 'istore_2', arg: '', src: 2, exp: 'Pop an int into local #2 (<b>c</b>). The JVM numbers locals: arguments first, then locals.', fx: s => { s.loc.c = s.stack.pop(); } },
      { off: 6, op: 'iload_2', arg: '', src: 3, exp: 'Push <b>c</b>.', fx: s => s.stack.push(s.loc.c) },
      { off: 7, op: 'bipush', arg: '10', src: 3, exp: 'Push the byte value 10 (sign-extended to int). Two bytes: opcode plus operand.', fx: s => s.stack.push(10) },
      { off: 9, op: 'if_icmple', arg: '14', src: 3, exp: 'Pop two ints; if the first is <b>less than or equal</b> to the second, jump to offset 14. The compiler inverted the test: "if c > 10" becomes "skip the body if c &lt;= 10". The operand is a relative offset (+5).', fx: s => { const b = s.stack.pop(), a = s.stack.pop(); if (a <= b) return { to: 11 }; } },
      { off: 12, op: 'iload_2', arg: '', src: 4, exp: 'Push <b>c</b> as the return value.', fx: s => s.stack.push(s.loc.c) },
      { off: 13, op: 'ireturn', arg: '', src: 4, exp: 'Pop an int and return it to the caller.', fx: s => { s.ret = s.stack.pop(); return { end: 1 }; } },
      { off: 14, op: 'iconst_0', arg: '', src: 6, exp: 'Push the int 0.', fx: s => s.stack.push(0) },
      { off: 15, op: 'ireturn', arg: '', src: 6, exp: 'Return it.', fx: s => { s.ret = s.stack.pop(); return { end: 1 }; } },
    ];
    return { rows, srcs: ['static int f(int a, int b) {', '    int c = a * 2 + b;', '    if (c > 10) {', '        return c;', '    }', '    return 0;', '}'], locNames: ['a', 'b', 'c'], title: 'javap -c (Java 26)' };
  })();
  function pl0(P) { return { pc: 0, stack: [], loc: {}, ret: undefined, steps: 0, sel: null, a: 3, b: 5 }; }
  function plStep(P, s) {
    if (s.ret !== undefined || s.pc < 0) return;
    const r = P.rows[s.pc], res = r.fx(s, s.pc); s.steps++; s.sel = s.pc;
    if (res && res.end) s.pc = -1; else s.pc = res && res.to !== undefined ? res.to : s.pc + 1;
  }
  const plFresh = (P, a, b) => { const s = pl0(P); s.loc = { a, b }; s.a = a; s.b = b; return s; };
  const plLoc = s => ['a', 'b', 'c'].map(n => `${n} = ${s.loc[n] === undefined ? '?' : s.loc[n]}`);
  const CLASSHEX = [[0xca, 0xfe, 0xba, 0xbe, 'magic', 'The magic number 0xCAFEBABE: every class file starts with it.'], [0x00, 0x00, 'minor', 'Minor version: 0.'], [0x00, 0x46, 'major', 'Major version 0x46 = 70, which is Java 26. (Java 8 is 52, 17 is 61, 21 is 65.) A JVM refuses class files newer than it understands.'], [0x00, 0x10, 'pool', 'constant_pool_count = 16, so 15 constant-pool entries follow: names, types, method references. The bytecode refers to these by index (like #1) instead of embedding strings.'], [0x0a, 0x00, 0x02, 0x00, 0x03, 'entry', 'First pool entry: tag 0x0a = a Methodref, class #2, name-and-type #3: here java/lang/Object.&lt;init&gt;, the constructor call.']];
  const CODEHEX = [0x1a, 0x05, 0x68, 0x1b, 0x60, 0x3d, 0x1c, 0x10, 0x0a, 0xa4, 0x00, 0x05, 0x1c, 0xac, 0x03, 0xac];

  // ---------- 6. dispatch loop ----------
  const DP = [['PUSH', 0], ['STORE', 0], ['PUSH', 0], ['STORE', 1], ['LOAD', 1], ['PUSH', 5], ['LT'], ['JZ', 17], ['LOAD', 0], ['LOAD', 1], ['ADD'], ['STORE', 0], ['LOAD', 1], ['PUSH', 1], ['ADD'], ['STORE', 1], ['JUMP', 4], ['LOAD', 0], ['PRINT'], ['HALT']];
  const DOPS = ['PUSH', 'LOAD', 'STORE', 'ADD', 'LT', 'JZ', 'JUMP', 'PRINT', 'HALT'];
  const dp0 = () => ({ ip: 0, stack: [], vars: [0, 0], out: [], n: 0, done: false, last: null });
  function dpStep(m) {
    if (m.done) return; const [op, a] = DP[m.ip]; m.n++; m.last = op; let nx = m.ip + 1;
    if (op === 'PUSH') m.stack.push(a); else if (op === 'LOAD') m.stack.push(m.vars[a]); else if (op === 'STORE') m.vars[a] = m.stack.pop();
    else if (op === 'ADD') { const b = m.stack.pop(); m.stack.push(m.stack.pop() + b); } else if (op === 'LT') { const b = m.stack.pop(); m.stack.push(+(m.stack.pop() < b)); }
    else if (op === 'JZ') { if (!m.stack.pop()) nx = a; } else if (op === 'JUMP') nx = a; else if (op === 'PRINT') m.out.push(m.stack.pop()); else if (op === 'HALT') { m.done = true; nx = m.ip; }
    m.ip = nx;
  }
  const CSW = ['for (;;) {', '  switch (*ip++) {', '  case PUSH:  stack[sp++] = *ip++; break;', '  case LOAD:  stack[sp++] = vars[*ip++]; break;', '  case STORE: vars[*ip++] = stack[--sp]; break;', '  case ADD:   sp--; stack[sp-1] += stack[sp]; break;', '  case LT:    sp--; stack[sp-1] = stack[sp-1] < stack[sp]; break;', '  case JZ:    { int t = *ip++; if (!stack[--sp]) ip = code + t; break; }', '  case JMP:   ip = code + *ip; break;', '  case PRINT: printf("%d\\n", stack[--sp]); break;', '  case HALT:  return;', '  }', '}'];
  const CGO = ['static const void *labels[] = { &&L_PUSH, &&L_LOAD, &&L_STORE,', '    &&L_ADD, &&L_LT, &&L_JZ, &&L_JMP, &&L_PRINT, &&L_HALT };', '#define NEXT goto *labels[*ip++]', 'NEXT;', 'L_PUSH:  stack[sp++] = *ip++; NEXT;', 'L_LOAD:  stack[sp++] = vars[*ip++]; NEXT;', 'L_STORE: vars[*ip++] = stack[--sp]; NEXT;', 'L_ADD:   sp--; stack[sp-1] += stack[sp]; NEXT;', 'L_LT:    sp--; stack[sp-1] = stack[sp-1] < stack[sp]; NEXT;', 'L_JZ:    { int t = *ip++; if (!stack[--sp]) ip = code + t; NEXT; }', 'L_JMP:   ip = code + *ip; NEXT;', 'L_PRINT: printf("%d\\n", stack[--sp]); NEXT;', 'L_HALT:  return;'];
  const CHL = { sw: { PUSH: 2, LOAD: 3, STORE: 4, ADD: 5, LT: 6, JZ: 7, JUMP: 8, PRINT: 9, HALT: 10 }, go: { PUSH: 4, LOAD: 5, STORE: 6, ADD: 7, LT: 8, JZ: 9, JUMP: 10, PRINT: 11, HALT: 12 } };
  function dispSVG(m, mode) {
    let o = `<text class="lkb-s" x="20" y="20">program (toy bytecode) · ip = ${m.ip}</text>`;
    DP.forEach((q, i) => { const x = 20 + (i % 10) * 66, y = 30 + Math.floor(i / 10) * 34; o += `<g class="lkb-c ${i === m.ip && !m.done ? 'on' : ''}"><rect x="${x}" y="${y}" width="60" height="28" rx="6"/><text x="${x + 30}" y="${y + 14}">${q[0]}${q[1] !== undefined ? ' ' + q[1] : ''}</text></g>`; });
    const hy = 250, sx = i => 30 + i * 74;
    if (mode === 'sw') o += `<g class="lkb-disp"><rect x="170" y="120" width="340" height="34" rx="8"/><text x="340" y="137">switch (*ip++)  ·  one shared indirect jump</text></g>`;
    DOPS.forEach((op, i) => {
      const on = m.last === op, cx = sx(i) + 30;
      if (mode === 'sw') o += `<path class="lkb-ln ${on ? 'on' : ''}" d="M340 154 C340 200 ${cx} 200 ${cx} ${hy}" marker-end="none"/>`;
      else o += `<path class="lkb-ln ${on ? 'on' : ''}" d="M${cx} ${hy + 30} v14" /><text class="lkb-m" x="${cx}" y="${hy + 58}" text-anchor="middle" style="font-size:10px;${on ? 'font-weight:800;fill:var(--on)' : ''}">goto *</text>`;
      o += `<g class="lkb-h ${on ? 'on' : ''}"><rect x="${sx(i)}" y="${hy}" width="60" height="30" rx="7"/><text x="${cx}" y="${hy + 15}">${op}</text></g>`;
    });
    o += `<text class="lkb-m" x="20" y="${mode === 'sw' ? 316 : 330}">${mode === 'sw' ? 'Every handler jumps back to the same dispatch point. The CPU predicts that one jump for all opcodes.' : 'Each handler ends with its own jump to the next handler. Every jump site learns its own pattern.'}</text>`;
    return SVG(740, 340, o);
  }

  // ---------- 7. WebAssembly ----------
  const WASM = [0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, 0x03, 0x02, 0x01, 0x00, 0x07, 0x07, 0x01, 0x03, 0x61, 0x64, 0x64, 0x00, 0x00, 0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6a, 0x0b];
  const WSEG = [[0, 4, 'magic', 'The four bytes 00 61 73 6d are "\\0asm": the magic number that starts every WebAssembly binary.'], [4, 8, 'version', 'Version 1, as a 32-bit little-endian number.'], [8, 17, 'type section', 'Section id 1, 7 bytes of content: one function type. 0x60 = function, 2 parameters of type 0x7f (i32), 1 result of type 0x7f (i32).'], [17, 21, 'function section', 'Section id 3: one function, and it has type #0.'], [21, 30, 'export section', 'Section id 7: one export named "add" (3 bytes: 61 64 64 = a d d), kind 0 = function, function index 0.'], [30, 41, 'code section', 'Section id 10: one function body of 7 bytes: 0 local declarations, then 20 00 = local.get 0, 20 01 = local.get 1, 6a = i32.add, 0b = end.']];
  const WINS = [['local.get $a', 'push parameter a'], ['local.get $b', 'push parameter b'], ['i32.add', 'pop two i32, push their sum (wraps at 32 bits)']];
  let WI = null; const wasmAdd = (a, b) => { try { WI = WI || new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array(WASM))); return { ok: true, v: WI.exports.add(a, b) }; } catch (e) { return { ok: false, v: String(e.message) }; } };

  Course.register({
    id: 'bytecode',
    state: () => ({ expr: '(1 + 2) * 3', sel: -1, src2: 'let a = 2;\nlet b = 3;\nprint(a + b * 4);', vm: null, e3: '(a + b) * (c - d)', t3: 0, py: null, jv: null, pa: 3, pb: 5, jsel: null, hexSel: 0, dpm: null, dmode: 'sw', wk: 0, wa: 7, wb: 5, wsel: 2 }),
    steps: [
      // 1 ─────────────────
      {
        title: 'Why bytecode?', tag: 'Concept',
        body: `<p>A tree is great for understanding code but awkward to run: pointers everywhere, recursion, and no simple way to save it. <b>Bytecode</b> flattens the tree into a short list of simple instructions for an imaginary machine.</p><p>Type an expression. Each instruction is the <b>post-order</b> walk of the tree. Click a node or an instruction to link them.</p>`,
        note: ['Three wins', '<b>Portable</b>: the same bytes run on any machine that has the VM (Python caches them as <code>.pyc</code>, Java ships them as <code>.class</code>). <b>Compact</b>: a flat array, no pointers. <b>Fast to run</b>: one tight loop, no recursion. The instruction count is the same as the node count; the gain is in the shape, not in doing less work.'],
        scene(api) {
          const st = api.st;
          api.stage.innerHTML = `<div class="lkb-pg"><input class="lkb-in" id="lkb-x" spellcheck="false" placeholder="try: a * 2 + b * (3 - c)"><div class="lkb-two"><div class="lkb-col" style="flex:1.1;display:flex;align-items:center;justify-content:center" id="lkb-tr"></div><div class="lkb-col" id="lkb-co" style="flex:.9"></div></div></div>`;
          const q = s => api.stage.querySelector(s), inp = q('#lkb-x'); inp.value = st.expr;
          const draw = () => {
            let r; try { r = parse(st.expr, true); st.ins1 = emitExpr(r.ast); } catch (e) { q('#lkb-tr').innerHTML = `<div class="lkb-err">${e.kind}: ${esc(e.message)}</div>`; q('#lkb-co').innerHTML = ''; st.ins1 = null; api.refresh(); return; }
            const order = new Map(); st.ins1.forEach((x, i) => order.set(x.id, i + 1));
            q('#lkb-tr').innerHTML = treeSVG(r.ast, order, st.sel);
            q('#lkb-co').innerHTML = `<h5>bytecode · a flat array</h5>` + st.ins1.map((x, i) => `<div class="lkb-row ${x.id === st.sel ? 'sel' : ''}" data-id="i${x.id}"><i>${i + 1}</i><b>${esc(x.text.split(/\s+/)[0])}</b>${esc(x.text.split(/\s+/).slice(1).join(' '))}</div>`).join('') + `<h5 style="margin-top:10px">toy binary encoding</h5><div class="lkb-hex">${st.ins1.flatMap(x => x.bytes).map(b => `<span>${hx(b)}</span>`).join('')}</div>`;
            api.refresh();
          };
          inp.addEventListener('input', () => { st.expr = inp.value; st.sel = -1; draw(); });
          onId(api, id => { st.sel = +id.slice(1); draw(); });
          draw();
        },
        code: () => ({ title: 'emit: post-order walk', lines: [`${K('function')} emit(n) {`, `  ${K('if')} (n.t === ${S("'num'")}) ${K('return')} [${S("'PUSH'")}, n.v];`, `  ${K('if')} (n.t === ${S("'bin'")}) ${K('return')} [...emit(n.l), ...emit(n.r), OP[n.op]];`, '}', C('// children first, then the operator: that is'), C('// exactly the order a stack machine needs')] }),
        panel: st => { const I = st.ins1; return { title: 'Same expression, two forms', rows: I ? [{ k: 'Tree nodes', sub: 'heap objects', v: I.length, hl: true }, { k: 'Tree links', sub: 'pointers', v: I.length - 1 }, { k: 'Instructions', sub: 'flat array', v: I.length, hl: true }, { k: 'Encoded bytes', sub: 'toy format', v: I.reduce((a, x) => a + x.bytes.length, 0) }] : [{ k: 'Status', v: 'fix the expression' }], foot: 'The byte values are a toy encoding for this lesson, not any real VM\'s.' }; },
      },
      // 2 ─────────────────
      {
        title: 'A stack VM you can drive', tag: 'Play',
        body: `<p>Type a program. It compiles to <code>PUSH</code>, <code>LOAD</code>, <code>STORE</code>, <code>ADD</code>, <code>JZ</code>, <code>JUMP</code> and <code>CALL</code>. The VM keeps an <b>instruction pointer</b>, an <b>operand stack</b> and <b>locals</b>, and runs one instruction per step.</p><p>Every operator pops its inputs from the stack and pushes its result.</p>`,
        note: ['No stack machine magic', 'Functions get their own frame of locals and a return address, just like the call stack lesson. This VM has no closures; locals live in numbered slots, which is also how CPython and the JVM do it.'],
        scene(api) {
          const st = api.st; let timer = null;
          api.stage.innerHTML = `<div class="lkb-pg"><textarea id="lkb-s" rows="4" spellcheck="false"></textarea><div class="lkb-grid"><div class="lkb-col" id="lkb-l"></div><div class="lkb-col"><h5>operand stack</h5><div class="lkb-stk" id="lkb-st"></div></div><div class="lkb-col" id="lkb-r"></div></div></div>`;
          const q = s => api.stage.querySelector(s), ta = q('#lkb-s'); ta.value = st.src2;
          const build = () => { try { const P = compile(parse(st.src2).ast); st.vm = vm0(P); st.cerr = null; } catch (e) { if (e instanceof MiniErr) { st.vm = null; st.cerr = e; } else throw e; } };
          const draw = () => {
            const m = st.vm;
            if (!m) { q('#lkb-l').innerHTML = `<div class="lkb-err">${st.cerr.kind}: ${esc(st.cerr.message)}</div>`; q('#lkb-st').innerHTML = ''; q('#lkb-r').innerHTML = ''; api.refresh(); return; }
            const P = m.P, entries = new Map(Object.values(P.fns).map(f => [f.entry, f.n]));
            q('#lkb-l').innerHTML = `<h5>bytecode</h5>` + P.code.map((ins, i) => (entries.has(i) ? `<div class="lkb-row fn">${entries.get(i)}:</div>` : i === 0 ? `<div class="lkb-row fn">main:</div>` : '') + `<div class="lkb-row ${i === m.ip && !m.done ? 'on' : ''}" id="lkb-i${i}"><i>${i}</i><b>${esc(ins.op)}</b>${esc(insText(P, ins).replace(/^\S+\s*/, ''))}</div>`).join('');
            const on = q('#lkb-i' + m.ip); if (on) { const c = q('#lkb-l'); c.scrollTop = Math.max(0, on.offsetTop - c.clientHeight / 2); }
            q('#lkb-st').innerHTML = m.stack.slice(-12).map(v => `<div>${esc(String(v))}</div>`).join('') || '<span style="color:var(--ink3);font-size:12px">empty</span>';
            const F = m.frames[m.frames.length - 1];
            q('#lkb-r').innerHTML = `<h5>locals · ${esc(F.fn)}()</h5>` + (F.names.length ? F.names.map((n, i) => `<div class="lkb-kv ${m.last !== null && P.code[m.last] && P.code[m.last].op === 'STORE' && P.code[m.last].a === i ? 'hot' : ''}">${esc(n)} <span>slot ${i}</span><b>${F.vals[i] === undefined ? '?' : esc(String(F.vals[i]))}</b></div>`).join('') : '<span style="color:var(--ink3);font-size:12px">none</span>') + `<h5 style="margin-top:8px">call frames</h5><div class="lkb-kv">${m.frames.map(f => esc(f.fn)).join(' › ')}</div><h5 style="margin-top:8px">output</h5><div class="lkb-kv" style="color:var(--accent)">${esc(m.out.join(' ')) || '-'}</div>${m.err ? `<div class="lkb-err" style="margin-top:6px">${esc(m.err)}</div>` : ''}`;
            api.refresh();
          };
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Run'; };
          ta.addEventListener('input', () => { st.src2 = ta.value; stop(); build(); draw(); });
          const PRE = { e: 'let a = 2;\nlet b = 3;\nprint(a + b * 4);', l: 'let s = 0;\nlet i = 1;\nwhile (i < 4) {\n  s = s + i;\n  i = i + 1;\n}\nprint(s);', c: 'fn sq(n) { return n * n; }\nprint(sq(3) + 1);' };
          const o = api.overlay(`<button class="sbtn" data-p="e">expression</button><button class="sbtn" data-p="l">loop</button><button class="sbtn" data-p="c">function call</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="run">▶ Run</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { stop(); st.src2 = PRE[b.dataset.p]; ta.value = st.src2; build(); }
            else if (b.dataset.a === 'n') { stop(); if (st.vm) vmStep(st.vm); } else if (b.dataset.a === 'r') { stop(); build(); }
            else if (b.dataset.a === 'run') { if (timer) return stop(); if (st.vm && st.vm.done) build(); b.textContent = '⏸ Pause'; timer = setInterval(() => { if (st.vm) vmStep(st.vm); draw(); if (!st.vm || st.vm.done) stop(); }, 320); }
            draw(); });
          api.onLeave(stop); build(); draw();
        },
        code: st => { const m = st.vm, op = m && m.last !== null ? m.P.code[m.last].op : null; return { title: 'The VM loop (simplified)', lines: VMJS.map(esc), hl: op ? [VMHL[op]] : [] }; },
        panel: st => { const m = st.vm; if (!m) return null; const ins = m.last !== null ? m.P.code[m.last] : null; return { title: 'VM state', rows: [{ k: 'ip', sub: 'next instruction', v: m.ip, hl: true }, { k: 'Instructions run', v: m.steps }, { k: 'Stack depth', v: m.stack.length }, { k: 'Frames', v: m.frames.length }], foot: ins ? `<b>${esc(insText(m.P, ins).trim())}</b>: ${OPDESC[ins.op]}` : 'Press Step to run the first instruction.' }; },
      },
      // 3 ─────────────────
      {
        title: 'Stack machine or register machine?', tag: 'Concept',
        body: `<p>Two ways to design the VM. A <b>stack VM</b> keeps temporaries on an operand stack: simple to compile, compact, but many instructions. A <b>register VM</b> names the slots directly in each instruction: fewer, wider instructions.</p><p>Type an expression using <code>a b c d</code> (values 2, 3, 7, 4) and step both machines together.</p>`,
        note: ['Who uses which', 'Stack-based: CPython, the JVM, WebAssembly. Register-based: Lua 5 (32-bit instructions) and Android\'s Dalvik/ART (DEX bytecode). V8\'s Ignition interpreter is a register machine built around an accumulator. Register machines execute fewer instructions but each one is bigger.'],
        scene(api) {
          const st = api.st;
          api.stage.innerHTML = `<div class="lkb-pg"><input class="lkb-in" id="lkb-x" spellcheck="false"><div class="lkb-two"><div class="lkb-col" id="lkb-a"></div><div class="lkb-col" id="lkb-b"></div></div><div class="lkb-card" id="lkb-sum"></div></div>`;
          const q = s => api.stage.querySelector(s), inp = q('#lkb-x'); inp.value = st.e3;
          const draw = () => {
            let B; try { const r = parse(st.e3, true); B = compileBoth(r.ast); st.B3 = B; } catch (e) { if (e instanceof MiniErr) { q('#lkb-a').innerHTML = `<div class="lkb-err">${e.kind}: ${esc(e.message)}</div>`; q('#lkb-b').innerHTML = ''; q('#lkb-sum').innerHTML = ''; st.B3 = null; api.refresh(); return; } q('#lkb-a').innerHTML = `<div class="lkb-err">use only expressions with a, b, c, d</div>`; return; }
            const t = st.t3, S = runStack(B.stack, t), RR = runReg(B, t);
            const sk = Math.min(t, B.stack.length), rk = Math.min(t, B.reg.length);
            q('#lkb-a').innerHTML = `<h5>stack VM · ${B.stack.length} instructions</h5>` + B.stack.map((x, i) => `<div class="lkb-row ${i === sk - 1 ? 'on' : ''} ${i >= sk ? '' : ''}" style="${i >= sk ? 'opacity:.5' : ''}"><i>${i}</i><b>${esc(x.text.split(/\s+/)[0])}</b>${esc(x.text.split(/\s+/).slice(1).join(' '))}</div>`).join('') + `<h5 style="margin-top:8px">operand stack</h5><div class="lkb-hex">${S.map(v => `<span>${+v.toFixed(3)}</span>`).join('') || '<i style="font-size:12px;color:var(--ink3)">empty</i>'}</div>`;
            q('#lkb-b').innerHTML = `<h5>register VM · ${B.reg.length} instruction${B.reg.length === 1 ? '' : 's'}</h5>` + (B.reg.length ? B.reg.map((x, i) => `<div class="lkb-row ${i === rk - 1 ? 'on' : ''}" style="${i >= rk ? 'opacity:.5' : ''}"><i>${i}</i><b>${esc(B.rtext(x).split(/\s+/)[0])}</b>${esc(B.rtext(x).split(/\s+/).slice(1).join(' '))}</div>`).join('') : '<div class="lkb-row"><i></i>(no instruction: the value is already in a register or constant)</div>') + `<h5 style="margin-top:8px">registers</h5><div class="lkb-hex">${Array.from({ length: B.nregs }, (_, i) => `<span class="${i === RR.last ? 'sel' : ''}" title="r${i}">r${i}${B.names[i] ? '=' + B.names[i] : ''}: ${RR.R[i] === undefined ? '·' : +RR.R[i].toFixed(3)}</span>`).join('')}</div>`;
            const full = Math.max(B.stack.length, B.reg.length), res = runStack(B.stack, 999);
            q('#lkb-sum').innerHTML = `Stack VM: <b>${B.stack.length}</b> instructions · Register VM: <b>${B.reg.length}</b> instruction${B.reg.length === 1 ? '' : 's'} · both compute <b>${res.length ? +res[0].toFixed(3) : '?'}</b> (a=2 b=3 c=7 d=4). Time step: ${Math.min(t, full)} / ${full}`;
            api.refresh();
          };
          inp.addEventListener('input', () => { st.e3 = inp.value; st.t3 = 0; draw(); });
          const PRE = { 1: '(a + b) * (c - d)', 2: 'a * b + c * d', 3: 'a + b + c + d', 4: '(a + b) * (a - b)' };
          const o = api.overlay(Object.entries(PRE).map(([k, v]) => `<button class="sbtn" data-p="${k}">${v}</button>`).join('') + `<button class="sbtn pri" data-a="n">Step both ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { st.e3 = PRE[b.dataset.p]; inp.value = st.e3; st.t3 = 0; } else if (b.dataset.a === 'n') st.t3++; else st.t3 = 0;
            draw(); });
          draw();
        },
        code: st => { const B = st.B3; return { title: 'Same expression, two instruction sets', lines: [C('// stack VM'), ...(B ? B.stack.map(x => esc(x.text)) : []), '', C('// register VM (3-address)'), ...(B ? B.reg.map(x => esc(B.rtext(x))) : [])], hl: [] }; },
        panel: st => { const B = st.B3; return { title: 'Instruction counts', rows: B ? [{ k: 'Stack VM', sub: 'CPython, JVM, Wasm', v: B.stack.length + ' instr', hl: true }, { k: 'Register VM', sub: 'Lua 5, Dalvik/ART', v: B.reg.length + ' instr', hl: true }, { k: 'Saved', v: (B.stack.length - B.reg.length) + ' instr' }] : [{ k: 'Status', v: 'fix the expression' }], foot: 'Register instructions carry 2 to 3 operands each. Lua 5 packs one into 32 bits; JVM instructions are a byte plus operands.' }; },
      },
      // 4 ─────────────────
      {
        title: 'Real bytecode: python3 -m dis', tag: 'Play',
        body: `<p>This is the <b>real disassembly</b> CPython 3.12.8 prints for a small function. Click any instruction for what it does, or <b>Step</b> to run it with your own <code>a</code> and <code>b</code> and watch the stack.</p><p>Names change between Python versions; the structure does not.</p>`,
        note: ['Version note', 'Output from <code>python3 -m dis</code> on Python 3.12.8. Python 3.13 prints slightly different instructions. The two bytes after each BINARY_OP and COMPARE_OP are inline caches that 3.11+ uses to specialise hot instructions (PEP 659). Bytes shown on the right are the real <code>f.__code__.co_code</code>.'],
        scene(api) { player(api, 'py', PY); },
        code: st => ({ title: 'Python source', lines: PY.srcs.map(esc), hl: st.py && st.py.sel !== null ? [PY.rows[st.py.sel].src - 1] : [] }),
        panel: st => plPanel(st.py, PY, st.jsel),
      },
      // 5 ─────────────────
      {
        title: 'The JVM and the class file', tag: 'Play',
        body: `<p>The JVM is also a stack machine, but with <b>typed</b> instructions (<code>iadd</code> adds ints, <code>dadd</code> doubles) and a verifier that checks the types before running. Same function, compiled by <code>javac</code>, shown by <code>javap -c</code>.</p><p>Step it. Then click the bytes of the real <b>.class</b> file.</p>`,
        note: ['Real output', 'Disassembly and bytes come from compiling this exact method with javac 26 and running <code>javap -c -v</code>: <code>stack=2, locals=3</code> are recorded in the class file so the VM knows the frame size up front. The same function in the Python step used one generic BINARY_OP; here the types are baked into the opcode.'],
        scene(api) { player(api, 'jv', JV); },
        code: st => ({ title: 'Java source', lines: JV.srcs.map(esc), hl: st.jv && st.jv.sel !== null ? [JV.rows[st.jv.sel].src - 1] : [] }),
        panel: st => plPanel(st.jv, JV, st.jsel),
      },
      // 6 ─────────────────
      {
        title: 'The dispatch loop', tag: 'Deep dive',
        body: `<p>Every bytecode interpreter is one loop: <b>fetch</b> an opcode, <b>dispatch</b> to its handler, repeat. In C it is a <code>switch</code> inside <code>for (;;)</code>. This VM runs a loop that sums 0..4.</p><p>The costly part is the <b>indirect jump</b>. A <b>computed goto</b> copies the dispatch into the end of every handler so the CPU can predict each one separately.</p>`,
        note: ['Real run', 'Both C versions below were compiled with gcc 16 and printed <code>10</code> after <code>76</code> dispatches, exactly what this page counts. Computed goto (<code>&amp;&amp;label</code>) is a GCC/Clang extension. CPython\'s interpreter loop uses it when the compiler supports it; the benefit is smaller on modern CPUs with better indirect-branch predictors.'],
        scene(api) {
          const st = api.st; let timer = null; if (!st.dpm) st.dpm = dp0();
          const draw = () => { api.svg(dispSVG(st.dpm, st.dmode)); api.refresh(); };
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Run'; };
          const o = api.overlay(`<button class="sbtn ${st.dmode === 'sw' ? 'pri' : ''}" data-m="sw">switch</button><button class="sbtn ${st.dmode === 'go' ? 'pri' : ''}" data-m="go">computed goto</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="run">▶ Run</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { st.dmode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'n') { stop(); dpStep(st.dpm); } else if (b.dataset.a === 'r') { stop(); st.dpm = dp0(); }
            else if (b.dataset.a === 'run') { if (timer) return stop(); if (st.dpm.done) st.dpm = dp0(); b.textContent = '⏸ Pause'; timer = setInterval(() => { dpStep(st.dpm); draw(); if (st.dpm.done) stop(); }, 150); }
            draw(); });
          api.onLeave(stop); draw();
        },
        code: st => ({ title: st.dmode === 'sw' ? 'switch dispatch (C, real)' : 'computed goto (GNU C, real)', lines: (st.dmode === 'sw' ? CSW : CGO).map(esc), hl: st.dpm && st.dpm.last ? [CHL[st.dmode][st.dpm.last]] : [] }),
        panel: st => { const m = st.dpm; return { title: 'Machine', rows: [{ k: 'Dispatches', v: m.n, hl: true }, { k: 'ip', v: m.ip }, { k: 'Stack', v: '[' + m.stack.join(', ') + ']' }, { k: 'vars s, i', v: m.vars.join(', ') }, { k: 'Output', v: m.out.join(' ') || '-', hl: m.done }], foot: m.done ? 'Halted: the real C program also printed 10 after 76 dispatches.' : '' }; },
      },
      // 7 ─────────────────
      {
        title: 'WebAssembly: a portable stack machine', tag: 'Deep dive',
        body: `<p><b>WebAssembly</b> is a bytecode designed to run safely in browsers at near-native speed. It is a <b>stack machine</b> with typed instructions and structured control flow (<code>block</code>, <code>loop</code>, <code>br_if</code>; no arbitrary goto). It is validated before it runs.</p><p>These 41 bytes are a real module. The page runs them with the browser's own engine.</p>`,
        note: ['Real module', 'The bytes are a complete wasm binary for <code>(func $add (param i32 i32) (result i32) local.get 0 local.get 1 i32.add)</code>, run through <code>WebAssembly.Module</code> in your browser. <code>i32.add</code> wraps at 32 bits, so INT_MAX + 1 gives -2147483648, same as Java.'],
        scene(api) {
          const st = api.st;
          api.stage.innerHTML = `<div class="lkb-pg"><div class="lkb-card"><b>binary, 41 bytes</b> · click a byte</div><div class="lkb-hex" id="lkw-h"></div><div class="lkb-card" id="lkw-d"></div><div class="lkb-two" style="flex:0 0 auto"><div class="lkb-col"><h5>operand stack</h5><div class="lkb-hex" id="lkw-s"></div></div><div class="lkb-col" id="lkw-r"></div></div></div>`;
          const q = s => api.stage.querySelector(s);
          const draw = () => {
            q('#lkw-h').innerHTML = WASM.map((b, i) => { const s = WSEG.findIndex(g => i >= g[0] && i < g[1]); return `<span class="lkb-s${s} ${s === st.wsel ? 'sel' : ''}" data-id="w${s}">${hx(b)}</span>`; }).join('');
            const g = WSEG[st.wsel]; q('#lkw-d').innerHTML = `<b>${g[2]}</b> · bytes ${g[0]}–${g[1] - 1}: ${g[3]}`;
            const a = st.wa, b = st.wb, stk = [a, b].slice(0, Math.min(2, st.wk)); if (st.wk >= 3) { stk.length = 0; stk.push((a + b) | 0); }
            q('#lkw-s').innerHTML = stk.map(v => `<span>${v}</span>`).join('') || '<i style="font-size:12px;color:var(--ink3)">empty</i>';
            const r = wasmAdd(a, b); q('#lkw-r').innerHTML = `<h5>real call: instance.exports.add(${a}, ${b})</h5><div class="lkb-kv" style="font-size:16px;color:${r.ok ? 'var(--accent)' : 'var(--bad)'}">${r.ok ? r.v : esc(r.v)}</div>`;
            api.refresh();
          };
          onId(api, id => { st.wsel = +id.slice(1); draw(); });
          const o = api.overlay(`<span class="slider">a <input type="range" min="0" max="20" value="${Math.min(st.wa, 20)}" data-x="a"><b>${st.wa}</b></span><span class="slider">b <input type="range" min="0" max="20" value="${Math.min(st.wb, 20)}" data-x="b"><b>${st.wb}</b></span><button class="sbtn" data-a="max">INT_MAX + 1</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('input', e => { const x = e.target.dataset.x; if (!x) return; st['w' + x] = +e.target.value; e.target.nextElementSibling.textContent = st['w' + x]; draw(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'max') { st.wa = 2147483647; st.wb = 1; const s = o.querySelectorAll('.slider'); s[0].querySelector('b').textContent = st.wa; s[1].querySelector('b').textContent = st.wb; }
            else if (b.dataset.a === 'n') st.wk = Math.min(3, st.wk + 1); else st.wk = 0;
            draw(); });
          draw();
        },
        code: st => ({ title: 'text format (.wat) of those bytes', lines: ['(module', '  (func $add (param $a i32) (param $b i32) (result i32)', '    local.get $a', '    local.get $b', '    i32.add)', '  (export "add" (func $add)))'], hl: st.wk > 0 ? [[0, 2, 3, 4][st.wk]] : [] }),
        panel: st => ({ title: 'Execution', rows: [{ k: 'Step', v: st.wk + ' / 3' }, { k: 'Instruction', v: st.wk > 0 ? WINS[st.wk - 1][0] : '-', hl: st.wk > 0 }, { k: 'add(a, b)', v: String(wasmAdd(st.wa, st.wb).v), hl: true }], foot: st.wk > 0 ? WINS[st.wk - 1][1] : 'Press Step to run it by hand.' }),
      },
      // 8 ─────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Bytecode flattens the tree for a tight dispatch loop; stack VMs are compact, register VMs need fewer instructions; and CPython, the JVM and WebAssembly are all stack machines. Optional quiz:</p>`,
        quiz: [
          { q: 'Which of these runs register-based bytecode?', o: ['CPython', 'The JVM', 'Lua 5', 'WebAssembly'], a: 2, why: 'CPython, the JVM and WebAssembly are stack machines. Lua 5 (and Android\'s Dalvik/ART) use register VMs.' },
          { q: 'For (a + b) * (c - d), a register VM needs about ... instructions where a stack VM needs 7?', o: ['3', '7', '10', '1'], a: 0, why: 'ADD, SUB and MUL with named operands: three instructions, against four loads plus three operators on a stack machine.' },
          { q: 'What does a computed goto change in a bytecode interpreter?', o: ['The bytecode format', 'The dispatch jump is repeated at the end of every handler', 'It removes the operand stack', 'It makes the code portable'], a: 1, why: 'Replicating the indirect jump gives each handler its own jump for the CPU to predict, instead of one shared switch jump.' },
        ],
        scene(api) { api.svg(dispSVG({ ...dp0(), last: 'ADD', ip: 10 }, 'sw')); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Bytecode', sub: 'flat instructions', v: 'portable' }, { k: 'Stack VM', sub: 'push / pop', v: 'compact' }, { k: 'Register VM', sub: 'named slots', v: 'fewer instr' }, { k: 'Dispatch loop', sub: 'switch / goto', v: 'the hot path' }, { k: 'WebAssembly', sub: 'typed stack machine', v: 'safe + fast' }] }),
      },
    ],
  });

  // ---------- shared disassembly player UI ----------
  function plPanel(s, P, sel) {
    if (!s) return null; const r = P.rows[sel !== null && sel !== undefined ? sel : (s.sel !== null ? s.sel : 0)];
    return { title: s.ret !== undefined ? 'f(' + s.a + ', ' + s.b + ') returned ' + s.ret : 'f(' + s.a + ', ' + s.b + ')', rows: [{ k: 'Instructions run', v: s.steps }, { k: 'Stack depth', v: s.stack.length, hl: true }, { k: 'Locals', v: plLoc(s).join('  ') }, { k: 'Selected', v: r.op + (r.arg ? ' ' + r.arg : '') }], foot: r.exp };
  }
  function player(api, key, P) {
    const st = api.st; st.jsel = null; if (!st[key]) st[key] = plFresh(P, st.pa, st.pb);
    const isJv = key === 'jv';
    api.stage.innerHTML = `<div class="lkb-pg"><div class="lkb-grid" style="grid-template-columns:1.2fr 110px 1fr"><div class="lkb-col" id="lkp-l"></div><div class="lkb-col"><h5>operand stack</h5><div class="lkb-stk" id="lkp-s"></div></div><div class="lkb-col" id="lkp-r"></div></div></div>`;
    const q = s => api.stage.querySelector(s);
    const draw = () => {
      const s = st[key];
      q('#lkp-l').innerHTML = `<h5>${P.title}</h5>` + P.rows.map((r, i) => `<div class="lkb-row ${i === s.pc ? 'on' : ''} ${i === st.jsel ? 'sel' : ''}" data-id="r${i}"><i>${r.off}</i><b style="width:${isJv ? 70 : 128}px">${r.op}</b>${esc(r.arg)}</div>`).join('');
      q('#lkp-s').innerHTML = s.stack.map(v => `<div>${typeof v === 'boolean' ? (v ? 'True' : 'False') : esc(String(v))}</div>`).join('') || '<span style="color:var(--ink3);font-size:12px">empty</span>';
      let right = `<h5>locals</h5>` + ['a', 'b', 'c'].map((n, i) => `<div class="lkb-kv ${s.sel !== null && /STORE|istore/i.test(P.rows[s.sel].op) && n === 'c' ? 'hot' : ''}">${n} <span>slot ${i}</span><b>${s.loc[n] === undefined ? '?' : esc(String(s.loc[n]))}</b></div>`).join('');
      if (s.ret !== undefined) right += `<div class="lkb-kv hot" style="margin-top:6px">returned <b>${esc(String(s.ret))}</b></div>`;
      if (isJv) right += `<h5 style="margin-top:8px">class file · click bytes</h5><div class="lkb-hex">${CLASSHEX.map((g, gi) => g.slice(0, g.length - 2).map(b => `<span class="lkb-s${gi} ${gi === st.hexSel ? 'sel' : ''}" data-id="h${gi}">${hx(b)}</span>`).join('')).join('')}</div><div style="font-size:12px;margin-top:4px"><b>${CLASSHEX[st.hexSel][CLASSHEX[st.hexSel].length - 2]}</b>: ${CLASSHEX[st.hexSel][CLASSHEX[st.hexSel].length - 1]}</div><h5 style="margin-top:8px">code bytes of f</h5><div class="lkb-hex">${CODEHEX.map(b => `<span>${hx(b)}</span>`).join('')}</div>`;
      else right += `<h5 style="margin-top:8px">co_code bytes</h5><div class="lkb-hex">${'97007c0064017a0500007c017a0000007d027c0264026b44000072027c0253007903'.match(/../g).map((b, i) => `<span class="${i % 2 ? '' : ''}">${b}</span>`).join('')}</div><div style="font-size:11.5px;color:var(--ink2);margin-top:3px">17 pairs of (opcode, argument) bytes = 34 bytes</div>`;
      q('#lkp-r').innerHTML = right; api.refresh();
    };
    onId(api, id => { if (id[0] === 'r') st.jsel = +id.slice(1); else if (id[0] === 'h') st.hexSel = +id.slice(1); draw(); });
    const o = api.overlay(`<span class="slider">a <input type="range" min="0" max="12" value="${st.pa}" data-x="a"><b>${st.pa}</b></span><span class="slider">b <input type="range" min="0" max="12" value="${st.pb}" data-x="b"><b>${st.pb}</b></span><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
    const reset = () => { st[key] = plFresh(P, st.pa, st.pb); st.jsel = null; };
    o.addEventListener('input', e => { const x = e.target.dataset.x; if (!x) return; st['p' + x] = +e.target.value; e.target.nextElementSibling.textContent = st['p' + x]; reset(); draw(); });
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'n') { plStep(P, st[key]); st.jsel = null; } else reset(); draw(); });
    draw();
  }
})();
