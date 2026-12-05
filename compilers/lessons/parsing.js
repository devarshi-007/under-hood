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

// Lesson · Recursive-Descent Parsing
(() => {
  const M = window.MiniCC, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .pa-fr rect{fill:var(--panel);stroke:var(--ink);stroke-width:1.6} svg .pa-fr text{fill:var(--ink);font:700 13px var(--mono)}
    svg .pa-fr.top rect{fill:var(--on)} svg .pa-fr.top text{fill:#2a1d00} svg .pa-fr .sd{fill:var(--face-l);stroke:var(--ink);stroke-width:1.6}
    svg .pa-fr.parseExpr rect.f{fill:#ece4ff} svg .pa-fr.parseTerm rect.f{fill:var(--accent-soft)} svg .pa-fr.parseFactor rect.f{fill:#ffe3e1}
    svg .pa-fr.top rect.f{fill:var(--on)} :root[data-theme=dark] svg .pa-fr.parseExpr rect.f{fill:#2c2346} :root[data-theme=dark] svg .pa-fr.parseFactor rect.f{fill:#3c2020}
    svg .pa-fr.new{animation:mccpop .3s}
    svg .pa-tk rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .pa-tk text{fill:var(--ink);font:700 14px var(--mono)} svg .pa-tk.used rect{fill:var(--panel2)} svg .pa-tk.used text{fill:var(--ink3)}
    svg .pa-tk.cur rect{fill:var(--on);stroke:var(--ink)} svg .pa-tk.err rect{fill:var(--bad);stroke:var(--bad)} svg .pa-tk.err text{fill:#fff} svg .pa-tk.skip text{text-decoration:line-through;fill:var(--ink3)} svg .pa-tk.skip rect{stroke-dasharray:4 3}
    svg .box.pa-e .ft{fill:#b9a2ff} svg .box.pa-t .ft{fill:#7fd6c8} svg .box.pa-f .ft{fill:#ff8a84}
    .pa-term{position:absolute;inset:76px 24px 76px;overflow:auto;background:#1b1c21;color:#e6e3da;border-radius:12px;padding:14px 18px;font:600 13.5px/1.6 var(--mono);white-space:pre}
    .pa-term .e{color:#ff8a84;font-weight:800} .pa-term .g{color:#7fd6c8} .pa-term .d{color:#7d8290} .pa-term .w{color:#fff} .pa-term .bad{background:#ff5a5a;color:#fff;border-radius:3px} .pa-term .sk{color:#7d8290;text-decoration:line-through}
    .pa-ta{width:540px;height:66px}
    .pa-bp{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}`;
  document.head.appendChild(css);

  // ───────── an instrumented E/T/F parser (frames for every move) ─────────
  const CODE = [
    '<span class="k">function</span> parseExpr() {', '  <span class="k">let</span> left = parseTerm();', '  <span class="k">while</span> (peek() <span class="k">is</span> <span class="s">\'+\'</span> <span class="k">or</span> <span class="s">\'-\'</span>) {', '    <span class="k">const</span> op = next();', '    <span class="k">const</span> right = parseTerm();', '    left = Bin(op, left, right);', '  }', '  <span class="k">return</span> left;', '}',
    '<span class="k">function</span> parseTerm() {', '  <span class="k">let</span> left = parseFactor();', '  <span class="k">while</span> (peek() <span class="k">is</span> <span class="s">\'*\'</span> <span class="k">or</span> <span class="s">\'/\'</span>) {', '    <span class="k">const</span> op = next();', '    <span class="k">const</span> right = parseFactor();', '    left = Bin(op, left, right);', '  }', '  <span class="k">return</span> left;', '}',
    '<span class="k">function</span> parseFactor() {', '  <span class="k">if</span> (peek() <span class="k">is</span> INT)   <span class="k">return</span> Num(next());', '  <span class="k">if</span> (peek() <span class="k">is</span> IDENT) <span class="k">return</span> Var(next());', '  <span class="k">if</span> (peek() <span class="k">is</span> <span class="s">\'(\'</span>) {', '    next(); <span class="k">const</span> e = parseExpr();', '    expect(<span class="s">\')\'</span>); <span class="k">return</span> e;', '  }', '  error(<span class="s">"expected a number, name or \'(\'"</span>);', '}',
  ];
  const BASE = { parseExpr: 0, parseTerm: 9 };
  function frames(src) {
    const toks = M.lex(src).tokens.filter(t => t.k !== 'err'); let p = 0; const F = [], stack = [], forest = [];
    const snap = (line, msg, ex = {}) => F.push(Object.assign({ stack: stack.slice(), line, msg, pos: p, forest: forest.map(t => t) }, ex));
    const peek = () => toks[p];
    const fail = msg => { snap(25, msg, { err: 1 }); throw { mcc: 1, msg }; };
    function level(fn, ops, sub, subName) {
      const b = BASE[fn]; stack.push(fn); snap(b, `Enter <b>${fn}</b>.`, { push: 1 });
      snap(b + 1, `${fn} first calls <b>${subName}</b>.`); let left = sub();
      while (peek().k === 'op' && ops.includes(peek().v)) {
        snap(b + 2, `The next token is <b>${esc(peek().v)}</b>: loop again.`); const op = peek().v; p++;
        snap(b + 3, `Consume <b>${esc(op)}</b>.`); snap(b + 4, `Parse the right-hand side with <b>${subName}</b>.`); const right = sub();
        const r = forest.pop(), l = forest.pop(); forest.push({ t: 'bin', op, l, r }); left = { t: 'bin', op, l: left, r: right };
        snap(b + 5, `Build a <b>${esc(op)}</b> node from the two sides.`, { build: 1 });
      }
      snap(b + 2, `Next token is <b>${peek().k === 'eof' ? 'end' : esc(peek().v)}</b>, not ${ops.map(esc).join(' or ')}: stop looping.`);
      snap(b + 7, `<b>${fn}</b> returns its tree.`); stack.pop(); return left;
    }
    const parseExpr = () => level('parseExpr', ['+', '-'], parseTerm, 'parseTerm');
    const parseTerm = () => level('parseTerm', ['*', '/'], parseFactor, 'parseFactor');
    function parseFactor() {
      stack.push('parseFactor'); snap(18, 'Enter <b>parseFactor</b>.', { push: 1 }); const t = peek();
      if (t.k === 'int') { p++; forest.push({ t: 'num', v: +t.v }); snap(19, `An INT: make a leaf <b>${t.v}</b>.`, { leaf: 1 }); stack.pop(); return { t: 'num', v: +t.v }; }
      if (t.k === 'id') { p++; forest.push({ t: 'var', n: t.v }); snap(20, `An IDENT: make a leaf <b>${esc(t.v)}</b>.`, { leaf: 1 }); stack.pop(); return { t: 'var', n: t.v }; }
      if (t.v === '(') { p++; snap(22, 'A <b>(</b>: recurse into parseExpr for what’s inside.'); const e = parseExpr(); if (peek().v !== ')') fail(`expected ')' but found ${peek().k === 'eof' ? 'end of input' : "'" + esc(peek().v) + "'"}`); p++; snap(23, 'Found the matching <b>)</b>.'); stack.pop(); return e; }
      return fail(`expected a number, name or '(' but found ${t.k === 'eof' ? 'end of input' : "'" + esc(t.v) + "'"}`);
    }
    try { snap(-1, 'Ready: the parser starts by calling <b>parseExpr</b>.'); parseExpr(); if (peek().k !== 'eof') fail(`unexpected '${esc(peek().v)}' after the expression`); snap(-1, '✔ Done: one tree for the whole input.', { done: 1 }); } catch (e) { if (!e.mcc) throw e; }
    return { F, toks };
  }
  const counts = src => { const { F } = frames(src); const c = { parseExpr: 0, parseTerm: 0, parseFactor: 0 }; F.forEach(f => { if (f.push) c[f.stack[f.stack.length - 1]]++; }); return c; };

  // ───────── Pratt / precedence climbing with editable binding powers ─────────
  const OPS = ['<', '+', '-', '*', '/'];
  function pratt(src, bp, right) {
    const toks = M.lex(src).tokens.filter(t => t.k !== 'err'); let p = 0; const log = [];
    const primary = () => { const t = toks[p++]; if (t.k === 'int') return { t: 'num', v: +t.v }; if (t.k === 'id') return { t: 'var', n: t.v }; if (t.v === '(') { const e = expr(0); if (toks[p].v !== ')') throw new Error("missing ')'"); p++; return e; } throw new Error(`unexpected ${t.k === 'eof' ? 'end' : "'" + t.v + "'"}`); };
    function expr(min) {
      let left = primary();
      for (;;) { const t = toks[p]; if (t.k !== 'op' || !(t.v in bp)) break; const l = bp[t.v]; if (l < min) { log.push(`'${t.v}' bp ${l} < ${min}: stop`); break; }
        p++; log.push(`'${t.v}' bp ${l} ≥ ${min}: take it`); const r = expr(right[t.v] ? l : l + 1); left = { t: 'bin', op: t.v, l: left, r }; }
      return left;
    }
    const e = expr(0); if (toks[p].k !== 'eof') throw new Error(`unexpected '${toks[p].v}'`); return { e, log };
  }
  const evalA = (n, env = { x: 5, y: 2, a: 3, b: 4 }) => n.t === 'num' ? n.v : n.t === 'var' ? (env[n.n] ?? 0) : (a => b => n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : n.op === '/' ? Math.trunc(a / b) : n.op === '<' ? +(a < b) : 0)(evalA(n.l, env))(evalA(n.r, env));
  const paren = n => n.t === 'bin' ? `(${paren(n.l)} ${n.op} ${paren(n.r)})` : n.t === 'num' ? n.v : n.n;

  const PROG = 'let x = 2 + 3 * y;\nif (x > 3) { print(x); } else { print(0); }';
  const ERRS = [['missing ;', 'let x = 4\nprint(x);'], ['missing )', 'print((1 + 2);'], ['two ops', 'let y = 3 + * 4;'], ['bad let', 'let = 5;']];
  const MANY = 'let a = 1\nlet b = (2 + ;\nprint(a + b);\nlet = 3;\nwhile (a < 10) { a = a + 1; }';

  // flat token tape
  function tape(toks, x0, y, o = {}) {
    let s = '', x = x0;
    toks.forEach((t, i) => { if (t.k === 'eof') return; const w = Math.max(28, t.v.length * 9 + 14), cls = o.err === i ? 'err' : o.cur === i ? 'cur' : (o.skip && o.skip(i)) ? 'skip' : i < (o.used || 0) ? 'used' : '';
      s += `<g class="pa-tk ${cls}"><rect x="${x}" y="${y}" width="${w}" height="30" rx="6"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle">${esc(t.v)}</text></g>`; x += w + 5; });
    return { s, w: x - x0 };
  }

  Course.register({
    id: 'parsing',
    state: () => ({ csrc: '(1 + 2) * x', psrc: '1 + 2 * 3', pi: 0, prog: PROG, bp: { '<': 1, '+': 2, '-': 2, '*': 3, '/': 3 }, right: {}, bsrc: '1 + 2 * 3 - 4', esrc: ERRS[0][1], rec: true, many: MANY, fn: 'parseExpr' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A function for every rule', tag: 'Concept',
        body: `<p>The simplest real parser is <b>recursive descent</b>: write one function per grammar rule. <code>Expr = Term { (+|-) Term }</code> becomes <code>parseExpr</code>, which calls <code>parseTerm</code> in a <code>while</code> loop.</p>
               <p>Type an expression and watch how often each function runs. Brackets make <code>parseFactor</code> call <code>parseExpr</code> again: <b>recursion</b>.</p>`,
        note: ['Used everywhere', 'GCC, Clang, Go, Rust, Swift and V8 all use hand-written recursive-descent parsers. They’re fast, easy to debug and give the best error messages.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const c = counts(st.csrc); Iso.reset(36); let s = Iso.box(-0.6, -0.6, -0.35, 3 * 2.4 + 0.4, 2.4, 0.35, { cls: 'board' });
            [['parseExpr', 'pa-e'], ['parseTerm', 'pa-t'], ['parseFactor', 'pa-f']].forEach(([fn, cl], i) => { const h = 0.3 + c[fn] * 0.45;
              s += Iso.box(i * 2.4, 0, 0, 1.6, 1.2, h, { cls: 'plain click ' + cl + (st.fn === fn ? ' pop' : ''), id: fn, extra: Iso.textL(i * 2.4 + 0.8, 1.2, 0.3, fn.replace('parse', ''), '', 12) });
              s += Iso.pill(i * 2.4 + 0.8, 0.6, h, `${c[fn]} call${c[fn] === 1 ? '' : 's'}`, st.fn === fn ? 'on' : 'soft', 26); });
            api.svg(Iso.svg(s, 40, 560, 380));
          };
          const o = api.overlay(`<input class="sinput" id="pa-c" value="${esc(st.csrc)}" spellcheck="false" style="width:300px">`);
          o.querySelector('#pa-c').oninput = e => { st.csrc = e.target.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom'; b.innerHTML = ['1', '1 + 2', '1 + 2 * 3', '((((7))))', '(1 + 2) * x'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('');
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; st.csrc = x.dataset.p; o.querySelector('#pa-c').value = st.csrc; draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.fn = g.dataset.id; draw(); api.refresh(); } });
          draw();
        },
        code: st => { const r = { parseExpr: [0, 9], parseTerm: [9, 18], parseFactor: [18, 27] }[st.fn]; return { title: st.fn + '()  · click a tower', lines: CODE.slice(r[0], r[1]), hl: [st.fn === 'parseFactor' ? 3 : 2] }; },
        panel: st => { const c = counts(st.csrc), { F } = frames(st.csrc); return { title: 'Calls for this input', rows: [{ k: 'parseExpr', v: c.parseExpr, hl: st.fn === 'parseExpr' }, { k: 'parseTerm', v: c.parseTerm, hl: st.fn === 'parseTerm' }, { k: 'parseFactor', v: c.parseFactor, hl: st.fn === 'parseFactor' }, { k: 'Result', v: F[F.length - 1].done ? '✔ parsed' : '✖ error' }], foot: 'Every number or name costs one parseFactor call. Each pair of brackets costs one more trip down through all three.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Watch it parse', tag: 'Play',
        body: `<p>Now run it for real. Each call pushes a frame on the <b>call stack</b>; returning pops it. The parser eats tokens left to right and never backs up.</p>
               <p>Step through <code>1 + 2 * 3</code>. Notice <code>parseTerm</code> grabs <code>2 * 3</code> before <code>parseExpr</code> can build the <code>+</code>. That’s precedence, falling out of the call structure.</p>`,
        note: ['Predictive', 'At every choice the parser decides by peeking at <b>one</b> token. Grammars that allow this are called <b>LL(1)</b>: Left-to-right, Leftmost derivation, 1 token of lookahead.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const { F, toks } = frames(st.psrc), f = F[Math.min(st.pi, F.length - 1)];
            const tp = tape(toks, 0, 0, { cur: f.err ? -1 : f.pos, used: f.pos, err: f.err ? f.pos : -1 }); let s = `<g transform="translate(${320 - tp.w / 2},104)">${tp.s}</g>`;
            // call stack, bottom-up
            s += `<text class="mcc-s" x="30" y="170">CALL STACK</text>`;
            f.stack.forEach((fn, i) => { const y = 400 - i * 44, top = i === f.stack.length - 1;
              s += `<g class="pa-fr ${fn} ${top ? 'top' : ''} ${top && f.push ? 'new' : ''}"><polygon class="sd" points="${200},${y} ${212},${y - 8} ${212},${y + 26} ${200},${y + 34}"/><polygon class="sd" points="30,${y} 42,${y - 8} 212,${y - 8} 200,${y}" style="fill:var(--panel2)"/><rect class="f" x="30" y="${y}" width="170" height="34"/><text x="115" y="${y + 22}" text-anchor="middle">${fn}()</text></g>`; });
            if (!f.stack.length) s += `<text class="mcc-t" x="115" y="420" text-anchor="middle" style="fill:var(--ink3)">(empty)</text>`;
            // forest of finished subtrees
            s += `<text class="mcc-s" x="260" y="170">TREES BUILT SO FAR</text>`;
            let x = 270; f.forest.forEach((t, i) => { const T = M.treeSVG(M.astTree(t), { x: 0, y: 0, dx: 50, dy: 56 }); s += `<g transform="translate(${x + 20},210)">${T.s}</g>`; x += T.w + 70; });
            api.svg(M.svgWrap(Math.max(640, x + 20), 500, s)); cap.innerHTML = f.msg;
          };
          const cap = document.createElement('div'); cap.className = 'mcc-cap'; cap.style.top = '66px'; api.stage.parentNode.appendChild(cap); api.onLeave(() => cap.remove());
          const o = api.overlay(`<input class="sinput" id="pa-p" value="${esc(st.psrc)}" spellcheck="false" style="width:260px">`);
          o.querySelector('#pa-p').oninput = e => { st.psrc = e.target.value; st.pi = 0; stop(); draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom'; b.innerHTML = `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="n">Step ▶</button><button class="sbtn" data-a="end">End</button>` + ['1 + 2 * 3', '(1 + 2) * 3', '8 - 4 - 2'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join('');
          api.stage.parentNode.appendChild(b);
          const stop = () => { clearInterval(timer); timer = null; b.querySelector('[data-a=play]').textContent = '▶ Play'; };
          api.onLeave(() => { stop(); b.remove(); });
          const step = d => { const n = frames(st.psrc).F.length; st.pi = Math.max(0, Math.min(n - 1, st.pi + d)); draw(); api.refresh(); if (st.pi >= n - 1) stop(); };
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const a = x.dataset.a;
            if (x.dataset.p) { stop(); st.psrc = x.dataset.p; o.querySelector('#pa-p').value = st.psrc; st.pi = 0; draw(); api.refresh(); }
            else if (a === 'n') { stop(); step(1); } else if (a === 'b') { stop(); step(-1); } else if (a === 'end') { stop(); step(1e4); }
            else { if (timer) return stop(); if (st.pi >= frames(st.psrc).F.length - 1) st.pi = 0; x.textContent = '⏸ Pause'; timer = setInterval(() => step(1), 600); } });
          draw();
        },
        code: st => { const { F } = frames(st.psrc), f = F[Math.min(st.pi, F.length - 1)]; const top = f.stack[f.stack.length - 1] || 'parseExpr', r = { parseExpr: [0, 9], parseTerm: [9, 18], parseFactor: [18, 27] }[top]; return { title: top + '()  (running)', lines: CODE.slice(r[0], r[1]), hl: f.line >= r[0] && f.line < r[1] ? [f.line - r[0]] : [] }; },
        panel: st => { const { F, toks } = frames(st.psrc), f = F[Math.min(st.pi, F.length - 1)]; return { title: `Step ${Math.min(st.pi, F.length - 1) + 1} of ${F.length}`, rows: [{ k: 'Stack depth', v: f.stack.length, hl: true }, { k: 'Next token', v: toks[f.pos] ? (toks[f.pos].k === 'eof' ? 'end' : esc(toks[f.pos].v)) : '–' }, { k: 'Max depth', v: Math.max(...F.map(x => x.stack.length)) }], foot: 'Try <code>8 - 4 - 2</code>: the <code>while</code> loop builds the first <code>-</code> node before the second, so the tree leans left. That’s left-associativity.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Statements too', tag: 'Play',
        body: `<p>Statements get one function each as well: <code>parseLet</code>, <code>parseIf</code>, <code>parseWhile</code>… A <code>parseStmt</code> function peeks at the first token, a keyword, to decide which one to call.</p>
               <p>Edit this Mini program and watch the <b>syntax tree</b> rebuild on every keystroke.</p>`,
        note: ['Dangling else', 'In C, <code>if (a) if (b) x; else y;</code> is ambiguous: which <code>if</code> owns the <code>else</code>? Mini dodges this by requiring <code>{ }</code> around every branch.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const r = M.parse(st.prog, 'prog');
            if (r.err) { api.svg(M.svgWrap(640, 360, `<text class="mcc-b" x="320" y="170" text-anchor="middle" style="fill:var(--bad)">Syntax error at ${r.err.line}:${r.err.col}</text><text class="mcc-t" x="320" y="198" text-anchor="middle">${esc(r.err.msg)}</text>`)); return; }
            api.svg(M.fitTree(M.astTree(r.ast), 640, 460, { dx: 56, dy: 52, padT: 100, padB: 30 })); };
          const o = api.overlay(`<textarea class="mcc-ta pa-ta" id="pa-prog" spellcheck="false">${esc(st.prog)}</textarea>`);
          o.querySelector('#pa-prog').oninput = e => { st.prog = e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: () => ({ title: 'parseStmt: dispatch on the first token', lines: ['<span class="k">function</span> parseStmt() {', '  <span class="k">switch</span> (peek().text) {', '    <span class="k">case</span> <span class="s">"let"</span>:    <span class="k">return</span> parseLet();', '    <span class="k">case</span> <span class="s">"if"</span>:     <span class="k">return</span> parseIf();', '    <span class="k">case</span> <span class="s">"while"</span>:  <span class="k">return</span> parseWhile();', '    <span class="k">case</span> <span class="s">"print"</span>:  <span class="k">return</span> parsePrint();', '    <span class="k">case</span> <span class="s">"return"</span>: <span class="k">return</span> parseReturn();', '    <span class="k">case</span> <span class="s">"{"</span>:      <span class="k">return</span> parseBlock();', '    <span class="k">default</span>: <span class="k">return</span> parseAssignOrExpr();', '  }', '}', '<span class="k">function</span> parseIf() {', '  expect(<span class="s">"if"</span>); expect(<span class="s">"("</span>);', '  <span class="k">const</span> cond = parseExpr(); expect(<span class="s">")"</span>);', '  <span class="k">const</span> then = parseBlock();', '  <span class="k">const</span> els = accept(<span class="s">"else"</span>) ? parseBlock() : <span class="k">null</span>;', '  <span class="k">return</span> If(cond, then, els);', '}'], hl: [3] }),
        panel: st => { const r = M.parse(st.prog, 'prog'); const count = n => !n || typeof n !== 'object' ? 0 : (n.t ? 1 : 0) + Object.values(n).reduce((a, v) => a + (Array.isArray(v) ? v.reduce((b, x) => b + count(x), 0) : typeof v === 'object' ? count(v) : 0), 0); return { title: r.err ? 'Syntax error' : 'Parsed ✔', rows: r.err ? [{ k: r.err.line + ':' + r.err.col, v: esc(r.err.msg), hl: true }] : [{ k: 'Statements', v: r.ast.b.length }, { k: 'Tree nodes', v: count(r.ast) - 1, hl: true }, { k: 'Tokens', v: r.toks.length - 1 }], foot: 'Brackets, semicolons and keywords are gone from the tree. They did their job: guiding the parser.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Pratt parsing', tag: 'Deep dive',
        body: `<p>One function per precedence level gets long when a language has 15 levels. <b>Precedence climbing</b> (or <b>Pratt parsing</b>, 1973) uses one loop and a table of <b>binding powers</b>: higher binds tighter.</p>
               <p>Change the numbers and watch the tree re-shape. Make <code>+</code> beat <code>*</code>, or make <code>-</code> right-associative.</p>`,
        note: ['Who uses it', 'Clang parses C++ binary operators with precedence climbing, and Pratt parsers are common in JavaScript engines and in Rust’s rust-analyzer.'],
        scene(api) {
          const st = api.st;
          const draw = () => { let r; try { r = pratt(st.bsrc, st.bp, st.right); } catch (e) { api.svg(M.svgWrap(640, 300, `<text class="mcc-b" x="320" y="150" text-anchor="middle" style="fill:var(--bad)">${esc(e.message)}</text>`)); return; }
            api.svg(M.fitTree(M.astTree(r.e), 640, 440, { dx: 54, dy: 56, padT: 80, padB: 110, post: (vw, vh, ox, oy) => `<text class="mcc-b" x="${vw / 2}" y="${oy - 30}" text-anchor="middle">${esc(paren(r.e))}</text>` })); };
          const o = api.overlay(`<input class="sinput" id="pa-b" value="${esc(st.bsrc)}" spellcheck="false" style="width:280px">`);
          o.querySelector('#pa-b').oninput = e => { st.bsrc = e.target.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom pa-bp';
          const ctl = () => OPS.map(op => `<span class="slider">${esc(op)} <input type="range" min="1" max="5" value="${st.bp[op]}" data-op="${esc(op)}" style="width:56px"><b>${st.bp[op]}</b><button class="sbtn" style="padding:2px 6px;font-size:11px" data-r="${esc(op)}">${st.right[op] ? 'R' : 'L'}</button></span>`).join('');
          b.innerHTML = ctl(); api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('input', e => { const i = e.target; if (!i.dataset.op) return; st.bp[i.dataset.op] = +i.value; i.nextElementSibling.textContent = i.value; draw(); api.refresh(); });
          b.addEventListener('click', e => { const x = e.target.closest('[data-r]'); if (!x) return; st.right[x.dataset.r] = !st.right[x.dataset.r]; x.textContent = st.right[x.dataset.r] ? 'R' : 'L'; draw(); api.refresh(); });
          draw();
        },
        code: st => { let log = []; try { log = pratt(st.bsrc, st.bp, st.right).log; } catch (e) {} return { title: 'Precedence climbing', lines: ['<span class="k">function</span> parseExpr(minBp) {', '  <span class="k">let</span> left = parsePrimary();', '  <span class="k">while</span> (isBinaryOp(peek())) {', '    <span class="k">const</span> bp = POWER[peek()];', '    <span class="k">if</span> (bp &lt; minBp) <span class="k">break</span>;', '    <span class="k">const</span> op = next();', '    <span class="k">const</span> rhs = parseExpr(rightAssoc(op) ? bp : bp + 1);', '    left = Bin(op, left, rhs);', '  }', '  <span class="k">return</span> left;', '}', ''].concat(log.slice(0, 6).map(l => '<span class="c">// ' + esc(l) + '</span>')), hl: [4, 6] }; },
        panel: st => { let r = null; try { r = pratt(st.bsrc, st.bp, st.right); } catch (e) {} const mini = (() => { try { return pratt(st.bsrc, { '<': 1, '+': 2, '-': 2, '*': 3, '/': 3 }, {}); } catch (e) { return null; } })(); return { title: 'Binding powers', rows: OPS.map(op => ({ k: `<code>${esc(op)}</code>`, sub: st.right[op] ? 'right-assoc' : 'left-assoc', v: st.bp[op] })).concat(r ? [{ k: 'Value', sub: 'x=5 y=2', v: evalA(r.e), hl: true }, { k: 'Mini’s value', v: mini ? evalA(mini.e) : '–' }] : []), foot: 'Right-associative trick: recurse with <code>bp</code> instead of <code>bp + 1</code>, so an equal operator on the right is allowed to bind first.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Syntax errors', tag: 'Play',
        body: `<p>When the next token fits nothing the parser expects, it reports a <b>syntax error</b>. Because it always knows what it was trying to parse, it can say exactly <b>what</b> it expected, and <b>where</b>.</p>
               <p>Try the broken presets, then break the code yourself.</p>`,
        note: ['Off by one line', 'A missing <code>;</code> is often reported on the <b>next</b> line: the parser only notices when it sees the following token. Clang words this as “expected &#39;;&#39; after expression”.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const r = M.parse(st.esrc, 'prog'), lines = st.esrc.split('\n'); let h = '<span class="d">$ minic f.mini</span>\n';
            if (r.err) { const L = lines[r.err.line - 1] || '', len = r.err.tok && r.err.tok.v ? r.err.tok.v.length : 1;
              h += `<span class="w">f.mini:${r.err.line}:${r.err.col}:</span> <span class="e">${r.err.lex ? 'lexical' : 'syntax'} error:</span> <span class="w">${esc(r.err.msg)}</span>\n`;
              h += `  ${String(r.err.line).padStart(2)} | ${esc(L.slice(0, r.err.col - 1))}<span class="bad">${esc(L.slice(r.err.col - 1, r.err.col - 1 + len)) || ' '}</span>${esc(L.slice(r.err.col - 1 + len))}\n     | ${' '.repeat(r.err.col - 1)}<span class="g">^</span>\n`; }
            else h += '<span class="g">✔ parsed without errors</span>\n';
            api.stage.innerHTML = `<div class="pa-term">${h}</div>`; };
          const o = api.overlay(`<textarea class="mcc-ta pa-ta" id="pa-e" spellcheck="false">${esc(st.esrc)}</textarea>`);
          o.querySelector('#pa-e').oninput = e => { st.esrc = e.target.value; draw(); api.refresh(); };
          const b = document.createElement('div'); b.className = 'overlay bottom'; b.innerHTML = ERRS.map((p, i) => `<button class="sbtn" data-p="${i}">${p[0]}</button>`).join('');
          api.stage.parentNode.appendChild(b); api.onLeave(() => b.remove());
          b.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; st.esrc = ERRS[+x.dataset.p][1]; o.querySelector('#pa-e').value = st.esrc; draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'Where messages come from', lines: ['<span class="k">function</span> expect(text, context) {', '  <span class="k">if</span> (peek().text === text) <span class="k">return</span> next();', '  error(<span class="s">`expected \'${text}\' ${context}`</span> +', '        <span class="s">` but found ${describe(peek())}`</span>,', '        peek().line, peek().col);', '}', '', '<span class="c">// e.g. in parseLet:</span>', 'expect(<span class="s">";"</span>, <span class="s">"after let"</span>);'], hl: [2, 3] }),
        panel: st => { const r = M.parse(st.esrc, 'prog'); return { title: r.err ? 'Error found' : 'No errors', rows: r.err ? [{ k: 'Line', v: r.err.line }, { k: 'Column', v: r.err.col }, { k: 'Found', v: r.err.tok ? (r.err.tok.k === 'eof' ? 'end' : esc(r.err.tok.v)) : '–', hl: true }] : [{ k: 'Statements', v: r.ast.b.length }], foot: 'The parser only knows the error token. Guessing the <b>cause</b> (“you forgot a ;”) is extra work good compilers do on purpose.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Recovering from errors', tag: 'Play',
        body: `<p>Stopping at the first error is annoying: fix, recompile, find the next one. <b>Panic-mode recovery</b> skips tokens until a safe <b>synchronising</b> point, such as a <code>;</code>, a <code>}</code> or a statement keyword, then carries on.</p>
               <p>Toggle recovery and see how many errors one compile reports. Struck-out tokens were skipped.</p>`,
        note: ['Cascades', 'Recover badly and one mistake produces ten bogus errors. Compilers often suppress errors that appear right after a recovery for this reason.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = M.parser(st.many, { recover: st.rec }); P.program(); const toks = P.toks, errs = P.errors, lines = st.many.split('\n');
            const skipped = new Set(); errs.forEach(e => { if (e.skip) for (let i = e.skip[0]; i < e.skip[1]; i++) skipped.add(i); });
            let h = `<span class="d">$ minic f.mini   # recovery ${st.rec ? 'ON' : 'OFF'}</span>\n`;
            errs.forEach(e => h += `<span class="w">f.mini:${e.tok.line}:${e.tok.col}:</span> <span class="e">error:</span> <span class="w">${esc(e.msg)}</span>\n`);
            h += errs.length ? `<span class="e">${errs.length} error${errs.length > 1 ? 's' : ''}</span>\n\n` : '<span class="g">✔ no errors</span>\n\n';
            h += '<span class="d">tokens (struck = skipped while recovering):</span>\n';
            lines.forEach((L, li) => { h += `<span class="d">${String(li + 1).padStart(2)} </span>` + toks.filter(t => t.line === li + 1 && t.k !== 'eof').map(t => { const i = toks.indexOf(t), isErr = errs.some(e => e.tok === t); return isErr ? `<span class="bad">${esc(t.v)}</span>` : skipped.has(i) ? `<span class="sk">${esc(t.v)}</span>` : esc(t.v); }).join(' ') + '\n'; });
            api.stage.innerHTML = `<div class="pa-term" style="top:24px">${h}</div>`;
          };
          const o = api.overlay(`<button class="sbtn ${st.rec ? 'pri' : ''}" id="pa-rec">${st.rec ? 'Panic-mode recovery: ON' : 'Panic-mode recovery: OFF'}</button><button class="sbtn" id="pa-ed">✎ Edit program</button>`, 'bottom');
          o.querySelector('#pa-rec').onclick = e => { st.rec = !st.rec; e.target.textContent = st.rec ? 'Panic-mode recovery: ON' : 'Panic-mode recovery: OFF'; e.target.classList.toggle('pri', st.rec); draw(); api.refresh(); };
          o.querySelector('#pa-ed').onclick = () => { const ta = document.createElement('textarea'); ta.className = 'mcc-ta'; ta.style.cssText = 'position:absolute;inset:24px 24px 76px;z-index:3'; ta.value = st.many; api.stage.parentNode.appendChild(ta); ta.focus();
            const done = () => { if (!ta.isConnected) return; st.many = ta.value; ta.onblur = null; ta.remove(); draw(); api.refresh(); }; ta.onblur = done; api.onLeave(() => { ta.onblur = null; if (ta.isConnected) ta.remove(); }); };
          draw();
        },
        code: () => ({ title: 'Panic mode', lines: ['<span class="k">while</span> (!atEnd()) {', '  <span class="k">try</span> {', '    program.push(parseStmt());', '  } <span class="k">catch</span> (err) {', '    report(err);', '    <span class="c">// skip to a safe spot</span>', '    <span class="k">if</span> (!isStmtKeyword(peek())) next();', '    <span class="k">while</span> (!atEnd() &amp;&amp; prev() != <span class="s">";"</span>', '           &amp;&amp; prev() != <span class="s">"}"</span>', '           &amp;&amp; !isStmtKeyword(peek()));', '  }', '}'], hl: [6, 7, 8, 9] }),
        panel: st => { const on = M.parser(st.many, { recover: true }); on.program(); const off = M.parser(st.many, {}); off.program(); return { title: 'Errors per compile', rows: [{ k: 'Recovery off', v: off.errors.length, hl: !st.rec }, { k: 'Recovery on', v: on.errors.length, hl: st.rec }], foot: 'Next lesson flips the whole approach: <b>bottom-up</b> parsing, as used by parser generators like yacc and bison.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Recursive descent: one function per rule, a loop for each <code>{ }</code>, a peek to choose, recursion for nesting. Pratt parsing handles precedence with a table; panic mode keeps going after errors.</p>`,
        quiz: [
          { q: 'In <code>1 + 2 * 3</code>, who builds the <code>*</code> node?', o: ['parseExpr', 'parseTerm', 'parseFactor', 'The lexer'], a: 1, why: 'parseTerm loops over * and /, so it groups 2 * 3 before parseExpr sees the result.' },
          { q: 'What does LL(1) mean?', o: ['One level of recursion', 'Left-to-right, leftmost derivation, 1 token lookahead', 'One line at a time', 'Lexer and parser in 1 pass'], a: 1, why: 'The parser decides at each point by peeking at one token.' },
          { q: 'What does panic-mode recovery do after an error?', o: ['Stops immediately', 'Skips tokens up to a safe point like ; then continues', 'Inserts random tokens', 'Restarts from line 1'], a: 1, why: 'It synchronises on tokens such as ; } or statement keywords.' },
        ],
        scene(api) { api.svg(M.fitTree(M.astTree(M.parse('1 + 2 * 3').ast), 640, 420, { dx: 60, dy: 60 })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Recursive descent', sub: 'function per rule', v: 'parseExpr()' }, { k: 'Call stack', sub: 'mirrors the tree', v: 'push/pop' }, { k: 'Pratt', sub: 'binding powers', v: 'bp table' }, { k: 'Recovery', sub: 'panic mode', v: 'sync on ;' }], foot: 'Next: <b>Bottom-Up (LR) Parsing</b>.' }),
      },
    ],
  });
})();
