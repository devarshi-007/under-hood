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

// Lesson · Regular Expressions & Automata
(() => {
  const M = window.MiniCC, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .au-st circle{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .au-st text{fill:var(--ink);font:700 13px var(--mono)}
    svg .au-st .ring{fill:none;stroke:var(--ink);stroke-width:1.6} svg .au-st.dead circle{stroke:var(--ink3);stroke-dasharray:4 3} svg .au-st.dead text{fill:var(--ink3)}
    svg .au-st.on circle{fill:var(--on);stroke:var(--ink)} svg .au-st.on text{fill:#2a1d00} svg .au-st.on{animation:mccpop .35s}
    svg .au-st.bad circle{fill:var(--bad);stroke:var(--bad)} svg .au-st.bad text{fill:#fff} svg .au-st.ok circle{fill:#3fa34d;stroke:#2c7a37} svg .au-st.ok text{fill:#fff}
    svg .au-ed{fill:none;stroke:var(--ink3);stroke-width:1.8} svg .au-ed.eps{stroke-dasharray:5 4} svg .au-ed.hot{stroke:var(--on);stroke-width:3.2}
    svg .au-el{fill:var(--ink2);font:700 12px var(--mono)} svg .au-el.hot{fill:var(--ink)} svg .au-el.eps{fill:var(--ink3);font-style:italic}
    svg .au-arr{fill:var(--ink3)} svg .au-arr.hot{fill:var(--on)}
    svg .au-tape rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .au-tape.used rect{fill:var(--panel2)} svg .au-tape.cur rect{fill:var(--on);stroke:var(--ink)} svg .au-tape.tok rect{fill:var(--on-soft);stroke:var(--on)}
    svg .au-tape text{fill:var(--ink);font:700 15px var(--mono)} svg .au-tape.used text{fill:var(--ink3)}
    svg .au-cell{fill:var(--panel);stroke:var(--line)} svg .au-cell.h{fill:var(--panel2)} svg .au-cell.new{fill:var(--on-soft);stroke:var(--on)} svg .au-cell.acc{fill:var(--accent-soft)}
    svg .box.au-yes .ft{fill:#57c26a} svg .box.au-no .ft{fill:var(--panel2)} svg .box.au-part .ft{fill:var(--on-soft)}
    .au-rules{position:absolute;left:24px;top:76px;width:300px;display:flex;flex-direction:column;gap:6px}
    .au-rule{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 8px;font:700 13px var(--mono);transition:transform .25s}
    .au-rule .n{width:18px;color:var(--ink3);font-size:11px} .au-rule .p{flex:1;color:var(--ink)} .au-rule .k{font-size:11px;padding:2px 6px;border-radius:6px;background:var(--panel2);color:var(--ink2)}
    .au-rule button{border:1px solid var(--line);background:var(--panel2);border-radius:6px;cursor:pointer;font-size:11px;padding:2px 6px;color:var(--ink)} .au-rule button:hover{border-color:var(--accent)}
    .au-rule.used{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}
    .au-out{position:absolute;left:340px;right:24px;top:76px;bottom:80px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px;overflow:auto}
    .au-out h5{margin:0 0 6px;font-size:11px;letter-spacing:.12em;color:var(--ink2)} .au-out .row{display:flex;flex-wrap:wrap;margin-bottom:10px}
    .au-out .tk{display:inline-flex;flex-direction:column;align-items:center;margin:3px;font:700 13px var(--mono)} .au-out .tk small{font:700 9px var(--mono);color:var(--ink2);margin-top:2px}`;
  document.head.appendChild(css);

  // ───────── flat state-diagram renderer ─────────
  const R = 21;
  function graph(G, o = {}) {
    let s = `<defs><marker id="au-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="au-arr" d="M0 0L10 5L0 10z"/></marker>
      <marker id="au-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="au-arr hot" d="M0 0L10 5L0 10z"/></marker></defs>`;
    const P = {}; G.states.forEach(q => P[q.id] = q);
    const hotE = o.hotE || new Set();
    G.edges.forEach((e, k) => {
      const a = P[e.a], b = P[e.b], hot = hotE.has(k), cls = 'au-ed' + (e.eps ? ' eps' : '') + (hot ? ' hot' : ''), mk = hot ? 'url(#au-ah)' : 'url(#au-a)';
      let d, lx, ly;
      if (e.a === e.b && e.loop === 'right') { d = `M${a.x + R - 4} ${a.y - 10} C${a.x + 66} ${a.y - 34} ${a.x + 66} ${a.y + 34} ${a.x + R - 2} ${a.y + 10}`; lx = a.x + 92; ly = a.y + 4; }
      else if (e.a === e.b) { d = `M${a.x - 9} ${a.y - R + 3} C${a.x - 30} ${a.y - 68} ${a.x + 30} ${a.y - 68} ${a.x + 9} ${a.y - R + 3}`; lx = a.x; ly = a.y - 58; }
      else {
        const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        if (e.cy != null || e.bend) {
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, cx = e.cy != null ? mx : mx - uy * e.bend, cy = e.cy != null ? e.cy : my + ux * e.bend;
          const sa = Math.atan2(cy - a.y, cx - a.x), sb = Math.atan2(cy - b.y, cx - b.x);
          d = `M${a.x + R * Math.cos(sa)} ${a.y + R * Math.sin(sa)} Q${cx} ${cy} ${b.x + (R + 2) * Math.cos(sb)} ${b.y + (R + 2) * Math.sin(sb)}`; lx = (a.x + b.x) / 4 + cx / 2; ly = (a.y + b.y) / 4 + cy / 2 + (cy < my ? -6 : 14);
        } else { d = `M${a.x + ux * R} ${a.y + uy * R} L${b.x - ux * (R + 2)} ${b.y - uy * (R + 2)}`; const t = e.t || 0.5; lx = a.x + dx * t - uy * 12; ly = a.y + dy * t + ux * 12 * (Math.abs(uy) > 0.3 ? 1 : 0) - (Math.abs(uy) > 0.3 ? 0 : 7); }
      }
      s += `<path class="${cls}" d="${d}" marker-end="${mk}"/>`;
      if (e.label) s += `<text class="au-el${hot ? ' hot' : ''}${e.eps ? ' eps' : ''}" x="${lx}" y="${ly}" text-anchor="middle">${esc(e.label)}</text>`;
    });
    if (G.start) { const a = P[G.start]; s += `<path class="au-ed" d="M${a.x - R - 30} ${a.y} L${a.x - R - 2} ${a.y}" marker-end="url(#au-a)"/><text class="au-el" x="${a.x - R - 36}" y="${a.y + 4}" text-anchor="end">start</text>`; }
    G.states.forEach(q => {
      const c = (o.cls && o.cls[q.id]) || '';
      s += `<g class="au-st ${q.dead ? 'dead' : ''} ${c}"><circle cx="${q.x}" cy="${q.y}" r="${R}"/>${q.acc ? `<circle class="ring" cx="${q.x}" cy="${q.y}" r="${R - 4}"/>` : ''}<text x="${q.x}" y="${q.y + 1}" text-anchor="middle" dominant-baseline="central">${esc(q.label != null ? q.label : q.id)}</text>${q.tag ? `<text x="${q.x}" y="${q.y + R + 15}" text-anchor="middle" class="au-el" style="font-size:10.5px">${esc(q.tag)}</text>` : ''}</g>`;
    });
    return s;
  }
  function tape(str, x0, y, o = {}) {
    let s = ''; const cw = o.cw || 30;
    [...str].forEach((c, i) => { const cls = i === o.cur ? 'cur' : (o.tok && i >= o.tok[0] && i < o.tok[1]) ? 'tok' : i < (o.used || 0) ? 'used' : '';
      s += `<g class="au-tape ${cls}"><rect x="${x0 + i * cw}" y="${y}" width="${cw - 3}" height="34" rx="6"/><text x="${x0 + i * cw + (cw - 3) / 2}" y="${y + 22}" text-anchor="middle">${c === ' ' ? '·' : esc(c)}</text></g>`; });
    return s;
  }

  // ───────── step 1: regex tester ─────────
  const RX = [['IDENT', '[a-zA-Z_][a-zA-Z0-9_]*'], ['INT', '[0-9]+'], ['OP', '<=|>=|==|!=|[-+*/<>=]'], ['yours', 'colou?r']];
  const CANDS = ['x', 'x1', '_tmp', 'total', '1x', 'while', '42', '007', '<=', '+', 'color', 'colour'];
  const fullRe = src => { try { return new RegExp('^(?:' + src + ')$'); } catch (e) { return null; } };
  const partRe = src => { try { return new RegExp(src); } catch (e) { return null; } };

  // ───────── step 2: small DFAs ─────────
  const isL = c => /[A-Za-z_]/.test(c), isD = c => /[0-9]/.test(c);
  const DFAS = {
    IDENT: { states: [{ id: 's0', x: 150, y: 210, label: 'S0' }, { id: 's1', x: 380, y: 210, label: 'S1', acc: 1, tag: 'in a name' }, { id: 'd', x: 265, y: 350, label: '✕', dead: 1, tag: 'dead: stuck for good' }],
      edges: [{ a: 's0', b: 's1', label: 'letter or _' }, { a: 's1', b: 's1', label: 'letter, digit, _' }, { a: 's0', b: 'd', label: 'other' }, { a: 's1', b: 'd', label: 'other' }], start: 's0',
      step: (q, c) => q === 's0' ? (isL(c) ? ['s1', 0] : ['d', 2]) : q === 's1' ? (isL(c) || isD(c) ? ['s1', 1] : ['d', 3]) : ['d', -1], ex: ['count2', '_x', '2fast', 'a-b'] },
    INT: { states: [{ id: 's0', x: 150, y: 210, label: 'S0' }, { id: 's1', x: 380, y: 210, label: 'S1', acc: 1, tag: 'digits' }, { id: 'd', x: 265, y: 350, label: '✕', dead: 1, tag: 'dead: stuck for good' }],
      edges: [{ a: 's0', b: 's1', label: '0-9' }, { a: 's1', b: 's1', label: '0-9' }, { a: 's0', b: 'd', label: 'other' }, { a: 's1', b: 'd', label: 'other' }], start: 's0',
      step: (q, c) => q === 's0' ? (isD(c) ? ['s1', 0] : ['d', 2]) : q === 's1' ? (isD(c) ? ['s1', 1] : ['d', 3]) : ['d', -1], ex: ['2024', '7', '12a', ''] },
  };
  function runDFA(D, str, n) { let q = D.start, e = -1; const path = [q]; for (let i = 0; i < n; i++) { [q, e] = D.step(q, str[i]); path.push(q); } return { q, e, path }; }

  // ───────── step 3: one DFA for all tokens (longest match) ─────────
  const ALL = {
    states: [{ id: 'S', x: 120, y: 290, label: 'S' }, { id: 'ID', x: 300, y: 135, acc: 1, tag: 'IDENT' }, { id: 'NUM', x: 300, y: 210, acc: 1, tag: 'INT' },
      { id: 'LT', x: 300, y: 285, label: '<', acc: 1 }, { id: 'LE', x: 470, y: 285, label: '<=', acc: 1 }, { id: 'AS', x: 300, y: 360, label: '=', acc: 1 }, { id: 'EQ', x: 470, y: 360, label: '==', acc: 1 }, { id: 'OP', x: 300, y: 430, label: 'op', acc: 1 }],
    edges: [{ a: 'S', b: 'ID', label: 'a-z _', t: 0.62 }, { a: 'ID', b: 'ID', label: 'a-z 0-9 _', loop: 'right' }, { a: 'S', b: 'NUM', label: '0-9', t: 0.62 }, { a: 'NUM', b: 'NUM', label: '0-9', loop: 'right' }, { a: 'S', b: 'LT', label: '<', t: 0.62 }, { a: 'LT', b: 'LE', label: '=' }, { a: 'S', b: 'AS', label: '=', t: 0.62 }, { a: 'AS', b: 'EQ', label: '=' }, { a: 'S', b: 'OP', label: '+-*/;()', t: 0.55 }],
    start: 'S',
  };
  ALL.states[2].label = '#'; ALL.states[1].label = 'id';
  function allStep(q, c) {
    if (q === 'S') { if (/[a-z_]/i.test(c)) return ['ID', 0]; if (isD(c)) return ['NUM', 2]; if (c === '<') return ['LT', 4]; if (c === '=') return ['AS', 6]; if ('+-*/;()'.includes(c)) return ['OP', 8]; return [null, -1]; }
    if (q === 'ID' && /[a-z0-9_]/i.test(c)) return ['ID', 1]; if (q === 'NUM' && isD(c)) return ['NUM', 3]; if (q === 'LT' && c === '=') return ['LE', 5]; if (q === 'AS' && c === '=') return ['EQ', 7];
    return [null, -1];
  }
  const KINDOF = { ID: 'IDENT', NUM: 'INT', LT: 'OP', LE: 'OP', AS: 'OP', EQ: 'OP', OP: 'OP' };
  function scanFrames(src) {
    const F = [], out = []; let i = 0;
    const push = (o) => F.push(Object.assign({ out: out.slice() }, o));
    push({ q: null, start: 0, cur: 0, msg: 'Ready. The scanner starts in state <b>S</b> at the first character.' });
    while (i < src.length) {
      if (src[i] === ' ') { push({ q: 'S', start: i, cur: i, msg: 'A space between tokens: skip it.' }); i++; continue; }
      let q = 'S', j = i, last = null; push({ q, start: i, cur: i, msg: `New token starts at position ${i}. Back to <b>S</b>.` });
      while (j < src.length) {
        const [n, e] = allStep(q, src[j]); if (!n) { push({ q, start: i, cur: j, stuck: 1, msg: `No arrow for <b>'${esc(src[j])}'</b> out of this state: the DFA is stuck.` }); break; }
        q = n; j++; last = { q, j }; push({ q, e, start: i, cur: j, msg: `Read <b>'${esc(src[j - 1])}'</b> → state <b>${esc(ALL.states.find(s => s.id === q).label)}</b> (accepting: remember it).` });
      }
      if (!last) { push({ q: 'S', start: i, cur: i, err: 1, msg: `<b>'${esc(src[i])}'</b> has no arrow from S at all: lexical error, skip it.` }); out.push({ k: 'err', v: src[i] }); i++; continue; }
      const v = src.slice(i, last.j); out.push({ k: KINDOF[last.q] === 'IDENT' ? (M.KWS.has(v) ? 'kw' : 'id') : KINDOF[last.q] === 'INT' ? 'int' : 'op', v });
      push({ q: last.q, start: i, cur: last.j, emit: 1, msg: `Emit the longest match <b>${esc(v)}</b>, then restart from S.` });
      i = last.j;
    }
    push({ q: null, start: src.length, cur: src.length, msg: `Done: <b>${out.length}</b> tokens.` });
    return F;
  }

  // ───────── step 4/5: Thompson construction + subset construction ─────────
  function parseRx(src) {
    let p = 0; const peek = () => src[p];
    function alt() { let l = cat(); while (peek() === '|') { p++; l = { t: '|', a: l, b: cat() }; } return l; }
    function cat() { let l = null; while (p < src.length && peek() !== '|' && peek() !== ')') { const r = rep(); l = l ? { t: '.', a: l, b: r } : r; } if (!l) throw new Error('empty part'); return l; }
    function rep() { let a = atom(); while ('*+?'.includes(peek() || 'x') && p < src.length) { a = { t: src[p++], a }; } return a; }
    function atom() { const c = src[p]; if (c === '(') { p++; const e = alt(); if (src[p] !== ')') throw new Error('missing )'); p++; return e; } if (/[a-z0-9]/.test(c || '')) { p++; return { t: 'c', c }; } throw new Error(c ? `unexpected '${c}'` : 'unexpected end'); }
    const e = alt(); if (p < src.length) throw new Error(`unexpected '${src[p]}'`); return e;
  }
  function thompson(rx) {
    let nid = 0; const mk = () => nid++;
    function build(n) {
      if (n.t === 'c') { const s = mk(), e = mk(); return { nodes: [{ id: s, x: 0, y: 0.5 }, { id: e, x: 1, y: 0.5 }], edges: [{ a: s, b: e, label: n.c }], s, e, w: 1, h: 1 }; }
      if (n.t === '.') {
        const A = build(n.a), B = build(n.b), h = Math.max(A.h, B.h), ay = (h - A.h) / 2, by = (h - B.h) / 2;
        const nodes = A.nodes.map(q => ({ ...q, y: q.y + ay })).concat(B.nodes.filter(q => q.id !== B.s).map(q => ({ ...q, x: q.x + A.w, y: q.y + by })));
        const edges = A.edges.map(e => ({ ...e, cy: e.cy != null ? e.cy + ay : null })).concat(B.edges.map(e => ({ ...e, a: e.a === B.s ? A.e : e.a, b: e.b === B.s ? A.e : e.b, cy: e.cy != null ? e.cy + by : null })));
        return { nodes, edges, s: A.s, e: B.e, w: A.w + B.w, h };
      }
      if (n.t === '|') {
        const A = build(n.a), B = build(n.b), s = mk(), e = mk(), w = Math.max(A.w, B.w), h = A.h + B.h;
        const ax = 1 + (w - A.w) / 2, bx = 1 + (w - B.w) / 2;
        const nodes = [{ id: s, x: 0, y: h / 2 }].concat(A.nodes.map(q => ({ ...q, x: q.x + ax })), B.nodes.map(q => ({ ...q, x: q.x + bx, y: q.y + A.h })), [{ id: e, x: w + 2, y: h / 2 }]);
        const edges = A.edges.map(x => ({ ...x })).concat(B.edges.map(x => ({ ...x, cy: x.cy != null ? x.cy + A.h : null })), [{ a: s, b: A.s, eps: 1 }, { a: s, b: B.s, eps: 1 }, { a: A.e, b: e, eps: 1 }, { a: B.e, b: e, eps: 1 }]);
        return { nodes, edges, s, e, w: w + 2, h };
      }
      // * + ?
      const A = build(n.a), s = mk(), e = mk(), h = A.h + 1;
      const nodes = [{ id: s, x: 0, y: 0.5 + A.h / 2 }].concat(A.nodes.map(q => ({ ...q, x: q.x + 1, y: q.y + 0.5 })), [{ id: e, x: A.w + 2, y: 0.5 + A.h / 2 }]);
      const edges = A.edges.map(x => ({ ...x, cy: x.cy != null ? x.cy + 0.5 : null })).concat([{ a: s, b: A.s, eps: 1 }, { a: A.e, b: e, eps: 1 }]);
      if (n.t !== '?') edges.push({ a: A.e, b: A.s, eps: 1, cy: 0.05, up: 1 });
      if (n.t !== '+') edges.push({ a: s, b: e, eps: 1, cy: h - 0.05 });
      return { nodes, edges, s, e, w: A.w + 2, h };
    }
    const F = build(rx);
    // renumber left-to-right, top-to-bottom so state names read naturally
    const order = F.nodes.slice().sort((a, b) => a.x - b.x || a.y - b.y), ren = {}; order.forEach((q, i) => ren[q.id] = i);
    return { nodes: F.nodes.map(q => ({ ...q, id: ren[q.id] })), edges: F.edges.map(e => ({ ...e, a: ren[e.a], b: ren[e.b], label: e.eps ? 'ε' : e.label })), s: ren[F.s], e: ren[F.e], w: F.w, h: F.h };
  }
  const closure = (N, set) => { const out = new Set(set), st = [...set]; while (st.length) { const q = st.pop(); N.edges.forEach(e => { if (e.a === q && e.eps && !out.has(e.b)) { out.add(e.b); st.push(e.b); } }); } return out; };
  const move = (N, set, c) => new Set(N.edges.filter(e => set.has(e.a) && !e.eps && e.label === c).map(e => e.b));
  function subset(N, alpha) {
    const key = s => [...s].sort((a, b) => a - b).join(','), D = [], idx = {};
    const add = s => { const k = key(s); if (!(k in idx)) { idx[k] = D.length; D.push({ set: s, name: String.fromCharCode(65 + D.length), tr: {}, acc: s.has(N.e) }); } return idx[k]; };
    add(closure(N, new Set([N.s])));
    for (let i = 0; i < D.length; i++) alpha.forEach(c => { const m = closure(N, move(N, D[i].set, c)); D[i].tr[c] = m.size ? add(m) : -1; });
    return D;
  }
  const RXS = ['ab', 'a|b', 'a*', 'ab*', '(a|b)*abb', 'a(b|c)*'];
  const nfaOf = src => { try { return thompson(parseRx(src)); } catch (e) { return { err: e.message }; } };
  const alphaOf = src => [...new Set(src.replace(/[^a-z0-9]/g, ''))].sort();

  // ───────── step 6: a lexer generator ─────────
  const RULES0 = [
    { p: '"while"', re: /while/y, k: 'WHILE' }, { p: '"if"', re: /if/y, k: 'IF' }, { p: '[a-z_][a-z0-9_]*', re: /[a-z_][a-z0-9_]*/y, k: 'IDENT' },
    { p: '[0-9]+', re: /[0-9]+/y, k: 'INT' }, { p: '"<="', re: /<=/y, k: 'LE' }, { p: '"<"', re: /</y, k: 'LT' }, { p: '"="', re: /=/y, k: 'ASSIGN' }, { p: '[ \\t\\n]+', re: /[ \t\n]+/y, k: 'skip' },
  ];
  function genLex(rules, src) {
    const out = []; let i = 0;
    while (i < src.length) {
      let best = null; rules.forEach((r, ri) => { r.re.lastIndex = i; const m = r.re.exec(src); if (m && m[0].length && (!best || m[0].length > best.len)) best = { len: m[0].length, ri, v: m[0] }; });
      if (!best) { out.push({ k: 'ERROR', v: src[i], ri: -1 }); i++; continue; }
      if (rules[best.ri].k !== 'skip') out.push({ k: rules[best.ri].k, v: best.v, ri: best.ri, len: best.len });
      i += best.len;
    }
    return out;
  }
  const tkCls = k => k === 'IDENT' ? 'id' : k === 'INT' ? 'int' : ['WHILE', 'IF'].includes(k) ? 'kw' : k === 'ERROR' ? 'err' : 'op';

  Course.register({
    id: 'automata',
    state: () => ({ rx: 0, rxSrc: RX.map(r => r[1]), dfa: 'IDENT', din: 'count2', dn: 0, sc: 'x<=10==y', si: 0, nrx: '(a|b)*abb', nin: 'abb', nn: 0, sub: 1, rules: RULES0.map((r, i) => i), lin: 'while x <= 10 iffy = if1' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Patterns for tokens', tag: 'Play',
        body: `<p>How do we describe “a name” or “a number” precisely? With a <b>regular expression</b>: a tiny pattern language. <code>[0-9]+</code> means “one or more digits”.</p>
               <p>Pick a token rule and watch which words it matches. Edit the pattern to break it, or fix it.</p>`,
        note: ['Cheat sheet', '<code>[a-z]</code> one char from a set · <code>*</code> zero or more · <code>+</code> one or more · <code>?</code> optional · <code>|</code> or · <code>( )</code> grouping.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const re = fullRe(st.rxSrc[st.rx]), pr = partRe(st.rxSrc[st.rx]); Iso.reset(32); let s = '';
            s += Iso.box(-0.4, -0.4, -0.35, 4 * 2.6 + 0.3, 3 * 1.9 + 0.3, 0.35, { cls: 'board' });
            CANDS.forEach((c, i) => { const x = (i % 4) * 2.6, y = Math.floor(i / 4) * 1.9, full = re && re.test(c), part = !full && pr && pr.test(c);
              s += Iso.box(x, y, 0, 2.2, 1.4, full ? 0.8 : 0.3, { cls: 'plain ' + (full ? 'au-yes pop' : part ? 'au-part' : 'au-no'), extra: Iso.textT(x + 1.1, y + 0.7, full ? 0.8 : 0.3, c, 'dark', 16) }); });
            const n = CANDS.filter(c => re && re.test(c)).length;
            s += Iso.pill(5.1, 6, 0, re ? `${n} of ${CANDS.length} match fully` : 'invalid pattern', re ? 'acc' : 'on', 0);
            api.svg(Iso.svg(s, 40, 600, 380));
          };
          const o = api.overlay(`<input class="sinput" id="au-rx" style="width:360px;font-size:17px" value="${esc(st.rxSrc[st.rx])}" spellcheck="false">`);
          const inp = o.querySelector('#au-rx'); inp.oninput = () => { st.rxSrc[st.rx] = inp.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = RX.map((r, i) => `<button class="sbtn ${i === st.rx ? 'pri' : ''}" data-r="${i}">${r[0]}</button>`).join('') + '<button class="sbtn" data-reset>Reset patterns</button>';
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.reset != null) st.rxSrc = RX.map(r => r[1]); else { st.rx = +x.dataset.r; b.querySelectorAll('[data-r]').forEach(y => y.classList.toggle('pri', y === x)); } inp.value = st.rxSrc[st.rx]; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Token rules as regexes', lines: RX.map((r, i) => `${r[0].padEnd(6, ' ')} = <span class="s">/${esc(st.rxSrc[i])}/</span>`).concat(['', '<span class="c">// green = whole word matches</span>', '<span class="c">// pale  = matches part of it</span>']), hl: [st.rx] }),
        panel: st => { const re = fullRe(st.rxSrc[st.rx]); return { title: RX[st.rx][0], rows: CANDS.slice(0, 8).map(c => ({ k: `<code>${esc(c)}</code>`, v: re ? (re.test(c) ? 'match' : 'no') : '?', hl: re && re.test(c) })), foot: 'Try changing <code>*</code> to <code>+</code> in IDENT, or delete the <code>_</code>.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'A machine that reads', tag: 'Play',
        body: `<p>Every regular expression can be turned into a <b>finite automaton</b>: a handful of <b>states</b> joined by arrows labelled with characters. Feed it one character at a time and follow the arrow.</p>
               <p>If it ends in a <b>double circle</b> (an accepting state), the input matches. This kind is a <b>DFA</b>: one arrow per character, no guessing.</p>`,
        note: ['No memory', 'A DFA remembers nothing but its current state. That makes it blazingly fast: one table lookup per character.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const D = DFAS[st.dfa], str = st.din, n = Math.min(st.dn, str.length), r = runDFA(D, str, n), done = n === str.length;
            const cls = {}; cls[r.q] = done ? (D.states.find(q => q.id === r.q).acc ? 'ok' : 'bad') : 'on';
            let s = graph(D, { cls, hotE: new Set(n > 0 ? [r.e] : []) });
            const x0 = 320 - str.length * 15; s += tape(str, x0, 40, { cur: done ? -1 : n, used: n });
            if (done) s += `<text class="mcc-b" x="320" y="455" text-anchor="middle" style="fill:${D.states.find(q => q.id === r.q).acc ? '#3fa34d' : 'var(--bad)'}">${D.states.find(q => q.id === r.q).acc ? '✔ accepted: it’s ' + (st.dfa === 'IDENT' ? 'a valid name' : 'a valid integer') : '✖ rejected'}</text>`;
            api.svg(M.svgWrap(640, 480, s));
          };
          const o = api.overlay(`<input class="sinput" id="au-din" maxlength="14" value="${esc(st.din)}" spellcheck="false" style="width:220px">`);
          o.querySelector('#au-din').oninput = e => { st.din = e.target.value; st.dn = 0; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = Object.keys(DFAS).map(k => `<button class="sbtn ${k === st.dfa ? 'pri' : ''}" data-d="${k}">${k}</button>`).join('') + `<button class="sbtn pri" data-a="feed">Feed next char ▶</button><button class="sbtn" data-a="all">Feed all</button><button class="sbtn" data-a="r">↺</button>`;
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return;
            if (x.dataset.d) { st.dfa = x.dataset.d; st.din = DFAS[st.dfa].ex[0]; st.dn = 0; o.querySelector('#au-din').value = st.din; b.querySelectorAll('[data-d]').forEach(y => y.classList.toggle('pri', y === x)); }
            else if (x.dataset.a === 'feed') st.dn = Math.min(st.din.length, st.dn + 1); else if (x.dataset.a === 'all') st.dn = st.din.length; else st.dn = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const D = DFAS[st.dfa], r = runDFA(D, st.din, Math.min(st.dn, st.din.length)); return { title: 'A DFA is just a table', lines: st.dfa === 'IDENT' ? ['state = S0', '<span class="k">for</span> c <span class="k">in</span> input:', '  <span class="k">if</span> state == S0:', '    state = S1 <span class="k">if</span> letter(c) <span class="k">else</span> DEAD', '  <span class="k">elif</span> state == S1:', '    state = S1 <span class="k">if</span> letter_or_digit(c) <span class="k">else</span> DEAD', '<span class="k">return</span> state == S1   <span class="c"># accepting?</span>'] : ['state = S0', '<span class="k">for</span> c <span class="k">in</span> input:', '  <span class="k">if</span> state <span class="k">in</span> (S0, S1) <span class="k">and</span> digit(c):', '    state = S1', '  <span class="k">else</span>:', '    state = DEAD', '<span class="k">return</span> state == S1'], hl: [r.q === 's0' ? 0 : r.q === 's1' ? (st.dfa === 'IDENT' ? 5 : 3) : (st.dfa === 'IDENT' ? 3 : 5)] }; },
        panel: st => { const D = DFAS[st.dfa], n = Math.min(st.dn, st.din.length), r = runDFA(D, st.din, n); return { title: `Read ${n} of ${st.din.length}`, rows: [{ k: 'Current state', v: D.states.find(q => q.id === r.q).label, hl: true }, { k: 'Path', v: r.path.map(p => D.states.find(q => q.id === p).label).join('→') }, { k: 'Regex', v: st.dfa === 'IDENT' ? '[a-zA-Z_][a-zA-Z0-9_]*' : '[0-9]+' }], foot: 'Once in the <b>dead</b> state there’s no way out: the scanner can stop early.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'One machine for every token', tag: 'Play',
        body: `<p>A real lexer merges all the token patterns into <b>one big DFA</b>. To find the next token it runs until it gets stuck, then emits the <b>last accepting state</b> it passed through.</p>
               <p>That is maximal munch, done by a machine. Step through and watch <code>&lt;</code> wait to see if an <code>=</code> follows.</p>`,
        note: ['How it decides', 'At <code>&lt;</code> the DFA is in an accepting state, but there is still an arrow for <code>=</code>, so it keeps going. It only stops when no arrow fits.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const F = scanFrames(st.sc.slice(0, 18)), f = F[Math.min(st.si, F.length - 1)], cls = {};
            if (f.q) cls[f.q] = f.emit ? 'ok' : f.stuck ? 'bad' : 'on';
            let s = graph(ALL, { cls, hotE: new Set(f.e != null && !f.emit && !f.stuck ? [f.e] : []) });
            const src = st.sc.slice(0, 18), x0 = 320 - src.length * 15; s += tape(src, x0, 66, { cur: f.cur < src.length && !f.emit ? f.cur : -1, used: f.start, tok: [f.start, f.cur] });
            let x = 545; s += `<text class="mcc-s" x="${x}" y="140">TOKENS</text>`; f.out.forEach((t, i) => s += `<g><rect x="${x}" y="${152 + i * 30}" width="${Math.max(40, t.v.length * 9 + 16)}" height="25" rx="6" class="au-cell ${i === f.out.length - 1 && f.emit ? 'new' : ''}"/><text class="mcc-m" x="${x + 8}" y="${169 + i * 30}">${esc(t.v)}</text></g>`);
            api.svg(M.svgWrap(640, 530, s)); cap.innerHTML = f.msg;
          };
          const cap = document.createElement('div'); cap.className = 'mcc-cap'; cap.style.top = '12px'; api.stage.parentNode.appendChild(cap); api.onLeave(() => cap.remove());
          const stop = () => { clearInterval(timer); timer = null; b.querySelector('[data-a=play]').textContent = '▶ Play'; };
          const step = d => { const n = scanFrames(st.sc.slice(0, 18)).length; st.si = Math.max(0, Math.min(n - 1, st.si + d)); draw(); api.refresh(); if (st.si >= n - 1) stop(); };
          const o = api.overlay(`<input class="sinput" id="au-sc" maxlength="18" value="${esc(st.sc)}" spellcheck="false" style="width:240px">`, 'bottom');
          const b = document.createElement('div'); b.className = 'overlay'; b.style.cssText = 'top:auto;bottom:14px;left:auto;right:14px;justify-content:flex-end;width:auto';
          o.style.justifyContent = 'flex-start';
          b.innerHTML = `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="n">Step ▶</button>`;
          api.stage.parentNode.appendChild(b); api.onLeave(() => { stop(); b.remove(); });
          o.querySelector('#au-sc').oninput = e => { st.sc = e.target.value.toLowerCase(); st.si = 0; stop(); draw(); api.refresh(); };
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const a = x.dataset.a;
            if (a === 'n') { stop(); step(1); } else if (a === 'b') { stop(); step(-1); }
            else { if (timer) return stop(); if (st.si >= scanFrames(st.sc.slice(0, 18)).length - 1) st.si = 0; x.textContent = '⏸ Pause'; timer = setInterval(() => step(1), 650); } });
          draw();
        },
        code: () => ({ title: 'The longest-match scan loop', lines: ['<span class="k">while</span> pos &lt; len(src):', '  state, i, last = S, pos, <span class="k">None</span>', '  <span class="k">while</span> i &lt; len(src) <span class="k">and</span> move(state, src[i]):', '    state = move(state, src[i]); i += 1', '    <span class="k">if</span> accepting(state):', '      last = (state, i)     <span class="c"># remember</span>', '  <span class="k">if</span> last <span class="k">is</span> <span class="k">None</span>: error(src[pos]); pos += 1', '  <span class="k">else</span>: emit(src[pos:last.i]); pos = last.i'] }),
        panel: st => { const F = scanFrames(st.sc.slice(0, 18)), f = F[Math.min(st.si, F.length - 1)]; return { title: 'Scanner state', rows: [{ k: 'Token starts at', v: f.start }, { k: 'Cursor', v: f.cur, hl: true }, { k: 'DFA state', v: f.q ? esc(ALL.states.find(q => q.id === f.q).label) : '–' }, { k: 'Tokens', v: f.out.length }], foot: `Frame ${st.si + 1} of ${F.length}. Lowercase letters only in this toy.` }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'From regex to NFA', tag: 'Deep dive',
        body: `<p>How does a tool turn a regex into a machine? <b>Thompson’s construction</b> (Ken Thompson, 1968) builds it from tiny pieces: one per character, joined by <b>ε-arrows</b> you may take for free.</p>
               <p>The result is an <b>NFA</b>: it can be in <b>several states at once</b>. Feed it input and watch the set of live states.</p>`,
        note: ['Rules of the game', 'Concatenation chains pieces, <code>|</code> splits into two paths, <code>*</code> adds a loop back and a skip. Each rule adds at most two states, so the NFA stays small.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const N = nfaOf(st.nrx);
            if (N.err) { api.svg(M.svgWrap(640, 300, `<text class="mcc-b" x="320" y="150" text-anchor="middle" style="fill:var(--bad)">Can’t parse that regex: ${esc(N.err)}</text><text class="mcc-t" x="320" y="180" text-anchor="middle">Use letters a–z, digits, | * + ? and ( )</text>`)); return; }
            const sx = Math.min(68, 560 / Math.max(1, N.w)), sy = Math.min(70, 300 / Math.max(1, N.h)), W = N.w * sx + 120, H = N.h * sy + 140;
            const G = { states: N.nodes.map(q => ({ id: q.id, x: 70 + q.x * sx, y: 100 + q.y * sy, acc: q.id === N.e, label: q.id })), edges: N.edges.map(e => ({ ...e, cy: e.cy != null ? 100 + e.cy * sy + (e.up ? -22 : 22) : null })), start: N.s };
            let cur = closure(N, new Set([N.s])); const n = Math.min(st.nn, st.nin.length);
            for (let i = 0; i < n; i++) cur = closure(N, move(N, cur, st.nin[i]));
            const done = n === st.nin.length, cls = {}; cur.forEach(q => cls[q] = done ? (q === N.e ? 'ok' : 'on') : 'on'); if (done && !cur.has(N.e)) cur.forEach(q => cls[q] = 'bad');
            let s = graph(G, { cls });
            s += tape(st.nin, W / 2 - st.nin.length * 15, 18, { cur: done ? -1 : n, used: n });
            s += `<text class="mcc-b" x="${W / 2}" y="${H - 14}" text-anchor="middle" style="fill:${done ? (cur.has(N.e) ? '#3fa34d' : 'var(--bad)') : 'var(--ink)'}">${done ? (cur.has(N.e) ? '✔ accepted' : cur.size ? '✖ rejected (not in the final state)' : '✖ rejected (no live states)') : cur.size + ' states live at once'}</text>`;
            api.svg(M.svgWrap(Math.max(640, W), Math.max(380, H), s));
          };
          const o = api.overlay(`<span class="ov-row" style="display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:4px 8px;font:700 13px var(--mono)">regex <input class="sinput" id="au-nrx" value="${esc(st.nrx)}" style="width:150px;font-size:15px;padding:4px 8px"> input <input class="sinput" id="au-nin" value="${esc(st.nin)}" style="width:110px;font-size:15px;padding:4px 8px" maxlength="10"></span>`);
          o.querySelector('#au-nrx').oninput = e => { st.nrx = e.target.value.trim(); st.nn = 0; draw(); api.refresh(); };
          o.querySelector('#au-nin').oninput = e => { st.nin = e.target.value.trim(); st.nn = 0; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = RXS.map(r => `<button class="sbtn" data-r="${r}">${r}</button>`).join('') + '<button class="sbtn pri" data-a="feed">Feed ▶</button><button class="sbtn" data-a="r">↺</button>';
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return;
            if (x.dataset.r) { st.nrx = x.dataset.r; o.querySelector('#au-nrx').value = st.nrx; st.nn = 0; } else if (x.dataset.a === 'feed') st.nn = Math.min(st.nin.length, st.nn + 1); else st.nn = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const N = nfaOf(st.nrx); if (N.err) return { title: 'NFA', lines: ['<span class="c">// ' + esc(N.err) + '</span>'] }; let cur = closure(N, new Set([N.s])); const rows = [`start = ε-closure({${N.s}}) = {${[...cur].sort((a, b) => a - b)}}`]; for (let i = 0; i < Math.min(st.nn, st.nin.length); i++) { cur = closure(N, move(N, cur, st.nin[i])); rows.push(`'${esc(st.nin[i])}' → {${[...cur].sort((a, b) => a - b)}}`); } return { title: `NFA: ${N.nodes.length} states, ${N.edges.length} arrows`, lines: rows.concat(['', `<span class="c">// accept if state ${N.e} is in the set</span>`]), hl: [rows.length - 1] }; },
        panel: st => { const N = nfaOf(st.nrx); return { title: 'Thompson pieces', rows: N.err ? [{ k: 'Error', v: esc(N.err), hl: true }] : [{ k: 'States', v: N.nodes.length }, { k: 'ε-arrows', v: N.edges.filter(e => e.eps).length }, { k: 'Character arrows', v: N.edges.filter(e => !e.eps).length, hl: true }], foot: 'Simulating an NFA means tracking a <b>set</b> of states. That’s fine, but a DFA, with exactly one state, is faster still. Next step.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'NFA → DFA: subset construction', tag: 'Deep dive',
        body: `<p>Trick: let each <b>DFA state</b> stand for a whole <b>set</b> of NFA states. Start with everything reachable by ε from the start, then ask, for each character, “which set do we land in?”</p>
               <p>Press <b>Next row</b> to fill in the table and grow the DFA. Every new set becomes a new state.</p>`,
        note: ['Worst case', 'An NFA with n states can need up to 2ⁿ DFA states. In practice lexer DFAs stay small, and tools then <b>minimise</b> them, merging states that behave the same.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const N = nfaOf(st.nrx);
            if (N.err) { api.svg(M.svgWrap(640, 300, `<text class="mcc-b" x="320" y="150" text-anchor="middle" style="fill:var(--bad)">Fix the regex in the previous step: ${esc(N.err)}</text>`)); return; }
            const A = alphaOf(st.nrx), D = subset(N, A), k = Math.min(st.sub, D.length);
            let s = '', y0 = 30; const cw = [56, 210].concat(A.map(() => 60)), tw = cw.reduce((a, b) => a + b, 0), x0 = (640 - tw) / 2;
            const head = ['DFA', 'NFA states'].concat(A.map(c => 'on ' + c));
            let x = x0; head.forEach((h, i) => { s += `<rect class="au-cell h" x="${x}" y="${y0}" width="${cw[i]}" height="26"/><text class="mcc-s" x="${x + cw[i] / 2}" y="${y0 + 17}" text-anchor="middle">${h}</text>`; x += cw[i]; });
            D.slice(0, Math.max(k + 1, 1)).forEach((d, r) => { const y = y0 + 26 + r * 26, todo = r >= k; x = x0;
              const cells = [d.name + (d.acc ? ' ✔' : ''), '{' + [...d.set].sort((a, b) => a - b).join(',') + '}'].concat(A.map(c => todo ? '?' : d.tr[c] < 0 ? '∅' : D[d.tr[c]].name));
              cells.forEach((c, i) => { s += `<rect class="au-cell ${r === k - 1 ? 'new' : d.acc && i === 0 ? 'acc' : ''}" x="${x}" y="${y}" width="${cw[i]}" height="26"/><text class="mcc-m" x="${x + cw[i] / 2}" y="${y + 17}" text-anchor="middle" style="font-size:12px${todo && i > 1 ? ';fill:var(--ink3)' : ''}">${esc(c.length > 26 ? c.slice(0, 25) + '…' : c)}</text>`; x += cw[i]; });
            });
            // the DFA so far
            const shown = D.slice(0, Math.max(k + 1, 1)), gy = y0 + 26 * (shown.length + 1) + 110, gap = Math.min(120, 520 / Math.max(1, shown.length - 1 || 1));
            const G = { states: shown.map((d, i) => ({ id: i, x: 320 - gap * (shown.length - 1) / 2 + i * gap, y: gy, acc: d.acc, label: d.name })), edges: [], start: 0 };
            shown.forEach((d, i) => { if (i >= k) return; const by = {}; A.forEach(c => { const t = d.tr[c]; if (t >= 0 && t < shown.length) (by[t] = by[t] || []).push(c); });
              Object.keys(by).forEach(t => { t = +t; G.edges.push({ a: i, b: t, label: by[t].join(','), bend: t === i ? 0 : -(Math.abs(t - i) > 1 ? 30 + 14 * Math.abs(t - i) : 26) }); }); });
            s += graph(G, { cls: { [Math.max(0, k - 1)]: 'on' } });
            api.svg(M.svgWrap(640, Math.max(400, gy + 130), s));
          };
          const b = api.overlay(`<button class="sbtn pri" id="au-nx">Next row ▶</button><button class="sbtn" id="au-all">Finish</button><button class="sbtn" id="au-r">↺</button>` + RXS.slice(2).map(r => `<button class="sbtn" data-r="${r}">${r}</button>`).join(''), 'bottom');
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const N = nfaOf(st.nrx), D = N.err ? [] : subset(N, alphaOf(st.nrx));
            if (x.id === 'au-nx') { st.sub = Math.min(D.length, st.sub + 1); if (st.sub === D.length) api.toast(`Done: the NFA’s ${N.nodes.length} states became a <b>${D.length}-state DFA</b>.`); }
            else if (x.id === 'au-all') st.sub = D.length; else if (x.id === 'au-r') st.sub = 1; else { st.nrx = x.dataset.r; st.sub = 1; st.nn = 0; }
            draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'Subset construction', lines: ['start = eps_closure({nfa.start})', 'todo  = [start]; dfa = {start}', '<span class="k">while</span> todo:', '  S = todo.pop()', '  <span class="k">for</span> c <span class="k">in</span> alphabet:', '    T = eps_closure(move(S, c))', '    <span class="k">if</span> T <span class="k">not in</span> dfa:', '      dfa.add(T); todo.append(T)', '    edge(S, c, T)', '<span class="c"># S accepts if it contains the NFA’s final state</span>'], hl: [4, 5] }),
        panel: st => { const N = nfaOf(st.nrx); if (N.err) return { title: 'Regex error', rows: [] }; const D = subset(N, alphaOf(st.nrx)); return { title: `Regex /${esc(st.nrx)}/`, rows: [{ k: 'NFA states', v: N.nodes.length }, { k: 'DFA states', v: D.length, hl: true }, { k: 'Rows done', v: Math.min(st.sub, D.length) + ' / ' + D.length }, { k: 'Accepting', v: D.filter(d => d.acc).map(d => d.name).join(', ') }], foot: 'Classic example: <code>(a|b)*abb</code> gives the 5-state DFA from the “Dragon Book”.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Lexer generators', tag: 'Play',
        body: `<p>Tools like <b>lex</b> (1975) and <b>flex</b> do all of this for you: list your rules as regexes, and they build one minimised DFA and spit out C code.</p>
               <p>Two rules decide: <b>longest match</b> wins, and on a tie the <b>earlier rule</b> wins. Move the IDENT rule to the top and watch the keywords vanish.</p>`,
        note: ['Still around', 'Many compilers hand-write their lexers today, but lex-style generators live on: flex, re2c, and Rust’s logos crate.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const rules = st.rules.map(i => RULES0[i]), out = genLex(rules, st.lin), used = new Set(out.map(t => t.ri));
            api.stage.innerHTML = `<div class="au-rules">${rules.map((r, i) => `<div class="au-rule ${used.has(i) ? 'used' : ''}"><span class="n">${i + 1}</span><span class="p">${esc(r.p)}</span><span class="k">${r.k}</span><button data-up="${i}">▲</button><button data-dn="${i}">▼</button></div>`).join('')}</div>
              <div class="au-out"><h5>TOKENS</h5><div class="row">${out.map(t => `<span class="tk">${M.tokHTML({ k: tkCls(t.k), v: t.v })}<small>${t.k}${t.ri >= 0 ? ' · r' + (t.ri + 1) : ''}</small></span>`).join('')}</div></div>`;
          };
          api.stage.addEventListener('click', e => { const u = e.target.closest('[data-up],[data-dn]'); if (!u) return; const i = +(u.dataset.up ?? u.dataset.dn), j = u.dataset.up != null ? i - 1 : i + 1; if (j < 0 || j >= st.rules.length) return;
            [st.rules[i], st.rules[j]] = [st.rules[j], st.rules[i]]; draw(); api.refresh();
            const r = st.rules.map(k => RULES0[k]); if (r.findIndex(x => x.k === 'IDENT') < r.findIndex(x => x.k === 'WHILE')) api.toast('IDENT now ties with “while” and comes first, so <b>while</b> becomes a name!'); });
          const o = api.overlay(`<input class="sinput" id="au-lin" style="width:440px;font-size:16px" value="${esc(st.lin)}" spellcheck="false"><button class="sbtn" id="au-rr">Reset rules</button>`);
          o.querySelector('#au-lin').oninput = e => { st.lin = e.target.value.toLowerCase(); draw(); api.refresh(); };
          o.querySelector('#au-rr').onclick = () => { st.rules = RULES0.map((r, i) => i); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'mini.l  (flex input)', lines: ['%%'].concat(st.rules.map(i => RULES0[i]).map(r => `${r.p.padEnd(18, ' ')} ${r.k === 'skip' ? '<span class="c">/* skip */</span>' : `{ <span class="k">return</span> ${r.k}; }`}`), ['%%', '', '<span class="c">$ flex mini.l &amp;&amp; cc lex.yy.c</span>']) }),
        panel: st => { const rules = st.rules.map(i => RULES0[i]), out = genLex(rules, st.lin); const w = out.find(t => t.v === 'while'), f = out.find(t => t.v === 'iffy'); return { title: 'How ties were broken', rows: [{ k: '<code>while</code>', sub: 'keyword or name?', v: w ? w.k : '–', hl: true }, { k: '<code>iffy</code>', sub: 'longest match', v: f ? f.k : '–' }, { k: '<code>&lt;=</code>', sub: 'not &lt; then =', v: out.find(t => t.v === '<=') ? 'LE' : '–' }], foot: 'Moving <code>"&lt;"</code> above <code>"&lt;="</code> changes nothing: order only matters for <b>equal-length</b> matches.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Regexes describe tokens, DFAs recognise them one character at a time, and tools build the DFA for you via Thompson’s NFA and subset construction. Next: <b>grammars</b>, for structure regexes can’t describe.</p>`,
        quiz: [
          { q: 'Which strings does <code>[a-z_][a-z0-9_]*</code> match?', o: ['x1 and _t, but not 1x', 'Only letters', '1x and x1', 'Any string at all'], a: 0, why: 'The first character must be a letter or underscore; digits may follow.' },
          { q: 'What makes an NFA different from a DFA?', o: ['It has no accepting states', 'It can be in several states at once and has ε-arrows', 'It can count brackets', 'It is always smaller and faster'], a: 1, why: 'A DFA has exactly one current state; an NFA tracks a set.' },
          { q: 'In flex, <code>while</code> matches both the keyword rule and IDENT with the same length. Who wins?', o: ['The longer rule text', 'IDENT, always', 'Whichever rule is listed first', 'It is an error'], a: 2, why: 'Longest match first; ties go to the earlier rule.' },
        ],
        scene(api) { const D = DFAS.IDENT; api.svg(M.svgWrap(640, 420, graph(D, { cls: { s1: 'ok' } }) + tape('count2', 230, 40, { used: 6 }))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Regular expressions', sub: 'patterns for tokens', v: '[0-9]+' }, { k: 'DFA', sub: 'one state, one lookup per char', v: 'fast' }, { k: 'NFA', sub: 'sets of states, ε-arrows', v: 'Thompson' }, { k: 'Subset construction', sub: 'NFA → DFA', v: 'sets → states' }], foot: 'Next: <b>Grammars</b>.' }),
      },
    ],
  });
})();
