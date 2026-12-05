// Lesson · types  (Compiler Craft). The MiniFE block is shared by several lessons; each file carries a guarded copy.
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
  css.textContent = `svg .ty-set{stroke-width:2.5} svg .ty-set.int{fill:color-mix(in srgb,#2f7fd6 12%,var(--panel));stroke:#2f7fd6} svg .ty-set.bool{fill:color-mix(in srgb,#9a5cd6 12%,var(--panel));stroke:#9a5cd6}
    svg .ty-set.hit{stroke-width:5} svg .ty-sl{font:800 16px var(--mono)} svg .ty-sl.int{fill:#2f7fd6} svg .ty-sl.bool{fill:#9a5cd6}
    svg .ty-v rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ty-v text{fill:var(--ink2);font:700 14px var(--mono);text-anchor:middle;dominant-baseline:central}
    svg .ty-v.sel rect{fill:var(--on);stroke:var(--stroke)} svg .ty-v.sel text{fill:#2a1d00} svg .ty-v.res rect{fill:var(--accent);stroke:var(--stroke)} svg .ty-v.res text{fill:#fff}
    svg .ty-op rect{fill:var(--panel);stroke:var(--stroke);stroke-width:2} svg .ty-op text{fill:var(--ink);font:800 18px var(--mono);text-anchor:middle;dominant-baseline:central}
    svg .ty-op.bad rect{fill:var(--bad)} svg .ty-op.bad text{fill:#fff} svg .ty-op.bad{animation:shake .35s}
    svg .ty-ar{fill:none;stroke:var(--ink3);stroke-width:2.5;stroke-dasharray:6 5} svg .ty-ar.go{stroke:var(--accent);animation:flow .5s linear infinite}
    svg .ty-sig{fill:var(--ink2);font:600 13px var(--mono);text-anchor:middle}
    svg .ty-slot rect{stroke-width:2;fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:5 4} svg .ty-slot text{font:700 14px var(--mono);fill:var(--ink2);text-anchor:middle;dominant-baseline:central}
    svg .ty-arg rect{stroke:var(--stroke);stroke-width:2;fill:var(--panel)} svg .ty-arg text{font:800 15px var(--mono);fill:var(--ink);text-anchor:middle;dominant-baseline:central} svg .ty-arg{cursor:pointer;transition:transform .35s}
    svg .ty-arg.ok rect{fill:#3fa34d} svg .ty-arg.ok text,svg .ty-arg.no text{fill:#fff} svg .ty-arg.no rect{fill:var(--bad)} svg .ty-arg:hover rect{stroke:var(--on);stroke-width:3}
    svg .ty-tag rect{rx:9} svg .ty-tag text{font:700 11px var(--mono);text-anchor:middle;dominant-baseline:central;fill:#fff}
    svg .ty-lane{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ty-blk rect{stroke:var(--stroke);stroke-width:1.5;fill:var(--panel2)} svg .ty-blk text{font:700 12px var(--mono);fill:var(--ink);text-anchor:middle;dominant-baseline:central}
    svg .ty-blk.ok rect{fill:#3fa34d} svg .ty-blk.bad rect{fill:var(--bad)} svg .ty-blk.ok text,svg .ty-blk.bad text{fill:#fff} svg .ty-blk.run rect{fill:var(--on)} svg .ty-blk.pop{animation:mcpop .4s cubic-bezier(.2,1.6,.4,1)}
    svg .ty-bub rect{fill:var(--bad)} svg .ty-bub text{fill:#fff;font:700 11.5px var(--mono)} svg .ty-sq{fill:none;stroke:var(--bad);stroke-width:2}
    .ty-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:100%;max-width:640px;padding:10px}
    .ty-card{border:1.5px solid var(--line);background:var(--panel);border-radius:12px;padding:12px;min-height:118px;cursor:pointer;box-shadow:0 3px 0 var(--line);transition:transform .2s,border-color .2s;display:flex;flex-direction:column;gap:6px}
    .ty-card:hover{transform:translateY(-2px);border-color:var(--accent)} .ty-card.sel{border-color:var(--on);box-shadow:0 3px 0 var(--on)}
    .ty-card code{font:800 15px var(--mono);background:none;border:0;padding:0;color:var(--ink)} .ty-card .q{font:600 12px var(--sans);color:var(--ink3)}
    .ty-card .a{font:800 20px var(--mono);color:var(--bad);animation:mcpop .4s} .ty-card .w{font:600 11.5px var(--sans);color:var(--ink2)}`;
  document.head.appendChild(css);

  // ---------- the type checker ----------
  const ARITH = ['+', '-', '*', '/'], ORD = ['<', '>', '<=', '>='], EQ = ['==', '!='];
  function check(ast, opts = {}) {
    const T = {}, errors = [], order = [], env = [new Map()], fns = new Map();
    const err = (n, msg) => { errors.push({ id: n.id, msg, line: n.line, col: n.col }); T[n.id + ':err'] = msg; };
    const find = x => { for (let k = env.length - 1; k >= 0; k--) if (env[k].has(x)) return env[k].get(x); return null; };
    let curFn = null;
    const set = (n, t, rule) => { T[n.id] = t; order.push({ n, t, rule }); return t; };
    function ex(n) {
      switch (n.k) {
        case 'Num': return set(n, 'int', 'num');
        case 'Bool': return set(n, 'bool', 'bool');
        case 'Var': { const t = find(n.name); if (!t) { err(n, `'${n.name}' is not declared`); return set(n, '?', 'var'); } return set(n, t, 'var'); }
        case 'Bin': {
          const a = ex(n.l), b = ex(n.r), ok = (x, y) => x === '?' || x === y;
          if (ARITH.includes(n.op)) { if (!ok(a, 'int') || !ok(b, 'int')) err(n, `'${n.op}' needs int and int, got ${a} and ${b}`); return set(n, 'int', 'arith'); }
          if (ORD.includes(n.op)) { if (!ok(a, 'int') || !ok(b, 'int')) err(n, `'${n.op}' needs int and int, got ${a} and ${b}`); return set(n, 'bool', 'ord'); }
          if (a !== b && a !== '?' && b !== '?') err(n, `'${n.op}' compares ${a} with ${b}`); return set(n, 'bool', 'eq');
        }
        case 'Call': {
          const f = fns.get(n.name), ts = n.args.map(ex);
          if (!f) { err(n, `no function named '${n.name}'`); return set(n, '?', 'call'); }
          if (ts.length !== f.params.length) err(n, `'${n.name}' takes ${f.params.length} argument${f.params.length === 1 ? '' : 's'}, got ${ts.length}`);
          else ts.forEach((t, i) => { if (t !== '?' && f.params[i] !== '?' && t !== f.params[i]) err(n.args[i], `argument ${i + 1} of '${n.name}' must be ${f.params[i]}, got ${t}`); });
          return set(n, f.ret || 'none', 'call');
        }
      }
      return '?';
    }
    function st(n) {
      switch (n.k) {
        case 'Program': n.body.forEach(st); break;
        case 'Block': env.push(new Map()); n.body.forEach(st); env.pop(); break;
        case 'Let': { const t = ex(n.init); if (n.ann && t !== '?' && t !== n.ann) err(n, `'${n.name}' is declared ${n.ann} but given ${t}`); env[env.length - 1].set(n.name, n.ann || t); set(n, n.ann || t, 'let'); break; }
        case 'Assign': { const t = ex(n.value), v = find(n.name); if (!v) err(n, `'${n.name}' is not declared`); else if (t !== '?' && v !== '?' && v !== t) err(n, `'${n.name}' is ${v}, cannot assign ${t}`); set(n, v || '?', 'assign'); break; }
        case 'ExprStmt': ex(n.expr); break;
        case 'Print': ex(n.arg); set(n, 'ok', 'print'); break;
        case 'Return': { const t = n.arg ? ex(n.arg) : 'none'; if (curFn && curFn.ret && t !== '?' && t !== curFn.ret) err(n, `'${curFn.name}' must return ${curFn.ret}, got ${t}`); set(n, 'ok', 'return'); break; }
        case 'If': case 'While': { const t = ex(n.cond); if (t !== 'bool' && t !== '?') err(n.cond, `condition must be bool, got ${t}`); set(n, 'ok', 'cond'); st(n.k === 'If' ? n.then : n.body); if (n.els) st(n.els); break; }
        case 'Fn': {
          n.params.forEach(q => { if (!q.ann) err(q, `parameter '${q.name}' needs a type`); });
          const sig = { name: n.name, params: n.params.map(q => q.ann || '?'), ret: n.ret }; fns.set(n.name, sig);
          env.push(new Map(n.params.map(q => [q.name, q.ann || '?']))); const prev = curFn; curFn = sig;
          n.body.body.forEach(st); curFn = prev; env.pop(); set(n, `(${sig.params.join(', ')}) → ${n.ret || 'none'}`, 'fn'); break;
        }
      }
    }
    (opts.fns || []).forEach(f => fns.set(f.name, f));
    st(ast);
    return { T, errors, order };
  }
  const tcls = t => t === 'int' ? 'int' : t === 'bool' ? 'bool' : 'var';

  // ---------- step 1: values and operators ----------
  const VALS = ['3', '7', 'true', 'false', '0'];
  const OPS1 = ['+', '*', '<', '=='];
  const tyOf = v => /^\d/.test(v) ? 'int' : 'bool';
  function apply1(a, op, b) {
    const ta = tyOf(a), tb = tyOf(b);
    if ((op === '+' || op === '*') && !(ta === 'int' && tb === 'int')) return { err: `no rule for ${ta} ${op} ${tb}` };
    if (op === '<' && !(ta === 'int' && tb === 'int')) return { err: `no rule for ${ta} < ${tb}` };
    if (op === '==' && ta !== tb) return { err: `no rule for ${ta} == ${tb}` };
    const A = ta === 'int' ? +a : a === 'true', B = tb === 'int' ? +b : b === 'true';
    const v = M.BINOP[op](A, B); return { v: String(v), t: typeof v === 'boolean' ? 'bool' : 'int' };
  }
  const SIG = { '+': 'int × int → int', '*': 'int × int → int', '<': 'int × int → bool', '==': 'T × T → bool' };

  // ---------- step 4: functions ----------
  const FNS = [{ name: 'add', params: ['int', 'int'], ret: 'int', src: 'fn add(a: int, b: int): int' }, { name: 'isBig', params: ['int'], ret: 'bool', src: 'fn isBig(n: int): bool' }, { name: 'pick', params: ['bool', 'int', 'int'], ret: 'int', src: 'fn pick(c: bool, x: int, y: int): int' }];
  const ARGV = ['1', '42', 'true', 'false', '2 > 1'];
  const DEF = [['1', 'true'], ['42'], ['1', '42', '1']];

  // ---------- step 6: C surprises ----------
  const CS = [
    { e: '-1 < 1u', r: '0 (false!)', why: '1u is <b>unsigned</b>, so −1 is converted to unsigned too and becomes 4,294,967,295. That is not less than 1.', c: ['printf("%d\\n", -1 < 1u);   <span class="c">// prints 0</span>'] },
    { e: "'a' + 1", r: '98', why: "A char is a small integer. <code>'a'</code> is 97, promoted to <b>int</b> before the addition. No error, no warning.", c: ["printf(\"%d\\n\", 'a' + 1);  <span class=\"c\">// prints 98</span>"] },
    { e: '3 / 2 * 2.0', r: '2.0', why: '<code>3 / 2</code> is <b>integer</b> division (1) and happens first. Only then is 1 converted to double for <code>* 2.0</code>.', c: ['printf("%.1f\\n", 3 / 2 * 2.0);  <span class="c">// prints 2.0, not 3.0</span>'] },
    { e: 'int x = 3.9;', r: 'x == 3', why: 'Assigning a double to an int silently <b>truncates</b> toward zero. Most compilers only warn with <code>-Wconversion</code>.', c: ['<span class="k">int</span> x = <span class="n">3.9</span>;', 'printf("%d\\n", x);   <span class="c">// prints 3</span>'] },
    { e: '(unsigned char)300', r: '44', why: 'Converting to an unsigned type keeps the value modulo 2⁸: 300 − 256 = 44. The high bits are just dropped.', c: ['<span class="k">unsigned char</span> c = <span class="n">300</span>;', 'printf("%d\\n", c);   <span class="c">// prints 44</span>'] },
    { e: 'sizeof(\'a\')', r: '4', why: "In C a character literal has type <b>int</b>, so it is 4 bytes on typical machines. In C++ it is <code>char</code>, size 1.", c: ["printf(\"%zu\\n\", sizeof('a'));  <span class=\"c\">// 4 in C, 1 in C++</span>"] },
  ];

  // render checked code with inline type tags and error bubbles
  function codeTypes(src, R, ast) {
    const C = M.codeSVG(src, { cw: 9.2, lh: 34, x0: 36, y0: 28 });
    let s = '', bub = '';
    const at = (l, c) => C.toks.find(t => t.line === l && t.col === c);
    M.walk(ast, n => {
      if (n.k === 'Let' && R.T[n.id]) { const t = at(n.nline, n.ncol); if (t && !n.ann) { const ty = R.T[n.id], w = ty.length * 7 + 10; s += `<g class="ty-tag"><rect x="${t.x + t.w + 3}" y="${t.y - 26}" width="${w}" height="16" style="fill:${ty === 'int' ? '#2f7fd6' : ty === 'bool' ? '#9a5cd6' : 'var(--ink3)'}"/><text x="${t.x + t.w + 3 + w / 2}" y="${t.y - 18}">${ty}</text></g>`; } }
    }, n => n.k === 'Fn' ? n.body.body : M.kids(n));
    let k = 0; const lines = src.split('\n');
    R.errors.forEach(e => {
      const t = at(e.line, e.col); if (!t) return; k++;
      let z = `M${t.x},${t.y + 6}`; for (let j = 0; j < Math.max(3, Math.ceil(t.w / 4)); j++) z += ' l2,3 l2,-3'; s += `<path class="ty-sq" d="${z}"/>`;
      const ex = C.x0 + lines[e.line - 1].length * C.cw + 16 + (R.errors.filter((x, i) => i < k - 1 && x.line === e.line).length) * 24;
      bub += `<g class="ty-bub"><circle cx="${ex}" cy="${t.y - 5}" r="10" fill="var(--bad)"/><text x="${ex}" y="${t.y - 1}" text-anchor="middle">${k}</text></g>`;
      bub += `<g class="ty-bub"><circle cx="${C.x0 + 4}" cy="${C.height + 4 + k * 24}" r="10" fill="var(--bad)"/><text x="${C.x0 + 4}" y="${C.height + 8 + k * 24}" text-anchor="middle">${k}</text><text x="${C.x0 + 22}" y="${C.height + 9 + k * 24}" style="fill:var(--bad);font-size:13px">line ${e.line}: ${esc(e.msg)}</text></g>`;
    });
    const W = Math.max(C.width + 60, ...R.errors.map(e => C.x0 + 40 + (e.msg.length + 9) * 7.8));
    return M.SVG(W, C.height + 20 + k * 24, s + C.svg + bub);
  }

  const P3 = 'let n = 10;\nlet big: bool = n > 5;\nlet half: int = n / 2;\nif (half) { print(half); }\nwhile (big) { n = n - 1; big = n; }\nlet sum = n + big;';
  const EXPRS = { ok: '1 + 2 * 3 > 4', mix: '1 + true', cmp: '(3 < 4) == (5 < 2)', deep: '2 * (x + 1) < y == false' };

  Course.register({
    id: 'types',
    state: () => ({ a: '3', op: '+', b: '7', ex: '1 + 2 * 3 > 4', ti: -1, src: P3, fi: 0, args: ['1', 'true'], N: 3, run: 0, cs: -1, cards: [] }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Types are sets of values', tag: 'Concept',
        body: `<p>A <b>type</b> is a set of values: <code>int</code> is {…, −1, 0, 1, 2, …} and <code>bool</code> is {true, false}. An operator is only defined on certain sets: <code>+</code> takes two ints and gives an int.</p>
               <p>Pick two values and an operator. When no rule matches, that's a <b>type error</b>.</p>`,
        note: ['Signatures', 'Writing <code>+ : int × int → int</code> is a promise: give me two ints and I return an int. The type checker just checks these promises everywhere.'],
        scene(api) {
          const st = api.st;
          const chips = (k, list) => list.map(v => `<button class="fe-chip ${st[k] === v ? 'on' : ''}" data-k="${k}" data-v="${esc(v)}">${esc(v)}</button>`).join('');
          const F = M.frame(api, `<div class="fe-row"><span class="fe-s" style="font:700 12px var(--mono);color:var(--ink2)">LEFT</span>${chips('a', VALS)}</div><div class="fe-row" style="margin-top:6px"><span style="font:700 12px var(--mono);color:var(--ink2)">OP</span>${chips('op', OPS1)}<span style="width:14px"></span><span style="font:700 12px var(--mono);color:var(--ink2)">RIGHT</span>${chips('b', VALS)}</div>`);
          const draw = () => {
            const r = st.r1 = apply1(st.a, st.op, st.b);
            const intV = ['−1', '0', '3', '7', '42', '…'], pos = {};
            let s = `<ellipse class="ty-set int ${r.t === 'int' ? 'hit' : ''}" cx="170" cy="200" rx="140" ry="120"/><ellipse class="ty-set bool ${r.t === 'bool' ? 'hit' : ''}" cx="500" cy="200" rx="110" ry="90"/>`;
            s += `<text class="ty-sl int" x="70" y="72">int</text><text class="ty-sl bool" x="430" y="100">bool</text>`;
            const place = (v, x, y) => { pos[v] = [x, y]; };
            [['−1', 95, 150], ['0', 170, 130], ['3', 245, 150], ['7', 110, 225], ['42', 230, 230], ['…', 170, 285]].forEach(a => place(...a));
            place('true', 460, 180); place('false', 545, 230);
            const selA = st.a, selB = st.b, res = r.err ? null : r.v;
            Object.entries(pos).forEach(([v, [x, y]]) => {
              const isSel = v === selA || v === selB, isRes = res === v;
              s += `<g class="ty-v ${isRes ? 'res' : isSel ? 'sel' : ''}"><rect x="${x - 26}" y="${y - 16}" width="52" height="32" rx="8"/><text x="${x}" y="${y}">${v}</text></g>`;
            });
            // operator box
            s += `<g class="ty-op ${r.err ? 'bad' : ''}"><rect x="300" y="345" width="70" height="44" rx="10"/><text x="335" y="367">${esc(st.op)}</text></g>`;
            s += `<text class="ty-sig" x="335" y="412">${esc(st.op)} : ${SIG[st.op]}</text>`;
            [selA, selB].forEach(v => { const [x, y] = pos[v]; s += `<path class="ty-ar" d="M${x},${y + 16} Q${(x + 335) / 2},${y + 120} 335,345"/>`; });
            if (res != null) { const p = pos[res]; if (p) s += `<path class="ty-ar go" d="M370,360 Q${p[0] + 60},${p[1] + 120} ${p[0] + 18},${p[1] + 16}"/>`; else s += `<text class="fe-m" x="420" y="372" style="fill:var(--accent)">= ${res} (an int)</text>`; }
            else s += `<text class="fe-m" x="390" y="372" style="fill:var(--bad)">✗ ${esc(r.err)}</text>`;
            F.draw(M.SVG(660, 430, s));
            api.refresh();
          };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st[b.dataset.k] = b.dataset.v; F.root.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('on', x === b)); draw(); if (st.r1.err) api.toast('Type error: <b>' + esc(st.r1.err) + '</b>'); });
          draw();
        },
        code: st => ({ title: 'Operator signatures', lines: ['<span class="c">// the rules the checker knows</span>', '+  : int × int → int', '*  : int × int → int', '&lt;  : int × int → bool', '== : T × T → bool     <span class="c">// both sides same type</span>'], hl: [OPS1.indexOf(st.op) + 1] }),
        panel: st => { const r = st.r1 || {}; return { title: `${st.a} ${esc(st.op)} ${st.b}`, rows: [{ k: 'Left type', v: tyOf(st.a) }, { k: 'Right type', v: tyOf(st.b) }, { k: 'Result', v: r.err ? 'type error' : `${r.v} : ${r.t}`, hl: true }], foot: 'Some languages (JavaScript) would quietly turn <code>true</code> into 1 here. Mini refuses.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Checking bottom-up', tag: 'Play',
        body: `<p>A <b>type checker</b> is another tree walk. Leaves are easy: <code>3</code> is int, <code>true</code> is bool, a name has the type it was declared with. Each operator then checks its children's types and <b>annotates</b> itself.</p>
               <p>Step through it, or type your own expression. Here <code>x</code> and <code>y</code> are ints.</p>`,
        note: ['No running needed', 'The checker never computes a value. It only asks "what kind of thing will this be?", so it can check code that has not run yet, and every path at once.'],
        scene(api) {
          const st = api.st; let timer = null;
          const F = M.frame(api, `<div class="fe-row"><input class="fe-in" id="ty-e" value="${esc(st.ex)}" spellcheck="false" autocomplete="off" style="max-width:360px"></div><div class="fe-row" style="margin-top:6px">${Object.entries(EXPRS).map(([k, v]) => `<button class="fe-chip" data-p="${esc(v)}">${esc(v)}</button>`).join('')}</div><div class="fe-err" id="ty-er"></div>`,
            `<div class="fe-row"><button class="sbtn pri" data-a="play">▶ Check</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="all">Show all</button></div>`);
          const inp = F.q('#ty-e'), er = F.q('#ty-er');
          const stop = () => { clearInterval(timer); timer = null; };
          const draw = () => {
            const r = M.parseExpr(st.ex); if (r.err) { st.R2 = null; er.textContent = '✗ ' + r.err.message; api.refresh(); return; }
            er.textContent = '';
            // pre-declare x, y as int by re-running with a wrapping program
            const prog = M.parse('let x = 1; let y = 2; ' + st.ex.trim().replace(/;\s*$/, '') + ';'); const RR = check(prog); const e = prog.body[2].expr;
            st.R2 = RR; st.e2 = e;
            const order = RR.order.filter(o => { let inside = false; M.walk(e, n => { if (n === o.n) inside = true; }); return inside; });
            st.ord = order;
            const done = new Map(order.slice(0, st.ti + 1).map(o => [o.n.id, o.t])), cur = st.ti >= 0 ? order[st.ti] : null;
            const errAt = new Set(RR.errors.map(x => x.id));
            F.draw(M.treeSVG(e, { rowH: 70, minW: 400, cls: n => (done.has(n.id) && errAt.has(n.id) ? 'err' : cur && cur.n.id === n.id ? 'lit' : done.has(n.id) ? 'done' : ''), ecls: (p, c) => cur && c.id === cur.n.id ? 'lit' : '',
              badge: n => done.has(n.id) ? { t: done.get(n.id), c: errAt.has(n.id) ? 'bad' : tcls(done.get(n.id)) } : null }).svg);
            if (cur && errAt.has(cur.n.id)) er.textContent = '✗ ' + RR.errors.find(x => x.id === cur.n.id).msg;
            api.refresh();
          };
          const step = () => { if (!st.ord) return stop(); if (st.ti >= st.ord.length - 1) return stop(); st.ti++; draw(); if (st.ti === st.ord.length - 1) { stop(); const ok = !st.R2.errors.length; api.toast(ok ? 'Well-typed: <b>' + st.ord[st.ti].t + '</b>' : '<b>Rejected</b> before it ever runs'); } };
          inp.oninput = () => { st.ex = inp.value; st.ti = -1; stop(); draw(); };
          F.root.addEventListener('click', e => {
            const p = e.target.closest('[data-p]'); if (p) { st.ex = inp.value = p.dataset.p; st.ti = -1; stop(); draw(); return; }
            const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'play') { stop(); st.ti = -1; draw(); timer = setInterval(step, 600); }
            if (b.dataset.a === 'step') { stop(); step(); }
            if (b.dataset.a === 'all') { stop(); st.ti = st.ord ? st.ord.length - 1 : -1; draw(); }
          });
          api.onLeave(stop); st.ti = -1; draw();
        },
        code: st => { const cur = st.ord && st.ti >= 0 ? st.ord[st.ti] : null, r = cur ? cur.rule : ''; return { title: 'The checker, one case per node', lines: ['<span class="k">function</span> typeOf(node) {', '  <span class="k">if</span> (node.kind == <span class="s">"Num"</span>)  <span class="k">return</span> <span class="s">"int"</span>;', '  <span class="k">if</span> (node.kind == <span class="s">"Bool"</span>) <span class="k">return</span> <span class="s">"bool"</span>;', '  <span class="k">if</span> (node.kind == <span class="s">"Var"</span>)  <span class="k">return</span> lookup(node.name).type;', '  <span class="k">const</span> l = typeOf(node.left), r = typeOf(node.right);', '  <span class="k">if</span> (op <span class="k">in</span> [+ - * /]) { expect(l, r, <span class="s">"int"</span>); <span class="k">return</span> <span class="s">"int"</span>; }', '  <span class="k">if</span> (op <span class="k">in</span> [&lt; &gt; &lt;= &gt;=]) { expect(l, r, <span class="s">"int"</span>); <span class="k">return</span> <span class="s">"bool"</span>; }', '  <span class="k">if</span> (op <span class="k">in</span> [== !=]) { expect(l == r); <span class="k">return</span> <span class="s">"bool"</span>; }', '}'], hl: { num: [1], bool: [2], var: [3], arith: [4, 5], ord: [4, 6], eq: [4, 7] }[r] || [] }; },
        panel: st => { const R = st.R2, cur = st.ord && st.ti >= 0 ? st.ord[st.ti] : null; return { title: 'Type check', rows: [{ k: 'Nodes checked', v: st.ord ? `${st.ti + 1} / ${st.ord.length}` : '–' }, { k: 'This node', v: cur ? esc(M.label(cur.n)) + ' : ' + cur.t : '–', hl: !!cur }, { k: 'Errors so far', v: R && st.ord ? R.errors.filter(e => st.ord.slice(0, st.ti + 1).some(o => o.n.id === e.id)).length : 0 }], foot: 'An error node still gets a type (its operator\'s result type), so one mistake does not cause a cascade of others.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Variables and statements', tag: 'Play',
        body: `<p>Statements have rules too. <code>let</code> gives a name its type, either the annotation or the type of its value. <code>if</code> and <code>while</code> demand a <b>bool</b> condition, and assignment must keep a variable's type.</p>
               <p>This program has three type errors. Edit it and watch the checker respond as you type.</p>`,
        note: ['Read the tags', 'Blue and purple tags are types the checker worked out on its own for <code>let</code>s without annotations. That is a tiny taste of the next lesson: <b>type inference</b>.'],
        scene(api) {
          const st = api.st, F = M.frame(api, '', `<div class="fe-err" id="ty-er"></div>`);
          F.view.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;width:100%;height:100%"><textarea class="fe-ta" id="ty-ta" spellcheck="false" rows="6" style="flex:none;height:136px;font-size:13px">${esc(st.src)}</textarea><div id="ty-v" style="flex:1;min-height:0;display:flex"></div></div>`;
          const ta = F.q('#ty-ta'), v = F.q('#ty-v'), er = F.q('#ty-er'); let had = null;
          const draw = () => {
            const r = M.tryParse(st.src); st.R3 = null;
            if (r.err) { er.className = 'fe-err'; er.textContent = `syntax error, line ${r.err.line}: ${r.err.message}`; api.refresh(); return; }
            const R = st.R3 = check(r.ast); v.innerHTML = codeTypes(st.src, R, r.ast);
            er.className = R.errors.length ? 'fe-err' : 'fe-ok'; er.textContent = R.errors.length ? `${R.errors.length} type error${R.errors.length > 1 ? 's' : ''}` : '✓ well-typed';
            if (had > 0 && !R.errors.length) api.toast('<b>Well-typed!</b> The compiler may continue'); had = R.errors.length; api.refresh();
          };
          ta.oninput = () => { st.src = ta.value; draw(); }; draw();
        },
        code: st => { const R = st.R3; const L = R ? R.errors.map(e => `prog.mini:${e.line}:${e.col}: <span class="k">error:</span> ${esc(e.msg)}`) : ['<span class="c">// fix the syntax error first</span>']; return { title: 'Compiler output', lines: L.length ? L : ['<span class="c">// 0 errors: type checking passed</span>'], hl: L.map((_, i) => i) }; },
        panel: st => ({ title: 'Statement rules', rows: [{ k: 'let x: T = e', v: 'e : T' }, { k: 'if (c) / while (c)', v: 'c : bool', hl: true }, { k: 'x = e', v: 'same type as x' }], foot: 'Hint: <code>if (half)</code> could become <code>if (half > 0)</code>. In C, <code>if (half)</code> is legal; Mini, Java and Rust say no.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Function signatures', tag: 'Play',
        body: `<p>A function's <b>signature</b> lists its parameter types and return type. At every call the checker matches arguments to parameters, one by one, and the call gets the <b>return type</b>.</p>
               <p>Pick a function, then click the argument blocks to cycle their values. Wrong type? Red. Wrong number? Empty or extra slots.</p>`,
        note: ['Checked once, trusted everywhere', 'Because the signature is checked inside the body too, callers never need to look inside. This is what lets compilers check huge programs one file at a time.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, `<div class="fe-row">${FNS.map((f, i) => `<button class="fe-chip ${st.fi === i ? 'on' : ''}" data-f="${i}">${f.name}</button>`).join('')}</div>`,
            `<div class="fe-row"><button class="sbtn" data-a="less">− argument</button><button class="sbtn" data-a="more">+ argument</button></div>`);
          const draw = () => {
            const f = FNS[st.fi], args = st.args;
            const prog = M.parse(`${f.src} { return ${f.ret === 'int' ? '0' : 'true'}; }\nlet r = ${f.name}(${args.join(', ')});`), R = check(prog);
            st.R4 = R; st.call = `${f.name}(${args.join(', ')})`;
            const call = prog.body[1].init, argT = call.args.map(a => R.T[a.id]);
            const n = Math.max(f.params.length, args.length), W = 640, gx = i => W / 2 + (i - (n - 1) / 2) * 150;
            let s = `<text class="fe-m" x="${W / 2}" y="36" text-anchor="middle" style="font-size:15px">${esc(f.src)}</text>`;
            s += `<rect class="ty-lane" x="40" y="62" width="${W - 80}" height="96" rx="14"/><text class="fe-s" x="56" y="82">PARAMETERS</text>`;
            for (let i = 0; i < n; i++) {
              const x = gx(i), p = f.params[i];
              s += `<g class="ty-slot"><rect x="${x - 60}" y="96" width="120" height="44" rx="10" ${p ? '' : 'style="stroke:var(--bad)"'}/><text x="${x}" y="118">${p ? ['a', 'b', 'c', 'n', 'x', 'y'][i] + ': ' + p : '(none)'}</text></g>`;
              if (i < args.length) {
                const ok = p && argT[i] === p, y = ok ? 186 : 222;
                s += `<path class="ty-ar ${ok ? 'go' : ''}" d="M${x},${y} L${x},144" ${ok ? '' : 'style="stroke:var(--bad)"'}/>`;
                s += `<g class="ty-arg ${ok ? 'ok' : 'no'}" data-id="${i}"><rect x="${x - 60}" y="${y}" width="120" height="46" rx="10"/><text x="${x}" y="${y + 17}">${esc(args[i])}</text><text x="${x}" y="${y + 34}" style="font-size:11px;font-weight:600">${argT[i]}</text></g>`;
              }
            }
            const err = R.errors[0];
            s += `<text class="fe-m" x="${W / 2}" y="320" text-anchor="middle" style="font-size:15px">let r = ${esc(st.call)};</text>`;
            s += err ? `<text class="fe-m" x="${W / 2}" y="352" text-anchor="middle" style="fill:var(--bad)">✗ ${esc(err.msg)}</text>` : `<text class="fe-m" x="${W / 2}" y="352" text-anchor="middle" style="fill:#3fa34d">✓ r : ${f.ret}</text>`;
            F.draw(M.SVG(W, 380, s)); api.refresh();
          };
          F.root.addEventListener('click', e => {
            const fb = e.target.closest('[data-f]'); if (fb) { st.fi = +fb.dataset.f; st.args = DEF[st.fi].slice(); F.root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === fb)); draw(); return; }
            const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'more' && st.args.length < 4) st.args.push('1'); if (a.dataset.a === 'less' && st.args.length) st.args.pop(); draw(); return; }
            const g = e.target.closest('[data-id]'); if (g) { const i = +g.dataset.id; st.args[i] = ARGV[(ARGV.indexOf(st.args[i]) + 1) % ARGV.length]; draw(); if (!st.R4.errors.length) api.toast('Call type-checks: <b>' + FNS[st.fi].ret + '</b>'); }
          });
          draw();
        },
        code: st => { const R = st.R4; return { title: 'Checking a call', lines: ['sig = lookup(<span class="s">"' + FNS[st.fi].name + '"</span>)', '<span class="k">if</span> (args.length != sig.params.length)', '  error(<span class="s">"wrong number of arguments"</span>)', '<span class="k">for</span> (i, arg <span class="k">in</span> args)', '  <span class="k">if</span> (typeOf(arg) != sig.params[i])', '    error(<span class="s">"argument i must be …"</span>)', '<span class="k">return</span> sig.ret   <span class="c">// the call\'s type</span>'], hl: !R ? [] : !R.errors.length ? [6] : /takes/.test(R.errors[0].msg) ? [1, 2] : [4, 5] }; },
        panel: st => { const f = FNS[st.fi], R = st.R4; return { title: f.name + ' : (' + f.params.join(', ') + ') → ' + f.ret, rows: [{ k: 'Parameters', v: f.params.length }, { k: 'Arguments', v: st.args.length }, { k: 'Verdict', v: R && !R.errors.length ? 'OK : ' + f.ret : 'error', hl: true }], foot: 'Try <code>2 &gt; 1</code> as an argument: an expression whose type is bool.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Static vs dynamic', tag: 'Concept',
        body: `<p><b>Static</b> typing (C, Java, Rust, Mini) checks before the program runs and rejects it outright. <b>Dynamic</b> typing (Python, JavaScript, Ruby) checks each operation <b>as it runs</b>, so a bug only bites if that line actually executes.</p>
               <p>Drag <code>N</code> and run both. The bad line only runs when <code>N &gt; 5</code>.</p>`,
        note: ['Trade-off', 'Dynamic typing is flexible and quick to write. Static typing finds bugs earlier and lets the compiler generate faster code because it knows every type. Python\'s type hints and TypeScript add static checks on top.'],
        scene(api) {
          const st = api.st; const T = [];
          const F = M.frame(api, '', `<div class="fe-row"><span class="slider">N <input type="range" min="0" max="10" value="${st.N}" id="ty-n"><b>${st.N}</b></span><button class="sbtn pri" data-a="run">▶ Run both</button></div>`);
          const draw = () => {
            const k = st.run, N = st.N, bad = N > 5;
            const lanes = [
              { t: 'STATIC · compile, then run', blocks: [{ l: 'type check', c: k >= 1 ? 'bad' : '' }, { l: 'rejected: line 2', c: k >= 2 ? 'bad' : '', hide: k < 2 }] },
              { t: 'DYNAMIC · just run', blocks: [{ l: 'f(' + N + ')', c: k >= 1 ? 'run' : '' }, { l: 'n > 5 ?', c: k >= 2 ? 'run' : '' }, bad ? { l: 'n + true', c: k >= 3 ? 'bad' : '' } : { l: 'return n', c: k >= 3 ? 'ok' : '' }, bad ? { l: 'TypeError!', c: k >= 4 ? 'bad' : '', hide: k < 4 } : { l: 'prints ' + N, c: k >= 4 ? 'ok' : '', hide: k < 4 }] },
            ];
            let s = '';
            lanes.forEach((L, i) => {
              const y = 40 + i * 170;
              s += `<rect class="ty-lane" x="20" y="${y}" width="620" height="130" rx="14"/><text class="fe-s" x="38" y="${y + 24}">${L.t}</text>`;
              L.blocks.forEach((b, j) => { if (b.hide) return; const x = 40 + j * 150; s += `<g class="ty-blk ${b.c} pop"><rect x="${x}" y="${y + 50}" width="130" height="50" rx="10"/><text x="${x + 65}" y="${y + 75}">${esc(b.l)}</text></g>`; if (j) s += `<path class="ty-ar ${k > j ? 'go' : ''}" d="M${x - 18},${y + 75} L${x - 2},${y + 75}"/>`; });
            });
            F.draw(M.SVG(660, 380, s)); api.refresh();
          };
          const run = () => { T.forEach(clearTimeout); T.length = 0; st.run = 0; draw(); for (let i = 1; i <= 4; i++) T.push(setTimeout(() => { st.run = i; draw(); if (i === 4) api.toast(st.N > 5 ? 'Both caught it. Static did so <b>before running</b>.' : 'Dynamic ran fine: the bug is <b>still hiding</b>'); }, i * 550)); };
          F.q('#ty-n').oninput = e => { st.N = +e.target.value; e.target.nextElementSibling.textContent = st.N; st.run = 0; draw(); };
          F.root.addEventListener('click', e => { if (e.target.closest('[data-a]')) run(); });
          api.onLeave(() => T.forEach(clearTimeout)); draw();
        },
        code: st => ({ title: 'Mini (static) vs Python (dynamic)', lines: ['<span class="k">fn</span> f(n: <span class="k">int</span>): <span class="k">int</span> {', '  <span class="k">if</span> (n > <span class="n">5</span>) { <span class="k">return</span> n + <span class="k">true</span>; }  <span class="c">// ✗ compile error</span>', '  <span class="k">return</span> n;', '}', '', '<span class="k">def</span> f(n):', '    <span class="k">if</span> n > <span class="n">5</span>:', '        <span class="k">return</span> n + <span class="s">"!"</span>   <span class="c"># TypeError, but only if run</span>', '    <span class="k">return</span> n'], hl: st.run >= 2 ? (st.N > 5 ? [1, 7] : [1, 8]) : [] }),
        panel: st => ({ title: 'N = ' + st.N, rows: [{ k: 'Static', v: 'rejected at compile time', hl: true }, { k: 'Dynamic', v: st.N > 5 ? 'crashes at run time' : 'runs, bug unnoticed' }], foot: 'Static checkers are <b>conservative</b>: they reject the program even though for N ≤ 5 it would have worked.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Soundness and C\'s surprises', tag: 'Deep dive',
        body: `<p>A type system is <b>sound</b> if a program that type-checks can never hit a type error at run time. Robin Milner's slogan (1978): "well-typed programs cannot go wrong."</p>
               <p>C is not sound, and it also <b>converts types silently</b>. Each card compiles without an error. Guess, then click to reveal.</p>`,
        note: ['Who is sound?', 'Standard ML and (safe) Rust aim for soundness. C and C++ allow unchecked casts. Java\'s arrays need a run-time check (<code>ArrayStoreException</code>). TypeScript is deliberately unsound in places for convenience.'],
        scene(api) {
          const st = api.st;
          api.stage.innerHTML = `<div class="ty-cards">${CS.map((c, i) => `<div class="ty-card" data-c="${i}"><code>${esc(c.e)}</code><span class="q">click to reveal</span></div>`).join('')}</div>`;
          const paint = () => api.stage.querySelectorAll('.ty-card').forEach((el, i) => { const c = CS[i], open = st.cards.includes(i); el.classList.toggle('sel', st.cs === i); el.innerHTML = `<code>${esc(c.e)}</code>` + (open ? `<span class="a">${c.r}</span><span class="w">${i === st.cs ? 'see the panel →' : ''}</span>` : `<span class="q">click to reveal</span>`); });
          api.stage.addEventListener('click', e => { const el = e.target.closest('[data-c]'); if (!el) return; const i = +el.dataset.c; st.cs = i; if (!st.cards.includes(i)) st.cards.push(i); paint(); api.refresh(); if (st.cards.length === CS.length) api.toast('All six compile <b>without a single error</b>'); });
          paint();
        },
        code: st => { const c = CS[st.cs]; return { title: 'gcc -Wall -Wextra surprise.c', lines: c ? ['<span class="k">#include</span> &lt;stdio.h&gt;', '<span class="k">int</span> main(<span class="k">void</span>) {'].concat(c.c.map(l => '  ' + l)).concat(['}']) : ['<span class="c">// pick a card</span>'], hl: c ? c.c.map((_, i) => i + 2) : [] }; },
        panel: st => { const c = CS[st.cs]; return { title: c ? c.e : 'Implicit conversions', rows: c ? [{ k: 'Result', v: c.r, hl: true }] : [{ k: 'Cards revealed', v: st.cards.length + ' / ' + CS.length }], foot: c ? c.why : 'C applies the <b>usual arithmetic conversions</b>: small types are promoted to int, and mixed signed/unsigned operands become unsigned.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The checker proves facts about every node without running anything. Next: what if we leave the annotations out entirely? Click nodes to see their types. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What type does Mini give <code>3 &lt; 4</code>?', o: ['int', 'bool', 'It depends on the values', 'No type'], a: 1, why: '< takes int × int and returns bool, whatever the values are.' },
          { q: 'Which order does the checker annotate an expression in?', o: ['Root first', 'Bottom-up, children before parents', 'Left to right in the text', 'Random'], a: 1, why: 'A parent\'s type depends on its children\'s types.' },
          { q: 'In a dynamically typed language, <code>n + "!"</code> on a rarely-run line…', o: ['Stops compilation', 'Fails only when that line runs', 'Is silently fixed', 'Cannot be written'], a: 1, why: 'Dynamic checks happen at run time, so untested paths keep their bugs.' },
        ],
        scene(api) {
          const st = api.st, prog = M.parse('let ok = 2 * 3 > 4 == true;'), R = check(prog), F = M.frame(api); st.qs = st.qs ?? -1;
          const draw = () => F.draw(M.treeSVG(prog.body[0], { minW: 420, cls: n => 'click ' + (n.id === st.qs ? 'lit' : ''), badge: n => R.T[n.id] ? { t: R.T[n.id], c: tcls(R.T[n.id]) } : null }).svg);
          M.onId(F.view, id => { st.qs = +id; draw(); }); draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Types', sub: 'sets of values', v: 'int, bool' }, { k: 'Checker', sub: 'bottom-up tree walk', v: 'annotate' }, { k: 'Signatures', sub: 'params → return', v: 'at calls' }, { k: 'Static vs dynamic', sub: 'before vs during run', v: 'trade-off' }, { k: 'Soundness', sub: 'C is not', v: 'no surprises' }],
          foot: 'Next up: <b>type inference</b>, letting the compiler work out the types for you.' }),
      },
    ],
  });
})();
