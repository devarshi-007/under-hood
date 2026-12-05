// Lesson · inference  (Compiler Craft). The MiniFE block is shared by several lessons; each file carries a guarded copy.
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
  css.textContent = `.in-cons{font:600 13px var(--mono);display:flex;flex-direction:column;gap:3px;overflow:auto;max-height:100%;padding:4px 2px}
    .in-cons div{padding:3px 10px;border-radius:7px;background:var(--panel);border:1px solid var(--line);white-space:nowrap;animation:mcpop .35s}
    .in-cons div.cur{background:var(--on-soft);border-color:var(--on)} .in-cons div.done{opacity:.55} .in-cons div.bad{background:color-mix(in srgb,var(--bad) 18%,var(--panel));border-color:var(--bad)}
    .in-cons div.split{margin-left:16px} .in-cons small{color:var(--ink3);font-weight:600}
    .in-two{display:flex;gap:10px;width:100%;height:100%} .in-two>.fe-svgbox{flex:1;min-width:0;display:flex} .in-two>.in-cons{width:236px;flex:none} .in-src{font:700 14px var(--mono);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:4px 12px;margin-top:6px}
    .in-ti{color:#2f7fd6;font-weight:800} .in-tb{color:#9a5cd6;font-weight:800} .in-tv{color:var(--ink2);font-weight:800}
    svg .in-tag rect{rx:9} svg .in-tag text{font:700 11.5px var(--mono);text-anchor:middle;dominant-baseline:central;fill:#fff}
    svg .in-box rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .in-box text{font:700 14px var(--mono);fill:var(--ink)}
    svg .in-grow{font:800 18px var(--mono);fill:var(--ink)} svg .in-grow tspan.v{fill:var(--bad)}`;
  document.head.appendChild(css);

  // ---------- types, substitution, unification ----------
  const INT = { k: 'int' }, BOOL = { k: 'bool' };
  const GREEK = 'αβγδεζηθικλμνξπρστυφχψω';
  function Engine() {
    const S = new Map(); let nv = 0;
    const E = {
      S, fresh: () => ({ k: 'var', n: nv++ }),
      prune(t) { while (t.k === 'var' && S.has(t.n)) t = S.get(t.n); return t; },
      zonk(t) { t = E.prune(t); return t.k === 'fn' ? { k: 'fn', a: t.a.map(E.zonk), r: E.zonk(t.r) } : t; },
      occurs(n, t) { t = E.prune(t); return t.k === 'var' ? t.n === n : t.k === 'fn' ? t.a.some(x => E.occurs(n, x)) || E.occurs(n, t.r) : false; },
      // one unification step; returns {act, msg, sub?:[pairs]}
      step(a0, b0) {
        const a = E.prune(a0), b = E.prune(b0);
        if (a.k === 'var' && b.k === 'var' && a.n === b.n) return { act: 'same' };
        if ((a.k === 'int' || a.k === 'bool') && a.k === b.k) return { act: 'same' };
        if (a.k === 'var' || b.k === 'var') {
          const [v, t] = a.k === 'var' ? [a, b] : [b, a];
          if (E.occurs(v.n, t)) return { act: 'occurs', v, t };
          S.set(v.n, t); return { act: 'bind', v, t };
        }
        if (a.k === 'fn' && b.k === 'fn') {
          if (a.a.length !== b.a.length) return { act: 'fail', a, b, why: 'different numbers of arguments' };
          return { act: 'split', sub: a.a.map((x, i) => [x, b.a[i]]).concat([[a.r, b.r]]) };
        }
        return { act: 'fail', a, b };
      },
      // unify fully (used by whole-program inference); returns error text or null
      unify(a, b) { const q = [[a, b]]; while (q.length) { const [x, y] = q.shift(), r = E.step(x, y); if (r.act === 'split') q.unshift(...r.sub); else if (r.act === 'fail') return `cannot match ${show(E.zonk(r.a))} with ${show(E.zonk(r.b))}`; else if (r.act === 'occurs') return `infinite type: ${show(r.v)} = ${show(E.zonk(r.t))}`; } return null; },
      free(t, out = new Set()) { t = E.prune(t); if (t.k === 'var') out.add(t.n); if (t.k === 'fn') { t.a.forEach(x => E.free(x, out)); E.free(t.r, out); } return out; },
      inst(sc) { if (!sc.vars) return sc; const m = new Map(sc.vars.map(v => [v, E.fresh()])); const go = t => { t = E.prune(t); return t.k === 'var' ? (m.get(t.n) || t) : t.k === 'fn' ? { k: 'fn', a: t.a.map(go), r: go(t.r) } : t; }; return go(sc.t); },
    };
    return E;
  }
  let NAMES = null; // optional var-number → display index map
  function show(t, nm = NAMES) {
    if (!t) return '?';
    if (t.k === 'var') { const i = nm ? (nm.has(t.n) ? nm.get(t.n) : (nm.set(t.n, nm.size), nm.size - 1)) : t.n; return i < GREEK.length ? GREEK[i] : 't' + i; }
    if (t.k === 'fn') return '(' + t.a.map(x => show(x, nm)).join(', ') + ') → ' + show(t.r, nm);
    return t.k;
  }
  const html = (t, nm) => esc(show(t, nm)).replace(/\bint\b/g, '<span class="in-ti">int</span>').replace(/\bbool\b/g, '<span class="in-tb">bool</span>').replace(new RegExp('([' + GREEK + '])', 'g'), '<span class="in-tv">$1</span>');
  const tc = t => t.k === 'int' ? 'int' : t.k === 'bool' ? 'bool' : 'var';

  // ---------- constraint generation ----------
  const ARITH = ['+', '-', '*', '/'], ORD = ['<', '>', '<=', '>='];
  function gen(E, n, env, C, T, ctx) {
    const add = (a, b, why, node) => C.push({ a, b, why, id: node.id, line: node.line, col: node.col });
    const ex = n => {
      let t;
      switch (n.k) {
        case 'Num': t = INT; break;
        case 'Bool': t = BOOL; break;
        case 'Var': { const s = env.get(n.name); t = s ? E.inst(s) : E.fresh(); if (!s) ctx.errs.push({ msg: `'${n.name}' is not declared`, line: n.line, col: n.col }); break; }
        case 'Bin': {
          const l = ex(n.l), r = ex(n.r);
          if (ARITH.includes(n.op) || ORD.includes(n.op)) { add(l, INT, `left of ${n.op} is int`, n.l); add(r, INT, `right of ${n.op} is int`, n.r); t = ARITH.includes(n.op) ? INT : BOOL; }
          else { add(l, r, `both sides of ${n.op} match`, n); t = BOOL; }
          break;
        }
        case 'Call': {
          const s = env.get(n.name), ft = s ? E.inst(s) : E.fresh(), as = n.args.map(ex), res = E.fresh();
          if (!s) ctx.errs.push({ msg: `'${n.name}' is not declared`, line: n.line, col: n.col });
          add(ft, { k: 'fn', a: as, r: res }, `call of ${n.name}`, n); t = res; break;
        }
      }
      T.set(n.id, t); return t;
    };
    const st = (n, env0) => {
      switch (n.k) {
        case 'Block': { const e2 = new Map(env0); n.body.forEach(s => st(s, e2)); break; }
        case 'Let': { const t = ex(n.init); if (n.ann) add(t, n.ann === 'int' ? INT : BOOL, `${n.name} is declared ${n.ann}`, n); env0.set(n.name, t); T.set(n.id, t); break; }
        case 'Assign': { const t = ex(n.value), v = env0.get(n.name); if (v) add(v, t, `assign to ${n.name}`, n); break; }
        case 'ExprStmt': ex(n.expr); break;
        case 'Print': ex(n.arg); break;
        case 'Return': { const t = n.arg ? ex(n.arg) : BOOL; add(t, ctx.ret, 'returned value', n.arg || n); break; }
        case 'If': add(ex(n.cond), BOOL, 'if condition is bool', n.cond); st(n.then, env0); if (n.els) st(n.els, env0); break;
        case 'While': add(ex(n.cond), BOOL, 'while condition is bool', n.cond); st(n.body, env0); break;
      }
      env = env0;
    };
    st(n, env);
  }
  // constraints for one function (for the step-through toys)
  function genFn(src) {
    const ast = M.parse(src), fn = ast.body[0], E = Engine(), C = [], T = new Map(), env = new Map();
    const ps = fn.params.map(q => { const v = E.fresh(); T.set(q.id, v); return v; }), ret = E.fresh();
    const ft = { k: 'fn', a: ps, r: ret }; T.set(fn.id, ft);
    env.set(fn.name, ft); fn.params.forEach((q, i) => env.set(q.name, ps[i]));
    const ctx = { ret, errs: [] };
    gen(E, fn.body, env, C, T, ctx);
    // pre-compute the unification trace
    const trace = [], q = C.map((c, i) => ({ ...c, i }));
    let failed = null;
    while (q.length) {
      const c = q.shift(), before = [show(E.zonk(c.a), new Map()), show(E.zonk(c.b), new Map())];
      const snapA = E.zonk(c.a), snapB = E.zonk(c.b), r = E.step(c.a, c.b);
      const rec = { c, a: snapA, b: snapB, act: r.act, S: new Map(E.S) };
      if (r.act === 'bind') rec.bind = [r.v, E.zonk(r.t)];
      if (r.act === 'split') { rec.sub = r.sub; q.unshift(...r.sub.map(([a, b]) => ({ a, b, why: 'part of ' + c.why, id: c.id, line: c.line, col: c.col, split: true }))); }
      trace.push(rec);
      if (r.act === 'fail' || r.act === 'occurs') { failed = rec; break; }
    }
    return { ast, fn, C, T, ft, trace, failed, E };
  }

  // ---------- whole-program inference (eager, with optional generalisation) ----------
  function inferProgram(src, generalise) {
    const r = M.tryParse(src); if (r.err) return { err: r.err };
    const E = Engine(), env = new Map(), out = [], errs = [];
    for (const s of r.ast.body) {
      const C = [], T = new Map(), ctx = { ret: E.fresh(), errs };
      if (s.k === 'Fn') {
        const ps = s.params.map(q => { const v = E.fresh(); if (q.ann) E.unify(v, q.ann === 'int' ? INT : BOOL); return v; }), ret = E.fresh(), ft = { k: 'fn', a: ps, r: ret };
        if (s.ret) E.unify(ret, s.ret === 'int' ? INT : BOOL);
        const fenv = new Map(env); fenv.set(s.name, ft); s.params.forEach((q, i) => fenv.set(q.name, ps[i]));
        ctx.ret = ret; gen(E, s.body, fenv, C, T, ctx);
        C.forEach(c => { const e = E.unify(c.a, c.b); if (e) errs.push({ msg: e, line: c.line, col: c.col }); });
        const z = E.zonk(ft), vars = [...E.free(z)];
        env.set(s.name, generalise && vars.length ? { vars, t: z } : z);
        out.push({ s, name: s.name, t: z, poly: generalise && vars.length > 0, params: s.params.map((q, i) => ({ q, t: E.zonk(ps[i]) })) });
      } else {
        const benv = new Map(env);
        gen(E, { k: 'Block', body: [s] }, benv, C, T, ctx);
        const calls = []; M.walk(s, n => { if (n.k === 'Call') calls.push(n); });
        C.forEach(c => { const e = E.unify(c.a, c.b); if (e) errs.push({ msg: e, line: c.line, col: c.col }); });
        if (s.k === 'Let') { env.set(s.name, T.get(s.id)); out.push({ s, name: s.name, t: E.zonk(T.get(s.id)), calls: calls.map(c => ({ c, t: E.zonk(C.find(x => x.id === c.id).b) })) }); }
      }
    }
    out.forEach(o => { o.t = E.zonk(o.t); (o.params || []).forEach(p => p.t = E.zonk(p.t)); (o.calls || []).forEach(c => c.t = E.zonk(c.t)); });
    return { ast: r.ast, out, errs, E };
  }

  const FN = {
    f: 'fn f(a, b) { return a + b * 2; }',
    g: 'fn g(x, y) { if (x) { return y; } return 0; }',
    h: 'fn h(n, ok) { return n < 10 == ok; }',
    bad: 'fn bad(x) { if (x) { return x + 1; } return 0; }',
  };
  const P1 = 'let n = 6;\nlet big = n * 7 > 40;\nfn half(x) { return x / 2; }\nfn both(p, q) { return p == q; }\nlet h = half(n);\nlet same = both(big, true);';
  const GEN = { id: 'fn id(x) { return x; }\nlet a = id(3);\nlet b = id(true);', pick: 'fn pick(c, x, y) {\n  if (c) { return x; }\n  return y;\n}\nlet n = pick(true, 1, 2);\nlet t = pick(false, true, false);' };

  // ---------- drawing helpers ----------
  function fnTree(G, upto, o = {}) {
    // types shown use the substitution at trace step `upto` (−1 = none)
    const S = upto >= 0 ? G.trace[Math.min(upto, G.trace.length - 1)].S : new Map();
    const res = t => { const go = t => { while (t.k === 'var' && S.has(t.n)) t = S.get(t.n); return t.k === 'fn' ? { k: 'fn', a: t.a.map(go), r: go(t.r) } : t; }; return go(t); };
    const nm = new Map(); for (let i = 0; i < 30; i++) nm.set(i, i);
    const K = n => n.k === 'Fn' ? n.params.concat(n.body.body.map(s => s.k === 'ExprStmt' ? s.expr : s)) : M.kids(n);
    return M.treeSVG(G.fn, { kids: K, rowH: 58, gap: 10, minW: 300, label: n => n.k === 'Fn' ? 'fn ' + n.name : M.label(n),
      cls: n => (o.lit && o.lit.has(n.id) ? 'lit' : '') + (o.bad && o.bad.has(n.id) ? ' err' : ''),
      badge: n => { if (n.k === 'Fn') return { t: 'returns ' + show(res(G.ft.r), nm), c: tc(res(G.ft.r)) }; const t = G.T.get(n.id); if (!t || (o.only && !o.only.has(n.id))) return null; const r = res(t); return { t: show(r, nm), c: tc(r) }; } }).svg;
  }
  const consLine = (c, nm) => `${html(c.a, nm)} = ${html(c.b, nm)}`;

  Course.register({
    id: 'inference',
    state: () => ({ src1: P1, show1: true, fk: 'f', gi: -1, uk: 'g', ui: -1, gen: true, gk: 'id', grow: 1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Let the compiler figure it out', tag: 'Concept',
        body: `<p>Writing <code>: int</code> everywhere is tedious, and the checker already knows a lot. <b>Type inference</b> lets you leave annotations out and has the compiler <b>deduce</b> them from how values are used.</p>
               <p>This program has no annotations at all. Flip the tags on and off, then edit the code and watch the inferred types change.</p>`,
        note: ['Clues everywhere', '<code>x / 2</code> means x must be an int. <code>p == q</code> only says p and q have the <b>same</b> type, so that is all the compiler can conclude about <code>both</code> until it is called.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, '', `<div class="fe-row"><button class="sbtn ${st.show1 ? 'pri' : ''}" id="in-t">${st.show1 ? 'Inferred types: ON' : 'Inferred types: OFF'}</button><span class="fe-err" id="in-e" style="min-height:0"></span></div>`);
          F.view.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;width:100%;height:100%"><textarea class="fe-ta" id="in-ta" spellcheck="false" style="height:128px;flex:none;font-size:13px">${esc(st.src1)}</textarea><div id="in-v" style="flex:1;min-height:0;display:flex"></div></div>`;
          const ta = F.q('#in-ta'), v = F.q('#in-v'), er = F.q('#in-e');
          const draw = () => {
            const R = st.R1 = inferProgram(st.src1, true);
            if (R.err) { er.textContent = 'syntax error: ' + R.err.message; api.refresh(); return; }
            er.textContent = R.errs.length ? R.errs[0].msg : '';
            const C = M.codeSVG(st.src1, { cw: 9.4, lh: 36, x0: 36, y0: 30 }); let s = '';
            const tag = (x, y, txt, cls) => { const w = txt.length * 7.4 + 12; return `<g class="in-tag pop"><rect x="${x}" y="${y - 27}" width="${w}" height="17" style="fill:${cls === 'int' ? '#2f7fd6' : cls === 'bool' ? '#9a5cd6' : 'var(--ink2)'}"/><text x="${x + w / 2}" y="${y - 18}">${esc(txt)}</text></g>`; };
            if (st.show1) R.out.forEach(o => {
              const nm = new Map();
              if (o.s.k === 'Let') { const t = C.toks.find(t => t.line === o.s.nline && t.col === o.s.ncol); if (t) s += tag(t.x + t.w - 4, t.y, show(o.t, nm), tc(o.t)); }
              else { o.params.forEach(p => { const t = C.toks.find(t => t.line === p.q.line && t.col === p.q.col); if (t) s += tag(t.x + t.w - 4, t.y, show(p.t, nm), tc(p.t)); }); const le = C.x0 + st.src1.split('\n')[o.s.line - 1].length * C.cw + 12; s += tag(le, C.y0 + (o.s.line - 1) * C.lh + 14, 'returns ' + show(o.t.r, nm), tc(o.t.r)); }
            });
            v.innerHTML = M.SVG(C.width + 130, C.height + 6, C.svg + s); api.refresh();
          };
          ta.oninput = () => { st.src1 = ta.value; draw(); };
          F.q('#in-t').onclick = e => { st.show1 = !st.show1; e.target.classList.toggle('pri', st.show1); e.target.textContent = st.show1 ? 'Inferred types: ON' : 'Inferred types: OFF'; draw(); };
          draw();
        },
        code: st => { const R = st.R1; if (!R || R.err) return { title: 'Inferred', lines: ['<span class="c">// fix the syntax error</span>'] }; return { title: 'What the compiler inferred', lines: R.out.map(o => `${o.s.k === 'Fn' ? '<span class="k">fn</span> ' : '<span class="k">let</span> '}${o.name} : ${html(o.t, new Map())}`) }; },
        panel: st => { const R = st.R1; return { title: 'Inference', rows: R && !R.err ? [{ k: 'Annotations written', v: (st.src1.match(/:\s*(int|bool)/g) || []).length }, { k: 'Types inferred', v: R.out.length, hl: true }, { k: 'Errors', v: R.errs.length }] : [], foot: 'Try changing <code>both(big, true)</code> to <code>both(big, 3)</code>.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Unknowns and constraints', tag: 'Play',
        body: `<p>Inference works like solving algebra. Every unknown type gets a <b>type variable</b>: α, β, γ… Then one walk over the AST writes down an <b>equation</b> (a <b>constraint</b>) for every clue it finds.</p>
               <p>Step through the walk. <code>b * 2</code> gives "β = int"; <code>return</code> says "result = return type".</p>`,
        note: ['Just equations', 'Nothing is decided yet. The walk only collects facts; solving them is a separate phase. Keeping the two apart is what makes inference easy to reason about.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, `<div class="fe-row">${Object.keys(FN).filter(k => k !== 'bad').map(k => `<button class="fe-chip ${st.fk === k ? 'on' : ''}" data-f="${k}">${esc(FN[k].match(/fn (\w+\([^)]*\))/)[1])}</button>`).join('')}</div><div class="fe-row"><span class="in-src" id="in-src">${esc(FN[st.fk])}</span></div>`, `<div class="fe-row"><button class="sbtn pri" data-a="step">Next clue ▸</button><button class="sbtn" data-a="all">All</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const draw = () => {
            F.q('#in-src').textContent = FN[st.fk]; const G = st.G2 = genFn(FN[st.fk]), k = st.gi, nm = new Map(); for (let i = 0; i < 30; i++) nm.set(i, i);
            const shown = G.C.slice(0, k + 1), cur = G.C[k];
            const only = new Set(G.fn.params.map(q => q.id)); shown.forEach(c => only.add(c.id));
            M.walk(G.fn.body, n => { if (n.k === 'Num' || n.k === 'Bool' || n.k === 'Var') only.add(n.id); });
            F.view.innerHTML = `<div class="in-two"><div class="fe-svgbox">${fnTree(G, -1, { lit: new Set(cur ? [cur.id] : []), only }).replace('class="scene"', 'class="fe-svg"')}</div><div class="in-cons">${shown.length ? shown.map((c, i) => `<div class="${i === k ? 'cur' : ''}">${consLine(c, nm)}<br><small>${esc(c.why)}</small></div>`).join('') : '<div><small>no constraints yet</small></div>'}</div></div>`;
            api.refresh();
          };
          F.root.addEventListener('click', e => {
            const f = e.target.closest('[data-f]'); if (f) { st.fk = f.dataset.f; st.gi = -1; F.root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === f)); draw(); return; }
            const b = e.target.closest('[data-a]'); if (!b) return; const n = st.G2.C.length;
            if (b.dataset.a === 'step') { if (st.gi < n - 1) st.gi++; if (st.gi === n - 1) api.toast(`${n} constraints collected. Now <b>solve</b> them`); }
            if (b.dataset.a === 'all') st.gi = n - 1; if (b.dataset.a === 'reset') st.gi = -1; draw();
          });
          draw();
        },
        code: st => ({ title: 'Clues the walk looks for', lines: ['a + b, a * b, …  →  a = int, b = int', 'a &lt; b, …        →  a = int, b = int', 'a == b           →  type(a) = type(b)', 'if (c), while (c) →  c = bool', 'return e         →  e = return type', 'f(x, y)          →  f = (x, y) → result'], hl: (() => { const c = st.G2 && st.G2.C[st.gi]; if (!c) return []; return /of [+\-*/] /.test(c.why) ? [0] : /of [<>]/.test(c.why) ? [1] : /match/.test(c.why) ? [2] : /condition/.test(c.why) ? [3] : /returned/.test(c.why) ? [4] : /call/.test(c.why) ? [5] : []; })() }),
        panel: st => { const G = st.G2; return { title: G ? G.fn.name + ' : ' + show(G.ft, new Map([[0, 0], [1, 1], [2, 2], [3, 3]])) : '', rows: G ? G.fn.params.map((q, i) => ({ k: 'param ' + q.name, v: GREEK[i] })).concat([{ k: 'return type', v: GREEK[G.fn.params.length] }, { k: 'Constraints', v: `${st.gi + 1} / ${G.C.length}`, hl: true }]) : [], foot: 'Each parameter and the return type start out as a fresh unknown.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Solving by unification', tag: 'Play',
        body: `<p><b>Unification</b> solves the equations one at a time. If one side is a variable, <b>bind</b> it: "α := int", and substitute that everywhere. If both sides are already equal, move on.</p>
               <p>Step through it and watch the unknowns in the tree turn into real types.</p>`,
        note: ['Almost linear', 'With union-find, unification runs in nearly linear time in the size of the constraints. Every ML and Haskell compiler has one at its heart.'],
        scene(api) {
          const st = api.st; let timer = null;
          const F = M.frame(api, `<div class="fe-row">${['f', 'g', 'h'].map(k => `<button class="fe-chip ${st.uk === k ? 'on' : ''}" data-f="${k}">${esc(FN[k].match(/fn (\w+\([^)]*\))/)[1])}</button>`).join('')}</div><div class="fe-row"><span class="in-src" id="in-src">${esc(FN[st.uk])}</span></div>`, `<div class="fe-row"><button class="sbtn pri" data-a="step">Unify next ▸</button><button class="sbtn" data-a="play">▶ Auto</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const stop = () => { clearInterval(timer); timer = null; };
          const draw = () => {
            F.q('#in-src').textContent = FN[st.uk]; const G = st.G3 = genFn(FN[st.uk]), k = st.ui, nm = new Map(); for (let i = 0; i < 30; i++) nm.set(i, i);
            const cur = G.trace[k];
            F.view.innerHTML = `<div class="in-two"><div class="fe-svgbox">${fnTree(G, k, { lit: new Set(cur ? [cur.c.id] : []) }).replace('class="scene"', 'class="fe-svg"')}</div><div class="in-cons">${G.trace.map((r, i) => `<div class="${i === k ? 'cur' : i < k ? 'done' : ''} ${r.c.split ? 'split' : ''}">${consLine(r.c, nm)}${i <= k ? `<br><small>${r.act === 'bind' ? esc(show(r.bind[0], nm) + ' := ' + show(r.bind[1], nm)) : r.act === 'same' ? 'already equal ✓' : r.act === 'split' ? 'split into parts' : ''}</small>` : ''}</div>`).join('')}</div></div>`;
            const box = F.view.querySelector('.in-cons .cur'); if (box) box.scrollIntoView({ block: 'nearest' });
            api.refresh();
          };
          const step = () => { const n = st.G3.trace.length; if (st.ui >= n - 1) return stop(); st.ui++; draw(); if (st.ui === n - 1) { stop(); api.toast(`Solved: <b>${esc(show(st.G3.E.zonk(st.G3.ft), new Map()))}</b>`); } };
          F.root.addEventListener('click', e => {
            const f = e.target.closest('[data-f]'); if (f) { stop(); st.uk = f.dataset.f; st.ui = -1; F.root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === f)); draw(); return; }
            const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'step') { stop(); step(); } if (b.dataset.a === 'play') { stop(); if (st.ui >= st.G3.trace.length - 1) st.ui = -1; timer = setInterval(step, 700); } if (b.dataset.a === 'reset') { stop(); st.ui = -1; draw(); }
          });
          api.onLeave(stop); draw();
        },
        code: st => { const r = st.G3 && st.G3.trace[st.ui], a = r ? r.act : ''; return { title: 'unify(a, b)', lines: ['<span class="k">function</span> unify(a, b) {', '  a = resolve(a); b = resolve(b);   <span class="c">// apply bindings so far</span>', '  <span class="k">if</span> (a == b) <span class="k">return</span>;                 <span class="c">// already equal</span>', '  <span class="k">if</span> (isVar(a)) { occursCheck(a, b); bind(a, b); <span class="k">return</span>; }', '  <span class="k">if</span> (isVar(b)) <span class="k">return</span> unify(b, a);', '  <span class="k">if</span> (isFn(a) &amp;&amp; isFn(b)) { unify params pairwise; unify results; <span class="k">return</span>; }', '  error(<span class="s">"cannot unify "</span> + a + <span class="s">" with "</span> + b);', '}'], hl: a === 'same' ? [2] : a === 'bind' ? [3] : a === 'split' ? [5] : a === 'fail' ? [6] : [] }; },
        panel: st => { const G = st.G3; if (!G) return { title: 'Substitution' }; const r = G.trace[st.ui], S = r ? r.S : new Map(), nm = new Map(); for (let i = 0; i < 30; i++) nm.set(i, i); const rows = [...S.entries()].map(([v, t]) => ({ k: GREEK[v] + ' :=', v: esc(show(t, nm)), hl: r && r.act === 'bind' && r.bind[0].n === v })); return { title: 'Substitution', rows: rows.length ? rows : [{ k: 'nothing bound yet', v: '–' }], foot: `Step ${st.ui + 1} of ${G.trace.length}` }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'When unification fails', tag: 'Play',
        body: `<p>A type error is simply an equation with <b>no solution</b>. Here <code>if (x)</code> forces x to be bool, but <code>x + 1</code> needs x to be an int. Once α := bool, the next equation becomes <b>bool = int</b>. Stuck.</p>
               <p>Step until it breaks, then compare with the fixed version.</p>`,
        note: ['Blame is hard', 'The clash is found at <code>x + 1</code>, but the "real" mistake might be the <code>if (x)</code>. Inference error messages are famously confusing because the solver cannot know which clue you meant.'],
        scene(api) {
          const st = api.st; st.fx = st.fx || false;
          const F = M.frame(api, `<div class="fe-row"><button class="fe-chip ${st.fx ? '' : 'on'}" data-x="0">${esc(FN.bad)}</button><button class="fe-chip ${st.fx ? 'on' : ''}" data-x="1">fn ok(x) { if (x > 0) { return x + 1; } return 0; }</button></div>`, `<div class="fe-row"><button class="sbtn pri" data-a="step">Unify next ▸</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const src = () => st.fx ? 'fn ok(x) { if (x > 0) { return x + 1; } return 0; }' : FN.bad;
          st.ui4 = st.ui4 ?? -1;
          const draw = () => {
            const G = st.G4 = genFn(src()), k = st.ui4, nm = new Map(); for (let i = 0; i < 30; i++) nm.set(i, i);
            const cur = G.trace[k], bad = cur && (cur.act === 'fail' || cur.act === 'occurs');
            F.view.innerHTML = `<div class="in-two"><div class="fe-svgbox">${fnTree(G, k, { lit: new Set(cur && !bad ? [cur.c.id] : []), bad: new Set(bad ? [cur.c.id] : []) }).replace('class="scene"', 'class="fe-svg"')}</div><div class="in-cons">${G.trace.map((r, i) => `<div class="${i === k ? (bad ? 'bad' : 'cur') : i < k ? 'done' : ''}">${consLine(r.c, nm)}${i <= k ? `<br><small>${r.act === 'bind' ? esc(show(r.bind[0], nm) + ' := ' + show(r.bind[1], nm)) : r.act === 'same' ? 'already equal ✓' : r.act === 'fail' ? '✗ ' + esc(show(r.a, nm)) + ' ≠ ' + esc(show(r.b, nm)) : ''}</small>` : ''}</div>`).join('')}</div></div>`;
            api.refresh();
          };
          F.root.addEventListener('click', e => {
            const x = e.target.closest('[data-x]'); if (x) { st.fx = x.dataset.x === '1'; st.ui4 = -1; F.root.querySelectorAll('[data-x]').forEach(b => b.classList.toggle('on', b === x)); draw(); return; }
            const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'step' && st.ui4 < st.G4.trace.length - 1) { st.ui4++; draw(); const r = st.G4.trace[st.ui4]; if (r.act === 'fail') api.toast('<b>bool ≠ int</b>: type error'); else if (st.ui4 === st.G4.trace.length - 1) api.toast('Solved: <b>' + esc(show(st.G4.E.zonk(st.G4.ft), new Map())) + '</b>'); }
            if (b.dataset.a === 'reset') { st.ui4 = -1; draw(); }
          });
          draw();
        },
        code: st => { const G = st.G4, r = G && G.trace[st.ui4]; const f = r && r.act === 'fail'; return { title: f ? 'Compiler output' : 'Like OCaml would say', lines: f ? [`prog.mini:${r.c.line}:${r.c.col}: <span class="k">error:</span> type mismatch`, `  this expression has type <span class="in-tb">bool</span>`, `  but an expression was expected of type <span class="in-ti">int</span>`, '', '<span class="c">// found while solving: ' + esc(r.c.why) + '</span>'] : ['<span class="c">// keep stepping…</span>'], hl: f ? [0] : [] }; },
        panel: st => { const G = st.G4; if (!G) return { title: '' }; const r = G.trace[st.ui4]; return { title: G.failed ? 'Doomed function' : 'Fixed function', rows: [{ k: 'Equations tried', v: G.trace.length }, { k: 'Step', v: st.ui4 + 1 }, { k: 'Status', v: r && r.act === 'fail' ? 'no solution' : st.ui4 === G.trace.length - 1 ? 'solved' : 'solving…', hl: true }], foot: 'Unification never backtracks: the first contradiction is reported.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Generics for free', tag: 'Big idea',
        body: `<p>Solve <code>fn id(x) { return x; }</code> and nothing pins α down: id has type <b>α → α</b> for <b>any</b> α. The compiler can <b>generalise</b> it to <b>∀α. α → α</b> and hand each call a fresh copy.</p>
               <p>So <code>id(3)</code> and <code>id(true)</code> both work. Switch generalisation off and see the second call clash with the first.</p>`,
        note: ['Let-polymorphism', 'This is the key idea of ML (1970s): generalise at each <code>let</code>/<code>fn</code> definition, instantiate at each use. You get generic functions without writing a single type parameter.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, `<div class="fe-row"><button class="fe-chip ${st.gk === 'id' ? 'on' : ''}" data-g="id">id</button><button class="fe-chip ${st.gk === 'pick' ? 'on' : ''}" data-g="pick">pick</button><span style="width:16px"></span><button class="sbtn ${st.gen ? 'pri' : ''}" id="in-gen">${st.gen ? 'Generalise: ON' : 'Generalise: OFF'}</button></div>`);
          const draw = () => {
            const src = GEN[st.gk], R = st.R5 = inferProgram(src, st.gen), C = M.codeSVG(src, { cw: 10, lh: 40, x0: 36, y0: 34 });
            let s = '';
            const tag = (x, y, txt, cls) => { const w = txt.length * 7.6 + 14; return `<g class="in-tag pop"><rect x="${x}" y="${y - 30}" width="${w}" height="18" style="fill:${cls}"/><text x="${x + w / 2}" y="${y - 21}">${esc(txt)}</text></g>`; };
            R.out.forEach(o => {
              const t = C.toks.find(t => t.line === o.s.nline && t.col === o.s.ncol); if (!t) return; const nm = new Map();
              if (o.s.k === 'Fn') s += tag(t.x, t.y, (o.poly ? '∀' + [...new Set(show(o.t, new Map()).match(new RegExp('[' + GREEK + ']', 'g')))].join('') + '. ' : '') + show(o.t, nm), o.poly ? 'var(--accent)' : 'var(--ink2)');
              else { s += tag(t.x + t.w + 2, t.y, show(o.t, nm), o.t.k === 'int' ? '#2f7fd6' : o.t.k === 'bool' ? '#9a5cd6' : 'var(--ink2)'); (o.calls || []).forEach(cl => { const ct = C.toks.find(t => t.line === cl.c.line && t.col === cl.c.col); if (ct) { const sh = show(cl.t, new Map()); s += tag(C.x0 + src.split('\n')[cl.c.line - 1].length * C.cw + 14, ct.y + 22, (st.gen ? 'this copy of ' : 'this use of ') + cl.c.name + ': ' + sh, '#c27a00'); } }); }
            });
            R.errs.forEach(e => { const t = C.toks.find(t => t.line === e.line && t.col === e.col); if (t) { let z = `M${t.x},${t.y + 7}`; for (let j = 0; j < Math.ceil(t.w / 4) + 2; j++) z += ' l2,3 l2,-3'; s += `<path d="${z}" fill="none" stroke="var(--bad)" stroke-width="2"/>`; } });
            const y = C.height + 30;
            s += R.errs.length ? `<text class="fe-m" x="36" y="${y}" style="fill:var(--bad)">✗ ${esc(R.errs[0].msg)} (line ${R.errs[0].line})</text>` : `<text class="fe-m" x="36" y="${y}" style="fill:#3fa34d">✓ every call type-checks</text>`;
            F.draw(M.SVG(Math.max(C.width + 220, 560), y + 20, s + C.svg)); api.refresh();
          };
          F.root.addEventListener('click', e => {
            const g = e.target.closest('[data-g]'); if (g) { st.gk = g.dataset.g; F.root.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === g)); draw(); return; }
            if (e.target.id === 'in-gen') { st.gen = !st.gen; e.target.classList.toggle('pri', st.gen); e.target.textContent = st.gen ? 'Generalise: ON' : 'Generalise: OFF'; draw(); api.toast(st.gen ? 'Each call gets a <b>fresh copy</b> of α' : 'One shared α: the first call <b>fixes it</b>'); }
          });
          draw();
        },
        code: st => ({ title: 'The same idea in real languages', lines: ['<span class="c">(* OCaml *)</span>', '<span class="k">let</span> id x = x;;', '<span class="c">val id : \'a -> \'a = &lt;fun&gt;</span>', '', '<span class="c">-- Haskell</span>', 'id x = x', '<span class="c">-- id :: a -> a</span>', '', '<span class="c">// Rust: generics are written, but locals are inferred</span>', '<span class="k">fn</span> id&lt;T&gt;(x: T) -> T { x }'], hl: st.gen ? [2, 6] : [] }),
        panel: st => { const R = st.R5, f = R && R.out[0]; return { title: f ? f.name + (f.poly ? ' is generic' : ' is monomorphic') : '', rows: f ? [{ k: 'Type', v: esc((f.poly ? '∀ ' : '') + show(f.t, new Map())), hl: true }, { k: 'Calls', v: R.out.filter(o => o.calls && o.calls.length).length }, { k: 'Errors', v: R.errs.length }] : [], foot: '∀ ("for all") means every use may pick its own type for the variable.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Hindley–Milner', tag: 'Deep dive',
        body: `<p>Everything in this lesson is the <b>Hindley–Milner</b> system: Hindley (1969), Milner (1978), proved complete by Damas and Milner (1982) as <b>Algorithm W</b>. It always finds the <b>most general</b> type, with zero annotations.</p>
               <p>One guard is essential: the <b>occurs check</b>. Take <code>x(x)</code>: it asks for α = α → β, an infinite type. Grow it.</p>`,
        note: ['Where it lives', 'Full HM: Standard ML, OCaml, F#, and Haskell\'s core (extended). Rust and Swift infer types <b>inside</b> functions but require signatures on them, which keeps errors local. TypeScript uses a different, flow-based inference.'],
        scene(api) {
          const st = api.st;
          const F = M.frame(api, '', `<div class="fe-row"><button class="sbtn pri" data-a="grow">Substitute again</button><button class="sbtn" data-a="check">Run the occurs check</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const draw = () => {
            let t = 'α'; for (let i = 0; i < st.grow; i++) t = '(' + t + ' → β)';
            t = t.slice(1, -1);
            let s = `<text class="fe-m" x="320" y="50" text-anchor="middle" style="font-size:16px">fn self(x) { return x(x); }</text>`;
            s += `<text class="fe-s" x="320" y="96" text-anchor="middle">CONSTRAINT FROM THE CALL x(x)</text><text class="in-grow" x="320" y="128" text-anchor="middle">α = α → β</text>`;
            s += `<text class="fe-s" x="320" y="186" text-anchor="middle">IF WE JUST BIND α := α → β AND SUBSTITUTE…</text>`;
            const fs = Math.max(9, 20 - st.grow * 1.6);
            s += `<text class="in-grow" x="320" y="230" text-anchor="middle" style="font-size:${fs}px">α = ${esc(t).replace(/α/g, '<tspan class="v">α</tspan>')}</text>`;
            s += `<text class="fe-t" x="320" y="268" text-anchor="middle" style="fill:var(--ink2)">${st.grow < 3 ? 'There is still an α inside. It never ends.' : 'α keeps appearing inside itself, forever.'}</text>`;
            if (st.checked) s += `<g><rect x="120" y="300" width="400" height="56" rx="12" fill="var(--bad)"/><text x="320" y="324" text-anchor="middle" style="fill:#fff;font:800 15px var(--mono)">occurs check: α occurs in α → β</text><text x="320" y="344" text-anchor="middle" style="fill:#fff;font:600 12px var(--sans)">refuse the binding and report an infinite type</text></g>`;
            F.draw(M.SVG(640, 380, s)); api.refresh();
          };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'grow' && st.grow < 6) st.grow++; if (a === 'check') { st.checked = true; api.toast('Stopped: <b>infinite type</b>'); } if (a === 'reset') { st.grow = 1; st.checked = false; } draw(); });
          draw();
        },
        code: st => ({ title: 'Real compilers on x(x)', lines: ['<span class="c">(* OCaml *)</span>', '<span class="k">let</span> self x = x x;;', '<span class="c">Error: This expression has type \'a -> \'b</span>', '<span class="c">       but an expression was expected of type \'a</span>', '<span class="c">       The type variable \'a occurs inside \'a -> \'b</span>', '', '<span class="c">-- Haskell (GHC)</span>', 'self x = x x', '<span class="c">-- Occurs check: cannot construct the infinite type: t ~ t -> t1</span>'], hl: st.checked ? [4, 8] : [] }),
        panel: st => ({ title: 'Hindley–Milner', rows: [{ k: 'Annotations needed', v: '0' }, { k: 'Result', sub: 'when typeable', v: 'most general type', hl: true }, { k: 'Worst case', sub: 'nested lets', v: 'exponential' }, { k: 'In practice', v: 'nearly linear' }], foot: 'The exponential worst case needs deliberately nasty programs; real code infers fast.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Generate equations, unify, generalise: that is type inference. Our compiler now knows what every name means and what type every node has. Next it leaves the tree behind. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does the walk over the AST produce in type inference?', o: ['Machine code', 'Constraints (type equations)', 'A parse tree', 'Values'], a: 1, why: 'It collects equations like β = int; solving is a separate step.' },
          { q: 'Unifying α with int when nothing is known about α…', o: ['Fails', 'Binds α := int', 'Binds int := α', 'Generalises α'], a: 1, why: 'A free variable can always be bound to a concrete type (unless the occurs check fails).' },
          { q: 'Why can <code>id(3)</code> and <code>id(true)</code> both type-check?', o: ['Mini ignores types for calls', 'id is generalised to ∀α. α → α and each call gets a fresh α', 'true is secretly 1', 'They cannot'], a: 1, why: 'Let-polymorphism: generalise at the definition, instantiate at each use.' },
        ],
        scene(api) {
          const st = api.st, G = genFn(FN.f), F = M.frame(api, '', `<div class="fe-row"><button class="sbtn pri" data-a="t">Toggle solved types</button></div>`); st.qs = st.qs ?? true;
          const draw = () => F.draw(fnTree(G, st.qs ? G.trace.length - 1 : -1));
          F.root.addEventListener('click', e => { if (e.target.closest('[data-a]')) { st.qs = !st.qs; draw(); } }); draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Type variables', sub: 'unknowns', v: 'α β γ' }, { k: 'Constraints', sub: 'from the AST', v: 'equations' }, { k: 'Unification', sub: 'bind & substitute', v: 'solve' }, { k: 'Generalisation', sub: 'let-polymorphism', v: '∀α' }, { k: 'Occurs check', sub: 'no infinite types', v: 'α ≠ α → β' }],
          foot: 'Next unit: the <b>middle end</b>. We lower the tree to an <b>intermediate representation</b>.' }),
      },
    ],
  });
})();
