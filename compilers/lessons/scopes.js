// Lesson · scopes  (Compiler Craft). The MiniFE block is shared by several lessons; each file carries a guarded copy.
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
  css.textContent = `svg .sc-arrow{fill:none;stroke:var(--accent);stroke-width:2;opacity:.45} svg .sc-arrow.on{stroke:var(--on);stroke-width:3.5;opacity:1;stroke-dasharray:8 6;animation:flow .5s linear infinite}
    svg .sc-arrow.bad{stroke:var(--bad);opacity:.9}
    svg .sc-use{fill:transparent;stroke:none;cursor:pointer} svg .sc-use:hover{fill:var(--accent-soft)} svg .sc-use.on{fill:var(--on-soft);stroke:var(--on);stroke-width:1.5} svg .sc-use:hover{fill:color-mix(in srgb,var(--accent) 15%,transparent)}
    svg .sc-decl{fill:var(--accent-soft);stroke:var(--accent);stroke-width:1.2} svg .sc-decl.on{fill:var(--on);stroke:var(--stroke)} svg .sc-decl.vis{fill:color-mix(in srgb,#3fa34d 30%,var(--panel));stroke:#3fa34d}
    svg .sc-decl.hid{fill:none;stroke:var(--ink3);stroke-dasharray:3 3}
    svg .sc-err{fill:none;stroke:var(--bad);stroke-width:2} svg .sc-band{fill:var(--on-soft)} svg .sc-band.click{fill:transparent;cursor:pointer} svg .sc-band.click:hover{fill:var(--panel)}
    svg .sc-band.sel{fill:color-mix(in srgb,var(--on) 30%,transparent)} svg text.sc-dim{opacity:.3}
    .sc-split{display:flex;gap:10px;width:100%;height:100%;align-items:stretch} .sc-split>svg{flex:1;min-width:0;height:100%} .sc-split>svg.sc-code{flex:0 0 40%}
    .sc-split .fe-ta{width:270px;flex:none}
    .sc-errs{font:600 12.5px var(--mono);color:var(--bad);text-align:center;min-height:18px} .sc-errs.ok{color:#3fa34d}`;
  document.head.appendChild(css);

  // ---------- resolver: links every use to its declaration ----------
  function resolve(ast) {
    const decls = [], uses = [], errors = [], events = [], scopes = [];
    const stack = [];
    const push = (label, start, end, line) => { const s = { id: scopes.length, label, start, end, parent: stack.length ? stack[stack.length - 1].id : -1, names: new Map(), depth: stack.length }; scopes.push(s); stack.push(s); events.push({ e: 'push', label, line, s: s.id }); return s; };
    const pop = line => { const s = stack.pop(); events.push({ e: 'pop', label: s.label, line, s: s.id }); };
    const declare = (name, kind, line, col, pos) => {
      const top = stack[stack.length - 1];
      const d = { i: decls.length, name, kind, line, col, pos, s: top.id };
      if (top.names.has(name)) { errors.push({ msg: `'${name}' is already declared in this scope`, line, col, len: name.length }); events.push({ e: 'dup', name, line, col }); d.dup = true; decls.push(d); return; }
      top.names.set(name, d); decls.push(d); events.push({ e: 'decl', name, kind, line, col, s: top.id, d: d.i });
    };
    const use = (name, line, col, kind) => {
      for (let k = stack.length - 1; k >= 0; k--) { const d = stack[k].names.get(name); if (d) { uses.push({ name, line, col, d: d.i, kind }); events.push({ e: 'use', name, line, col, d: d.i, hops: stack.length - 1 - k, s: stack[k].id }); return; } }
      uses.push({ name, line, col, d: -1, kind }); errors.push({ msg: `'${name}' is not declared`, line, col, len: name.length }); events.push({ e: 'miss', name, line, col });
    };
    const ex = n => { if (n.k === 'Var') use(n.name, n.line, n.col, 'var'); else if (n.k === 'Call') { use(n.name, n.line, n.col, 'call'); n.args.forEach(ex); } else if (n.k === 'Bin') { ex(n.l); ex(n.r); } };
    const st = n => {
      switch (n.k) {
        case 'Block': push('block', n.pos, n.end, n.line); n.body.forEach(st); pop(n.eline); break;
        case 'Let': ex(n.init); declare(n.name, 'let', n.nline, n.ncol, n.pos); break;
        case 'Assign': ex(n.value); use(n.name, n.line, n.col, 'assign'); break;
        case 'ExprStmt': ex(n.expr); break;
        case 'Print': ex(n.arg); break;
        case 'Return': if (n.arg) ex(n.arg); break;
        case 'If': ex(n.cond); st(n.then); if (n.els) st(n.els); break;
        case 'While': ex(n.cond); st(n.body); break;
        case 'Fn':
          declare(n.name, 'fn', n.nline, n.ncol, n.pos);
          push('fn ' + n.name, n.pos, n.body.end, n.line);
          n.params.forEach(q => declare(q.name, 'param', q.line, q.col, q.pos));
          n.body.body.forEach(st); pop(n.body.eline); break;
      }
    };
    push('global', 0, Infinity, 1); ast.body.forEach(st); events.push({ e: 'end', line: 0 });
    return { decls, uses, errors, events, scopes };
  }
  // visible declarations at a source position (line, col)
  function visibleAt(R, src, line) {
    const lines = src.split('\n'); let pos = 0; for (let i = 0; i < line - 1; i++) pos += lines[i].length + 1; pos += lines[line - 1].length;
    const inside = s => R.scopes[s].start <= pos && pos <= R.scopes[s].end;
    const vis = new Map();
    R.decls.filter(d => !d.dup && inside(d.s) && d.pos <= pos).sort((a, b) => R.scopes[a.s].depth - R.scopes[b.s].depth).forEach(d => vis.set(d.name, d));
    return [...vis.values()];
  }

  // draw code with arrows from uses to declarations
  function arrowsSVG(src, R, o = {}) {
    const C = M.codeSVG(src, { cw: o.cw || 9.6, lh: o.lh || 28, x0: 40, y0: 30 });
    const at = (l, c) => C.toks.find(t => t.line === l && t.col === c);
    let back = '', arr = '', front = '';
    const span = i => { const u = R.uses[i]; return u.d < 0 ? 0 : Math.abs(u.line - R.decls[u.d].line); };
    const lanes = R.uses.map((_, i) => i).sort((a, b) => span(a) - span(b));
    R.decls.forEach(d => { const t = at(d.line, d.col); if (t) back += `<rect class="sc-decl ${o.declCls ? o.declCls(d) || '' : ''}" x="${t.x - 2}" y="${t.y - 16}" width="${t.w + 4}" height="21" rx="5"/>`; });
    R.uses.forEach((u, i) => {
      const t = at(u.line, u.col); if (!t) return;
      const sel = o.sel === i;
      if (u.d < 0) { let z = `M${t.x},${t.y + 5}`; for (let k = 0; k < Math.ceil(t.w / 4); k++) z += ' l2,3 l2,-3'; back += `<path class="sc-err" d="${z}"/>`; }
      else if (o.arrows !== false && (o.all || sel)) {
        const d = R.decls[u.d], dt = at(d.line, d.col); if (!dt) return;
        const lane = lanes.indexOf(i), xr = C.width + 18 + lane * 13, g1 = t.y + 8, g2 = dt.y + 8, r = 6, dir = g2 < g1 ? -1 : 1;
        const x1 = t.x + t.w / 2, x2 = dt.x + dt.w / 2;
        arr += `<path class="sc-arrow ${sel ? 'on' : ''}" d="M${x1},${t.y + 3} V${g1} H${xr - r} Q${xr},${g1} ${xr},${g1 + dir * r} V${g2 - dir * r} Q${xr},${g2} ${xr - r},${g2} H${x2} V${dt.y + 7}" marker-end="url(#scm${sel ? 'on' : ''})"/>`;
      }
      if (sel) back += `<rect class="sc-use on" x="${t.x - 2}" y="${t.y - 16}" width="${t.w + 4}" height="21" rx="5"/>`;
      if (o.click) front += `<rect class="sc-use" data-id="${i}" x="${t.x - 2}" y="${t.y - 16}" width="${t.w + 4}" height="21" rx="5"/>`;
    });
    const defs = `<defs><marker id="scm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" opacity=".6"/></marker><marker id="scmon" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--on)"/></marker></defs>`;
    const W = Math.max(C.width + 40 + R.uses.length * 13, o.minW || 0), H = C.height + 10;
    return { svg: M.SVG(W, H, defs + (o.pre ? o.pre(C) : '') + back + C.svg + arr + front, 0, 0), C, front };
  }

  // ---------- isometric stack of symbol tables ----------
  // levels: [{label, names:[{name, cls}], tag?, tagCls?}] drawn as slabs climbing up and back
  const LZ = 1.7, SW = 8, SD = 2.6;
  const lv = k => ({ y: -k * LZ, z: k * LZ });
  function slabs(levels) {
    let s = '';
    levels.forEach((t, k) => {
      const { y, z } = lv(k);
      s += Iso.box(0, y, z, SW, SD, 0.5, { cls: 'board', extra: Iso.textL(SW - 1.15, y + SD, z + 0.25, t.label, '', 11) });
      t.names.forEach((n, j) => s += Iso.box(0.35 + j * 1.7, y + 1.05, z + 0.5, 1.35, 1.35, 0.85, { cls: n.cls || '', extra: Iso.textL(1.02 + j * 1.7, y + 2.4, z + 0.92, n.name, '', 13) }));
      if (t.tag) s += Iso.pill(SW + 0.3, y + 1.3, z + 0.3, t.tag, t.tagCls || 'soft');
    });
    return s;
  }
  function stackSVG(tables, o = {}) {
    Iso.reset(24);
    let s = slabs(tables.map(t => ({ label: t.label, names: t.names.map(n => ({ name: n.name, cls: (o.lit && o.lit.s === t.s && o.lit.name === n.name ? 'on pop' : n.shadowed ? 'plain' : '') + (o.fresh === n.d ? ' pop' : '') })),
      tag: o.scan && o.scan.includes(t.s) ? (o.lit && o.lit.s === t.s ? 'found ✓' : 'not here') : null, tagCls: o.lit && o.lit.s === t.s ? 'on' : 'soft' })));
    if (!tables.length) s += Iso.box(0, 0, 0, SW, SD, 0.5, { cls: 'ghost' });
    const top = lv(Math.max(1, tables.length));
    s += Iso.pill(SW / 2, top.y + SD / 2, top.z + 0.6, o.title || 'scope stack', 'acc', 0);
    return Iso.svg(s, 20, 260, 300).replace('class="scene"', 'class="fe-svg"');
  }

  const P1 = 'let rate = 3;\nfn cost(n: int): int {\n  let fee = 2;\n  return n * rate + fee;\n}\nlet total = cost(10);\nprint(total);';
  const P2 = 'let x = 1;\nlet y = 10;\n{\n  let x = 2;\n  print(x + y);\n  {\n    let y = 20;\n    print(x + y);\n  }\n  print(y);\n}\nprint(x);';
  const P3 = 'let a = 5;\n{\n  let b = a + 1;\n  let a = b * 2;\n}\nprint(b);\nlet a = 0;\nc = a;';
  const P4 = 'let limit = 100;\nfn square(n: int): int {\n  let sq = n * n;\n  return sq;\n}\nfn twice(n: int): int {\n  return square(n) + square(n);\n}\nprint(twice(limit));';
  const P5 = 'let x = 1;\nfn show(): int { return x; }\nfn run(): int {\n  let x = 2;\n  return show();\n}\nprint(run());';

  // snapshot of the table stack after n events
  function snapshot(R, n) {
    const stk = [];
    for (let i = 0; i < n && i < R.events.length; i++) {
      const ev = R.events[i];
      if (ev.e === 'push') stk.push({ s: ev.s, label: ev.label, names: [] });
      if (ev.e === 'pop') stk.pop();
      if (ev.e === 'decl') stk[stk.length - 1].names.push({ name: ev.name, d: ev.d });
    }
    // mark shadowed names
    const seen = new Set();
    for (let k = stk.length - 1; k >= 0; k--) stk[k].names.forEach(nm => { nm.shadowed = seen.has(nm.name); }), stk[k].names.forEach(nm => seen.add(nm.name));
    return stk;
  }
  const evText = ev => !ev ? 'Press <b>Step</b> to start the resolver.' : ({
    push: `Entering <b>${ev.label}</b> scope: push a fresh table.`, pop: `Leaving <b>${ev.label}</b> scope: pop its table. Its names are gone.`,
    decl: `Declare <b>${ev.name}</b> in the top table.`, use: `Look up <b>${ev.name}</b>: found ${ev.hops ? ev.hops + ' table' + (ev.hops > 1 ? 's' : '') + ' down' : 'in the top table'}.`,
    miss: `Look up <b>${ev.name}</b>: not in any table. Error!`, dup: `<b>${ev.name}</b> is already in the top table. Error!`, end: 'Done: every name is resolved.' })[ev.e];

  Course.register({
    id: 'scopes',
    state: () => ({ sel: 3, ev: 0, src3: P3, vline: 3, dyn: false, rs: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Every name points somewhere', tag: 'Concept',
        body: `<p>The AST says <code>rate</code> is used on line 4, but which <code>rate</code>? The compiler must link every <b>use</b> of a name to its <b>declaration</b>. That step is called <b>name resolution</b>.</p>
               <p>Click any name that is <b>used</b> (not declared) to see the arrow the compiler draws. Declarations have a green box.</p>`,
        note: ['Why it matters', 'After this pass the compiler never looks at spellings again. Each use just holds a pointer to its declaration, like Clang\'s <code>DeclRefExpr</code> from the last lesson.'],
        scene(api) {
          const st = api.st, R = resolve(M.parse(P1)), F = M.frame(api);
          const draw = () => { F.draw(arrowsSVG(P1, R, { click: true, sel: st.sel, all: true, declCls: d => st.sel >= 0 && R.uses[st.sel].d === d.i ? 'on' : '' }).svg); api.refresh(); };
          M.onId(F.view, id => { st.sel = +id; draw(); });
          st.R1 = R; draw();
        },
        code: st => { const R = st.R1 || resolve(M.parse(P1)), u = R.uses[st.sel]; return { title: 'Resolved names', lines: R.uses.map((x, i) => `line ${x.line}: <span class="s">${x.name}</span> → declared on line <span class="n">${R.decls[x.d].line}</span> <span class="c">(${R.decls[x.d].kind})</span>`), hl: u ? [st.sel] : [] }; },
        panel: st => { const R = st.R1 || resolve(M.parse(P1)), u = R.uses[st.sel], d = u && R.decls[u.d]; return { title: u ? `Use of "${u.name}"` : 'Click a name', rows: u ? [{ k: 'Used on', v: 'line ' + u.line }, { k: 'Declared on', v: 'line ' + d.line, hl: true }, { k: 'Kind', v: d.kind === 'fn' ? 'function' : d.kind === 'param' ? 'parameter' : 'variable' }] : [], foot: `${R.uses.length} uses, ${R.decls.length} declarations in this program.` }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'A stack of tables', tag: 'Play',
        body: `<p>The resolver walks the AST keeping a <b>stack of symbol tables</b>, one per open scope. Entering <code>{</code> <b>pushes</b> a table; <code>}</code> <b>pops</b> it. A <code>let</code> adds a name to the top table.</p>
               <p>To look a name up, search from the <b>top</b> down. An inner <code>x</code> is found first, so it <b>shadows</b> the outer one. Step through it.</p>`,
        note: ['Shadowed', 'Dark cubes are shadowed: still alive, but hidden by a newer name above. When the inner block ends, the outer <code>x</code> is visible again.'],
        scene(api) {
          const st = api.st, R = st.R2 = resolve(M.parse(P2)); let timer = null;
          const F = M.frame(api, '', `<div class="fe-row"><button class="sbtn pri" data-a="step">Step ▸</button><button class="sbtn" data-a="play">▶ Auto</button><button class="sbtn" data-a="reset">Reset</button></div>`);
          const draw = () => {
            const ev = R.events[st.ev - 1], stk = snapshot(R, st.ev);
            const C = M.codeSVG(P2, { lh: 25, cw: 9.4, y0: 26 });
            const band = ev && ev.line ? `<rect class="sc-band" x="4" y="${26 + (ev.line - 1) * 25 - 18}" width="${C.width + 10}" height="25" rx="5"/>` : '';
            let mark = ''; if (ev && (ev.e === 'use' || ev.e === 'decl' || ev.e === 'miss')) { const t = C.toks.find(t => t.line === ev.line && t.col === ev.col); if (t) mark = `<rect class="sc-decl on" x="${t.x - 2}" y="${t.y - 16}" width="${t.w + 4}" height="21" rx="5"/>`; }
            const scan = ev && ev.e === 'use' ? stk.slice(stk.findIndex(t => t.s === ev.s)).map(t => t.s) : null;
            F.view.innerHTML = `<div class="sc-split">${M.SVG(C.width + 20, C.height, band + mark + C.svg).replace('fe-svg', 'fe-svg sc-code')}${stackSVG(stk, { lit: ev && ev.e === 'use' ? { s: ev.s, name: ev.name } : null, scan, fresh: ev && ev.e === 'decl' ? ev.d : -1, title: ev ? (ev.e === 'use' ? 'lookup: ' + ev.name : stk.length + ' table' + (stk.length === 1 ? '' : 's')) : 'empty' })}</div>`;
            api.refresh();
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const step = () => { if (st.ev >= R.events.length) { stop(); return; } st.ev++; draw(); const ev = R.events[st.ev - 1]; if (ev.e === 'use' && ev.name === 'x' && ev.hops === 0 && ev.line === 5) api.toast('Inner <b>x</b> shadows the outer one'); if (ev.e === 'end') stop(); };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'step') { stop(); step(); } if (a === 'play') { stop(); if (st.ev >= R.events.length) st.ev = 0; timer = setInterval(step, 800); } if (a === 'reset') { stop(); st.ev = 0; draw(); } });
          api.onLeave(stop); draw();
        },
        code: st => { const ev = st.R2 && st.R2.events[st.ev - 1], e = ev ? ev.e : ''; return { title: 'The resolver', lines: ['<span class="c">// enter { … }</span>', 'scopes.push(<span class="k">new</span> Map());', '<span class="c">// let x = …</span>', 'scopes.top().set(<span class="s">"x"</span>, decl);', '<span class="c">// a use of x: search innermost first</span>', '<span class="k">for</span> (<span class="k">const</span> s <span class="k">of</span> scopes.fromTop())', '  <span class="k">if</span> (s.has(<span class="s">"x"</span>)) <span class="k">return</span> s.get(<span class="s">"x"</span>);', 'error(<span class="s">"x is not declared"</span>);', '<span class="c">// leave }</span>', 'scopes.pop();'], hl: e === 'push' ? [1] : e === 'decl' ? [3] : e === 'use' ? [5, 6] : e === 'miss' ? [7] : e === 'pop' ? [9] : [] }; },
        panel: st => { const R = st.R2; if (!R) return { title: 'Resolver' }; const ev = R.events[st.ev - 1], stk = snapshot(R, st.ev); return { title: `Event ${st.ev} / ${R.events.length}`, rows: [{ k: 'Tables on stack', v: stk.length }, { k: 'Names visible', v: new Set(stk.flatMap(t => t.names.map(n => n.name))).size }, { k: 'Last lookup', v: ev && ev.e === 'use' ? `${ev.name} → line ${R.decls[ev.d].line}` : '–', hl: ev && ev.e === 'use' }], foot: evText(ev) }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Undeclared and duplicate', tag: 'Play',
        body: `<p>Two classic errors fall out of the table stack for free. A lookup that reaches the bottom without a match: <b>not declared</b>. A <code>let</code> whose name is already in the <b>top</b> table: <b>already declared</b>.</p>
               <p>Edit the code on the left. The arrows and red squiggles update as you type. Can you fix all three errors?</p>`,
        note: ['Same name, different scope', 'Redeclaring <code>a</code> inside the block is fine (it shadows). Redeclaring it in the <b>same</b> scope is the error. Rust allows even that, on purpose: it calls it shadowing too.'],
        scene(api) {
          const st = api.st, F = M.frame(api, '', `<div class="sc-errs" id="sc-e"></div>`);
          F.view.innerHTML = `<div class="sc-split"><textarea class="fe-ta" id="sc-ta" spellcheck="false">${esc(st.src3)}</textarea><div id="sc-v" style="flex:1;min-width:0;display:flex"></div></div>`;
          const ta = F.q('#sc-ta'), v = F.q('#sc-v'), er = F.q('#sc-e'); let had = null;
          const draw = () => {
            const r = M.tryParse(st.src3); st.R3 = null;
            if (r.err) { er.className = 'sc-errs'; er.textContent = `syntax error, line ${r.err.line}: ${r.err.message}`; api.refresh(); return; }
            const R = st.R3 = resolve(r.ast);
            v.innerHTML = arrowsSVG(st.src3, R, { all: true, cw: 9, lh: 26 }).svg;
            er.className = 'sc-errs' + (R.errors.length ? '' : ' ok');
            er.innerHTML = R.errors.length ? R.errors.map(e => `line ${e.line}: ${esc(e.msg)}`).join(' &nbsp;·&nbsp; ') : '✓ every name resolves';
            if (had > 0 && !R.errors.length) api.toast('All names resolved. <b>Clean!</b>'); had = R.errors.length;
            api.refresh();
          };
          ta.oninput = () => { st.src3 = ta.value; draw(); };
          draw();
        },
        code: st => { const R = st.R3; const lines = R ? R.errors.map(e => `mini.mini:${e.line}:${e.col}: <span class="k">error:</span> ${esc(e.msg)}`) : []; return { title: 'Compiler output', lines: lines.length ? lines : [R ? '<span class="c">// no errors: name resolution passed</span>' : '<span class="c">// fix the syntax first</span>'], hl: lines.map((_, i) => i) }; },
        panel: st => { const R = st.R3; return { title: 'Resolution', rows: R ? [{ k: 'Declarations', v: R.decls.length }, { k: 'Uses resolved', v: R.uses.filter(u => u.d >= 0).length }, { k: 'Errors', v: R.errors.length, hl: R.errors.length > 0 }] : [], foot: 'Notice <code>b</code>: declared inside the block, so it no longer exists on line 6.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Functions and parameters', tag: 'Concept',
        body: `<p>A function opens its own scope, and its <b>parameters</b> are the first names in it. Both functions here have an <code>n</code>: two separate variables that never meet.</p>
               <p>Click any line to see exactly which names are <b>visible</b> there (green). A function body can see globals, but never another function's locals.</p>`,
        note: ['Declared before use', 'Mini, like C, adds a name only when its declaration is reached, so <code>square</code> can be called from <code>twice</code> but not the other way round. C works around this with prototypes.'],
        scene(api) {
          const st = api.st, R = resolve(M.parse(P4)), F = M.frame(api);
          const n = P4.split('\n').length;
          const draw = () => {
            const vis = new Set(visibleAt(R, P4, st.vline).map(d => d.i));
            st.vis = visibleAt(R, P4, st.vline);
            F.draw(arrowsSVG(P4, R, { arrows: false, cw: 9.6, lh: 30, declCls: d => vis.has(d.i) ? 'vis' : 'hid',
              pre: C => Array.from({ length: n }, (_, i) => `<rect class="sc-band click ${i + 1 === st.vline ? 'sel' : ''}" data-id="${i + 1}" x="4" y="${C.y0 + i * C.lh - 20}" width="${C.width + 120}" height="${C.lh}" rx="6"/>`).join('') }).svg);
            api.refresh();
          };
          M.onId(F.view, id => { st.vline = +id; draw(); });
          draw();
        },
        code: st => ({ title: 'Scopes in this program', lines: ['global      { limit, square, twice }', '├─ fn square { n, sq }', '└─ fn twice  { n }'], hl: st.vline >= 2 && st.vline <= 5 ? [1] : st.vline >= 6 && st.vline <= 8 ? [2] : [0] }),
        panel: st => ({ title: `Visible on line ${st.vline}`, rows: (st.vis || []).map(d => ({ k: d.name, sub: d.kind === 'fn' ? 'function' : d.kind === 'param' ? 'parameter' : 'variable', v: 'line ' + d.line, hl: d.kind !== 'fn' && d.line > 1 })), foot: 'Names declared later on the same level are not visible yet.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Lexical vs dynamic scope', tag: 'Deep dive',
        body: `<p>Inside <code>show</code>, which <code>x</code> is meant? <b>Lexical</b> (static) scope says: the one visible where <code>show</code> was <b>written</b>, the global. <b>Dynamic</b> scope says: the most recent one on the <b>call stack</b>, <code>run</code>'s local.</p>
               <p>Almost every modern language is lexical. Run both and compare.</p>`,
        note: ['Closures', 'Lexical scope is what makes <b>closures</b> work: a function returned from another keeps the variables it was written next to. Emacs Lisp was purely dynamically scoped until Emacs 24 (2012) added opt-in lexical binding.'],
        scene(api) {
          const st = api.st; const T = [];
          const F = M.frame(api, `<div class="fe-row"><button class="sbtn ${st.dyn ? '' : 'pri'}" data-m="0">Lexical</button><button class="sbtn ${st.dyn ? 'pri' : ''}" data-m="1">Dynamic</button></div>`, `<div class="fe-row"><button class="sbtn pri" data-a="run">▶ Run</button></div>`);
          // frames: 0 global, 1 run, 2 show
          const draw = () => {
            const k = st.rs; // 0 idle, 1 call run, 2 run declares x, 3 call show, 4 lookup, 5 return/print
            const frames = [{ label: 'global', names: ['x', 'show', 'run'] }].concat(k >= 1 ? [{ label: 'run()', names: k >= 2 ? ['x'] : [] }] : []).concat(k >= 3 && k < 6 ? [{ label: 'show()', names: [] }] : []);
            Iso.reset(26);
            const tgt = st.dyn ? 1 : 0;
            let s = slabs(frames.map((f, i) => ({ label: f.label, names: f.names.map(nm => ({ name: nm, cls: k >= 4 && nm === 'x' ? (i === tgt ? 'on' : 'plain') : '' }))})));
            if (k === 4 || k === 5) { const A = lv(2), B = lv(tgt); s += Iso.line([[SW, A.y + 1.3, A.z + 0.25], [SW + 1.6, A.y + 1.3, A.z + 0.25], [SW + 1.6, B.y + 1.3, B.z + 0.25], [SW, B.y + 1.3, B.z + 0.25]], 'wire live'); }
            const tp = lv(frames.length); s += Iso.pill(SW / 2, tp.y + 1.3, tp.z + 0.6, ['press Run', 'call run()', 'run: let x = 2', 'call show()', st.dyn ? 'look up x: search down the call stack' : 'look up x: follow the static link', 'print → ' + (st.dyn ? 2 : 1)][Math.min(k, 5)], k === 5 ? 'acc' : 'soft');
            F.draw(Iso.svg(s, 30, 520, 360));
            api.refresh();
          };
          const run = () => { T.forEach(clearTimeout); T.length = 0; st.rs = 0; draw(); for (let i = 1; i <= 5; i++) T.push(setTimeout(() => { st.rs = i; draw(); if (i === 5) api.toast(st.dyn ? 'Dynamic scope prints <b>2</b>' : 'Lexical scope prints <b>1</b>'); }, i * 700)); };
          F.root.addEventListener('click', e => { const b = e.target.closest('[data-m],[data-a]'); if (!b) return; if (b.dataset.a) return run(); st.dyn = b.dataset.m === '1'; F.root.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); if (st.rs >= 4) draw(); });
          api.onLeave(() => T.forEach(clearTimeout)); draw();
        },
        code: st => ({ title: st.rs >= 5 ? `Output: ${st.dyn ? 2 : 1}` : 'The program (and a closure)', lines: P5.split('\n').map(M.hlLine).concat(['', '<span class="c">// closures need lexical scope (JavaScript):</span>', '<span class="k">function</span> counter() {', '  <span class="k">let</span> n = <span class="n">0</span>;', '  <span class="k">return</span> () => ++n;   <span class="c">// keeps n alive</span>', '}']), hl: st.rs === 1 ? [6] : st.rs === 2 ? [3] : st.rs === 3 ? [4] : st.rs === 4 ? [1] : st.rs === 5 ? [6] : [] }),
        panel: st => ({ title: st.dyn ? 'Dynamic scope' : 'Lexical scope', rows: [{ k: 'Decided', v: st.dyn ? 'at run time' : 'at compile time' }, { k: 'x inside show', v: st.dyn ? "run's x = 2" : 'global x = 1', hl: true }, { k: 'Used by', v: st.dyn ? 'early Lisps, bash' : 'C, Rust, JS, Python…' }], foot: 'Bash really is dynamic: a function sees the caller\'s <code>local</code> variables.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Every name now points at its declaration, so the next pass can attach <b>types</b> to them. Click names to replay the arrows. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Inside a block, <code>let x = 2;</code> hides an outer <code>x</code>. That is called…', o: ['Overloading', 'Shadowing', 'Hoisting', 'Inlining'], a: 1, why: 'The inner name is found first in the table stack, shadowing the outer one.' },
          { q: 'What happens to the symbol table when the resolver reaches <code>}</code>?', o: ['It is pushed', 'It is popped', 'It is copied', 'Nothing'], a: 1, why: 'The block\'s scope ends, so its table is popped and its names vanish.' },
          { q: 'With lexical scope, a free variable in a function refers to…', o: ['The caller\'s variable', 'The variable visible where the function was written', 'A random global', 'Whatever was assigned last'], a: 1, why: 'Lexical = decided by the program text, at compile time.' },
        ],
        scene(api) {
          const st = api.st, R = resolve(M.parse(P2)), F = M.frame(api); st.rq = st.rq ?? 2;
          const draw = () => F.draw(arrowsSVG(P2, R, { click: true, sel: st.rq, all: true, lh: 26, declCls: d => R.uses[st.rq] && R.uses[st.rq].d === d.i ? 'on' : '' }).svg);
          M.onId(F.view, id => { st.rq = +id; draw(); }); draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Name resolution', sub: 'use → declaration', v: 'arrows' }, { k: 'Symbol tables', sub: 'one per scope', v: 'a stack' }, { k: 'Shadowing', sub: 'inner hides outer', v: 'top first' }, { k: 'Errors', sub: 'undeclared · duplicate', v: 'free' }, { k: 'Lexical scope', sub: 'vs dynamic', v: 'compile time' }],
          foot: 'Next up: <b>type checking</b>, catching <code>1 + true</code> before the program ever runs.' }),
      },
    ],
  });
})();
