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

// Lesson · Grammars
(() => {
  const M = window.MiniCC, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .gr-rr{fill:none;stroke:var(--ink2);stroke-width:2.2} svg .gr-t rect{fill:var(--on-soft);stroke:#c68400;stroke-width:1.6} svg .gr-t text{fill:var(--ink);font:700 13px var(--mono)}
    svg .gr-n rect{fill:#ece4ff;stroke:#5b34c9;stroke-width:1.6} svg .gr-n text{fill:#5b34c9;font:700 13px var(--mono);font-style:italic} svg .gr-n{cursor:pointer} svg .gr-n:hover rect{stroke-width:3}
    :root[data-theme=dark] svg .gr-n rect{fill:#2c2346;stroke:#a58bff} :root[data-theme=dark] svg .gr-n text{fill:#c4b0ff}
    svg .gr-dot{fill:var(--on);stroke:var(--ink);stroke-width:1.5}
    svg .box.gr-par .ft{fill:var(--on)} svg .box.gr-bad .ft{fill:var(--bad)} svg .box.gr-ok .ft{fill:#57c26a}
    .gr-pick{display:flex;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:5px 8px;font:700 13px var(--mono)}
    .gr-pick b{color:#5b34c9;font-style:italic;margin-right:4px} :root[data-theme=dark] .gr-pick b{color:#c4b0ff}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });

  // ───────── the expression grammar ─────────
  const G = {
    Expr: [['Expr', '+', 'Term'], ['Term']],
    Term: [['Term', '*', 'Factor'], ['Factor']],
    Factor: [['(', 'Expr', ')'], ['num']],
  };
  const NT = new Set(Object.keys(G));
  const GLINES = ['Expr   → Expr <span class="s">+</span> Term', '       | Term', 'Term   → Term <span class="s">*</span> Factor', '       | Factor', 'Factor → <span class="s">(</span> Expr <span class="s">)</span>', '       | <span class="s">num</span>'];
  const ruleLine = (nt, k) => ({ Expr: 0, Term: 2, Factor: 4 })[nt] + k;

  // concrete parse tree for the layered grammar (left-recursive, built by loops)
  function cst(src, cfg = {}) {
    const toks = (src.match(/\d+|[-+*/()]/g) || []); let p = 0, uid = 0;
    if (src.replace(/\s|\d+|[-+*/()]/g, '').length) throw new Error('use numbers, + - * / and ( )');
    const N = (label, kids, extra = {}) => Object.assign({ label, kids, id: uid++ }, extra);
    const addOps = cfg.flat ? ['+', '-', '*', '/'] : ['+', '-'], mulOps = ['*', '/'];
    const val = (o, a, b) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : Math.trunc(a / b);
    function factor() {
      const t = toks[p];
      if (t === '(') { p++; const e = expr(); if (toks[p] !== ')') throw new Error('missing )'); p++; return N('Factor', [N('(', [], { term: 1 }), e, N(')', [], { term: 1 })], { v: e.v }); }
      if (/^\d+$/.test(t || '')) { p++; return N('Factor', [N(t, [], { term: 1, num: 1 })], { v: +t }); }
      throw new Error(t ? `unexpected '${t}'` : 'unexpected end');
    }
    function term() {
      if (cfg.flat) return factor();
      if (cfg.right) { const f = factor(); if (mulOps.includes(toks[p])) { const o = toks[p++], r = term(); return N('Term', [N('Factor', f.kids, { v: f.v }), N(o, [], { term: 1, op: 1 }), r], { v: val(o, f.v, r.v) }); } return N('Term', [f], { v: f.v }); }
      let t = N('Term', [factor()]); t.v = t.kids[0].v;
      while (mulOps.includes(toks[p])) { const o = toks[p++], f = factor(); t = N('Term', [t, N(o, [], { term: 1, op: 1 }), f], { v: val(o, t.v, f.v) }); }
      return t;
    }
    function expr() {
      const sub = cfg.flat ? factor : term, lbl = cfg.flat ? 'Expr' : 'Expr';
      if (cfg.right) { const t = sub(); if (addOps.includes(toks[p])) { const o = toks[p++], r = expr(); return N(lbl, [t, N(o, [], { term: 1, op: 1 }), r], { v: val(o, t.v, r.v) }); } return N(lbl, [t], { v: t.v }); }
      let e = N(lbl, [sub()]); e.v = e.kids[0].v;
      while (addOps.includes(toks[p])) { const o = toks[p++], t = sub(); e = N(lbl, [e, N(o, [], { term: 1, op: 1 }), t], { v: val(o, e.v, t.v) }); }
      return e;
    }
    const e = expr(); if (p < toks.length) throw new Error(`unexpected '${toks[p]}'`); return e;
  }
  const dispTree = (n, open) => ({ label: n.label, id: n.id, cls: n.term ? (n.num ? 'lit' : 'op') : (open && !open.has(n.id) ? 'nt' : 'st'), kids: n.term || (open && !open.has(n.id)) ? [] : n.kids.map(k => dispTree(k, open)) });

  // leftmost / rightmost derivation from a tree
  function derive(root, right) {
    const steps = [{ form: [root], open: new Set(), x: null }], open = new Set();
    let form = [root];
    for (;;) {
      const idx = right ? form.map((n, i) => n.term ? -1 : i).filter(i => i >= 0).pop() : form.findIndex(n => !n.term);
      if (idx == null || idx < 0) break;
      const n = form[idx]; open.add(n.id); form = form.slice(0, idx).concat(n.kids, form.slice(idx + 1));
      steps.push({ form, open: new Set(open), x: n, at: idx });
    }
    return steps;
  }
  const formStr = (f, hot) => f.map((n, i) => n.term ? `<span class="s">${esc(n.label)}</span>` : (i === hot ? `<b style="color:var(--on)">${n.label}</b>` : n.label)).join(' ');

  // ───────── ambiguous grammar: enumerate every tree ─────────
  function allTrees(src) {
    const t = (src.match(/\d+|[-+*/]/g) || []); const nums = t.filter((_, i) => i % 2 === 0), ops = t.filter((_, i) => i % 2 === 1);
    if (!t.length || t.length % 2 === 0 || nums.some(n => !/^\d+$/.test(n)) || ops.some(o => !/[-+*/]/.test(o))) throw new Error('like 1 - 2 - 3');
    if (ops.length > 3) throw new Error('at most 3 operators here');
    const memo = {};
    const go = (i, j) => { const k = i + ',' + j; if (memo[k]) return memo[k]; let out = [];
      if (i === j) out = [{ label: nums[i], kids: [], cls: 'lit', v: +nums[i] }];
      else for (let m = i; m < j; m++) go(i, m).forEach(L => go(m + 1, j).forEach(R => { const o = ops[m], v = o === '+' ? L.v + R.v : o === '-' ? L.v - R.v : o === '*' ? L.v * R.v : R.v ? Math.trunc(L.v / R.v) : NaN; out.push({ label: 'E', kids: [L, { label: o, kids: [], cls: 'op' }, R], cls: 'st', v }); }));
      return memo[k] = out; };
    return go(0, nums.length - 1);
  }
  const wrapE = n => n.kids.length ? n : { label: 'E', kids: [n], cls: 'st', v: n.v };

  // ───────── railroad diagrams ─────────
  // node: ['t',text] terminal | ['n',name] nonterminal | ['seq',...] | ['alt',...] | ['rep',x] {x} | ['opt',x] [x]
  const RR = {
    expr: ['seq', ['n', 'term'], ['rep', ['seq', ['alt', ['t', '+'], ['t', '-']], ['n', 'term']]]],
    term: ['seq', ['n', 'factor'], ['rep', ['seq', ['alt', ['t', '*'], ['t', '/']], ['n', 'factor']]]],
    factor: ['alt', ['t', 'INT'], ['t', 'IDENT'], ['seq', ['t', '('], ['n', 'expr'], ['t', ')']]],
    let: ['seq', ['t', 'let'], ['t', 'IDENT'], ['opt', ['seq', ['t', ':'], ['n', 'type']]], ['t', '='], ['n', 'expr'], ['t', ';']],
    type: ['alt', ['t', 'int'], ['t', 'bool']],
  };
  const EBNF = { expr: 'expr   = term { ("+" | "-") term } ;', term: 'term   = factor { ("*" | "/") factor } ;', factor: 'factor = INT | IDENT | "(" expr ")" ;', let: 'let    = "let" IDENT [ ":" type ] "=" expr ";" ;', type: 'type   = "int" | "bool" ;' };
  const BNF = { expr: ['expr   → expr + term', '       | expr - term', '       | term'], term: ['term   → term * factor', '       | term / factor', '       | factor'], factor: ['factor → INT | IDENT', '       | ( expr )'], let: ['let    → let IDENT = expr ;', '       | let IDENT : type = expr ;'], type: ['type   → int | bool'] };
  // returns {w, h, up (height above the track), s(x,y)}
  function rr(n) {
    if (n[0] === 't' || n[0] === 'n') { const w = n[1].length * 9 + 22; return { w, up: 14, dn: 14, s: (x, y) => `<g class="gr-${n[0]}" ${n[0] === 'n' ? `data-id="r-${n[1]}"` : ''}><rect x="${x}" y="${y - 14}" width="${w}" height="28" rx="${n[0] === 't' ? 14 : 4}"/><text x="${x + w / 2}" y="${y + 5}" text-anchor="middle">${esc(n[1])}</text></g>` }; }
    if (n[0] === 'seq') { const p = n.slice(1).map(rr), gap = 18; const w = p.reduce((a, q) => a + q.w, 0) + gap * (p.length - 1); return { w, up: Math.max(...p.map(q => q.up)), dn: Math.max(...p.map(q => q.dn)), s: (x, y) => { let s = '', cx = x; p.forEach((q, i) => { s += q.s(cx, y); cx += q.w; if (i < p.length - 1) { s += `<path class="gr-rr" d="M${cx} ${y}h${gap}"/>`; cx += gap; } }); return s; } }; }
    if (n[0] === 'alt') { const p = n.slice(1).map(rr), mw = Math.max(...p.map(q => q.w)), w = mw + 48; let off = [], h = 0; p.forEach((q, i) => { if (i) h += q.up + 10; off.push(h); h += q.dn; });
      return { w, up: p[0].up, dn: h, s: (x, y) => { let s = ''; p.forEach((q, i) => { const yy = y + off[i], qx = x + 24 + (mw - q.w) / 2; s += q.s(qx, yy);
        s += i === 0 ? `<path class="gr-rr" d="M${x} ${y}H${qx}M${qx + q.w} ${y}H${x + w}"/>` : `<path class="gr-rr" d="M${x} ${y}q12 0 12 12V${yy - 12}q0 12 12 12H${qx}M${qx + q.w} ${yy}H${x + w - 24}q12 0 12-12V${y + 12}q0-12 12-12"/>`; }); return s; } }; }
    if (n[0] === 'rep' || n[0] === 'opt') { const q = rr(n[1]), w = q.w + 48, rep = n[0] === 'rep';
      return { w, up: 16, dn: q.dn + q.up + (rep ? 50 : 24), s: (x, y) => { const yy = y + q.up + 18;
        let s = `<path class="gr-rr" d="M${x} ${y}H${x + w}"/>` + q.s(x + 24, yy);
        if (rep) s += `<path class="gr-rr" d="M${x} ${y}q12 0 12 12V${yy - 12}q0 12 12 12M${x + 24 + q.w} ${yy}q12 0 12-12V${y + 12}q0-12 12-12"/><path class="gr-rr" d="M${x + 24 + q.w} ${yy}q12 0 12 12V${yy + q.dn + 6}q0 12-12 12H${x + 24}q-12 0-12-12V${yy + 12}" style="stroke:var(--on)"/><text class="mcc-s" x="${x + w / 2}" y="${yy + q.dn + 36}" text-anchor="middle" style="fill:#c68400">↺ repeat</text>`;
        else s += `<path class="gr-rr" d="M${x} ${y}q12 0 12 12V${yy - 12}q0 12 12 12M${x + 24 + q.w} ${yy}q12 0 12-12V${y + 12}q0-12 12-12"/><text class="mcc-s" x="${x + w / 2}" y="${y - 6}" text-anchor="middle">skip</text>`;
        return s; } }; }
  }

  Course.register({
    id: 'grammars',
    state: () => ({ gt: null, sel: null, dsrc: '1 + 2 * 3', di: 0, right: false, asrc: '1 - 2 - 3', ai: 0, psrc: '8 - 4 - 2', assoc: 'left', flat: false, rule: 'expr', ebnf: true, br: '(()(()))', k: 3 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Rules that build sentences', tag: 'Play',
        body: `<p>Tokens are words. A <b>grammar</b> says how words may be arranged. It is a list of <b>rules</b> (productions): the name on the left may be replaced by what is on the right.</p>
               <p>Click a dashed <b>non-terminal</b> and pick a rule. Keep going until only real tokens (<b>terminals</b>) are left.</p>`,
        note: ['Context-free', 'This style of grammar is called <b>context-free</b>: a rule for <i>Term</i> applies wherever a Term appears. Noam Chomsky described the idea for natural languages in 1956.'],
        scene(api) {
          const st = api.st; let uid = 1;
          if (!st.gt) st.gt = { label: 'Expr', kids: null, id: 0 };
          const find = (n, id) => n.id === id ? n : (n.kids || []).reduce((a, k) => a || find(k, id), null);
          const maxId = n => Math.max(n.id, ...(n.kids || []).map(maxId));
          const disp = n => ({ label: n.label, id: NT.has(n.label) && !n.kids ? n.id : null, cls: NT.has(n.label) ? (n.kids ? 'st' : 'nt' + (st.sel === n.id ? ' hot' : '')) : n.label === 'num' || /\d/.test(n.label) ? 'lit' : 'op', kids: (n.kids || []).map(disp) });
          const leaves = n => n.kids && n.kids.length ? n.kids.flatMap(leaves) : [n];
          const draw = () => {
            api.svg(M.fitTree(disp(st.gt), 640, 440, { dx: 58, dy: 58 }));
            const sel = st.sel != null ? find(st.gt, st.sel) : null;
            pick.innerHTML = sel ? `<span class="gr-pick"><b>${sel.label} →</b>${G[sel.label].map((r, k) => `<button class="sbtn" data-k="${k}">${r.join(' ')}</button>`).join('')}</span>` : leaves(st.gt).some(l => NT.has(l.label)) ? '<span class="gr-pick">Click a dashed box to expand it</span>' : '<span class="gr-pick">✔ A finished sentence!</span>';
            pick.insertAdjacentHTML('beforeend', '<button class="sbtn" data-reset>Start over</button><button class="sbtn" data-rand>🎲 Random sentence</button>');
          };
          const pick = document.createElement('div'); pick.className = 'overlay bottom'; api.stage.parentNode.appendChild(pick); api.onLeave(() => pick.remove());
          const expand = (n, k) => { uid = maxId(st.gt) + 1; n.kids = G[n.label][k].map(s => ({ label: s === 'num' ? String(1 + Math.floor(Math.random() * 9)) : s, kids: NT.has(s) ? null : [], id: uid++ })); n.rule = k; };
          pick.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.reset != null) { st.gt = { label: 'Expr', kids: null, id: 0 }; st.sel = null; }
            else if (b.dataset.rand != null) { st.gt = { label: 'Expr', kids: null, id: 0 }; let guard = 0;
              const grow = (n, d) => { if (!NT.has(n.label)) return; const k = d > 3 || guard > 9 ? G[n.label].length - 1 : Math.random() < 0.45 ? 0 : G[n.label].length - 1; guard++; expand(n, k); n.kids.forEach(c => grow(c, d + 1)); };
              grow(st.gt, 0); st.sel = null; }
            else if (b.dataset.k != null) { const n = find(st.gt, st.sel); expand(n, +b.dataset.k); st.last = [n.label, +b.dataset.k]; const nx = leaves(st.gt).find(l => NT.has(l.label) && !l.kids); st.sel = nx ? nx.id : null; if (!nx) api.toast('Only terminals left: that’s a valid Mini expression.'); }
            draw(); api.refresh(); });
          onClick(api, id => { st.sel = +id; draw(); api.refresh(); });
          if (st.sel == null && !st.gt.kids) st.sel = 0;
          draw();
        },
        code: st => ({ title: 'The expression grammar', lines: GLINES, hl: st.last ? [ruleLine(st.last[0], st.last[1])] : [] }),
        panel: st => { const leaves = n => n.kids && n.kids.length ? n.kids.flatMap(leaves) : [n]; const L = st.gt ? leaves(st.gt) : []; return { title: 'Sentence so far', rows: [{ k: 'Leaves', v: L.map(l => esc(l.label)).join(' ') || 'Expr', hl: true }, { k: 'Non-terminals left', v: L.filter(l => NT.has(l.label)).length }], foot: 'Every sentence you can build this way is a legal expression. The set of all of them is the <b>language</b> of the grammar.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Derivations, step by step', tag: 'Play',
        body: `<p>Going the other way, from a <b>given</b> input back to the rules, is what a parser does. The chain of replacements is a <b>derivation</b>, and the tree it draws is the <b>parse tree</b>.</p>
               <p>Step through <code>1 + 2 * 3</code>. A <b>leftmost</b> derivation always expands the leftmost non-terminal; flip to <b>rightmost</b>.</p>`,
        note: ['Same tree', 'Leftmost and rightmost derivations take steps in a different order, but build the <b>same tree</b>. Top-down parsers find leftmost derivations; bottom-up (LR) parsers find rightmost ones, backwards.'],
        scene(api) {
          const st = api.st; let timer = null;
          const D = () => { try { return derive(cst(st.dsrc), st.right); } catch (e) { return null; } };
          const draw = () => { const d = D(); if (!d) { api.svg(M.svgWrap(640, 300, `<text class="mcc-b" x="320" y="150" text-anchor="middle" style="fill:var(--bad)">Use numbers, + * ( ) only</text>`)); return; }
            const f = d[Math.min(st.di, d.length - 1)], root = d[d.length - 1].form; const tree = cst(st.dsrc);
            api.svg(M.fitTree(dispTree(tree, f.open), 640, 440, { dx: 50, dy: 54 })); };
          const o = api.overlay(`<input class="sinput" id="gr-d" value="${esc(st.dsrc)}" spellcheck="false" style="width:240px">`);
          o.querySelector('#gr-d').oninput = e => { st.dsrc = e.target.value; st.di = 0; stop(); draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom'; b.innerHTML = `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="n">Step ▶</button><button class="sbtn ${st.right ? 'pri' : ''}" data-a="lr">${st.right ? 'Rightmost' : 'Leftmost'}</button>`;
          api.stage.parentNode.appendChild(b);
          const stop = () => { clearInterval(timer); timer = null; b.querySelector('[data-a=play]').textContent = '▶ Play'; };
          api.onLeave(() => { stop(); b.remove(); });
          const step = d => { const n = (D() || [1]).length; st.di = Math.max(0, Math.min(n - 1, st.di + d)); draw(); api.refresh(); if (st.di >= n - 1) stop(); };
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const a = x.dataset.a;
            if (a === 'n') { stop(); step(1); } else if (a === 'b') { stop(); step(-1); } else if (a === 'lr') { st.right = !st.right; st.di = 0; x.textContent = st.right ? 'Rightmost' : 'Leftmost'; x.classList.toggle('pri', st.right); stop(); draw(); api.refresh(); }
            else { if (timer) return stop(); if (st.di >= (D() || [1]).length - 1) st.di = 0; x.textContent = '⏸ Pause'; timer = setInterval(() => step(1), 700); } });
          draw();
        },
        code: st => { let d; try { d = derive(cst(st.dsrc), st.right); } catch (e) { return { title: 'Derivation', lines: ['<span class="c">// ' + esc(e.message) + '</span>'] }; } const k = Math.min(st.di, d.length - 1); const lines = d.slice(0, k + 1).map((s, i) => (i ? '⇒ ' : '  ') + formStr(s.form, i < k ? d[i + 1].at : -1)); const off = Math.max(0, lines.length - 14); return { title: `${st.right ? 'Rightmost' : 'Leftmost'} derivation (${k} of ${d.length - 1})`, lines: lines.slice(off), hl: [lines.length - 1 - off] }; },
        panel: st => { let d; try { d = derive(cst(st.dsrc), st.right); } catch (e) { return { title: 'Derivation', rows: [] }; } const k = Math.min(st.di, d.length - 1), s = d[k]; return { title: 'This step', rows: [{ k: 'Expanded', v: s.x ? s.x.label : '–', hl: true }, { k: 'Using rule', v: s.x ? esc(s.x.label + ' → ' + s.x.kids.map(c => c.label).join(' ')) : '–' }, { k: 'Steps total', v: d.length - 1 }], foot: 'Notice how <code>2 * 3</code> ends up deeper in the tree than <code>+</code>: the grammar itself encodes that <b>* binds tighter</b>.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Ambiguity: one input, many trees', tag: 'Play',
        body: `<p>Here is a simpler-looking grammar: <code>E → E + E | E - E | E * E | num</code>. The trouble: <code>1 - 2 - 3</code> now has <b>two</b> parse trees, and they compute different answers.</p>
               <p>A grammar with more than one tree for some input is <b>ambiguous</b>. Flip through every tree and compare the values.</p>`,
        note: ['It gets worse', 'With n operators the number of trees is the n-th <b>Catalan number</b>: 1, 2, 5, 14, 42… A 10-operator expression has 16,796 readings.'],
        scene(api) {
          const st = api.st;
          const T = () => { try { return allTrees(st.asrc); } catch (e) { return { err: e.message }; } };
          const draw = () => { const t = T(); if (t.err) { api.svg(M.svgWrap(640, 300, `<text class="mcc-b" x="320" y="150" text-anchor="middle" style="fill:var(--bad)">Write it ${esc(t.err)}</text>`)); return; }
            const i = st.ai % t.length, tr = wrapE(t[i]); const vals = t.map(x => x.v);
            const post = (vw, vh, ox, oy) => `<text class="mcc-b" x="${vw / 2}" y="${oy - 34}" text-anchor="middle">Tree ${i + 1} of ${t.length} · value <tspan style="fill:var(--on)">${tr.v}</tspan></text>`;
            api.svg(M.fitTree(tr, 640, 440, { dx: 56, dy: 58, post, padT: 100 }));
            vbar.innerHTML = vals.map((v, k) => `<button class="sbtn ${k === i ? 'pri' : ''}" data-t="${k}">${v}</button>`).join('') + '<span style="width:12px"></span>' + ['1 - 2 - 3', '1 + 2 * 3', '8 / 4 / 2', '1 - 2 * 3 + 4'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('');
          };
          const o = api.overlay(`<input class="sinput" id="gr-a" value="${esc(st.asrc)}" spellcheck="false" style="width:240px">`);
          o.querySelector('#gr-a').oninput = e => { st.asrc = e.target.value; st.ai = 0; draw(); api.refresh(); };
          const vbar = document.createElement('div'); vbar.className = 'overlay bottom'; api.stage.parentNode.appendChild(vbar); api.onLeave(() => vbar.remove());
          vbar.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.p) { st.asrc = x.dataset.p; o.querySelector('#gr-a').value = st.asrc; st.ai = 0; } else st.ai = +x.dataset.t; draw(); api.refresh(); });
          draw();
        },
        code: st => { let t; try { t = allTrees(st.asrc); } catch (e) { return { title: 'Ambiguous grammar', lines: ['E → E + E | E - E', '  | E * E | E / E | num'] }; } const show = n => n.kids.length ? '(' + show(n.kids[0]) + ' ' + n.kids[1].label + ' ' + show(n.kids[2]) + ')' : n.label; return { title: `Every reading of ${esc(st.asrc)}`, lines: ['<span class="c">// E → E op E | num</span>', ''].concat(t.map(x => `${esc(show(x))}  = <span class="n">${x.v}</span>`)), hl: [2 + st.ai % t.length] }; },
        panel: st => { let t; try { t = allTrees(st.asrc); } catch (e) { return { title: 'Trees', rows: [] }; } const vs = [...new Set(t.map(x => x.v))]; return { title: `${t.length} parse tree${t.length > 1 ? 's' : ''}`, rows: [{ k: 'Different answers', v: vs.length, hl: vs.length > 1 }, { k: 'Values', v: vs.join(', ') }], foot: 'A compiler can’t guess which one you meant. The grammar has to rule out all but one.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Precedence and associativity', tag: 'Concept',
        body: `<p>The fix is to <b>layer</b> the grammar, one level per precedence: <i>Expr</i> handles <code>+ -</code>, <i>Term</i> handles <code>* /</code>. Lower levels bind tighter.</p>
               <p><b>Associativity</b> is which side recurses. <code>Expr → Expr - Term</code> is left-associative. Toggle it and watch <code>8 - 4 - 2</code> change its answer.</p>`,
        note: ['Mini’s rules', 'In Mini, <code>* /</code> beat <code>+ -</code>, which beat comparisons, and every operator is <b>left-associative</b>, just like C. Exponent operators like Python’s <code>**</code> are usually right-associative.'],
        scene(api) {
          const st = api.st;
          const draw = () => { let t; try { t = cst(st.psrc, { right: st.assoc === 'right', flat: st.flat }); } catch (e) { api.svg(M.svgWrap(640, 300, `<text class="mcc-b" x="320" y="150" text-anchor="middle" style="fill:var(--bad)">${esc(e.message)}</text>`)); return; }
            api.svg(M.fitTree(dispTree(t), 640, 440, { dx: 46, dy: 50, padT: 96, post: (vw, vh, ox, oy) => `<text class="mcc-b" x="${vw / 2}" y="${oy - 32}" text-anchor="middle">value = <tspan style="fill:var(--on)">${t.v}</tspan></text>` })); };
          const o = api.overlay(`<input class="sinput" id="gr-p" value="${esc(st.psrc)}" spellcheck="false" style="width:240px">`);
          o.querySelector('#gr-p').oninput = e => { st.psrc = e.target.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = `<button class="sbtn ${st.assoc === 'left' ? 'pri' : ''}" data-a="left">Left</button><button class="sbtn ${st.assoc === 'right' ? 'pri' : ''}" data-a="right">Right</button><button class="sbtn ${st.flat ? 'pri' : ''}" data-f>${st.flat ? 'Layers: OFF' : 'Layers: ON'}</button>` + ['8 - 4 - 2', '1 + 2 * 3'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('');
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return;
            if (x.dataset.a) { st.assoc = x.dataset.a; b.querySelectorAll('[data-a]').forEach(y => y.classList.toggle('pri', y === x)); }
            else if (x.dataset.f != null) { st.flat = !st.flat; x.textContent = st.flat ? 'Layers: OFF' : 'Layers: ON'; x.classList.toggle('pri', st.flat); if (st.flat) api.toast('Without layers, <b>1 + 2 * 3</b> is read as (1 + 2) * 3 = 9'); }
            else { st.psrc = x.dataset.p; o.querySelector('#gr-p').value = st.psrc; }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'The grammar you are using', lines: st.flat ? (st.assoc === 'left' ? ['Expr   → Expr <span class="s">op</span> Factor', '       | Factor', 'Factor → <span class="s">num</span> | <span class="s">(</span> Expr <span class="s">)</span>', '', '<span class="c">// op = + - * /  (all one level!)</span>'] : ['Expr   → Factor <span class="s">op</span> Expr', '       | Factor', 'Factor → <span class="s">num</span> | <span class="s">(</span> Expr <span class="s">)</span>', '', '<span class="c">// op = + - * /  (all one level!)</span>'])
          : st.assoc === 'left' ? ['Expr   → Expr <span class="s">+ -</span> Term   <span class="c">// left</span>', '       | Term', 'Term   → Term <span class="s">* /</span> Factor', '       | Factor', 'Factor → <span class="s">num</span> | <span class="s">(</span> Expr <span class="s">)</span>'] : ['Expr   → Term <span class="s">+ -</span> Expr   <span class="c">// right</span>', '       | Term', 'Term   → Factor <span class="s">* /</span> Term', '       | Factor', 'Factor → <span class="s">num</span> | <span class="s">(</span> Expr <span class="s">)</span>'], hl: [0] }),
        panel: st => { let v = '–', v2 = '–'; try { v = cst(st.psrc, { right: st.assoc === 'right', flat: st.flat }).v; v2 = cst(st.psrc).v; } catch (e) {} return { title: esc(st.psrc), rows: [{ k: 'This grammar gives', v, hl: true }, { k: 'Mini’s grammar gives', sub: 'layered, left-assoc', v: v2 }], foot: v === v2 ? 'Same answer as Mini.' : '<b style="color:var(--bad)">Different!</b> The grammar alone decides the meaning.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'EBNF and railroad diagrams', tag: 'Concept',
        body: `<p>Plain BNF needs a new rule for every repeat and option. <b>EBNF</b> adds shorthand: <code>{ x }</code> means repeat zero or more times, <code>[ x ]</code> means optional, <code>|</code> means or.</p>
               <p>Each EBNF rule draws as a <b>railroad diagram</b>: any path you can ride is legal. Click a purple box to jump to its rule.</p>`,
        note: ['Where you’ve seen them', 'The JSON website (json.org) and SQLite’s documentation describe their whole syntax with railroad diagrams like these.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const d = rr(RR[st.rule]), W = Math.max(500, d.w + 100), x0 = (W - d.w) / 2, y0 = 120 + d.up;
            let s = `<text class="mcc-b" x="${x0 - 30}" y="${y0 - d.up - 30}">${st.rule}</text><circle class="gr-dot" cx="${x0 - 22}" cy="${y0}" r="6"/><path class="gr-rr" d="M${x0 - 16} ${y0}H${x0}M${x0 + d.w} ${y0}H${x0 + d.w + 16}"/><circle class="gr-dot" cx="${x0 + d.w + 22}" cy="${y0}" r="6" style="fill:var(--ink)"/>`;
            s += d.s(x0, y0);
            s += `<circle class="gr-dot" r="7"><animateMotion dur="${2 + d.w / 200}s" repeatCount="indefinite" path="M${x0 - 22} ${y0}H${x0 + d.w + 22}"/></circle>`;
            api.svg(M.svgWrap(W, Math.max(W * 0.62, y0 + d.dn + 90), s)); };
          onClick(api, id => { if (id.startsWith('r-') && RR[id.slice(2)]) { st.rule = id.slice(2); sync(); draw(); api.refresh(); } });
          const b = api.overlay(Object.keys(RR).map(k => `<button class="sbtn ${k === st.rule ? 'pri' : ''}" data-r="${k}">${k}</button>`).join('') + `<button class="sbtn" data-e>${st.ebnf ? 'Show BNF' : 'Show EBNF'}</button>`, 'bottom');
          const sync = () => b.querySelectorAll('[data-r]').forEach(y => y.classList.toggle('pri', y.dataset.r === st.rule));
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.r) st.rule = x.dataset.r; else { st.ebnf = !st.ebnf; x.textContent = st.ebnf ? 'Show BNF' : 'Show EBNF'; } sync(); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: st.ebnf ? 'Mini in EBNF' : 'The same rules in plain BNF', lines: st.ebnf ? Object.keys(EBNF).map(k => esc(EBNF[k])) : Object.keys(BNF).flatMap(k => BNF[k].map(esc)), hl: st.ebnf ? [Object.keys(EBNF).indexOf(st.rule)] : [] }),
        panel: st => ({ title: 'Notation', rows: [{ k: '<code>{ x }</code>', sub: 'zero or more', v: 'loop back' }, { k: '<code>[ x ]</code>', sub: 'optional', v: 'bypass' }, { k: '<code>a | b</code>', sub: 'choice', v: 'fork' }, { k: '<code>"let"</code>', sub: 'terminal', v: 'rounded' }], foot: 'EBNF’s <code>{ }</code> loop maps straight onto a <code>while</code> loop in a hand-written parser: next lesson.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Why regex can’t count brackets', tag: 'Deep dive',
        body: `<p>Why not describe everything with regular expressions? Because a DFA has a <b>fixed number of states</b>, so it can only count up to a fixed depth. Nesting can go deeper than any limit.</p>
               <p>Type brackets. The DFA has <b>${'k'}</b> states to track depth; the stack never runs out. Push the nesting past the DFA’s limit.</p>`,
        note: ['The theory', 'This is the <b>pumping lemma</b>: no regular language contains exactly the balanced strings. Grammars plus a <b>stack</b> (a pushdown automaton) can. That’s the jump from lexer to parser.'],
        scene(api) {
          const st = api.st;
          const run = () => { let d = 0, dfa = 0, lost = false, bad = false; for (const c of st.br) { if (c === '(') { d++; if (dfa < st.k - 1) dfa++; else lost = true; } else if (c === ')') { d--; if (d < 0) bad = true; if (!lost) dfa = Math.max(0, dfa - 1); } } return { d, dfa, lost, bad, ok: !bad && d === 0 }; };
          const draw = () => {
            const r = run(); Iso.reset(44); let s = "";
            s += Iso.box(-0.5, -0.5, -0.35, st.k * 1.5 + 0.4, 1.9, 0.35, { cls: 'board' });
            for (let i = 0; i < st.k; i++) s += Iso.box(i * 1.5, 0, 0, 1.1, 1.1, i === r.dfa && !r.lost ? 0.9 : 0.4, { cls: 'plain ' + (r.lost ? (i === st.k - 1 ? 'gr-bad' : '') : i === r.dfa ? 'gr-par pop' : ''), extra: Iso.textL(i * 1.5 + 0.55, 1.1, i === r.dfa ? 0.45 : 0.2, 'd' + i, '', 11) });
            s += Iso.pill((st.k * 1.5) / 2 - 0.3, 0.5, 1, r.lost ? 'DFA: lost count!' : `DFA: depth ${r.dfa}`, r.lost ? 'on' : 'soft', 50);
            // stack tower
            const sx = 3, sy = 4.2; s += Iso.box(sx - 0.4, sy - 0.4, -0.35, 2, 2, 0.35, { cls: 'board' });
            for (let i = 0; i < Math.max(0, Math.min(r.d, 14)); i++) s += Iso.box(sx, sy, i * 0.5, 1.2, 1.2, 0.45, { cls: 'plain gr-par' + (i === r.d - 1 ? ' pop' : ''), extra: Iso.textL(sx + 0.6, sy + 1.2, i * 0.5 + 0.22, '(', '', 11) });
            s += Iso.pill(sx + 0.6, sy + 0.6, Math.max(0, Math.min(r.d, 14)) * 0.5 + 0.2, r.bad ? 'stack: underflow ✖' : r.d ? `stack: ${r.d} deep` : r.ok ? 'stack: empty ✔' : 'stack', r.bad ? 'on' : r.ok ? 'acc' : 'soft', 40);
            api.svg(Iso.svg(s, 40, 600, 400));
          };
          const o = api.overlay(`<input class="sinput" id="gr-b" value="${esc(st.br)}" spellcheck="false" style="width:260px"><span class="slider">DFA states <input type="range" min="2" max="6" value="${st.k}" id="gr-k"><b>${st.k}</b></span>`);
          o.querySelector('#gr-b').oninput = e => { st.br = e.target.value.replace(/[^()]/g, ''); e.target.value = st.br; draw(); api.refresh(); };
          o.querySelector('#gr-k').oninput = e => { st.k = +e.target.value; e.target.nextElementSibling.textContent = st.k; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom'; b.innerHTML = `<button class="sbtn pri" data-c="(">( push</button><button class="sbtn pri" data-c=")">) pop</button><button class="sbtn" data-c="x">Clear</button><button class="sbtn" data-c="deep">(((((())))))</button>`;
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const c = x.dataset.c; st.br = c === 'x' ? '' : c === 'deep' ? '(((((())))))' : st.br + c; o.querySelector('#gr-b').value = st.br; draw(); api.refresh(); const r = run(); if (r.lost && c === '(') api.toast(`Depth ${r.d} doesn’t fit in ${st.k} states: the DFA can’t keep count.`); });
          draw();
        },
        code: st => ({ title: 'Balanced brackets as a grammar', lines: ['<span class="c">// no regex can say this:</span>', 'Bal → <span class="s">(</span> Bal <span class="s">)</span> Bal', '    | ε', '', '<span class="c">// a parser uses a stack instead:</span>', '<span class="k">for</span> c <span class="k">in</span> s:', '  <span class="k">if</span> c == <span class="s">"("</span>: stack.push(c)', '  <span class="k">elif</span> <span class="k">not</span> stack: <span class="k">return</span> False', '  <span class="k">else</span>: stack.pop()', '<span class="k">return</span> <span class="k">not</span> stack'] }),
        panel: st => { let d = 0, m = 0, bad = false; for (const c of st.br) { d += c === '(' ? 1 : -1; if (d < 0) bad = true; m = Math.max(m, d); } return { title: 'Who gets it right?', rows: [{ k: 'Max depth', v: m }, { k: 'DFA can track', sub: st.k + ' states', v: 'depth ≤ ' + (st.k - 1) }, { k: 'DFA verdict', v: m > st.k - 1 ? 'unreliable' : (!bad && d === 0 ? 'balanced' : 'not balanced'), hl: m > st.k - 1 }, { k: 'Stack verdict', v: !bad && d === 0 ? 'balanced' : 'not balanced' }], foot: 'Add more states and the DFA copes a little deeper, but a deeper input always exists.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Grammars describe structure; derivations and parse trees connect input to rules; layering fixes ambiguity. Next: turning the grammar into a real <b>recursive-descent parser</b>.</p>`,
        quiz: [
          { q: 'With <code>E → E - E | num</code>, how many parse trees does <code>1 - 2 - 3</code> have?', o: ['1', '2', '3', '6'], a: 1, why: '(1 - 2) - 3 and 1 - (2 - 3): the grammar is ambiguous.' },
          { q: 'Which rule makes <code>-</code> left-associative?', o: ['Expr → Term - Expr', 'Expr → Expr - Term', 'Term → Term * Factor', 'Factor → ( Expr )'], a: 1, why: 'The left side recurses, so the leftmost subtraction ends up deepest and is done first.' },
          { q: 'Why can’t a regex match balanced brackets of any depth?', o: ['Brackets are not ASCII', 'A DFA has finitely many states, so it can only count so far', 'Regexes can’t match ( at all', 'It can, with enough backslashes'], a: 1, why: 'Unbounded nesting needs unbounded memory: a stack.' },
        ],
        scene(api) { api.svg(M.fitTree(dispTree(cst('1 + 2 * 3')), 640, 420, { dx: 50, dy: 54 })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Grammar', sub: 'rules, terminals, non-terminals', v: 'CFG' }, { k: 'Derivation', sub: 'leftmost / rightmost', v: '⇒' }, { k: 'Ambiguity', sub: 'two trees, two meanings', v: '1-2-3' }, { k: 'Layers', sub: 'precedence + associativity', v: 'Expr/Term/Factor' }], foot: 'Next: <b>Recursive-Descent Parsing</b>.' }),
      },
    ],
  });
})();
