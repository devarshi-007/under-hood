// Lesson · ssa  (Compiler Craft). The MiniFE block is shared by several lessons; each file carries a guarded copy.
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
  css.textContent = `svg .sa-b .sd{fill:var(--face-l)} svg .sa-b .bg{fill:var(--panel);stroke:var(--stroke);stroke-width:1.6} svg .sa-b .hd{fill:var(--accent-soft)}
    svg .sa-b text{font:600 12.5px var(--mono);fill:var(--ink);white-space:pre} svg .sa-b text.nm{font:800 12px var(--mono);fill:var(--accent-ink)} :root[data-theme=dark] svg .sa-b text.nm{fill:var(--accent)}
    svg .sa-b text.phi{fill:#9a5cd6;font-weight:800} svg .sa-b text.new{animation:mcpop .4s} svg .sa-b text.pa{fill:var(--on);font-weight:800}
    svg .sa-b.on .bg{fill:var(--on-soft);stroke:var(--on);stroke-width:3} svg .sa-b.sel .bg{stroke:var(--accent);stroke-width:3.5}
    svg .sa-b.dom .bg{fill:color-mix(in srgb,#3fa34d 22%,var(--panel));stroke:#3fa34d;stroke-width:2.5} svg .sa-b.df .bg{stroke:#9a5cd6;stroke-width:3;stroke-dasharray:7 4}
    svg .sa-b.click{cursor:pointer} svg .sa-b.click:hover .bg{stroke:var(--accent);stroke-width:2.5}
    svg .sa-e{fill:none;stroke:var(--ink3);stroke-width:2} svg .sa-e.back{stroke:#9a5cd6} svg .sa-e.live{stroke:var(--on);stroke-width:3.5;stroke-dasharray:8 6;animation:flow .5s linear infinite}
    svg .sa-el{font:800 10.5px var(--mono);fill:var(--ink3)}
    svg .sa-tok{fill:var(--on);stroke:var(--stroke);stroke-width:2}
    .sa-two{display:flex;gap:14px;width:100%;height:100%;align-items:stretch} .sa-two>div{flex:1;min-width:0;display:flex}
    .sa-col{font:600 14.5px/1.85 var(--mono);display:flex;flex-direction:column;justify-content:center;gap:2px;padding:6px 10px}
    .sa-col div{padding:0 10px;border-radius:7px;border:1px solid transparent;white-space:pre} .sa-col div.cur{background:var(--on-soft);border-color:var(--on)} .sa-col div.dead{opacity:.3;text-decoration:line-through}
    .sa-col div.fold{animation:mcpop .4s;background:color-mix(in srgb,var(--accent) 14%,transparent)} .sa-col .v{color:#9a5cd6;font-weight:800} .sa-col .c{color:var(--accent);font-weight:800}
    .sa-col h4{margin:0 0 4px;font:800 11px var(--sans);letter-spacing:.12em;color:var(--ink2);text-transform:uppercase}`;
  document.head.appendChild(css);

  const isTemp = v => /^t\d+$/.test(v);
  const isVarName = v => typeof v === 'string' && /^[A-Za-z_]\w*$/.test(v) && v !== 'true' && v !== 'false';

  // ---------- CFG with goto-only blocks folded into their predecessor ----------
  function cfg(src) {
    const ins = M.lower(M.parse(src)); let B = M.blocks(ins).map(b => ({ ...b }));
    for (let k = B.length - 1; k > 0; k--) {
      const b = B[k], p = B[k - 1];
      if (b.start === b.end && ins[b.start].op === 'goto' && b.pred.length === 1 && b.pred[0] === k - 1 && ins[p.end].op === 'if') {
        p.end = b.end; p.succ = p.succ.map(s => s === k ? b.succ[0] : s); b.dead = true;
      }
    }
    const keep = B.filter(b => !b.dead), idx = new Map(keep.map((b, i) => [b.i, i]));
    keep.forEach((b, i) => { b.succ = b.succ.map(s => idx.get(s)); b.i = i; b.pred = []; });
    keep.forEach(b => b.succ.forEach(s => keep[s].pred.push(b.i)));
    keep.forEach((b, i) => { b.name = ins[b.start].op === 'label' ? ins[b.start].L : i === 0 ? 'entry' : 'B' + i; b.body = ins.slice(b.start, b.end + 1).filter(x => x.op !== 'label'); });
    return { ins, B: keep };
  }
  // dominators, immediate dominators, dominance frontiers
  function dominance(B) {
    const n = B.length, all = () => new Set(B.map(b => b.i));
    const dom = B.map((b, i) => i === 0 ? new Set([0]) : all());
    let ch = true; while (ch) { ch = false; for (let i = 1; i < n; i++) { const ps = B[i].pred.map(p => dom[p]); const nd = new Set([i]); if (ps.length) [...ps[0]].forEach(x => { if (ps.every(s => s.has(x))) nd.add(x); }); if (nd.size !== dom[i].size) { dom[i] = nd; ch = true; } } }
    const idom = dom.map((d, i) => i === 0 ? -1 : [...d].filter(x => x !== i).sort((a, b) => dom[b].size - dom[a].size)[0]);
    const df = B.map(() => new Set());
    B.forEach((b, i) => { if (b.pred.length >= 2) b.pred.forEach(p => { let r = p; while (r !== idom[i] && r >= 0) { df[r].add(i); r = idom[r]; } }); });
    return { dom, idom, df };
  }
  // SSA: phi placement on dominance frontiers + renaming over the dominator tree
  function toSSA(G) {
    const { B } = G, D = dominance(B);
    const defs = {}; B.forEach(b => b.body.forEach(x => { if (x.d && !isTemp(x.d)) (defs[x.d] = defs[x.d] || new Set()).add(b.i); }));
    const phis = B.map(() => []);
    Object.entries(defs).forEach(([v, bs]) => { const work = [...bs], has = new Set(); while (work.length) { const b = work.pop(); D.df[b].forEach(f => { if (!has.has(f)) { has.add(f); phis[f].push({ op: 'phi', v, d: v, args: B[f].pred.map(() => '?') }); if (!bs.has(f)) work.push(f); } }); } });
    const cnt = {}, stk = {}, events = [];
    const top = v => (stk[v] && stk[v].length ? stk[v][stk[v].length - 1] : v);
    const fresh = v => { cnt[v] = (cnt[v] || 0) + 1; const nm = v + cnt[v]; (stk[v] = stk[v] || []).push(nm); return nm; };
    const out = B.map(() => []);
    const kids = B.map(() => []); D.idom.forEach((p, i) => { if (p >= 0) kids[p].push(i); });
    const use = a => isVarName(a) && !isTemp(a) && defs[a] ? top(a) : a;
    (function walk(b) {
      const pushed = [];
      phis[b].forEach(ph => { ph.d = fresh(ph.v); pushed.push(ph.v); out[b].push(ph); events.push({ b, k: out[b].length - 1, kind: 'phi' }); });
      B[b].body.forEach(x => {
        const y = { ...x };
        if (y.op === 'bin') { y.a = use(y.a); y.b = use(y.b); } if (y.op === 'copy' || y.op === 'print' || y.op === 'ret' || y.op === 'if') y.a = use(y.a);
        if (y.op === 'call') y.args = y.args.map(use);
        if (y.d && !isTemp(y.d)) { y.d = fresh(y.d); pushed.push(x.d); }
        out[b].push(y); events.push({ b, k: out[b].length - 1, kind: 'ins' });
      });
      B[b].succ.forEach(s => { const j = B[s].pred.indexOf(b); phis[s].forEach(ph => { ph.args[j] = top(ph.v); }); events.push({ b: s, kind: 'arg', from: b }); });
      kids[b].forEach(walk);
      pushed.forEach(v => stk[v].pop());
    })(0);
    return { out, D, events, phis };
  }
  const text = x => x.op === 'phi' ? `${x.d} = φ(${x.args.join(', ')})` : M.insText(x);

  // ---------- layout & drawing ----------
  function layout(B) {
    const state = B.map(() => 0), back = new Set();
    (function dfs(i) { state[i] = 1; B[i].succ.forEach(s => { if (state[s] === 1) back.add(i + '>' + s); else if (!state[s]) dfs(s); }); state[i] = 2; })(0);
    const layer = B.map(() => 0); let ch = true;
    while (ch) { ch = false; B.forEach(b => b.succ.forEach(s => { if (!back.has(b.i + '>' + s) && layer[s] < layer[b.i] + 1) { layer[s] = layer[b.i] + 1; ch = true; } })); }
    return { layer, back };
  }
  function cfgSVG(G, o = {}) {
    const B = G.B, { layer, back } = layout(B), lines = o.lines || (b => b.body.map(x => ({ t: M.insText(x) })));
    const LW = 9 * 7.6, lh = 17, bw = i => Math.max(130, 22 + Math.max(...lines(B[i]).map(l => l.t.length), B[i].name.length + 2) * 7.6), bh = i => 30 + Math.max(1, lines(B[i]).length) * lh;
    const nl = Math.max(...layer) + 1, rows = Array.from({ length: nl }, (_, L) => B.filter(b => layer[b.i] === L).map(b => b.i));
    const pos = []; let y = 14;
    rows.forEach(r => { const tw = r.reduce((a, i) => a + bw(i), 0) + (r.length - 1) * 40; let x = -tw / 2; r.forEach(i => { pos[i] = { x, y, w: bw(i), h: bh(i) }; x += bw(i) + 40; }); y += Math.max(...r.map(bh)) + 46; });
    let e = '', bx = '';
    B.forEach(b => b.succ.forEach((s, k) => {
      const a = pos[b.i], c = pos[s], isB = back.has(b.i + '>' + s), live = o.edge && o.edge[0] === b.i && o.edge[1] === s;
      const lab = b.succ.length === 2 ? (k === 0 ? 'T' : 'F') : '';
      if (isB) { const xr = Math.max(a.x + a.w, c.x + c.w) + 26; e += `<path class="sa-e back ${live ? 'live' : ''}" d="M${a.x + a.w},${a.y + a.h - 12} C${xr},${a.y + a.h} ${xr},${c.y} ${c.x + c.w},${c.y + 14}" marker-end="url(#sam${live ? 'on' : 'b'})"/>`; }
      else { const x1 = a.x + a.w / 2 + (b.succ.length === 2 ? (k ? 20 : -20) : 0), y1 = a.y + a.h + 4, x2 = c.x + c.w / 2, y2 = c.y - 2; e += `<path class="sa-e ${live ? 'live' : ''}" d="M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}" marker-end="url(#sam${live ? 'on' : ''})"/>`; if (lab) e += `<text class="sa-el" x="${x1 + (k ? 6 : -14)}" y="${y1 + 14}">${lab}</text>`; }
    }));
    B.forEach(b => {
      const p = pos[b.i], cls = o.cls ? o.cls(b.i) || '' : '';
      bx += `<g class="sa-b ${cls}" data-id="${b.i}"><rect class="sd" x="${p.x}" y="${p.y + 4}" width="${p.w}" height="${p.h}" rx="9"/><rect class="bg" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="9"/><path class="hd" d="M${p.x + 1},${p.y + 22} V${p.y + 9} Q${p.x + 1},${p.y + 1} ${p.x + 9},${p.y + 1} H${p.x + p.w - 9} Q${p.x + p.w - 1},${p.y + 1} ${p.x + p.w - 1},${p.y + 9} V${p.y + 22} Z"/><text class="nm" x="${p.x + 10}" y="${p.y + 16}">${esc(b.name)}${o.tag ? o.tag(b.i) : ''}</text>`;
      lines(b).forEach((l, j) => bx += `<text class="${l.c || ''}" x="${p.x + 12}" y="${p.y + 38 + j * lh}">${l.h || esc(l.t)}</text>`);
      bx += `</g>`;
    });
    if (o.token != null && pos[o.token]) { const p = pos[o.token]; bx += `<circle class="sa-tok" cx="${p.x + p.w - 12}" cy="${p.y + 12}" r="8"/>`; }
    const minX = Math.min(...pos.map(p => p.x)) - 30, maxX = Math.max(...pos.map(p => p.x + p.w)) + 60;
    const defs = `<defs>${[['', 'var(--ink3)'], ['b', '#9a5cd6'], ['on', 'var(--on)']].map(([k, c]) => `<marker id="sam${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('')}</defs>`;
    return M.SVG(Math.max(maxX - minX, o.minW || 0), y - 20, defs + e + bx, Math.min(minX, -(o.minW || 0) / 2), 0);
  }

  // ---------- executing (original IR or SSA) block by block ----------
  function runBlocks(G, S) {
    // returns list of frames: {b, from, env}
    const frames = [], env = {}; let b = 0, from = -1, guard = 0;
    const val = a => /^-?\d+$/.test(a) ? +a : a === 'true' ? true : a === 'false' ? false : env[a];
    const labelBlock = L => G.B.findIndex(x => G.ins[x.start].op === 'label' && G.ins[x.start].L === L);
    while (b >= 0 && guard++ < 60) {
      const body = S ? S.out[b] : G.B[b].body;
      const phiVals = body.filter(x => x.op === 'phi').map(x => [x.d, val(x.args[G.B[b].pred.indexOf(from)])]);
      phiVals.forEach(([d, v]) => env[d] = v);
      let next = G.B[b].succ.length === 1 ? G.B[b].succ[0] : -1, jumped = false;
      body.forEach(x => {
        if (jumped) return;
        if (x.op === 'bin') env[x.d] = M.BINOP[x.o](val(x.a), val(x.b)); if (x.op === 'copy') env[x.d] = val(x.a);
        if (x.op === 'print') env.__out = (env.__out || []).concat(val(x.a));
        if (x.op === 'if' && val(x.a)) { next = labelBlock(x.L); jumped = true; }
        if (x.op === 'goto') { next = labelBlock(x.L); jumped = true; }
      });
      if (!jumped && G.B[b].succ.length === 2) next = G.B[b].succ[1];
      frames.push({ b, from, env: { ...env } });
      if (!G.B[b].succ.length) break;
      from = b; b = next;
    }
    return frames;
  }

  const IFP = a => `let a = ${a};\nlet x = 1;\nif (a > 0) { x = 2; } else { x = 3; }\nprint(x);`;
  const LOOP = 'let i = 0;\nlet s = 0;\nwhile (i < 3) {\n  s = s + i;\n  i = i + 1;\n}\nprint(s);';
  const NEST = 'let i = 0;\nlet s = 0;\nwhile (i < 5) {\n  if (i > 2) { s = s + i; }\n  i = i + 1;\n}\nprint(s);';
  const PROGS = { 'if / else': IFP(5), loop: LOOP, nested: NEST };
  const STRAIGHT = 'let x = 1;\nlet y = x + 2;\nx = y * 3;\nx = x + y;\ny = x - 1;\nprint(x);';
  // straight-line renaming
  function renameStraight(src) {
    const r = M.tryParse(src); if (r.err) return { err: r.err };
    if (r.ast.body.some(s => !['Let', 'Assign', 'Print', 'ExprStmt'].includes(s.k))) return { err: { message: 'only let, assignment and print here (no if/while)' } };
    const cnt = {}, cur = {}, rows = [];
    const ren = n => n.k === 'Var' ? { ...n, name: cur[n.name] || n.name + '0' } : n.k === 'Bin' ? { ...n, l: ren(n.l), r: ren(n.r) } : n.k === 'Call' ? { ...n, args: n.args.map(ren) } : n;
    r.ast.body.forEach(s => {
      const before = M.pretty(s).trim();
      if (s.k === 'Let' || s.k === 'Assign') { const e = ren(s.k === 'Let' ? s.init : s.value), nm = s.name; cnt[nm] = (cnt[nm] || 0) + 1; cur[nm] = nm + cnt[nm]; rows.push({ before, after: `${cur[nm]} = ${M.pexpr(e)}`, def: cur[nm] }); }
      else if (s.k === 'Print') rows.push({ before, after: `print(${M.pexpr(ren(s.arg))})` });
      else rows.push({ before, after: M.pexpr(ren(s.expr)) });
    });
    return { rows, cnt };
  }
  const hiV = s => esc(s).replace(/\b([a-z_]\w*?)(\d+)\b/g, '<span class="v">$1$2</span>');

  // ---------- step 6: constant folding on SSA ----------
  const OPT0 = [{ d: 'a1', e: ['4'] }, { d: 'b1', e: ['a1', '*', '2'] }, { d: 'c1', e: ['b1', '+', '1'] }, { d: 'd1', e: ['a1', '+', 'c1'] }, { d: null, e: ['print', 'c1'] }];
  function optState(k) {
    // k steps of: fold one definition (in order); after all folds, DCE
    const rows = OPT0.map(r => ({ ...r, e: r.e.slice() })), consts = {}, log = [];
    let s = 0;
    for (const r of rows) {
      if (s >= k) break;
      if (!r.d) { const v = r.e[1]; if (v in consts) { r.e[1] = String(consts[v]); r.fold = true; log.push(`print uses ${v} = ${consts[v]}`); s++; } continue; }
      const ops = r.e.map(t => (t in consts ? String(consts[t]) : t));
      if (r.e.length === 3) { const a = +ops[0], b = +ops[2]; if (!isNaN(a) && !isNaN(b)) { const v = M.BINOP[ops[1]](a, b); r.e = [String(v)]; consts[r.d] = v; r.fold = true; log.push(`${r.d} = ${ops.join(' ')} = ${v}`); } }
      else { consts[r.d] = +r.e[0]; log.push(`${r.d} is the constant ${r.e[0]}`); r.fold = true; }
      s++;
    }
    const done = s >= OPT0.length;
    if (k > OPT0.length) { const used = new Set(); rows.forEach(r => r.e.forEach(t => used.add(t))); rows.forEach(r => { if (r.d && !used.has(r.d)) r.dead = true; }); log.push('dead code: no uses left'); }
    return { rows, log, done };
  }

  Course.register({
    id: 'ssa',
    state: () => ({ pk: 'if / else', a: 5, fi: -1, sel: -1, str: STRAIGHT, si: 99, ev3: 0, a3: 5, f3: -1, ev4: 0, f4: -1, dsel: 3, ok: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The control-flow graph', tag: 'Concept',
        body: `<p>Take the basic blocks from last lesson and draw an <b>edge</b> wherever control can flow from one block to the next. That is the <b>control-flow graph</b> (CFG). A conditional jump gives two edges, T and F; a loop shows up as an edge pointing back up (purple).</p>
               <p>Pick a program and press Run to watch execution travel the graph.</p>`,
        note: ['Tidied', 'The lone <code>goto</code> after each <code>if</code> is folded into the block above, so a block can end in a two-way branch, exactly like LLVM\'s <code>br i1 %c, label %T, label %F</code>.'],
        scene(api) {
          const st = api.st; let timer = null;
          const F = M.frame(api, `<div class="fe-row">${Object.keys(PROGS).map(k => `<button class="fe-chip ${st.pk === k ? 'on' : ''}" data-p="${k}">${k}</button>`).join('')}</div>`, `<div class="fe-row"><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const stop = () => { clearInterval(timer); timer = null; };
          const draw = () => {
            const G = st.G1 = cfg(PROGS[st.pk]), fr = st.frames1 = st.frames1 || runBlocks(G), f = fr[st.fi];
            F.draw(cfgSVG(G, { cls: i => 'click ' + (f && f.b === i ? 'on' : st.sel === i ? 'sel' : ''), token: f ? f.b : null, edge: f && f.from >= 0 ? [f.from, f.b] : null, minW: 420 }));
            api.refresh();
          };
          const step = () => { if (st.fi >= st.frames1.length - 1) { stop(); api.toast(`Visited <b>${st.frames1.length}</b> blocks · output ${(st.frames1[st.frames1.length - 1].env.__out || []).join(' ')}`); return; } st.fi++; draw(); };
          F.root.addEventListener('click', e => {
            const p = e.target.closest('[data-p]'); if (p) { stop(); st.pk = p.dataset.p; st.fi = -1; st.sel = -1; st.frames1 = null; F.root.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === p)); draw(); return; }
            const b = e.target.closest('[data-a]'); if (b) { stop(); if (b.dataset.a === 'run') { st.fi = -1; timer = setInterval(step, 650); } else { st.fi = -1; draw(); } return; }
            const g = e.target.closest('[data-id]'); if (g) { st.sel = +g.dataset.id; draw(); }
          });
          api.onLeave(stop); st.frames1 = null; st.fi = -1; draw();
        },
        code: st => { const G = st.G1; if (!G) return { title: 'IR' }; const b = G.B[st.sel >= 0 ? st.sel : st.fi >= 0 && st.frames1 ? st.frames1[st.fi].b : -1]; return { title: 'The IR behind the graph', lines: G.ins.map(x => (x.op === 'label' ? '<span class="k">' + esc(M.insText(x)) + '</span>' : '  ' + esc(M.insText(x)))), hl: b ? Array.from({ length: b.end - b.start + 1 }, (_, j) => b.start + j) : [] }; },
        panel: st => { const G = st.G1; if (!G) return { title: 'CFG' }; const edges = G.B.reduce((a, b) => a + b.succ.length, 0), back = [...layout(G.B).back].length; return { title: 'This CFG', rows: [{ k: 'Blocks (nodes)', v: G.B.length }, { k: 'Edges', v: edges }, { k: 'Back edges (loops)', v: back, hl: back > 0 }], foot: 'Click a block to see its instructions in the IR.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'One name, one assignment', tag: 'Concept',
        body: `<p>In <b>static single assignment</b> form (SSA), every variable is assigned <b>exactly once</b>. Each new assignment to <code>x</code> creates a new version: x1, x2, x3… and every use refers to the version that reaches it.</p>
               <p>For straight-line code that is just renaming. Edit the code and watch the versions appear.</p>`,
        note: ['Why bother?', 'Now "which assignment does this use see?" has a one-word answer, written in the name itself. No analysis needed.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, '', `<div class="fe-err" id="sa-e"></div>`);
          F.view.innerHTML = `<div class="sa-two"><div><textarea class="fe-ta" id="sa-ta" spellcheck="false" style="width:100%;font-size:14px;line-height:1.85">${esc(st.str)}</textarea></div><div class="sa-col" id="sa-o"></div></div>`;
          const ta = F.q('#sa-ta'), o = F.q('#sa-o'), er = F.q('#sa-e');
          const draw = () => {
            const R = st.R2 = renameStraight(st.str);
            if (R.err) { er.textContent = R.err.message; api.refresh(); return; } er.textContent = '';
            o.innerHTML = '<h4>SSA form</h4>' + R.rows.map(r => `<div>${hiV(r.after)}</div>`).join(''); api.refresh();
          };
          ta.oninput = () => { st.str = ta.value; draw(); }; draw();
        },
        code: st => { const R = st.R2; if (!R || R.err) return { title: 'SSA' }; return { title: 'Each name defined once', lines: R.rows.filter(r => r.def).map(r => `<span class="n">${r.def}</span>  ← defined here, never again`) }; },
        panel: st => { const R = st.R2; return { title: 'Versions', rows: R && !R.err ? Object.entries(R.cnt).map(([v, n]) => ({ k: v, v: n + ' version' + (n > 1 ? 's' : ''), hl: n > 1 })) : [], foot: 'A use before any assignment would be version 0, an "undefined" value.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'φ at the join', tag: 'Play',
        body: `<p>Branches break simple renaming. After the if/else, is <code>x</code> x2 or x3? It depends on which way we came. SSA inserts a <b>φ-function</b> (phi) at the join: <code>x4 = φ(x2, x3)</code> means "x2 if we arrived from the first predecessor, x3 if from the second".</p>
               <p>Step through the conversion, then run it with different values of <code>a</code>.</p>`,
        note: ['Not a real instruction', 'No CPU has a φ instruction. It is bookkeeping that later passes turn into copies at the end of each predecessor block, or that register allocation simply makes disappear.'],
        scene(api) { ssaScene(api, 'if'); },
        code: st => ({ title: 'Converting to SSA', lines: ['1. for each variable v assigned in several blocks:', '     put  v = φ(…)  at its dominance frontier', '2. walk the dominator tree, keeping a stack per variable:', '     each definition → push a fresh name v1, v2, …', '     each use        → rename to the top of the stack', '     each φ argument → name on top when leaving that predecessor'], hl: st.k3 === 'phi' ? [0, 1] : st.k3 === 'ins' ? [2, 3, 4] : st.k3 === 'arg' ? [5] : [] }),
        panel: st => ssaPanel(st, 3),
      },
      // 4 ─────────────────────────────
      {
        title: 'φ in loops', tag: 'Play',
        body: `<p>Loops need φs too, at the <b>loop header</b>. On the first arrival <code>i</code> comes from before the loop (i1); on every later trip it comes round the back edge (i3). So: <code>i2 = φ(i1, i3)</code>.</p>
               <p>Convert, then run and watch the φ pick its left argument once and its right argument after that.</p>`,
        note: ['Real LLVM', 'The code panel shows this loop in LLVM IR. Its <code>phi</code> lists each value with the block it comes from: <code>[ 0, %entry ], [ %i.next, %body ]</code>.'],
        scene(api) { ssaScene(api, 'loop'); },
        code: () => ({ title: 'The same loop in LLVM IR (hand-tidied)', lines: ['<span class="k">define</span> i32 @sum3() {', '<span class="c">entry:</span>', '  <span class="k">br label</span> %loop', '<span class="c">loop:</span>', '  %i = <span class="k">phi</span> i32 [ 0, %entry ], [ %i.next, %body ]', '  %s = <span class="k">phi</span> i32 [ 0, %entry ], [ %s.next, %body ]', '  %c = <span class="k">icmp</span> slt i32 %i, 3', '  <span class="k">br</span> i1 %c, <span class="k">label</span> %body, <span class="k">label</span> %exit', '<span class="c">body:</span>', '  %s.next = <span class="k">add</span> i32 %s, %i', '  %i.next = <span class="k">add</span> i32 %i, 1', '  <span class="k">br label</span> %loop', '<span class="c">exit:</span>', '  <span class="k">ret</span> i32 %s', '}'], hl: [4, 5] }),
        panel: st => ssaPanel(st, 4),
      },
      // 5 ─────────────────────────────
      {
        title: 'Dominators', tag: 'Deep dive',
        body: `<p>Block A <b>dominates</b> B if <b>every</b> path from entry to B passes through A. The <b>dominance frontier</b> of A is where A's dominance stops: the first blocks reachable from A that A does not dominate.</p>
               <p>That frontier is exactly where φs go (Cytron et al., 1991). Click a block: green blocks dominate it, purple dashed ones are its frontier.</p>`,
        note: ['How it is computed', 'Here with the classic iterative rule dom(n) = {n} ∪ ⋂ dom(preds). LLVM and GCC use faster algorithms (Lengauer–Tarjan style), but the answer is the same.'],
        scene(api) {
          const st = api.st, G = cfg(NEST), D = dominance(G.B), F = M.frame(api); st.G5 = G; st.D5 = D;
          const draw = () => { const s = st.dsel; F.draw(cfgSVG(G, { cls: i => 'click ' + (i === s ? 'sel on' : D.dom[s].has(i) ? 'dom' : '') + (D.df[s].has(i) ? ' df' : ''), minW: 420 })); api.refresh(); };
          M.onId(F.view, id => { st.dsel = +id; draw(); }); draw();
        },
        code: st => { const G = st.G5, D = st.D5; if (!G) return { title: '' }; return { title: 'Dominator tree', lines: G.B.map((b, i) => `${b.name.padEnd(6, ' ')} idom: ${D.idom[i] >= 0 ? G.B[D.idom[i]].name : '—'}${D.df[i].size ? '   DF: {' + [...D.df[i]].map(j => G.B[j].name).join(', ') + '}' : ''}`), hl: [st.dsel] }; },
        panel: st => { const G = st.G5, D = st.D5; if (!G) return { title: '' }; const s = st.dsel; return { title: 'Block ' + G.B[s].name, rows: [{ k: 'Dominated by', v: [...D.dom[s]].sort((a, b) => a - b).map(i => G.B[i].name).join(', ') }, { k: 'Immediate dominator', v: D.idom[s] >= 0 ? G.B[D.idom[s]].name : '—' }, { k: 'Dominance frontier', v: [...D.df[s]].map(i => G.B[i].name).join(', ') || '∅', hl: true }], foot: 'A variable assigned in this block needs a φ in every block of its frontier.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Why SSA makes optimising easy', tag: 'Big idea',
        body: `<p>In SSA each name has <b>one</b> definition, so a fact about <code>a1</code> is true <b>everywhere</b> a1 is used. If a1 = 4, every use of a1 can become 4: <b>constant propagation</b> is one pass along the def-use links. A definition with no uses left is <b>dead code</b>.</p>
               <p>Step the optimiser and watch the program collapse.</p>`,
        note: ['History', 'SSA came out of IBM research in the late 1980s (Rosen, Wegman, Zadeck; Cytron and colleagues). GCC switched to an SSA middle end (Tree SSA) in version 4.0, 2005; LLVM IR has been SSA from the start.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, '', `<div class="fe-row"><button class="sbtn pri" data-a="step">Optimise one step ▸</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const draw = () => {
            const O = st.O6 = optState(st.ok);
            const fmt = r => r.d ? `${r.d} = ${r.e.join(' ')}` : `print(${r.e[1]})`;
            const orig = OPT0.map(r => r.d ? `${r.d} = ${r.e.join(' ')}` : `print(${r.e[1]})`);
            F.view.innerHTML = `<div class="sa-two"><div class="sa-col"><h4>SSA in</h4>${orig.map(l => `<div>${hiV(l)}</div>`).join('')}</div><div class="sa-col"><h4>after ${st.ok} step${st.ok === 1 ? '' : 's'}</h4>${O.rows.map((r, i) => `<div class="${r.dead ? 'dead' : ''} ${r.fold && i === Math.min(st.ok, OPT0.length) - 1 && st.ok <= OPT0.length ? 'fold cur' : ''}">${hiV(fmt(r)).replace(/= (\d+)$/, '= <span class="c">$1</span>')}</div>`).join('')}</div></div>`;
            api.refresh();
          };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'step' && st.ok <= OPT0.length) { st.ok++; if (st.ok === OPT0.length + 1) api.toast('Just <b>print(9)</b> is left doing real work'); } if (b.dataset.a === 'reset') st.ok = 0; draw(); });
          draw();
        },
        code: st => { const O = st.O6; return { title: 'Optimiser log', lines: O && O.log.length ? O.log.map(l => esc(l)) : ['<span class="c">// press "Optimise one step"</span>'], hl: O && O.log.length ? [O.log.length - 1] : [] }; },
        panel: st => { const O = st.O6; return { title: 'Program size', rows: [{ k: 'Instructions', v: O ? O.rows.filter(r => !r.dead).length : 5 }, { k: 'Constants found', v: O ? O.rows.filter(r => r.d && /^\d+$/.test(r.e.join(''))).length : 0, hl: true }, { k: 'Dead definitions', v: O ? O.rows.filter(r => r.dead).length : 0 }], foot: 'Without SSA, the optimiser would first have to prove that no other assignment to <code>a</code> could reach each use.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Our IR is now a graph of blocks in SSA form, the shape LLVM and GCC optimise. Next: the classic optimisations themselves. Click blocks to explore. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'In SSA form, how many times is each variable assigned (in the program text)?', o: ['At most once', 'Exactly once', 'Once per loop iteration', 'Any number of times'], a: 1, why: 'Single assignment: each name has exactly one definition.' },
          { q: 'Where are φ-functions placed?', o: ['At the start of the program', 'At join points, on the dominance frontier of definitions', 'After every assignment', 'Only inside loops'], a: 1, why: 'Where two or more paths with different versions meet.' },
          { q: 'In <code>i2 = φ(i1, i3)</code> at a loop header, which argument is used on the first iteration?', o: ['i1, from before the loop', 'i3, from the back edge', 'Both, added together', 'Neither'], a: 0, why: 'The first arrival comes from the entry edge; later ones from the back edge.' },
        ],
        scene(api) {
          const st = api.st, G = cfg(LOOP), S = toSSA(G), F = M.frame(api); st.qb = st.qb ?? 1;
          const draw = () => F.draw(cfgSVG(G, { lines: b => S.out[b.i].map(x => ({ t: text(x), c: x.op === 'phi' ? 'phi' : '' })), cls: i => 'click ' + (i === st.qb ? 'sel' : ''), minW: 380 }));
          M.onId(F.view, id => { st.qb = +id; draw(); }); draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'CFG', sub: 'blocks + edges', v: 'graph' }, { k: 'SSA', sub: 'one definition per name', v: 'x1, x2' }, { k: 'φ-functions', sub: 'merge at joins', v: 'φ(x1, x2)' }, { k: 'Dominators', sub: 'frontier = φ spots', v: 'Cytron 1991' }, { k: 'Payoff', sub: 'easy optimisation', v: 'const prop, DCE' }],
          foot: 'Next up: <b>classic optimisations</b> that run on exactly this form.' }),
      },
    ],
  });

  // shared scene for steps 3 and 4: convert step by step, then run
  function ssaScene(api, which) {
    const st = api.st, key = which === 'if' ? 3 : 4; let timer = null;
    const src = () => which === 'if' ? IFP(st.a3) : LOOP;
    const F = M.frame(api, '', `<div class="fe-row">${which === 'if' ? `<span class="slider">a <input type="range" min="-3" max="5" value="${st.a3}" id="sa-a"><b>${st.a3}</b></span>` : ''}<button class="sbtn pri" data-a="conv">Convert ▸</button><button class="sbtn" data-a="all">All</button><button class="sbtn" data-a="run">▶ Run</button><button class="sbtn" data-a="reset">Reset</button></div>`);
    const stop = () => { clearInterval(timer); timer = null; };
    const draw = () => {
      const G = cfg(src()), S = toSSA(G), ev = st['ev' + key], shown = new Set(S.events.slice(0, ev).filter(e => e.kind !== 'arg').map(e => e.b + ':' + e.k));
      const argsDone = new Set(S.events.slice(0, ev).filter(e => e.kind === 'arg').map(e => e.b + '<' + e.from));
      const fr = st['fr' + key] = st['fr' + key] || runBlocks(G, S), f = st['f' + key] >= 0 ? fr[st['f' + key]] : null;
      const last = S.events[ev - 1]; st['k' + key] = last ? last.kind : '';
      st['S' + key] = S; st['G' + key] = G;
      const lines = b => S.out[b.i].map((x, k) => {
        const on = shown.has(b.i + ':' + k);
        if (x.op === 'phi') { if (!on) return null; const args = x.args.map((a, j) => { const done = argsDone.has(b.i + '<' + G.B[b.i].pred[j]); const pick = f && f.b === b.i && G.B[b.i].pred[j] === f.from; return pick ? `<tspan class="pa">${done ? a : '?'}</tspan>` : (done ? a : '?'); }); return { t: text(x), h: `<tspan>${esc(x.d)} = φ(</tspan>${args.join(', ')})`, c: 'phi' + (!f && last && last.b === b.i && last.k === k ? ' new' : '') }; }
        return { t: on ? text(x) : M.insText(b.body[k - S.out[b.i].filter(y => y.op === 'phi').length]), c: on && !f && last && last.b === b.i && last.k === k ? 'pa new' : '' };
      }).filter(Boolean);
      F.draw(cfgSVG(G, { lines, cls: i => (f && f.b === i ? 'on' : ''), token: f ? f.b : null, edge: f && f.from >= 0 ? [f.from, f.b] : null, minW: 400 }));
      api.refresh();
    };
    const total = () => toSSA(cfg(src())).events.length;
    F.root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; stop();
      if (a === 'conv') { if (st['ev' + key] < total()) st['ev' + key]++; const S = toSSA(cfg(src())), ev = S.events[st['ev' + key] - 1]; if (ev && ev.kind === 'phi') api.toast('A <b>φ</b> appears at the join'); if (st['ev' + key] === total()) api.toast('Every variable now has exactly <b>one</b> definition'); draw(); }
      if (a === 'all') { st['ev' + key] = total(); draw(); }
      if (a === 'run') { st['ev' + key] = total(); st['f' + key] = -1; st['fr' + key] = null; draw(); timer = setInterval(() => { const fr = st['fr' + key]; if (st['f' + key] >= fr.length - 1) { stop(); api.toast('Output: <b>' + (fr[fr.length - 1].env.__out || []).join(' ') + '</b>'); return; } st['f' + key]++; draw(); }, 750); }
      if (a === 'reset') { st['ev' + key] = 0; st['f' + key] = -1; st['fr' + key] = null; draw(); } });
    const sl = F.q('#sa-a'); if (sl) sl.oninput = () => { stop(); st.a3 = +sl.value; sl.nextElementSibling.textContent = sl.value; st.f3 = -1; st.fr3 = null; draw(); };
    api.onLeave(stop); st['fr' + key] = null; st['f' + key] = -1; draw();
  }
  function ssaPanel(st, key) {
    const S = st['S' + key], G = st['G' + key], fr = st['fr' + key], f = fr && st['f' + key] >= 0 ? fr[st['f' + key]] : null;
    if (!S) return { title: 'SSA' };
    const phis = S.out.flat().filter(x => x.op === 'phi');
    const rows = f ? Object.entries(f.env).filter(([k]) => /\d$/.test(k) && !/^t\d/.test(k)).map(([k, v]) => ({ k, v: String(v), hl: phis.some(p => p.d === k) && G.B[f.b] && S.out[f.b].some(x => x.d === k && x.op === 'phi') }))
      : [{ k: 'Conversion events', v: `${st['ev' + key]} / ${S.events.length}` }, { k: 'φ-functions', v: phis.length, hl: true }, { k: 'Blocks', v: G.B.length }];
    return { title: f ? 'SSA values (running)' : 'Conversion', rows, foot: f ? 'The highlighted φ argument is the one from the edge we just came along.' : 'Orange lines were just renamed. Purple lines are φs.' };
  }
})();
