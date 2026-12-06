(() => {
  // ---- shared helpers for the `lang` course (agent C), guarded so every file can carry a copy ----
  const L = (window.LNK = window.LNK || {});
  if (!L.z) {
    const css = document.createElement('style');
    css.textContent = `svg .lkz-t{fill:var(--ink);font:600 12px var(--sans)} svg .lkz-b{fill:var(--ink);font:800 14px var(--sans)} svg .lkz-h{fill:var(--ink);font:800 30px var(--mono)}
      svg .lkz-s{fill:var(--ink2);font:600 11px var(--mono)} svg .lkz-m{fill:var(--ink);font:700 12px var(--mono)} svg .lkz-w{fill:#fff;font:800 12px var(--mono)} svg .lkz-wd{fill:var(--ink);font:800 12px var(--mono)}
      svg .lkz-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .lkz-card.act{stroke:var(--accent);stroke-width:2.5} svg .lkz-card.bad{stroke:var(--bad);stroke-width:3;fill:color-mix(in srgb,var(--bad) 12%,var(--panel))}
      svg .lkz-row{fill:var(--accent-soft)} svg .lkz-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .lkz-ln{stroke:var(--ink3);stroke-width:2;fill:none}
      svg .lkz-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite} svg [data-id]{cursor:pointer}
      svg .lkz-pulse{animation:lkzpulse .5s} @keyframes lkzpulse{from{transform:scale(1.25)}}
      .lkz-wrap{position:absolute;inset:0;overflow:auto;padding:58px 16px 64px;display:flex;flex-direction:column;gap:10px}
      .lkz-wrap>*{flex:none} .lkz-wrap a{color:var(--accent);font-weight:600} .lkz-wrap.t2{padding-top:104px} .lkz-wrap.b2{padding-bottom:116px}
      .lkz-ta{flex:none;width:100%;font:600 13.5px/1.6 var(--mono);background:var(--code-bg);color:var(--code-ink);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;resize:none;outline:none;white-space:pre;overflow:auto;tab-size:2}
      .lkz-ta:focus{border-color:var(--accent)}
      .lkz-out{font:600 13px/1.55 var(--mono);background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;white-space:pre-wrap;overflow:auto}
      .lkz-out .e{color:var(--bad)} .lkz-out .g{color:var(--accent)} .lkz-out .d{color:var(--ink2)}
      .lkz-cols{display:flex;gap:12px;min-height:0} .lkz-cols>*{flex:1;min-width:0}
      .lkz-lab{font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin:0 0 4px}
      .lkz-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel)} .lkz-seg button{border:0;background:none;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer} .lkz-seg button.on{background:var(--accent);color:#fff}
      .lkz-tbl{border-collapse:collapse;width:100%;font-size:13px} .lkz-tbl td,.lkz-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top} .lkz-tbl th{background:var(--panel2);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2)}
      .lkz-chip{display:inline-block;border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:2px 8px;font:700 12px var(--mono);margin:2px}`;
    document.head.appendChild(css);
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="lkz-a0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--ink3)"/></marker>
      <marker id="lkz-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--bad)"/></marker>
      <marker id="lkz-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker>
      <marker id="lkz-a3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const sp = c => s => `<span class="${c}">${s}</span>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // generic node/edge graph. nodes {id,x,y,box?}, edges {id,a,b,c?}; fn* return style objects
    function graph(nodes, edges, o) {
      const by = {}; nodes.forEach(n => by[n.id] = n);
      let s = '';
      edges.forEach(e => {
        const a = by[e.a], b = by[e.b], st = o.edge ? o.edge(e) : {};
        const ra = a.box ? 22 : 22, rb = b.box ? 22 : 24;
        let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const x1 = a.x + dx * ra, y1 = a.y + dy * ra, x2 = b.x - dx * (rb + 4), y2 = b.y - dy * (rb + 4);
        const cv = (e.c || 0) * 34, mx = (x1 + x2) / 2 - dy * cv, my = (y1 + y2) / 2 + dx * cv;
        const p = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        s += `<g ${e.id != null && o.clickEdges ? `data-id="${e.id}"` : ''} opacity="${st.op ?? 1}"><path d="${p}" fill="none" stroke="${st.stroke || 'var(--ink3)'}" stroke-width="${st.w || 2.4}" ${st.dash ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lkz-a${st.m || 0})"/>${o.clickEdges ? `<path d="${p}" fill="none" stroke="transparent" stroke-width="18"/>` : ''}</g>`;
      });
      nodes.forEach(n => {
        const st = o.node(n);
        s += `<g ${o.clickNodes ? `data-id="${n.id}"` : ''} opacity="${st.op ?? 1}">${n.box
          ? `<rect x="${n.x - 22}" y="${n.y - 14}" width="44" height="28" rx="7" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="2"/>`
          : `<circle cx="${n.x}" cy="${n.y}" r="22" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="${st.sw || 2.5}" ${st.dash ? 'stroke-dasharray="5 3"' : ''}/>`}
          <text x="${n.x}" y="${n.y + 4.5}" text-anchor="middle" class="${st.tc || 'lkz-m'}">${n.label ?? n.id}</text>
          ${st.top != null ? `<text x="${n.x + 24}" y="${n.y - 18}" class="lkz-s" style="fill:${st.topc || 'var(--on)'};font-size:12px;font-weight:800">${st.top}</text>` : ''}
          ${st.sub != null ? `<text x="${n.x}" y="${n.y + 40}" text-anchor="middle" class="lkz-s">${st.sub}</text>` : ''}</g>`;
      });
      return s;
    }
    L.z = { SVG, K: sp('k'), N: sp('n'), C: sp('c'), S: sp('s'), esc, graph, rnd: n => Math.floor(Math.random() * n),
      onId: (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); }) };
  }
  const { SVG, K, N, C, S, esc, graph, rnd, onId } = L.z;
  const css2 = document.createElement('style');
  css2.textContent = `.lkz-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .lkz-q{border:1.5px solid var(--line);background:var(--panel);border-radius:10px;padding:6px 8px;min-height:60px} .lkz-q h6{margin:0 0 5px;font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
    .lkz-c{display:inline-block;border-radius:7px;padding:2px 8px;margin:2px;font:700 12px var(--mono);background:var(--accent-soft);border:1px solid var(--accent)} .lkz-c.m{background:var(--on-soft);border-color:var(--on)} .lkz-c.r{background:color-mix(in srgb,var(--bad) 14%,var(--panel));border-color:var(--bad)} .lkz-c.n{background:var(--panel2);border-color:var(--line);color:var(--ink2)} .lkz-c.p{background:color-mix(in srgb,#9b6ad6 18%,var(--panel));border-color:#9b6ad6}
    .lkz-chipb{border:1.5px solid var(--line);background:var(--panel);border-radius:9px;padding:5px 10px;font:700 12.5px var(--mono);cursor:pointer;color:var(--ink);margin:2px} .lkz-chipb.on{border-color:var(--accent);background:var(--accent-soft)}
    .lkz-bar{height:10px;border-radius:5px;background:var(--line);overflow:hidden} .lkz-bar i{display:block;height:100%;background:var(--accent)}
    .lkz-in{font:700 13px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:9px;padding:6px 10px;outline:none;width:100%}
    .lkz-dis div{font:600 12.5px/1.55 var(--mono);padding:0 6px;border-radius:5px;white-space:pre} .lkz-dis div.cur{background:var(--on-soft);outline:1.5px solid var(--on)}`;
  document.head.appendChild(css2);
  const BAD = 'var(--bad)', ACC = 'var(--accent)', ON = 'var(--on)', PUR = '#9b6ad6';
  const seg = (items, cur, attr) => `<div class="lkz-seg">${items.map(([k, v]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-${attr}="${k}">${v}</button>`).join('')}</div>`;
  const hlc = l => { const m = l.indexOf('//'), h = l.indexOf('#'); const i = m >= 0 ? m : h; return i < 0 ? esc(l) : esc(l.slice(0, i)) + C(esc(l.slice(i))); };

  // =====================================================================
  // The "Tiny" language: lexer -> parser -> type checker -> bytecode compiler -> VM (and a tree-walker)
  // =====================================================================
  const KW = new Set(['let', 'fn', 'if', 'else', 'while', 'return', 'print', 'true', 'false']);
  function lexT(src) {
    const toks = []; let i = 0, line = 1, col = 1;
    const push = (t, v, l, c, n) => toks.push({ t, v, line: l, col: c, len: n });
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') { line++; col = 1; i++; continue; }
      if (/\s/.test(c)) { i++; col++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      const s = i, sc = col;
      if (/\d/.test(c)) { while (/\d/.test(src[i] || '')) i++; push('num', src.slice(s, i), line, sc, i - s); col += i - s; }
      else if (/[A-Za-z_]/.test(c)) { while (/\w/.test(src[i] || '')) i++; const w = src.slice(s, i); push(KW.has(w) ? 'kw' : 'id', w, line, sc, i - s); col += i - s; }
      else { const two = src.slice(i, i + 2); if (['==', '!=', '<=', '>='].includes(two)) { push('op', two, line, sc, 2); i += 2; col += 2; } else if ('+-*/%(){},;=<>'.includes(c)) { push('op', c, line, sc, 1); i++; col++; } else return { toks, err: { line, col, msg: `unexpected character '${c}'` } }; }
    }
    push('eof', '', line, col, 0); return { toks };
  }
  function parseT(toks) {
    let p = 0; const pk = () => toks[p], nx = () => toks[p++];
    const fail = (t, m) => { throw { line: t.line, col: t.col, msg: m }; };
    const is = (v) => pk().v === v && pk().t !== 'num' && pk().t !== 'eof';
    const eat = v => { if (!is(v)) fail(pk(), `expected '${v}' but found ${pk().t === 'eof' ? 'end of file' : "'" + pk().v + "'"}`); return nx(); };
    const ident = () => { if (pk().t !== 'id') fail(pk(), `expected a name but found ${pk().t === 'eof' ? 'end of file' : "'" + pk().v + "'"}`); return nx(); };
    const at = (n, t) => Object.assign(n, { line: t.line, col: t.col });
    function primary() {
      const t = pk();
      if (t.t === 'num') { nx(); return at({ k: 'num', v: +t.v }, t); }
      if (is('true') || is('false')) { nx(); return at({ k: 'bool', v: t.v === 'true' }, t); }
      if (t.t === 'id') { nx(); if (is('(')) { nx(); const args = []; if (!is(')')) do { args.push(expr()); } while (is(',') && nx()); eat(')'); return at({ k: 'callx', name: t.v, args }, t); } return at({ k: 'var', name: t.v }, t); }
      if (is('(')) { nx(); const e = expr(); eat(')'); return e; }
      fail(t, `expected an expression but found ${t.t === 'eof' ? 'end of file' : "'" + t.v + "'"}`);
    }
    function unary() { if (is('-')) { const t = nx(); return at({ k: 'neg', e: unary() }, t); } return primary(); }
    function bin(next, ops) { let l = next(); while (ops.includes(pk().v) && pk().t === 'op') { const t = nx(); l = at({ k: 'bin', op: t.v, l, r: next() }, t); } return l; }
    const mul = () => bin(unary, ['*', '/', '%']), add = () => bin(mul, ['+', '-']);
    function expr() { const l = add(); if (['<', '>', '<=', '>=', '==', '!='].includes(pk().v) && pk().t === 'op') { const t = nx(); return at({ k: 'bin', op: t.v, l, r: add() }, t); } return l; }
    function block() { eat('{'); const b = []; while (!is('}')) { if (pk().t === 'eof') fail(pk(), "missing '}' before end of file"); b.push(stmt()); } eat('}'); return b; }
    function stmt() {
      const t = pk();
      while (is(';')) nx();
      if (is('let')) { nx(); const n = ident(); eat('='); return at({ k: 'let', name: n.v, nameTok: n, e: expr() }, t); }
      if (is('fn')) { nx(); const n = ident(); eat('('); const ps = []; if (!is(')')) do { const q = ident(); ps.push({ name: q.v, line: q.line, col: q.col }); } while (is(',') && nx()); eat(')'); return at({ k: 'fn', name: n.v, nameTok: n, params: ps, body: block() }, t); }
      if (is('if')) { nx(); const c = expr(), a = block(); let b = null; if (is('else')) { nx(); b = is('if') ? [stmt()] : block(); } return at({ k: 'if', c, a, b }, t); }
      if (is('while')) { nx(); const c = expr(); return at({ k: 'while', c, body: block() }, t); }
      if (is('return')) { nx(); return at({ k: 'ret', e: expr() }, t); }
      if (is('print')) { nx(); eat('('); const e = expr(); eat(')'); return at({ k: 'print', e }, t); }
      if (t.t === 'id') { const n = nx(); if (is('=')) { nx(); return at({ k: 'assign', name: n.v, e: expr() }, t); } if (is('(')) { p--; return at({ k: 'call', e: primary() }, t); } fail(pk(), `expected '=' or '(' after ${n.v}`); }
      fail(t, `unexpected ${t.t === 'eof' ? 'end of file' : "'" + t.v + "'"} at the start of a statement`);
    }
    try { const ast = []; while (pk().t !== 'eof') { if (is(';')) { nx(); continue; } ast.push(stmt()); } return { ast }; } catch (e) { if (e.msg) return { ast: null, err: e }; throw e; }
  }
  function checkT(ast) {
    const errs = [], fns = {}, decls = [], err = (n, m) => errs.push({ line: n.line, col: n.col, msg: m });
    const hasRet = b => b.some(s => s.k === 'ret' || (s.k === 'if' && (hasRet(s.a) || (s.b && hasRet(s.b)))) || (s.k === 'while' && hasRet(s.body)));
    ast.forEach(s => { if (s.k === 'fn') { if (fns[s.name]) err(s, `function ${s.name} is already defined`); fns[s.name] = { params: s.params.map(q => q.name), ret: hasRet(s.body) ? 'int' : 'unit', line: s.line, col: s.nameTok.col }; decls.push({ name: s.name, kind: 'fn', line: s.nameTok.line, col: s.nameTok.col }); } });
    const globals = new Map();
    function ex(e, loc, stmtCtx) {
      switch (e.k) {
        case 'num': return 'int'; case 'bool': return 'bool';
        case 'var': { const t = (loc && loc.has(e.name)) ? loc.get(e.name) : globals.get(e.name); if (!t) { err(e, `undefined variable '${e.name}'`); return 'int'; } return t; }
        case 'neg': { if (ex(e.e, loc) !== 'int') err(e, "unary '-' needs an int"); return 'int'; }
        case 'bin': { const a = ex(e.l, loc), b = ex(e.r, loc);
          if ('+-*/%'.includes(e.op)) { if (a !== 'int' || b !== 'int') err(e, `operator '${e.op}' needs two ints, found ${a} and ${b}`); return 'int'; }
          if (e.op === '==' || e.op === '!=') { if (a !== b) err(e, `cannot compare ${a} with ${b}`); return 'bool'; }
          if (a !== 'int' || b !== 'int') err(e, `operator '${e.op}' needs two ints, found ${a} and ${b}`); return 'bool'; }
        case 'callx': { const f = fns[e.name]; const as = e.args.map(a => ex(a, loc)); if (!f) { err(e, `undefined function '${e.name}'`); return 'int'; }
          if (as.length !== f.params.length) err(e, `${e.name} takes ${f.params.length} argument${f.params.length === 1 ? '' : 's'} but ${as.length} given`); else as.forEach((t, i) => { if (t !== 'int') err(e.args[i], `argument ${i + 1} of ${e.name} must be int, found ${t}`); });
          if (f.ret === 'unit' && !stmtCtx) err(e, `${e.name} returns no value, so it cannot be used here`); return f.ret === 'unit' ? 'int' : 'int'; }
      }
    }
    function st(list, loc, inFn) {
      list.forEach(s => {
        if (s.k === 'let') { const t = ex(s.e, loc); const sc = loc || globals; if (sc.has(s.name)) err(s, `'${s.name}' is already declared (write ${s.name} = ... to change it)`); sc.set(s.name, t); decls.push({ name: s.name, kind: 'var', ty: t, line: s.nameTok.line, col: s.nameTok.col }); }
        else if (s.k === 'assign') { const sc = loc && loc.has(s.name) ? loc : globals; if (!sc.has(s.name)) { err(s, `cannot assign to undeclared variable '${s.name}' (use let)`); ex(s.e, loc); } else { const t = ex(s.e, loc); if (t !== sc.get(s.name)) err(s, `'${s.name}' is ${sc.get(s.name)} but the value is ${t}`); } }
        else if (s.k === 'print') { const t = ex(s.e, loc); if (t !== 'int') err(s, `print expects an int, found ${t}`); }
        else if (s.k === 'if') { if (ex(s.c, loc) !== 'bool') err(s.c, 'the condition of if must be a bool'); st(s.a, loc, inFn); if (s.b) st(s.b, loc, inFn); }
        else if (s.k === 'while') { if (ex(s.c, loc) !== 'bool') err(s.c, 'the condition of while must be a bool'); st(s.body, loc, inFn); }
        else if (s.k === 'ret') { if (!inFn) err(s, "'return' outside a function"); const t = ex(s.e, loc); if (t !== 'int') err(s, `functions return int, found ${t}`); }
        else if (s.k === 'call') ex(s.e, loc, true);
        else if (s.k === 'fn') { if (inFn) { err(s, 'functions cannot be nested'); return; } const loc2 = new Map(); s.params.forEach(q => { loc2.set(q.name, 'int'); decls.push({ name: q.name, kind: 'param', ty: 'int', line: q.line, col: q.col }); }); st(s.body, loc2, true); }
      });
    }
    st(ast, null, false);
    return { errs, fns, decls };
  }
  function compileT(ast) {
    const code = [], fnT = [], gn = [], fi = {};
    const emit = (op, arg, line, note) => { code.push({ op, arg, line, note }); return code.length - 1; };
    ast.filter(s => s.k === 'fn').forEach((f, i) => { fi[f.name] = i; fnT.push({ name: f.name, entry: -1, np: f.params.length, nl: 0 }); });
    const gi = n => { let i = gn.indexOf(n); if (i < 0) { gn.push(n); i = gn.length - 1; } return i; };
    const lets = (b, out) => { b.forEach(s => { if (s.k === 'let' && !out.includes(s.name)) out.push(s.name); if (s.k === 'if') { lets(s.a, out); if (s.b) lets(s.b, out); } if (s.k === 'while') lets(s.body, out); }); return out; };
    function ex(e, F) {
      if (e.k === 'num') emit('PUSH', e.v, e.line); else if (e.k === 'bool') emit('PUSH', e.v ? 1 : 0, e.line, e.v ? 'true' : 'false');
      else if (e.k === 'var') { if (F && F.has(e.name)) emit('LOADL', F.get(e.name), e.line, e.name); else emit('LOADG', gi(e.name), e.line, e.name); }
      else if (e.k === 'neg') { ex(e.e, F); emit('NEG', null, e.line); }
      else if (e.k === 'bin') { ex(e.l, F); ex(e.r, F); emit({ '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', '%': 'MOD', '<': 'LT', '>': 'GT', '<=': 'LE', '>=': 'GE', '==': 'EQ', '!=': 'NE' }[e.op], null, e.line); }
      else if (e.k === 'callx') { e.args.forEach(a => ex(a, F)); emit('CALL', fi[e.name], e.line, e.name + '/' + e.args.length); }
    }
    function st(b, F) {
      b.forEach(s => {
        if (s.k === 'let' || s.k === 'assign') { ex(s.e, F); if (F && F.has(s.name)) emit('STOREL', F.get(s.name), s.line, s.name); else emit('STOREG', gi(s.name), s.line, s.name); }
        else if (s.k === 'print') { ex(s.e, F); emit('PRINT', null, s.line); }
        else if (s.k === 'ret') { ex(s.e, F); emit('RET', null, s.line); }
        else if (s.k === 'call') { ex(s.e, F); emit('POP', null, s.line); }
        else if (s.k === 'if') { ex(s.c, F); const jz = emit('JZ', 0, s.line); st(s.a, F); if (s.b) { const j = emit('JMP', 0, s.line); code[jz].arg = code.length; st(s.b, F); code[j].arg = code.length; } else code[jz].arg = code.length; }
        else if (s.k === 'while') { const top = code.length; ex(s.c, F); const jz = emit('JZ', 0, s.line); st(s.body, F); emit('JMP', top, s.line); code[jz].arg = code.length; }
      });
    }
    st(ast.filter(s => s.k !== 'fn'), null); emit('HALT', null, 0);
    ast.filter(s => s.k === 'fn').forEach(f => { const F = new Map(); f.params.forEach((q, i) => F.set(q.name, i)); lets(f.body, []).forEach(n => { if (!F.has(n)) F.set(n, F.size); }); const e = fnT[fi[f.name]]; e.entry = code.length; e.nl = F.size; e.F = [...F.keys()]; st(f.body, F); emit('PUSH', 0, f.line, 'implicit return 0'); emit('RET', null, f.line); });
    return { code, fnT, gn };
  }
  function vmNew() { return { pc: 0, stack: [], frames: [], loc: null, g: [], out: [], steps: 0, done: false, err: null }; }
  function vmStep(vm, P) {
    if (vm.done) return; const ins = P.code[vm.pc], s = vm.stack; vm.steps++;
    const fail = m => { vm.err = `runtime error: ${m} (at instruction ${vm.pc}, line ${ins.line})`; vm.done = true; };
    if (vm.steps > 100000) return fail('step limit exceeded, is there an infinite loop?');
    let npc = vm.pc + 1; const bin = f => { const b = s.pop(), a = s.pop(); s.push(f(a, b)); };
    switch (ins.op) {
      case 'PUSH': s.push(ins.arg); break; case 'POP': s.pop(); break;
      case 'LOADL': s.push(vm.loc[ins.arg] ?? 0); break; case 'STOREL': vm.loc[ins.arg] = s.pop(); break;
      case 'LOADG': s.push(vm.g[ins.arg] ?? 0); break; case 'STOREG': vm.g[ins.arg] = s.pop(); break;
      case 'ADD': bin((a, b) => a + b); break; case 'SUB': bin((a, b) => a - b); break; case 'MUL': bin((a, b) => a * b); break;
      case 'DIV': if (s[s.length - 1] === 0) return fail('division by zero'); bin((a, b) => Math.trunc(a / b)); break;
      case 'MOD': if (s[s.length - 1] === 0) return fail('division by zero'); bin((a, b) => a % b); break;
      case 'LT': bin((a, b) => +(a < b)); break; case 'GT': bin((a, b) => +(a > b)); break; case 'LE': bin((a, b) => +(a <= b)); break; case 'GE': bin((a, b) => +(a >= b)); break; case 'EQ': bin((a, b) => +(a === b)); break; case 'NE': bin((a, b) => +(a !== b)); break;
      case 'NEG': s.push(-s.pop()); break;
      case 'JMP': npc = ins.arg; break; case 'JZ': if (!s.pop()) npc = ins.arg; break;
      case 'PRINT': vm.out.push(String(s.pop())); break;
      case 'CALL': { const f = P.fnT[ins.arg]; if (vm.frames.length >= 150) return fail('stack overflow (too many nested calls)'); const args = s.splice(s.length - f.np, f.np); const loc = args.concat(Array(f.nl - f.np).fill(0)); vm.frames.push({ ret: vm.pc + 1, loc: vm.loc, fn: f.name }); vm.loc = loc; npc = f.entry; break; }
      case 'RET': { const v = s.pop(), fr = vm.frames.pop(); vm.loc = fr.loc; npc = fr.ret; s.push(v); break; }
      case 'HALT': vm.done = true; return;
    }
    vm.pc = npc;
  }
  function runVM(P) { const vm = vmNew(); while (!vm.done) vmStep(vm, P); return vm; }
  function walkT(ast) {
    const fns = {}; ast.forEach(s => { if (s.k === 'fn') fns[s.name] = s; });
    const G = new Map(), out = []; let visits = 0, err = null, depth = 0;
    const lets = (b, o) => { b.forEach(s => { if (s.k === 'let') o.add(s.name); if (s.k === 'if') { lets(s.a, o); if (s.b) lets(s.b, o); } if (s.k === 'while') lets(s.body, o); }); return o; };
    const bad = m => { throw { rt: m }; };
    function ev(e, L) {
      if (++visits > 400000) bad('step limit exceeded, is there an infinite loop?');
      switch (e.k) {
        case 'num': return e.v; case 'bool': return +e.v;
        case 'var': return L && L.names.has(e.name) ? (L.v.get(e.name) ?? 0) : (G.get(e.name) ?? 0);
        case 'neg': return -ev(e.e, L);
        case 'bin': { const a = ev(e.l, L), b = ev(e.r, L); switch (e.op) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': if (b === 0) bad('division by zero'); return Math.trunc(a / b); case '%': if (b === 0) bad('division by zero'); return a % b; case '<': return +(a < b); case '>': return +(a > b); case '<=': return +(a <= b); case '>=': return +(a >= b); case '==': return +(a === b); case '!=': return +(a !== b); } }
        case 'callx': { const f = fns[e.name]; const args = e.args.map(a => ev(a, L)); if (++depth > 150) bad('stack overflow (too many nested calls)'); const names = lets(f.body, new Set(f.params.map(q => q.name))), v = new Map(); f.params.forEach((q, i) => v.set(q.name, args[i])); const r = run(f.body, { names, v }); depth--; return r.ret ? r.v : 0; }
      }
    }
    function run(b, L) {
      for (const s of b) {
        visits++;
        if (s.k === 'let' || s.k === 'assign') { const v = ev(s.e, L); if (L && L.names.has(s.name)) L.v.set(s.name, v); else G.set(s.name, v); }
        else if (s.k === 'print') out.push(String(ev(s.e, L)));
        else if (s.k === 'call') ev(s.e, L);
        else if (s.k === 'ret') return { ret: true, v: ev(s.e, L) };
        else if (s.k === 'if') { const r = ev(s.c, L) ? run(s.a, L) : s.b ? run(s.b, L) : {}; if (r.ret) return r; }
        else if (s.k === 'while') { while (ev(s.c, L)) { const r = run(s.body, L); if (r.ret) return r; } }
      }
      return {};
    }
    try { run(ast.filter(s => s.k !== 'fn'), null); } catch (e) { if (e.rt) err = `runtime error: ${e.rt}`; else throw e; }
    return { out, visits, err };
  }
  const PREC = { '==': 1, '!=': 1, '<': 1, '>': 1, '<=': 1, '>=': 1, '+': 2, '-': 2, '*': 3, '/': 3, '%': 3 };
  function fe(e, p) { p = p || 0; if (e.k === 'num') return String(e.v); if (e.k === 'bool') return String(e.v); if (e.k === 'var') return e.name; if (e.k === 'neg') return '-' + fe(e.e, 4); if (e.k === 'callx') return e.name + '(' + e.args.map(a => fe(a)).join(', ') + ')'; const q = PREC[e.op], s = fe(e.l, q) + ' ' + e.op + ' ' + fe(e.r, q + 1); return q < p ? '(' + s + ')' : s; }
  function fmtT(ast) {
    const o = [], blk = (b, d) => b.forEach(s => stm(s, d)), ind = d => '  '.repeat(d);
    function stm(s, d) {
      if (s.k === 'let') o.push(`${ind(d)}let ${s.name} = ${fe(s.e)}`); else if (s.k === 'assign') o.push(`${ind(d)}${s.name} = ${fe(s.e)}`); else if (s.k === 'print') o.push(`${ind(d)}print(${fe(s.e)})`); else if (s.k === 'ret') o.push(`${ind(d)}return ${fe(s.e)}`); else if (s.k === 'call') o.push(ind(d) + fe(s.e));
      else if (s.k === 'if') { o.push(`${ind(d)}if ${fe(s.c)} {`); blk(s.a, d + 1); if (s.b) { o.push(`${ind(d)}} else {`); blk(s.b, d + 1); } o.push(ind(d) + '}'); }
      else if (s.k === 'while') { o.push(`${ind(d)}while ${fe(s.c)} {`); blk(s.body, d + 1); o.push(ind(d) + '}'); }
      else if (s.k === 'fn') { o.push(`${ind(d)}fn ${s.name}(${s.params.map(q => q.name).join(', ')}) {`); blk(s.body, d + 1); o.push(ind(d) + '}'); }
    }
    blk(ast, 0); return o.join('\n');
  }
  function astText(ast) {
    const o = [], row = (d, t) => o.push('  '.repeat(d) + t);
    function ex(e, d) { if (e.k === 'num') row(d, `Num ${e.v}`); else if (e.k === 'bool') row(d, `Bool ${e.v}`); else if (e.k === 'var') row(d, `Var ${e.name}`); else if (e.k === 'neg') { row(d, 'Neg'); ex(e.e, d + 1); } else if (e.k === 'bin') { row(d, `Bin ${e.op}`); ex(e.l, d + 1); ex(e.r, d + 1); } else { row(d, `Call ${e.name}`); e.args.forEach(a => ex(a, d + 1)); } }
    function st(s, d) {
      if (s.k === 'let') { row(d, `Let ${s.name}`); ex(s.e, d + 1); } else if (s.k === 'assign') { row(d, `Assign ${s.name}`); ex(s.e, d + 1); } else if (s.k === 'print') { row(d, 'Print'); ex(s.e, d + 1); } else if (s.k === 'ret') { row(d, 'Return'); ex(s.e, d + 1); } else if (s.k === 'call') ex(s.e, d);
      else if (s.k === 'if') { row(d, 'If'); row(d + 1, 'cond:'); ex(s.c, d + 2); row(d + 1, 'then:'); s.a.forEach(x => st(x, d + 2)); if (s.b) { row(d + 1, 'else:'); s.b.forEach(x => st(x, d + 2)); } }
      else if (s.k === 'while') { row(d, 'While'); row(d + 1, 'cond:'); ex(s.c, d + 2); row(d + 1, 'body:'); s.body.forEach(x => st(x, d + 2)); }
      else if (s.k === 'fn') { row(d, `Fn ${s.name}(${s.params.map(q => q.name).join(', ')})`); s.body.forEach(x => st(x, d + 1)); }
    }
    ast.forEach(s => st(s, 0)); return o.join('\n');
  }
  function build(src) {
    const L = lexT(src); if (L.err) return { toks: L.toks, err: L.err, stage: 'lex' };
    const P = parseT(L.toks); if (P.err) return { toks: L.toks, err: P.err, stage: 'parse' };
    const T = checkT(P.ast); const r = { toks: L.toks, ast: P.ast, T };
    if (T.errs.length) { r.err = T.errs[0]; r.stage = 'types'; return r; }
    r.prog = compileT(P.ast); return r;
  }
  const dis = P => P.code.map((c, i) => `${String(i).padStart(3, '0')}  ${c.op.padEnd(6)} ${c.arg == null ? '' : String(c.arg).padEnd(4)} ${c.note ? '; ' + c.note : ''}`.trimEnd());
  const TPRE = {
    fib: ['fib', 'fn fib(n) {\n  if n < 2 { return n }\n  return fib(n - 1) + fib(n - 2)\n}\nlet i = 0\nwhile i < 10 {\n  print(fib(i))\n  i = i + 1\n}'],
    sum: ['sum 1..100', 'let total = 0\nlet i = 1\nwhile i <= 100 {\n  total = total + i\n  i = i + 1\n}\nprint(total)'],
    fact: ['factorial', 'fn fact(n) {\n  let acc = 1\n  while n > 1 {\n    acc = acc * n\n    n = n - 1\n  }\n  return acc\n}\nprint(fact(5))\nprint(fact(10))'],
    bad: ['type error', 'let x = 5\nlet ok = x < 10\nprint(x + ok)'],
    syn: ['syntax error', 'let x = (1 + 2\nprint(x)'],
  };
  window.LNK.z.tiny = { lexT, parseT, checkT, compileT, runVM, walkT, fmtT, build, TPRE };

  // ---------- 1. the designer's board ----------
  const AX = [
    ['typing', 'Typing', [['static', 'static'], ['dynamic', 'dynamic']], 'typesys', 'Type Systems'],
    ['memory', 'Memory', [['gc', 'garbage collected'], ['rc', 'reference counted'], ['own', 'ownership'], ['manual', 'manual']], 'gc', 'Garbage Collection'],
    ['exec', 'Execution', [['interp', 'interpreter'], ['vm', 'bytecode VM'], ['jit', 'JIT'], ['aot', 'AOT compiled']], 'jit', 'JITs & Warm-up'],
    ['conc', 'Concurrency', [['threads', 'threads'], ['async', 'async / await'], ['csp', 'channels'], ['actors', 'actors']], 'concurrency', 'Concurrency Models'],
    ['err', 'Errors', [['exc', 'exceptions'], ['res', 'result values'], ['code', 'error codes']], 'errors', 'Errors & Results'],
  ];
  const LANGS = [
    ['Python', { typing: 'dynamic', memory: 'rc', exec: 'vm', conc: 'threads', err: 'exc' }, 5, 'Python: a bytecode VM with reference counting plus a cycle collector (a GIL in standard builds).'],
    ['JavaScript', { typing: 'dynamic', memory: 'gc', exec: 'jit', conc: 'async', err: 'exc' }, 5, 'JavaScript: JIT engines such as V8, one thread with an event loop.'],
    ['TypeScript', { typing: 'static', memory: 'gc', exec: 'jit', conc: 'async', err: 'exc' }, 5, 'TypeScript: static types checked, then erased to JavaScript.'],
    ['Java', { typing: 'static', memory: 'gc', exec: 'jit', conc: 'threads', err: 'exc' }, 5, 'Java: bytecode on the JVM, JIT-compiled, garbage collected.'],
    ['Kotlin', { typing: 'static', memory: 'gc', exec: 'jit', conc: 'async', err: 'exc' }, 4, 'Kotlin: JVM bytecode with coroutines for async code.'],
    ['Go', { typing: 'static', memory: 'gc', exec: 'aot', conc: 'csp', err: 'code' }, 4, 'Go: AOT compiled, a concurrent GC, goroutines and channels, errors as values.'],
    ['Rust', { typing: 'static', memory: 'own', exec: 'aot', conc: 'threads', err: 'res' }, 4, 'Rust: ownership instead of a GC, Result for errors, no runtime pauses.'],
    ['C', { typing: 'static', memory: 'manual', exec: 'aot', conc: 'threads', err: 'code' }, 4, 'C: manual memory, error codes, ahead-of-time compiled.'],
    ['C++', { typing: 'static', memory: 'manual', exec: 'aot', conc: 'threads', err: 'exc' }, 4, 'C++: manual memory made safer by RAII and smart pointers.'],
    ['Swift', { typing: 'static', memory: 'rc', exec: 'aot', conc: 'async', err: 'exc' }, 3, 'Swift: ARC reference counting, async/await, compiled ahead of time.'],
    ['Ruby', { typing: 'dynamic', memory: 'gc', exec: 'vm', conc: 'threads', err: 'exc' }, 4, 'Ruby: a bytecode VM with a GC.'],
    ['Erlang', { typing: 'dynamic', memory: 'gc', exec: 'vm', conc: 'actors', err: 'exc' }, 2, 'Erlang/Elixir: BEAM VM, isolated actors, "let it crash".'],
    ['Lua', { typing: 'dynamic', memory: 'gc', exec: 'vm', conc: 'async', err: 'exc' }, 3, 'Lua: a small bytecode VM, coroutines (error/pcall).'],
  ];
  const SC_ = { typing: { static: [1, 3.5, 0.5], dynamic: [0, 0, 1.5] }, memory: { gc: [0, 2, 1.5], rc: [0.5, 2, 1], own: [2, 2.5, 0], manual: [2, 0, 0] }, exec: { interp: [0, 0, 1], vm: [1, 0, 1], jit: [3, 0, 0.5], aot: [3.5, 0, 0] }, conc: { threads: [0, 0, 0], async: [0, 0.5, 0], csp: [0, 1, 0.5], actors: [0, 1.5, 0.5] }, err: { exc: [0, 0.5, 0.5], res: [0, 1.5, 0], code: [0.5, 0, 0] } };
  const clamp = v => Math.max(1, Math.min(5, v));
  function board(sel) {
    const sc = [1, 1, 1];
    Object.keys(sel).forEach(k => SC_[k][sel[k]].forEach((v, i) => sc[i] += v));
    const ranked = LANGS.map(l => [l, Object.keys(sel).filter(k => l[1][k] === sel[k]).length]).sort((a, b) => b[1] - a[1]);
    return { speed: clamp(sc[0] + 1), safety: clamp(sc[1] + 0.5), ease: clamp(sc[2] + 1.5), top: ranked.slice(0, 3), eco: ranked[0][0][2] };
  }
  const bd0 = () => ({ typing: 'static', memory: 'own', exec: 'aot', conc: 'async', err: 'res' });
  function boardScene(api) {
    const st = api.st, s = st.bd;
    const draw = () => {
      const B = board(s), bar = (n, v, c) => `<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="width:84px;font:700 12px var(--sans)">${n}</span><div class="lkz-bar" style="flex:1"><i style="width:${v * 20}%;background:${c}"></i></div><span style="font:700 12px var(--mono)">${v.toFixed(1)}</span></div>`;
      api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-cols"><div style="flex:1.25">${AX.map(([k, n, opts, id, idt]) => `<div style="margin-bottom:6px"><span class="lkz-lab" style="margin-right:8px">${n}</span>${opts.map(([v, t]) => `<button class="lkz-chipb ${s[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${t}</button>`).join('')}<a href="#/${id}" style="font-size:12px;margin-left:4px">${idt}</a></div>`).join('')}</div>
        <div><div class="lkz-lab">Nearest real languages</div>${B.top.map(([l, m]) => `<div class="lkz-q" style="margin-bottom:6px;min-height:0"><b>${l[0]}</b> <span class="lkz-c ${m >= 4 ? '' : 'm'}">${m}/5 match</span><div style="font-size:11.5px;color:var(--ink2);margin-top:2px;line-height:1.35">${l[3]}</div></div>`).join('')}</div></div>
        <div class="lkz-lab" style="margin-top:6px">Consequences (illustrative scores 1 to 5 from simple rules, not benchmarks)</div><div class="lkz-cols"><div>${bar('Speed', B.speed, ACC)}${bar('Safety', B.safety, BAD)}</div><div>${bar('Ease of use', B.ease, ON)}${bar('Ecosystem', B.eco, PUR)}</div></div></div>`;
      api.refresh();
    };
    api.stage.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { s[b.dataset.k] = b.dataset.v; draw(); } });
    draw();
  }

  // ---------- 2/3. the mini language ----------
  function tinyScene(api, tabs) {
    const st = api.st, t = st.ty, mode = tabs[0][0] === 'tok' ? 'front' : 'back';
    if (!tabs.some(x => x[0] === t[mode])) t[mode] = tabs[0][0];
    let vm = null;
    const view = () => {
      const R = st.R = build(t.src), v = api.stage.querySelector('#tview'), tab = t[mode];
      const errBox = R.err ? `<div class="lkz-out"><span class="e"><b>${R.stage === 'lex' ? 'lexer' : R.stage === 'parse' ? 'parser' : 'type checker'} error</b> at line ${R.err.line}, column ${R.err.col}: ${esc(R.err.msg)}</span></div>` : '';
      let h = '';
      if (tab === 'tok') h = `<div class="lkz-lab">${R.toks.length - 1} tokens</div><div>${R.toks.filter(x => x.t !== 'eof').map(x => `<span class="lkz-c ${x.t === 'kw' ? 'p' : x.t === 'num' ? 'm' : x.t === 'id' ? '' : 'n'}" title="line ${x.line}:${x.col}">${esc(x.v)}</span>`).join('')}</div><div class="lkz-lab" style="margin-top:6px">purple keyword · amber number · green name · grey symbol</div>${R.stage === 'lex' ? errBox : ''}`;
      else if (tab === 'ast') h = R.ast ? `<div class="lkz-lab">abstract syntax tree</div><div class="lkz-out">${esc(astText(R.ast))}</div>` : errBox;
      else if (tab === 'ty') h = !R.ast ? errBox : R.err ? errBox + `<div class="lkz-lab" style="margin-top:6px">Everything after the type checker stops here.</div>` : `<div class="lkz-lab">inferred types</div><div class="lkz-out">${Object.entries(R.T.fns).map(([n, f]) => `fn ${n}(${f.params.map(p => p + ': int').join(', ')}) -> ${f.ret === 'unit' ? '()' : 'int'}`).join('\n')}${Object.keys(R.T.fns).length ? '\n' : ''}${R.T.decls.filter(d => d.kind === 'var').map(d => `${d.name}: ${d.ty}   (line ${d.line})`).join('\n')}\n<span class="g">No type errors.</span></div>`;
      else if (tab === 'bc') h = R.prog ? `<div class="lkz-lab">${R.prog.code.length} instructions · ${R.prog.fnT.length} function${R.prog.fnT.length === 1 ? '' : 's'}</div><div class="lkz-out lkz-dis">${dis(R.prog).map(l => `<div>${esc(l)}</div>`).join('')}</div>` : errBox;
      else if (tab === 'vm') { if (!R.prog) h = errBox; else { if (!vm || vm.src !== t.src) { vm = vmNew(); vm.src = t.src; } const P = R.prog, ins = vm.done ? null : P.code[vm.pc];
        h = `<div class="lkz-cols"><div class="lkz-q"><h6>operand stack</h6>${vm.stack.map(x => `<span class="lkz-c">${x}</span>`).join('') || '<span class="lkz-lab">empty</span>'}</div><div class="lkz-q"><h6>call stack</h6>${vm.frames.map(f => `<span class="lkz-c m">${f.fn}</span>`).join('') || '<span class="lkz-lab">top level</span>'}</div><div class="lkz-q"><h6>globals</h6>${P.gn.map((n, i) => `<span class="lkz-c n">${n} = ${vm.g[i] ?? 0}</span>`).join('') || '<span class="lkz-lab">none</span>'}</div><div class="lkz-q" style="background:var(--code-bg)"><h6>output</h6>${vm.out.slice(-6).map(x => `<span class="lkz-c" style="background:none;border:0;color:var(--code-ink)">${esc(x)}</span>`).join('<br>')}</div></div><div class="lkz-out" style="margin-top:6px">${vm.err ? `<span class="e">${esc(vm.err)}</span>` : vm.done ? `<span class="g">halted after ${vm.steps} instructions</span>` : `next: <b>${ins.op}</b> ${ins.arg ?? ''}  (instruction ${vm.pc}, ${vm.steps} executed)`}</div>`; st.vm = vm; } }
      else if (tab === 'walk') { if (!R.prog) h = errBox; else { const A = walkT(R.ast), V = runVM(R.prog); h = `<div class="lkz-cols"><div class="lkz-q"><h6>tree-walking interpreter</h6>${A.out.slice(0, 12).map(x => `<span class="lkz-c">${esc(x)}</span>`).join('')}<div class="lkz-lab" style="margin-top:6px">${A.err ? '<span class="e">' + esc(A.err) + '</span>' : A.visits + ' AST nodes visited'}</div></div><div class="lkz-q"><h6>bytecode VM</h6>${V.out.slice(0, 12).map(x => `<span class="lkz-c">${esc(x)}</span>`).join('')}<div class="lkz-lab" style="margin-top:6px">${V.err ? '<span class="e">' + esc(V.err) + '</span>' : V.steps + ' instructions executed'}</div></div></div><div class="lkz-out" style="margin-top:6px">${JSON.stringify(A.out) === JSON.stringify(V.out) && !A.err === !V.err ? '<span class="g"><b>Same output.</b></span> The same program, two execution strategies. See <a href="#/interp">Interpreters</a> and <a href="#/bytecode">Bytecode</a>.' : '<span class="e">Outputs differ.</span>'}</div>`; } }
      v.innerHTML = h; api.refresh();
    };
    api.stage.innerHTML = `<div class="lkz-wrap t2"><textarea class="lkz-ta" id="tsrc" rows="9" spellcheck="false"></textarea><div id="tview"></div></div>`;
    const ta = api.stage.querySelector('#tsrc'); ta.value = t.src;
    ta.addEventListener('input', () => { t.src = ta.value; vm = null; view(); });
    const o = api.overlay(seg(Object.entries(TPRE).map(([k, v]) => [k, v[0]]), '', 'p') + seg(tabs, t[mode], 't') + (mode === 'back' ? `<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="n10">+10</button><button class="sbtn" data-a="all">Run</button><button class="sbtn" data-a="r">Reset</button>` : ''), 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.p) { t.src = TPRE[b.dataset.p][1]; ta.value = t.src; vm = null; } else if (b.dataset.t) { t[mode] = b.dataset.t; o.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); }
      else if (b.dataset.a) { const R = build(t.src); if (t.vm !== 'vm') t.vm = 'vm'; if (!vm || vm.src !== t.src) { vm = vmNew(); vm.src = t.src; } if (R.prog) { const a = b.dataset.a; if (a === 's') vmStep(vm, R.prog); else if (a === 'n10') for (let i = 0; i < 10; i++) vmStep(vm, R.prog); else if (a === 'all') while (!vm.done) vmStep(vm, R.prog); else vm = null; } t[mode] = 'vm'; o.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'vm')); }
      view(); });
    view();
  }

  // ---------- 4. versions and compatibility ----------
  const PY = { print: ['print "hi"', 'hi', 'SyntaxError: Missing parentheses in call to \'print\'. Did you mean print(...)?'], div: ['print(3 / 2)', '1', '1.5'], xr: ['print(list(xrange(3)))', '[0, 1, 2]', "NameError: name 'xrange' is not defined"] };
  const ED = { 2015: 'no keyword: allowed', 2018: 'async is a keyword: error', 2021: 'async is a keyword: error', 2024: 'async is a keyword: error' };
  const vc0 = () => ({ tab: 'py', py: 'print', v: 3, ed: 2015 });
  function vcScene(api) {
    const st = api.st, v = st.vc;
    const draw = () => {
      let h = '';
      if (v.tab === 'py') { const [code, o2, o3] = PY[v.py]; h = `<div class="lkz-lab">Snippet</div>${Object.entries(PY).map(([k, x]) => `<button class="lkz-chipb ${v.py === k ? 'on' : ''}" data-s="${k}">${esc(x[0])}</button>`).join('')}<div class="lkz-lab" style="margin-top:8px">Run it under</div>${seg([[2, 'Python 2'], [3, 'Python 3']], v.v, 'v')}<div class="lkz-out" style="margin-top:8px"><span class="${v.v === 3 && /Error/.test(o3) ? 'e' : 'g'}">${esc(v.v === 3 ? o3 : o2)}</span>\n<span class="d">${v.v === 3 ? 'real output from python3 3.12 on this machine' : 'what Python 2 printed (hand-written; Python 2 is not installed here)'}</span></div><div class="lkz-out" style="margin-top:8px">Python 3.0 shipped in December 2008 and deliberately broke compatibility. Python 2 reached end of life on 1 January 2020, over a decade later: millions of lines had to be migrated.</div>`; }
      else if (v.tab === 'go') h = `<div class="lkz-out"><b>The Go 1 compatibility promise</b>\nGo 1 was released in 2012 with a promise: programs written to the Go 1 specification should keep compiling and running with later Go 1.x releases. New things arrive as additions: for example generics were added in Go 1.18 (March 2022) without breaking existing code.</div><div class="lkz-out" style="margin-top:8px">The trade-off: some mistakes (and some awkward APIs) cannot be removed, only deprecated.</div>`;
      else h = `<div class="lkz-lab">Edition of your crate</div>${[2015, 2018, 2021, 2024].map(e => `<button class="lkz-chipb ${v.ed === e ? 'on' : ''}" data-e="${e}">${e}</button>`).join('')}<div class="lkz-out" style="margin-top:8px"><span class="d">fn main() {</span>\n    let async = 1;     <span class="d">// is "async" still a valid name?</span>\n<span class="d">}</span>\n\n<span class="${v.ed === 2015 ? 'g' : 'e'}">${v.ed === 2015 ? 'Edition 2015: compiles. async was not a keyword then.' : `Edition ${v.ed}: error, async is a reserved keyword since the 2018 edition.`}</span></div><div class="lkz-out" style="margin-top:8px">Crates of <b>different editions link together</b>: a 2015 crate can be a dependency of a 2021 crate. Each crate chooses its own edition, so old code never has to change.</div>`;
      api.stage.innerHTML = `<div class="lkz-wrap b2">${h}</div>`; api.refresh();
    };
    const o = api.overlay(seg([['py', 'Python 2 → 3'], ['go', 'Go 1 promise'], ['rs', 'Rust editions']], v.tab, 't'), 'bottom');
    o.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { v.tab = b.dataset.t; o.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(); } });
    api.stage.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) v.py = b.dataset.s; else if (b.dataset.v) v.v = +b.dataset.v; else if (b.dataset.e) v.ed = +b.dataset.e; else return; draw(); });
    draw();
  }

  // ---------- 5. tooling: formatter and language server ----------
  const LSP_SRC = 'fn area(w, h) {\n  return w*h\n}\nlet side=4\nlet a = area(side,side)\nprint( a )';
  const ls0 = () => ({ src: LSP_SRC, pos: [4, 9], req: null, resp: null, kind: 'hover' });
  function hoverT(R, line, ch) {
    const tk = R.toks.find(t => t.line - 1 === line && ch >= t.col - 1 && ch <= t.col - 1 + t.len && t.t !== 'eof'); if (!tk) return null;
    let md = null;
    if (tk.t === 'id' && R.T) { const f = R.T.fns[tk.v]; if (f) md = `fn ${tk.v}(${f.params.map(p => p + ': int').join(', ')}) -> ${f.ret === 'unit' ? '()' : 'int'}`; else { const d = R.T.decls.filter(d => d.name === tk.v && d.kind !== 'fn').pop(); if (d) md = `(${d.kind === 'param' ? 'parameter' : 'variable'}) ${tk.v}: ${d.ty}`; } }
    else if (tk.t === 'num') md = 'int literal'; else if (tk.t === 'kw') md = 'keyword `' + tk.v + '`';
    return md ? { md, range: { start: { line, character: tk.col - 1 }, end: { line, character: tk.col - 1 + tk.len } }, tk } : null;
  }
  function lspScene(api) {
    const st = api.st, l = st.ls;
    const J = o => esc(JSON.stringify(o, null, 1).replace(/\n\s*/g, ' ').replace(/\{ /g, '{').replace(/ \}/g, '}'));
    const draw = () => {
      const R = build(l.src), uri = 'file:///demo.tiny', box = (t, c) => `<div class="lkz-lab" style="margin-top:6px">${t}</div><div class="lkz-out" style="font-size:12px">${c}</div>`;
      let msgs = '';
      if (l.kind === 'hover') { const h = hoverT(R, l.pos[0], l.pos[1]); msgs = box('editor → server', J({ jsonrpc: '2.0', id: 1, method: 'textDocument/hover', params: { textDocument: { uri }, position: { line: l.pos[0], character: l.pos[1] } } })) + box('server → editor', h ? J({ jsonrpc: '2.0', id: 1, result: { contents: { kind: 'markdown', value: h.md }, range: h.range } }) : J({ jsonrpc: '2.0', id: 1, result: null })); }
      else if (l.kind === 'def') { const tk = R.toks.find(t => t.line - 1 === l.pos[0] && l.pos[1] >= t.col - 1 && l.pos[1] <= t.col - 1 + t.len && t.t === 'id'), d = tk && R.T ? R.T.decls.filter(d => d.name === tk.v).sort((a, b) => a.line - b.line)[0] : null; msgs = box('editor → server', J({ jsonrpc: '2.0', id: 2, method: 'textDocument/definition', params: { textDocument: { uri }, position: { line: l.pos[0], character: l.pos[1] } } })) + box('server → editor', d ? J({ jsonrpc: '2.0', id: 2, result: { uri, range: { start: { line: d.line - 1, character: d.col - 1 }, end: { line: d.line - 1, character: d.col - 1 + d.name.length } } } }) : J({ jsonrpc: '2.0', id: 2, result: null })); }
      else msgs = box('editor → server (the file changed)', J({ jsonrpc: '2.0', method: 'textDocument/didChange', params: { textDocument: { uri, version: 2 }, contentChanges: [{ text: '...' }] } })) + box('server → editor', R.err ? J({ jsonrpc: '2.0', method: 'textDocument/publishDiagnostics', params: { uri, diagnostics: [{ range: { start: { line: R.err.line - 1, character: R.err.col - 1 }, end: { line: R.err.line - 1, character: R.err.col } }, severity: 1, source: 'tiny', message: R.err.msg }] } }) : J({ jsonrpc: '2.0', method: 'textDocument/publishDiagnostics', params: { uri, diagnostics: [] } }));
      api.stage.querySelector('#lmsg').innerHTML = msgs; api.stage.querySelector('#lpos').textContent = `cursor: line ${l.pos[0]}, character ${l.pos[1]}`; api.refresh();
    };
    api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">A Tiny source file. Click inside it to move the cursor</div><textarea class="lkz-ta" id="lsrc" rows="7" spellcheck="false"></textarea><div class="lkz-lab" id="lpos"></div><div id="lmsg"></div></div>`;
    const ta = api.stage.querySelector('#lsrc'); ta.value = l.src;
    const mv = () => { const pre = ta.value.slice(0, ta.selectionStart).split('\n'); l.pos = [pre.length - 1, pre[pre.length - 1].length]; draw(); };
    ta.addEventListener('click', mv); ta.addEventListener('keyup', mv); ta.addEventListener('input', () => { l.src = ta.value; l.kind = 'diag'; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x.dataset.k === 'diag')); mv(); });
    const o = api.overlay(seg([['hover', 'hover'], ['def', 'go to definition'], ['diag', 'diagnostics']], l.kind, 'k') + `<button class="sbtn pri" data-a="fmt">Format document</button>`, 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { l.kind = b.dataset.k; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); draw(); } else { const R = build(l.src); if (R.ast) { l.src = ta.value = fmtT(R.ast); api.toast('Reformatted from the AST'); } else api.toast('Cannot format: fix the syntax error first'); draw(); } });
    draw();
  }

  // ---------- 6. history ----------
  const HIST = [
    ['FORTRAN', 1957, 'IBM, John Backus\'s team. The first widely used high-level language with an optimising compiler, proving compiled code could rival hand-written assembly.', [['whatis', 'What is a language?']]],
    ['LISP', 1958, 'John McCarthy. Lists, recursion, functions as values, code as data, and garbage collection: ideas that took decades to reach mainstream languages. Lexical closures came later, with Scheme in 1975.', [['gc', 'Garbage collection'], ['closures', 'Closures']]],
    ['C', 1972, 'Dennis Ritchie at Bell Labs; the language Unix was rewritten in. Close to the machine: pointers and manual memory.', [['values', 'Values & memory'], ['ownership', 'Ownership']]],
    ['Smalltalk', 1972, 'Alan Kay and colleagues at Xerox PARC (development from about 1972; Smalltalk-80 was the public release). Everything is an object, and objects send each other messages.', [['oop', 'Objects & classes']]],
    ['ML', 1973, 'Robin Milner and colleagues in Edinburgh. Static types with inference (Hindley-Milner), algebraic data types and parametric polymorphism.', [['typesys', 'Type systems'], ['generics', 'Generics']]],
    ['Python', 1991, 'Guido van Rossum. Readability first; dynamic typing and a bytecode VM. First public release in 1991.', [['bytecode', 'Bytecode & VMs']]],
    ['Java', 1995, 'Sun Microsystems (James Gosling). "Write once, run anywhere" through JVM bytecode, with garbage collection and later JIT compilers.', [['bytecode', 'Bytecode & VMs'], ['jit', 'JITs']]],
    ['JavaScript', 1995, 'Brendan Eich at Netscape, prototyped in about ten days. First-class functions and prototypes; now run by JIT engines such as V8.', [['closures', 'Closures'], ['jit', 'JITs']]],
    ['Go', 2009, 'Created at Google by Griesemer, Pike and Thompson; announced in 2009, Go 1.0 in 2012. Fast builds, goroutines and channels.', [['concurrency', 'Concurrency']]],
    ['Rust', 2015, 'Rust 1.0 appeared in May 2015 (the project began at Mozilla). Ownership and borrowing give memory safety without a garbage collector.', [['ownership', 'Ownership']]],
  ];
  const hi0 = () => ({ y: 2015, sel: 9 });
  function histSVG(h) {
    const X0 = 40, W = 600, y0 = 1950, y1 = 2020, px = y => X0 + (y - y0) / (y1 - y0) * W; let s = `<line class="lkz-ln" x1="${X0}" y1="150" x2="${X0 + W}" y2="150"/>`;
    for (let y = 1950; y <= 2020; y += 10) s += `<line x1="${px(y)}" x2="${px(y)}" y1="146" y2="154" stroke="var(--ink3)"/><text class="lkz-s" x="${px(y)}" y="172" text-anchor="middle">${y}</text>`;
    HIST.forEach(([n, y], i) => { const on = y <= h.y, ly = 130 - (i % 4) * 24 - 6, sel = i === h.sel;
      s += `<g data-id="${i}" opacity="${on ? 1 : .25}"><line x1="${px(y)}" x2="${px(y)}" y1="${ly + 4}" y2="150" stroke="${sel ? ACC : 'var(--ink3)'}" stroke-dasharray="2 3"/><circle cx="${px(y)}" cy="150" r="${sel ? 8 : 6}" fill="${sel ? ACC : on ? ON : 'var(--ink3)'}"/><text class="lkz-m" x="${px(y)}" y="${ly}" text-anchor="middle" style="${sel ? 'fill:var(--accent)' : ''}">${n}</text></g>`; });
    s += `<line x1="${px(h.y)}" x2="${px(h.y)}" y1="20" y2="150" stroke="var(--ink)" stroke-opacity=".5"/><text class="lkz-b" x="${px(h.y)}" y="16" text-anchor="middle">${h.y}</text>`;
    const [n, y, d] = HIST[h.sel], words = d.split(' '); let line = '', yy = 204; s += `<text class="lkz-b" x="20" y="${yy - 6}">${n} · ${y}</text>`;
    words.forEach(w => { if ((line + w).length > 92) { s += `<text class="lkz-t" x="20" y="${yy + 14}">${esc(line)}</text>`; yy += 16; line = ''; } line += w + ' '; }); s += `<text class="lkz-t" x="20" y="${yy + 14}">${esc(line)}</text>`;
    return SVG(680, 280, s);
  }

  // ---------- 7. DSLs ----------
  const PEOPLE = [['ana', 31, 'Pune'], ['bo', 27, 'Oslo'], ['cy', 45, 'Pune'], ['di', 19, 'Lima'], ['ed', 38, 'Oslo'], ['flo', 52, 'Lima']];
  function sqlRun(q) {
    const m = q.trim().replace(/;$/, '').match(/^select\s+(.+?)\s+from\s+people(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
    if (!m) return { err: 'expected: SELECT cols FROM people [WHERE ...] [ORDER BY col [DESC]] [LIMIT n]' };
    const cols = ['name', 'age', 'city'], sel = m[1].trim() === '*' ? cols : m[1].split(',').map(x => x.trim().toLowerCase()); if (sel.some(c => !cols.includes(c))) return { err: `unknown column in: ${m[1]} (columns: name, age, city)` };
    const plan = ['scan people (' + PEOPLE.length + ' rows)']; let rows = PEOPLE.map(r => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    if (m[2]) { const conds = m[2].split(/\s+and\s+/i).map(c => c.trim().match(/^(\w+)\s*(=|!=|<=|>=|<|>)\s*('([^']*)'|\d+)$/)); if (conds.some(c => !c || !cols.includes(c[1].toLowerCase()))) return { err: 'bad WHERE: use col op value, e.g. age > 30 AND city = \'Pune\'' };
      conds.forEach(c => { const col = c[1].toLowerCase(), v = c[4] != null ? c[4] : +c[3]; rows = rows.filter(r => ({ '=': r[col] === v, '!=': r[col] !== v, '<': r[col] < v, '>': r[col] > v, '<=': r[col] <= v, '>=': r[col] >= v }[c[2]])); }); plan.push('filter ' + m[2] + ' → ' + rows.length + ' rows'); }
    if (m[3]) { const col = m[3].toLowerCase(); if (!cols.includes(col)) return { err: 'unknown ORDER BY column ' + m[3] }; rows.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (/desc/i.test(m[4] || '') ? -1 : 1)); plan.push('sort by ' + col + (/desc/i.test(m[4] || '') ? ' desc' : '')); }
    if (m[5]) { rows = rows.slice(0, +m[5]); plan.push('limit ' + m[5]); }
    plan.push('project ' + sel.join(', ')); return { sel, rows, plan };
  }
  const SHW = 'pear\napple\nfig\napple\ncherry\nfig\napple\nbanana';
  function shRun(line) {
    let data = SHW.split('\n'); const stages = [], parts = line.split('|').map(x => x.trim());
    for (const p of parts) { const [c, ...a] = p.split(/\s+/);
      if (c === 'cat' && a[0] === 'words.txt') data = SHW.split('\n');
      else if (c === 'grep' && a[0]) { const re = a[0]; data = data.filter(x => x.includes(re)); }
      else if (c === 'sort') data = [...data].sort();
      else if (c === 'uniq') { const o = []; data.forEach(x => { if (o.length && o[o.length - 1][0] === x) o[o.length - 1][1]++; else o.push([x, 1]); }); data = o.map(([x, n]) => a.includes('-c') ? `${String(n).padStart(3)} ${x}` : x); }
      else if (c === 'head') { const n = a[0] === '-n' ? +a[1] : +String(a[0] || '-10').replace('-', ''); data = data.slice(0, n || 10); }
      else if (c === 'wc' && a.includes('-l')) data = [String(data.length)];
      else return { err: `unknown command: ${p} (try cat words.txt | grep a | sort | uniq -c | head -n 3)`, stages };
      stages.push([p, [...data]]); }
    return { stages };
  }
  const RGX = { src: '(ab)+|c[0-9]*', txt: 'ababab c123 abc zz' };
  const dl0 = () => ({ tab: 'sql', sql: "SELECT name, age FROM people WHERE age > 30 ORDER BY age DESC LIMIT 3", sh: 'cat words.txt | sort | uniq -c | sort | head -n 3', rx: RGX.src, rt: RGX.txt, n: 18, ms: null });
  function rxTokens(p) { const o = []; let i = 0; while (i < p.length) { const c = p[i]; if (c === '[') { const j = p.indexOf(']', i); o.push(['class', p.slice(i, j < 0 ? p.length : j + 1)]); i = j < 0 ? p.length : j + 1; } else if (c === '\\') { o.push(['escape', p.slice(i, i + 2)]); i += 2; } else if ('*+?'.includes(c)) { o.push(['quantifier', c]); i++; } else if ('()'.includes(c)) { o.push(['group', c]); i++; } else if (c === '|') { o.push(['alternation', c]); i++; } else if (c === '.') { o.push(['any', c]); i++; } else if ('^$'.includes(c)) { o.push(['anchor', c]); i++; } else { o.push(['literal', c]); i++; } } return o; }
  function dlScene(api) {
    const st = api.st, d = st.dl;
    const draw = (init) => {
      const hold = api.stage.querySelector('input,textarea'); let h = '';
      if (d.tab === 'sql') { const R = sqlRun(d.sql); h = `<div class="lkz-lab">A declarative language: you say WHAT, the engine picks HOW</div><input class="lkz-in" id="dq" value="${esc(d.sql)}" spellcheck="false">${R.err ? `<div class="lkz-out"><span class="e">${esc(R.err)}</span></div>` : `<div class="lkz-lab" style="margin-top:6px">query plan</div><div class="lkz-out">${R.plan.map((p, i) => (i ? '→ ' : '') + esc(p)).join('\n')}</div><table class="lkz-tbl" style="margin-top:6px"><tr>${R.sel.map(c => `<th>${c}</th>`).join('')}</tr>${R.rows.map(r => `<tr>${R.sel.map(c => `<td>${esc(r[c])}</td>`).join('')}</tr>`).join('') || '<tr><td>(no rows)</td></tr>'}</table>`}<div class="lkz-lab" style="margin-top:6px">table people(name, age, city): ana, bo, cy, di, ed, flo</div>`; }
      else if (d.tab === 'sh') { const R = shRun(d.sh); h = `<div class="lkz-lab">The shell is a language of pipelines: each | feeds one program's output to the next. words.txt: pear apple fig apple cherry fig apple banana (one per line)</div><input class="lkz-in" id="dq" value="${esc(d.sh)}" spellcheck="false">${R.err ? `<div class="lkz-out"><span class="e">${esc(R.err)}</span></div>` : ''}<div class="lkz-cols" style="flex-wrap:wrap;margin-top:6px">${R.stages.map(([p, o]) => `<div class="lkz-q" style="min-width:110px"><h6>${esc(p)}</h6>${o.slice(0, 8).map(x => `<div style="font:600 12px var(--mono);white-space:pre">${esc(x)}</div>`).join('')}</div>`).join('')}</div>`; }
      else { let rx = null, err = null; try { rx = new RegExp(d.rx, 'g'); } catch (e) { err = e.message; } const ms = d.rt && rx ? [...d.rt.matchAll(rx)].filter(m => m[0] !== '') : []; let hl = '', last = 0; ms.forEach(m => { hl += esc(d.rt.slice(last, m.index)) + `<mark style="background:var(--on);color:#2a1d00;border-radius:3px">${esc(m[0])}</mark>`; last = m.index + m[0].length; }); hl += esc(d.rt.slice(last));
        h = `<div class="lkz-lab">Regular expression (a tiny language for text patterns)</div><input class="lkz-in" id="dq" value="${esc(d.rx)}" spellcheck="false"><div class="lkz-lab" style="margin-top:6px">text to search</div><input class="lkz-in" id="dq2" value="${esc(d.rt)}" spellcheck="false">${err ? `<div class="lkz-out"><span class="e">${esc(err)}</span></div>` : `<div class="lkz-out">${hl}\n<span class="d">${ms.length} match${ms.length === 1 ? '' : 'es'} (JavaScript's own regex engine)</span></div>`}<div class="lkz-lab" style="margin-top:6px">the pattern, tokenised</div><div>${rxTokens(d.rx).map(([k, v]) => `<span class="lkz-c ${k === 'literal' ? '' : k === 'quantifier' ? 'm' : k === 'group' || k === 'alternation' ? 'p' : 'n'}" title="${k}">${esc(v)}</span>`).join('')}</div>
        <div class="lkz-lab" style="margin-top:8px">Backtracking engines can blow up: test /(a+)+$/ on n letters a then X</div><button class="sbtn" data-a="evil">Run it with n = ${d.n}</button> <input type="range" min="10" max="22" value="${d.n}" id="dn"> ${d.ms != null ? `<b>${d.ms.toFixed(1)} ms</b> (measured just now in your browser; it roughly doubles per extra letter)` : ''}`; }
      if (init || !hold || hold.tagName !== 'INPUT') api.stage.innerHTML = `<div class="lkz-wrap b2">${h}</div>`; else { const id = hold.id, pos = hold.selectionStart; api.stage.innerHTML = `<div class="lkz-wrap b2">${h}</div>`; const n = api.stage.querySelector('#' + id); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
      api.refresh();
    };
    const o = api.overlay(seg([['sql', 'SQL'], ['rx', 'regex'], ['sh', 'shell']], d.tab, 't'), 'bottom');
    o.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { d.tab = b.dataset.t; o.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(true); } });
    api.stage.addEventListener('input', e => { const t = e.target; if (t.id === 'dq') d[{ sql: 'sql', sh: 'sh', rx: 'rx' }[d.tab]] = t.value; else if (t.id === 'dq2') d.rt = t.value; else if (t.id === 'dn') { d.n = +t.value; d.ms = null; } draw(); });
    api.stage.addEventListener('click', e => { if (e.target.closest('[data-a=evil]')) { const s = 'a'.repeat(d.n) + 'X', t0 = performance.now(); /(a+)+$/.test(s); d.ms = performance.now() - t0; draw(); } });
    draw(true);
  }

  Course.register({
    id: 'design',
    state: () => ({ bd: bd0(), ty: { src: TPRE.fib[1], front: 'tok', back: 'bc' }, R: null, vm: null, vc: vc0(), ls: ls0(), hi: hi0(), dl: dl0() }),
    steps: [
      {
        title: 'The designer\'s board', tag: 'Big idea',
        body: `<p>A language is a bundle of <b>trade-offs</b>. Every lesson of this course was one choice: <a href="#/typesys">types</a>, <a href="#/gc">memory</a>, how code <a href="#/jit">runs</a>, <a href="#/concurrency">concurrency</a>, <a href="#/errors">errors</a>. Pick yours.</p>
               <p>The panel shows the real languages that made the most similar choices, and what you gave up. Start from <a href="#/whatis">what a language is</a>, <a href="#/values">values</a> and <a href="#/control">control flow</a>.</p>`,
        note: ['No free lunch', 'Safer usually costs ease or speed; faster usually costs safety or time to learn. The scores are illustrative rules, not benchmarks: real languages sit in between, and many choices (like <a href="#/oop">objects</a>, <a href="#/generics">generics</a> and <a href="#/closures">closures</a>) are separate dials too.'],
        scene: boardScene,
        code: () => ({ title: 'One idea, five dials', lines: [C('# each row is a lesson'), 'typing      static | dynamic', 'memory      GC | refcount | ownership | manual', 'execution   interpreter | bytecode VM | JIT | AOT', 'concurrency threads | async | channels | actors', 'errors      exceptions | results | codes'], hl: [] }),
        panel: st => { const B = board(st.bd); return { title: 'Your language is closest to', rows: B.top.map(([l, m]) => ({ k: l[0], v: m + '/5', hl: m === B.top[0][1] })), foot: 'Match = how many of the five choices agree with that language\'s main design.' }; },
      },
      {
        title: 'Build a language: text to tree', tag: 'Play',
        body: `<p>Let's build a real one: <b>Tiny</b>, with integers, <code>let</code>, arithmetic, <code>if</code>, <code>while</code> and functions. The <b>lexer</b> cuts text into tokens, the <b>parser</b> builds a tree, the <b>type checker</b> rejects nonsense.</p>
               <p>Edit the program and switch stages. Try the broken presets. This is the front end from the <a href="#/interp">Interpreters</a> lesson.</p>`,
        note: ['Everything here is real', 'The lexer, parser and checker are running in this page on your text. Real compilers (CPython, rustc, V8) have the same stages with far richer grammars.'],
        scene: api => tinyScene(api, [['tok', 'tokens'], ['ast', 'AST'], ['ty', 'types']]),
        code: () => ({ title: 'Tiny grammar', lines: ['program  = stmt*', 'stmt     = "let" name "=" expr', '         | name "=" expr', '         | "print" "(" expr ")"', '         | "if" expr block ["else" block]', '         | "while" expr block', '         | "fn" name "(" params ")" block', '         | "return" expr | call', 'expr     = compare', 'compare  = add (("<"|">"|"=="|...) add)?', 'add      = mul (("+"|"-") mul)*', 'mul      = unary (("*"|"/"|"%") unary)*'], hl: [] }),
        panel: st => { const R = st.R; return { title: 'Front end', rows: [{ k: 'Tokens', v: R ? R.toks.length - 1 : '-' }, { k: 'Syntax', v: R && R.ast ? 'ok' : 'error', hl: !(R && R.ast) }, { k: 'Types', v: R && R.prog ? 'ok' : R && R.ast ? 'error' : '-', hl: !!(R && R.ast && !R.prog) }], foot: 'Types: int and bool. if and while need a bool; + - * / % need ints; functions take and return int.' }; },
      },
      {
        title: 'Bytecode and the VM', tag: 'Play',
        body: `<p>Now the back end. The <b>compiler</b> flattens the tree into <b>bytecode</b> for a small <b>stack machine</b>; the VM runs one instruction at a time. Press <b>Step</b> and watch the operand stack and call stack.</p>
               <p>The <b>tree-walker</b> tab runs the same AST directly; outputs match. See <a href="#/bytecode">Bytecode &amp; VMs</a> and <a href="#/jit">JITs</a> for what real engines add.</p>`,
        note: ['Same ideas, bigger', 'CPython compiles to bytecode and runs it on a stack machine like this one. A JIT would go one step further and turn hot bytecode into machine code.'],
        scene: api => tinyScene(api, [['bc', 'bytecode'], ['vm', 'run on the VM'], ['walk', 'vs tree-walker']]),
        code: st => { const R = st.R; if (R && R.prog) return { title: 'Disassembly', lines: dis(R.prog).map(esc), hl: st.vm && !st.vm.done ? [st.vm.pc] : [] }; return { title: 'Instruction set', lines: ['PUSH n  POP', 'LOADL i  STOREL i   (locals)', 'LOADG i  STOREG i   (globals)', 'ADD SUB MUL DIV MOD NEG', 'LT GT LE GE EQ NE', 'JMP a   JZ a (jump if zero)', 'CALL f   RET', 'PRINT   HALT'], hl: [] }; },
        panel: st => { const R = st.R; return { title: 'Back end', rows: [{ k: 'Instructions', v: R && R.prog ? R.prog.code.length : '-' }, { k: 'Functions', v: R && R.prog ? R.prog.fnT.length : '-' }, { k: 'VM steps', v: st.vm ? st.vm.steps : 0, hl: true }], foot: 'Variables compile to numbered slots; if and while compile to conditional jumps (JZ) and loops to a backward JMP.' }; },
      },
      {
        title: 'Versions and compatibility', tag: 'Concept',
        body: `<p>Once people write code in your language, <b>you cannot change it freely</b>. Languages handle this differently: Python <b>broke compatibility</b> on purpose (2 to 3); Go <b>promises</b> not to break Go 1 programs; Rust uses <b>editions</b> that each crate opts into.</p>
               <p>Try a few snippets and editions below.</p>`,
        note: ['Cost', 'A breaking change costs every user a migration. The longer a language lives, the more a design mistake costs to fix, which is why designers agonise before 1.0.'],
        scene: vcScene,
        code: st => st.vc.tab === 'rs' ? { title: 'Cargo.toml', lines: ['[package]', 'name = "demo"', 'version = "0.1.0"', `edition = "${st.vc.ed}"`], hl: [3] } : st.vc.tab === 'py' ? { title: 'python3 (real)', lines: [PY[st.vc.py][0], C('# python3: ' + PY[st.vc.py][2]), C('# python2: ' + PY[st.vc.py][1])], hl: [] } : { title: 'go.mod', lines: ['module example.com/app', 'go 1.22'], hl: [] },
        panel: () => ({ title: 'Three policies', rows: [{ k: 'Python', sub: '2 → 3', v: 'break once' }, { k: 'Go', sub: 'Go 1 promise', v: 'never break' }, { k: 'Rust', sub: 'editions', v: 'opt in' }], foot: 'Rust editions are 2015, 2018, 2021 and 2024; they change syntax rules (such as new keywords) but all crates still interoperate.' }),
      },
      {
        title: 'Tooling and the language server', tag: 'Play',
        body: `<p>A language is more than a compiler. It needs a <b>specification</b>, a <b>reference implementation</b>, a <b>formatter</b>, a <b>package manager</b> (see <a href="#/modules">Modules</a>), and editor support through a <b>language server</b> speaking the Language Server Protocol (LSP).</p>
               <p>Click in the Tiny source and watch real LSP-shaped messages answered by the compiler you just built. Then format.</p>`,
        note: ['Fact', 'LSP was introduced by Microsoft (with VS Code) so one language server can serve many editors: hover, go-to-definition and diagnostics all travel as JSON-RPC messages like these.'],
        scene: lspScene,
        code: () => ({ title: 'What an LSP server does', lines: ['initialize → capabilities', 'textDocument/didChange', '  → publishDiagnostics', 'textDocument/hover', '  → type or docs at cursor', 'textDocument/definition', '  → where it was declared', 'textDocument/formatting', '  → edits from the AST'], hl: [] }),
        panel: st => ({ title: 'Real examples', rows: [{ k: 'Formatter', v: 'gofmt, rustfmt, black' }, { k: 'Package mgr', v: 'cargo, npm, pip' }, { k: 'Spec / RFCs', v: 'PEPs, Rust RFCs' }, { k: 'Cursor', v: st.ls.pos.join(':'), hl: true }], foot: 'Languages with great tooling from day one (Go and Rust are famous for it) tend to grow communities faster.' }),
      },
      {
        title: 'A short history', tag: 'Concept',
        body: `<p>Every idea in this course has a birthday. Drag the slider through time and click a dot: <b>Fortran 1957</b> to <b>Rust 2015</b>. Each language solved a problem the previous ones made painful.</p>
               <p>Dim dots have not been invented yet.</p>`,
        note: ['Pattern', 'Good ideas travel: Lisp\'s garbage collection reached Java decades later; ML\'s type inference shows up in Rust and TypeScript. New languages are mostly new combinations of old ideas.'],
        scene(api) {
          const st = api.st, h = st.hi, draw = () => { api.svg(histSVG(h)); api.refresh(); };
          const o = api.overlay(`<label class="lkz-sl">year <input type="range" min="1955" max="2020" value="${h.y}"><span>${h.y}</span></label>`, 'bottom');
          o.querySelector('input').addEventListener('input', e => { h.y = +e.target.value; o.querySelector('span').textContent = h.y; const vis = HIST.map((x, i) => [x, i]).filter(([x]) => x[1] <= h.y); if (vis.length) h.sel = vis[vis.length - 1][1]; draw(); });
          onId(api, id => { h.sel = +id; if (HIST[h.sel][1] > h.y) { h.y = HIST[h.sel][1]; o.querySelector('input').value = h.y; o.querySelector('span').textContent = h.y; } draw(); });
          draw();
        },
        code: st => { const x = HIST[st.hi.sel]; return { title: x[0] + ' (' + x[1] + ')', lines: ['FORTRAN  1957  compilers', 'LISP     1958  GC, functions as values', 'C        1972  pointers, Unix', 'Smalltalk 1972  objects', 'ML       1973  type inference', 'Python   1991  readability', 'Java     1995  JVM, bytecode', 'JavaScript 1995  first-class functions', 'Go       2009  goroutines', 'Rust     2015  ownership'], hl: [st.hi.sel] }; },
        panel: st => ({ title: 'Go back to the lesson', rows: HIST[st.hi.sel][3].map(([id, t]) => ({ k: t, v: id })), foot: HIST[st.hi.sel][3].map(([id, t]) => `<a href="#/${id}">${t}</a>`).join(' · ') }),
      },
      {
        title: 'DSLs: SQL, regex and the shell', tag: 'Deep dive',
        body: `<p>Not every language is general purpose. <b>SQL</b>, <b>regular expressions</b> and the <b>shell</b> are <b>domain-specific languages</b>, each with a grammar, a parser and an execution model. The same front-end ideas apply, from tokens to plan.</p>
               <p>Edit each below. Language workbenches and parser generators exist to make building such little languages cheap.</p>`,
        note: ['Careful', 'Regex engines that backtrack (JavaScript, Python, Java, PCRE) can take exponential time on nasty patterns; Go\'s regexp and Rust\'s regex crate avoid it by design, at the cost of some features.'],
        scene: dlScene,
        code: st => st.dl.tab === 'sql' ? { title: 'SQL', lines: ['SELECT name, age', 'FROM people', 'WHERE age > 30', 'ORDER BY age DESC', 'LIMIT 3;', C('-- a declarative query: the engine chooses a plan')], hl: [] } : st.dl.tab === 'sh' ? { title: 'Shell', lines: ['cat words.txt |', '  sort |', '  uniq -c |', '  sort |', '  head -n 3', C('# a pipeline is function composition on text')], hl: [] } : { title: 'Regex', lines: ['(ab)+|c[0-9]*', C('# group, repeat, alternation, class'), C('# compiled to an automaton or a backtracker')], hl: [] },
        panel: () => ({ title: 'Three little languages', rows: [{ k: 'SQL', sub: 'declarative', v: 'query planner' }, { k: 'regex', sub: 'patterns', v: 'automaton' }, { k: 'shell', sub: 'pipelines', v: 'processes' }], foot: 'Embedded DSLs live inside a host language (query builders, test frameworks); external DSLs, like these, have their own parser.' }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The capstone check: designing and building languages.</p>`,
        scene(api) { boardScene(api); },
        quiz: [
          { q: 'In the Tiny compiler, which stage turns tokens into a tree?', o: ['The lexer', 'The parser', 'The VM', 'The formatter'], a: 1, why: 'The lexer makes tokens from characters; the parser builds the AST from the tokens.' },
          { q: 'Rust handles backwards compatibility with...', o: ['A permanent freeze', 'Editions each crate opts into', 'One big breaking release', 'No stability promise'], a: 1, why: 'Editions can change syntax rules, and crates of different editions still link together.' },
          { q: 'Which is true of regular expressions?', o: ['They are not a language', 'They have a grammar and are executed by an automaton or backtracker', 'They are always linear time', 'They only exist in Perl'], a: 1, why: 'Regex is a little language; backtracking engines can be exponential on bad patterns.' },
        ],
      },
    ],
  });
})();
