// Lesson · Interpreters: Walking the Tree
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .lki-pg{width:min(97%,900px);height:100%;display:flex;flex-direction:column;gap:8px;padding:8px 4px 68px;margin:auto}
    .lki-pg textarea{font:600 14px/1.5 var(--mono);background:var(--code-bg);color:var(--code-ink);border:2px solid var(--line);border-radius:11px;padding:8px 12px;resize:none;outline:none;flex:0 0 auto}
    .lki-pg textarea:focus,.lki-in:focus{border-color:var(--accent)}
    .lki-box{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden} .lki-box svg{width:100%;height:100%}
    .lki-err{border:1.5px solid var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--panel));color:var(--ink);border-radius:10px;padding:10px 14px;font:700 13px var(--mono)}
    .lki-toks{display:flex;flex-wrap:wrap;gap:4px} .lki-toks span{font:700 13px var(--mono);background:var(--panel);border:1.5px solid var(--line);border-radius:7px;padding:2px 8px}
    .lki-toks span.n{border-color:var(--accent)} .lki-toks span.o{border-color:var(--on)} .lki-toks span.i{border-color:#9b6ad6}
    .lki-lbl{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:var(--ink2);margin:2px 0}
    .lki-two{display:flex;gap:10px} .lki-two>div{flex:1;border:1.5px solid var(--line);background:var(--panel);border-radius:11px;padding:8px 12px;font:700 13px/1.55 var(--mono)}
    .lki-two>div.sel{border-color:var(--accent);background:var(--accent-soft)}
    .lki-in{font:700 16px var(--mono);border:2px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:9px 14px;outline:none;width:100%}
    .lki-log{flex:1;min-height:0;overflow:auto;background:#0f1013;color:#e6e3da;border-radius:12px;padding:12px 14px;font:600 14px/1.6 var(--mono)}
    .lki-log .p{color:#7fd6c8} .lki-log .r{color:#f4c46a} .lki-log .e{color:#ff8b85} .lki-log .o{color:#9be3a9}
    .lki-chips{display:flex;flex-wrap:wrap;gap:6px} .lki-chips button{font:700 12.5px var(--mono);border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:4px 10px;cursor:pointer;color:var(--ink)} .lki-chips button:hover{border-color:var(--accent)}
    .lki-bar{display:flex;align-items:center;gap:10px;margin:3px 0} .lki-bar b{flex:0 0 150px;font-size:13px} .lki-bar div{height:24px;border-radius:6px;background:var(--accent);min-width:3px;transition:width .4s} .lki-bar span{font:700 12.5px var(--mono);white-space:nowrap}
    .lki-card{border:1.5px solid var(--line);background:var(--panel);border-radius:12px;padding:10px 14px}
    .lki-card h5{margin:0 0 3px;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)} .lki-card p{margin:0;font-size:13.5px}
    svg .lki-n rect{fill:var(--panel);stroke:var(--ink3);stroke-width:1.6} svg .lki-n text{fill:var(--ink);font:700 12px var(--mono);text-anchor:middle;dominant-baseline:central}
    svg .lki-n.act rect{fill:var(--on);stroke:var(--on);stroke-width:2.5} svg .lki-n.act text{fill:#2a1d00} svg .lki-n.done rect{fill:var(--accent-soft);stroke:var(--accent)}
    svg .lki-e{stroke:var(--ink3);stroke-width:1.5;fill:none} svg .lki-v{fill:var(--accent);font:800 12px var(--mono)}
    svg .lki-env rect{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .lki-env.cur rect{stroke:var(--on);stroke-width:3.4} svg .lki-env.found rect{fill:var(--accent-soft);stroke:var(--accent);stroke-width:3}
    svg .lki-t{fill:var(--ink);font:700 12.5px var(--mono)} svg .lki-s{fill:var(--ink2);font:700 11px var(--sans);letter-spacing:.1em;text-transform:uppercase} svg .lki-m{fill:var(--ink2);font:600 12px var(--sans)}
    svg .lki-big{fill:var(--ink);font:800 15px var(--mono)} svg .lki-arr{fill:none;stroke:var(--accent);stroke-width:2.4}
    svg .lki-pill rect{fill:var(--panel2);stroke:var(--ink3);stroke-width:1.5} svg .lki-pill.top rect{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5}
    svg .lki-tl{cursor:pointer} svg .lki-tl circle{fill:var(--panel);stroke:var(--ink);stroke-width:2.4} svg .lki-tl.sel circle{fill:var(--on);stroke:var(--on)} svg .lki-tl:hover circle{stroke:var(--accent)}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs><marker id="lkiA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker></defs>${s}</svg>`;
  const fmtN = n => n.toLocaleString('en-US');

  // =====================================================================
  // Mini language: lexer, parser, two evaluators (a traced one and a fast one)
  // =====================================================================
  class MiniErr extends Error { constructor(kind, msg) { super(msg); this.kind = kind; } }
  class Ret { constructor(v) { this.v = v; } }
  class Env {
    static n = 0;
    constructor(parent, label) { this.parent = parent; this.label = label; this.vars = Object.create(null); this.id = ++Env.n; }
    find(name) { for (let e = this; e; e = e.parent) if (name in e.vars) return e; return null; }
  }
  const KW = new Set(['let', 'fn', 'if', 'else', 'while', 'return', 'true', 'false']);
  function lex(src) {
    const t = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (/[0-9]/.test(c)) { let j = i; while (/[0-9]/.test(src[j] || '')) j++; if (src[j] === '.' && /[0-9]/.test(src[j + 1] || '')) { j++; while (/[0-9]/.test(src[j] || '')) j++; } t.push({ k: 'num', v: src.slice(i, j), pos: i }); i = j; continue; }
      if (/[A-Za-z_]/.test(c)) { let j = i; while (/\w/.test(src[j] || '')) j++; const w = src.slice(i, j); t.push({ k: KW.has(w) ? 'kw' : 'id', v: w, pos: i }); i = j; continue; }
      const two = src.substr(i, 2);
      if (['<=', '>=', '==', '!='].includes(two)) { t.push({ k: 'op', v: two, pos: i }); i += 2; continue; }
      if ('+-*/%<>=(){},;'.includes(c)) { t.push({ k: 'op', v: c, pos: i }); i++; continue; }
      throw new MiniErr('SyntaxError', `unexpected character '${c}'`);
    }
    t.push({ k: 'eof', v: 'end of input', pos: src.length });
    return t;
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
  const kids = n => ({ prog: () => n.body, block: () => n.body, let: () => [n.e], set: () => [n.e], if: () => [n.c, n.a, ...(n.b ? [n.b] : [])], while: () => [n.c, n.b], fn: () => [n.b], ret: () => [n.e], bin: () => [n.l, n.r], neg: () => [n.e], call: () => [n.f, ...n.args] }[n.t] || (() => []))();
  const label = n => ({ num: () => String(n.v), bool: () => String(n.v), var: () => n.n, bin: () => n.op, neg: () => '-', call: () => 'call', let: () => 'let ' + n.n, set: () => n.n + ' =', if: () => 'if', while: () => 'while', fn: () => 'fn ' + n.n + '(' + n.ps.join(',') + ')', ret: () => 'return', block: () => '{ }', prog: () => 'program' }[n.t])();
  const fmt = v => v === undefined ? 'none' : typeof v === 'boolean' ? String(v) : typeof v === 'number' ? String(+v.toFixed(10)) : v && v.fn ? `<fn ${v.n}>` : v && v.builtin ? '<builtin print>' : String(v);
  const arith = (op, a, b) => {
    if (typeof a !== 'number' || typeof b !== 'number') throw new MiniErr('TypeError', `cannot use '${op}' on ${fmt(a)} and ${fmt(b)}`);
    switch (op) { case '+': return a + b; case '-': return a - b; case '*': return a * b;
      case '/': if (b === 0) throw new MiniErr('ZeroDivisionError', 'division by zero'); return a / b;
      case '%': if (b === 0) throw new MiniErr('ZeroDivisionError', 'modulo by zero'); return a % b;
      case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; case '==': return a === b; case '!=': return a !== b; }
  };
  const globalEnv = () => { const g = new Env(null, 'global'); g.vars.print = { builtin: true }; return g; };
  const snap = env => { const o = []; for (let e = env; e; e = e.parent) o.push({ id: e.id, label: e.label, vars: Object.entries(e.vars).filter(([, v]) => !(v && v.builtin)).map(([k, v]) => [k, fmt(v)]) }); return o; };

  // traced evaluator: a generator yielding one event per node entered / left
  function* ev(n, env, C) {
    if (++C.count > 900) throw new MiniErr('LimitError', 'this program takes too many steps to trace here');
    const E = (p, v, x) => ({ id: n.id, t: n.t, lab: label(n), p, v, chain: snap(env), stack: C.calls.slice(), outN: C.out.length, ...x });
    yield E('in');
    let v, found = null, r;
    switch (n.t) {
      case 'num': case 'bool': v = n.v; break;
      case 'var': { const e = env.find(n.n); if (!e) throw new MiniErr('NameError', `name '${n.n}' is not defined`); found = e.id; v = e.vars[n.n]; break; }
      case 'neg': { const a = yield* ev(n.e, env, C); v = arith('-', 0, a); break; }
      case 'bin': { const a = yield* ev(n.l, env, C), b = yield* ev(n.r, env, C); v = arith(n.op, a, b); break; }
      case 'let': v = yield* ev(n.e, env, C); env.vars[n.n] = v; v = undefined; break;
      case 'set': { const x = yield* ev(n.e, env, C), e = env.find(n.n); if (!e) throw new MiniErr('NameError', `name '${n.n}' is not defined`); e.vars[n.n] = x; break; }
      case 'fn': env.vars[n.n] = { fn: true, n: n.n, ps: n.ps, b: n.b, env }; break;
      case 'ret': v = new Ret(yield* ev(n.e, env, C)); break;
      case 'if': { const c = yield* ev(n.c, env, C); r = c ? yield* ev(n.a, env, C) : n.b ? yield* ev(n.b, env, C) : undefined; v = r; break; }
      case 'while': { let g = 0; while (true) { const c = yield* ev(n.c, env, C); if (!c) break; if (++g > 100) throw new MiniErr('LimitError', 'loop too long to trace here'); r = yield* ev(n.b, env, C); if (r instanceof Ret) { v = r; break; } } break; }
      case 'block': case 'prog': for (const s of n.body) { r = yield* ev(s, env, C); if (r instanceof Ret) { v = r; break; } } break;
      case 'call': {
        const f = yield* ev(n.f, env, C), args = []; for (const a of n.args) args.push(yield* ev(a, env, C));
        if (f && f.builtin) { C.out.push(args.map(fmt).join(' ')); }
        else if (f && f.fn) {
          if (args.length !== f.ps.length) throw new MiniErr('TypeError', `${f.n}() takes ${f.ps.length} argument(s), got ${args.length}`);
          const ne = new Env(f.env, f.n + '(' + f.ps.map((q, i) => q + '=' + fmt(args[i])).join(', ') + ')'); f.ps.forEach((q, i) => ne.vars[q] = args[i]);
          C.calls.push(ne.label); C.count++; const sv = n; yield { id: n.id, t: 'call', lab: 'call', p: 'enter', chain: snap(ne), stack: C.calls.slice(), outN: C.out.length, newEnv: ne.id };
          r = yield* ev(f.b, ne, C); C.calls.pop(); v = r instanceof Ret ? r.v : undefined;
        } else throw new MiniErr('TypeError', `${fmt(f)} is not callable`);
        break; }
    }
    yield E('out', v instanceof Ret ? v.v : v, { found });
    return v;
  }
  function buildTrace(src, exprOnly) {
    let P; try { P = parse(src, exprOnly); } catch (e) { if (e instanceof MiniErr) return { err: e, ev: [], toks: [] }; throw e; }
    const C = { calls: ['main'], out: [], count: 0 }, env = globalEnv(), events = []; let err = null;
    try { const g = ev(P.ast, env, C); for (let r = g.next(); !r.done; r = g.next()) events.push(r.value); } catch (e) { if (e instanceof MiniErr) err = e; else throw e; }
    return { ast: P.ast, toks: P.toks, ev: events, out: C.out, err, final: snap(env) };
  }
  // fast evaluators for the benchmark and the REPL
  let VIS = 0, SW = 0;
  function walk(n, env) {
    VIS++;
    switch (n.t) {
      case 'num': case 'bool': return n.v;
      case 'var': { const e = env.find(n.n); if (!e) throw new MiniErr('NameError', `name '${n.n}' is not defined`); return e.vars[n.n]; }
      case 'neg': return arith('-', 0, walk(n.e, env));
      case 'bin': { SW++; const a = walk(n.l, env), b = walk(n.r, env); return arith(n.op, a, b); }
      case 'let': env.vars[n.n] = walk(n.e, env); return undefined;
      case 'set': { const x = walk(n.e, env), e = env.find(n.n); if (!e) throw new MiniErr('NameError', `name '${n.n}' is not defined`); e.vars[n.n] = x; return undefined; }
      case 'fn': env.vars[n.n] = { fn: true, n: n.n, ps: n.ps, b: n.b, env }; return undefined;
      case 'ret': return new Ret(walk(n.e, env));
      case 'if': { const c = walk(n.c, env); return c ? walk(n.a, env) : n.b ? walk(n.b, env) : undefined; }
      case 'while': { while (walk(n.c, env)) { const r = walk(n.b, env); if (r instanceof Ret) return r; } return undefined; }
      case 'block': case 'prog': { let last; for (let i = 0; i < n.body.length; i++) { last = walk(n.body[i], env); if (last instanceof Ret) return last; } return last; }
      case 'call': {
        const f = walk(n.f, env), args = n.args.map(a => walk(a, env));
        if (f && f.builtin) { walk.out && walk.out.push(args.map(fmt).join(' ')); return undefined; }
        if (!(f && f.fn)) throw new MiniErr('TypeError', `${fmt(f)} is not callable`);
        if (args.length !== f.ps.length) throw new MiniErr('TypeError', `${f.n}() takes ${f.ps.length} argument(s), got ${args.length}`);
        const ne = new Env(f.env, f.n); f.ps.forEach((q, i) => ne.vars[q] = args[i]);
        const r = walk(f.b, ne); return r instanceof Ret ? r.v : undefined; }
    }
  }
  // closure compilation: decide everything about a node once, return a function that only does the work
  function comp(n) {
    switch (n.t) {
      case 'num': case 'bool': { const v = n.v; return () => { VIS++; return v; }; }
      case 'var': { const name = n.n; return env => { VIS++; for (let e = env; e; e = e.parent) if (name in e.vars) return e.vars[name]; throw new MiniErr('NameError', `name '${name}' is not defined`); }; }
      case 'bin': { const l = comp(n.l), r = comp(n.r);
        switch (n.op) {   // this switch runs once, at compile time
          case '+': return env => { VIS++; return l(env) + r(env); }; case '-': return env => { VIS++; return l(env) - r(env); };
          case '*': return env => { VIS++; return l(env) * r(env); }; case '<': return env => { VIS++; return l(env) < r(env); };
          default: { const op = n.op; return env => { VIS++; return arith(op, l(env), r(env)); }; } } }
      case 'let': { const e = comp(n.e), name = n.n; return env => { VIS++; env.vars[name] = e(env); }; }
      case 'set': { const e = comp(n.e), name = n.n; return env => { VIS++; const x = e(env); for (let q = env; q; q = q.parent) if (name in q.vars) { q.vars[name] = x; return; } throw new MiniErr('NameError', `name '${name}' is not defined`); }; }
      case 'while': { const c = comp(n.c), b = comp(n.b); return env => { VIS++; while (c(env)) b(env); }; }
      case 'block': case 'prog': { const fs = n.body.map(comp), L = fs.length; return env => { VIS++; let last; for (let i = 0; i < L; i++) last = fs[i](env); return last; }; }
      default: return env => walk(n, env);
    }
  }
  const benchSrc = n => `let i = 0;\nlet s = 0;\nwhile (i < ${n}) {\n  s = s + i * 2;\n  i = i + 1;\n}\ns;`;
  function bench(n) {
    const P = parse(benchSrc(n)).ast, out = {};
    const time = f => { const t0 = performance.now(); const r = f(); return [performance.now() - t0, r]; };
    VIS = 0; SW = 0; const g1 = globalEnv(); const [t1, r1] = time(() => walk(P, g1)); out.walk = { ms: t1, r: r1, vis: VIS, sw: SW };
    const code = comp(P); VIS = 0; const g2 = globalEnv(); const [t2, r2] = time(() => code(g2)); out.clo = { ms: t2, r: r2, vis: VIS, sw: 0 };
    const nat = new Function(`let i=0,s=0; while(i<${n}){s=s+i*2;i=i+1;} return s;`); const [t3, r3] = time(nat); out.nat = { ms: t3, r: r3 };
    return out;
  }

  // ---------- tree drawing ----------
  function layout(ast) {
    let cur = 10, maxD = 0; const pos = new Map();
    const place = (n, d) => { maxD = Math.max(maxD, d); const ks = kids(n), w = Math.max(38, label(n).length * 8 + 16);
      if (!ks.length) { pos.set(n.id, { n, cx: cur + w / 2, d, w }); cur += w + 12; return; }
      ks.forEach(k => place(k, d + 1)); const a = pos.get(ks[0].id), b = pos.get(ks[ks.length - 1].id); pos.set(n.id, { n, cx: (a.cx + b.cx) / 2, d, w }); cur = Math.max(cur, (a.cx + b.cx) / 2 + w / 2 + 12); };
    place(ast, 0); return { pos, W: cur + 10, H: (maxD + 1) * 56 + 24 };
  }
  function treeSVG(ast, hi, vals, seen) {
    const L = layout(ast); let e = '', nd = '';
    L.pos.forEach(p => { kids(p.n).forEach(k => { const q = L.pos.get(k.id); e += `<path class="lki-e" d="M${p.cx} ${p.d * 56 + 38} L${q.cx} ${q.d * 56 + 12 + 6}"/>`; }); });
    L.pos.forEach(p => { const y = p.d * 56 + 12, cls = hi === p.n.id ? 'act' : seen && seen.has(p.n.id) ? 'done' : '';
      nd += `<g class="lki-n ${cls}"><rect x="${p.cx - p.w / 2}" y="${y}" width="${p.w}" height="26" rx="7"/><text x="${p.cx}" y="${y + 13}">${esc(label(p.n))}</text></g>`;
      if (vals && vals.has(p.n.id) && p.n.t !== 'fn' && !vals.get(p.n.id).startsWith('<')) nd += `<text class="lki-v" x="${p.cx + p.w / 2 + 3}" y="${y + 36}" style="font-size:11px">${esc(vals.get(p.n.id))}</text>`; });
    return `<svg class="scene" viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="xMidYMid meet" style="max-height:100%">${e}${nd}</svg>`;
  }
  const NODECODE = ['function evaluate(node, env) {', '  const ev = n => evaluate(n, env);', '  switch (node.t) {', "    case 'num':    return node.v;", "    case 'var':    return env.lookup(node.n);", "    case 'bin':    return apply(node.op, ev(node.l), ev(node.r));", "    case 'let':    return env.define(node.n, ev(node.e));", "    case 'if':     return ev(node.c) ? run(node.a, env) : run(node.b, env);", "    case 'while':  while (ev(node.c)) run(node.b, env);", "    case 'call':   return invoke(ev(node.f), node.args.map(ev));", "    case 'return': return new Return(ev(node.e));", '  }', '}'];
  const NHL = { num: 3, bool: 3, var: 4, bin: 5, neg: 5, let: 6, set: 6, fn: 6, if: 7, while: 8, call: 9, ret: 10, block: 2, prog: 2 };
  const fmtEv = e => !e ? 'press Step to enter the first node' : e.p === 'in' ? `enter  ${e.lab}` : e.p === 'enter' ? `a call creates a new environment` : `leave  ${e.lab}  ⇒  ${fmt(e.v)}`;
  const emit = (n, o = []) => { if (n.t === 'num') o.push('PUSH ' + n.v); else if (n.t === 'neg') { emit(n.e, o); o.push('NEG'); } else if (n.t === 'bin') { emit(n.l, o); emit(n.r, o); o.push({ '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', '%': 'MOD', '<': 'LT', '>': 'GT', '<=': 'LE', '>=': 'GE', '==': 'EQ', '!=': 'NE' }[n.op]); } else if (n.t === 'bool') o.push('PUSH ' + n.v); else o.push('LOAD ' + n.n); return o; };

  // trace state helpers shared by steps 2 and 3
  function replay(T, k, filter) {
    const evs = filter ? T.ev.filter(filter) : T.ev, vals = new Map(), seen = new Set(); let cur = null;
    for (let i = 0; i < Math.min(k, evs.length); i++) { const e = evs[i]; cur = e; if (e.p === 'out') { seen.add(e.id); vals.set(e.id, fmt(e.v)); } }
    return { evs, cur, vals, seen };
  }

  // ---------- 3. env chain drawing ----------
  function envSVG(T, k, filter) {
    const R = replay(T, k, filter), e = R.cur; let o = '';
    if (!e) return SVG(700, 340, `<text class="lki-m" x="30" y="60">Press Step: each step shows the environment chain that name lookup walks.</text>`);
    const chain = e.chain;
    o += `<text class="lki-s" x="20" y="22">lexical environment chain · what a name lookup walks (current → global)</text>`;
    const bw = 190; let x = 20;
    chain.forEach((env, i) => {
      const h = 46 + Math.max(1, env.vars.length) * 22, isCur = i === 0, isFound = e.found === env.id;
      o += `<g class="lki-env ${isCur ? 'cur' : ''} ${isFound ? 'found' : ''}"><rect x="${x}" y="40" width="${bw}" height="${h}" rx="10"/><text class="lki-t" x="${x + 12}" y="62" style="font-size:12px">${esc(env.label)}</text>`;
      if (!env.vars.length) o += `<text class="lki-m" x="${x + 12}" y="88">(empty)</text>`;
      env.vars.forEach(([k2, v], j) => o += `<text class="lki-big" x="${x + 12}" y="${88 + j * 22}" style="font-size:13px">${esc(k2)} = ${esc(v)}</text>`);
      o += `</g>`;
      if (i < chain.length - 1) o += `<path class="lki-arr" d="M${x + bw} ${70} L${x + bw + 40} 70" marker-end="url(#lkiA)"/><text class="lki-m" x="${x + bw + 4}" y="62" style="font-size:10px">parent</text>`;
      x += bw + 40;
    });
    const msg = e.p === 'out' && e.t === 'var' ? `lookup '${e.lab}' → found in ${chain.find(c => c.id === e.found)?.label} → ${fmt(e.v)}` : e.p === 'enter' ? 'call: new environment whose parent is the function\'s defining environment' : e.p === 'out' && e.t === 'let' ? 'let: define the name in the current environment' : e.p === 'out' && e.t === 'set' ? 'assignment: find the environment that owns the name' : e.p === 'in' && e.t === 'call' ? 'evaluate the callee and the arguments, then call' : e.p === 'out' && e.t === 'call' ? 'the call returned; its environment is dropped from the chain (unless a closure kept it)' : '';
    o += `<text class="lki-big" x="20" y="${Math.max(...chain.map(c => 46 + Math.max(1, c.vars.length) * 22)) + 78}" style="font-size:13px">${esc(msg)}</text>`;
    const sy = 270 + Math.max(0, Math.max(...chain.map(c => 46 + Math.max(1, c.vars.length) * 22)) - 120) + 0;
    o += `<text class="lki-s" x="20" y="${sy + 16}">call stack · who called whom (bottom → top)</text>`;
    e.stack.forEach((s, i) => { const px = 20 + i * 150; o += `<g class="lki-pill ${i === e.stack.length - 1 ? 'top' : ''}"><rect x="${px}" y="${sy + 26}" width="142" height="32" rx="8"/><text class="lki-t" x="${px + 71}" y="${sy + 46}" text-anchor="middle" style="font-size:11px">${esc(s.length > 17 ? s.slice(0, 16) + '…' : s)}</text></g>`; });
    return SVG(Math.max(600, x + 20, 20 + e.stack.length * 150), sy + 80, o);
  }
  const PRE3 = { fact: 'fn fact(n) {\n  if (n < 2) { return 1; }\n  return n * fact(n - 1);\n}\nprint(fact(3));', clo: 'fn make(a) {\n  fn add(b) { return a + b; }\n  return add;\n}\nlet f = make(10);\nprint(f(5));' };
  const ENVF = e => (e.p === 'enter') || (e.t === 'var' && e.p === 'out') || ((e.t === 'let' || e.t === 'set') && e.p === 'out') || (e.t === 'call' && e.p === 'out');

  // ---------- 6. history ----------
  const HIST = [
    { y: 1993, lane: 'Lua', t: 'Lua is created', d: 'Lua is created at PUC-Rio in Brazil by Roberto Ierusalimschy, Luiz Henrique de Figueiredo and Waldemar Celes. It is a small embeddable language that compiles to bytecode and runs it on a virtual machine.' },
    { y: 1993, lane: 'Ruby', t: 'Ruby is started', d: 'Yukihiro Matsumoto starts Ruby in 1993; the first public release comes in 1995. The reference implementation (MRI) runs programs by walking the syntax tree.' },
    { y: 2003, lane: 'Lua', t: 'Lua 5.0: register machine', d: 'Lua 5.0 replaces the stack-based virtual machine with a register-based one. Instructions are wider but far fewer are needed for the same work (the next lesson shows why).' },
    { y: 2007, lane: 'Ruby', t: 'Ruby 1.9 and YARV', d: 'Ruby 1.9 (first released December 2007; stable 1.9.1 in January 2009) swaps the tree-walking interpreter for YARV, a bytecode virtual machine written by Koichi Sasada. Ruby 1.8 and earlier were tree-walkers.' },
    { y: 2021, lane: 'Ruby', t: 'Ruby 3.1: YJIT', d: 'Ruby 3.1 (December 2021) ships YJIT, a just-in-time compiler built on top of the YARV bytecode interpreter.' },
    { y: 2022, lane: 'CPython', t: 'CPython 3.11: specializing interpreter', d: 'CPython 3.11 adds an adaptive interpreter (PEP 659) that rewrites hot bytecode instructions into specialised versions. Still bytecode, still an interpreter loop.' },
  ];
  function histSVG(st) {
    const x0 = 120, W = 560, yr = y => x0 + (y - 1990) / 36 * W; let o = `<text class="lki-s" x="20" y="22">how three implementations run code · click a dot</text>`;
    const lanes = { CPython: 70, Lua: 140, Ruby: 210 };
    const bar = (lane, a, b, col, txt) => `<rect x="${yr(a)}" y="${lanes[lane] - 14}" width="${yr(b) - yr(a)}" height="28" rx="6" fill="${col}" opacity=".9"/><text class="lki-t" x="${yr(a) + 8}" y="${lanes[lane] + 4}" style="fill:#fff;font-size:11px">${txt}</text>`;
    Object.entries(lanes).forEach(([n, y]) => o += `<text class="lki-big" x="20" y="${y + 5}">${n}</text>`);
    o += bar('CPython', 1991, 2026, '#16867d', 'bytecode VM since its first releases');
    o += bar('Lua', 1993, 2003, '#4f86e8', 'stack-based VM'); o += bar('Lua', 2003, 2026, '#9b6ad6', 'register-based bytecode VM');
    o += bar('Ruby', 1993, 2007, '#e08a00', 'walks the syntax tree (MRI)'); o += bar('Ruby', 2007, 2026, '#16867d', 'YARV bytecode VM');
    [1990, 2000, 2010, 2020].forEach(y => o += `<text class="lki-m" x="${yr(y)}" y="260" text-anchor="middle">${y}</text><path d="M${yr(y)} 236 v6" stroke="var(--ink3)" stroke-width="1.5"/>`);
    HIST.forEach((h, i) => { const y = lanes[h.lane] - 26; o += `<g class="lki-tl ${st.hi === i ? 'sel' : ''}" data-id="h${i}"><circle cx="${yr(h.y) + (h.y === 1993 && h.lane === 'Lua' ? -6 : h.y === 1993 ? 6 : 0)}" cy="${y}" r="9"/></g>`; });
    return SVG(700, 280, o);
  }

  Course.register({
    id: 'interp',
    state: () => ({ expr: '2 + 3 * 4', mode: 'interp', src2: 'let x = 2 + 3 * 4;\nprint(x - 1);', k2: 0, p3: 'fact', k3: 0, bn: 1, bres: null, repl: [], env: globalEnv(), hist: [], hp: 0, hi: 3 }),
    steps: [
      // 1 ─────────────────
      {
        title: 'Read, parse, evaluate', tag: 'Concept',
        body: `<p>An <b>interpreter</b> does three jobs: <b>read</b> text into tokens, <b>parse</b> tokens into a tree, then <b>evaluate</b> the tree to produce a result right away. A compiler shares the first two, but ends by <b>emitting code</b> instead of running it.</p><p>Type an expression and flip between the two endings.</p>`,
        note: ['Same front end', 'This is exactly the front end from the <a href="../compilers/index.html#/overview">Compilers course</a>: lexing, parsing and an AST. Only the last stage differs. The compile-side listing is a stack-machine program, the topic of the next lesson.'],
        scene(api) {
          const st = api.st;
          const root = (api.stage.innerHTML = `<div class="lki-pg"><input class="lki-in" id="lki-x" spellcheck="false" placeholder="try: (1 + 2) * -3 + 10 / 4"><div class="lki-lbl">1 · tokens (the lexer)</div><div class="lki-toks" id="lki-t"></div><div class="lki-lbl">2 · tree (the parser)</div><div class="lki-box" id="lki-tr"></div><div class="lki-two"><div id="lki-a"></div><div id="lki-b"></div></div></div>`, api.stage);
          const q = s => api.stage.querySelector(s), inp = q('#lki-x'); inp.value = st.expr;
          const draw = () => {
            let r; try { r = parse(st.expr, true); } catch (e) { q('#lki-t').innerHTML = ''; q('#lki-tr').innerHTML = `<div class="lki-err">${e.kind}: ${esc(e.message)}</div>`; q('#lki-a').className = ''; q('#lki-a').innerHTML = 'interpreter: nothing to run'; q('#lki-b').innerHTML = 'compiler: nothing to emit'; st.r1 = null; api.refresh(); return; }
            q('#lki-t').innerHTML = r.toks.filter(t => t.k !== 'eof').map(t => `<span class="${t.k === 'num' ? 'n' : t.k === 'op' ? 'o' : 'i'}">${esc(t.v)}</span>`).join('');
            q('#lki-tr').innerHTML = treeSVG(r.ast, -1, null, null);
            let val, err = null; try { VIS = 0; val = walk(r.ast, globalEnv()); } catch (e) { err = e; }
            const code = emit(r.ast); st.r1 = { val, err, code };
            q('#lki-a').className = st.mode === 'interp' ? 'sel' : ''; q('#lki-b').className = st.mode === 'comp' ? 'sel' : '';
            q('#lki-a').innerHTML = `<span class="lki-lbl">Interpreter · evaluate now</span><br>${err ? `<span style="color:var(--bad)">${err.kind}: ${esc(err.message)}</span>` : `result = ${fmt(val)}`}`;
            q('#lki-b').innerHTML = `<span class="lki-lbl">Compiler · emit code, run later</span><br>${code.map(esc).join('<br>')}`;
            api.refresh();
          };
          inp.addEventListener('input', () => { st.expr = inp.value; draw(); });
          const o = api.overlay(`<button class="sbtn ${st.mode === 'interp' ? 'pri' : ''}" data-m="interp">Highlight interpreter</button><button class="sbtn ${st.mode === 'comp' ? 'pri' : ''}" data-m="comp">Highlight compiler</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); });
          draw();
        },
        code: st => ({ title: 'Three tiny functions', lines: [C('// read: text → tokens'), `${K('const')} tokens = lex(source);`, C('// parse: tokens → AST'), `${K('const')} tree = parse(tokens);`, st.mode === 'interp' ? C('// evaluate: run the tree now') : C('// emit: write code to run later'), st.mode === 'interp' ? `${K('const')} value = evaluate(tree, env);` : `${K('const')} code = emit(tree);`], hl: [5] }),
        panel: st => { const r = st.r1; return { title: 'Your expression', rows: [{ k: 'Source', v: st.expr || '(empty)' }, { k: 'Interpreter result', v: r ? (r.err ? r.err.kind : fmt(r.val)) : '-', hl: st.mode === 'interp' }, { k: 'Compiler output', v: r ? r.code.length + ' instructions' : '-', hl: st.mode === 'comp' }] }; },
      },
      // 2 ─────────────────
      {
        title: 'Walking the tree', tag: 'Play',
        body: `<p>A <b>tree-walking interpreter</b> evaluates a node by evaluating its children first, then combining their values. Edit the program, then <b>Step</b>: amber is the node being entered, green nodes are finished and show their value.</p><p>This is a real interpreter for a small language (numbers, variables, functions, <code>if</code>, <code>while</code>).</p>`,
        note: ['Recursion all the way down', 'The evaluator is a recursive function that follows the shape of the tree. Which line of <code>evaluate</code> runs depends on the node type; the code panel highlights it. The call stack of the <b>host</b> language (JavaScript here) mirrors the depth of the tree.'],
        scene(api) {
          const st = api.st; let timer = null, T;
          const root = (api.stage.innerHTML = `<div class="lki-pg"><textarea id="lki-s" rows="5" spellcheck="false"></textarea><div class="lki-box" id="lki-tr"></div></div>`, api.stage);
          const ta = api.stage.querySelector('#lki-s'), box = api.stage.querySelector('#lki-tr'); ta.value = st.src2;
          const build = () => { T = st.T2 = buildTrace(st.src2); st.k2 = 0; };
          const draw = () => {
            if (T.err && !T.ast) { box.innerHTML = `<div class="lki-err">${T.err.kind}: ${esc(T.err.message)}</div>`; api.refresh(); return; }
            const R = replay(T, st.k2); box.innerHTML = treeSVG(T.ast, R.cur && R.cur.p === 'in' ? R.cur.id : -1, R.vals, R.seen);
            if (st.k2 >= T.ev.length && T.err) box.innerHTML += `<div class="lki-err" style="position:absolute;bottom:70px;left:12px;right:12px">${T.err.kind}: ${esc(T.err.message)}</div>`;
            api.refresh();
          };
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Auto'; };
          ta.addEventListener('input', () => { st.src2 = ta.value; stop(); build(); draw(); });
          const PRE = { a: 'let x = 2 + 3 * 4;\nprint(x - 1);', b: 'let i = 0;\nwhile (i < 3) {\n  i = i + 1;\n}\nprint(i);', c: 'fn sq(n) { return n * n; }\nprint(sq(3) + 1);', d: 'print(y);' };
          const o = api.overlay(`<button class="sbtn" data-p="a">x = 2+3*4</button><button class="sbtn" data-p="b">while loop</button><button class="sbtn" data-p="c">function call</button><button class="sbtn" data-p="d">a bug</button><button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="run">▶ Auto</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const mx = T.ev.length;
            if (b.dataset.p) { stop(); st.src2 = PRE[b.dataset.p]; ta.value = st.src2; build(); }
            else if (b.dataset.a === 'n') { stop(); st.k2 = Math.min(mx, st.k2 + 1); } else if (b.dataset.a === 'b') { stop(); st.k2 = Math.max(0, st.k2 - 1); } else if (b.dataset.a === 'r') { stop(); st.k2 = 0; }
            else if (b.dataset.a === 'run') { if (timer) return stop(); if (st.k2 >= mx) st.k2 = 0; b.textContent = '⏸ Pause'; timer = setInterval(() => { st.k2++; draw(); if (st.k2 >= T.ev.length) stop(); }, 260); }
            draw(); });
          api.onLeave(stop); build(); draw();
        },
        code: st => { const T = st.T2, R = T && T.ev ? replay(T, st.k2) : { cur: null }; return { title: 'The evaluator (simplified)', lines: NODECODE.map(esc), hl: R.cur ? [NHL[R.cur.t]] : [] }; },
        panel: st => { const T = st.T2; if (!T || !T.ev) return null; const R = replay(T, st.k2), e = R.cur, c = e ? e.chain[0] : null; return { title: 'Evaluator state', rows: [{ k: 'Event', v: st.k2 + ' / ' + T.ev.length }, { k: 'Environment', sub: c ? c.label : 'global', v: c && c.vars.length ? c.vars.map(x => x.join('=')).join(' ') : '(empty)', hl: true }, { k: 'Call depth', v: e ? e.stack.length : 1 }, { k: 'Output', v: e ? T.out.slice(0, e.outN).join(' ') || '-' : '-' }], foot: esc(fmtEv(e)) }; },
      },
      // 3 ─────────────────
      {
        title: 'Environments: a chain of dictionaries', tag: 'Concept',
        body: `<p>A variable lives in an <b>environment</b>: a dictionary from names to values with a <b>parent</b>. Looking up a name walks up the chain. A function call makes a <b>new environment</b> whose parent is where the function was <b>defined</b>, not who called it.</p><p>Step the recursion: the call stack grows but the chain stays short. Then try the closure.</p>`,
        note: ['Closures', 'In the closure program, <code>make</code> has already returned, yet <code>add</code> still finds <code>a</code>: its environment keeps the parent alive. Scopes and symbol tables at compile time are the subject of <a href="../compilers/index.html#/scopes">Names, Scopes &amp; Symbol Tables</a>.'],
        scene(api) {
          const st = api.st; let timer = null, T;
          const root = (api.stage.innerHTML = `<div class="lki-pg" style="padding-top:2px"><div class="lki-box" id="lki-tr"></div></div>`, api.stage);
          const box = api.stage.querySelector('#lki-tr');
          const build = () => { T = st.T3 = buildTrace(PRE3[st.p3]); st.k3 = 0; };
          const draw = () => { box.innerHTML = envSVG(T, st.k3, ENVF); api.refresh(); };
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Auto'; };
          const mx = () => T.ev.filter(ENVF).length;
          const o = api.overlay(`<button class="sbtn ${st.p3 === 'fact' ? 'pri' : ''}" data-p="fact">recursion: fact(3)</button><button class="sbtn ${st.p3 === 'clo' ? 'pri' : ''}" data-p="clo">closure: make(10)</button><button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="run">▶ Auto</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { stop(); st.p3 = b.dataset.p; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); build(); }
            else if (b.dataset.a === 'n') { stop(); st.k3 = Math.min(mx(), st.k3 + 1); } else if (b.dataset.a === 'b') { stop(); st.k3 = Math.max(0, st.k3 - 1); } else if (b.dataset.a === 'r') { stop(); st.k3 = 0; }
            else if (b.dataset.a === 'run') { if (timer) return stop(); if (st.k3 >= mx()) st.k3 = 0; b.textContent = '⏸ Pause'; timer = setInterval(() => { st.k3++; draw(); if (st.k3 >= mx()) stop(); }, 700); }
            draw(); });
          api.onLeave(stop); build(); draw();
        },
        code: st => ({ title: 'The program', lines: PRE3[st.p3].split('\n').map(esc) }),
        panel: st => { const T = st.T3; if (!T || !T.ev) return null; const R = replay(T, st.k3, ENVF), e = R.cur; return { title: 'Right now', rows: [{ k: 'Chain length', v: e ? e.chain.length : 1, hl: true }, { k: 'Call stack depth', v: e ? e.stack.length : 1, hl: true }, { k: 'Current env', v: e ? e.chain[0].label : 'global' }], foot: st.p3 === 'fact' ? 'Each call to <code>fact</code> gets an environment whose parent is <b>global</b>, because that is where <code>fact</code> was defined.' : 'The call to <code>f(5)</code> runs in an environment whose parent is the environment <code>make(a=10)</code> created: the closure.' }; },
      },
      // 4 ─────────────────
      {
        title: 'Why tree-walking is slow', tag: 'Play',
        body: `<p>Every node visit follows pointers to other heap objects and runs a <b>dispatch</b>: a <code>switch</code> on the node type, and for operators another on the operator. Those decisions are repeated for every iteration of every loop.</p><p><b>Closure compilation</b> makes each decision once: turn every node into a small function that already knows what to do. Run all three below.</p>`,
        note: ['Measured live', 'The timings come from your browser right now, on a program the tree-walker and the closure version both interpret: <code>while (i &lt; N) { s = s + i * 2; i = i + 1; }</code>. The third bar is the same loop as plain JavaScript, which the engine JIT-compiles. Exact ratios vary by machine and browser; the counts do not.'],
        scene(api) {
          const st = api.st, NS = [10000, 100000, 300000, 1000000];
          const draw = () => { const r = st.bres; api.stage.innerHTML = `<div class="lki-pg" style="justify-content:center"><div class="lki-card"><h5>Program (parsed from this text)</h5><pre style="margin:0;font:600 13px/1.5 var(--mono)">${esc(benchSrc(fmtN(NS[st.bn])))}</pre></div>` + (r ? (() => { const mx = Math.max(r.walk.ms, r.clo.ms, r.nat.ms, 0.01); const row = (n, o, c, extra) => `<div class="lki-bar"><b>${n}</b><div style="width:${Math.max(1, o.ms / mx * 52)}%;background:${c}"></div><span>${o.ms.toFixed(1)} ms${extra || ''}</span></div>`;
              return `<div class="lki-card" style="margin-top:2px">${row('tree-walking', r.walk, '#e08a00', ' · ' + (r.walk.ms / Math.max(r.nat.ms, 0.001)).toFixed(0) + '× native')}${row('closure-compiled', r.clo, '#16867d', ' · ' + (r.clo.ms / Math.max(r.nat.ms, 0.001)).toFixed(0) + '× native')}${row('plain JS loop (JIT)', r.nat, '#4f86e8')}<div style="margin-top:6px;font-size:13px">node visits: <b>${fmtN(r.walk.vis)}</b> in both interpreters · run-time <code>switch</code> dispatches: <b>${fmtN(r.walk.vis + r.walk.sw)}</b> vs <b>0</b> · results equal: <b>${r.walk.r === r.clo.r && r.clo.r === r.nat.r ? 'yes (' + fmtN(r.nat.r) + ')' : 'NO'}</b></div></div>`; })() : `<div class="lki-card"><p>Press <b>Run benchmark</b>.</p></div>`) + `</div>`; };
          const o = api.overlay(`<span class="slider">iterations <input type="range" min="0" max="3" value="${st.bn}" data-n style="width:150px"><b>${fmtN(NS[st.bn])}</b></span><button class="sbtn pri" data-a="go">Run benchmark</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.n === undefined) return; st.bn = +e.target.value; e.target.nextElementSibling.textContent = fmtN(NS[st.bn]); st.bres = null; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; bench(2000); st.bres = bench(NS[st.bn]); draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'Same node, two designs', lines: [C('// tree-walking: decide at run time, every visit'), `${K('function')} walk(n, env) {`, `  ${K('switch')} (n.t) {`, `    ${K('case')} ${S("'bin'")}: ${K('switch')} (n.op) { ... }   ${C('// second dispatch')}`, '  }', '}', '', C('// closure compilation: decide once, at compile time'), `${K('function')} comp(n) {`, `  ${K('case')} ${S("'bin'")}: ${K('const')} l = comp(n.l), r = comp(n.r);`, `    ${K('if')} (n.op === ${S("'+'")}) ${K('return')} env =&gt; l(env) + r(env);   ${C('// no switch left')}`, '}'], hl: [3, 10] }),
        panel: st => { const r = st.bres; return { title: 'Last run', rows: r ? [{ k: 'Tree-walking', v: r.walk.ms.toFixed(1) + ' ms', hl: true }, { k: 'Closures', v: r.clo.ms.toFixed(1) + ' ms', hl: true }, { k: 'Speed-up', v: (r.walk.ms / Math.max(r.clo.ms, 0.001)).toFixed(1) + '×' }, { k: 'Plain JS', v: r.nat.ms.toFixed(1) + ' ms' }] : [{ k: 'Status', v: 'not run yet' }], foot: 'Measured live; will differ on your machine.' }; },
      },
      // 5 ─────────────────
      {
        title: 'A REPL', tag: 'Play',
        body: `<p>A <b>REPL</b> is <b>Read, Evaluate, Print, Loop</b>. The one thing that makes it feel alive: the global <b>environment survives</b> between lines, so each line can use what earlier lines defined.</p><p>Type into the console, or click an example to load it. Press Enter to run; use the up arrow for history.</p>`,
        note: ['Try', 'Define a function, call it, then use a name you never defined. Python\'s own REPL (<code>python3</code>), Node\'s (<code>node</code>) and Ruby\'s <code>irb</code> are this loop with a much bigger language behind it.'],
        scene(api) {
          const st = api.st;
          api.stage.innerHTML = `<div class="lki-pg"><div class="lki-log" id="lki-log"></div><div class="lki-chips" id="lki-ch">${['let x = 6', 'x * 7', 'fn sq(n) { return n * n; }', 'sq(x)', 'print(sq(x) + 1)', 'x = x + 1', 'y'].map(t => `<button data-id="${esc(t)}">${esc(t)}</button>`).join('')}</div><input class="lki-in" id="lki-in" spellcheck="false" placeholder=">>> type a statement and press Enter"></div>`;
          const log = api.stage.querySelector('#lki-log'), inp = api.stage.querySelector('#lki-in');
          const draw = () => { log.innerHTML = (st.repl.length ? '' : '<span style="color:#7d8290">Mini REPL. Nothing defined yet.</span>') + st.repl.map(l => `<div><span class="p">&gt;&gt;&gt; </span>${esc(l.i)}</div>${l.o.map(x => `<div class="o">${esc(x)}</div>`).join('')}${l.r !== undefined ? `<div class="r">${esc(l.r)}</div>` : ''}${l.e ? `<div class="e">${esc(l.e)}</div>` : ''}`).join(''); log.scrollTop = log.scrollHeight; api.refresh(); };
          const run = src => {
            const rec = { i: src, o: [] };
            let s = src.trim(); if (!s) return;
            if (!/[;}]$/.test(s)) s += ';';
            try { const P = parse(s); walk.out = rec.o; let last; for (const n of P.ast.body) { VIS = 0; last = walk(n, st.env); if (last instanceof Ret) throw new MiniErr('SyntaxError', "'return' outside a function"); }
              const lastN = P.ast.body[P.ast.body.length - 1]; if (lastN && !['let', 'set', 'fn', 'if', 'while', 'ret'].includes(lastN.t) && last !== undefined) rec.r = '⇒ ' + fmt(last); }
            catch (e) { if (e instanceof MiniErr) rec.e = `${e.kind}: ${e.message}`; else throw e; }
            walk.out = null; st.repl.push(rec); st.hist.push(src); st.hp = st.hist.length; draw();
          };
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') { run(inp.value); inp.value = ''; } else if (e.key === 'ArrowUp') { st.hp = Math.max(0, st.hp - 1); inp.value = st.hist[st.hp] || ''; e.preventDefault(); } else if (e.key === 'ArrowDown') { st.hp = Math.min(st.hist.length, st.hp + 1); inp.value = st.hist[st.hp] || ''; e.preventDefault(); } });
          onId(api, id => { inp.value = id; inp.focus(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="run">Run line</button><button class="sbtn" data-a="clr">Reset session</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'run') { run(inp.value); inp.value = ''; } else { st.repl = []; st.env = globalEnv(); st.hist = []; draw(); } });
          draw();
        },
        code: () => ({ title: 'The whole REPL', lines: [`${K('const')} env = globalEnv();           ${C('// created once, kept alive')}`, `${K('while')} (${K('true')}) {`, `  ${K('const')} line  = readLine();         ${C('// Read')}`, `  ${K('const')} value = evaluate(parse(lex(line)), env);  ${C('// Evaluate')}`, `  print(value);                  ${C('// Print')}`, `}                                ${C('// Loop')}`], hl: [3] }),
        panel: st => { const g = st.env, vs = Object.entries(g.vars).filter(([, v]) => !(v && v.builtin)); return { title: 'Global environment', rows: vs.length ? vs.map(([k, v]) => ({ k, v: fmt(v) })) : [{ k: '(empty)', v: '' }], foot: 'Lines run: ' + st.repl.length }; },
      },
      // 6 ─────────────────
      {
        title: 'Real history: Ruby, Lua, CPython', tag: 'Deep dive',
        body: `<p>Tree-walking is the simplest design, and real languages started there. <b>Ruby</b> walked the syntax tree until version 1.9 moved it to a bytecode VM. <b>Lua</b> and <b>CPython</b> have always run bytecode. Click the dots.</p>`,
        note: ['Why move on', 'Walking the tree is easy to write and debug, which is why it is where many languages begin. Bytecode is more compact and faster to dispatch, and it gives JIT compilers a stable thing to optimise. That is the next lesson.'],
        scene(api) {
          const st = api.st; const draw = () => { api.svg(histSVG(st)); };
          onId(api, id => { st.hi = +id.slice(1); draw(); api.refresh(); });
          draw();
        },
        panel: st => { const h = HIST[st.hi]; return { title: h.y + ' · ' + h.lane, rows: [{ k: 'Event', v: h.t, hl: true }], foot: esc(h.d) }; },
      },
      // 7 ─────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>An interpreter reads, parses and evaluates; environments are chains of dictionaries; tree-walking pays for repeated dispatch, which closure compilation and bytecode avoid. Optional quiz:</p>`,
        quiz: [
          { q: 'What is the parent of the environment created when a function is called?', o: ['The caller\'s environment', 'The environment where the function was defined', 'Always the global environment', 'None: it is a root'], a: 1, why: 'Lexical scoping: the new environment links to the defining environment, which is why closures work and why a recursive call does not see its caller\'s locals.' },
          { q: 'Why is closure compilation faster than walking the tree?', o: ['It uses less memory for the source', 'It decides each node\'s type and operator once, not on every visit', 'It skips evaluating loops', 'It avoids variables'], a: 1, why: 'The per-node switch and operator dispatch happen at compile time, leaving small functions that only do the work.' },
          { q: 'Which statement is true?', o: ['Ruby 1.8 compiled to bytecode', 'Ruby 1.9 introduced the YARV bytecode VM', 'CPython walks the syntax tree', 'Lua 5.0 returned to tree walking'], a: 1, why: 'Ruby 1.8 and earlier walked the tree; Ruby 1.9 replaced that with YARV. CPython and Lua run bytecode.' },
        ],
        scene(api) { const T = buildTrace('let x = 2 + 3 * 4;\nprint(x - 1);'); const R = replay(T, 12); api.stage.innerHTML = `<div class="lki-pg"><div class="lki-box">${treeSVG(T.ast, -1, R.vals, R.seen)}</div></div>`; },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Pipeline', sub: 'read, parse, evaluate', v: 'interpreter' }, { k: 'Environment', sub: 'dictionary + parent', v: 'scope chain' }, { k: 'Tree-walking', sub: 'dispatch per visit', v: 'slow' }, { k: 'REPL', sub: 'env survives', v: 'read-eval-print' }] }),
      },
    ],
  });
})();
