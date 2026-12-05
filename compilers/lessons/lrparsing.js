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

// Lesson · Bottom-Up (LR) Parsing
(() => {
  const M = window.MiniCC, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .lr-c{fill:var(--panel);stroke:var(--line)} svg .lr-c.h{fill:var(--panel2)} svg .lr-c.s{fill:var(--accent-soft)} svg .lr-c.r{fill:#ece4ff} svg .lr-c.a{fill:#c9f0d0} svg .lr-c.x{fill:#ffd6d3}
    :root[data-theme=dark] svg .lr-c.r{fill:#2c2346} :root[data-theme=dark] svg .lr-c.a{fill:#1d3b25} :root[data-theme=dark] svg .lr-c.x{fill:#4a2020}
    svg .lr-c.hot{fill:var(--on);stroke:var(--ink);stroke-width:2} svg .lr-c.row{fill:var(--on-soft)} svg [data-id] .lr-c{cursor:pointer} svg [data-id]:hover .lr-c{stroke:var(--accent);stroke-width:2}
    svg .lr-t{fill:var(--ink);font:700 12px var(--mono)} svg .lr-t.dim{fill:var(--ink3)}
    svg .box.lr-st .ft{fill:var(--accent-soft)} svg .box.lr-top .ft{fill:var(--on)} svg .box.lr-in .ft{fill:var(--panel2)} svg .box.lr-in{opacity:.8} svg .box.lr-nt .ft{fill:#b9a2ff} svg .box.lr-bad .ft{fill:var(--bad)}
    svg .lr-card rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .lr-card.sel rect{stroke:var(--accent);stroke-width:2.5;fill:var(--accent-soft)} svg .lr-card.cur rect{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5}
    svg .lr-card text{fill:var(--ink);font:600 10.5px var(--mono)} svg .lr-card text.h{font:800 12px var(--sans)} svg .lr-card{cursor:pointer}
    .lr-q{display:flex;flex-direction:column;gap:8px;position:absolute;left:24px;right:24px;top:20px}
    .lr-cf{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font:600 13px var(--sans)} .lr-cf code{font-size:12px} .lr-cf .sp{flex:1}
    .lr-cf button{border:1px solid var(--line);background:var(--panel2);border-radius:8px;padding:4px 10px;font:700 12px var(--sans);cursor:pointer;color:var(--ink)} .lr-cf button.on{background:var(--accent);border-color:var(--accent);color:#fff}`;
  document.head.appendChild(css);

  // ───────── SLR(1) table generator ─────────
  function slr(start, prods) {
    const P = [["S'", [start]]].concat(prods), NT = [...new Set(P.map(p => p[0]))], isNT = x => NT.includes(x);
    const T = [...new Set(P.flatMap(p => p[1]).filter(x => !isNT(x)))].concat(['$']);
    const first = {}; NT.forEach(n => first[n] = new Set());
    for (let ch = true; ch;) { ch = false; P.forEach(([A, r]) => { const f = isNT(r[0]) ? first[r[0]] : new Set([r[0]]); f.forEach(x => { if (!first[A].has(x)) { first[A].add(x); ch = true; } }); }); }
    const follow = {}; NT.forEach(n => follow[n] = new Set()); follow["S'"].add('$');
    for (let ch = true; ch;) { ch = false; P.forEach(([A, r]) => r.forEach((B, i) => { if (!isNT(B)) return; const add = i + 1 < r.length ? (isNT(r[i + 1]) ? first[r[i + 1]] : new Set([r[i + 1]])) : follow[A]; add.forEach(x => { if (!follow[B].has(x)) { follow[B].add(x); ch = true; } }); })); }
    const key = I => [...I].sort().join(' ');
    const closure = I => { const out = new Set(I), st = [...I]; while (st.length) { const [p, d] = st.pop().split('.').map(Number), B = P[p][1][d]; if (B && isNT(B)) P.forEach((q, k) => { if (q[0] === B && !out.has(k + '.0')) { out.add(k + '.0'); st.push(k + '.0'); } }); } return out; };
    const go = (I, X) => closure(new Set([...I].filter(it => { const [p, d] = it.split('.').map(Number); return P[p][1][d] === X; }).map(it => { const [p, d] = it.split('.').map(Number); return p + '.' + (d + 1); })));
    const S = [closure(new Set(['0.0']))], idx = { [key(S[0])]: 0 }, tr = [];
    for (let i = 0; i < S.length; i++) { tr[i] = {}; const syms = [...new Set([...S[i]].map(it => { const [p, d] = it.split('.').map(Number); return P[p][1][d]; }).filter(Boolean))];
      syms.forEach(X => { const J = go(S[i], X), k = key(J); if (!(k in idx)) { idx[k] = S.length; S.push(J); } tr[i][X] = idx[k]; }); }
    const action = S.map(() => ({})), gotoT = S.map(() => ({}));
    const add = (i, a, v) => { (action[i][a] = action[i][a] || []); if (!action[i][a].includes(v)) action[i][a].push(v); };
    S.forEach((I, i) => { [...I].forEach(it => { const [p, d] = it.split('.').map(Number), r = P[p][1];
      if (d < r.length) { if (!isNT(r[d])) add(i, r[d], 's' + tr[i][r[d]]); }
      else if (p === 0) add(i, '$', 'acc'); else follow[P[p][0]].forEach(a => add(i, a, 'r' + p)); });
      NT.forEach(n => { if (tr[i][n] != null) gotoT[i][n] = tr[i][n]; }); });
    const conflicts = []; action.forEach((row, i) => Object.keys(row).forEach(a => { if (row[a].length > 1) conflicts.push({ s: i, a, opts: row[a] }); }));
    return { P, NT: NT.filter(n => n !== "S'"), T, S, action, gotoT, follow, first, tr, conflicts };
  }
  const G1 = slr('E', [['E', ['E', '+', 'T']], ['E', ['T']], ['T', ['T', '*', 'F']], ['T', ['F']], ['F', ['(', 'E', ')']], ['F', ['num']]]);
  const GA = slr('E', [['E', ['E', '+', 'E']], ['E', ['E', '*', 'E']], ['E', ['num']]]);
  const prodStr = (G, p) => G.P[p][0] + ' → ' + G.P[p][1].join(' ');
  const itemStr = (G, it) => { const [p, d] = it.split('.').map(Number), r = G.P[p][1].slice(); r.splice(d, 0, '•'); return G.P[p][0] + ' → ' + r.join(' '); };
  const lexT = src => { const raw = src.match(/\d+|[-+*/()]|\S/g) || []; return raw.map(v => /^\d+$/.test(v) ? { t: 'num', v } : { t: v, v }).concat([{ t: '$', v: '$' }]); };
  const calc = (lhs, kids) => { if (kids.length === 1) return kids[0].v; if (kids[0].label === '(') return kids[1].v; const o = kids[1].label, a = kids[0].v, b = kids[2].v; return o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : Math.trunc(a / b); };

  // run the table-driven parser, recording every move
  function run(G, src, choose = {}) {
    const toks = lexT(src), F = []; let i = 0; const stack = [{ s: 0, sym: '', node: null }];
    const snap = (act, msg, ex = {}) => F.push(Object.assign({ stack: stack.slice(), i, act, msg }, ex));
    snap(null, 'Start: state 0 on the stack, all input remaining.');
    for (let guard = 0; guard < 200; guard++) {
      const s = stack[stack.length - 1].s, a = toks[i].t, acts = G.action[s][a];
      if (!acts) { snap('err', `No action for state ${s} on <b>${esc(a)}</b>: syntax error.`, { cell: [s, a], err: 1 }); break; }
      const act = acts.length > 1 ? (choose[s + ',' + a] || acts.find(x => x[0] === 's') || acts[0]) : acts[0];
      if (act === 'acc') { snap('acc', '✔ <b>Accept</b>: the whole input reduced to E.', { cell: [s, a], done: 1 }); break; }
      if (act[0] === 's') { const n = +act.slice(1); stack.push({ s: n, sym: a, node: { label: toks[i].v, kids: [], cls: a === 'num' ? 'lit' : 'op', v: +toks[i].v } }); i++; snap(act, `<b>Shift</b> ${esc(toks[i - 1].v)} and go to state ${n}.`, { cell: [s, a] }); }
      else { const p = +act.slice(1), [A, r] = G.P[p], kids = stack.splice(stack.length - r.length, r.length).map(x => x.node), top = stack[stack.length - 1].s, g = G.gotoT[top][A];
        const node = { label: A, kids, cls: 'st', v: calc(A, kids) }; stack.push({ s: g, sym: A, node });
        snap(act, `<b>Reduce</b> by ${esc(prodStr(G, p))}: pop ${r.length}, then GOTO(${top}, ${A}) = ${g}.`, { cell: [s, a], gcell: [top, A], p, conflict: acts.length > 1 }); }
    }
    return { F, toks };
  }
  const actName = a => a == null ? '' : a === 'acc' ? 'accept' : a === 'err' ? 'error' : a[0] === 's' ? 'shift ' + a.slice(1) : 'reduce ' + a.slice(1);

  // flat table for a grammar, with optional highlight cell
  function tableSVG(G, o = {}) {
    const cols = G.T.concat(G.NT), cw = 44, rh = 24, x0 = 60, y0 = 30; let s = '';
    s += `<text class="mcc-s" x="${x0 + G.T.length * cw / 2}" y="${y0 - 10}" text-anchor="middle">ACTION</text><text class="mcc-s" x="${x0 + G.T.length * cw + G.NT.length * cw / 2}" y="${y0 - 10}" text-anchor="middle">GOTO</text>`;
    s += `<rect class="lr-c h" x="${x0 - 46}" y="${y0}" width="46" height="${rh}"/><text class="lr-t" x="${x0 - 23}" y="${y0 + 16}" text-anchor="middle">state</text>`;
    cols.forEach((c, j) => s += `<rect class="lr-c h" x="${x0 + j * cw}" y="${y0}" width="${cw}" height="${rh}"/><text class="lr-t" x="${x0 + j * cw + cw / 2}" y="${y0 + 16}" text-anchor="middle">${esc(c)}</text>`);
    G.S.forEach((_, i) => { const y = y0 + (i + 1) * rh, rowHot = o.row === i;
      s += `<rect class="lr-c ${rowHot ? 'row' : 'h'}" x="${x0 - 46}" y="${y}" width="46" height="${rh}"/><text class="lr-t" x="${x0 - 23}" y="${y + 16}" text-anchor="middle">${i}</text>`;
      cols.forEach((c, j) => { const isT = j < G.T.length, v = isT ? (G.action[i][c] || []) : (G.gotoT[i][c] != null ? [String(G.gotoT[i][c])] : []);
        const hot = (o.cell && o.cell[0] === i && o.cell[1] === c) || (o.gcell && o.gcell[0] === i && o.gcell[1] === c);
        const cls = hot ? 'hot' : v.length > 1 ? 'x' : !v.length ? (rowHot ? 'row' : '') : isT ? (v[0] === 'acc' ? 'a' : v[0][0] === 's' ? 's' : 'r') : '';
        s += `<g data-id="c${i}|${esc(c)}"><rect class="lr-c ${cls}" x="${x0 + j * cw}" y="${y}" width="${cw}" height="${rh}"/><text class="lr-t" x="${x0 + j * cw + cw / 2}" y="${y + 16}" text-anchor="middle" style="${v.length > 1 ? 'font-size:9.5px' : ''}">${esc(v.join('/'))}</text></g>`; }); });
    return { s, w: x0 + cols.length * cw + 10, h: y0 + (G.S.length + 1) * rh + 10 };
  }
  function stackScene(api, G, f, toks, o = {}) {
    Iso.reset(o.u || 34); let s = '', x = 0;
    const items = f.stack.map((e, k) => ({ e, k })); const n = items.length;
    s += Iso.box(-0.5, -0.5, -0.35, Math.max(6, n * 1.45 + (toks.length - f.i) * 1.15 + 2.2), 2.1, 0.35, { cls: 'board' });
    items.forEach(({ e, k }) => { const top = k === n - 1, lab = k === 0 ? '⊥' : e.sym === 'num' ? e.node.label : e.sym;
      s += Iso.box(x, 0, 0, 1.25, 1.1, top ? 1.1 : 0.8, { cls: 'plain ' + (f.err && top ? 'lr-bad' : top ? 'lr-top' + (f.act && f.act !== 'err' ? ' pop' : '') : G.NT.includes(e.sym) ? 'lr-nt' : 'lr-st'), extra: Iso.textL(x + 0.62, 1.1, top ? 0.55 : 0.4, lab, '', 14) + Iso.textT(x + 0.62, 0.55, top ? 1.1 : 0.8, String(e.s), 'dark', 13) });
      x += 1.45; });
    x += 1;
    toks.slice(f.i).forEach((t, k) => { s += Iso.box(x, 0.15, 0, 0.95, 0.8, 0.45, { cls: 'plain lr-in', extra: Iso.textL(x + 0.48, 0.95, 0.22, t.v, '', 13) }); x += 1.15; });
    s += Iso.pill((n - 1) * 1.45 + 0.62, 0.55, 1.1, f.act ? actName(f.act) : 'start', f.err ? 'on' : f.act && f.act[0] === 'r' ? 'acc' : 'on', 40);
    s += Iso.pill(n * 1.45 + 1 + Math.max(0, toks.length - f.i - 1) * 0.58, 2.4, 0, 'remaining input', 'soft', 0) + Iso.pill((n - 1) * 0.72 + 0.3, 2.4, 0, 'stack', 'soft', 0);
    api.svg(Iso.svg(s, 40, 600, o.minH || 360));
  }
  // forest drawn with leaves aligned at the bottom
  function forestSVG(nodes, W, H, o = {}) {
    const T = nodes.map(n => M.treeSVG(n, { x: 0, y: 0, dx: 48, dy: 52 })), maxH = Math.max(0, ...T.map(t => t.h)); let s = '', x = 30;
    T.forEach((t, k) => { s += `<g transform="translate(${x + 20},${80 + maxH - t.h})" ${o.cls ? `class="${o.cls(k)}"` : ''}>${t.s}</g>`; x += t.w + 64; });
    const vw = Math.max(W * 0.6, x + 10), vh = Math.max(vw * 0.6, maxH + 200);
    return M.svgWrap(vw, vh, `<g transform="translate(${(vw - x) / 2},${(vh - maxH - 160) / 2})">${s}</g>` + (o.post || ''));
  }

  // ───────── step 1 puzzle: reduce by hand ─────────
  function handPath(src) {
    const { F, toks } = run(G1, src); const forms = [];
    F.forEach((f, k) => { const nx = F[k + 1]; if (nx && nx.act && nx.act[0] === 'r') { const syms = f.stack.slice(1).map(e => e.sym).concat(toks.slice(f.i, -1).map(t => t.t)); forms.push({ key: syms.join(' '), p: nx.p, pos: f.stack.length - 1 - G1.P[nx.p][1].length }); } });
    return forms;
  }
  const initForm = src => lexT(src).slice(0, -1).map(t => ({ sym: t.t, node: { label: t.v, kids: [], cls: t.t === 'num' ? 'lit' : 'op', v: +t.v } }));
  function candidates(form) {
    const out = []; G1.P.forEach(([A, r], p) => { if (p === 0) return; for (let i = 0; i + r.length <= form.length; i++) if (r.every((x, k) => form[i + k].sym === x)) out.push({ p, i }); });
    return out;
  }

  // ───────── LL vs LR ─────────
  const LLCODE = ['<span class="c">// E → E + T   (left-recursive)</span>', '<span class="k">function</span> parseE() {', '  parseE();        <span class="c">// first symbol is E…</span>', '  expect(<span class="s">"+"</span>);', '  parseT();', '}', '<span class="c">// parseE calls parseE calls parseE…</span>', '<span class="c">// before reading a single token</span>'];

  Course.register({
    id: 'lrparsing',
    state: () => ({ hsrc: '1 + 2 * 3', form: null, hl: null, src: '1 + 2 * 3', li: 0, sel: 0, cell: null, choose: {}, asrc: '1 + 2 * 3', ll: 0, llrun: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Building from the bottom', tag: 'Concept',
        body: `<p>Recursive descent works <b>top-down</b>: guess the rule, then read. <b>Bottom-up</b> parsing goes the other way: read tokens, and whenever the last few match a rule’s right side, <b>reduce</b> them to its left side.</p>
               <p>Do it by hand: pick reductions until only <code>E</code> remains. Careful, not every match is the right one.</p>`,
        note: ['Handles', 'The right match to reduce is called the <b>handle</b>. Reduce <code>E + T</code> too early in <code>1 + 2 * 3</code> and you get stuck with <code>E * F</code>, which no rule matches.'],
        scene(api) {
          const st = api.st; if (!st.form) st.form = initForm(st.hsrc);
          const draw = () => {
            const path = handPath(st.hsrc), cur = path.find(x => x.key === st.form.map(f => f.sym).join(' ')), cands = candidates(st.form);
            const done = st.form.length === 1 && st.form[0].sym === 'E';
            api.svg(forestSVG(st.form.map(f => f.node), 640, 400, { cls: k => st.hl && k >= st.hl.i && k < st.hl.i + G1.P[st.hl.p][1].length ? 'lr-hl' : '' }));
            bar.innerHTML = done ? `<span class="sbtn" style="cursor:default">✔ value = ${st.form[0].node.v}</span>` : cands.length ? cands.map((c, k) => `<button class="sbtn ${st.hint && cur && cur.p === c.p && cur.pos === c.i ? 'pri' : ''}" data-c="${k}">${esc(prodStr(G1, c.p))} <small style="opacity:.6">@${c.i + 1}</small></button>`).join('') : '<span class="sbtn" style="cursor:default;color:var(--bad)">Stuck! No rule matches.</span>';
            bar.insertAdjacentHTML('beforeend', `<button class="sbtn" data-h>${st.hint ? 'Hide handle' : 'Show the handle'}</button><button class="sbtn" data-r>↺</button>`);
          };
          const bar = document.createElement('div'); bar.className = 'overlay bottom'; api.stage.parentNode.appendChild(bar); api.onLeave(() => bar.remove());
          const o = api.overlay(`<input class="sinput" id="lr-h" value="${esc(st.hsrc)}" spellcheck="false" style="width:240px">`);
          o.querySelector('#lr-h').oninput = e => { st.hsrc = e.target.value; st.form = initForm(st.hsrc); draw(); api.refresh(); };
          bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.r != null) st.form = initForm(st.hsrc); else if (b.dataset.h != null) st.hint = !st.hint;
            else { const c = candidates(st.form)[+b.dataset.c], [A, r] = G1.P[c.p], kids = st.form.slice(c.i, c.i + r.length).map(f => f.node);
              st.form = st.form.slice(0, c.i).concat([{ sym: A, node: { label: A, kids, cls: 'st', v: calc(A, kids) } }], st.form.slice(c.i + r.length)); st.last = c.p;
              if (st.form.length === 1 && st.form[0].sym === 'E') api.toast(`Reduced all the way to E. Value ${st.form[0].node.v}.`);
              else if (!candidates(st.form).length) api.toast('Stuck: that wasn’t the handle. Press ↺ and try again.'); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'The grammar', lines: G1.P.slice(1).map((p, k) => `${k + 1}  ${p[0]} → ${p[1].map(x => G1.NT.includes(x) ? x : `<span class="s">${esc(x)}</span>`).join(' ')}`), hl: st.last ? [st.last - 1] : [] }),
        panel: st => { const f = st.form || []; return { title: 'Current form', rows: [{ k: 'Symbols', v: esc(f.map(x => x.sym === 'num' ? x.node.label : x.sym).join(' ')) || '–', hl: true }, { k: 'Pieces left', v: f.length }], foot: 'An LR parser always finds the handle automatically, using a stack and a table. That’s the rest of this lesson.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Shift and reduce', tag: 'Play',
        body: `<p>An LR parser keeps a <b>stack</b> and does one of two things each step. <b>Shift</b>: move the next token onto the stack. <b>Reduce</b>: the top of the stack is a handle, so replace it with the rule’s left side.</p>
               <p>Step through <code>1 + 2 * 3</code>. The number on each block is the parser’s <b>state</b>.</p>`,
        note: ['Why it waits', 'With <code>E + T</code> on the stack and <code>*</code> next, the parser <b>shifts</b> instead of reducing: the table knows a <code>*</code> must bind first.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => { const { F, toks } = run(G1, st.src), f = F[Math.min(st.li, F.length - 1)]; stackScene(api, G1, f, toks); cap.innerHTML = f.msg; };
          const cap = document.createElement('div'); cap.className = 'mcc-cap'; cap.style.top = '66px'; api.stage.parentNode.appendChild(cap); api.onLeave(() => cap.remove());
          const o = api.overlay(`<input class="sinput" id="lr-s" value="${esc(st.src)}" spellcheck="false" style="width:240px">`);
          o.querySelector('#lr-s').oninput = e => { st.src = e.target.value; st.li = 0; stop(); draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom'; b.innerHTML = `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="n">Step ▶</button><button class="sbtn" data-a="r">↺</button>` + ['1 + 2 * 3', '(1 + 2) * 3', '1 + + 2'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('');
          api.stage.parentNode.appendChild(b);
          const stop = () => { clearInterval(timer); timer = null; b.querySelector('[data-a=play]').textContent = '▶ Play'; };
          api.onLeave(() => { stop(); b.remove(); });
          const step = d => { const n = run(G1, st.src).F.length; st.li = Math.max(0, Math.min(n - 1, st.li + d)); draw(); api.refresh(); if (st.li >= n - 1) stop(); };
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const a = x.dataset.a;
            if (x.dataset.p) { stop(); st.src = x.dataset.p; o.querySelector('#lr-s').value = st.src; st.li = 0; draw(); api.refresh(); }
            else if (a === 'n') { stop(); step(1); } else if (a === 'b') { stop(); step(-1); } else if (a === 'r') { stop(); st.li = 0; draw(); api.refresh(); }
            else { if (timer) return stop(); if (st.li >= run(G1, st.src).F.length - 1) st.li = 0; x.textContent = '⏸ Pause'; timer = setInterval(() => step(1), 750); } });
          draw();
        },
        code: st => { const { F, toks } = run(G1, st.src), k = Math.min(st.li, F.length - 1); const rows = F.slice(0, k + 1).map(f => `${f.stack.slice(1).map(e => e.sym === 'num' ? e.node.label : e.sym).join(' ').padEnd(9, ' ')}│ ${toks.slice(f.i).map(t => t.v).join(' ').padEnd(10, ' ')}│ ${actName(f.act)}`); const off = Math.max(0, rows.length - 13); return { title: 'stack     │ input      │ action', lines: rows.slice(off).map(esc), hl: [rows.length - 1 - off] }; },
        panel: st => { const { F } = run(G1, st.src), f = F[Math.min(st.li, F.length - 1)]; const sh = F.slice(0, st.li + 1).filter(x => x.act && x.act[0] === 's').length, rd = F.slice(0, st.li + 1).filter(x => x.act && x.act[0] === 'r').length; return { title: `Move ${Math.min(st.li, F.length - 1)} of ${F.length - 1}`, rows: [{ k: 'Shifts', v: sh }, { k: 'Reduces', v: rd }, { k: 'Stack height', v: f.stack.length - 1, hl: true }, { k: 'Result', v: F[F.length - 1].done ? 'accept' : 'syntax error' }], foot: 'Read the reduces in order, backwards: that’s a <b>rightmost derivation</b>. LR = Left-to-right scan, Rightmost derivation in reverse.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The parse table', tag: 'Concept',
        body: `<p>How does it decide? It looks up (<b>state on top</b>, <b>next token</b>) in the <b>ACTION</b> table: <code>s5</code> means shift and go to state 5, <code>r6</code> means reduce by rule 6. After a reduce, the <b>GOTO</b> table says which state to enter.</p>
               <p>Step the same parse and follow the highlighted cells. Click any cell to decode it.</p>`,
        note: ['Generated, not written', 'Nobody fills this table in by hand: a tool computes it from the grammar. This one is a real <b>SLR(1)</b> table, built in your browser from the 6 rules.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const { F } = run(G1, st.src), f = F[Math.min(st.li, F.length - 1)]; const t = tableSVG(G1, { cell: st.cell || f.cell, gcell: st.cell ? null : f.gcell, row: f.stack[f.stack.length - 1].s }); api.svg(M.svgWrap(Math.max(520, t.w), Math.max(400, t.h + 50), t.s)); };
          const b = api.overlay(`<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="r">↺</button>`, 'bottom');
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const n = run(G1, st.src).F.length; st.cell = null; st.li = x.dataset.a === 'r' ? 0 : Math.max(0, Math.min(n - 1, st.li + (x.dataset.a === 'n' ? 1 : -1))); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const [s, c] = g.dataset.id.slice(1).split('|'); st.cell = [+s, c]; draw(); api.refresh(); });
          draw();
        },
        code: st => { const { F, toks } = run(G1, st.src), f = F[Math.min(st.li, F.length - 1)]; return { title: 'The LR driver loop', lines: ['<span class="k">loop</span>:', '  s = stack.top().state; a = next token', '  <span class="k">switch</span> ACTION[s][a]:', '    <span class="k">case</span> shift n:  push(a, n); advance()', '    <span class="k">case</span> reduce p: <span class="c">// p is A → β</span>', '      pop |β| entries', '      push(A, GOTO[stack.top().state][A])', '    <span class="k">case</span> accept:   <span class="k">return</span> tree', '    <span class="k">case</span> empty:    syntax error'], hl: !f.act ? [1] : f.act[0] === 's' ? [3] : f.act[0] === 'r' ? [4, 5, 6] : f.act === 'acc' ? [7] : [8] }; },
        panel: st => { const { F } = run(G1, st.src), f = F[Math.min(st.li, F.length - 1)], c = st.cell || f.cell; if (!c) return { title: 'Table', rows: [{ k: 'States', v: G1.S.length }, { k: 'Columns', v: G1.T.length + G1.NT.length }], foot: 'Press Step, or click a cell.' };
          const [s, a] = c, isT = G1.T.includes(a), v = isT ? (G1.action[s][a] || []) : (G1.gotoT[s][a] != null ? ['goto ' + G1.gotoT[s][a]] : []);
          return { title: `Cell [${s}, ${esc(a)}]`, rows: [{ k: 'Entry', v: esc(v.join(' / ')) || 'empty', hl: true }, { k: 'Means', v: !v.length ? 'syntax error' : esc(v.map(x => x === 'acc' ? 'accept' : x[0] === 's' ? 'shift, go to ' + x.slice(1) : x[0] === 'r' ? 'reduce ' + prodStr(G1, +x.slice(1)) : x).join(' / ')) }], foot: 'Empty cells are errors. That’s how an LR parser detects a syntax error at the <b>earliest possible token</b>.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Where the states come from', tag: 'Deep dive',
        body: `<p>Each state is a set of <b>LR(0) items</b>: rules with a dot showing how much has been seen. <code>E → E • + T</code> means “I have an E, and hope a + comes next”.</p>
               <p>Click a state to see its items and where each symbol leads. The highlighted card is the state on top of the stack in the parse you stepped.</p>`,
        note: ['The S in SLR', '<b>SLR</b> (Simple LR) reduces when the next token is in the rule’s FOLLOW set. <b>LALR</b> (used by yacc and bison) and <b>canonical LR(1)</b> use sharper lookaheads and accept more grammars.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const { F } = run(G1, st.src), f = F[Math.min(st.li, F.length - 1)], cur = f.stack[f.stack.length - 1].s; let s = '';
            const cw = 152, gap = 8, cols = 4;
            const H = G1.S.map(I => 22 + I.size * 14 + 6), rowsH = []; for (let r = 0; r < Math.ceil(G1.S.length / cols); r++) rowsH.push(Math.max(...H.slice(r * cols, r * cols + cols)));
            G1.S.forEach((I, i) => { const r = Math.floor(i / cols), c = i % cols, x = 10 + c * (cw + gap), y = 10 + rowsH.slice(0, r).reduce((a, b) => a + b + gap, 0);
              s += `<g class="lr-card ${i === st.sel ? 'sel' : ''} ${i === cur ? 'cur' : ''}" data-id="k${i}"><rect x="${x}" y="${y}" width="${cw}" height="${rowsH[r]}" rx="8"/><text class="h" x="${x + 8}" y="${y + 16}">State ${i}</text>`;
              [...I].forEach((it, k) => s += `<text x="${x + 8}" y="${y + 32 + k * 14}">${esc(itemStr(G1, it))}</text>`); s += '</g>'; });
            const tot = rowsH.reduce((a, b) => a + b + gap, 0) + 20;
            api.svg(M.svgWrap(cols * (cw + gap) + 12, Math.max(tot, 400), s)); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.sel = +g.dataset.id.slice(1); draw(); api.refresh(); });
          const b = api.overlay(`<button class="sbtn" data-a="b">◀ parse step</button><button class="sbtn pri" data-a="n">parse step ▶</button>`, 'bottom');
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const n = run(G1, st.src).F.length; st.li = Math.max(0, Math.min(n - 1, st.li + (x.dataset.a === 'n' ? 1 : -1))); st.sel = (() => { const f = run(G1, st.src).F[st.li]; return f.stack[f.stack.length - 1].s; })(); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: `State ${st.sel}: items`, lines: [...G1.S[st.sel]].map(it => esc(itemStr(G1, it))).concat(['', '<span class="c">// on symbol → next state</span>'], Object.keys(G1.tr[st.sel]).map(X => `${esc(X).padEnd(4, ' ')} → state ${G1.tr[st.sel][X]}`)) }),
        panel: st => ({ title: `State ${st.sel}`, rows: [{ k: 'Items', v: G1.S[st.sel].size }, { k: 'Shifts / gotos', v: Object.keys(G1.tr[st.sel]).length }, { k: 'Can reduce', v: esc([...G1.S[st.sel]].filter(it => { const [p, d] = it.split('.').map(Number); return d === G1.P[p][1].length; }).map(it => it === '0.1' ? 'accept' : 'r' + it.split('.')[0]).join(', ')) || 'no', hl: true }], foot: `FOLLOW(E) = { ${[...G1.follow.E].join(' ')} }, FOLLOW(T) = { ${[...G1.follow.T].join(' ')} }. A complete item reduces only on these tokens.` }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Conflicts', tag: 'Play',
        body: `<p>Feed the generator the <b>ambiguous</b> grammar <code>E → E + E | E * E | num</code> and some cells get <b>two</b> entries: a <b>shift/reduce conflict</b>. The table can’t decide alone.</p>
               <p>Resolve each conflict yourself and watch what <code>1 + 2 * 3</code> means. This is exactly what bison’s <code>%left</code> declarations do.</p>`,
        note: ['bison says', 'Run bison on this grammar without precedence rules and it prints <code>conflicts: 4 shift/reduce</code>, then defaults to shift. Default shift happens to make everything right-associative.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const { F } = run(GA, st.asrc, st.choose), f = F[F.length - 1], top = f.stack.filter(e => e.node).map(e => e.node);
            const html = `<div class="lr-q">${GA.conflicts.map(c => { const k = c.s + ',' + c.a, cur = st.choose[k] || c.opts.find(x => x[0] === 's'); const red = c.opts.find(x => x[0] === 'r'), rule = prodStr(GA, +red.slice(1));
              return `<div class="lr-cf"><span>State ${c.s}: stack ends <code>${esc(GA.P[+red.slice(1)][1].join(' '))}</code>, next is <code>${esc(c.a)}</code></span><span class="sp"></span><button class="${cur[0] === 's' ? 'on' : ''}" data-k="${k}" data-v="${c.opts.find(x => x[0] === 's')}">shift</button><button class="${cur[0] === 'r' ? 'on' : ''}" data-k="${k}" data-v="${red}">reduce</button></div>`; }).join('')}</div>`;
            const tree = f.done ? M.treeSVG(top[0], { x: 0, y: 0, dx: 50, dy: 52 }) : null;
            api.stage.innerHTML = html + `<div style="position:absolute;left:0;right:0;top:232px;bottom:70px">${tree ? M.svgWrap(Math.max(440, tree.w + 120), tree.h + 110, `<text class="mcc-b" x="${Math.max(440, tree.w + 120) / 2}" y="24" text-anchor="middle">${esc(st.asrc)} = <tspan style="fill:var(--on)">${top[0].v}</tspan></text><g transform="translate(${(Math.max(440, tree.w + 120) - tree.w) / 2},70)">${tree.s}</g>`) : ''}</div>`;
          };
          api.stage.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st.choose[b.dataset.k] = b.dataset.v; draw(); api.refresh(); });
          const o = api.overlay(['1 + 2 * 3', '1 * 2 + 3', '8 + 4 + 2', '2 * 3 * 4'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('') + '<button class="sbtn pri" data-fix>Make it like Mini</button>', 'bottom');
          o.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return;
            if (x.dataset.fix != null) { GA.conflicts.forEach(c => { const red = c.opts.find(v => v[0] === 'r'), sh = c.opts.find(v => v[0] === 's'), rop = GA.P[+red.slice(1)][1][1]; const prec = { '+': 1, '*': 2 }; st.choose[c.s + ',' + c.a] = prec[rop] >= prec[c.a] ? red : sh; }); api.toast('Reduce when the stacked operator binds at least as tight: <b>%left</b> + then <b>%left</b> *'); }
            else st.asrc = x.dataset.p; draw(); api.refresh(); });
          draw();
        },
        code: st => { const pick = (a, b) => { const c = GA.conflicts.find(c => GA.P[+c.opts.find(v => v[0] === 'r').slice(1)][1][1] === a && c.a === b); return c ? ((st.choose[c.s + ',' + c.a] || 's')[0] === 'r' ? 'reduce' : 'shift') : '?'; };
          const like = pick('+', '+') === 'reduce' && pick('*', '*') === 'reduce' && pick('+', '*') === 'shift' && pick('*', '+') === 'reduce';
          return { title: 'calc.y  (bison)', lines: ['%token NUM', like ? '<span class="k">%left</span> <span class="s">\'+\'</span>      <span class="c">/* lower */</span>' : '<span class="c">/* no precedence given */</span>', like ? '<span class="k">%left</span> <span class="s">\'*\'</span>      <span class="c">/* higher */</span>' : '', '%%', 'e : e <span class="s">\'+\'</span> e   { $$ = $1 + $3; }', '  | e <span class="s">\'*\'</span> e   { $$ = $1 * $3; }', '  | NUM', '  ;', '', like ? '<span class="c">$ bison calc.y   # no conflicts</span>' : '<span class="c">$ bison calc.y</span>', like ? '' : '<span class="c">calc.y: conflicts: 4 shift/reduce</span>'], hl: like ? [1, 2] : [10] }; },
        panel: st => { const r = run(GA, st.asrc, st.choose), f = r.F[r.F.length - 1]; return { title: `${GA.conflicts.length} conflicts in the table`, rows: GA.conflicts.map(c => { const red = c.opts.find(v => v[0] === 'r'); const rop = GA.P[+red.slice(1)][1][1]; return { k: `<code>E ${esc(rop)} E</code> then <code>${esc(c.a)}</code>`, v: (st.choose[c.s + ',' + c.a] || 's')[0] === 'r' ? 'reduce' : 'shift' }; }).concat([{ k: 'Value', v: f.done ? f.stack[1].node.v : '–', hl: true }]), foot: 'Reduce = the operator already on the stack wins (left-assoc or higher precedence). Shift = the new one wins.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'LL vs LR', tag: 'Big idea',
        body: `<p>Why did yacc and bison choose LR? Because LR parsers handle <b>more grammars</b>, including <b>left recursion</b> like <code>E → E + T</code>, the natural way to write left-associative operators.</p>
               <p>Run a naive top-down parser on that rule and watch it recurse forever. Then let the LR parser do it.</p>`,
        note: ['Today', 'Both camps thrive. Hand-written LL-style parsers (GCC, Clang, Go) give great error messages; LR generators (bison for PostgreSQL’s SQL grammar, MySQL, and older Ruby’s parse.y) excel when a grammar is big and changes often.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.35, 11, 2.4, 0.35, { cls: 'board' });
            const n = st.llrun === 'll' ? st.ll : 0, overflow = n >= 22;
            for (let k = 0; k < Math.min(n, 22); k++) s += Iso.box(0, 0, k * 0.42, 1.8, 1.2, 0.4, { cls: 'plain ' + (overflow ? 'lr-bad' : k === n - 1 ? 'lr-top' : 'lr-nt'), extra: Iso.textL(0.9, 1.2, k * 0.42 + 0.2, 'parseE', '', 9) });
            s += Iso.pill(0.9, 0.6, Math.min(n, 22) * 0.42 + 0.1, overflow ? 'stack overflow!' : n ? `${n} calls, 0 tokens read` : 'top-down (LL)', overflow ? 'on' : 'soft', 30);
            const { F } = run(G1, '1 + 2 + 3'), k = st.llrun === 'lr' ? Math.min(st.ll, F.length - 1) : 0, f = F[k];
            f.stack.slice(1).forEach((e, j) => s += Iso.box(4.5 + j * 1.3, 0, 0, 1.1, 1.1, 0.8, { cls: 'plain ' + (G1.NT.includes(e.sym) ? 'lr-nt' : 'lr-st'), extra: Iso.textL(5.05 + j * 1.3, 1.1, 0.4, e.sym === 'num' ? e.node.label : e.sym, '', 12) }));
            s += Iso.pill(6.8, 0.6, 1.1, st.llrun === 'lr' ? (f.done ? '✔ accepted in ' + (F.length - 2) + ' moves' : actName(f.act) || 'start') : 'bottom-up (LR)', st.llrun === 'lr' && f.done ? 'acc' : 'soft', 80);
            api.svg(Iso.svg(s, 40, 600, 420));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const o = api.overlay(`<button class="sbtn" id="lr-ll">▶ Run naive top-down</button><button class="sbtn pri" id="lr-lr">▶ Run LR on 1 + 2 + 3</button>`, 'bottom');
          o.querySelector('#lr-ll').onclick = () => { stop(); st.llrun = 'll'; st.ll = 0; timer = setInterval(() => { st.ll++; draw(); api.refresh(); if (st.ll >= 22) { stop(); api.toast('parseE called parseE 22 times without reading a token: <b>stack overflow</b>.'); } }, 110); };
          o.querySelector('#lr-lr').onclick = () => { stop(); st.llrun = 'lr'; st.ll = 0; const n = run(G1, '1 + 2 + 3').F.length; timer = setInterval(() => { st.ll++; draw(); api.refresh(); if (st.ll >= n - 1) stop(); }, 380); };
          api.onLeave(stop);
          draw();
        },
        code: st => st.llrun === 'lr' ? { title: 'LR: left recursion is fine', lines: ['E → E + T | T', 'T → T * F | F', 'F → ( E ) | num', '', '<span class="c">// the stack holds E, then sees + T,</span>', '<span class="c">// reduces back to E: no recursion</span>', '<span class="c">// needed at all.</span>'] } : { title: 'Top-down: left recursion loops', lines: LLCODE, hl: [2] },
        panel: () => ({ title: 'LL vs LR', rows: [{ k: 'Direction', sub: 'LL / LR', v: 'top-down / bottom-up' }, { k: 'Left recursion', v: 'LL ✖ / LR ✔', hl: true }, { k: 'Written by', v: 'hand / generator' }, { k: 'Error messages', v: 'LL easier' }, { k: 'Grammars accepted', v: 'LR(1) ⊃ LL(1)' }], foot: 'Recursive descent dodges left recursion by rewriting <code>E → E + T</code> as <code>E → T { + T }</code>: the while loop you saw last lesson.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>LR parsers shift tokens onto a stack and reduce handles, guided by a generated ACTION/GOTO table. That completes the front end’s parsing. Next unit: what the tree <b>means</b>.</p>`,
        quiz: [
          { q: 'What does a <b>reduce</b> do?', o: ['Reads the next token', 'Replaces a rule’s right side on top of the stack with its left side', 'Deletes a token', 'Backtracks'], a: 1, why: 'The handle on top of the stack is replaced by the non-terminal it derives from.' },
          { q: 'With <code>E + T</code> on the stack and <code>*</code> next, a correct parser should…', o: ['Reduce to E', 'Shift the *', 'Report an error', 'Accept'], a: 1, why: '* binds tighter, so T * F must be built first.' },
          { q: 'Why can LR handle <code>E → E + T</code> but naive recursive descent cannot?', o: ['LR is faster', 'Top-down parseE would call itself forever before reading anything', 'LR ignores the +', 'It can’t: neither works'], a: 1, why: 'Left recursion loops in top-down parsing; bottom-up just reduces E + T back to E.' },
        ],
        scene(api) { const { F, toks } = run(G1, '1 + 2 * 3'); stackScene(api, G1, F[F.length - 1], toks); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Shift / reduce', sub: 'stack-based', v: 'bottom-up' }, { k: 'Handle', sub: 'the right thing to reduce', v: 'E + T' }, { k: 'ACTION / GOTO', sub: 'generated table', v: 'SLR, LALR' }, { k: 'Conflicts', sub: 'resolved by %left', v: 'bison' }], foot: 'Next unit: <b>Meaning</b>, starting with Abstract Syntax Trees.' }),
      },
    ],
  });
})();
