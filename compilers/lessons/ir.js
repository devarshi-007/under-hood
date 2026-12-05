// Lesson · ir  (Compiler Craft). The MiniFE block is shared by several lessons; each file carries a guarded copy.
// ── "Mini" front end shared by the Meaning / Middle End lessons ──
// Guarded so every lesson file can carry its own copy whatever the load order.
window.MiniFE = window.MiniFE || (() => {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = new Set(['let', 'fn', 'if', 'else', 'while', 'return', 'print', 'true', 'false']);
  class MiniError extends Error { constructor(msg, at) { super(msg); this.line = at ? at.line : 0; this.col = at ? at.col : 0; this.pos = at ? at.pos : 0; } }

  // ---------- lexer ----------
  function lex(src, keepComments) {
    const toks = []; let i = 0, line = 1, col = 1;
    const adv = n => { for (let k = 0; k < n; k++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { adv(1); continue; }
      const at = { pos: i, line, col }; let m;
      if (src.startsWith('//', i)) { const j = src.indexOf('\n', i), e = j < 0 ? src.length : j; if (keepComments) toks.push({ t: 'comment', v: src.slice(i, e), ...at, end: e }); adv(e - i); continue; }
      if ((m = /^[A-Za-z_]\w*/.exec(src.slice(i, i + 64)))) { const v = m[0]; toks.push({ t: KW.has(v) ? v : 'id', v, ...at, end: i + v.length }); adv(v.length); continue; }
      if ((m = /^\d+/.exec(src.slice(i, i + 32)))) { toks.push({ t: 'num', v: m[0], ...at, end: i + m[0].length }); adv(m[0].length); continue; }
      const two = src.substr(i, 2);
      if (['<=', '>=', '==', '!='].includes(two)) { toks.push({ t: two, v: two, ...at, end: i + 2 }); adv(2); continue; }
      if ('+-*/<>=(){},;:'.includes(c)) { toks.push({ t: c, v: c, ...at, end: i + 1 }); adv(1); continue; }
      throw new MiniError(`unexpected character '${c}'`, at);
    }
    toks.push({ t: 'eof', v: 'end of input', pos: i, line, col, end: i });
    return toks;
  }

  // ---------- parser (recursive descent, builds the AST) ----------
  const PREC = { '<': 1, '>': 1, '<=': 1, '>=': 1, '==': 1, '!=': 1, '+': 2, '-': 2, '*': 3, '/': 3 };
  function parse(src) {
    const T = lex(src); let p = 0, nid = 0;
    const peek = (o = 0) => T[Math.min(p + o, T.length - 1)];
    const node = (k, at, o) => Object.assign({ k, id: nid++, line: at.line, col: at.col, pos: at.pos }, o);
    const want = t => { const x = peek(); if (x.t !== t) throw new MiniError(`expected ${t === 'id' ? 'a name' : "'" + t + "'"} but found '${x.v}'`, x); p++; return x; };
    const type = () => { const x = peek(); if (x.t === 'id' && (x.v === 'int' || x.v === 'bool')) { p++; return x.v; } throw new MiniError(`expected a type (int or bool) but found '${x.v}'`, x); };
    function block() { const at = want('{'), body = []; while (peek().t !== '}') { if (peek().t === 'eof') throw new MiniError(`missing '}'`, peek()); body.push(stmt()); } const cl = want('}'); return node('Block', at, { body, end: cl.pos, eline: cl.line }); }
    function stmt() {
      const x = peek();
      switch (x.t) {
        case 'let': { p++; const nm = want('id'); let ann = null; if (peek().t === ':') { p++; ann = type(); } want('='); const init = expr(); want(';'); return node('Let', x, { name: nm.v, ann, init, nline: nm.line, ncol: nm.col }); }
        case 'fn': {
          p++; const nm = want('id'); want('('); const params = [];
          while (peek().t !== ')') { const pn = want('id'); let ann = null; if (peek().t === ':') { p++; ann = type(); } params.push(node('Param', pn, { name: pn.v, ann })); if (peek().t !== ')') want(','); }
          want(')'); let ret = null; if (peek().t === ':') { p++; ret = type(); }
          return node('Fn', x, { name: nm.v, params, ret, body: block(), nline: nm.line, ncol: nm.col });
        }
        case 'if': { p++; want('('); const cond = expr(); want(')'); const then = block(); let els = null; if (peek().t === 'else') { p++; els = peek().t === 'if' ? stmt() : block(); } return node('If', x, { cond, then, els }); }
        case 'while': { p++; want('('); const cond = expr(); want(')'); return node('While', x, { cond, body: block() }); }
        case 'return': { p++; const arg = peek().t === ';' ? null : expr(); want(';'); return node('Return', x, { arg }); }
        case 'print': { p++; want('('); const arg = expr(); want(')'); want(';'); return node('Print', x, { arg }); }
        case '{': return block();
        case 'id': if (peek(1).t === '=') { p += 2; const value = expr(); want(';'); return node('Assign', x, { name: x.v, value }); }
      }
      if (x.t === 'eof') throw new MiniError('unexpected end of input', x);
      const e = expr(); want(';'); return node('ExprStmt', x, { expr: e });
    }
    function expr(min = 1) {
      let l = primary();
      for (;;) {
        const op = peek(), pr = PREC[op.t];
        if (!pr || pr < min) return l;
        p++; const r = expr(pr + 1); l = node('Bin', op, { op: op.t, l, r });
      }
    }
    function primary() {
      const x = peek(); p++;
      if (x.t === 'num') return node('Num', x, { v: +x.v });
      if (x.t === 'true' || x.t === 'false') return node('Bool', x, { v: x.t === 'true' });
      if (x.t === 'id') {
        if (peek().t === '(') { p++; const args = []; while (peek().t !== ')') { args.push(expr()); if (peek().t !== ')') want(','); } want(')'); return node('Call', x, { name: x.v, args }); }
        return node('Var', x, { name: x.v });
      }
      if (x.t === '(') { const e = expr(); want(')'); return e; }
      p--; throw new MiniError(x.t === 'eof' ? 'expression ended too soon' : `expected a value but found '${x.v}'`, x);
    }
    const body = []; while (peek().t !== 'eof') body.push(stmt());
    return node('Program', { line: 1, col: 1, pos: 0 }, { body });
  }
  const tryParse = src => { try { return { ast: parse(src) }; } catch (e) { if (e instanceof MiniError) return { err: e }; throw e; } };
  // parse a lone expression (wraps it in an ExprStmt)
  const parseExpr = src => { const r = tryParse(src.trim().replace(/;\s*$/, '') + ';'); if (r.err) return r; const s = r.ast.body; if (s.length !== 1 || s[0].k !== 'ExprStmt') return { err: new MiniError('type a single expression', s[0] || { line: 1, col: 1 }) }; return { ast: s[0].expr }; };

  // ---------- AST helpers ----------
  function kids(n) {
    switch (n.k) {
      case 'Program': case 'Block': return n.body.map(s => s.k === 'ExprStmt' ? s.expr : s);
      case 'Let': return [n.init]; case 'Assign': return [n.value];
      case 'If': return [n.cond, n.then].concat(n.els ? [n.els] : []);
      case 'While': return [n.cond, n.body];
      case 'Print': return [n.arg]; case 'Return': return n.arg ? [n.arg] : [];
      case 'Fn': return n.params.concat([n.body]);
      case 'Bin': return [n.l, n.r]; case 'Call': return n.args; case 'ExprStmt': return [n.expr];
      default: return [];
    }
  }
  function label(n) {
    switch (n.k) {
      case 'Program': return 'Program'; case 'Block': return 'Block';
      case 'Let': return 'let ' + n.name + (n.ann ? ': ' + n.ann : ''); case 'Assign': return n.name + ' =';
      case 'If': return 'if'; case 'While': return 'while'; case 'Print': return 'print'; case 'Return': return 'return';
      case 'Fn': return 'fn ' + n.name + (n.ret ? ': ' + n.ret : ''); case 'Param': return n.name + (n.ann ? ': ' + n.ann : '');
      case 'Bin': return n.op; case 'Num': return String(n.v); case 'Bool': return String(n.v); case 'Var': return n.name; case 'Call': return n.name + '()';
      default: return n.k;
    }
  }
  const kind = n => ({ Bin: 'op', Call: 'op', Num: 'leaf', Bool: 'leaf', Var: 'leaf', Param: 'leaf' })[n.k] || 'stmt';
  const walk = (n, f, K = kids) => { f(n); K(n).forEach(c => walk(c, f, K)); };
  const post = (n, K = kids) => { const out = []; (function r(x) { K(x).forEach(r); out.push(x); })(n); return out; };

  // ---------- pretty printer ----------
  function pexpr(n, full) {
    if (n.k === 'Num' || n.k === 'Bool') return String(n.v);
    if (n.k === 'Var') return n.name;
    if (n.k === 'Call') return n.name + '(' + n.args.map(a => pexpr(a, full)).join(', ') + ')';
    const pr = PREC[n.op];
    const side = (c, right) => { const s = pexpr(c, full); if (c.k !== 'Bin') return s; const cp = PREC[c.op]; return full || cp < pr || (right && cp === pr) ? '(' + s + ')' : s; };
    return side(n.l, false) + ' ' + n.op + ' ' + side(n.r, true);
  }
  function pretty(n, full, ind = '') {
    const blk = (b, i) => '{\n' + b.body.map(s => pretty(s, full, i + '  ')).join('\n') + (b.body.length ? '\n' : '') + i + '}';
    switch (n.k) {
      case 'Program': return n.body.map(s => pretty(s, full, ind)).join('\n');
      case 'Block': return ind + blk(n, ind);
      case 'Let': return ind + 'let ' + n.name + (n.ann ? ': ' + n.ann : '') + ' = ' + pexpr(n.init, full) + ';';
      case 'Assign': return ind + n.name + ' = ' + pexpr(n.value, full) + ';';
      case 'If': return ind + 'if (' + pexpr(n.cond, full) + ') ' + blk(n.then, ind) + (n.els ? ' else ' + (n.els.k === 'If' ? pretty(n.els, full, ind).trimStart() : blk(n.els, ind)) : '');
      case 'While': return ind + 'while (' + pexpr(n.cond, full) + ') ' + blk(n.body, ind);
      case 'Print': return ind + 'print(' + pexpr(n.arg, full) + ');';
      case 'Return': return ind + 'return' + (n.arg ? ' ' + pexpr(n.arg, full) : '') + ';';
      case 'Fn': return ind + 'fn ' + n.name + '(' + n.params.map(q => q.name + (q.ann ? ': ' + q.ann : '')).join(', ') + ')' + (n.ret ? ': ' + n.ret : '') + ' ' + blk(n.body, ind);
      case 'ExprStmt': return ind + pexpr(n.expr, full) + ';';
      default: return ind + pexpr(n, full);
    }
  }

  // ---------- syntax-coloured code lines (for the code panel) ----------
  function hlLine(s) {
    return esc(s).replace(/(\/\/.*$)|\b(let|fn|if|else|while|return|print|true|false|int|bool)\b|\b(\d+)\b/g,
      (m, c, k, n) => c ? `<span class="c">${c}</span>` : k ? `<span class="k">${k}</span>` : `<span class="n">${n}</span>`);
  }

  // ---------- tree drawing (flat SVG, chunky "block" nodes) ----------
  const CW = 8.4;
  function treeSVG(root, o = {}) {
    const K = o.kids || kids, Lb = o.label || label, gap = o.gap || 14, rowH = o.rowH || 62, nh = 30;
    const W = new Map(), X = new Map(), D = new Map();
    const wOf = n => Math.max(34, Lb(n).length * CW + 20);
    const measure = n => { const ks = K(n); const cw = ks.reduce((a, c) => a + measure(c), 0) + gap * Math.max(0, ks.length - 1); const w = Math.max(wOf(n), cw); W.set(n, w); return w; };
    let maxD = 0;
    const place = (n, x0, d) => {
      D.set(n, d); maxD = Math.max(maxD, d); const ks = K(n);
      if (!ks.length) { X.set(n, x0 + W.get(n) / 2); return; }
      const cw = ks.reduce((a, c) => a + W.get(c), 0) + gap * (ks.length - 1); let x = x0 + (W.get(n) - cw) / 2;
      ks.forEach(c => { place(c, x, d + 1); x += W.get(c) + gap; });
      X.set(n, (X.get(ks[0]) + X.get(ks[ks.length - 1])) / 2);
    };
    const total = measure(root); place(root, 0, 0);
    let edges = '', nodes = '';
    const Y = n => 26 + D.get(n) * rowH;
    walk(root, n => {
      const x = X.get(n), y = Y(n), w = wOf(n), c = o.cls ? o.cls(n) || '' : '';
      K(n).forEach(ch => {
        const cx = X.get(ch), cy = Y(ch), ec = o.ecls ? o.ecls(n, ch) || '' : '';
        edges += `<path class="fe-edge ${ec}" d="M${x.toFixed(1)},${y + nh / 2} C${x.toFixed(1)},${(y + cy) / 2 + 6} ${cx.toFixed(1)},${(y + cy) / 2 - 6} ${cx.toFixed(1)},${cy - nh / 2}"/>`;
      });
      const b = o.badge ? o.badge(n) : null;
      nodes += `<g class="fe-node fk-${kind(n)} ${c}" data-id="${n.id}"><rect class="sd" x="${(x - w / 2).toFixed(1)}" y="${y - nh / 2 + 4}" width="${w.toFixed(1)}" height="${nh}" rx="8"/><rect class="bg" x="${(x - w / 2).toFixed(1)}" y="${y - nh / 2}" width="${w.toFixed(1)}" height="${nh}" rx="8"/><text x="${x.toFixed(1)}" y="${y + 1}">${esc(Lb(n))}</text>`;
      if (b) { const bw = String(b.t).length * 7.4 + 12; nodes += `<g class="fe-badge ${b.c || ''}"><rect x="${(x + w / 2 - bw + 8).toFixed(1)}" y="${y + nh / 2 - 6}" width="${bw.toFixed(1)}" height="19" rx="9"/><text x="${(x + w / 2 - bw / 2 + 8).toFixed(1)}" y="${y + nh / 2 + 4}">${esc(b.t)}</text></g>`; }
      nodes += `</g>`;
    }, K);
    const w = Math.max(total + 40, o.minW || 0), h = Math.max(26 + maxD * rowH + nh / 2 + 22, o.minH || 0);
    const x0 = (total - w) / 2;
    return { svg: `<svg class="${o.scene === false ? 'fe-svg' : 'scene'}" viewBox="${x0.toFixed(1)} 0 ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet">${o.pre || ''}${edges}${nodes}${o.post || ''}</svg>`, X, Y, W: w, H: h, x0 };
  }

  // ---------- code drawn as SVG text with token positions ----------
  // returns { svg, toks } where each token has x, y (baseline), w
  function codeSVG(src, o = {}) {
    const cw = o.cw || 9.6, lh = o.lh || 26, x0 = o.x0 || 40, y0 = o.y0 || 30;
    let toks; try { toks = lex(src, true); } catch (e) { toks = []; }
    toks = toks.filter(t => t.t !== 'eof');
    let s = '';
    const lines = src.split('\n');
    if (o.gutter !== false) lines.forEach((_, i) => s += `<text class="fe-ln" x="${x0 - 12}" y="${y0 + i * lh}" text-anchor="end">${i + 1}</text>`);
    toks.forEach((t, i) => {
      t.x = x0 + (t.col - 1) * cw; t.y = y0 + (t.line - 1) * lh; t.w = t.v.length * cw; t.i = i;
      const c = t.t === 'comment' ? 'fetk-c' : KW.has(t.t) ? 'fetk-kw' : t.t === 'num' ? 'fetk-num' : t.t === 'id' ? ((t.v === 'int' || t.v === 'bool') ? 'fetk-ty' : 'fetk-id') : 'fetk-op';
      const extra = o.tokCls ? o.tokCls(t) || '' : '';
      s += `<text class="fe-code ${c} ${extra}" x="${t.x.toFixed(1)}" y="${t.y}" ${o.tokAttr ? o.tokAttr(t) || '' : ''}>${esc(t.v)}</text>`;
    });
    const width = x0 + Math.max(...lines.map(l => l.length), 10) * cw, height = y0 + lines.length * lh;
    return { svg: s, toks, width, height, cw, lh, x0, y0 };
  }

  // ---------- lowering to three-address code ----------
  // instr: {op:'bin',d,a,o,b} {op:'copy',d,a} {op:'if',a,L} {op:'goto',L} {op:'label',L} {op:'print',a} {op:'ret',a} {op:'call',d,f,args} {op:'fn',f,params}
  function lower(prog, o = {}) {
    const out = []; let t = 0, l = 0;
    const T = () => 't' + (++t), Lb = () => 'L' + (++l);
    const emit = (ins, src) => { ins.src = src ? src.id : -1; out.push(ins); return ins; };
    function ex(n, dst) {
      if (n.k === 'Num' || n.k === 'Bool') { if (dst) { emit({ op: 'copy', d: dst, a: String(n.v) }, n); return dst; } return String(n.v); }
      if (n.k === 'Var') { if (dst) { emit({ op: 'copy', d: dst, a: n.name }, n); return dst; } return n.name; }
      if (n.k === 'Call') { const as = n.args.map(a => ex(a)); const d = dst || T(); emit({ op: 'call', d, f: n.name, args: as }, n); return d; }
      const a = ex(n.l), b = ex(n.r), d = dst || T(); emit({ op: 'bin', d, a, o: n.op, b }, n); return d;
    }
    function st(n) {
      switch (n.k) {
        case 'Program': case 'Block': n.body.forEach(st); break;
        case 'Let': ex(n.init, n.name); out[out.length - 1].decl = n.id; break;
        case 'Assign': ex(n.value, n.name); break;
        case 'ExprStmt': ex(n.expr); break;
        case 'Print': emit({ op: 'print', a: ex(n.arg) }, n); break;
        case 'Return': emit({ op: 'ret', a: n.arg ? ex(n.arg) : '' }, n); break;
        case 'If': {
          const c = ex(n.cond), Lt = Lb(), Le = Lb(), Lx = n.els ? Lb() : Le;
          emit({ op: 'if', a: c, L: Lt }, n); emit({ op: 'goto', L: Le }, n);
          emit({ op: 'label', L: Lt }, n.then); st(n.then);
          if (n.els) { emit({ op: 'goto', L: Lx }, n); emit({ op: 'label', L: Le }, n.els); st(n.els); }
          emit({ op: 'label', L: Lx }, n); break;
        }
        case 'While': {
          const Lh = Lb(), Lbd = Lb(), Lx = Lb();
          emit({ op: 'label', L: Lh }, n); const c = ex(n.cond);
          emit({ op: 'if', a: c, L: Lbd }, n); emit({ op: 'goto', L: Lx }, n);
          emit({ op: 'label', L: Lbd }, n.body); st(n.body); emit({ op: 'goto', L: Lh }, n);
          emit({ op: 'label', L: Lx }, n); break;
        }
        case 'Fn': emit({ op: 'fn', f: n.name, params: n.params.map(q => q.name) }, n); st(n.body); break;
      }
    }
    st(prog);
    return out;
  }
  function insText(i) {
    switch (i.op) {
      case 'bin': return `${i.d} = ${i.a} ${i.o} ${i.b}`;
      case 'copy': return `${i.d} = ${i.a}`;
      case 'if': return `if ${i.a} goto ${i.L}`;
      case 'goto': return `goto ${i.L}`;
      case 'label': return `${i.L}:`;
      case 'print': return `print ${i.a}`;
      case 'ret': return `return ${i.a}`;
      case 'call': return `${i.d} = call ${i.f}(${i.args.join(', ')})`;
      case 'fn': return `fn ${i.f}(${i.params.join(', ')}):`;
      case 'phi': return `${i.d} = φ(${i.args.join(', ')})`;
    }
    return '?';
  }
  // split IR into basic blocks; returns [{i, start, end, name, succ:[block idx]}]
  function blocks(ins) {
    const lead = new Set([0]);
    ins.forEach((x, i) => { if (x.op === 'label' || x.op === 'fn') lead.add(i); if ((x.op === 'if' || x.op === 'goto' || x.op === 'ret') && i + 1 < ins.length) lead.add(i + 1); });
    const L = [...lead].filter(i => i < ins.length).sort((a, b) => a - b);
    const B = L.map((st, k) => ({ i: k, start: st, end: (L[k + 1] ?? ins.length) - 1, succ: [], pred: [] }));
    const of = lab => B.findIndex(b => ins[b.start].op === 'label' && ins[b.start].L === lab);
    B.forEach((b, k) => {
      const last = ins[b.end];
      b.name = ins[b.start].op === 'label' ? ins[b.start].L : k === 0 ? 'entry' : 'B' + k;
      if (last.op === 'goto') b.succ = [of(last.L)];
      else if (last.op === 'if') b.succ = [of(last.L), k + 1 < B.length ? k + 1 : -1].filter(x => x >= 0);
      else if (last.op === 'ret') b.succ = [];
      else if (k + 1 < B.length) b.succ = [k + 1];
    });
    B.forEach(b => b.succ.forEach(s => B[s].pred.push(b.i)));
    return B;
  }
  const BINOP = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => b === 0 ? NaN : Math.trunc(a / b), '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b };

  // ---------- shared CSS ----------
  if (!document.getElementById("fe-css")) {
    const css = document.createElement('style'); css.id = "fe-css";
    css.textContent = `
      svg .fe-edge{fill:none;stroke:var(--ink3);stroke-width:2} svg .fe-edge.lit{stroke:var(--on);stroke-width:3} svg .fe-edge.dim{opacity:.25}
      svg .fe-node .sd{fill:var(--face-l)} svg .fe-node .bg{fill:var(--panel);stroke:var(--stroke);stroke-width:1.6}
      svg .fe-node text{fill:var(--ink);font:700 13px var(--mono);text-anchor:middle;dominant-baseline:central;pointer-events:none}
      svg .fe-node.fk-stmt .bg{fill:var(--accent-soft);stroke:var(--accent)} svg .fe-node.fk-leaf .bg{fill:var(--panel2)}
      svg .fe-node.lit .bg{fill:var(--on);stroke:var(--stroke)} svg .fe-node.lit text{fill:#2a1d00}
      svg .fe-node.done .bg{fill:var(--accent);stroke:var(--stroke)} svg .fe-node.done text{fill:#fff}
      svg .fe-node.err .bg{fill:var(--bad);stroke:var(--stroke)} svg .fe-node.err text{fill:#fff}
      svg .fe-node.dim{opacity:.3} svg .fe-node.sel .bg{stroke:var(--on);stroke-width:3.5}
      svg .fe-node.pop{animation:mcpop .4s cubic-bezier(.2,1.6,.4,1)} @keyframes mcpop{from{transform:translateY(8px);opacity:.3}}
      svg .fe-node.click{cursor:pointer} svg .fe-node.click:hover .bg{stroke:var(--on);stroke-width:3}
      svg .fe-badge rect{fill:var(--ink)} svg .fe-badge text{fill:var(--panel);font:700 11px var(--mono);text-anchor:middle}
      svg .fe-badge.int rect{fill:#2f7fd6} svg .fe-badge.bool rect{fill:#9a5cd6} svg .fe-badge.var rect{fill:var(--ink2)} svg .fe-badge.bad rect{fill:var(--bad)} svg .fe-badge.int text,svg .fe-badge.bool text,svg .fe-badge.bad text{fill:#fff}
      svg .fe-badge.val rect{fill:var(--on)} svg .fe-badge.val text{fill:#2a1d00}
      svg .fe-code{font:600 15px var(--mono);fill:var(--ink);white-space:pre} svg .fe-ln{font:500 12px var(--mono);fill:var(--ink3)}
      svg .fetk-kw{fill:#c2410c} svg .fetk-num{fill:#0f7a70} svg .fetk-ty{fill:#7c3aed} svg .fetk-op{fill:var(--ink2)} svg .fetk-c{fill:var(--ink3);font-style:italic}
      :root[data-theme=dark] svg .fetk-kw{fill:#f0a868} :root[data-theme=dark] svg .fetk-num{fill:#7fd6c8} :root[data-theme=dark] svg .fetk-ty{fill:#c4a3ff}
      svg .fe-t{fill:var(--ink);font:600 13px var(--sans)} svg .fe-s{fill:var(--ink2);font:600 11px var(--mono);letter-spacing:.06em} svg .fe-m{fill:var(--ink);font:700 13px var(--mono)}
      .fe-wrap{position:absolute;inset:0;display:flex;flex-direction:column;padding:12px 14px 12px;gap:10px}
      .fe-wrap svg.fe-svg{width:100%;height:100%;min-width:0;display:block} .fe-wrap .fe-view{flex:1;min-height:0;display:flex;align-items:center;justify-content:center} .fe-wrap .fe-view>svg{width:100%;height:100%}
      .fe-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center}
      .fe-in{font:700 16px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:7px 12px;outline:none;min-width:300px;flex:1;max-width:520px}
      .fe-in:focus,.fe-ta:focus{border-color:var(--accent)} .fe-in.bad{border-color:var(--bad)}
      .fe-ta{font:600 13.5px/1.5 var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;outline:none;resize:none;tab-size:2}
      .fe-err{font:600 12.5px var(--mono);color:var(--bad);min-height:18px;text-align:center} .fe-ok{font:600 12.5px var(--mono);color:var(--accent);min-height:18px;text-align:center}
      .fe-chip{border:1px solid var(--line);background:var(--panel2);border-radius:8px;padding:4px 10px;font:700 12.5px var(--mono);cursor:pointer;color:var(--ink)} .fe-chip:hover{border-color:var(--accent)} .fe-chip.on{background:var(--accent);color:#fff;border-color:var(--accent)}
      .sbtn:disabled{opacity:.45;cursor:default}`;
    document.head.appendChild(css);
  }

  // stage helper: a column layout inside the stage with optional controls row + svg view
  function frame(api, top, bottom) {
    api.stage.innerHTML = `<div class="fe-wrap">${top ? `<div class="fe-top">${top}</div>` : ''}<div class="fe-view"></div>${bottom ? `<div class="fe-bot">${bottom}</div>` : ''}</div>`;
    const view = api.stage.querySelector('.fe-view');
    return { root: api.stage.querySelector('.fe-wrap'), view, draw: html => { view.innerHTML = html.replace('class="scene"', 'class="fe-svg"'); }, q: s => api.stage.querySelector(s) };
  }
  const SVG = (w, h, s, x = 0, y = 0) => `<svg class="fe-svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const onId = (el, fn) => el.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });

  return { esc, KW, MiniError, lex, parse, tryParse, parseExpr, kids, label, kind, walk, post, pexpr, pretty, hlLine, treeSVG, codeSVG, lower, insText, blocks, BINOP, PREC, frame, SVG, onId };
})();

(() => {
  const M = window.MiniFE, esc = M.esc;
  const css = document.createElement('style');
  css.textContent = `svg .ir-t{font:600 15px var(--mono);fill:var(--ink);white-space:pre} svg .ir-t.lab{fill:var(--accent);font-weight:800} svg .ir-t.dim{opacity:.35}
    svg .ir-t .tmp{fill:#c27a00} svg .ir-t .kw{fill:#c2410c} :root[data-theme=dark] svg .ir-t .kw{fill:#f0a868} :root[data-theme=dark] svg .ir-t .tmp{fill:#ffb52e}
    svg .ir-band{fill:transparent} svg .ir-band.pc{fill:var(--on-soft);stroke:var(--on);stroke-width:1.5} svg .ir-band.hl{fill:color-mix(in srgb,var(--accent) 16%,transparent)}
    svg .ir-band.click{cursor:pointer} svg .ir-band.click:hover{fill:color-mix(in srgb,var(--accent) 10%,transparent)}
    svg .ir-jmp{fill:none;stroke:var(--ink3);stroke-width:2} svg .ir-jmp.back{stroke:#9a5cd6} svg .ir-jmp.live{stroke:var(--on);stroke-width:3.5;stroke-dasharray:8 6;animation:flow .5s linear infinite}
    svg .ir-blk{stroke-width:2;rx:10} svg .ir-bn{font:800 12px var(--mono)} svg .ir-ld{font:700 11px var(--sans);fill:var(--bad)}
    svg .ir-node rect{stroke:var(--stroke);stroke-width:1.6} svg .ir-node text{font:800 14px var(--sans);text-anchor:middle;dominant-baseline:central;fill:#fff}
    svg .ir-node.fe rect{fill:#2f7fd6} svg .ir-node.be rect{fill:var(--face-l)} svg .ir-node.mid rect{fill:var(--on)} svg .ir-node.mid text{fill:#2a1d00}
    svg .ir-wire{fill:none;stroke:var(--ink3);stroke-width:1.6;opacity:.7} svg .ir-wire.live{stroke:var(--accent);stroke-dasharray:7 6;animation:flow .6s linear infinite;opacity:1}
    .ir-list{font:600 14px var(--mono);display:flex;flex-direction:column;gap:2px;min-width:200px;padding:6px}
    .ir-list div{padding:3px 10px;border-radius:7px;border:1px solid transparent;cursor:pointer;white-space:pre} .ir-list div:hover{border-color:var(--line)}
    .ir-list div.on{background:var(--on-soft);border-color:var(--on)} .ir-list div.new{animation:mcpop .35s} .ir-list .tmp{color:#c27a00} .ir-list .ghost{opacity:.25}
    .ir-two{display:flex;gap:12px;width:100%;height:100%;align-items:center} .ir-two>.ir-tree{flex:1;min-width:0;height:100%;display:flex} .ir-two>.ir-list{flex:none;width:230px}
    .ir-out{font:700 13px var(--mono);color:var(--ink2)} .ir-out b{color:var(--accent)}`;
  document.head.appendChild(css);

  const color = s => esc(s).replace(/\b(t\d+)\b/g, '<tspan class="tmp">$1</tspan>').replace(/^(if|goto|print|return)\b|\b(goto|call)\b/g, (m) => `<tspan class="kw">${m}</tspan>`);
  const colorH = s => esc(s).replace(/\b(t\d+)\b/g, '<span class="tmp">$1</span>');

  // draw an IR listing with jump arrows; o: {pc, hl:Set, taken:{from,to}, bands:[{start,end,cls,name}], click}
  function irSVG(ins, o = {}) {
    const lh = o.lh || 25, x0 = 120, y0 = 24;
    const labelAt = {}; ins.forEach((x, i) => { if (x.op === 'label') labelAt[x.L] = i; });
    const jumps = ins.map((x, i) => (x.op === 'if' || x.op === 'goto') ? { from: i, to: labelAt[x.L] } : null).filter(Boolean).sort((a, b) => Math.abs(a.from - a.to) - Math.abs(b.from - b.to));
    let s = '', w = 0;
    (o.bands || []).forEach(b => { s += `<rect class="ir-blk" x="${x0 - 14}" y="${y0 + b.start * lh - 17}" width="${o.bw || 250}" height="${(b.end - b.start + 1) * lh}" rx="9" style="fill:${b.fill};stroke:${b.stroke}"/><text class="ir-bn" x="${x0 + (o.bw || 250) - 22}" y="${y0 + b.start * lh}" text-anchor="end" style="fill:${b.stroke}">${b.name}</text>`; });
    ins.forEach((x, i) => {
      const y = y0 + i * lh, t = M.insText(x), lab = x.op === 'label';
      const cls = o.pc === i ? 'pc' : o.hl && o.hl.has(i) ? 'hl' : '';
      s += `<rect class="ir-band ${cls} ${o.click ? 'click' : ''}" ${o.click ? `data-id="${i}"` : ''} x="${x0 - 10}" y="${y - 17}" width="${o.bw ? o.bw - 8 : 240}" height="${lh - 2}" rx="6"/>`;
      s += `<text class="ir-t ${lab ? 'lab' : ''} ${o.dim && o.dim.has(i) ? 'dim' : ''}" x="${lab ? x0 : x0 + 22}" y="${y}">${color(t)}</text>`;
      if (o.lead && o.lead.has(i)) s += `<text class="ir-ld" x="${x0 - 18}" y="${y - 1}" text-anchor="end">leader ▸</text>`;
      w = Math.max(w, t.length);
    });
    if (o.arrows !== false) jumps.forEach((j, k) => {
      if (j.to == null) return;
      const xl = x0 - 26 - k * 11, ya = y0 + j.from * lh - 5, yb = y0 + j.to * lh - 5, back = j.to < j.from;
      const live = o.taken && o.taken.from === j.from;
      s += `<path class="ir-jmp ${back ? 'back' : ''} ${live ? 'live' : ''}" d="M${x0 + 16},${ya} H${xl + 6} Q${xl},${ya} ${xl},${ya + (yb > ya ? 6 : -6)} V${yb + (yb > ya ? -6 : 6)} Q${xl},${yb} ${xl + 6},${yb} H${x0 - 6}" marker-end="url(#irh${live ? 'on' : ''})"/>`;
    });
    const defs = `<defs><marker id="irh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink3)"/></marker><marker id="irhon" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--on)"/></marker></defs>`;
    const W = Math.max(x0 + 40 + w * 9.2, o.minW || 0), H = y0 + ins.length * lh;
    return { svg: M.SVG(W + (o.extraW || 0), H, defs + s), W, H };
  }

  // tiny IR interpreter: one instruction per step
  function irRun(ins) {
    const labelAt = {}; ins.forEach((x, i) => { if (x.op === 'label') labelAt[x.L] = i; });
    return { ins, labelAt, pc: 0, env: {}, out: [], steps: 0, done: false, taken: null, last: -1 };
  }
  function irStep(R) {
    if (R.done) return R;
    const val = a => /^-?\d+$/.test(a) ? +a : a === 'true' ? true : a === 'false' ? false : R.env[a];
    const x = R.ins[R.pc]; R.taken = null; R.last = R.pc; R.steps++;
    if (!x) { R.done = true; return R; }
    let next = R.pc + 1;
    switch (x.op) {
      case 'bin': R.env[x.d] = M.BINOP[x.o](val(x.a), val(x.b)); break;
      case 'copy': R.env[x.d] = val(x.a); break;
      case 'print': R.out.push(val(x.a)); break;
      case 'goto': next = R.labelAt[x.L]; R.taken = { from: R.pc, to: next }; break;
      case 'if': if (val(x.a)) { next = R.labelAt[x.L]; R.taken = { from: R.pc, to: next }; } break;
      case 'ret': R.done = true; break;
    }
    R.pc = next; if (R.pc >= R.ins.length || R.steps > 400) R.done = true;
    return R;
  }

  const LANGS = ['C', 'C++', 'Rust', 'Swift', 'Zig', 'Mini'], CPUS = ['x86-64', 'ARM64', 'RISC-V', 'WebAssembly', 'PowerPC', 'MIPS'];
  const IFP = x => `let x = ${x};\nlet y = 0;\nif (x > 3) { y = x * 2; } else { y = 10 - x; }\nprint(y);`;
  const WHP = n => `let i = 0;\nlet s = 0;\nwhile (i < ${n}) { s = s + i; i = i + 1; }\nprint(s);`;
  const BBP = 'let i = 0;\nlet s = 0;\nwhile (i < 5) {\n  if (i > 2) { s = s + i; }\n  i = i + 1;\n}\nprint(s);';
  const BCOL = [['#2f7fd6', 'rgba(47,127,214,.10)'], ['#16867d', 'rgba(22,134,125,.12)'], ['#c27a00', 'rgba(244,165,28,.14)'], ['#9a5cd6', 'rgba(154,92,214,.12)'], ['#d9534f', 'rgba(217,83,79,.10)'], ['#3fa34d', 'rgba(63,163,77,.12)'], ['#6c6b70', 'rgba(108,107,112,.12)'], ['#0f5f59', 'rgba(15,95,89,.12)']];

  const LL = {
    f: { src: 'fn f(a, b, c) { return a + b * c; }', c: 'int f(int a, int b, int c) { return a + b * c; }', ll: ['<span class="k">define</span> i32 @f(i32 %a, i32 %b, i32 %c) {', '<span class="c">entry:</span>', '  %mul = <span class="k">mul</span> nsw i32 %b, %c', '  %add = <span class="k">add</span> nsw i32 %a, %mul', '  <span class="k">ret</span> i32 %add', '}'], map: { 1: [2], 2: [3], 3: [4] }, t: 'clang -O1 -S -emit-llvm (tidied)' },
    big: { src: 'fn big(a, b) { return a > b; }', c: 'int big(int a, int b) { return a > b; }', ll: ['<span class="k">define</span> i32 @big(i32 %a, i32 %b) {', '<span class="c">entry:</span>', '  %cmp = <span class="k">icmp</span> sgt i32 %a, %b', '  %conv = <span class="k">zext</span> i1 %cmp <span class="k">to</span> i32   <span class="c">; C bools are ints</span>', '  <span class="k">ret</span> i32 %conv', '}'], map: { 1: [2, 3], 2: [4] }, t: 'clang -O1 -S -emit-llvm (tidied)' },
    abs: { src: 'fn abs(x) { if (x < 0) { return 0 - x; } return x; }', c: 'int abs(int x) { if (x < 0) return 0 - x; return x; }', ll: ['<span class="k">define</span> i32 @abs(i32 %x) {', '<span class="c">entry:</span>', '  %cmp = <span class="k">icmp</span> slt i32 %x, 0', '  <span class="k">br</span> i1 %cmp, <span class="k">label</span> %if.then, <span class="k">label</span> %if.end', '<span class="c">if.then:</span>', '  %sub = <span class="k">sub</span> nsw i32 0, %x', '  <span class="k">ret</span> i32 %sub', '<span class="c">if.end:</span>', '  <span class="k">ret</span> i32 %x', '}'], map: { 1: [2], 2: [3], 3: [3], 4: [4], 5: [5], 6: [6], 7: [7], 8: [8] }, t: 'Valid LLVM IR, written by hand' },
  };

  // shared runner scene for if / while steps
  function runnerScene(api, key, mk, slider) {
    const st = api.st; let timer = null;
    const F = M.frame(api, '', `<div class="fe-row"><span class="slider">${slider.name} <input type="range" min="${slider.min}" max="${slider.max}" value="${st[key]}" id="ir-s"><b>${st[key]}</b></span><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="reset">Reset</button><span class="ir-out" id="ir-o"></span></div>`);
    const stop = () => { clearInterval(timer); timer = null; };
    const fresh = () => { st.ins = M.lower(M.parse(mk(st[key]))); st.R = irRun(st.ins); };
    const draw = () => {
      const R = st.R, src = mk(st[key]).split('\n');
      const C = M.codeSVG(mk(st[key]), { cw: 8.4, lh: 25, x0: 30, y0: 24 });
      const srcNode = R.last >= 0 ? st.ins[R.last].src : -1;
      const I = irSVG(st.ins, { pc: R.done ? -1 : R.pc, taken: R.taken, lh: 25 });
      F.view.innerHTML = `<div style="display:flex;flex-direction:column;gap:4px;width:100%;height:100%"><div style="flex:0 0 ${src.length * 22 + 8}px;display:flex">${M.SVG(C.width + 10, C.height - 8, C.svg, 0, 4)}</div><div style="flex:1;min-height:0;display:flex">${I.svg}</div></div>`;
      F.q('#ir-o').innerHTML = 'output: <b>' + (R.out.join(' ') || '–') + '</b>';
      api.refresh();
    };
    const step = () => { if (st.R.done) return stop(); irStep(st.R); if (st.R.ins[st.R.last] && st.R.ins[st.R.last].op === 'label' && !st.R.done) irStep(st.R); draw(); if (st.R.done) { stop(); api.toast(`Finished in <b>${st.R.steps}</b> IR steps · output ${st.R.out.join(' ')}`); } };
    F.q('#ir-s').oninput = e => { st[key] = +e.target.value; e.target.nextElementSibling.textContent = st[key]; stop(); fresh(); draw(); };
    F.root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'run') { stop(); if (st.R.done) { fresh(); } timer = setInterval(step, 420); }
      if (b.dataset.a === 'step') { stop(); step(); } if (b.dataset.a === 'reset') { stop(); fresh(); draw(); } });
    api.onLeave(stop); fresh(); draw();
  }
  const runPanel = (st, title, foot) => ({ title, rows: Object.entries(st.R ? st.R.env : {}).filter(([k]) => !/^t\d/.test(k)).map(([k, v]) => ({ k, v: String(v) })).concat(Object.entries(st.R ? st.R.env : {}).filter(([k]) => /^t\d/.test(k)).map(([k, v]) => ({ k, sub: 'temporary', v: String(v) }))).concat([{ k: 'IR steps', v: st.R ? st.R.steps : 0, hl: true }]), foot });

  Course.register({
    id: 'ir',
    state: () => ({ m: 4, n: 4, ir: true, ex: 'let x = a + b * c - d;', ei: -1, X: 7, N: 4, lk: -1, bsel: -1, llk: 'f', lsel: 1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why a middle?', tag: 'Big idea',
        body: `<p>We have a typed AST. We could turn it straight into x86 machine code, but then <b>every</b> language needs its own code generator for <b>every</b> CPU: M × N compilers.</p>
               <p>Put an <b>intermediate representation</b> (IR) in the middle and you need only M front ends plus N back ends. Drag the sliders and toggle the IR.</p>`,
        note: ['Real life', 'LLVM IR is exactly this middle: Clang (C/C++), Rust, Swift and Zig all emit it, and LLVM has back ends for x86, ARM, RISC-V, WebAssembly and more. GCC does the same with GIMPLE.'],
        scene(api) {
          const st = api.st; let raf = null;
          const F = M.frame(api, '', `<div class="fe-row"><span class="slider">languages <input type="range" min="1" max="6" value="${st.m}" data-k="m"><b>${st.m}</b></span><span class="slider">CPUs <input type="range" min="1" max="6" value="${st.n}" data-k="n"><b>${st.n}</b></span><button class="sbtn ${st.ir ? 'pri' : ''}" id="ir-t">${st.ir ? 'With IR' : 'No IR'}</button></div>`);
          const draw = () => {
            const W = 640, H = 400, ly = i => 50 + i * (300 / Math.max(1, st.m - 1 || 1)) * (st.m > 1 ? 1 : 0) + (st.m === 1 ? 150 : 0), cy = i => 50 + i * (300 / Math.max(1, st.n - 1 || 1)) * (st.n > 1 ? 1 : 0) + (st.n === 1 ? 150 : 0);
            let wires = '', nodes = '';
            for (let i = 0; i < st.m; i++) for (let j = 0; j < st.n; j++) if (!st.ir) wires += `<path class="ir-wire live" d="M150,${ly(i)} C320,${ly(i)} 320,${cy(j)} 490,${cy(j)}"/>`;
            if (st.ir) { for (let i = 0; i < st.m; i++) wires += `<path class="ir-wire live" d="M150,${ly(i)} C230,${ly(i)} 230,200 270,200"/>`; for (let j = 0; j < st.n; j++) wires += `<path class="ir-wire live" d="M370,200 C410,200 410,${cy(j)} 490,${cy(j)}"/>`; nodes += `<g class="ir-node mid"><rect x="270" y="170" width="100" height="60" rx="12"/><text x="320" y="200">IR</text></g>`; }
            for (let i = 0; i < st.m; i++) nodes += `<g class="ir-node fe"><rect x="40" y="${ly(i) - 17}" width="110" height="34" rx="9"/><text x="95" y="${ly(i)}">${LANGS[i]}</text></g>`;
            for (let j = 0; j < st.n; j++) nodes += `<g class="ir-node be"><rect x="490" y="${cy(j) - 17}" width="120" height="34" rx="9"/><text x="550" y="${cy(j)}">${CPUS[j]}</text></g>`;
            const cnt = st.ir ? st.m + st.n : st.m * st.n;
            nodes += `<text class="fe-t" x="320" y="388" text-anchor="middle" style="font-size:15px;font-weight:800">${cnt} pieces to write: ${st.ir ? `${st.m} front ends + ${st.n} back ends` : `${st.m} × ${st.n} separate compilers`}</text>`;
            F.draw(M.SVG(W, H, wires + nodes)); api.refresh();
          };
          F.root.querySelectorAll('[data-k]').forEach(s => s.oninput = () => { st[s.dataset.k] = +s.value; s.nextElementSibling.textContent = s.value; draw(); });
          F.q('#ir-t').onclick = e => { st.ir = !st.ir; e.target.classList.toggle('pri', st.ir); e.target.textContent = st.ir ? 'With IR' : 'No IR'; draw(); if (!st.ir && st.m * st.n > 20) api.toast(`<b>${st.m * st.n}</b> compilers. Ouch.`); };
          draw();
        },
        code: st => ({ title: 'One front end, many targets', lines: ['<span class="c"># the same IR, two different CPUs</span>', 'clang -S -emit-llvm f.c -o f.ll', 'llc -march=x86-64  f.ll -o f_x86.s', 'llc -march=aarch64 f.ll -o f_arm.s', 'llc -march=riscv64 f.ll -o f_rv.s'], hl: [1] }),
        panel: st => ({ title: 'Work needed', rows: [{ k: 'Without IR', v: st.m * st.n }, { k: 'With IR', v: st.m + st.n, hl: st.ir }, { k: 'Saved', v: st.m * st.n - st.m - st.n }], foot: 'Bonus: optimisations written once on the IR help every language and every CPU.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Three-address code', tag: 'Concept',
        body: `<p>Our IR is <b>three-address code</b>: each instruction does <b>one</b> operation with at most three names, like <code>t1 = b * c</code>. Nested expressions are flattened using fresh <b>temporaries</b> t1, t2…</p>
               <p>The lowering is a post-order walk again: children first, then one instruction per operator. Step through it or type your own.</p>`,
        note: ['Why so simple?', 'Real CPUs do one operation per instruction too. TAC is close enough to the machine to optimise, yet still independent of any one CPU.'],
        scene(api) {
          const st = api.st; let timer = null;
          const F = M.frame(api, `<div class="fe-row"><input class="fe-in" id="ir-e" value="${esc(st.ex)}" spellcheck="false" autocomplete="off" style="max-width:420px"></div><div class="fe-err" id="ir-er"></div>`, `<div class="fe-row"><button class="sbtn pri" data-a="play">▶ Lower</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="all">All</button></div>`);
          const inp = F.q('#ir-e'), er = F.q('#ir-er');
          const stop = () => { clearInterval(timer); timer = null; };
          const draw = () => {
            const r = M.tryParse(st.ex); if (r.err) { er.textContent = '✗ ' + r.err.message; st.ins2 = null; api.refresh(); return; } er.textContent = '';
            const ins = st.ins2 = M.lower(r.ast), k = st.ei;
            const nodeOf = {}; ins.forEach((x, i) => { if (x.src >= 0) nodeOf[x.src] = i; });
            const cur = ins[k], dst = {}; ins.slice(0, k + 1).forEach(x => { if (x.d && x.src >= 0) dst[x.src] = x.d; });
            const tree = M.treeSVG(r.ast.body.length === 1 ? r.ast.body[0] : r.ast, { rowH: 62, minW: 340, cls: n => (cur && cur.src === n.id ? 'lit' : n.id in dst ? 'done' : '') + (n.id in nodeOf ? ' click' : ''), badge: n => n.id in dst ? { t: dst[n.id], c: 'val' } : null }).svg;
            F.view.innerHTML = `<div class="ir-two"><div class="ir-tree">${tree.replace('class="scene"', 'class="fe-svg"')}</div><div class="ir-list">${ins.map((x, i) => `<div class="${i === k ? 'on new' : ''} ${i > k ? 'ghost' : ''}" data-i="${i}">${colorH(M.insText(x))}</div>`).join('')}</div></div>`;
            api.refresh();
          };
          const step = () => { if (!st.ins2 || st.ei >= st.ins2.length - 1) return stop(); st.ei++; draw(); if (st.ei === st.ins2.length - 1) { stop(); api.toast(`<b>${st.ins2.length}</b> instructions, ${new Set(st.ins2.map(x => x.d).filter(d => /^t/.test(d || ''))).size} temporaries`); } };
          inp.oninput = () => { st.ex = inp.value; st.ei = -1; stop(); draw(); };
          F.root.addEventListener('click', e => {
            const li = e.target.closest('[data-i]'); if (li) { stop(); st.ei = +li.dataset.i; draw(); return; }
            const g = e.target.closest('[data-id]'); if (g && st.ins2) { const i = st.ins2.findIndex(x => x.src === +g.dataset.id); if (i >= 0) { stop(); st.ei = i; draw(); } return; }
            const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'play') { stop(); st.ei = -1; draw(); timer = setInterval(step, 650); } if (b.dataset.a === 'step') { stop(); step(); } if (b.dataset.a === 'all') { stop(); st.ei = st.ins2 ? st.ins2.length - 1 : -1; draw(); }
          });
          api.onLeave(stop); st.ei = -1; draw();
        },
        code: st => { const x = st.ins2 && st.ins2[st.ei]; return { title: 'The lowering walk', lines: ['<span class="k">function</span> lower(node) {', '  <span class="k">if</span> (node <span class="k">is</span> Num <span class="k">or</span> Var) <span class="k">return</span> node.text;  <span class="c">// no code</span>', '  <span class="k">const</span> a = lower(node.left);', '  <span class="k">const</span> b = lower(node.right);', '  <span class="k">const</span> t = newTemp();              <span class="c">// t1, t2, …</span>', '  emit(`${t} = ${a} ${node.op} ${b}`);', '  <span class="k">return</span> t;', '}'], hl: x ? (x.op === 'bin' ? [4, 5] : [1]) : [] }; },
        panel: st => { const ins = st.ins2 || []; return { title: 'Lowered', rows: [{ k: 'Instructions', v: ins.length }, { k: 'Temporaries', v: new Set(ins.map(x => x.d).filter(d => /^t/.test(d || ''))).size }, { k: 'Ops per instruction', v: '≤ 1', hl: true }], foot: 'The last operator writes straight into <code>x</code> instead of a temporary: a small trick that saves one copy.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Jumps for if / else', tag: 'Play',
        body: `<p>IR has no blocks or braces, only <b>labels</b> and <b>jumps</b>. An <code>if</code> becomes: compute the condition, <code>if t goto L1</code> to the then-part, otherwise <code>goto L2</code>. The then-part ends by jumping over the else-part.</p>
               <p>Drag <code>x</code> and run it. Watch which jump is taken.</p>`,
        note: ['Same as assembly', 'This is exactly how CPUs do it: a compare, then a conditional jump such as x86\'s <code>jg</code>. Structured code turns into a web of gotos.'],
        scene(api) { runnerScene(api, 'X', IFP, { name: 'x', min: 0, max: 9 }); },
        code: st => ({ title: 'The pattern for if / else', lines: ['    t = &lt;condition&gt;', '    <span class="k">if</span> t <span class="k">goto</span> L1', '    <span class="k">goto</span> L2', 'L1: &lt;then part&gt;', '    <span class="k">goto</span> L3', 'L2: &lt;else part&gt;', 'L3: <span class="c">// both paths meet here</span>'], hl: st.R && st.R.taken ? (st.R.ins[st.R.taken.from].op === 'if' ? [1] : st.R.ins[st.R.taken.from].L === 'L2' ? [2] : [4]) : [] }),
        panel: st => runPanel(st, 'Variables', 'The dashed orange arrow is the jump just taken.'),
      },
      // 4 ─────────────────────────────
      {
        title: 'Loops jump backwards', tag: 'Play',
        body: `<p>A <code>while</code> loop is an <code>if</code> plus one extra jump <b>backwards</b> (purple) to re-test the condition. That backward jump is what makes it a loop.</p>
               <p>Set the bound and run. Count how many times the PC travels round the purple arrow.</p>`,
        note: ['Back edges', 'Compilers call a backward jump a <b>back edge</b>. Finding them is how optimisers find loops, the place where programs spend most of their time.'],
        scene(api) { runnerScene(api, 'N', WHP, { name: 'bound', min: 0, max: 6 }); },
        code: st => ({ title: 'The pattern for while', lines: ['L1: t = &lt;condition&gt;', '    <span class="k">if</span> t <span class="k">goto</span> L2', '    <span class="k">goto</span> L3          <span class="c">// exit</span>', 'L2: &lt;body&gt;', '    <span class="k">goto</span> L1          <span class="c">// back edge</span>', 'L3:'], hl: st.R && st.R.taken ? (st.R.ins[st.R.taken.from].op === 'if' ? [1] : st.R.ins[st.R.taken.from].L === 'L1' ? [4] : [2]) : [] }),
        panel: st => runPanel(st, 'Variables', 'Each trip round the loop runs the same 6 IR instructions again.'),
      },
      // 5 ─────────────────────────────
      {
        title: 'Basic blocks', tag: 'Concept',
        body: `<p>Chop the IR into <b>basic blocks</b>: straight runs of code that are always entered at the top and left at the bottom. No jumps in or out of the middle.</p>
               <p>A block starts at a <b>leader</b>: the first instruction, any jump target, and any instruction right after a jump. Find the leaders, then click a block.</p>`,
        note: ['Why bother?', 'Inside a block every instruction runs if the first one does, so reasoning is easy. The next lesson connects blocks into a <b>control-flow graph</b>.'],
        scene(api) {
          const st = api.st, ins = M.lower(M.parse(BBP)), B = M.blocks(ins);
          const F = M.frame(api, '', `<div class="fe-row"><button class="sbtn pri" data-a="lead">${st.lk >= 2 ? 'Leaders found' : 'Find leaders ▸'}</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const rules = [new Set([0]), new Set(ins.map((x, i) => x.op === 'label' ? i : -1).filter(i => i >= 0)), new Set(ins.map((x, i) => (x.op === 'if' || x.op === 'goto') && i + 1 < ins.length ? i + 1 : -1).filter(i => i >= 0))];
          const draw = () => {
            const lead = new Set(); rules.slice(0, st.lk + 1).forEach(r => r.forEach(i => lead.add(i)));
            const bands = st.lk >= 2 ? B.map((b, k) => ({ start: b.start, end: b.end, name: 'B' + (k + 1), stroke: BCOL[k % 8][0], fill: st.bsel === k ? BCOL[k % 8][1].replace(/[\d.]+\)$/, '.32)') : BCOL[k % 8][1] })) : [];
            const C = M.codeSVG(BBP, { cw: 8.4, lh: 25, x0: 30, y0: 24 });
            const I = irSVG(ins, { lead: st.lk < 2 ? lead : null, bands, click: st.lk >= 2, hl: st.bsel >= 0 ? new Set(Array.from({ length: B[st.bsel].end - B[st.bsel].start + 1 }, (_, j) => B[st.bsel].start + j)) : null, lh: 25, bw: 200, arrows: true });
            F.view.innerHTML = `<div style="display:flex;gap:6px;width:100%;height:100%;align-items:center"><div style="flex:0 0 34%;height:100%;display:flex">${M.SVG(C.width - 10, C.height, C.svg, 10, 0)}</div><div style="flex:1;height:100%;display:flex">${I.svg}</div></div>`;
            api.refresh();
          };
          F.root.addEventListener('click', e => {
            const b = e.target.closest('[data-a]');
            if (b) { if (b.dataset.a === 'lead' && st.lk < 2) { st.lk++; if (st.lk === 2) { b.textContent = 'Leaders found'; api.toast(`<b>${B.length}</b> basic blocks`); } } if (b.dataset.a === 'reset') { st.lk = -1; st.bsel = -1; F.q('[data-a=lead]').textContent = 'Find leaders ▸'; } draw(); return; }
            const g = e.target.closest('[data-id]'); if (g) { const i = +g.dataset.id; st.bsel = B.findIndex(b => i >= b.start && i <= b.end); draw(); }
          });
          st.B5 = B; st.ins5 = ins; draw();
        },
        code: st => ({ title: 'Rules for leaders', lines: ['leaders = { first instruction }', 'leaders += every jump target (label)', 'leaders += every instruction after a jump', '', '<span class="c">// a block runs from one leader up to the next</span>'], hl: st.lk >= 0 ? Array.from({ length: Math.min(st.lk + 1, 3) }, (_, i) => i) : [] }),
        panel: st => { const B = st.B5, b = B && B[st.bsel]; return { title: b ? 'Block B' + (st.bsel + 1) : 'Blocks', rows: b ? [{ k: 'Instructions', v: b.end - b.start + 1 }, { k: 'Comes from', v: b.pred.map(p => 'B' + (p + 1)).join(', ') || '(start)' }, { k: 'Goes to', v: b.succ.map(p => 'B' + (p + 1)).join(', ') || '(end)', hl: true }] : [{ k: 'Rules applied', v: Math.max(0, st.lk + 1) + ' / 3' }, { k: 'Blocks', v: st.lk >= 2 ? B.length : '?' }], foot: 'Notice the lone <code>goto</code> after each <code>if</code>: it gets a block all to itself.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Real LLVM IR', tag: 'Deep dive',
        body: `<p>LLVM IR is a typed three-address code: <code>%mul = mul nsw i32 %b, %c</code> is our <code>t1 = b * c</code> with a type (<code>i32</code>) and a promise (<code>nsw</code>: no signed wrap). Blocks have labels and end in a <code>br</code> or <code>ret</code>.</p>
               <p>Pick a function and click our IR lines to find their LLVM twins.</p>`,
        note: ['See it yourself', '<code>clang -O1 -S -emit-llvm f.c</code> writes <code>f.ll</code>. Add <code>-fno-discard-value-names</code> to keep readable names like <code>%mul</code>. At -O1 clang would turn <code>abs</code> into a call to the <code>llvm.abs</code> intrinsic, so that one is shown unoptimised, by hand.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, `<div class="fe-row">${Object.keys(LL).map(k => `<button class="fe-chip ${st.llk === k ? 'on' : ''}" data-k="${k}">${k}</button>`).join('')}</div>`);
          const draw = () => {
            const L = LL[st.llk], ins = st.insL = M.lower(M.parse(L.src));
            const I = irSVG(ins, { click: true, hl: new Set([st.lsel]), lh: 30, bw: 260, arrows: true });
            const C = M.codeSVG(L.src, { cw: 8.6, lh: 26, x0: 20, y0: 22, gutter: false });
            F.view.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px;width:100%;height:100%"><div style="flex:0 0 46px;display:flex">${M.SVG(C.width + 20, 34, C.svg)}</div><div style="flex:1;min-height:0;display:flex">${I.svg}</div><div class="fe-row" style="font:600 12px var(--mono);color:var(--ink2)">C equivalent: ${esc(L.c)}</div></div>`;
            api.refresh();
          };
          F.root.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) { st.llk = k.dataset.k; st.lsel = 1; F.root.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === k)); draw(); return; } const g = e.target.closest('[data-id]'); if (g) { st.lsel = +g.dataset.id; draw(); } });
          draw();
        },
        code: st => { const L = LL[st.llk]; return { title: L.t, lines: L.ll, hl: L.map[st.lsel] || [] }; },
        panel: st => { const L = LL[st.llk], x = st.insL && st.insL[st.lsel]; return { title: 'Our IR vs LLVM', rows: [{ k: 'Selected', v: x ? esc(M.insText(x)) : '–', hl: true }, { k: 'LLVM lines', v: (L.map[st.lsel] || []).length || 'none' }, { k: 'Types', v: 'our IR: none · LLVM: i32, i1' }], foot: 'Notice LLVM never reassigns a name: every <code>%x</code> is defined exactly once. That is <b>SSA</b>, the next lesson.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The tree is gone: our program is now a flat list of simple instructions with labels and jumps, chopped into basic blocks. Click lines to light them. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why do compilers like GCC and LLVM use an IR?', o: ['It runs faster than machine code', 'M front ends + N back ends instead of M × N compilers', 'CPUs execute it directly', 'It is required by the C standard'], a: 1, why: 'One shared middle: every language reaches every CPU, and optimisations are written once.' },
          { q: 'How many temporaries does <code>x = a * b + c * d</code> need in three-address code (last op writes x)?', o: ['0', '1', '2', '3'], a: 2, why: 't1 = a * b, t2 = c * d, x = t1 + t2.' },
          { q: 'Which instruction is NOT a leader of a basic block?', o: ['The first instruction', 'A jump target (label)', 'The instruction after a goto', 'An addition in the middle of straight-line code'], a: 3, why: 'Straight-line code with no jumps in or out stays in the same block.' },
        ],
        scene(api) {
          const st = api.st, ins = M.lower(M.parse(WHP(3))), F = M.frame(api); st.qr = st.qr ?? -1;
          const draw = () => F.draw(irSVG(ins, { click: true, hl: new Set([st.qr]), lh: 27 }).svg);
          M.onId(F.view, id => { st.qr = +id; draw(); }); draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Why IR', sub: 'M + N, not M × N', v: 'one middle' }, { k: 'Three-address code', sub: 't1 = b * c', v: '1 op each' }, { k: 'Control flow', sub: 'labels + jumps', v: 'if t goto L' }, { k: 'Loops', sub: 'back edges', v: 'jump up' }, { k: 'Basic blocks', sub: 'leaders', v: 'straight runs' }],
          foot: 'Next up: connect the blocks into a <b>control-flow graph</b> and convert to <b>SSA</b>.' }),
      },
    ],
  });
})();
