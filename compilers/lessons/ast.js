// Lesson · ast  (Compiler Craft). The MiniFE block is shared by several lessons; each file carries a guarded copy.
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
  css.textContent = `svg .fe-node.ast-nt .bg{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3} svg .fe-node.ast-nt text{fill:var(--ink2);font-weight:600}
    svg .fe-node.cl-expr .bg{fill:var(--panel);stroke:var(--stroke)} svg .fe-node.cl-decl .bg{fill:var(--on-soft);stroke:var(--on)}
    svg .fe-node.ast-tok .bg{fill:var(--on-soft);stroke:var(--on)} svg .fe-node.ast-punct .bg{fill:color-mix(in srgb,var(--bad) 22%,var(--panel));stroke:var(--bad)}
    .ast-print{font:700 17px var(--mono);background:var(--code-bg);color:var(--code-ink);border-radius:10px;padding:8px 14px;white-space:pre;text-align:left;max-width:100%;overflow:auto}
    .ast-print .k{color:#f0a868} .ast-print .n{color:#7fd6c8} .ast-print .c{color:#7d8290} .ast-print i{font-style:normal;color:#ffb52e}
    .ast-cap{font:600 12.5px var(--sans);color:var(--ink2);text-align:center}`;
  document.head.appendChild(css);

  // ---------- concrete parse tree for a tiny arithmetic grammar ----------
  // expr → term (('+'|'-') term)*   term → factor (('*'|'/') factor)*   factor → NUM | NAME | '(' expr ')'
  function cst(src) {
    const T = M.lex(src); let p = 0, nid = 5000;
    const N = (lab, ks, c) => ({ id: nid++, lab, ks, c });
    const leaf = t => N(t.v, [], '(),;'.includes(t.v) ? 'ast-punct' : 'ast-tok');
    const bad = t => { throw new M.MiniError(t.t === 'eof' ? 'expression ended too soon' : `this grammar only knows numbers, names, + - * / and ( ) — found '${t.v}'`, t); };
    function expr() { const k = [term()]; while (T[p].t === '+' || T[p].t === '-') { k.push(leaf(T[p++])); k.push(term()); } return N('expr', k, 'ast-nt'); }
    function term() { const k = [factor()]; while (T[p].t === '*' || T[p].t === '/') { k.push(leaf(T[p++])); k.push(factor()); } return N('term', k, 'ast-nt'); }
    function factor() {
      const t = T[p];
      if (t.t === 'num' || t.t === 'id') { p++; return N('factor', [leaf(t)], 'ast-nt'); }
      if (t.t === '(') { p++; const e = expr(); if (T[p].t !== ')') bad(T[p]); return N('factor', [leaf(t), e, leaf(T[p++])], 'ast-nt'); }
      bad(t);
    }
    const e = expr(); if (T[p].t !== 'eof') bad(T[p]); return e;
  }
  const count = (n, K) => 1 + K(n).reduce((a, c) => a + count(c, K), 0);
  const depth = (n, K) => 1 + Math.max(0, ...K(n).map(c => depth(c, K)));
  // AST as constructor text for the code panel
  function ctor(n, ind = '') {
    const S = v => '<span class="s">"' + esc(v) + '"</span>';
    const leaf = { Num: () => 'Num(<span class="n">' + n.v + '</span>)', Bool: () => 'Bool(<span class="k">' + n.v + '</span>)', Var: () => 'Var(' + S(n.name) + ')', Param: () => 'Param(' + S(n.name) + (n.ann ? ', ' + n.ann : '') + ')' }[n.k];
    if (leaf) return [ind + leaf()];
    const attr = { Let: S(n.name) + (n.ann ? ', ' + n.ann : ''), Assign: S(n.name), Fn: S(n.name), Bin: S(n.op), Call: S(n.name) }[n.k];
    const ks = M.kids(n), lines = [ind + n.k + '(' + (attr ? attr + (ks.length ? ',' : '') : '')];
    ks.forEach((c, i) => { const sub = ctor(c, ind + '  '); if (i < ks.length - 1) sub[sub.length - 1] += ','; lines.push(...sub); });
    lines.push(ind + ')'); return lines;
  }

  // ---------- evaluator data (step 3) ----------
  function evalTrace(ast, env) {
    const order = M.post(ast), vals = {};
    for (const n of order) {
      if (n.k === 'Num' || n.k === 'Bool') vals[n.id] = n.v;
      else if (n.k === 'Var') { if (!(n.name in env)) return { order, vals, err: `unknown variable '${n.name}' (use x or y)` }; vals[n.id] = env[n.name]; }
      else if (n.k === 'Bin') vals[n.id] = M.BINOP[n.op](vals[n.l.id], vals[n.r.id]);
      else if (n.k === 'Call') return { order, vals, err: 'no functions in this toy evaluator' };
    }
    return { order, vals };
  }
  const show = v => typeof v === 'number' && isNaN(v) ? 'NaN' : String(v);

  // ---------- Clang AST (step 5) ----------
  const CL = [
    { l: 'FunctionDecl', d: "<line:1:1, col:34> col:5 f 'int (int)'", t: 'FunctionDecl f', p: -1, why: 'A declaration node. It records the name, the full function <b>type</b> <code>int (int)</code> and the source range it came from.' },
    { l: 'ParmVarDecl', d: "<col:7, col:11> col:11 used y 'int'", t: 'ParmVarDecl y', p: 0, why: 'The parameter. Note the <code>used</code> flag: the AST already knows y is referenced somewhere, handy for "unused parameter" warnings.' },
    { l: 'CompoundStmt', d: '<col:14, col:34>', t: 'CompoundStmt', p: 0, why: 'The <code>{ … }</code> body. The braces themselves are gone; only the list of statements inside is kept.' },
    { l: 'ReturnStmt', d: '<col:16, col:31>', t: 'ReturnStmt', p: 2, why: 'A statement node. Its one child is the expression being returned.' },
    { l: 'BinaryOperator', d: "<col:23, col:31> 'int' '+'", t: "BinaryOp '+'", p: 3, why: 'Every expression node carries its <b>type</b> (<code>int</code>) once semantic analysis has run. Precedence is baked into the shape: + is on top.' },
    { l: 'IntegerLiteral', d: "<col:23> 'int' 2", t: 'IntegerLiteral 2', p: 4, why: 'A leaf: the constant 2, already typed as int.' },
    { l: 'BinaryOperator', d: "<col:27, col:31> 'int' '*'", t: "BinaryOp '*'", p: 4, why: 'The multiplication sits lower in the tree, so it is evaluated first. No parentheses needed in a tree.' },
    { l: 'IntegerLiteral', d: "<col:27> 'int' 3", t: 'IntegerLiteral 3', p: 6, why: 'Another typed constant.' },
    { l: 'ImplicitCastExpr', d: "<col:31> 'int' <LValueToRValue>", t: 'ImplicitCast', p: 6, why: 'A node you never wrote! Clang inserts it to say "load the value stored in y". Real ASTs make hidden semantics explicit.' },
    { l: 'DeclRefExpr', d: "<col:31> 'int' lvalue ParmVar 'y' 'int'", t: "DeclRefExpr 'y'", p: 8, why: 'A use of a name, already <b>resolved</b> to the ParmVarDecl above. That link is what the next lesson, on scopes, builds.' },
  ];
  CL.forEach((c, i) => { c.id = 9000 + i; c.ks = []; if (c.p >= 0) CL[c.p].ks.push(c); });
  function clDump(sel) {
    const pre = [];
    const rec = (c, prefix, last, top) => {
      const tag = top ? '' : prefix + (last ? '`-' : '|-');
      pre.push({ c, s: `${tag}<span class="k">${c.l}</span> <span class="c">${esc(c.d)}</span>` });
      c.ks.forEach((k, i) => rec(k, top ? '' : prefix + (last ? '  ' : '| '), i === c.ks.length - 1, false));
    };
    rec(CL[0], '', true, true);
    return { lines: pre.map(x => x.s), hl: pre.map((x, i) => x.c.id === sel ? i : -1).filter(i => i >= 0) };
  }

  Course.register({
    id: 'ast',
    state: () => ({ ex: '(2 + 3) * y', mode: 'cst', stmt: 'if (x > 3) { print(x); } else { print(0); }', ev: '2 + 3 * y - x', env: { x: 4, y: 5 }, evi: -1, pr: 'let   r=((a)+(b*c))-  (d) ;', prAst: null, full: false, cl: 9004, rc: -1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Parse tree vs AST', tag: 'Concept',
        body: `<p>The parser from the last unit can record <b>every grammar rule</b> it used: a <b>parse tree</b>. It is faithful but bloated, full of <code>expr → term → factor</code> chains and brackets.</p>
               <p>An <b>abstract syntax tree</b> drops the punctuation and keeps only the meaning. The brackets vanish because the tree's <b>shape</b> already says what groups with what. Flip between them.</p>`,
        note: ['Why "abstract"', '<code>(2 + 3) * y</code> and <code>((2+3))*y</code> give the same AST. It abstracts away the exact spelling and keeps the structure.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, `<div class="fe-row"><input class="fe-in" id="ast-e" value="${esc(st.ex)}" spellcheck="false" autocomplete="off"><button class="sbtn ${st.mode === 'cst' ? 'pri' : ''}" data-m="cst">Parse tree</button><button class="sbtn ${st.mode === 'ast' ? 'pri' : ''}" data-m="ast">AST</button></div><div class="fe-err" id="ast-er"></div>`);
          const inp = F.q('#ast-e'), er = F.q('#ast-er');
          const draw = () => {
            st.err = null;
            try {
              if (st.mode === 'cst') { const t = cst(st.ex); st.cn = count(t, n => n.ks); st.an = (() => { const r = M.parseExpr(st.ex); return r.ast ? count(r.ast, M.kids) : 0; })(); F.draw(M.treeSVG(t, { kids: n => n.ks, label: n => n.lab, cls: n => n.c + ' pop', rowH: 48, gap: 8 }).svg); }
              else { const r = M.parseExpr(st.ex); if (r.err) throw r.err; cst(st.ex); st.an = count(r.ast, M.kids); F.draw(M.treeSVG(r.ast, { cls: () => 'pop', rowH: 64, minW: 360 }).svg); }
              er.textContent = ''; inp.classList.remove('bad');
            } catch (e) { if (!(e instanceof M.MiniError)) throw e; st.err = e.message; er.textContent = '✗ ' + e.message; inp.classList.add('bad'); }
            api.refresh();
          };
          inp.oninput = () => { st.ex = inp.value; draw(); };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.mode = b.dataset.m; F.root.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); if (st.mode === 'ast' && st.cn) api.toast(`${st.cn} nodes → <b>${st.an}</b>. Same meaning.`); });
          draw();
        },
        code: st => ({ title: 'The grammar behind the parse tree', lines: ['<span class="c">// one node per rule the parser used</span>', 'expr   → term ((<span class="s">"+"</span> | <span class="s">"-"</span>) term)*', 'term   → factor ((<span class="s">"*"</span> | <span class="s">"/"</span>) factor)*', 'factor → NUMBER | NAME | <span class="s">"("</span> expr <span class="s">")"</span>', '', '<span class="c">// the AST keeps just three kinds of node</span>', 'Num(value)   Var(name)   Bin(op, left, right)'], hl: st.mode === 'cst' ? [1, 2, 3] : [6] }),
        panel: st => ({ title: 'Size comparison', rows: [{ k: 'Parse tree nodes', v: st.err ? '–' : st.cn || '–', hl: st.mode === 'cst' }, { k: 'AST nodes', v: st.err ? '–' : st.an || '–', hl: st.mode === 'ast' }, { k: 'Brackets kept?', v: st.mode === 'cst' ? 'yes' : 'no' }], foot: 'Try <code>((((7))))</code>: a tall tower of rules in the parse tree, one single node in the AST.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Statements become trees', tag: 'Play',
        body: `<p>Whole statements get nodes too. An <code>if</code> node has three children: the <b>condition</b>, the <b>then</b> block and the <b>else</b> block. A <code>let</code> node keeps the name and one child, the value.</p>
               <p>Type any Mini statement and watch the tree grow as you type. Every later stage of the compiler works on this tree, never on the text again.</p>`,
        note: ['Green vs grey', 'Statement nodes (green) <b>do</b> something; expression nodes (white and grey) <b>compute a value</b>. Most languages keep the two kinds separate.'],
        scene(api) {
          const st = api.st;
          const P = { let: 'let x = 2 + 3 * y;', if: 'if (x > 3) { print(x); } else { print(0); }', while: 'while (i < 10) { i = i + 1; }', fn: 'fn add(a: int, b: int): int { return a + b; }' };
          const F = M.frame(api, `<div class="fe-row"><input class="fe-in" id="ast-s" value="${esc(st.stmt)}" spellcheck="false" autocomplete="off" style="max-width:600px"></div><div class="fe-row" style="margin-top:6px">${Object.keys(P).map(k => `<button class="fe-chip" data-p="${k}">${k}</button>`).join('')}</div><div class="fe-err" id="ast-er"></div>`);
          const inp = F.q('#ast-s'), er = F.q('#ast-er');
          let last = '';
          const draw = () => {
            const r = M.tryParse(st.stmt); st.err = r.err ? r.err.message : null;
            if (r.err) { er.textContent = `✗ col ${r.err.col}: ${r.err.message}`; inp.classList.add('bad'); api.refresh(); return; }
            er.textContent = ''; inp.classList.remove('bad'); st.ast = r.ast;
            const sig = JSON.stringify(r.ast, (k, v) => ['id', 'pos', 'col', 'line', 'ncol', 'nline'].includes(k) ? undefined : v);
            if (sig !== last) { F.draw(M.treeSVG(r.ast, { cls: () => 'pop', minW: 560, minH: 330 }).svg); last = sig; }
            api.refresh();
          };
          inp.oninput = () => { st.stmt = inp.value; draw(); };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.stmt = inp.value = P[b.dataset.p]; draw(); });
          draw();
        },
        code: st => { const r = M.tryParse(st.stmt); return { title: 'The AST as data', lines: r.err ? ['<span class="c">// fix the syntax error to see the tree</span>'] : r.ast.body.flatMap(s => ctor(s.k === 'ExprStmt' ? s.expr : s)).slice(0, 18) }; },
        panel: st => { const r = M.tryParse(st.stmt); if (r.err) return { title: 'Syntax error', rows: [{ k: 'Line ' + r.err.line + ', col ' + r.err.col, v: '✗', hl: true }], foot: esc(r.err.message) }; const ks = {}; M.walk(r.ast, n => ks[n.k] = (ks[n.k] || 0) + 1); return { title: 'This tree', rows: [{ k: 'Nodes', v: count(r.ast, M.kids) - 1, hl: true }, { k: 'Depth', v: depth(r.ast, M.kids) - 1 }, { k: 'Node kinds', v: Object.keys(ks).filter(k => k !== 'Program').length }], foot: 'Kinds used: ' + Object.keys(ks).filter(k => k !== 'Program').map(k => `<code>${k}</code>`).join(' ') }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Walking the tree', tag: 'Play',
        body: `<p>To use a tree you <b>walk</b> it: a function visits a node, recursively visits its children, then combines their results. Bottom-up, children first: a <b>post-order</b> walk.</p>
               <p>Here a <b>tree-walking evaluator</b> computes the answer. Step through it and watch values bubble up to the root. Drag the sliders to change x and y.</p>`,
        note: ['The visitor pattern', 'Real compilers write one walker per job: an evaluator, a type checker, a code generator. Each is a "visitor" with one case per node kind. Ruby (before 1.9) once ran this way, and many small scripting languages still do.'],
        scene(api) {
          const st = api.st; let timer = null;
          const F = M.frame(api, `<div class="fe-row"><input class="fe-in" id="ast-v" value="${esc(st.ev)}" spellcheck="false" autocomplete="off" style="max-width:340px"></div><div class="fe-err" id="ast-er"></div>`,
            `<div class="fe-row">${['x', 'y'].map(v => `<span class="slider">${v} <input type="range" min="0" max="9" value="${st.env[v]}" data-v="${v}"><b>${st.env[v]}</b></span>`).join('')}<button class="sbtn pri" data-a="play">▶ Evaluate</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const inp = F.q('#ast-v'), er = F.q('#ast-er');
          const stop = () => { clearInterval(timer); timer = null; };
          const draw = () => {
            const r = M.parseExpr(st.ev);
            if (r.err) { st.tr = null; er.textContent = '✗ ' + r.err.message; api.refresh(); return; }
            const tr = st.tr = evalTrace(r.ast, st.env); st.ast = r.ast;
            er.textContent = tr.err ? '✗ ' + tr.err : '';
            const done = new Set(tr.order.slice(0, st.evi + 1).map(n => n.id)), cur = st.evi >= 0 ? tr.order[st.evi] : null;
            F.draw(M.treeSVG(r.ast, { rowH: 70, minW: 380, cls: n => cur && n.id === cur.id ? 'lit' : done.has(n.id) ? 'done' : '', ecls: (p, c) => cur && c.id === cur.id ? 'lit' : '',
              badge: n => done.has(n.id) && n.id in tr.vals ? { t: '= ' + show(tr.vals[n.id]), c: 'val' } : n.k === 'Var' && n.name in st.env ? { t: n.name + '=' + st.env[n.name], c: 'var' } : null }).svg);
            api.refresh();
          };
          const step = () => { if (!st.tr || st.tr.err) return stop(); if (st.evi >= st.tr.order.length - 1) { stop(); return; } st.evi++; draw(); if (st.evi === st.tr.order.length - 1) { stop(); api.toast(`Root reached: <b>${show(st.tr.vals[st.tr.order[st.evi].id])}</b>`); } };
          inp.oninput = () => { st.ev = inp.value; st.evi = -1; stop(); draw(); };
          F.root.querySelectorAll('[data-v]').forEach(s => s.oninput = () => { st.env[s.dataset.v] = +s.value; s.nextElementSibling.textContent = s.value; draw(); });
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'play') { stop(); if (st.tr && st.evi >= st.tr.order.length - 1) st.evi = -1; draw(); timer = setInterval(step, 650); }
            if (b.dataset.a === 'step') { stop(); step(); }
            if (b.dataset.a === 'reset') { stop(); st.evi = -1; draw(); } });
          api.onLeave(stop);
          st.evi = -1; draw();
        },
        code: st => { const cur = st.tr && st.evi >= 0 ? st.tr.order[st.evi] : null; const k = cur ? cur.k : '';
          return { title: 'A tree-walking evaluator', lines: ['<span class="k">function</span> evaluate(node) {', '  <span class="k">switch</span> (node.kind) {', '    <span class="k">case</span> <span class="s">"Num"</span>: <span class="k">return</span> node.value;', '    <span class="k">case</span> <span class="s">"Var"</span>: <span class="k">return</span> env[node.name];', '    <span class="k">case</span> <span class="s">"Bin"</span>: {', '      <span class="k">const</span> l = evaluate(node.left);   <span class="c">// children first</span>', '      <span class="k">const</span> r = evaluate(node.right);', '      <span class="k">return</span> apply(node.op, l, r);', '    }', '  }', '}'], hl: k === 'Num' || k === 'Bool' ? [2] : k === 'Var' ? [3] : k === 'Bin' ? [7] : [] }; },
        panel: st => { const tr = st.tr, cur = tr && st.evi >= 0 ? tr.order[st.evi] : null; return { title: 'Evaluation', rows: [{ k: 'Visit', v: tr ? `${st.evi + 1} / ${tr.order.length}` : '–' }, { k: 'Node', v: cur ? esc(M.label(cur)) : '–', hl: !!cur }, { k: 'Value', v: cur && cur.id in tr.vals ? show(tr.vals[cur.id]) : '–' }, { k: 'Final answer', v: tr && !tr.err && st.evi === tr.order.length - 1 ? show(tr.vals[tr.order[st.evi].id]) : '?' }], foot: 'Each node is visited exactly once, after its children: that ordering is why <code>3 * y</code> is ready before the <code>+</code> needs it.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Printing it back', tag: 'Play',
        body: `<p>Walk the tree the other way and you get code back: a <b>pretty-printer</b>. It writes brackets <b>only where the tree needs them</b>, using the same precedence rules as the parser.</p>
               <p>Click any operator node to change it. When a <code>+</code> ends up under a <code>*</code>, brackets appear in the output by themselves.</p>`,
        note: ['Real tools', '<code>gofmt</code>, <code>rustfmt</code>, Prettier and <code>clang-format</code> all parse to a tree and print it back. That is why they never change what your program means.'],
        scene(api) {
          const st = api.st;
          const OPS = ['+', '-', '*', '/', '<'];
          const F = M.frame(api, `<div class="fe-row"><input class="fe-in" id="ast-p" value="${esc(st.pr)}" spellcheck="false" autocomplete="off" style="max-width:420px"><button class="sbtn ${st.full ? 'pri' : ''}" id="ast-full">Full brackets</button></div><div class="fe-err" id="ast-er"></div>`,
            `<div class="fe-row"><div class="ast-print" id="ast-out"></div></div><div class="ast-cap">pretty-printed from the tree · click an operator node to change it</div>`);
          const inp = F.q('#ast-p'), er = F.q('#ast-er'), out = F.q('#ast-out');
          let flash = -1;
          const parse = () => { const r = M.tryParse(st.pr); st.prAst = r.ast || null; er.textContent = r.err ? '✗ ' + r.err.message : ''; };
          const draw = () => {
            if (!st.prAst) { api.refresh(); return; }
            F.draw(M.treeSVG(st.prAst, { kids: n => n.k === 'Program' ? n.body.map(s => s.k === 'ExprStmt' ? s.expr : s) : M.kids(n), cls: n => (n.k === 'Bin' ? 'click' : '') + (n.id === flash ? ' lit pop' : ''), rowH: 60, minW: 380 }).svg);
            out.innerHTML = M.pretty(st.prAst, st.full).split('\n').map(M.hlLine).join('\n').replace(/[()]/g, m => `<i>${m}</i>`);
            api.refresh();
          };
          inp.oninput = () => { st.pr = inp.value; parse(); draw(); };
          F.q('#ast-full').onclick = e => { st.full = !st.full; e.target.classList.toggle('pri', st.full); draw(); };
          M.onId(F.view, id => { let hit = null; M.walk(st.prAst, n => { if (n.id === +id && n.k === 'Bin') hit = n; }); if (!hit) return;
            const before = M.pretty(st.prAst).split('(').length; hit.op = OPS[(OPS.indexOf(hit.op) + 1) % OPS.length]; flash = hit.id; draw();
            const after = M.pretty(st.prAst).split('(').length; if (after > before) api.toast('The tree now needs <b>brackets</b> to print correctly'); });
          parse(); draw();
        },
        code: st => ({ title: 'The printer for one node', lines: ['<span class="k">function</span> print(node, parentPrec) {', '  <span class="k">if</span> (node.kind !== <span class="s">"Bin"</span>) <span class="k">return</span> leafText(node);', '  <span class="k">const</span> p = PREC[node.op];      <span class="c">// * / = 3, + - = 2, &lt; = 1</span>', '  <span class="k">let</span> s = print(node.left, p) + <span class="s">" "</span> + node.op + <span class="s">" "</span>', '        + print(node.right, p + <span class="n">1</span>);  <span class="c">// left-assoc</span>', `  <span class="k">return</span> ${st.full ? '<span class="s">"("</span> + s + <span class="s">")"</span>;  <span class="c">// full mode: always</span>' : 'p &lt; parentPrec ? <span class="s">"("</span> + s + <span class="s">")"</span> : s;'}`, '}'], hl: [5] }),
        panel: st => { const txt = st.prAst ? M.pretty(st.prAst, st.full) : ''; return { title: 'Output', rows: [{ k: 'Characters typed', v: st.pr.length }, { k: 'Characters printed', v: txt.length, hl: true }, { k: 'Brackets printed', v: (txt.match(/\(/g) || []).length - (txt.match(/print\(|\w\(/g) || []).length }], foot: 'Input spacing and redundant brackets are gone: they were never in the tree.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'A real AST: Clang', tag: 'Deep dive',
        body: `<p>Production ASTs are richer. Clang, the C/C++ front end of LLVM, has hundreds of node classes in three families: <b>Decl</b>, <b>Stmt</b> and <b>Expr</b>. Each node also stores a <b>source range</b> for error messages, and later a <b>type</b>.</p>
               <p>This is Clang's real tree for <code>return 2 + 3 * y;</code>. Click nodes to see what each one records.</p>`,
        note: ['Try it', '<code>clang -Xclang -ast-dump -fsyntax-only f.c</code> prints this for any file. Expect thousands of lines if you include a header!'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, '', `<div class="ast-cap">int f(int y) { return 2 + 3 * y; } &nbsp;·&nbsp; click a node</div>`);
          const draw = () => { F.draw(M.treeSVG(CL[0], { kids: c => c.ks, label: c => c.t, gap: 10, rowH: 50, cls: c => 'click ' + (c.id === st.cl ? 'lit' : /Decl$/.test(c.l) ? 'cl-decl' : /Expr|Literal|Operator/.test(c.l) ? 'cl-expr' : '') }).svg); api.refresh(); };
          M.onId(F.view, id => { st.cl = +id; draw(); });
          draw();
        },
        code: st => { const d = clDump(st.cl); return { title: 'clang -ast-dump (addresses cut)', lines: d.lines, hl: d.hl }; },
        panel: st => { const c = CL.find(x => x.id === st.cl); return { title: c.l, rows: [{ k: 'Family', v: /Decl$/.test(c.l) ? 'Decl' : /Stmt$/.test(c.l) ? 'Stmt' : 'Expr', hl: true }, { k: 'Children', v: c.ks.length }, { k: 'Source', v: esc(c.d.match(/<[^>]*>/)[0]) }], foot: c.why }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>From now on the compiler lives in the tree. Next it must work out what each <b>name</b> refers to. Click the tree to light up a path to the root. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which of these is in the parse tree but NOT in the AST?', o: ['The + operator', 'The brackets in (a + b) * c', 'The number 2', 'The variable name'], a: 1, why: 'Grouping is shown by the tree\'s shape, so the brackets are dropped.' },
          { q: 'A post-order walk visits a node…', o: ['Before its children', 'After its children', 'Only if it is a leaf', 'Twice'], a: 1, why: 'Children first, then the node: exactly what evaluation needs.' },
          { q: 'Why can a formatter like gofmt never change what code means?', o: ['It only edits comments', 'It prints back the same tree it parsed', 'It runs the tests', 'It uses regular expressions'], a: 1, why: 'Same tree in, same tree out, only the spelling changes.' },
        ],
        scene(api) {
          const st = api.st, ast = M.parse('let r = (a + b) * c;\nif (r > 10) { print(r); }');
          const F = M.frame(api);
          const draw = () => { const path = new Set(); const up = (n, trail) => { if (n.id === st.rc) trail.concat(n).forEach(x => path.add(x.id)); M.kids(n).forEach(c => up(c, trail.concat(n))); }; up(ast, []);
            F.draw(M.treeSVG(ast, { cls: n => 'click ' + (path.has(n.id) ? 'lit' : ''), ecls: (p, c) => path.has(c.id) ? 'lit' : '', minW: 420 }).svg); };
          M.onId(F.view, id => { st.rc = +id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Parse tree', sub: 'every rule, every token', v: 'faithful' }, { k: 'AST', sub: 'shape = meaning', v: 'compact' }, { k: 'Visitor', sub: 'one case per node kind', v: 'walk' }, { k: 'Pretty-printer', sub: 'tree → text', v: 'min brackets' }, { k: 'Clang AST', sub: 'Decl · Stmt · Expr', v: 'typed, located' }],
          foot: 'Next up: <b>names and scopes</b>, linking every use of a variable to its declaration.' }),
      },
    ],
  });
})();
