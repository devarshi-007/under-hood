// ── Mini: the course's shared toy language (lexer, parser, tree drawing) ──
// Guarded so every compilers lesson can carry a copy, whatever the load order.
window.MiniCC = window.MiniCC || (() => {
  const KW = ['let', 'fn', 'if', 'else', 'while', 'return', 'print', 'true', 'false'];
  const KWS = new Set(KW);
  const OP2 = ['<=', '>=', '==', '!='];
  const OPC = '+-*/<>=', PUNC = '(){},;:';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // lexer. opt.munch === false: never join two-char operators. opt.keep: also return ws/comment tokens.
  function lex(src, opt = {}) {
    const out = [], errors = []; let i = 0, line = 1, col = 1;
    const adv = n => { for (let k = 0; k < n; k++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
    while (i < src.length) {
      const c = src[i], s = i, L = line, C = col; let k, v;
      if (/\s/.test(c)) { let j = i; while (j < src.length && /\s/.test(src[j])) j++; k = 'ws'; v = src.slice(i, j); }
      else if (c === '/' && src[i + 1] === '/') { let j = i; while (j < src.length && src[j] !== '\n') j++; k = 'comment'; v = src.slice(i, j); }
      else if (/[A-Za-z_]/.test(c)) { let j = i; while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++; v = src.slice(i, j); k = KWS.has(v) ? 'kw' : 'id'; }
      else if (/[0-9]/.test(c)) { let j = i; while (j < src.length && /[0-9]/.test(src[j])) j++; v = src.slice(i, j); k = 'int';
        if (/[A-Za-z_]/.test(src[j] || '')) { let e = j; while (e < src.length && /[A-Za-z0-9_]/.test(src[e])) e++; v = src.slice(i, e); k = 'err'; errors.push({ msg: `bad number '${v}'`, line: L, col: C }); } }
      else if (opt.munch !== false && OP2.includes(src.substr(i, 2))) { k = 'op'; v = src.substr(i, 2); }
      else if (OPC.includes(c)) { k = 'op'; v = c; }
      else if (PUNC.includes(c)) { k = 'punct'; v = c; }
      else { k = 'err'; v = c; errors.push({ msg: `unexpected character '${c}'`, line: L, col: C }); }
      adv(v.length);
      if (opt.keep || (k !== 'ws' && k !== 'comment')) out.push({ k, v, line: L, col: C, s, e: i });
    }
    out.push({ k: 'eof', v: '', line, col, s: i, e: i });
    return { tokens: out, errors };
  }
  const KIND = { kw: 'KEYWORD', id: 'IDENT', int: 'INT', op: 'OP', punct: 'PUNCT', ws: 'SPACE', comment: 'COMMENT', err: 'ERROR', eof: 'EOF' };

  // recursive-descent parser. trace(ev) receives {ev:'enter'|'exit'|'eat'|'error', fn, tok, node}
  function parser(src, opt = {}) {
    const { tokens, errors: lexErrors } = lex(src);
    const toks = tokens.filter(t => t.k !== 'err');
    let p = 0; const tr = opt.trace || (() => {}), errors = [];
    const peek = () => toks[p], at = v => toks[p].v === v && (toks[p].k === 'op' || toks[p].k === 'punct' || toks[p].k === 'kw');
    const fail = (msg, t = toks[p]) => { const e = new Error(msg); e.tok = t; e.mcc = 1; tr({ ev: 'error', msg, tok: t }); throw e; };
    const desc = t => t.k === 'eof' ? 'end of input' : `'${t.v}'`;
    const eat = (v, what) => { const t = toks[p]; if (v != null && !at(v)) fail(`expected '${v}'${what ? ' ' + what : ''} but found ${desc(t)}`); tr({ ev: 'eat', tok: t }); p++; return t; };
    const wrap = (fn, f) => (...a) => { tr({ ev: 'enter', fn, tok: toks[p] }); const n = f(...a); tr({ ev: 'exit', fn, node: n }); return n; };
    const binLevel = (name, ops, next) => wrap(name, () => {
      let l = next();
      while (toks[p].k === 'op' && ops.includes(toks[p].v)) { const op = eat().v; const r = next(); l = { t: 'bin', op, l, r }; tr({ ev: 'build', node: l }); }
      return l;
    });
    const parseFactor = wrap('parseFactor', () => {
      const t = peek();
      if (t.k === 'int') { eat(); return { t: 'num', v: +t.v }; }
      if (t.k === 'kw' && (t.v === 'true' || t.v === 'false')) { eat(); return { t: 'bool', v: t.v === 'true' }; }
      if (t.k === 'id') {
        eat();
        if (at('(')) { eat('('); const args = []; if (!at(')')) { args.push(parseCompare()); while (at(',')) { eat(','); args.push(parseCompare()); } } eat(')', 'to close the call'); return { t: 'call', n: t.v, args }; }
        return { t: 'var', n: t.v };
      }
      if (at('(')) { eat('('); const e = parseCompare(); eat(')', 'to close the bracket'); return e; }
      if (at('-')) { eat(); return { t: 'neg', e: parseFactor() }; }
      return fail(`expected a number, name or '(' but found ${desc(t)}`);
    });
    const parseTerm = binLevel('parseTerm', ['*', '/'], parseFactor);
    const parseExpr = binLevel('parseExpr', ['+', '-'], parseTerm);
    const parseCompare = binLevel('parseCompare', ['<', '>', '<=', '>=', '==', '!='], parseExpr);
    const parseType = () => { const t = peek(); if (t.k === 'id' && (t.v === 'int' || t.v === 'bool')) { eat(); return t.v; } return fail(`expected a type (int or bool) but found ${desc(t)}`); };
    const parseBlock = wrap('parseBlock', () => { eat('{'); const b = []; while (!at('}') && peek().k !== 'eof') b.push(parseStmt()); eat('}', 'to close the block'); return { t: 'block', b }; });
    const parseStmt = wrap('parseStmt', () => {
      const t = peek();
      if (at('let')) { eat(); const n = peek(); if (n.k !== 'id') fail(`expected a name after 'let' but found ${desc(n)}`); eat(); let ty = null; if (at(':')) { eat(); ty = parseType(); } eat('=', 'in let'); const e = parseCompare(); eat(';', 'after let'); return { t: 'let', n: n.v, ty, e }; }
      if (at('if')) { eat(); eat('(', "after 'if'"); const c = parseCompare(); eat(')', 'after the condition'); const th = parseBlock(); let el = null; if (at('else')) { eat(); el = parseBlock(); } return { t: 'if', c, th, el }; }
      if (at('while')) { eat(); eat('(', "after 'while'"); const c = parseCompare(); eat(')', 'after the condition'); return { t: 'while', c, b: parseBlock() }; }
      if (at('print')) { eat(); eat('(', "after 'print'"); const e = parseCompare(); eat(')'); eat(';', 'after print(...)'); return { t: 'print', e }; }
      if (at('return')) { eat(); const e = parseCompare(); eat(';', 'after return'); return { t: 'return', e }; }
      if (at('fn')) {
        eat(); const n = peek(); if (n.k !== 'id') fail(`expected a function name but found ${desc(n)}`); eat(); eat('(');
        const params = []; if (!at(')')) { do { if (params.length) eat(','); const pn = peek(); if (pn.k !== 'id') fail(`expected a parameter name but found ${desc(pn)}`); eat(); eat(':', 'after parameter'); params.push({ n: pn.v, ty: parseType() }); } while (at(',')); }
        eat(')'); let ret = null; if (at(':')) { eat(); ret = parseType(); } return { t: 'fn', n: n.v, params, ret, body: parseBlock() };
      }
      if (at('{')) return parseBlock();
      if (t.k === 'id' && toks[p + 1].v === '=' && toks[p + 1].k === 'op') { eat(); eat('='); const e = parseCompare(); eat(';', 'after assignment'); return { t: 'assign', n: t.v, e }; }
      const e = parseCompare(); eat(';', 'after expression'); return { t: 'expr', e };
    });
    const SYNC = new Set(['let', 'if', 'while', 'print', 'return', 'fn']);
    function program() {
      const b = [];
      while (peek().k !== 'eof') {
        const st0 = p;
        try { b.push(parseStmt()); }
        catch (e) {
          if (!e.mcc) throw e; errors.push({ msg: e.message, tok: e.tok, from: p });
          if (!opt.recover) break;
          // panic mode: skip to just after ';' or '}', or to a statement keyword
          const start = p; if ((p === st0 || !(peek().k === 'kw' && SYNC.has(peek().v))) && p < toks.length - 1) p++;
          while (peek().k !== 'eof' && !(peek().k === 'kw' && SYNC.has(peek().v))) { const v = peek().v; p++; if (v === ';' || v === '}') break; }
          errors[errors.length - 1].skip = [start, p];
        }
      }
      return { t: 'program', b };
    }
    function expression() { const e = parseCompare(); if (peek().k !== 'eof') fail(`unexpected ${desc(peek())} after the expression`); return e; }
    return { toks, lexErrors, errors, program, expression, pos: () => p };
  }
  function parse(src, kind = 'expr', opt = {}) {
    const P = parser(src, opt); let ast = null, err = null;
    if (P.lexErrors.length) return { ast, err: { msg: P.lexErrors[0].msg, line: P.lexErrors[0].line, col: P.lexErrors[0].col, lex: 1 }, toks: P.toks };
    try { ast = kind === 'expr' ? P.expression() : P.program(); } catch (e) { if (!e.mcc) throw e; err = { msg: e.message, line: e.tok.line, col: e.tok.col, tok: e.tok }; }
    if (!err && P.errors.length) { const e = P.errors[0]; err = { msg: e.msg, line: e.tok.line, col: e.tok.col, tok: e.tok }; }
    return { ast, err, toks: P.toks, errors: P.errors };
  }

  // AST → generic display tree {label, kids, cls}
  function astTree(n) {
    if (!n) return { label: '∅', kids: [] };
    switch (n.t) {
      case 'num': return { label: String(n.v), kids: [], cls: 'lit' };
      case 'bool': return { label: String(n.v), kids: [], cls: 'lit' };
      case 'var': return { label: n.n, kids: [], cls: 'var' };
      case 'bin': return { label: n.op, kids: [astTree(n.l), astTree(n.r)], cls: 'op' };
      case 'neg': return { label: 'neg', kids: [astTree(n.e)], cls: 'op' };
      case 'call': return { label: n.n + '()', kids: n.args.map(astTree), cls: 'st' };
      case 'let': return { label: 'let ' + n.n + (n.ty ? ': ' + n.ty : ''), kids: [astTree(n.e)], cls: 'st' };
      case 'assign': return { label: n.n + ' =', kids: [astTree(n.e)], cls: 'st' };
      case 'if': return { label: 'if', kids: [astTree(n.c), astTree(n.th)].concat(n.el ? [astTree(n.el)] : []), cls: 'st' };
      case 'while': return { label: 'while', kids: [astTree(n.c), astTree(n.b)], cls: 'st' };
      case 'print': return { label: 'print', kids: [astTree(n.e)], cls: 'st' };
      case 'return': return { label: 'return', kids: [astTree(n.e)], cls: 'st' };
      case 'expr': return astTree(n.e);
      case 'block': return { label: '{ }', kids: n.b.map(astTree), cls: 'blk' };
      case 'fn': return { label: 'fn ' + n.n + '(' + n.params.map(q => q.n).join(',') + ')', kids: [astTree(n.body)], cls: 'st' };
      case 'program': return { label: 'program', kids: n.b.map(astTree), cls: 'blk' };
    }
    return { label: '?', kids: [] };
  }
  // tidy-ish layout: leaves get consecutive slots, parents sit over their children
  function layout(root, o = {}) {
    const dx = o.dx || 62, dy = o.dy || 62; let slot = 0, maxD = 0; const nodes = [];
    const walk = (n, d) => {
      n.d = d; maxD = Math.max(maxD, d);
      if (!n.kids || !n.kids.length) { n.x = slot * dx; slot += Math.max(1, (n.w || 1)); }
      else { n.kids.forEach(k => walk(k, d + 1)); n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2; }
      n.y = d * dy; nodes.push(n);
    };
    walk(root, 0);
    return { nodes, w: Math.max(0, (slot - 1) * dx), h: maxD * dy };
  }
  // draw a tree as flat svg content (no <svg> wrapper). Returns {s, w, h}
  function treeSVG(root, o = {}) {
    const L = layout(root, o), ox = o.x || 0, oy = o.y || 0; let s = '';
    const nw = n => Math.max(30, String(n.label).length * 8 + 16);
    L.nodes.forEach(n => (n.kids || []).forEach(k => s += `<line class="mcc-edge ${k.ecls || ''}" x1="${ox + n.x}" y1="${oy + n.y}" x2="${ox + k.x}" y2="${oy + k.y}"/>`));
    L.nodes.forEach(n => { const w = nw(n);
      s += `<g class="mcc-node ${n.cls || ''}" ${n.id != null ? `data-id="${n.id}"` : ''}><rect x="${ox + n.x - w / 2}" y="${oy + n.y - 14}" width="${w}" height="28" rx="8"/><text x="${ox + n.x}" y="${oy + n.y + 1}" text-anchor="middle" dominant-baseline="central">${esc(n.label)}</text></g>`; });
    return { s, w: L.w, h: L.h, nodes: L.nodes };
  }
  const svgWrap = (w, h, s, cls = '') => `<svg class="scene ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  // a tree scaled to fit a box
  function fitTree(root, W, H, o = {}) {
    const t = treeSVG(root, Object.assign({ x: 0, y: 0 }, o));
    const pT = o.padT != null ? o.padT : 64, pB = o.padB != null ? o.padB : 84, tw = t.w + 160, th = t.h + pT + pB + 30;
    const vw = Math.max(W * 0.6, tw), vh = Math.max(H * 0.6, th, vw * H / W * 0.8);
    const ox = (vw - t.w) / 2, oy = pT + 15 + Math.max(0, (vh - th) / 2);
    return svgWrap(vw, vh, (o.pre || '') + `<g transform="translate(${ox},${oy})">${t.s}</g>` + (typeof o.post === 'function' ? o.post(vw, vh, ox, oy) : (o.post || '')), o.cls || '');
  }
  function tokHTML(t, extra = '') { return `<span class="mcc-tok mcc-${t.k} ${extra}">${t.k === 'ws' ? esc(t.v).replace(/ /g, '·').replace(/\n/g, '↵') : esc(t.v)}</span>`; }
  // syntax-coloured Mini code for the code panel
  function colour(line) {
    return lex(line, { keep: true }).tokens.map(t => t.k === 'kw' ? `<span class="k">${esc(t.v)}</span>` : t.k === 'int' ? `<span class="n">${esc(t.v)}</span>` : t.k === 'comment' ? `<span class="c">${esc(t.v)}</span>` : esc(t.v)).join('');
  }

  const css = document.createElement('style');
  css.textContent = `
    .mcc-tok{display:inline-block;font:700 14px var(--mono);padding:3px 7px;border-radius:7px;margin:2px;border:1.5px solid transparent;white-space:pre}
    .mcc-kw{background:#ece4ff;color:#5b34c9;border-color:#c9b6ff} .mcc-id{background:var(--accent-soft);color:var(--accent-ink);border-color:color-mix(in srgb,var(--accent) 40%,transparent)}
    .mcc-int{background:var(--on-soft);color:#8a5600;border-color:color-mix(in srgb,var(--on) 45%,transparent)} .mcc-op{background:#ffe3e1;color:#b2302b;border-color:#f5b9b5}
    .mcc-punct{background:var(--panel2);color:var(--ink2);border-color:var(--line)} .mcc-comment{background:transparent;color:var(--ink3);font-style:italic;border:1.5px dashed var(--line)}
    .mcc-ws{background:transparent;color:var(--ink3);border:1.5px dashed var(--line)} .mcc-err{background:var(--bad);color:#fff} .mcc-eof{background:var(--ink);color:var(--panel)}
    :root[data-theme=dark] .mcc-kw{background:#2c2346;color:#c4b0ff;border-color:#4b3a80} :root[data-theme=dark] .mcc-op{background:#3c2020;color:#ff9b95;border-color:#6b3030}
    :root[data-theme=dark] .mcc-int{color:var(--on)}
    svg .mcc-edge{stroke:var(--ink3);stroke-width:2} svg .mcc-edge.hot{stroke:var(--on);stroke-width:3}
    svg .mcc-node rect{fill:var(--panel);stroke:var(--ink);stroke-width:1.6} svg .mcc-node text{fill:var(--ink);font:700 13px var(--mono)}
    svg .mcc-node.op rect{fill:#ffe3e1;stroke:#b2302b} svg .mcc-node.lit rect{fill:var(--on-soft);stroke:#c68400} svg .mcc-node.var rect{fill:var(--accent-soft);stroke:var(--accent)}
    svg .mcc-node.st rect{fill:#ece4ff;stroke:#5b34c9} svg .mcc-node.blk rect{fill:var(--panel2);stroke:var(--ink3)}
    svg .mcc-node.nt rect{fill:var(--panel2);stroke:var(--ink2);stroke-dasharray:4 3} svg .mcc-node.nt text{fill:var(--ink2);font-style:italic}
    svg .mcc-node.hot rect{fill:var(--on);stroke:var(--ink)} svg .mcc-node.hot text{fill:#2a1d00}
    svg .mcc-node.new{animation:mccpop .4s cubic-bezier(.2,1.6,.4,1)} @keyframes mccpop{from{opacity:0;transform:translateY(-8px)}}
    svg .mcc-node[data-id]{cursor:pointer} svg .mcc-node[data-id]:hover rect{stroke:var(--accent);stroke-width:2.6}
    :root[data-theme=dark] svg .mcc-node.op rect{fill:#3c2020;stroke:#ff8a84} :root[data-theme=dark] svg .mcc-node.st rect{fill:#2c2346;stroke:#a58bff} :root[data-theme=dark] svg .mcc-node.lit rect{stroke:var(--on)}
    svg .mcc-t{fill:var(--ink);font:600 13px var(--sans)} svg .mcc-s{fill:var(--ink2);font:600 11px var(--mono);letter-spacing:.06em} svg .mcc-m{fill:var(--ink);font:700 13px var(--mono)}
    svg .mcc-b{fill:var(--ink);font:800 15px var(--sans)}
    .mcc-cap{position:absolute;left:50%;transform:translateX(-50%);max-width:92%;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:7px 14px;font-size:13.5px;box-shadow:0 2px 0 var(--line);text-align:center;z-index:1;pointer-events:none}
    .mcc-ta{font:600 14px/1.5 var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;outline:none;resize:none}
    .mcc-ta:focus{border-color:var(--accent)}
    .mcc-sel{font:700 13px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px}`;
  document.head.appendChild(css);
  return { KW, KWS, KIND, lex, parser, parse, astTree, layout, treeSVG, fitTree, svgWrap, tokHTML, colour, esc };
})();

// Lesson · What a Compiler Does
(() => {
  const M = window.MiniCC, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .box.ovact .ft{fill:var(--on)} svg .box.ovbad .ft{fill:var(--bad)} svg .box.ovdone .ft{fill:var(--accent-soft)}
    svg .box.ovpk .ft{fill:var(--on)} svg .box.ovpk .fl{fill:#b36f00} svg .box.ovpk .fr{fill:#d98a00}
    svg .box.ovdim{opacity:.35} svg .box.ovlang .ft{fill:#ece4ff} svg .box.ovtgt .ft{fill:var(--accent-soft)}
    :root[data-theme=dark] svg .box.ovlang .ft{fill:#2c2346}
    svg polyline.ovw{fill:none;stroke:var(--ink3);stroke-width:2.5;stroke-linecap:round} svg polyline.ovw.on{stroke:var(--on);stroke-width:3}
    .ov-row{display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:4px 6px 4px 12px;font:700 14px var(--mono)}
    .ov-row input{font:700 15px var(--mono);border:none;outline:none;background:var(--panel2);color:var(--ink);border-radius:7px;padding:5px 8px;width:220px}
    .ov-bar{display:inline-block;height:10px;border-radius:5px;background:var(--accent);vertical-align:middle} .ov-bar.slow{background:var(--on)}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });

  // ───────── the whole toy compiler: fn f(a: int, b: int): int { return EXPR; } ─────────
  const wrapSrc = e => `fn f(a: int, b: int): int {\n  return ${e};\n}`;
  const i32 = v => v | 0;
  function typeOf(n, errs) {
    switch (n.t) {
      case 'num': return 'int'; case 'bool': return 'bool';
      case 'var': if (n.n === 'a' || n.n === 'b') return 'int'; errs.push(`unknown name '${n.n}' (only a and b exist here)`); return 'int';
      case 'neg': if (typeOf(n.e, errs) !== 'int') errs.push(`'-' needs an int`); return 'int';
      case 'call': errs.push(`unknown function '${n.n}'`); return 'int';
      case 'bin': {
        const l = typeOf(n.l, errs), r = typeOf(n.r, errs);
        if (['+', '-', '*', '/', '<', '>', '<=', '>='].includes(n.op) && (l !== 'int' || r !== 'int')) errs.push(`'${n.op}' needs two ints, got ${l} ${n.op} ${r}`);
        if (['==', '!='].includes(n.op) && l !== r) errs.push(`can't compare ${l} with ${r}`);
        return ['+', '-', '*', '/'].includes(n.op) ? 'int' : 'bool';
      }
    }
    return 'int';
  }
  const opnd = o => o.k === 'c' ? String(o.v) : o.n;
  function irGen(e) {
    const code = []; let k = 0;
    const g = n => {
      if (n.t === 'num') return { k: 'c', v: n.v };
      if (n.t === 'var') return { k: 'p', n: n.n };
      if (n.t === 'neg') { const x = g(n.e), d = 't' + (++k); code.push({ d, op: '-', x: { k: 'c', v: 0 }, y: x }); return { k: 't', n: d }; }
      const x = g(n.l), y = g(n.r), d = 't' + (++k); code.push({ d, op: n.op, x, y }); return { k: 't', n: d };
    };
    const ret = g(e); return { code, ret };
  }
  function fold(op, a, b) { return op === '+' ? i32(a + b) : op === '-' ? i32(a - b) : op === '*' ? Math.imul(a, b) : b === 0 ? null : i32(a / b); }
  function optimise(ir) {
    const sub = {}, code = [], notes = [];
    const S = o => o.k === 't' && sub[o.n] ? sub[o.n] : o;
    ir.code.forEach(ins => {
      const x = S(ins.x), y = S(ins.y), c0 = o => o.k === 'c' && o.v === 0, c1 = o => o.k === 'c' && o.v === 1;
      if (x.k === 'c' && y.k === 'c' && fold(ins.op, x.v, y.v) !== null) { sub[ins.d] = { k: 'c', v: fold(ins.op, x.v, y.v) }; notes.push(`fold ${x.v} ${ins.op} ${y.v} → ${sub[ins.d].v}`); return; }
      if (ins.op === '+' && c0(y)) { sub[ins.d] = x; notes.push(`${opnd(x)} + 0 → ${opnd(x)}`); return; }
      if (ins.op === '+' && c0(x)) { sub[ins.d] = y; notes.push(`0 + ${opnd(y)} → ${opnd(y)}`); return; }
      if (ins.op === '-' && c0(y)) { sub[ins.d] = x; notes.push(`${opnd(x)} - 0 → ${opnd(x)}`); return; }
      if ((ins.op === '*' || ins.op === '/') && c1(y)) { sub[ins.d] = x; notes.push(`${opnd(x)} ${ins.op} 1 → ${opnd(x)}`); return; }
      if (ins.op === '*' && c1(x)) { sub[ins.d] = y; notes.push(`1 * ${opnd(y)} → ${opnd(y)}`); return; }
      if (ins.op === '*' && (c0(x) || c0(y))) { sub[ins.d] = { k: 'c', v: 0 }; notes.push(`× 0 → 0`); return; }
      code.push({ d: ins.d, op: ins.op, x, y });
    });
    return { code, ret: S(ir.ret), notes };
  }
  const RN = { eax: 0, ecx: 1, edx: 2, esi: 6, edi: 7 }, PREG = { a: 'edi', b: 'esi' };
  const le32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  const imm8 = v => v >= -128 && v <= 127;
  function enc(ins) {
    const [op, d, s, im] = ins, M3 = (r, m) => 0xC0 | (RN[r] << 3) | RN[m];
    if (op === 'ret') return [0xC3];
    if (op === 'mov') return typeof s === 'number' ? [0xB8 + RN[d], ...le32(s)] : [0x89, M3(s, d)];
    if (op === 'add' || op === 'sub') {
      if (typeof s === 'number') { const ext = op === 'add' ? 0 : 5; if (imm8(s)) return [0x83, 0xC0 | (ext << 3) | RN[d], s & 255]; if (d === 'eax') return [op === 'add' ? 0x05 : 0x2D, ...le32(s)]; return [0x81, 0xC0 | (ext << 3) | RN[d], ...le32(s)]; }
      return [op === 'add' ? 0x01 : 0x29, M3(s, d)];
    }
    if (op === 'imul') { if (im != null) return imm8(im) ? [0x6B, M3(d, s), im & 255] : [0x69, M3(d, s), ...le32(im)]; return [0x0F, 0xAF, M3(d, s)]; }
    return [];
  }
  function codegen(opt) {
    const last = {}; opt.code.forEach((ins, i) => [ins.x, ins.y].forEach(o => { if (o.k === 't') last[o.n] = i; }));
    if (opt.ret.k === 't') last[opt.ret.n] = 1e9;
    const free = ['eax', 'ecx', 'edx'], reg = {}, out = [];
    const src = o => o.k === 'c' ? o.v : o.k === 'p' ? PREG[o.n] : reg[o.n];
    const take = () => { if (!free.length) throw new Error('needs more than 3 scratch registers: too big for this toy back end'); return free.shift(); };
    const give = r => { if (!free.includes(r)) free.unshift(r); };
    for (let i = 0; i < opt.code.length; i++) {
      let { d, op, x, y } = opt.code[i];
      if (op === '/') throw new Error('division needs the idiv dance (rdx:rax): left out of this toy back end');
      const dies = o => o.k === 't' && last[o.n] === i;
      if ((op === '+' || op === '*') && !dies(x) && dies(y)) [x, y] = [y, x];
      if ((op === '+' || op === '*') && x.k === 'c' && y.k !== 'c') [x, y] = [y, x];
      let R;
      if (dies(x)) R = reg[x.n];
      else if (op === '*' && y.k === 'c' && x.k !== 'c') { R = take(); out.push(['imul', R, src(x), y.v]); reg[d] = R; if (dies(y)) give(reg[y.n]); continue; }
      else { R = take(); out.push(['mov', R, src(x)]); }
      const ys = src(y);
      if (op === '*') out.push(typeof ys === 'number' ? ['imul', R, R, ys] : ['imul', R, ys]);
      else out.push([op === '+' ? 'add' : 'sub', R, ys]);
      if (dies(y)) give(reg[y.n]);
      reg[d] = R;
    }
    const r = src(opt.ret);
    if (r !== 'eax') out.push(['mov', 'eax', r]);
    out.push(['ret']);
    return out;
  }
  const asmText = i => i[0] === 'ret' ? 'ret' : i[0] + ' ' + i.slice(1).filter(v => v != null).join(', ');
  const hex2 = b => b.toString(16).toUpperCase().padStart(2, '0');

  // run every stage; stop at the first failure
  function compile(expr) {
    const src = wrapSrc(expr), R = { src, expr, fail: -1 };
    const L = M.lex(src); R.tokens = L.tokens;
    if (L.errors.length) { R.fail = 1; R.err = `${L.errors[0].line}:${L.errors[0].col}: lexical error: ${L.errors[0].msg}`; return R; }
    const P = M.parse(src, 'prog');
    if (P.err) { R.fail = 2; R.err = `${P.err.line}:${P.err.col}: syntax error: ${P.err.msg}`; return R; }
    R.ast = P.ast; const fn = P.ast.b[0];
    const ret = fn && fn.t === 'fn' && fn.body.b.length === 1 && fn.body.b[0].t === 'return' ? fn.body.b[0].e : null;
    if (!ret) { R.fail = 2; R.err = 'syntax error: keep the shape  return <expression>;'; return R; }
    R.expr_ast = ret;
    const errs = [], ty = typeOf(ret, errs);
    if (!errs.length && ty !== 'int') errs.push(`f returns int, but this expression is ${ty}`);
    if (errs.length) { R.fail = 3; R.err = 'type error: ' + errs[0]; return R; }
    R.ir = irGen(ret); R.opt = optimise(R.ir);
    try { R.asm = codegen(R.opt); } catch (e) { R.fail = 6; R.err = 'back end: ' + e.message; return R; }
    R.bytes = R.asm.map(enc);
    return R;
  }
  const ST = [
    ['SOURCE', 'Source code', 'Plain text: just characters in a file.'],
    ['LEXER', 'Tokens', 'The <b>lexer</b> chops characters into words called <b>tokens</b>.'],
    ['PARSER', 'Syntax tree', 'The <b>parser</b> arranges tokens into a tree that shows the structure.'],
    ['TYPES', 'Checked tree', 'The <b>type checker</b> makes sure every operation makes sense.'],
    ['IR GEN', 'IR', 'The tree is flattened into simple <b>three-address</b> steps (IR).'],
    ['OPTIMISE', 'Optimised IR', 'The <b>optimiser</b> does work now so the program does less later.'],
    ['CODEGEN', 'x86-64 asm', '<b>Code generation</b> picks real CPU instructions and registers.'],
    ['ASSEMBLE', 'Machine code', 'The <b>assembler</b> encodes each instruction as bytes the CPU runs.'],
  ];
  function artifact(R, k) {
    const c = s => `<span class="c">${s}</span>`;
    if (R.fail >= 0 && k >= R.fail) return { title: ST[R.fail][0] + ' stopped the line', lines: [`<span style="color:#ff8a84">✖ ${esc(R.err)}</span>`, '', c('// nothing gets past this station:'), c('// no program is produced at all')], hl: [0] };
    if (k === 0) return { title: 'f.mini', lines: R.src.split('\n').map(M.colour) };
    if (k === 1) { const t = R.tokens.filter(t => t.k !== 'eof'), rows = []; for (let i = 0; i < t.length; i += 4) rows.push(t.slice(i, i + 4).map(x => `<span class="${x.k === 'kw' ? 'k' : x.k === 'int' ? 'n' : x.k === 'id' ? 's' : ''}">${esc(x.v)}</span>`).join('  ')); return { title: `${t.length} tokens`, lines: rows }; }
    if (k === 2 || k === 3) {
      const lines = []; const walk = (n, d) => { const t = M.astTree(n); const ty = k === 3 && ['num', 'var', 'bin', 'neg', 'bool'].includes(n.t) ? c('  : ' + typeOf(n, [])) : ''; lines.push('  '.repeat(d) + esc(t.label) + ty); if (n.t === 'bin') { walk(n.l, d + 1); walk(n.r, d + 1); } if (n.t === 'neg') walk(n.e, d + 1); };
      lines.push('fn f(a: int, b: int): int'); lines.push('  return'); walk(R.expr_ast, 2);
      return { title: k === 2 ? 'Abstract syntax tree' : 'Every node has a type ✔', lines };
    }
    if (k === 4) return { title: 'Three-address IR', lines: R.ir.code.map(i => `${i.d} = ${opnd(i.x)} ${i.op} ${opnd(i.y)}`).concat(['ret ' + opnd(R.ir.ret)]) };
    if (k === 5) return { title: `Optimised IR (${R.ir.code.length} → ${R.opt.code.length} ops)`, lines: R.opt.code.map(i => `${i.d} = ${opnd(i.x)} ${i.op} ${opnd(i.y)}`).concat(['ret ' + opnd(R.opt.ret)], R.opt.notes.length ? [''].concat(R.opt.notes.map(n => c('// ' + n))) : []) };
    if (k === 6) return { title: 'x86-64 (Intel syntax)', lines: ['<span class="s">f:</span>'].concat(R.asm.map(i => '    <span class="k">' + i[0] + '</span> ' + esc(i.slice(1).filter(v => v != null).join(', '))), ['', c('// a arrives in edi, b in esi, result in eax')]) };
    return { title: `Machine code (${R.bytes.flat().length} bytes)`, lines: R.asm.map((ins, i) => `<span class="n">${R.bytes[i].map(hex2).join(' ').padEnd(20, ' ')}</span>${c(asmText(ins))}`) };
  }

  // conveyor: stations along x
  function conveyor(api, R, k, f = 1) {
    Iso.reset(33); let s = ''; const SP = 2.1, W = 1.85;
    s += Iso.box(-0.4, -0.3, -0.45, 8 * SP + 0.2, 2, 0.45, { cls: 'board' });
    const wend = R.fail >= 0 ? R.fail * SP + 0.9 : 8 * SP - 0.4; s += Iso.line([[-0.2, 0.4, 0.02], [wend, 0.4, 0.02]], 'wire live'); if (R.fail >= 0) s += Iso.line([[wend, 0.4, 0.02], [8 * SP - 0.4, 0.4, 0.02]], 'wire');
    ST.forEach((st, i) => {
      const bad = R.fail >= 0 && i === R.fail && k >= R.fail, h = i === k ? 1.35 : 1.05, cls = 'plain click ' + (bad ? 'ovbad' : i === k ? 'ovact pop' : i < k ? 'ovdone' : '') + (R.fail >= 0 && i > R.fail ? ' ovdim' : '');
      s += Iso.box(i * SP, 0.4, 0, W, 1.2, h, { cls, id: 'st' + i, extra: Iso.textL(i * SP + W / 2, 1.6, h / 2, st[0], '', 10) });
    });
    // the parcel rides on the belt between stations
    const stop = R.fail >= 0 ? Math.min(k, R.fail) : k;
    if (stop >= 0) { const arrived = f >= 1, px = arrived ? stop * SP + 0.6 : (stop - 1 + f) * SP + 0.6; s += Iso.box(Math.max(0.2, px), arrived ? 0.75 : -0.05, arrived ? (stop === k ? 1.35 : 1.05) : 0.02, 0.6, 0.6, 0.42, { cls: 'ovpk' }); }
    const lab = R.fail >= 0 && k >= R.fail ? '✖ ' + ST[R.fail][0].toLowerCase() + ' error' : ST[k][1];
    s += Iso.pill(stop * SP + 0.9, 1, 1.8, lab, R.fail >= 0 && k >= R.fail ? 'on' : 'acc', 30);
    api.svg(Iso.svg(s, 40, 600, 400));
  }
  function conveyorStep(api, opts) {
    const st = api.st; let timer = null, raf = null;
    const R = () => compile(st.expr);
    const cap = document.createElement('div'); cap.className = 'mcc-cap'; cap.style.bottom = '70px'; api.stage.after ? api.stage.parentNode.appendChild(cap) : 0;
    api.onLeave(() => cap.remove());
    const draw = (f = 1) => { const r = R(); conveyor(api, r, st.k, f); const bad = r.fail >= 0 && st.k >= r.fail; cap.innerHTML = bad ? `<b style="color:var(--bad)">Stopped at ${ST[r.fail][0]}</b>: ${esc(r.err.replace(/^.*?error: |^back end: /, ''))}` : `<b>${st.k + 1}. ${ST[st.k][0]}</b> · ${ST[st.k][2]}`; };
    const go = k => { const r = R(); const max = r.fail >= 0 ? r.fail : 7; k = Math.max(0, Math.min(7, k)); cancelAnimationFrame(raf);
      const from = st.k; st.k = k; api.refresh();
      if (k === from + 1 && k <= max) { const t0 = performance.now(); const fr = () => { const f = Math.min(1, (performance.now() - t0) / 420); draw(f); if (f < 1) raf = requestAnimationFrame(fr); }; fr(); } else draw();
      if (r.fail >= 0 && k === r.fail) api.toast(`Caught at compile time by the ${ST[r.fail][0].toLowerCase()}, before the program ever runs.`);
      else if (k === 7 && r.fail < 0 && opts.done) opts.done(r);
    };
    const stop = () => { clearInterval(timer); timer = null; const b = bot && bot.querySelector('[data-a=play]'); if (b) b.textContent = '▶ Run the line'; };
    const ov = api.overlay(`<span class="ov-row">return <input id="ov-in" value="${esc(st.expr)}" spellcheck="false" autocomplete="off">;</span>`, 'top');
    const bot = document.createElement('div'); bot.className = 'overlay bottom'; bot.innerHTML = `<button class="sbtn" data-a="back">◀</button>${opts.presets ? '' : '<button class="sbtn pri" data-a="play">▶ Run the line</button>'}<button class="sbtn" data-a="next">Step ▶</button>` + (opts.presets || []).map((p, i) => `<button class="sbtn" data-p="${i}">${p[0]}</button>`).join('');
    ov.parentNode.appendChild(bot); api.onLeave(() => bot.remove());
    const inp = ov.querySelector('#ov-in');
    inp.oninput = () => { st.expr = inp.value; stop(); st.k = Math.min(st.k, 7); draw(); api.refresh(); };
    bot.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'next') { stop(); go(st.k + 1); } else if (b.dataset.a === 'back') { stop(); go(st.k - 1); }
      else if (b.dataset.a === 'play') { if (timer) return stop(); st.k = -1; go(0); b.textContent = '⏸ Pause';
        timer = setInterval(() => { const r = R(), max = r.fail >= 0 ? r.fail : 7; if (st.k >= max) return stop(); go(st.k + 1); }, 900); }
      else if (b.dataset.p != null) { stop(); st.expr = opts.presets[+b.dataset.p][1]; inp.value = st.expr; st.k = -1; go(0); b.blur(); timer = setInterval(() => { const r = R(), max = r.fail >= 0 ? r.fail : 7; if (st.k >= max) return stop(); go(st.k + 1); }, 700); }
    });
    onClick(api, id => { if (id.startsWith('st')) { stop(); go(+id.slice(2)); } });
    api.onLeave(() => { stop(); cancelAnimationFrame(raf); });
    draw();
  }

  // ───────── interpreter vs compiled race ─────────
  function interp(n, env) { switch (n.t) { case 'num': return n.v; case 'var': return env[n.n]; case 'neg': return -interp(n.e, env); case 'bin': { const a = interp(n.l, env), b = interp(n.r, env); return n.op === '+' ? (a + b) | 0 : n.op === '-' ? (a - b) | 0 : n.op === '*' ? Math.imul(a, b) : n.op === '/' ? (b ? (a / b) | 0 : 0) : 0; } } return 0; }
  function toJS(n) { switch (n.t) { case 'num': return String(n.v); case 'var': return n.n; case 'neg': return `(-${toJS(n.e)})`; case 'bin': return n.op === '*' ? `Math.imul(${toJS(n.l)}, ${toJS(n.r)})` : n.op === '/' ? `((${toJS(n.l)} / ${toJS(n.r)}) | 0)` : `((${toJS(n.l)} ${n.op} ${toJS(n.r)}) | 0)`; } return '0'; }
  function toC(n) { switch (n.t) { case 'num': return String(n.v); case 'var': return n.n; case 'neg': return `-${toC(n.e)}`; case 'bin': { const p = { '+': 1, '-': 1, '*': 2, '/': 2 }[n.op], w = (c, right) => c.t === 'bin' && ({ '+': 1, '-': 1, '*': 2, '/': 2 }[c.op] < p || (right && ({ '+': 1, '-': 1, '*': 2, '/': 2 }[c.op] === p))) ? `(${toC(c)})` : toC(c); return `${w(n.l)} ${n.op} ${w(n.r, 1)}`; } } return '0'; }
  const MODES = {
    compiler: ['Compiler', 'translates the whole program to machine code once, ahead of time. Then the CPU runs it directly, as often as you like.', ['f.mini', 'compiler', 'f.exe', 'CPU']],
    interpreter: ['Interpreter', 'reads the program and does what it says, statement by statement, every time it runs. No machine code is made.', ['f.mini', 'interpreter', '', 'result']],
    transpiler: ['Transpiler', 'translates to another high-level language (here C and JavaScript), and lets that language’s own compiler take it from there.', ['f.mini', 'transpiler', 'f.c / f.js', 'gcc / V8']],
  };

  // ───────── M × N ─────────
  const LANGS = ['C', 'Rust', 'Swift', 'Mini'], TGTS = ['x86-64', 'ARM64', 'RISC-V', 'Wasm'];

  // ───────── history ─────────
  const HIST = [
    [1952, 'A-0', 'Grace Hopper writes the <b>A-0 system</b> for the UNIVAC I: it stitched library routines together from short codes. Often called the first compiler.', 'Hopper was told computers could only do arithmetic. She proved they could also write programs.'],
    [1957, 'FORTRAN', 'John Backus’s team at IBM ships <b>FORTRAN</b> for the IBM 704: the first widely used high-level language, with an optimising compiler.', 'Programmers doubted a compiler could match hand-written assembly. FORTRAN’s optimiser came close, and that won them over.'],
    [1962, 'Lisp', 'Tim Hart and Mike Levin at MIT write a <b>Lisp compiler in Lisp</b>: an early compiler that compiled itself.', 'A compiler written in its own language is called <b>self-hosting</b>. See the deep dive.'],
    [1972, 'C', 'Dennis Ritchie creates <b>C</b> at Bell Labs; Unix is soon rewritten in it. C compilers end up on almost every machine.', 'C is still the “portable assembly” many other languages compile to.'],
    [1975, 'yacc', 'Stephen Johnson’s <b>yacc</b> (“yet another compiler-compiler”) generates parsers from a grammar. You will meet it in the LR lesson.', 'Its GNU descendant, <b>bison</b>, is still widely used.'],
    [1987, 'GCC', 'Richard Stallman releases <b>GCC</b>, a free C compiler. It grows into the GNU Compiler Collection.', 'Linux has been built with GCC since its first version in 1991.'],
    [2003, 'LLVM', 'Chris Lattner’s <b>LLVM</b> project (started at the University of Illinois) makes its first release: a reusable middle and back end.', 'Clang, Rust and Swift all use LLVM to make machine code.'],
    [2008, 'V8', 'Google’s <b>V8</b> engine ships in Chrome, compiling JavaScript to machine code while the page runs (a JIT).', 'JIT compilers are the subject of the last lesson of this course.'],
  ];

  // ───────── bootstrapping ─────────
  const BOOT = [
    ['stage 0', 'an old compiler', 'Someone else’s C compiler (or hand-written assembly) that already runs.'],
    ['stage 1', 'built by stage 0', 'Compile the new compiler’s source with the old one. It works, but the old compiler’s quirks are baked in.'],
    ['stage 2', 'built by stage 1', 'Now the new compiler compiles <b>its own source</b>. This binary is made entirely by new code.'],
    ['stage 3', 'built by stage 2', 'Do it once more. If the compiler is correct, stage 3 is <b>byte-for-byte identical</b> to stage 2.'],
  ];

  Course.register({
    id: 'overview',
    state: () => ({ expr: 'a + b * (3 - 1)', k: 0, mode: 'compiler', race: null, N: 200000, langs: [1, 1, 1, 1], tgts: [1, 1, 1, 1], ir: false, h: 1, boot: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A compiler is a factory line', tag: 'Play',
        body: `<p>A <b>compiler</b> translates a program you can read into machine code a CPU can run. It works like a factory line: each station does one job and hands its output on.</p>
               <p>This course builds a compiler for a tiny language, <b>Mini</b>. Press <b>Run the line</b>, then edit the expression and run it again.</p>`,
        note: ['Real numbers', 'Every byte at the last station is real x86-64 machine code. Paste the assembly into an assembler and you’ll get the same bytes.'],
        scene(api) { conveyorStep(api, { done: r => api.toast(`Done: ${r.src.length} characters became ${r.bytes.flat().length} bytes of machine code.`) }); },
        code: st => artifact(compile(st.expr), st.k),
        panel: st => { const r = compile(st.expr); return { title: 'Station ' + (st.k + 1) + ' of 8', rows: ST.map((x, i) => ({ k: x[0], sub: x[1], v: r.fail >= 0 && i >= r.fail ? (i === r.fail ? '✖' : '–') : i <= st.k ? '✔' : '·', hl: i === st.k })), foot: 'Try <code>2 * 3 + a</code>: the optimiser does the 2 × 3 itself, so the CPU never has to.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Compiler, interpreter, transpiler', tag: 'Concept',
        body: `<p>There are three ways to run Mini code. A <b>compiler</b> translates it to machine code ahead of time. An <b>interpreter</b> walks the tree and does each step, every run. A <b>transpiler</b> translates it to another language.</p>
               <p>Pick a lane, then press <b>Race</b>. Both runners really run here in your browser.</p>`,
        note: ['Fair warning', 'The “compiled” runner is your expression turned into JavaScript, which V8 then compiles to machine code. Timings vary with your machine and browser.'],
        scene(api) {
          const st = api.st; let raf = null, t0 = performance.now();
          const ast = () => { const p = M.parse(st.expr); return p.ast && !p.err ? p.ast : M.parse('a + b * 2').ast; };
          const draw = () => {
            Iso.reset(26); let s = ''; const keys = Object.keys(MODES), ph = ((performance.now() - t0) / 900) % 1;
            keys.forEach((m, r) => {
              const y = r * 3, sel = st.mode === m, parts = MODES[m][2];
              s += Iso.box(-0.5, y - 0.4, -0.35, 12.6, 2.2, 0.35, { cls: 'board' });
              const xs = [0, 3.4, 6.8, 10.2];
              s += Iso.line([[0.6, y + 0.7, 0.4], [10.8, y + 0.7, 0.4]], 'wire' + (sel ? ' live' : ''));
              parts.forEach((p, i) => { if (!p) return; const big = i === 1;
                s += Iso.box(xs[i], y, 0, big ? 2 : 1.4, 1.4, big ? 1.6 : 0.9, { cls: 'plain click ' + (sel && big ? 'ovact' : '') + (sel ? '' : ' ovdim'), id: 'm' + r, extra: Iso.textL(xs[i] + (big ? 1 : 0.7), y + 1.4, big ? 0.8 : 0.45, p, '', big ? 12 : 10) }); });
              if (sel) { const x = 0.6 + ph * 10.2; s += Iso.box(x, y + 0.45, 0.45, 0.5, 0.5, 0.4, { cls: 'ovpk' }); }
            });
            api.svg(Iso.svg(s, 30, 600, 360));
            raf = requestAnimationFrame(draw);
          };
          onClick(api, id => { st.mode = Object.keys(MODES)[+id.slice(1)]; api.refresh(); });
          const o = api.overlay(`<span class="ov-row">return <input id="ov-in2" value="${esc(st.expr)}" spellcheck="false">;</span><button class="sbtn pri" id="ov-race">🏁 Race ${(st.N / 1000) | 0}k runs</button>`, 'bottom');
          o.querySelector('#ov-in2').oninput = e => { st.expr = e.target.value; st.race = null; api.refresh(); };
          o.querySelector('#ov-race').onclick = () => {
            const a = ast(), js = new Function('a', 'b', 'return ' + toJS(a) + ';'), N = st.N; let s1 = 0, s2 = 0;
            let t = performance.now(); for (let i = 0; i < N; i++) s1 = (s1 + interp(a, { a: i, b: 7 })) | 0; const ti = performance.now() - t;
            t = performance.now(); for (let i = 0; i < N; i++) s2 = (s2 + js(i, 7)) | 0; const tc = performance.now() - t;
            st.race = { ti, tc, ok: s1 === s2 }; api.refresh();
            api.toast(`Compiled: <b>${tc.toFixed(1)} ms</b> · interpreted: <b>${ti.toFixed(1)} ms</b> (${(ti / Math.max(tc, 0.05)).toFixed(0)}× slower)`);
          };
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => { const p = M.parse(st.expr), a = p.ast && !p.err ? p.ast : M.parse('a + b * 2').ast;
          if (st.mode === 'interpreter') return { title: 'A tree-walking interpreter', lines: ['<span class="k">function</span> run(n, env) {', '  <span class="k">switch</span> (n.t) {', "    <span class=\"k\">case</span> <span class=\"s\">'num'</span>: <span class=\"k\">return</span> n.v;", "    <span class=\"k\">case</span> <span class=\"s\">'var'</span>: <span class=\"k\">return</span> env[n.name];", "    <span class=\"k\">case</span> <span class=\"s\">'bin'</span>:", '      <span class="k">const</span> l = run(n.l, env);', '      <span class="k">const</span> r = run(n.r, env);', "      <span class=\"k\">return</span> n.op === <span class=\"s\">'+'</span> ? l + r : ...", '  }', '}', '<span class="c">// every run walks the whole tree again</span>'], hl: [4, 5, 6] };
          if (st.mode === 'transpiler') return { title: 'Transpiler output', lines: ['<span class="c">// f.c</span>', `<span class="k">int</span> f(<span class="k">int</span> a, <span class="k">int</span> b) {`, `  <span class="k">return</span> ${esc(toC(a))};`, '}', '', '<span class="c">// f.js</span>', `<span class="k">function</span> f(a, b) {`, `  <span class="k">return</span> ${esc(toJS(a))};`, '}'], hl: [2, 7] };
          const r = compile(st.expr); return { title: 'Compiler output (once, ahead of time)', lines: r.asm ? ['<span class="s">f:</span>'].concat(r.asm.map(i => '    ' + esc(asmText(i)))) : ['<span class="c">// ' + esc(r.err || '') + '</span>'] }; },
        panel: st => { const r = st.race, mx = r ? Math.max(r.ti, r.tc) : 1; return { title: MODES[st.mode][0], rows: r ? [{ k: 'Compiled', sub: st.N.toLocaleString('en-US') + ' runs', v: `<span class="ov-bar" style="width:${Math.max(4, 90 * r.tc / mx)}px"></span> ${r.tc.toFixed(1)} ms`, hl: true }, { k: 'Interpreted', sub: 'tree walk', v: `<span class="ov-bar slow" style="width:${Math.max(4, 90 * r.ti / mx)}px"></span> ${r.ti.toFixed(1)} ms` }, { k: 'Same answers?', v: r.ok ? 'yes' : 'no' }] : [{ k: 'Race', v: 'not run yet' }], foot: 'A <b>' + MODES[st.mode][0].toLowerCase() + '</b> ' + MODES[st.mode][1] }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Front, middle and back end', tag: 'Big idea',
        body: `<p>Real compilers split into three parts. The <b>front end</b> understands one source language. The <b>middle end</b> optimises a shared <b>IR</b>. The <b>back end</b> writes code for one CPU.</p>
               <p>Toggle the shared IR, and click languages and targets on or off. Count the pieces you’d have to build.</p>`,
        note: ['In real life', 'This is exactly LLVM’s design. Clang (C), rustc and swiftc each have their own front end, then share LLVM’s optimiser and its back ends for dozens of CPUs.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(28); let s = '';
            const L = LANGS.map((n, i) => ({ n, i, y: i * 1.9, on: st.langs[i] })), T = TGTS.map((n, i) => ({ n, i, y: i * 1.9, on: st.tgts[i] }));
            s += Iso.box(-0.5, -0.6, -0.35, 13, 8.2, 0.35, { cls: 'board' });
            const wires = [];
            if (st.ir) { L.filter(l => l.on).forEach(l => wires.push([[1.6, l.y + 0.6, 0.5], [5.6, 3.5, 0.5]])); T.filter(t => t.on).forEach(t => wires.push([[7.6, 3.5, 0.5], [10.4, t.y + 0.6, 0.5]])); }
            else L.filter(l => l.on).forEach(l => T.filter(t => t.on).forEach(t => wires.push([[1.6, l.y + 0.6, 0.5], [10.4, t.y + 0.6, 0.5]])));
            wires.forEach(w => s += Iso.line(w, 'ovw on'));
            L.forEach(l => s += Iso.box(0, l.y, 0, 1.6, 1.2, l.on ? 1 : 0.3, { cls: 'click plain ' + (l.on ? 'ovlang' : 'ovdim'), id: 'l' + l.i, extra: Iso.textL(0.8, l.y + 1.2, l.on ? 0.5 : 0.15, l.n, '', 11) }));
            if (st.ir) s += Iso.box(5.6, 2.6, 0, 2, 1.8, 1.4, { cls: 'plain ovact pop', extra: Iso.textL(6.6, 4.4, 0.7, 'IR', 'big', 18) });
            T.forEach(t => s += Iso.box(10.4, t.y, 0, 1.8, 1.2, t.on ? 1 : 0.3, { cls: 'click plain ' + (t.on ? 'ovtgt' : 'ovdim'), id: 't' + t.i, extra: Iso.textL(11.3, t.y + 1.2, t.on ? 0.5 : 0.15, t.n, '', 10) }));
            const m = st.langs.filter(Boolean).length, n = st.tgts.filter(Boolean).length;
            s += Iso.pill(2.6, 7.4, 0, st.ir ? `${m} + ${n} = ${m + n} pieces` : `${m} × ${n} = ${m * n} compilers`, st.ir ? 'acc' : 'on', 0);
            api.svg(Iso.svg(s, 30, 600, 380));
          };
          onClick(api, id => { const arr = id[0] === 'l' ? st.langs : st.tgts; arr[+id.slice(1)] ^= 1; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn ${st.ir ? 'pri' : ''}" id="ov-ir">${st.ir ? 'Shared IR: ON' : 'Shared IR: OFF'}</button>`, 'bottom');
          o.querySelector('#ov-ir').onclick = e => { st.ir = !st.ir; e.target.textContent = st.ir ? 'Shared IR: ON' : 'Shared IR: OFF'; e.target.classList.toggle('pri', st.ir); if (st.ir) api.toast('Add a new CPU now and every language gets it for free.'); draw(); api.refresh(); };
          draw();
        },
        code: () => ({ title: 'LLVM IR for  a + b * 2  (simplified)', lines: ['<span class="c">; clang -O2 -S -emit-llvm f.c</span>', '<span class="k">define</span> i32 @f(i32 %a, i32 %b) {', '  %mul = <span class="k">shl</span> nsw i32 %b, <span class="n">1</span>', '  %add = <span class="k">add</span> nsw i32 %mul, %a', '  <span class="k">ret</span> i32 %add', '}', '', '<span class="c">; one IR, many back ends:</span>', '<span class="c">; llc -march=x86-64 / aarch64 / riscv64</span>'], hl: [2, 3] }),
        panel: st => { const m = st.langs.filter(Boolean).length, n = st.tgts.filter(Boolean).length; return { title: 'Pieces to build', rows: [{ k: 'Languages', v: m }, { k: 'Targets', v: n }, { k: 'Without shared IR', sub: 'M × N', v: m * n, hl: !st.ir }, { k: 'With shared IR', sub: 'M + N', v: m + n, hl: st.ir }], foot: 'Front end: <b>lexing, parsing, checking</b> (this unit and the next). Middle: <b>IR and optimisation</b>. Back end: <b>instructions and registers</b>.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Bugs caught before running', tag: 'Play',
        body: `<p>Each station also <b>checks</b>. A typo, a missing bracket or adding a number to <code>true</code> stops the line, and the compiler names the spot.</p>
               <p>Try the broken presets. Each bug is caught by a different station, <b>before the program has run even once</b>.</p>`,
        note: ['Why it matters', 'In an interpreted language, a bug in a rarely used branch can sleep for months until a user hits it. A compiler checks every line, every time.'],
        scene(api) { api.st.k = 0; api.st.expr = 'a + true'; conveyorStep(api, { presets: [['a + b @ 2', 'a + b @ 2'], ['a + * b', 'a + * b'], ['a + c', 'a + c'], ['a + true', 'a + true'], ['a < b', 'a < b']] }); },
        code: st => artifact(compile(st.expr), st.k),
        panel: st => { const r = compile(st.expr); return { title: r.fail >= 0 ? 'Caught by ' + ST[r.fail][0] : 'No bugs found', rows: [{ k: 'Lexer', sub: 'bad characters', v: r.fail === 1 ? '✖' : '✔', hl: r.fail === 1 }, { k: 'Parser', sub: 'bad grammar', v: r.fail === 2 ? '✖' : r.fail === 1 ? '–' : '✔', hl: r.fail === 2 }, { k: 'Type checker', sub: 'nonsense operations', v: r.fail === 3 ? '✖' : r.fail >= 1 && r.fail < 3 ? '–' : '✔', hl: r.fail === 3 }], foot: r.fail >= 0 ? '<code>' + esc(r.err) + '</code>' : 'The whole line ran clean: a binary was produced.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Seventy years of compilers', tag: 'Story',
        body: `<p>In the early 1950s, programs were written in raw machine code or assembly. The idea that a program could <b>write programs</b> was radical.</p>
               <p>Click the towers to walk the timeline, from Grace Hopper’s A-0 to the compilers inside your browser.</p>`,
        note: ['Grace Hopper', 'She also popularised the word “bug” after her team taped a moth from the Harvard Mark II into its logbook in 1947.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.35, HIST.length * 1.7 + 0.2, 2.2, 0.35, { cls: 'board' });
            HIST.forEach((h, i) => { const sel = st.h === i, ht = 0.6 + (h[0] - 1950) / 22;
              s += Iso.box(i * 1.7, 0, 0, 1.2, 1.2, ht, { cls: 'click plain ' + (sel ? 'ovact pop' : ''), id: 'h' + i, extra: Iso.textL(i * 1.7 + 0.6, 1.2, 0.3, String(h[0]), '', 10) }); });
            const h = HIST[st.h]; s += Iso.pill(st.h * 1.7 + 0.6, 0.6, 0.6 + (h[0] - 1950) / 22, h[1] + ' · ' + h[0], 'acc', 30);
            api.svg(Iso.svg(s, 40, 600, 380));
          };
          onClick(api, id => { st.h = +id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" id="ov-hp">◀ Earlier</button><button class="sbtn pri" id="ov-hn">Later ▶</button>`, 'bottom');
          o.querySelector('#ov-hp').onclick = () => { st.h = Math.max(0, st.h - 1); draw(); api.refresh(); };
          o.querySelector('#ov-hn').onclick = () => { st.h = Math.min(HIST.length - 1, st.h + 1); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Timeline', lines: HIST.map(h => `<span class="n">${h[0]}</span>  ${h[1]}`), hl: [st.h] }),
        panel: st => ({ title: HIST[st.h][1] + ' (' + HIST[st.h][0] + ')', rows: [], foot: `<p style="margin:0 0 8px;color:var(--ink)">${HIST[st.h][2]}</p>${HIST[st.h][3]}` }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The compiler that compiles itself', tag: 'Deep dive',
        body: `<p>Most serious compilers are written in their own language: GCC in C and C++, rustc in Rust. But how do you compile the <b>first</b> one? This is called <b>bootstrapping</b>.</p>
               <p>Press <b>Build next stage</b> and watch the compiler take over its own construction.</p>`,
        note: ['Trusting trust', 'In 1984 Ken Thompson showed that a compiler binary could hide a back door that re-inserts itself every time the compiler compiles itself, even after it is removed from the source.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.35, 4 * 2.6 + 0.4, 2.6, 0.35, { cls: 'board' });
            BOOT.forEach((b, i) => { const on = i <= st.boot;
              if (i > 0 && on) s += Iso.line([[(i - 1) * 2.6 + 1.6, 0.7, 0.6], [i * 2.6, 0.7, 0.6]], 'wire live');
              s += Iso.box(i * 2.6, 0, 0, 1.6, 1.4, on ? 1.3 : 0.25, { cls: on ? 'plain ' + (i === st.boot ? 'ovact' : 'ovdone') + (pop === i ? ' pop' : '') : 'ghost', extra: on ? Iso.textL(i * 2.6 + 0.8, 1.4, 0.65, b[0], '', 11) : '' }); });
            if (st.boot >= 3) s += Iso.pill(2.6 * 2.5 + 0.8, 0.7, 1.4, 'stage 2 = stage 3 ✔', 'acc', 40);
            else s += Iso.pill(st.boot * 2.6 + 0.8, 0.7, 1.3, BOOT[st.boot][1], 'soft', 40);
            api.svg(Iso.svg(s, 40, 600, 360));
          };
          const o = api.overlay(`<button class="sbtn pri" id="ov-bn">⚙ Build next stage</button><button class="sbtn" id="ov-br">Start over</button>`, 'bottom');
          o.querySelector('#ov-bn').onclick = () => { if (st.boot >= 3) return; st.boot++; draw(st.boot); api.refresh(); if (st.boot === 3) api.toast('Identical bytes: the compiler has reached a <b>fixed point</b>.'); };
          o.querySelector('#ov-br').onclick = () => { st.boot = 0; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'What GCC’s “make bootstrap” does', lines: ['<span class="c"># stage 1: build with the system compiler</span>', 'cc  -o stage1/gcc  gcc/*.c', '<span class="c"># stage 2: the new compiler builds itself</span>', 'stage1/gcc -o stage2/gcc gcc/*.c', '<span class="c"># stage 3: and once more</span>', 'stage2/gcc -o stage3/gcc gcc/*.c', '<span class="c"># the check</span>', 'cmp stage2/gcc stage3/gcc  <span class="c"># must match</span>'], hl: [[1], [1], [3], [5, 7]][st.boot] }),
        panel: st => ({ title: BOOT[st.boot][0], rows: BOOT.map((b, i) => ({ k: b[0], sub: b[1], v: i <= st.boot ? '✔' : '·', hl: i === st.boot })), foot: BOOT[st.boot][2] }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Source → tokens → tree → checked → IR → optimised → assembly → bytes. Next lesson zooms into the first station: the <b>lexer</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does an interpreter produce?', o: ['Machine code', 'Another source language', 'No translation: it carries out the program directly', 'Tokens only'], a: 2, why: 'An interpreter executes the program itself instead of translating it to a file.' },
          { q: 'Why share one IR between many languages and CPUs?', o: ['It runs faster', 'You build M + N pieces instead of M × N compilers', 'IR is easier to read', 'CPUs execute IR'], a: 1, why: 'Each front end and back end is written once and plugged into the shared middle.' },
          { q: 'Which station rejects <code>1 + true</code>?', o: ['Lexer', 'Parser', 'Type checker', 'Assembler'], a: 2, why: 'It lexes and parses fine; it just makes no sense to add an int and a bool.' },
        ],
        scene(api) { api.st.expr = 'a + b * (3 - 1)'; conveyor(api, compile(api.st.expr), 7); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Pipeline', sub: '8 stations', v: 'text → bytes' }, { k: 'Three ways', sub: 'compile / interpret / transpile', v: '3' }, { k: 'Three ends', sub: 'front, middle, back', v: 'M + N' }, { k: 'Early errors', sub: 'before the program runs', v: '✔' }], foot: 'Next: <b>Lexing</b>, turning characters into tokens.' }),
      },
    ],
  });
})();
