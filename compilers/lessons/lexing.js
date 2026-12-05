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

// Lesson · Lexing: Text to Tokens
(() => {
  const M = window.MiniCC, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .box.lx-kw .ft{fill:#b9a2ff} svg .box.lx-id .ft{fill:#7fd6c8} svg .box.lx-int .ft{fill:var(--on)} svg .box.lx-op .ft{fill:#ff8a84}
    svg .box.lx-punct .ft{fill:var(--panel2)} svg .box.lx-err .ft{fill:var(--bad)} svg .box.lx-cur .ft{fill:var(--on)} svg .box.lx-span .ft{fill:#ffe1a6}
    svg .box.lx-done .ft{fill:var(--panel2)} svg .box.lx-done{opacity:.55}
    .lx-wrap{position:absolute;inset:70px 26px 76px;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px;font:600 14px/1.5 var(--mono)}
    .lx-line{display:flex;flex-wrap:wrap;align-items:center;min-height:36px} .lx-ln{color:var(--ink3);width:26px;flex:none;font-size:12px}
    .lx-wrap .mcc-tok{transition:all .6s cubic-bezier(.5,0,.3,1);max-width:400px;overflow:hidden}
    .lx-wrap.gone .mcc-ws,.lx-wrap.gone .mcc-comment{max-width:0;padding-left:0;padding-right:0;margin:0;border-width:0;opacity:0}
    .lx-term{position:absolute;inset:70px 26px 76px;overflow:auto;background:#1b1c21;color:#e6e3da;border-radius:12px;padding:14px 18px;font:600 14px/1.55 var(--mono);white-space:pre}
    .lx-term .e{color:#ff8a84;font-weight:800} .lx-term .g{color:#7fd6c8} .lx-term .d{color:#7d8290} .lx-term .w{color:#fff}
    .lx-term .bad{background:#ff5a5a;color:#fff;border-radius:3px}
    .lx-ta{width:520px;height:64px}
    svg .lx-c{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .lx-c.cur{fill:var(--on);stroke:var(--ink)} svg .lx-c.span{fill:var(--on-soft);stroke:var(--on)} svg .lx-c.done{fill:var(--panel2)}
    svg .lx-arrow{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .lx-brk{fill:none;stroke:var(--on);stroke-width:2;stroke-dasharray:5 4}
    svg .lx-chip rect{stroke-width:1.5} svg .lx-chip text{font:700 13px var(--mono)} svg .lx-chip.new{animation:mccpop .4s cubic-bezier(.2,1.6,.4,1)}
    svg .lx-chip.lx-kw rect{fill:#ece4ff;stroke:#5b34c9} svg .lx-chip.lx-kw text{fill:#5b34c9} svg .lx-chip.lx-id rect{fill:var(--accent-soft);stroke:var(--accent)} svg .lx-chip.lx-id text{fill:var(--accent-ink)}
    svg .lx-chip.lx-int rect{fill:var(--on-soft);stroke:#c68400} svg .lx-chip.lx-int text{fill:#8a5600} svg .lx-chip.lx-op rect{fill:#ffe3e1;stroke:#b2302b} svg .lx-chip.lx-op text{fill:#b2302b}
    svg .lx-chip.lx-punct rect{fill:var(--panel2);stroke:var(--ink3)} svg .lx-chip.lx-punct text{fill:var(--ink2)} svg .lx-chip.lx-err rect{fill:var(--bad);stroke:var(--bad)} svg .lx-chip.lx-err text{fill:#fff}
    :root[data-theme=dark] svg .lx-chip.lx-kw rect{fill:#2c2346;stroke:#a58bff} :root[data-theme=dark] svg .lx-chip.lx-kw text{fill:#c4b0ff} :root[data-theme=dark] svg .lx-chip.lx-op rect{fill:#3c2020;stroke:#ff8a84} :root[data-theme=dark] svg .lx-chip.lx-op text{fill:#ff9b95} :root[data-theme=dark] svg .lx-chip.lx-int text{fill:var(--on)}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const show = s => s.replace(/ /g, '␣');

  // a row (or rows) of token blocks; width follows the token length
  function drawToks(api, toks, o = {}) {
    let s = '', x = 0, y = 0; const items = [], MAXW = o.maxw || 15;
    toks.forEach((t, i) => { const w = Math.max(0.9, t.v.length * 0.42 + 0.5); if (x + w > MAXW && x > 0) { x = 0; y += 2.3; } items.push({ t, i, x, y, w }); x += w + 0.25; });
    const U = o.u || Math.min(50, Math.max(28, 440 / Math.max(5, y > 0 ? MAXW : x))); Iso.reset(U); const fs = Math.round(13 * Math.min(1.5, U / 30));
    const rows = y / 2.3 + 1;
    for (let r = 0; r < rows; r++) { const it = items.filter(q => q.y === r * 2.3), rw = it.length ? it[it.length - 1].x + it[it.length - 1].w : 3; s += Iso.box(-0.4, r * 2.3 - 0.4, -0.35, Math.max(rw, rows > 1 ? MAXW : 3) + 0.8, 1.9, 0.35, { cls: 'board' }); }
    items.forEach(({ t, i, x, y, w }) => {
      const h = t.k === 'err' ? 0.5 : o.hot === i ? 1.1 : 0.8;
      s += Iso.box(x, y, 0, w, 1.1, h, { cls: 'plain lx-' + t.k + (o.click ? ' click' : '') + (o.hot === i ? ' pop' : ''), id: o.click ? 't' + i : null, extra: Iso.textL(x + w / 2, y + 1.1, h / 2, t.v, '', fs) });
    });
    if (o.hot != null && items[o.hot]) { const it = items[o.hot]; s += Iso.pill(it.x + it.w / 2, it.y + 0.5, 1.1, M.KIND[it.t.k] + ' ' + it.t.line + ':' + it.t.col, 'acc', 34); }
    if (o.pill) s += Iso.pill(rows > 1 ? MAXW / 2 : (items.length ? (items[items.length - 1].x + items[items.length - 1].w) / 2 : 1), rows > 1 ? (rows - 1) * 2.3 + 1.6 : 0.5, rows > 1 ? 0 : 1.1, o.pill[0], o.pill[1], rows > 1 ? 0 : 60);
    api.svg(Iso.svg(s, 40, 600, o.minH || 340));
  }
  const tokLine = t => `<span class="${t.k === 'kw' ? 'k' : t.k === 'int' ? 'n' : t.k === 'id' ? 's' : t.k === 'err' ? '' : 'c'}">${M.KIND[t.k].padEnd(8, ' ')}</span> ${esc(("'" + t.v + "'").padEnd(8, ' '))} <span class="c">${t.line}:${t.col}</span>`;

  // ───────── a step-by-step lexer (one character per step) ─────────
  const LEXCODE = [
    '<span class="k">while</span> (i &lt; src.length) {',            // 0
    '  start = i; c = src[i];',                                       // 1
    '  <span class="k">if</span> (isSpace(c)) { i++; <span class="k">continue</span>; }', // 2
    '  <span class="k">if</span> (isLetter(c)) {',                    // 3
    '    <span class="k">while</span> (isLetterOrDigit(src[i])) i++;',// 4
    '    kind = KEYWORDS.has(word) ? KW : IDENT;', // 5
    '  } <span class="k">else if</span> (isDigit(c)) {',               // 6
    '    <span class="k">while</span> (isDigit(src[i])) i++;',          // 7
    '  } <span class="k">else if</span> (TWO.has(src.substr(i,2))) {', // 8
    '    i += 2;',                                                    // 9
    '  } <span class="k">else</span> i++;  <span class="c">// one-char op</span>', // 10
    '  emit(kind, src.slice(start, i));',                              // 11
    '}',
  ];
  function walker(src) {
    // precompute a list of frames: {i, start, line, emitted, msg}
    const frames = [], out = []; let i = 0;
    const F = (start, cur, line, msg) => frames.push({ start, cur, line, msg, out: out.slice() });
    F(-1, 0, 0, 'Ready. The cursor sits on the first character.');
    while (i < src.length) {
      const c = src[i], start = i;
      if (/\s/.test(c)) { F(i, i, 2, `A space: skip it.`); i++; continue; }
      if (/[A-Za-z_]/.test(c)) {
        F(start, i, 3, `<b>'${esc(c)}'</b> is a letter, so a name or keyword starts here.`); i++;
        while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) { F(start, i, 4, `<b>'${esc(src[i])}'</b> can continue a name: keep going.`); i++; }
        const v = src.slice(start, i), k = M.KWS.has(v) ? 'kw' : 'id';
        F(start, i, 5, `<b>${i < src.length ? "'" + esc(show(src[i])) + "'" : 'the end'}</b> can’t continue it. Is <b>${esc(v)}</b> in the keyword table? ${k === 'kw' ? '<b>Yes</b>: KEYWORD.' : 'No: IDENT.'}`);
        out.push({ k, v, col: start + 1, line: 1 }); F(start, i, 11, `Emit <b>${M.KIND[k]} '${esc(v)}'</b>.`); continue;
      }
      if (/[0-9]/.test(c)) {
        F(start, i, 6, `<b>'${c}'</b> is a digit: a number starts.`); i++;
        while (i < src.length && /[0-9]/.test(src[i])) { F(start, i, 7, `<b>'${src[i]}'</b> is another digit.`); i++; }
        out.push({ k: 'int', v: src.slice(start, i), col: start + 1, line: 1 }); F(start, i, 11, `Not a digit any more. Emit <b>INT ${src.slice(start, i)}</b>.`); continue;
      }
      const two = src.substr(i, 2);
      if (['<=', '>=', '==', '!='].includes(two)) { F(start, i, 8, `<b>'${esc(two)}'</b> is a two-character operator. Take both.`); i += 2; out.push({ k: 'op', v: two, col: start + 1, line: 1 }); F(start, i, 11, `Emit <b>OP '${esc(two)}'</b>.`); continue; }
      const k = '+-*/<>='.includes(c) ? 'op' : '(){},;:'.includes(c) ? 'punct' : 'err';
      F(start, i, 10, k === 'err' ? `<b>'${esc(c)}'</b> isn’t part of Mini at all: a lexical error.` : `<b>'${esc(c)}'</b> is a one-character symbol.`); i++;
      out.push({ k, v: c, col: start + 1, line: 1 }); F(start, i, 11, `Emit <b>${M.KIND[k]} '${esc(c)}'</b>.`);
    }
    F(-1, src.length, 0, `Done: <b>${out.length} tokens</b> from ${src.length} characters.`);
    return frames;
  }

  // a deliberately bad lexer: shortest match, keyword-first
  function badLex(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      const kw = M.KW.find(k => src.startsWith(k, i));
      if (kw) { out.push({ k: 'kw', v: kw, line: 1, col: i + 1 }); i += kw.length; continue; }
      if (/[A-Za-z_]/.test(c)) { out.push({ k: 'id', v: c, line: 1, col: i + 1 }); i++; continue; }
      if (/[0-9]/.test(c)) { out.push({ k: 'int', v: c, line: 1, col: i + 1 }); i++; continue; }
      out.push({ k: '+-*/<>=!'.includes(c) ? 'op' : '(){},;:'.includes(c) ? 'punct' : 'err', v: c, line: 1, col: i + 1 }); i++;
    }
    return out;
  }

  const PROG = `// add up 1..n\nlet n = 10;\nlet total = 0;\nwhile (n > 0) {   // count down\n  total = total + n;\n  n = n - 1;\n}\nprint(total);`;
  const ERRS = [['@ sign', 'let x = 4 @ 2;\nprint(x);'], ['#', 'let y = 1;\n# not a comment in Mini\nprint(y);'], ['9lives', 'let 9lives = 3;'], ['three', 'let a$ = 1;\nlet b = a ? 2;\nprint(b ~ 1);']];

  Course.register({
    id: 'lexing',
    state: () => ({ src: 'let x = 2 + 3 * y;', hot: null, ws: 'if (x1 <= 42) y = x1;', wi: 0, munch: true, mx: 'a<=b', word: 'while', prog: PROG, gone: false, err: ERRS[0][1], big: PROG }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Chopping text into tokens', tag: 'Play',
        body: `<p>To the compiler, your program arrives as one long string of characters. The first station, the <b>lexer</b> (or scanner), groups them into <b>tokens</b>: the words of the language.</p>
               <p>Each token gets a <b>kind</b>, its text and a <b>position</b>. Type some Mini and click a block.</p>`,
        note: ['Colour key', '<b style="color:#8a5cf5">keyword</b> · <b style="color:var(--accent)">identifier</b> · <b style="color:#c68400">integer</b> · <b style="color:#d9534f">operator</b> · punctuation in grey.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const t = M.lex(st.src).tokens.filter(t => t.k !== 'eof'); drawToks(api, t, { click: true, hot: st.hot != null && st.hot < t.length ? st.hot : null }); };
          const o = api.overlay(`<input class="sinput" id="lx-in" style="width:420px" value="${esc(st.src)}" spellcheck="false" autocomplete="off">`);
          const inp = o.querySelector('#lx-in');
          inp.oninput = () => { st.src = inp.value; st.hot = null; draw(); api.refresh(); };
          onClick(api, id => { st.hot = +id.slice(1); draw(); api.refresh(); });
          draw(); setTimeout(() => inp.focus(), 50);
        },
        code: st => { const t = M.lex(st.src).tokens.filter(t => t.k !== 'eof'); return { title: `Token stream (${t.length})`, lines: t.slice(0, 16).map(tokLine).concat(t.length > 16 ? ['<span class="c">…</span>'] : []), hl: st.hot != null ? [st.hot] : [] }; },
        panel: st => { const t = M.lex(st.src).tokens.filter(t => t.k !== 'eof'); const c = k => t.filter(x => x.k === k).length; return { title: `${st.src.length} chars → ${t.length} tokens`, rows: [{ k: 'Keywords', v: c('kw') }, { k: 'Identifiers', v: c('id') }, { k: 'Integers', v: c('int') }, { k: 'Operators', v: c('op') }, { k: 'Punctuation', v: c('punct') }].concat(c('err') ? [{ k: 'Errors', v: c('err'), hl: true }] : []), foot: 'Spaces are gone: the parser never sees them.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'One character at a time', tag: 'Play',
        body: `<p>A lexer is a simple loop. Look at the current character, decide what kind of token <b>starts</b> here, then keep eating characters while they still fit.</p>
               <p>When the next character can’t continue the token, <b>emit</b> it and start again. Step through and watch the code on the right.</p>`,
        note: ['Fast', 'Each character is looked at about once, so lexing takes time proportional to file length. Real lexers chew through millions of lines a second.'],
        scene(api) {
          const st = api.st; let timer = null;
          const frames = () => walker(st.ws.slice(0, 24));
          const draw = () => {
            const F = frames(), f = F[Math.min(st.wi, F.length - 1)], src = st.ws.slice(0, 24);
            const cw = 26, x0 = (640 - src.length * cw) / 2; let s = '';
            s += `<text class="mcc-s" x="${x0}" y="58">SOURCE CHARACTERS</text>`;
            [...src].forEach((c, i) => { const inSpan = f.start >= 0 && i >= f.start && i < f.cur, cur = i === f.cur && f.line !== 0, done = i < (f.start >= 0 ? f.start : f.cur);
              s += `<rect class="lx-c ${cur ? 'cur' : inSpan ? 'span' : done ? 'done' : ''}" x="${x0 + i * cw + 1}" y="70" width="${cw - 2}" height="34" rx="5"/><text class="mcc-m" x="${x0 + i * cw + cw / 2}" y="92" text-anchor="middle" ${done ? 'opacity=".4"' : ''}>${c === ' ' ? '·' : esc(c)}</text><text class="mcc-s" x="${x0 + i * cw + cw / 2}" y="120" text-anchor="middle" style="font-size:9px">${i}</text>`; });
            if (f.cur <= src.length && f.line !== 0) { const cx = x0 + f.cur * cw + cw / 2; s += `<path class="lx-arrow" d="M${cx} 132 l-8 12 h16 z"/><text class="mcc-s" x="${cx}" y="160" text-anchor="middle">i = ${f.cur}</text>`; }
            if (f.start >= 0 && f.cur > f.start) s += `<rect class="lx-brk" x="${x0 + f.start * cw}" y="64" width="${(f.cur - f.start) * cw}" height="46" rx="7"/>`;
            s += `<text class="mcc-s" x="${x0}" y="200">TOKENS EMITTED</text>`;
            let x = x0, y = 212; f.out.forEach((t, i) => { const w = t.v.length * 9 + 18; if (x + w > 640 - x0 + 40) { x = x0; y += 40; } s += `<g class="lx-chip lx-${t.k} ${i === f.out.length - 1 && f.line === 11 ? 'new' : ''}"><rect x="${x}" y="${y}" width="${w}" height="30" rx="7"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle">${esc(t.v)}</text></g>`; x += w + 6; });
            api.svg(M.svgWrap(640, 300, s));
            cap.innerHTML = f.msg;
          };
          const cap = document.createElement('div'); cap.className = 'mcc-cap'; cap.style.bottom = '70px'; api.stage.parentNode.appendChild(cap); api.onLeave(() => cap.remove());
          const stop = () => { clearInterval(timer); timer = null; const b = ov2.querySelector('[data-a=play]'); b.textContent = '▶ Play'; };
          const step = d => { const n = frames().length; st.wi = Math.max(0, Math.min(n - 1, st.wi + d)); draw(); api.refresh(); if (st.wi >= n - 1) stop(); };
          const o = api.overlay(`<input class="sinput" id="lx-w" style="width:380px" maxlength="24" value="${esc(st.ws)}" spellcheck="false">`);
          o.querySelector('#lx-w').oninput = e => { st.ws = e.target.value; st.wi = 0; stop(); draw(); api.refresh(); };
          const ov2 = document.createElement('div'); ov2.className = 'overlay bottom'; ov2.innerHTML = `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="n">Step ▶</button><button class="sbtn" data-a="r">Restart</button>`;
          api.stage.parentNode.appendChild(ov2); api.onLeave(() => { stop(); ov2.remove(); });
          ov2.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'n') { stop(); step(1); } else if (a === 'b') { stop(); step(-1); } else if (a === 'r') { stop(); st.wi = 0; draw(); api.refresh(); }
            else { if (timer) return stop(); if (st.wi >= frames().length - 1) st.wi = 0; b.textContent = '⏸ Pause'; timer = setInterval(() => step(1), 450); } });
          draw();
        },
        code: st => { const F = walker(st.ws.slice(0, 24)), f = F[Math.min(st.wi, F.length - 1)]; return { title: 'The lexer loop', lines: LEXCODE, hl: [f.line] }; },
        panel: st => { const F = walker(st.ws.slice(0, 24)), f = F[Math.min(st.wi, F.length - 1)]; return { title: 'Lexer state', rows: [{ k: 'start', sub: 'token begins at', v: f.start < 0 ? '–' : f.start }, { k: 'i', sub: 'cursor', v: f.cur, hl: true }, { k: 'current text', v: f.start >= 0 ? esc(show(st.ws.slice(f.start, f.cur))) || '–' : '–' }, { k: 'tokens so far', v: f.out.length }], foot: `Frame ${st.wi + 1} of ${F.length}.` }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Maximal munch', tag: 'Concept',
        body: `<p>Is <code>&lt;=</code> one token, or <code>&lt;</code> then <code>=</code>? Is <code>letter</code> a name, or the keyword <code>let</code> followed by <code>ter</code>?</p>
               <p>Lexers follow one rule: <b>maximal munch</b>, always take the <b>longest</b> token that fits. Switch it off to see the chaos it prevents.</p>`,
        note: ['A famous wart', 'In old C++, <code>vector&lt;vector&lt;int&gt;&gt;</code> was a syntax error: maximal munch read <code>&gt;&gt;</code> as the shift operator. C++11 added a special rule to fix it.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const t = st.munch ? M.lex(st.mx).tokens.filter(t => t.k !== 'eof') : badLex(st.mx); drawToks(api, t, { pill: st.munch ? ['longest match: ' + t.length + ' tokens', 'acc'] : ['shortest match: ' + t.length + ' tokens', 'on'], minH: 320 }); };
          const o = api.overlay(`<input class="sinput" id="lx-m" value="${esc(st.mx)}" spellcheck="false">`);
          const inp = o.querySelector('#lx-m'); inp.oninput = () => { st.mx = inp.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = `<button class="sbtn ${st.munch ? 'pri' : ''}" data-m>${st.munch ? 'Maximal munch: ON' : 'Maximal munch: OFF'}</button>` + ['a<=b', 'x==y', 'letter = 1', 'iffy', 'printx'].map(p => `<button class="sbtn" data-p="${p}">${esc(p)}</button>`).join('');
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return;
            if (x.dataset.m != null) { st.munch = !st.munch; x.textContent = st.munch ? 'Maximal munch: ON' : 'Maximal munch: OFF'; x.classList.toggle('pri', st.munch); if (!st.munch) api.toast('Without maximal munch, <b>letter</b> starts with the keyword <b>let</b>!'); }
            else { st.mx = x.dataset.p; inp.value = st.mx; }
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const t = st.munch ? M.lex(st.mx).tokens.filter(t => t.k !== 'eof') : badLex(st.mx); return { title: st.munch ? 'Longest match (correct)' : 'Shortest match (broken)', lines: t.map(tokLine) }; },
        panel: st => ({ title: 'The rule', rows: [{ k: 'At each position', v: 'try every token kind' }, { k: 'Keep', v: 'the longest match', hl: st.munch }, { k: 'Tie?', v: 'first rule wins' }], foot: 'Ties are how keywords win: <code>while</code> matches both the keyword rule and the identifier rule with the same length, and the keyword rule is listed first.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Keywords vs identifiers', tag: 'Play',
        body: `<p>Keywords look just like names: <code>while</code> and <code>whale</code> are both runs of letters. So the lexer reads a whole word first, then looks it up in a small <b>keyword table</b>.</p>
               <p>Found? It’s a <b>KEYWORD</b>. Not found? It’s an <b>IDENT</b> you can use as a variable name. Type a word.</p>`,
        note: ['Reserved words', 'That’s why you can’t name a variable <code>while</code> in Mini or C. Some languages, such as Python, also have <b>soft keywords</b> (<code>match</code>) that are only special in certain places.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const w = (st.word.match(/^[A-Za-z_][A-Za-z0-9_]*/) || [''])[0], isK = M.KWS.has(w);
            Iso.reset(30); let s = Iso.box(-0.4, -0.4, -0.35, 9 * 1.6 + 0.3, 2, 0.35, { cls: 'board' });
            M.KW.forEach((k, i) => s += Iso.box(i * 1.6, 0, 0, 1.4, 1.2, k === w ? 1.2 : 0.5, { cls: 'plain ' + (k === w ? 'lx-kw pop' : 'lx-punct'), extra: Iso.textL(i * 1.6 + 0.7, 1.2, k === w ? 0.6 : 0.25, k, '', 10) }));
            s += Iso.box(4, 3.4, -0.35, 6.6, 2.2, 0.35, { cls: 'board' });
            const ww = Math.max(1.4, w.length * 0.45 + 0.6);
            if (w) s += Iso.box(7.3 - ww / 2, 3.8, 0, ww, 1.3, 1, { cls: 'plain pop ' + (isK ? 'lx-kw' : 'lx-id'), extra: Iso.textL(7.3, 5.1, 0.5, w, '', 14) });
            s += Iso.pill(7.3, 4.4, 1, w ? (isK ? 'KEYWORD' : 'IDENT') : 'type a word', w ? (isK ? 'on' : 'acc') : 'soft', 40);
            api.svg(Iso.svg(s, 40, 600, 380));
          };
          const o = api.overlay(`<input class="sinput" id="lx-k" maxlength="14" value="${esc(st.word)}" spellcheck="false">`);
          const inp = o.querySelector('#lx-k'); inp.oninput = () => { st.word = inp.value.trim(); draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = ['while', 'whale', 'While', 'iffy', '_if', 'print2', 'true'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('');
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; st.word = x.dataset.p; inp.value = st.word; draw(); api.refresh(); });
          draw(); setTimeout(() => inp.focus(), 50);
        },
        code: st => { const w = (st.word.match(/^[A-Za-z_][A-Za-z0-9_]*/) || [''])[0]; return { title: 'After reading a word', lines: ['<span class="k">const</span> KEYWORDS = <span class="k">new</span> Set([', `  <span class="s">'let'</span>, <span class="s">'fn'</span>, <span class="s">'if'</span>, <span class="s">'else'</span>,`, `  <span class="s">'while'</span>, <span class="s">'return'</span>, <span class="s">'print'</span>,`, `  <span class="s">'true'</span>, <span class="s">'false'</span> ]);`, '', `word = <span class="s">'${esc(w)}'</span>`, `kind = KEYWORDS.has(word)`, `     ? KEYWORD : IDENT;   <span class="c">// ${w ? (M.KWS.has(w) ? 'KEYWORD' : 'IDENT') : '?'}</span>`], hl: [6, 7] }; },
        panel: st => { const w = (st.word.match(/^[A-Za-z_][A-Za-z0-9_]*/) || [''])[0]; return { title: w ? `'${esc(w)}'` : 'Type a word', rows: [{ k: 'Read as one word', v: w ? w.length + ' chars' : '–' }, { k: 'In keyword table?', v: w ? (M.KWS.has(w) ? 'yes' : 'no') : '–', hl: true }, { k: 'Token kind', v: w ? (M.KWS.has(w) ? 'KEYWORD' : 'IDENT') : '–' }], foot: (st.word !== w && st.word ? 'Only the leading name part counts: the lexer stops at the first character that can’t be in a name. ' : '') + 'Case matters: <code>While</code> is just a name.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Whitespace and comments vanish', tag: 'Play',
        body: `<p>Spaces, newlines and <code>//</code> comments matter to humans, not to the grammar. The lexer still has to <b>read</b> them, but it throws them away instead of emitting tokens.</p>
               <p>Press <b>Lex it</b> and watch the dashed pieces disappear. Edit the program too.</p>`,
        note: ['But not always', 'In Python, indentation <b>is</b> grammar: its lexer turns leading spaces into <code>INDENT</code> and <code>DEDENT</code> tokens. Go’s lexer quietly inserts semicolons at line ends.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const toks = M.lex(st.prog, { keep: true }).tokens.filter(t => t.k !== 'eof'), lines = [[]];
            toks.forEach(t => { if (t.k === 'ws' && t.v.includes('\n')) { const parts = t.v.split('\n'); parts.forEach((p, i) => { if (i) lines.push([]); lines[lines.length - 1].push({ k: 'ws', v: p + (i < parts.length - 1 ? '\n' : '') }); }); } else lines[lines.length - 1].push(t); });
            api.stage.innerHTML = `<div class="lx-wrap ${st.gone ? 'gone' : ''}">${lines.map((l, i) => `<div class="lx-line"><span class="lx-ln">${i + 1}</span>${l.filter(t => t.v !== '').map(t => M.tokHTML(t)).join('')}</div>`).join('')}</div>`;
          };
          const o = api.overlay(`<button class="sbtn pri" id="lx-go">${st.gone ? '↺ Show them again' : '🧹 Lex it'}</button><button class="sbtn" id="lx-ed">✎ Edit program</button>`);
          o.querySelector('#lx-go').onclick = e => { st.gone = !st.gone; api.stage.firstElementChild.classList.toggle('gone', st.gone); e.target.textContent = st.gone ? '↺ Show them again' : '🧹 Lex it'; api.refresh(); };
          o.querySelector('#lx-ed').onclick = () => {
            const ta = document.createElement('textarea'); ta.className = 'mcc-ta'; ta.style.cssText = 'position:absolute;inset:70px 26px 76px;width:auto;height:auto;z-index:3'; ta.value = st.prog; api.stage.parentNode.appendChild(ta); ta.focus();
            const done = () => { if (!ta.isConnected) return; st.prog = ta.value; ta.onblur = null; ta.remove(); st.gone = false; o.querySelector('#lx-go').textContent = '🧹 Lex it'; draw(); api.refresh(); };
            ta.onblur = done; api.onLeave(() => { ta.onblur = null; if (ta.isConnected) ta.remove(); });
          };
          draw();
        },
        code: st => { const all = M.lex(st.prog, { keep: true }).tokens, ws = all.filter(t => t.k === 'ws'), cm = all.filter(t => t.k === 'comment'); return { title: 'What the lexer read vs kept', lines: [`characters read   <span class="n">${st.prog.length}</span>`, `whitespace runs   <span class="n">${ws.length}</span>  <span class="c">// discarded</span>`, `comments          <span class="n">${cm.length}</span>  <span class="c">// discarded</span>`, `tokens emitted    <span class="n">${all.length - ws.length - cm.length - 1}</span>`, '', '<span class="c">// inside the loop:</span>', '<span class="k">if</span> (isSpace(c)) { i++; <span class="k">continue</span>; }', '<span class="k">if</span> (c == <span class="s">\'/\'</span> &amp;&amp; next == <span class="s">\'/\'</span>)', '  <span class="k">while</span> (src[i] != <span class="s">\'\\n\'</span>) i++;'], hl: st.gone ? [1, 2] : [3] }; },
        panel: st => { const all = M.lex(st.prog, { keep: true }).tokens; const kept = all.filter(t => !['ws', 'comment', 'eof'].includes(t.k)); return { title: st.gone ? 'After lexing' : 'Before lexing', rows: [{ k: 'Pieces on screen', v: st.gone ? kept.length : all.length - 1, hl: true }, { k: 'Kept tokens', v: kept.length }, { k: 'Thrown away', v: all.length - 1 - kept.length }], foot: 'Positions survive, though: each kept token remembers its <b>line and column</b> for error messages.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Lexical errors', tag: 'Play',
        body: `<p>Some characters belong to no token at all: <code>@</code>, <code>#</code> or <code>$</code> mean nothing in Mini. The lexer reports a <b>lexical error</b> with the exact <b>line:column</b>.</p>
               <p>Good lexers then skip the bad character and carry on, so you see <b>every</b> error in one go. Try the presets or type your own.</p>`,
        note: ['Tabs vs columns', 'Real compilers argue about how to count a tab when reporting columns. Clang counts a tab as one column; GCC (11 and later) expands tabs to 8-column stops by default.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const { tokens, errors } = M.lex(st.err), lines = st.err.split('\n');
            const bad = new Set(tokens.filter(t => t.k === 'err').map(t => t.line + ':' + t.col));
            let h = '<span class="d">$ minic f.mini</span>\n';
            errors.forEach(e => { const L = lines[e.line - 1] || '', t = tokens.find(x => x.k === 'err' && x.line === e.line && x.col === e.col);
              h += `<span class="w">f.mini:${e.line}:${e.col}:</span> <span class="e">error:</span> <span class="w">${esc(e.msg)}</span>\n`;
              h += `  ${String(e.line).padStart(2, ' ')} | ${esc(L.slice(0, e.col - 1))}<span class="bad">${esc(L.slice(e.col - 1, e.col - 1 + t.v.length))}</span>${esc(L.slice(e.col - 1 + t.v.length))}\n`;
              h += `     | ${' '.repeat(e.col - 1)}<span class="g">^${'~'.repeat(Math.max(0, t.v.length - 1))}</span>\n`; });
            h += errors.length ? `<span class="e">${errors.length} error${errors.length > 1 ? 's' : ''}</span> generated.` : '<span class="g">✔ no lexical errors</span>';
            api.stage.innerHTML = `<div class="lx-term">${h}</div>`;
          };
          const o = api.overlay(`<textarea class="mcc-ta lx-ta" id="lx-e" spellcheck="false">${esc(st.err)}</textarea>`);
          o.querySelector('#lx-e').oninput = e => { st.err = e.target.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom';
          b.innerHTML = ERRS.map((p, i) => `<button class="sbtn" data-p="${i}">${esc(p[0])}</button>`).join('');
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; st.err = ERRS[+x.dataset.p][1]; o.querySelector('#lx-e').value = st.err; draw(); api.refresh(); });
          draw();
        },
        code: st => { const { tokens } = M.lex(st.err); const t = tokens.filter(t => t.k !== 'eof'); return { title: 'Tokens, errors included', lines: t.slice(0, 14).map(tokLine).concat(t.length > 14 ? ['<span class="c">…</span>'] : []), hl: t.slice(0, 14).map((x, i) => x.k === 'err' ? i : -1).filter(i => i >= 0) }; },
        panel: st => { const { errors } = M.lex(st.err); return { title: errors.length ? errors.length + ' lexical error' + (errors.length > 1 ? 's' : '') : 'Clean', rows: errors.slice(0, 4).map(e => ({ k: e.line + ':' + e.col, v: esc(e.msg), hl: true })), foot: 'Recovery trick: emit an <code>ERROR</code> token, skip one character, keep going. The parser later ignores the bad token.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Why a separate lexer?', tag: 'Deep dive',
        body: `<p>A parser could read characters directly, so why split the job? Because the parser then works on <b>far fewer, cleaner</b> pieces: no spaces, no comments, no digit-by-digit numbers.</p>
               <p>Grow the comments with the slider. The character count balloons, the token count doesn’t move.</p>`,
        note: ['Design wisdom', 'Splitting also lets each part use the right tool: <b>regular expressions</b> for tokens (next lesson) and <b>grammars</b> for structure (the one after).'],
        scene(api) {
          const st = api.st; st.pad = st.pad == null ? 1 : st.pad;
          const src = () => { const c = ['', '// add up 1..n', '// add up the numbers from 1 to n, counting down', '// add up the numbers from 1 to n, counting down; this is a deliberately long comment'][st.pad]; return PROG.replace('// add up 1..n', c).replace('// count down', st.pad ? '// count down'.padEnd(13 + st.pad * 14, '.') : '').replace(/ +/g, m => st.pad > 1 ? m + '    '.repeat(st.pad - 1) : m); };
          const draw = () => {
            const s0 = src(), all = M.lex(s0).tokens.length - 1, ch = s0.length; Iso.reset(30);
            const H = v => Math.max(0.3, v / 40);
            let s = Iso.box(-0.6, -0.6, -0.35, 7.2, 2.6, 0.35, { cls: 'board' });
            s += Iso.box(0, 0, 0, 1.6, 1.4, H(ch), { cls: 'plain lx-op pop', extra: Iso.textL(0.8, 1.4, 0.5, 'chars', '', 12) });
            s += Iso.box(4, 0, 0, 1.6, 1.4, H(all), { cls: 'plain lx-id', extra: Iso.textL(4.8, 1.4, 0.5, 'tokens', '', 12) });
            s += Iso.pill(0.8, 0.7, H(ch), ch + ' characters', 'on', 26) + Iso.pill(4.8, 0.7, H(all), all + ' tokens', 'acc', 26);
            api.svg(Iso.svg(s, 40, 600, 380));
          };
          const o = api.overlay(`<span class="slider">comments &amp; spacing <input type="range" min="0" max="3" value="${st.pad}" id="lx-p"><b>${['none', 'some', 'lots', 'silly'][st.pad]}</b></span>`, 'bottom');
          o.querySelector('#lx-p').oninput = e => { st.pad = +e.target.value; e.target.nextElementSibling.textContent = ['none', 'some', 'lots', 'silly'][st.pad]; st.big = src(); draw(); api.refresh(); };
          st.big = src(); draw();
        },
        code: st => ({ title: 'The program being measured', lines: (st.big || PROG).split('\n').map(l => M.colour(l.length > 46 ? l.slice(0, 45) + '…' : l)) }),
        panel: st => { const s0 = st.big || PROG, t = M.lex(s0).tokens.length - 1; return { title: 'Why split the work', rows: [{ k: 'Parser input', sub: 'without a lexer', v: s0.length + ' chars' }, { k: 'Parser input', sub: 'with a lexer', v: t + ' tokens', hl: true }, { k: 'Simpler grammar', v: 'no spaces in rules' }, { k: 'Speed', v: 'tight char loop' }], foot: 'Clang, GCC and Go all use hand-written lexers, because the character loop is among the hottest code in a compiler.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The lexer turns characters into tokens: kind, text, position. It uses maximal munch, keyword lookup, and throws away spaces and comments. Next: the theory that makes lexers easy, <b>regular expressions and automata</b>.</p>`,
        quiz: [
          { q: 'How does maximal munch lex <code>a&lt;=b</code>?', o: ['a  &lt;  =  b', 'a  &lt;=  b', 'a&lt;=b as one token', 'error'], a: 1, why: 'At the &lt; it takes the longest operator that fits: &lt;=.' },
          { q: 'How does the lexer tell <code>while</code> from <code>whale</code>?', o: ['Different first letters', 'It reads the whole word, then looks it up in a keyword table', 'The parser decides', 'By their length'], a: 1, why: 'Both are read as a name, then checked against the keyword set.' },
          { q: 'What happens to <code>// comments</code>?', o: ['They become COMMENT tokens for the parser', 'They are read and thrown away', 'They cause an error', 'They are kept in the machine code'], a: 1, why: 'The lexer skips them like whitespace.' },
        ],
        scene(api) { drawToks(api, M.lex('if (x <= 42) print(x);').tokens.filter(t => t.k !== 'eof'), {}); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Tokens', sub: 'kind + text + position', v: 'KW 1:1' }, { k: 'Maximal munch', sub: 'longest match wins', v: '&lt;=' }, { k: 'Keyword table', sub: 'lookup after reading a word', v: 'while' }, { k: 'Discarded', sub: 'spaces, comments', v: '🧹' }], foot: 'Next: <b>Regular Expressions & Automata</b>.' }),
      },
    ],
  });
})();
