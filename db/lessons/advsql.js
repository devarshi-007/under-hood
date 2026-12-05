// Databases course · Advanced SQL: Subqueries, CTEs & Windows
(() => {
  // ---- shared helpers for these db lessons (guarded copy in each file; DBK belongs to the other lessons) ----
  window.DBA = window.DBA || (() => {
    const css = document.createElement('style'); css.id = 'dba-css';
    css.textContent = `svg .dba-t{fill:var(--ink);font:600 12px var(--sans)} svg .dba-b{fill:var(--ink);font:800 14px var(--sans)} svg .dba-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .dba-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dba-m{fill:var(--ink);font:700 12px var(--mono)} svg .dba-w{fill:#fff;font:700 12px var(--mono)} svg .dba-wb{fill:#fff;font:800 13px var(--sans)}
      svg .dba-big{fill:var(--ink);font:800 26px var(--mono)} svg .dba-acc{fill:var(--accent)} svg .dba-onc{fill:var(--on)} svg .dba-badc{fill:var(--bad)} svg .dba-err{fill:var(--bad);font:700 12px var(--mono)}
      svg .dba-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dba-r.alt{fill:var(--panel2)} svg .dba-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .dba-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .dba-r.full{fill:var(--accent);stroke:var(--accent)} svg .dba-r.hot{fill:var(--on);stroke:var(--on)}
      svg .dba-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .dba-r.badf{fill:var(--bad);stroke:var(--bad)}
      svg .dba-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2} svg .dba-r.okf{fill:#3fa34d;stroke:#3fa34d}
      svg .dba-r.blue{fill:color-mix(in srgb,#4a7fd4 22%,var(--panel));stroke:#4a7fd4;stroke-width:2} svg .dba-r.bluef{fill:#4a7fd4;stroke:#4a7fd4}
      svg .dba-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .dba-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4} svg .dba-r.none{fill:none;stroke:none}
      svg .dba-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dba-l.acc{stroke:var(--accent);stroke-width:2.5} svg .dba-l.on{stroke:var(--on);stroke-width:3} svg .dba-l.bad{stroke:var(--bad);stroke-width:2.5} svg .dba-l.thin{stroke-width:1;stroke:var(--line)} svg .dba-l.dash{stroke-dasharray:5 4}
      svg .dba-l.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:dba-flow .5s linear infinite} @keyframes dba-flow{to{stroke-dashoffset:-14}}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover>.dba-r{stroke:var(--accent);stroke-width:2.5}
      svg .dba-pop{animation:dba-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes dba-pop{from{transform:translateY(-8px);opacity:.3}}
      svg .dba-blink{animation:dba-blink 1.1s infinite} @keyframes dba-blink{50%{opacity:.35}}
      .dba-sql{font:600 13px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;flex:1;max-width:620px;outline:none}
      .dba-sql:focus{border-color:var(--accent)} .dba-chip{font:700 12px var(--mono);padding:5px 9px} .sbtn.dba-sel{background:var(--accent);border-color:var(--accent);color:#fff}
      .dba-bar{display:flex;flex-direction:column;gap:6px;align-items:center;width:100%} .dba-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;width:100%}
      .dba-lab{font:700 12px var(--mono);color:var(--ink2)}`;
    if (!document.getElementById('dba-css')) document.head.appendChild(css);
    const D = {};
    D.SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="dba-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="dba-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="dba-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="dba-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    D.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="dba-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    D.T = (x, y, s, c = 'dba-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    D.L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="dba-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    D.K = s => `<span class="k">${s}</span>`; D.C = s => `<span class="c">${s}</span>`; D.N = s => `<span class="n">${s}</span>`; D.S = s => `<span class="s">${s}</span>`;
    D.sql = line => D.esc(line).replace(/(--.*)$/, '<span class="c">$1</span>').replace(/('[^']*')/g, '<span class="s">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|IN|EXISTS|IS|ORDER BY|GROUP BY|PARTITION BY|HAVING|JOIN|LEFT JOIN|ON|AS|WITH|RECURSIVE|UNION ALL|UNION|OVER|ROWS|RANGE|BETWEEN|UNBOUNDED|PRECEDING|FOLLOWING|CURRENT ROW|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|ADD|COLUMN|TABLE|INDEX|CONCURRENTLY|PRIMARY KEY|FOREIGN KEY|REFERENCES|CASCADE|RESTRICT|CHECK|UNIQUE|DEFAULT|CONSTRAINT|BEGIN|COMMIT|LIMIT|DESC|ASC|NULL|DISTINCT|CASE|WHEN|THEN|ELSE|END|EXPLAIN|ANALYZE|integer|bigint|text|numeric|jsonb|boolean|date|timestamptz|uuid|serial|GENERATED ALWAYS AS IDENTITY)\b/g, '<span class="k">$1</span>');
    D.fmt = v => v === null || v === undefined ? 'NULL' : typeof v === 'boolean' ? (v ? 'true' : 'false') : typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 100) / 100) : String(v);
    // small table grid. o: {cw, rh, title, key, cls(ri)->class, dim:Set, rid(ri)->id, hdr(ci)->class}
    D.table = (x, y, cols, rows, o = {}) => {
      const cw = o.cw || cols.map(() => 80), rh = o.rh || 24, W = cw.reduce((a, b) => a + b, 0);
      let s = '';
      if (o.title) s += D.T(x, y - 8, o.title, 'dba-b', 'start');
      s += D.R(x, y, W, rh, 'dark', 6);
      let cx = x; cols.forEach((c, i) => { s += D.T(cx + 7, y + rh / 2 + 4, (o.key === i ? '🔑' : '') + c, 'dba-w', 'start'); cx += cw[i]; });
      rows.forEach((r, ri) => {
        const yy = y + rh * (ri + 1), cls = o.cls ? o.cls(ri) : (ri % 2 ? 'alt' : '');
        s += `<g ${o.rid ? `data-id="${o.rid(ri)}"` : ''} ${o.dim && o.dim.has(ri) ? 'opacity=".32"' : ''}>` + D.R(x, yy, W, rh, cls, 0);
        cx = x; r.forEach((v, i) => { s += D.T(cx + 7, yy + rh / 2 + 4, D.esc(D.fmt(v)), 'dba-m', 'start', v === null ? 'style="fill:var(--ink3);font-style:italic"' : ''); cx += cw[i]; });
        s += '</g>';
      });
      return s;
    };
    // horizontal meter
    D.meter = (x, y, w, label, frac, txt, cls = 'full') => D.T(x, y - 5, label, 'dba-s', 'start') + D.R(x, y, w, 14, 'alt', 4) + D.R(x, y, Math.max(3, w * Math.min(1, Math.max(0, frac))), 14, cls, 4) + D.T(x + w, y - 5, txt, 'dba-m', 'end');
    // arc gauge 0..1
    D.gauge = (cx, cy, r, frac, big, small, cls = 'var(--accent)') => {
      const a = f => Math.PI * (1 - f), px = f => cx + r * Math.cos(a(f)), py = f => cy - r * Math.sin(a(f)), f = Math.min(0.999, Math.max(0.001, frac));
      return `<path d="M${px(0)},${py(0)} A${r},${r} 0 0 1 ${px(1)},${py(1)}" style="fill:none;stroke:var(--line);stroke-width:16;stroke-linecap:round"/>
        <path d="M${px(0)},${py(0)} A${r},${r} 0 0 1 ${px(f)},${py(f)}" style="fill:none;stroke:${cls};stroke-width:16;stroke-linecap:round;transition:all .3s"/>` + D.T(cx, cy - 8, big, 'dba-big') + D.T(cx, cy + 14, small, 'dba-s');
    };
    D.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    D.pick = (o, sel, attr) => o.querySelectorAll(`[${attr}]`).forEach(b => b.classList.toggle('dba-sel', b.getAttribute(attr) === String(sel)));
    return D;
  })();
  const { SVG, R, T, L, K, C, N, esc, fmt } = DBA;

  // ---------------- data: a small company ----------------
  const DB = {
    emp: { cols: ['id', 'name', 'dept', 'salary', 'boss'], rows: [
      [1, 'Ada', 'Eng', 180, null], [2, 'Bo', 'Eng', 120, 1], [3, 'Cy', 'Eng', 120, 2], [4, 'Di', 'Sales', 110, 1], [5, 'Ed', 'Sales', 70, 4],
      [6, 'Fay', 'Eng', 95, 3], [7, 'Gus', 'Ops', 80, 1], [8, 'Hal', 'Sales', 85, 4], [9, 'Ivy', 'Ops', null, 7]] },
    dept: { cols: ['dname', 'floor'], rows: [['Eng', 2], ['Sales', 1], ['Ops', 2], ['HR', 3]] },
  };
  const EMP = DB.emp.rows;

  // ---------------- a tiny SQL engine with subqueries (3-valued logic) ----------------
  const KW = new Set(['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'EXISTS', 'IS', 'NULL', 'AS', 'ORDER', 'BY', 'DESC', 'ASC', 'DISTINCT', 'LIMIT']);
  const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
  function lex(src) {
    const re = /\s*(?:(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)|(<=|>=|<>|!=|[=<>(),*+\-\/;]))/y, out = [];
    re.lastIndex = 0;
    while (re.lastIndex < src.length) {
      const at = re.lastIndex; if (/^\s*$/.test(src.slice(at))) break;
      const m = re.exec(src);
      if (!m) throw new Error(`syntax error at or near "${src.slice(at).trim().split(/\s/)[0]}"`);
      if (m[1] != null) out.push({ t: 'num', v: +m[1] });
      else if (m[2] != null) out.push({ t: 'str', v: m[2].replace(/''/g, "'") });
      else if (m[3] != null) { const u = m[3].toUpperCase(); out.push(KW.has(u) || AGG.has(u) ? { t: 'kw', v: u } : { t: 'id', v: m[3].toLowerCase() }); }
      else out.push({ t: 'op', v: m[4] === '!=' ? '<>' : m[4] });
    }
    return out;
  }
  let SUBID = 0;
  function parse(src) {
    const tk = lex(src); let p = 0; SUBID = 0;
    const peek = (v, k = 0) => { const t = tk[p + k]; return !!t && (v == null || t.v === v); };
    const eat = v => peek(v) ? tk[p++] : null;
    const bad = () => new Error(`syntax error at or near "${tk[p] ? tk[p].v : 'end of input'}"`);
    const need = v => { const t = eat(v); if (!t) throw bad(); return t; };
    const ident = () => { const t = tk[p]; if (!t || t.t !== 'id') throw bad(); p++; return t.v; };
    function primary() {
      const t = tk[p]; if (!t) throw new Error('syntax error at end of input');
      if (t.t === 'num') { p++; return { k: 'num', v: t.v }; }
      if (t.t === 'str') { p++; return { k: 'str', v: t.v }; }
      if (t.v === 'NULL') { p++; return { k: 'null' }; }
      if (t.v === 'EXISTS') { p++; need('('); const q = query(); need(')'); return { k: 'exists', q, id: ++SUBID }; }
      if (t.v === '(') { p++; if (peek('SELECT')) { const q = query(); need(')'); return { k: 'sub', q, id: ++SUBID }; } const e = expr(); need(')'); return e; }
      if (t.t === 'kw' && AGG.has(t.v)) { p++; need('('); let arg = null; if (eat('*')) { if (t.v !== 'COUNT') throw bad(); } else arg = expr(); need(')'); return { k: 'agg', f: t.v, arg }; }
      if (t.t === 'id') { p++; const [a, b] = t.v.split('.'); return b ? { k: 'col', t: a, c: b } : { k: 'col', c: a }; }
      throw bad();
    }
    function mul() { let l = primary(); while (peek('*') || peek('/')) { const op = tk[p++].v; l = { k: 'bin', op, l, r: primary() }; } return l; }
    function add() { let l = mul(); while (peek('+') || peek('-')) { const op = tk[p++].v; l = { k: 'bin', op, l, r: mul() }; } return l; }
    function cmp() {
      const l = add();
      for (const op of ['=', '<>', '<=', '>=', '<', '>']) if (eat(op)) return { k: 'bin', op, l, r: add() };
      if (eat('IS')) { const neg = !!eat('NOT'); need('NULL'); return { k: 'isnull', e: l, neg }; }
      const neg = peek('NOT') && peek('IN', 1); if (neg) p++;
      if (eat('IN')) {
        need('(');
        if (peek('SELECT')) { const q = query(); need(')'); return { k: 'in', l, sub: { q, id: ++SUBID }, neg }; }
        const list = []; do list.push(expr()); while (eat(',')); need(')'); return { k: 'in', l, list, neg };
      }
      return l;
    }
    function not() { return eat('NOT') ? { k: 'not', e: not() } : cmp(); }
    function and() { let l = not(); while (eat('AND')) l = { k: 'bin', op: 'AND', l, r: not() }; return l; }
    function expr() { let l = and(); while (eat('OR')) l = { k: 'bin', op: 'OR', l, r: and() }; return l; }
    function query() {
      const q = { cols: [] };
      need('SELECT'); q.distinct = !!eat('DISTINCT');
      if (eat('*')) q.star = true;
      else do { const e = expr(); let alias = null; if (eat('AS')) alias = ident(); else if (tk[p] && tk[p].t === 'id') alias = ident(); q.cols.push({ e, alias }); } while (eat(','));
      need('FROM'); const t = ident(); let a = t; eat('AS'); if (tk[p] && tk[p].t === 'id') a = ident(); q.from = { t, a };
      if (eat('WHERE')) q.where = expr();
      if (eat('ORDER')) { need('BY'); q.order = []; do { const e = expr(); const desc = !!eat('DESC'); if (!desc) eat('ASC'); q.order.push({ e, desc }); } while (eat(',')); }
      if (eat('LIMIT')) { const n = tk[p++]; if (!n || n.t !== 'num') throw new Error('LIMIT needs a number'); q.limit = n.v; }
      return q;
    }
    const q = query(); eat(';');
    if (p < tk.length) throw bad();
    return q;
  }
  const show = e => !e ? '' : e.k === 'col' ? (e.t ? e.t + '.' : '') + e.c : e.k === 'num' ? String(e.v) : e.k === 'str' ? `'${e.v}'` : e.k === 'null' ? 'NULL'
    : e.k === 'agg' ? `${e.f}(${e.arg ? show(e.arg) : '*'})` : e.k === 'not' ? `NOT ${show(e.e)}` : e.k === 'isnull' ? `${show(e.e)} IS ${e.neg ? 'NOT ' : ''}NULL`
    : e.k === 'sub' ? '(subquery)' : e.k === 'exists' ? 'EXISTS(…)' : e.k === 'in' ? `${show(e.l)} ${e.neg ? 'NOT ' : ''}IN (…)` : `${show(e.l)} ${e.op} ${show(e.r)}`;
  const hasAgg = e => !!e && e.k !== 'sub' && e.k !== 'exists' && (e.k === 'agg' || [e.l, e.r, e.e].some(hasAgg));
  // static check: does subquery q reference columns of an outer query?
  function outerRefs(q) {
    const loc = DB[q.from.t], refs = [];
    const walk = e => {
      if (!e) return;
      if (e.k === 'col') { const local = e.t ? (e.t === q.from.a || e.t === q.from.t) : loc && loc.cols.includes(e.c); if (!local) refs.push(e); return; }
      if (e.k === 'sub' || e.k === 'exists') { outerRefs(e.q).forEach(r => { if (!(r.t ? (r.t === q.from.a || r.t === q.from.t) : loc && loc.cols.includes(r.c))) refs.push(r); }); return; }
      if (e.k === 'in') { walk(e.l); (e.list || []).forEach(walk); if (e.sub) outerRefs(e.sub.q).forEach(r => { if (!(r.t ? (r.t === q.from.a || r.t === q.from.t) : loc && loc.cols.includes(r.c))) refs.push(r); }); return; }
      [e.l, e.r, e.e, e.arg].forEach(walk);
    };
    q.cols.forEach(c => walk(c.e)); walk(q.where); return refs;
  }
  const tv = v => v === null ? 'NULL' : v === true ? 'TRUE' : v === false ? 'FALSE' : fmt(v);

  // run(src) → { cols, rows, trace:[{ri, row, pass, subs:[{id,kind,table,scanned,matched,cached,val,params}], out}], reads, execs, top }
  function run(src) {
    const top = parse(src);
    const cache = new Map(); let reads = 0, execs = 0, curRec = null;
    function exec(q, env, mode, depth) {
      const tb = DB[q.from.t]; if (!tb) throw new Error(`relation "${q.from.t}" does not exist`);
      const resolve = (e, frames) => {
        for (let i = frames.length - 1; i >= 0; i--) {
          const f = frames[i];
          if (e.t ? (e.t === f.a || e.t === f.t) : DB[f.t].cols.includes(e.c)) {
            const ci = DB[f.t].cols.indexOf(e.c); if (ci < 0) throw new Error(`column ${e.t}.${e.c} does not exist`); return f.row ? f.row[ci] : null;
          }
        }
        throw new Error(e.t ? `missing FROM-clause entry for table "${e.t}"` : `column "${e.c}" does not exist`);
      };
      const subRun = (node, frames, kind) => {
        const corr = outerRefs(node.q).length > 0;
        const params = corr ? outerRefs(node.q).map(r => `${show(r)} = ${fmt(resolve(r, frames))}`) : [];
        if (!corr && cache.has(node.id)) { const c = cache.get(node.id); if (depth === 0 && curRec) curRec.subs.push({ ...c.rec, cached: true }); return c.res; }
        const rec = { id: node.id, kind, table: node.q.from.t, scanned: [], matched: [], params, corr };
        const res = exec(node.q, frames, kind, depth + 1, rec);
        rec.scanned = res.scanned; rec.matched = res.matched; execs++;
        if (kind === 'scalar') { if (res.rows.length > 1) throw new Error('more than one row returned by a subquery used as an expression'); }
        if ((kind === 'scalar' || kind === 'in') && res.cols.length !== 1) throw new Error(res.cols.length > 1 ? 'subquery has too many columns' : 'subquery must return only one column');
        rec.val = kind === 'exists' ? res.rows.length > 0 : kind === 'scalar' ? (res.rows[0] ? res.rows[0][0] : null) : res.rows.map(r => r[0]);
        if (depth === 0 && curRec) curRec.subs.push(rec);
        if (!corr) cache.set(node.id, { res: rec.val, rec });
        return rec.val;
      };
      const ev = (e, frames, grp) => {
        switch (e.k) {
          case 'num': case 'str': return e.v;
          case 'null': return null;
          case 'col': return resolve(e, grp ? [...frames.slice(0, -1), { ...frames[frames.length - 1], row: grp[0] || null }] : frames);
          case 'agg': {
            if (!grp) throw new Error('aggregate functions are not allowed in WHERE');
            if (!e.arg) return grp.length;
            const vs = grp.map(r => ev(e.arg, [...frames.slice(0, -1), { ...frames[frames.length - 1], row: r }])).filter(v => v !== null);
            if (e.f === 'COUNT') return vs.length; if (!vs.length) return null;
            if (e.f === 'SUM') return vs.reduce((a, b) => a + b, 0);
            if (e.f === 'AVG') return vs.reduce((a, b) => a + b, 0) / vs.length;
            return vs.reduce((a, b) => (e.f === 'MIN' ? b < a : b > a) ? b : a);
          }
          case 'sub': return subRun(e, frames, 'scalar');
          case 'exists': return subRun(e, frames, 'exists');
          case 'not': { const v = ev(e.e, frames, grp); return v === null ? null : !v; }
          case 'isnull': { const v = ev(e.e, frames, grp) === null; return e.neg ? !v : v; }
          case 'in': {
            const l = ev(e.l, frames, grp), list = e.sub ? subRun(e.sub, frames, 'in') : e.list.map(x => ev(x, frames, grp));
            let r;
            if (!list.length) r = false; else if (l === null) r = null;
            else if (list.some(v => v !== null && v === l)) r = true; else if (list.some(v => v === null)) r = null; else r = false;
            return e.neg ? (r === null ? null : !r) : r;
          }
          case 'bin': {
            if (e.op === 'AND') { const l = ev(e.l, frames, grp); if (l === false) return false; const r = ev(e.r, frames, grp); return r === false ? false : l === null || r === null ? null : true; }
            if (e.op === 'OR') { const l = ev(e.l, frames, grp); if (l === true) return true; const r = ev(e.r, frames, grp); return r === true ? true : l === null || r === null ? null : false; }
            const l = ev(e.l, frames, grp), r = ev(e.r, frames, grp);
            if (l === null || r === null) return null;
            if (['+', '-', '*', '/'].includes(e.op) && (typeof l !== 'number' || typeof r !== 'number')) throw new Error(`operator does not exist: text ${e.op} integer`);
            if (typeof l !== typeof r) throw new Error(`invalid input syntax for type integer: "${typeof l === 'string' ? l : r}"`);
            switch (e.op) { case '=': return l === r; case '<>': return l !== r; case '<': return l < r; case '>': return l > r; case '<=': return l <= r; case '>=': return l >= r;
              case '+': return l + r; case '-': return l - r; case '*': return l * r; case '/': if (r === 0) throw new Error('division by zero'); return Number.isInteger(l) && Number.isInteger(r) ? Math.trunc(l / r) : l / r; }
          }
        }
      };
      const frame = r => [...env, { t: q.from.t, a: q.from.a, row: r }];
      const scanned = [], matched = [], kept = [], trace = [];
      for (let ri = 0; ri < tb.rows.length; ri++) {
        const row = tb.rows[ri]; reads++; scanned.push(ri);
        if (depth === 0) curRec = { ri, row, subs: [], pass: true };
        const pass = q.where ? ev(q.where, frame(row)) : true;
        if (depth === 0) { curRec.pass = pass; trace.push(curRec); }
        if (pass === true) { matched.push(ri); kept.push(row); if (mode === 'exists') break; }
      }
      let cols = q.star ? tb.cols.map(c => ({ e: { k: 'col', c }, alias: c })) : q.cols;
      const name = c => c.alias || (c.e.k === 'col' ? c.e.c : c.e.k === 'agg' ? c.e.f.toLowerCase() : c.e.k === 'num' ? '?column?' : c.e.k === 'sub' ? (c.e.q.cols[0] && c.e.q.cols[0].e.k === 'agg' ? c.e.q.cols[0].e.f.toLowerCase() : '?column?') : '?column?');
      let out;
      if (cols.some(c => hasAgg(c.e))) {
        cols.forEach(c => { const chk = e => { if (!e || e.k === 'agg' || e.k === 'sub') return; if (e.k === 'col' && (e.t ? e.t === q.from.a || e.t === q.from.t : tb.cols.includes(e.c))) throw new Error(`column "${show(e)}" must appear in the GROUP BY clause or be used in an aggregate function`); [e.l, e.r, e.e].forEach(chk); }; chk(c.e); });
        out = [{ v: cols.map(c => ev(c.e, frame(null), kept)), row: null }];
      } else {
        out = kept.map((r, i) => {
          if (depth === 0) curRec = trace.find(t => t.row === r);
          const v = cols.map(c => ev(c.e, frame(r)));
          if (depth === 0) curRec.out = v;
          return { v, row: r };
        });
      }
      if (q.distinct) { const seen = new Set(); out = out.filter(o => { const k = JSON.stringify(o.v); if (seen.has(k)) return false; seen.add(k); return true; }); }
      if (q.order) {
        const names = cols.map(name);
        const key = (o, e) => e.k === 'num' ? o.v[e.v - 1] : e.k === 'col' && !e.t && names.includes(e.c) ? o.v[names.indexOf(e.c)] : ev(e, frame(o.row));
        out.sort((x, y) => { for (const { e, desc } of q.order) { const a = key(x, e), b = key(y, e); if (a === b) continue; if (a === null) return desc ? -1 : 1; if (b === null) return desc ? 1 : -1; return (a < b ? -1 : 1) * (desc ? -1 : 1); } return 0; });
      }
      if (q.limit != null) out = out.slice(0, q.limit);
      return { cols: cols.map(name), rows: out.map(o => o.v), scanned, matched, trace };
    }
    const res = exec(top, [], 'top', 0);
    return { ...res, reads, execs, top };
  }

  // ---------------- the subquery playground ----------------
  const P1 = [
    ['scalar', 'SELECT name, salary FROM emp WHERE salary > (SELECT AVG(salary) FROM emp);'],
    ['IN', 'SELECT name, dept FROM emp WHERE dept IN (SELECT dname FROM dept WHERE floor = 2);'],
    ['EXISTS', 'SELECT name FROM emp e WHERE EXISTS (SELECT 1 FROM emp r WHERE r.boss = e.id);'],
    ['correlated', 'SELECT name, dept, salary FROM emp e WHERE salary > (SELECT AVG(salary) FROM emp d WHERE d.dept = e.dept);'],
    ['in SELECT', 'SELECT name, (SELECT COUNT(*) FROM emp r WHERE r.boss = e.id) AS reports FROM emp e;'],
  ];
  const P5 = [
    ['NOT IN', 'SELECT name FROM emp WHERE id NOT IN (SELECT boss FROM emp);'],
    ['NOT EXISTS', 'SELECT name FROM emp e WHERE NOT EXISTS (SELECT 1 FROM emp r WHERE r.boss = e.id);'],
    ['NOT IN, fixed', 'SELECT name FROM emp WHERE id NOT IN (SELECT boss FROM emp WHERE boss IS NOT NULL);'],
  ];
  const CW = { emp: [34, 46, 56, 58, 46], dept: [70, 50] };
  const mark = p => p === true ? '✓' : p === false ? '✗' : '?';
  function playground(api, presets, key) {
    const st = api.st, S = st[key]; let tm = null;
    const exec = () => { try { S.res = run(S.sql); S.err = null; } catch (e) { S.res = null; S.err = e.message; } S.k = S.res ? S.res.trace.length : 0; };
    const draw = () => {
      const r = S.res; let s = '';
      if (S.err) { s += R(20, 150, 660, 56, 'bad', 10) + T(36, 183, 'ERROR:  ' + esc(S.err), 'dba-err', 'start'); api.svg(SVG(700, 560, s)); return; }
      const tr = r.trace, k = Math.min(S.k, tr.length), cur = k < tr.length ? tr[k] : null, ot = r.top.from.t, ocw = CW[ot];
      const oy = 128, rh = 23;
      s += T(20, oy - 10, `outer: ${ot}${r.top.from.a !== ot ? ' ' + r.top.from.a : ''}`, 'dba-b', 'start');
      s += DBA.table(36, oy, DB[ot].cols, DB[ot].rows, { cw: ocw, rh, cls: ri => cur && cur.ri === ri ? 'on' : ri < k ? (tr[ri].pass === true ? 'acc' : '') : ri % 2 ? 'alt' : '', dim: new Set(tr.filter((t, i) => i < k && t.pass !== true).map(t => t.ri)) });
      tr.forEach((t, i) => { if (i < k) s += T(26, oy + rh * (i + 1) + 16, mark(t.pass), 'dba-b', 'middle', `style="fill:${t.pass === true ? 'var(--accent)' : t.pass === null ? 'var(--on)' : 'var(--bad)'}"`); });
      // inner table: the subquery for the current (or last) outer row
      const show_ = cur || tr[tr.length - 1], sub = show_ && show_.subs[0];
      const ix = 420, mx = 348, ow = 36 + ocw.reduce((a, b) => a + b, 0);
      let verdict = '';
      if (sub) {
        const it = sub.table, sc = new Set(sub.scanned), mt = new Set(sub.matched);
        s += T(ix, oy - 10, `subquery: ${it}`, 'dba-b', 'start') + T(680, oy - 10, sub.cached ? 'cached: ran once' : sub.corr ? 'correlated: re-runs' : 'ran once', 'dba-s', 'end', `style="fill:${sub.cached || !sub.corr ? 'var(--accent)' : 'var(--on)'}"`);
        s += DBA.table(ix, oy, DB[it].cols, DB[it].rows, { cw: CW[it], rh, cls: ri => mt.has(ri) ? 'on' : sc.has(ri) ? 'acc' : ri % 2 ? 'alt' : '', dim: new Set(DB[it].rows.map((_, i) => i).filter(i => !sc.has(i))) });
        const oyRow = oy + rh * ((cur ? cur.ri : show_.ri) + 1) + rh / 2;
        s += `<path class="dba-l ${sub.corr ? 'on' : 'acc'}" d="M ${ow + 4} ${oyRow} C ${mx} ${oyRow}, ${mx} ${oy + 30}, ${ix - 6} ${oy + 30}" marker-end="url(#dba-aro)"/>`;
        if (sub.params.length) { s += T(mx, oy + 120, 'outer value', 'dba-s'); sub.params.forEach((pp, j) => s += R(mx - 64, oy + 128 + j * 26, 128, 22, 'on', 11) + T(mx, oy + 143 + j * 26, esc(pp.length > 17 ? pp.slice(0, 16) + '…' : pp), 'dba-m', 'middle', 'style="font-size:11px"')); }
        if (sub.kind === 'exists' && sub.val && sub.scanned.length < DB[it].rows.length) s += T(mx, oy + 200, `stopped after ${sub.scanned.length}`, 'dba-s') + T(mx, oy + 216, 'rows: one match', 'dba-s') + T(mx, oy + 232, 'is enough', 'dba-s');
        const v = sub.kind === 'in' ? '(' + sub.val.map(fmt).join(', ') + ')' : tv(sub.val);
        verdict = `${sub.kind === 'exists' ? 'EXISTS' : sub.kind === 'in' ? 'list' : 'subquery'} → ${v.length > 30 ? v.slice(0, 29) + '…' : v}  ·  `;
      } else s += T(ix, oy + 20, 'no subquery in this query', 'dba-s', 'start');
      const vy = 386;
      if (cur) s += R(20, vy - 18, 660, 28, 'alt', 8) + T(32, vy, esc(`row ${cur.ri + 1} (${cur.row[1]}): ${verdict}WHERE → ${tv(cur.pass)}${cur.pass === null ? ' (dropped)' : ''}`), 'dba-m', 'start');
      else s += T(32, vy, `done: ${r.reads} row reads, ${r.execs} subquery execution${r.execs === 1 ? '' : 's'}`, 'dba-b', 'start', 'style="fill:var(--accent)"');
      // result so far
      const done = cur ? tr.slice(0, k).filter(t => t.out) : null, rows = cur ? done.map(t => t.out) : r.rows;
      s += T(20, 422, `RESULT${cur ? ' so far' : ''} (${rows.length} row${rows.length === 1 ? '' : 's'})`, 'dba-s', 'start');
      const cw = r.cols.map((c, i) => Math.max(52, Math.min(120, 16 + 7.6 * Math.max(c.length, ...rows.map(x => fmt(x[i]).length)))));
      const per = 4, shown = rows.slice(0, per * 2);
      [0, 1].forEach(b => { const part = shown.slice(b * per, b * per + per); if (part.length) s += DBA.table(20 + b * 340, 432, r.cols, part, { cw, rh: 22, cls: () => 'acc' }); });
      if (rows.length > per * 2) s += T(680, 422, `+${rows.length - per * 2} more`, 'dba-s', 'end');
      api.svg(SVG(700, 560, s));
    };
    const o = api.overlay(`<div class="dba-bar"><div class="dba-row"><input class="dba-sql" id="as-q" spellcheck="false" autocomplete="off"><button class="sbtn pri" id="as-run">▶ Run</button></div>
      <div class="dba-row">${presets.map(([n], i) => `<button class="sbtn dba-chip" data-p="${i}">${n}</button>`).join('')}<span class="dba-lab">│</span><button class="sbtn dba-chip" data-a="step">Step row</button><button class="sbtn dba-chip" data-a="play">Play</button></div></div>`);
    const inp = o.querySelector('#as-q'); inp.value = S.sql;
    const stop = () => { clearInterval(tm); tm = null; };
    const go = (animate) => { stop(); S.sql = inp.value; exec(); if (animate && S.res) { S.k = 0; tm = setInterval(() => { S.k++; draw(); api.refresh(); if (S.k >= S.res.trace.length) stop(); }, 650); } draw(); api.refresh(); };
    o.querySelector('#as-run').onclick = () => go(false);
    inp.onkeydown = e => { if (e.key === 'Enter') go(false); };
    o.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.p) { inp.value = presets[+b.dataset.p][1]; DBA.pick(o, b.dataset.p, 'data-p'); go(true); }
      if (b.dataset.a === 'step' && S.res) { stop(); S.k = S.k >= S.res.trace.length ? 0 : S.k + 1; draw(); api.refresh(); }
      if (b.dataset.a === 'play') go(true);
    });
    api.onLeave(stop);
    exec(); draw();
  }
  const pgCode = key => st => {
    const S = st[key];
    const parts = S.sql.replace(/\s+(FROM|WHERE|ORDER BY|LIMIT)\b/gi, '\n$1').replace(/\(SELECT/gi, '(\nSELECT').split('\n').map(l => l.trim());
    let depth = 0; const lines = [], hl = [];
    parts.forEach(l => { lines.push(' '.repeat(depth * 4) + DBA.sql(l)); if (depth) hl.push(lines.length - 1); depth += (l.match(/\(/g) || []).length - (l.match(/\)/g) || []).length; });
    const r = S.res, sub = r && r.trace.find(t => t.subs.length);
    lines.push('');
    if (sub) {
      const s0 = sub.subs[0];
      lines.push(C('-- EXPLAIN (PostgreSQL) shows it as:'), s0.corr ? '  Filter: (… (SubPlan 1))   ' + C('-- re-run per row') : s0.kind === 'in' ? '  Filter: (hashed SubPlan 1)   ' + C('-- run once, hashed') : '  InitPlan 1   ' + C('-- run once, result reused'));
      if (s0.kind === 'exists' || s0.kind === 'in') lines.push(C('-- (the real planner usually turns EXISTS/IN'), C('--  into a semi-join; see the Deep dive)'));
    }
    return { title: 'psql', lines, hl: S.err ? [] : hl };
  };
  const pgPanel = key => st => {
    const S = st[key], r = S.res;
    if (!r) return { title: 'Engine', rows: [{ k: 'Error', v: 'see stage', hl: true }] };
    const nsub = r.trace.reduce((a, t) => a + t.subs.filter(x => !x.cached).length, 0), corr = r.trace.some(t => t.subs.some(x => x.corr));
    return { title: 'Engine counters', rows: [{ k: 'Outer rows checked', v: `${Math.min(S.k, r.trace.length)} / ${r.trace.length}`, hl: S.k < r.trace.length },
      { k: 'Subquery runs', sub: corr ? 'correlated' : 'uncorrelated', v: r.execs, hl: corr }, { k: 'Total row reads', v: r.reads }, { k: 'Rows returned', v: r.rows.length }],
      foot: nsub ? (corr ? 'A <b>correlated</b> subquery mentions the outer row (<code>e.id</code>, <code>e.dept</code>), so it must re-run for every outer row.' : 'An <b>uncorrelated</b> subquery never looks outside itself: it runs once and the answer is reused.') : 'Supports SELECT, WHERE with AND/OR/NOT, IN, EXISTS, scalar subqueries, IS NULL, COUNT/SUM/AVG/MIN/MAX, ORDER BY, LIMIT.' };
  };

  // ---------------- recursive CTE over the org chart ----------------
  const POS = { 1: [350, 46], 2: [170, 116], 4: [350, 116], 7: [530, 116], 3: [120, 186], 5: [300, 186], 8: [400, 186], 9: [530, 186], 6: [120, 256] };
  function cteRun(anchor, cycle, guard, maxIt = 12) {
    const boss = id => id === 1 && cycle ? 8 : EMP.find(r => r[0] === id)[4];
    const its = [EMP.filter(r => r[0] === anchor).map(r => ({ id: r[0], name: r[1], depth: 0, path: [r[0]] }))];
    let stopped = null;
    while (its[its.length - 1].length) {
      if (its.length > maxIt) { stopped = 'runaway'; break; }
      const work = its[its.length - 1], next = [];
      work.forEach(w => EMP.forEach(r => { if (boss(r[0]) === w.id) { if (guard && w.path.includes(r[0])) return; next.push({ id: r[0], name: r[1], depth: w.depth + 1, path: [...w.path, r[0]], from: w.id }); } }));
      its.push(next);
    }
    return { its, stopped, boss };
  }

  // ---------------- window functions ----------------
  const WF = ['ROW_NUMBER', 'RANK', 'DENSE_RANK', 'SUM', 'LAG'];
  const cmpDesc = (a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : b - a;   // PostgreSQL: DESC puts NULLs first
  const cmpDescNL = (a, b) => a === b ? 0 : a === null ? 1 : b === null ? -1 : b - a;  // NULLS LAST
  function windowRun(fn, part, frame, nullsLast) {
    const cmp = nullsLast ? cmpDescNL : cmpDesc;
    const rows = EMP.map(r => ({ r })).sort((x, y) => (part ? (x.r[2] < y.r[2] ? -1 : x.r[2] > y.r[2] ? 1 : 0) : 0) || cmp(x.r[3], y.r[3]) || x.r[0] - y.r[0]);
    const parts = []; rows.forEach((o, i) => { const pk = part ? o.r[2] : 'all'; if (!parts.length || parts[parts.length - 1].k !== pk) parts.push({ k: pk, s: i, e: i }); else parts[parts.length - 1].e = i; o.p = parts.length - 1; });
    rows.forEach((o, i) => {
      const P = parts[o.p], pos = i - P.s;
      const peersStart = (() => { let j = i; while (j > P.s && rows[j - 1].r[3] === o.r[3]) j--; return j; })();
      const peersEnd = (() => { let j = i; while (j < P.e && rows[j + 1].r[3] === o.r[3]) j++; return j; })();
      o.frame = [P.s, i]; o.peers = [peersStart, peersEnd];
      if (fn === 'ROW_NUMBER') o.v = pos + 1;
      if (fn === 'RANK') o.v = peersStart - P.s + 1;
      if (fn === 'DENSE_RANK') { let d = 1; for (let j = P.s + 1; j <= peersStart; j++) if (rows[j].r[3] !== rows[j - 1].r[3]) d++; o.v = d; }
      if (fn === 'SUM') { const end = frame === 'RANGE' ? peersEnd : i; o.frame = [P.s, end]; const vs = rows.slice(P.s, end + 1).map(x => x.r[3]).filter(v => v !== null); o.v = vs.length ? vs.reduce((a, b) => a + b, 0) : null; }
      if (fn === 'LAG') { o.frame = i > P.s ? [i - 1, i - 1] : null; o.v = i > P.s ? rows[i - 1].r[3] : null; }
    });
    return { rows, parts };
  }
  const wfSql = (st) => {
    const f = st.wf, over = `OVER (${st.wpart ? 'PARTITION BY dept ' : ''}ORDER BY salary DESC${f === 'SUM' ? `\n         ${st.wframe} BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` : ''})`;
    return (f === 'SUM' ? 'SUM(salary)' : f === 'LAG' ? 'LAG(salary)' : f + '()') + ' ' + over;
  };

  // ---------------- decorrelation race ----------------
  const SIZES = [9, 100, 1000, 100000];
  const fmtN = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : n.toLocaleString('en-US');
  const DEPTS = ['Eng', 'Sales', 'Ops'];
  const davg = (() => { const m = {}; DEPTS.forEach(d => { const v = EMP.filter(r => r[2] === d && r[3] !== null).map(r => r[3]); m[d] = v.reduce((a, b) => a + b, 0) / v.length; }); return m; })();

  Course.register({
    id: 'advsql',
    state: () => ({
      p1: { sql: P1[3][1], res: null, err: null, k: 0 },
      p5: { sql: P5[0][1], res: null, err: null, k: 0 },
      p7: { sql: P1[2][1], res: null, err: null, k: 0 },
      anchor: 1, cyc: false, guard: true, it: 0,
      wf: 'RANK', wpart: true, wframe: 'RANGE', wk: 0,
      tn: 1, tfn: 'ROW_NUMBER', tnl: true,
      a: true, b: null, nr: 4,
      dz: 0, dt: 0,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A query inside a query', tag: 'Play',
        body: `<p>Anywhere SQL expects a value or a list, you can put a <b>subquery</b>: a <b>scalar</b> one returns one value, <code>IN</code> uses a list, <code>EXISTS</code> only asks "any rows?".</p>
               <p>A <b>correlated</b> subquery mentions the outer row, so it re-runs for <i>each</i> row. Step through and watch the inner table light up.</p>`,
        note: ['Try', 'Switch between <b>scalar</b> (runs once) and <b>correlated</b> (runs 9 times). The <b>EXISTS</b> preset stops scanning at the first match. You can edit the SQL too.'],
        scene: api => playground(api, P1, 'p1'), code: pgCode('p1'), panel: pgPanel('p1'),
      },
      // 2 ─────────────────────────────
      {
        title: 'Recursive CTEs walk a tree', tag: 'Play',
        body: `<p>A <b>CTE</b> (<code>WITH name AS (…)</code>) names a subquery so you can read the query top to bottom. Add <code>RECURSIVE</code> and it can refer to itself: an <b>anchor</b> row, then a <b>recursive step</b> joined to the previous round, again and again until a round adds nothing.</p>
               <p>Click a person to start there, then step the rounds.</p>`,
        note: ['Danger', 'Make Ada report to Hal and the chart becomes a <b>cycle</b>: the recursion never runs dry. A <code>path</code> array check (or PostgreSQL 14\'s <code>CYCLE id SET is_cycle USING path</code>) stops it.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const R_ = cteRun(st.anchor, st.cyc, st.guard), its = R_.its, n = Math.min(st.it, its.length - 1);
            const seen = new Map(); its.slice(0, n + 1).forEach((rows, i) => rows.forEach(w => { if (!seen.has(w.id)) seen.set(w.id, i); }));
            const fresh = new Set(its[n].map(w => w.id));
            let s = T(20, 22, 'org chart (click a person to anchor there)', 'dba-s', 'start');
            // edges boss → report
            EMP.forEach(r => { const b = R_.boss(r[0]); if (b == null) return; const [x1, y1] = POS[b], [x2, y2] = POS[r[0]];
              const hot = its.slice(1, n + 1).some(rows => rows.some(w => w.id === r[0] && w.from === b));
              if (b === 8 && r[0] === 1) s += `<path class="dba-l bad dba-blink" d="M ${x1} ${y1 - 14} C ${x1 + 160} ${y1 - 130}, ${x2 + 200} ${y2 - 40}, ${x2 + 40} ${y2}" marker-end="url(#dba-arb)"/>`;
              else s += `<path class="dba-l ${hot ? 'on' : ''}" d="M ${x1} ${y1 + 14} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 14}" ${hot ? 'marker-end="url(#dba-aro)"' : ''}/>`; });
            EMP.forEach(r => { const [x, y] = POS[r[0]], d = seen.get(r[0]), isF = fresh.has(r[0]) && d !== undefined;
              s += `<g data-id="p${r[0]}">` + R(x - 40, y - 14, 80, 28, isF ? 'hot' : d !== undefined ? 'acc' : '', 14) + T(x, y + 4, r[1] + (r[0] === st.anchor ? ' ⚓' : ''), isF ? 'dba-b' : 'dba-t') + '</g>';
              if (d !== undefined) s += T(x + 44, y - 10, 'd' + d, 'dba-s', 'start'); });
            // rounds table
            const ty = 300;
            s += T(20, ty, 'rounds of the recursion (each joins emp to the previous round)', 'dba-s', 'start');
            const shown = its.slice(0, n + 1), start = Math.max(0, shown.length - 6);
            shown.slice(start).forEach((rows, j) => {
              const i = start + j, y = ty + 12 + j * 30, cur = i === n;
              s += R(20, y, 120, 26, cur ? 'on' : 'alt', 6) + T(30, y + 17, i === 0 ? 'anchor' : `round ${i}`, 'dba-m', 'start');
              if (!rows.length) s += T(150, y + 17, '(no rows: recursion ends)', 'dba-s', 'start', 'style="fill:var(--accent)"');
              rows.slice(0, 5).forEach((w, m) => { s += `<g class="${cur ? 'dba-pop' : ''}">` + R(150 + m * 106, y, 100, 26, cur ? 'acc' : '', 6) + T(158 + m * 106, y + 17, `${w.name} d${w.depth}`, 'dba-m', 'start') + '</g>'; });
              if (rows.length > 5) s += T(686, y + 17, `+${rows.length - 5}`, 'dba-s', 'end');
            });
            const done = n >= its.length - 1;
            if (done && R_.stopped) s += R(20, 490, 660, 32, 'bad', 8) + T(350, 511, `never ends: each round finds the same people again. Stopped at round ${its.length - 1}.`, 'dba-err');
            else if (done) s += T(350, 510, `✓ done: ${seen.size} rows in ${its.length - 1} rounds (last round was empty)`, 'dba-b', 'middle', 'style="fill:var(--accent)"');
            api.svg(SVG(700, 540, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const total = () => cteRun(st.anchor, st.cyc, st.guard).its.length - 1;
          const play = () => { stop(); st.it = 0; draw(); tm = setInterval(() => { st.it++; draw(); api.refresh(); if (st.it >= total()) stop(); }, 700); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.anchor = +g.dataset.id.slice(1); play(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="play">▶ Run rounds</button><button class="sbtn" data-a="step">Step</button>
            <button class="sbtn dba-chip ${st.cyc ? 'dba-sel' : ''}" data-a="cyc">Ada reports to Hal (cycle)</button><button class="sbtn dba-chip ${st.guard ? 'dba-sel' : ''}" data-a="guard">path check</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'play') play();
            if (a === 'step') { stop(); st.it = st.it >= total() ? 0 : st.it + 1; }
            if (a === 'cyc') { st.cyc = !st.cyc; e.target.classList.toggle('dba-sel', st.cyc); play(); }
            if (a === 'guard') { st.guard = !st.guard; e.target.classList.toggle('dba-sel', st.guard); play(); }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'WITH RECURSIVE', lines: [
          DBA.sql('WITH RECURSIVE chain AS ('), DBA.sql('  SELECT id, name, 0 AS depth, ARRAY[id] AS path'), DBA.sql(`  FROM emp WHERE id = ${st.anchor}          -- anchor`),
          DBA.sql('  UNION ALL'), DBA.sql('  SELECT e.id, e.name, c.depth + 1, c.path || e.id'), DBA.sql('  FROM emp e JOIN chain c ON e.boss = c.id  -- step'),
          st.guard ? DBA.sql('  WHERE e.id <> ALL (c.path)          -- cycle guard') : C('  -- no cycle guard!'), ')', DBA.sql('SELECT * FROM chain ORDER BY depth;')],
          hl: st.it === 0 ? [1, 2] : [4, 5] }),
        panel: st => { const R_ = cteRun(st.anchor, st.cyc, st.guard); const n = Math.min(st.it, R_.its.length - 1); return { title: 'Recursion', rows: [
          { k: 'Anchor', v: EMP.find(r => r[0] === st.anchor)[1] }, { k: 'Round', v: n === 0 ? 'anchor' : n, hl: true }, { k: 'Rows this round', v: R_.its[n].length },
          { k: 'Rows so far', v: R_.its.slice(0, n + 1).reduce((a, b) => a + b.length, 0) }],
          foot: 'The engine keeps a <b>working table</b>: only the rows from the last round are joined in the next. It stops when a round produces nothing.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Window functions', tag: 'Play',
        body: `<p><code>GROUP BY</code> squashes rows. A <b>window function</b> keeps every row and adds a value computed over a <b>window</b> of neighbours: <code>PARTITION BY</code> splits rows into groups, <code>ORDER BY</code> sorts inside each, and the <b>frame</b> picks which rows count.</p>
               <p>Pick a function and play it row by row.</p>`,
        note: ['Gotcha', 'Bo and Cy both earn 120. With the default frame (<code>RANGE</code>), a running <code>SUM</code> treats tied rows as <b>peers</b> and gives both the same total. Switch to <code>ROWS</code> to count one row at a time. Ivy\'s NULL salary sorts <b>first</b> under <code>DESC</code> in PostgreSQL.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const W = windowRun(st.wf, st.wpart, st.wframe), rows = W.rows, k = Math.min(st.wk, rows.length), cur = k < rows.length ? rows[k] : null;
            const x0 = 70, y0 = 84, rh = 34, cw = [46, 70, 74, 80], tw = cw.reduce((a, b) => a + b, 0);
            let s = T(x0 - 52, y0 - 34, `emp, ${st.wpart ? 'partitioned by dept, ' : ''}ordered by salary DESC`, 'dba-s', 'start');
            // partitions
            W.parts.forEach((P, i) => { const y = y0 + P.s * rh, h = (P.e - P.s + 1) * rh;
              s += R(x0 - 52, y + 2, 44, h - 4, i % 2 ? 'blue' : 'acc', 8) + T(x0 - 30, y + h / 2 + 4, st.wpart ? P.k : 'all', 'dba-s', 'middle', 'style="font-weight:800"'); });
            rows.forEach((o, i) => {
              const y = y0 + i * rh, inF = cur && cur.frame && i >= cur.frame[0] && i <= cur.frame[1], peer = cur && (st.wf === 'RANK' || st.wf === 'DENSE_RANK') && i >= cur.peers[0] && i <= cur.peers[1] && cur.r[3] === o.r[3];
              s += R(x0, y + 2, tw, rh - 4, cur === o ? 'on' : inF || peer ? 'acc' : '', 6);
              [o.r[0], o.r[1], o.r[2], o.r[3]].forEach((v, j) => { s += T(x0 + 10 + cw.slice(0, j).reduce((a, b) => a + b, 0), y + 22, esc(fmt(v)), 'dba-m', 'start', v === null ? 'style="fill:var(--ink3);font-style:italic"' : ''); });
              // output column
              const shown = i < k || cur === o;
              s += R(x0 + tw + 40, y + 2, 90, rh - 4, shown ? (cur === o ? 'hot' : 'full') : 'ghost', 6) + (shown ? T(x0 + tw + 85, y + 22, esc(fmt(o.v)), cur === o ? 'dba-m' : 'dba-w') : '');
            });
            s += T(x0 + tw + 85, y0 - 14, st.wf === 'SUM' ? 'running sum' : st.wf.toLowerCase(), 'dba-b');
            // frame bracket
            if (cur && cur.frame) { const y1 = y0 + cur.frame[0] * rh + 4, y2 = y0 + (cur.frame[1] + 1) * rh - 4, bx = x0 + tw + 14;
              s += `<path class="dba-l on" d="M ${bx - 6} ${y1} H ${bx} V ${y2} H ${bx - 6}"/>` + `<path class="dba-l on" d="M ${bx} ${(y1 + y2) / 2} H ${bx + 24}" marker-end="url(#dba-aro)"/>`; }
            if (cur && st.wf === 'LAG' && !cur.frame) s += T(x0 + tw + 85, y0 + k * rh - 4, 'first in partition', 'dba-s');
            // explanation
            const ex = 520; let ey = 110;
            s += R(ex - 14, 70, 196, 230, 'alt', 12);
            const expl = !cur ? ['every row kept,', 'each got its own value', '', `${rows.length} rows in, ${rows.length} out`] : st.wf === 'ROW_NUMBER' ? ['position inside', 'the partition', '', 'ties broken arbitrarily'] : st.wf === 'RANK' ? ['1 + rows strictly ahead', 'ties share a rank,', 'then a gap (1,2,2,4)'] : st.wf === 'DENSE_RANK' ? ['like RANK but', 'no gaps (1,2,2,3)'] : st.wf === 'SUM' ? [`frame: ${st.wframe} BETWEEN`, 'UNBOUNDED PRECEDING', 'AND CURRENT ROW', st.wframe === 'RANGE' ? '(includes tied peers)' : '(exactly up to this row)'] : ['value from the', 'previous row in the', 'partition (NULL for', 'the first)'];
            s += T(ex, 94, cur ? `row: ${cur.r[1]}` : 'done', 'dba-b', 'start');
            expl.forEach((l, i) => s += T(ex, ey + 14 + i * 18, l, 'dba-t', 'start'));
            if (cur) s += T(ex, 270, `→ ${fmt(cur.v)}`, 'dba-big', 'start', 'style="font-size:22px"');
            api.svg(SVG(720, 420, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); st.wk = 0; draw(); tm = setInterval(() => { st.wk++; draw(); api.refresh(); if (st.wk >= EMP.length) stop(); }, 600); };
          const o = api.overlay(`<div class="dba-bar"><div class="dba-row">${WF.map(f => `<button class="sbtn dba-chip ${st.wf === f ? 'dba-sel' : ''}" data-f="${f}">${f}</button>`).join('')}</div>
            <div class="dba-row"><button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="step">Step</button><button class="sbtn dba-chip ${st.wpart ? 'dba-sel' : ''}" data-a="part">PARTITION BY dept</button>
            <button class="sbtn dba-chip ${st.wframe === 'RANGE' ? 'dba-sel' : ''}" data-fr="RANGE">RANGE</button><button class="sbtn dba-chip ${st.wframe === 'ROWS' ? 'dba-sel' : ''}" data-fr="ROWS">ROWS</button></div></div>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.f) { st.wf = b.dataset.f; DBA.pick(o, st.wf, 'data-f'); play(); }
            if (b.dataset.fr) { st.wframe = b.dataset.fr; DBA.pick(o, st.wframe, 'data-fr'); if (st.wf !== 'SUM') { st.wf = 'SUM'; DBA.pick(o, 'SUM', 'data-f'); } play(); }
            if (b.dataset.a === 'part') { st.wpart = !st.wpart; b.classList.toggle('dba-sel', st.wpart); play(); }
            if (b.dataset.a === 'play') play();
            if (b.dataset.a === 'step') { stop(); st.wk = st.wk >= EMP.length ? 0 : st.wk + 1; }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The query', lines: [DBA.sql('SELECT name, dept, salary,'), ...wfSql(st).split('\n').map((l, i) => '       ' + DBA.sql(l) + (i === wfSql(st).split('\n').length - 1 ? ' AS v' : '')), DBA.sql('FROM emp;'), '',
          C('-- logical order: FROM → WHERE → GROUP BY'), C('-- → HAVING → window functions → ORDER BY'), C('-- so a window value can\'t be used in WHERE')], hl: [1] }),
        panel: st => { const W = windowRun(st.wf, st.wpart, st.wframe); return { title: 'Window', rows: [{ k: 'Function', v: st.wf, hl: true }, { k: 'Partitions', v: W.parts.length }, { k: 'Rows in / out', v: `${EMP.length} / ${EMP.length}` },
          { k: 'Frame', v: st.wf === 'SUM' ? st.wframe : st.wf === 'LAG' ? 'previous row' : 'whole partition' }], foot: 'Real engines sort once by (partition, order) and slide the frame along the sorted rows, so a running SUM costs O(n) after the sort.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Top-N per group', tag: 'Play',
        body: `<p>A classic: "the top earner in each department". Window functions run <b>after</b> <code>WHERE</code>, so you can't filter on them directly. Compute the rank in a CTE, then filter it in the outer query.</p>
               <p>Drag N and switch between <code>ROW_NUMBER</code> and <code>RANK</code>: watch what ties do.</p>`,
        note: ['Look', 'Eng has a tie at 120. <code>ROW_NUMBER</code> picks one of Bo and Cy arbitrarily; <code>RANK</code> keeps both. And without <code>NULLS LAST</code>, Ivy\'s unknown salary "wins" Ops.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const W = windowRun(st.tfn, true, 'RANGE', st.tnl), rows = W.rows;
            let s = '';
            const col = (x, title, sub) => R(x, 64, 196, 400, 'alt', 14) + T(x + 98, 88, title, 'dba-b') + T(x + 98, 106, sub, 'dba-s');
            s += col(20, 'emp', '9 rows') + col(252, 'CTE ranked', `+ ${st.tfn.toLowerCase()} per dept`) + col(484, 'WHERE r <= ' + st.tn, 'the answer');
            const src = EMP.slice().sort((a, b) => a[0] - b[0]);
            src.forEach((r, i) => { s += R(32, 118 + i * 37, 172, 30, '', 6) + T(42, 138 + i * 37, `${r[1]} ${r[2]} ${fmt(r[3])}`, 'dba-m', 'start'); });
            rows.forEach((o, i) => { const keep = o.v <= st.tn; s += R(264, 118 + i * 37, 172, 30, keep ? 'acc' : '', 6) + T(274, 138 + i * 37, `${o.r[1]} ${o.r[2]} ${fmt(o.r[3])}`, 'dba-m', 'start') + R(398, 122 + i * 37, 32, 22, keep ? 'full' : 'dark', 11) + T(414, 137 + i * 37, o.v, 'dba-w'); });
            const kept = rows.filter(o => o.v <= st.tn);
            kept.forEach((o, i) => { s += `<g class="dba-pop">` + R(496, 118 + i * 37, 172, 30, 'on', 6) + T(506, 138 + i * 37, `${o.r[1]} ${o.r[2]} ${fmt(o.r[3])}`, 'dba-m', 'start') + '</g>'; });
            s += `<path class="dba-l flow" d="M 218 290 H 248" marker-end="url(#dba-aro)"/><path class="dba-l flow" d="M 450 290 H 480" marker-end="url(#dba-aro)"/>`;
            const ties = W.parts.map(P => rows.slice(P.s, P.e + 1).filter(o => o.v <= st.tn).length);
            s += T(350, 486, `${kept.length} rows: ${W.parts.map((P, i) => `${P.k} ${ties[i]}`).join(' · ')}`, 'dba-b', 'middle');
            api.svg(SVG(700, 530, s));
          };
          const o = api.overlay(`<label class="slider">N <input type="range" min="1" max="3" value="${st.tn}" id="as-tn"><b id="as-tnv">${st.tn}</b></label>
            ${['ROW_NUMBER', 'RANK', 'DENSE_RANK'].map(f => `<button class="sbtn dba-chip ${st.tfn === f ? 'dba-sel' : ''}" data-f="${f}">${f}</button>`).join('')}<button class="sbtn dba-chip ${st.tnl ? 'dba-sel' : ''}" data-a="nl">NULLS LAST</button>`, 'bottom');
          o.querySelector('#as-tn').oninput = e => { st.tn = +e.target.value; o.querySelector('#as-tnv').textContent = st.tn; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f) { st.tfn = b.dataset.f; DBA.pick(o, st.tfn, 'data-f'); } if (b.dataset.a) { st.tnl = !st.tnl; b.classList.toggle('dba-sel', st.tnl); } draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'CTE + window', lines: [DBA.sql('WITH ranked AS ('), DBA.sql(`  SELECT name, dept, salary,`), DBA.sql(`    ${st.tfn}() OVER (PARTITION BY dept`), DBA.sql(`      ORDER BY salary DESC${st.tnl ? ' NULLS LAST' : ''}) AS r`), DBA.sql('  FROM emp'), ')',
          DBA.sql(`SELECT * FROM ranked WHERE r <= ${st.tn};`), '', C('-- writing WHERE rank() OVER (…) <= 1 fails:'), C('-- ERROR: window functions are not allowed in WHERE')], hl: [2, 6] }),
        panel: st => { const W = windowRun(st.tfn, true, 'RANGE', st.tnl); return { title: 'Result', rows: [{ k: 'Rows kept', v: W.rows.filter(o => o.v <= st.tn).length, hl: true }, { k: 'Eng rows kept', v: W.rows.filter(o => o.r[2] === 'Eng' && o.v <= st.tn).map(o => o.r[1]).join(', ') }, { k: 'Ops winner', v: W.rows.find(o => o.r[2] === 'Ops').r[1] }],
          foot: 'PostgreSQL also has <code>DISTINCT ON (dept)</code> for top-1 per group; many other engines offer <code>QUALIFY</code> to filter on a window value directly.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'NULL: true, false, unknown', tag: 'Concept',
        body: `<p><code>NULL</code> means <b>unknown</b>, so SQL uses <b>three-valued logic</b>: <code>NULL = 5</code> is not false but <b>unknown</b>, and <code>WHERE</code> keeps only rows that are TRUE. Click A and B to see the rules.</p>
               <p>Then run the most famous trap: <code>NOT IN</code> over a list that contains a NULL.</p>`,
        note: ['Why 0 rows?', '<code>5 NOT IN (1, 4, NULL)</code> means <code>5&lt;&gt;1 AND 5&lt;&gt;4 AND 5&lt;&gt;NULL</code> = TRUE AND TRUE AND unknown = <b>unknown</b>. Ada\'s boss is NULL, so every row is unknown. <code>NOT EXISTS</code> has no such trap.'],
        scene(api) {
          const st = api.st, S = st.p5;
          const and3 = (a, b) => a === false || b === false ? false : a === null || b === null ? null : true;
          const or3 = (a, b) => a === true || b === true ? true : a === null || b === null ? null : false;
          const not3 = a => a === null ? null : !a, eq3 = (a, b) => a === null || b === null ? null : a === b;
          const exec = () => { try { S.res = run(S.sql); S.err = null; } catch (e) { S.res = null; S.err = e.message; } };
          const draw = () => {
            const cls = v => v === true ? 'okf' : v === false ? 'badf' : 'hot';
            let s = T(20, 70, 'three-valued logic: click A or B', 'dba-s', 'start');
            [['A', st.a], ['B', st.b]].forEach(([n, v], i) => { s += `<g data-id="v${n}">` + R(20 + i * 110, 82, 100, 46, cls(v), 10) + T(70 + i * 110, 102, n, 'dba-wb') + T(70 + i * 110, 120, tv(v), 'dba-w') + '</g>'; });
            const res = [['A AND B', and3(st.a, st.b)], ['A OR B', or3(st.a, st.b)], ['NOT A', not3(st.a)], ['A = B', eq3(st.a, st.b)], ['A IS NOT DISTINCT FROM B', st.a === st.b]];
            res.forEach(([l, v], i) => { const y = 146 + i * 30; s += R(20, y, 210, 26, 'alt', 6) + T(30, y + 17, l, 'dba-m', 'start') + R(236, y, 70, 26, cls(v), 6) + T(271, y + 17, tv(v), 'dba-w'); });
            // NOT IN trap
            const x0 = 340;
            s += T(x0, 70, 'id NOT IN (SELECT boss FROM emp)', 'dba-b', 'start') + T(x0, 88, 'click an employee to test their id', 'dba-s', 'start');
            const pick = EMP[st.nr], fixed = /IS NOT NULL/i.test(S.sql), list = EMP.map(r => r[4]).filter(v => !fixed || v !== null);
            s += T(x0, 112, `${pick[1]}: is ${pick[0]} NOT IN this list?`, 'dba-t', 'start');
            list.forEach((v, i) => { const c = v === null ? null : v !== pick[0]; const x = x0 + (i % 5) * 68, y = 122 + Math.floor(i / 5) * 46;
              s += R(x, y, 62, 40, c === null ? 'on' : c ? 'ok' : 'bad', 8) + T(x + 31, y + 16, `${pick[0]}<>${fmt(v)}`, 'dba-m', 'middle', 'style="font-size:11px"') + T(x + 31, y + 32, tv(c), 'dba-s'); });
            let acc = true; list.forEach(v => { acc = and3(acc, v === null ? null : v !== pick[0]); });
            s += T(x0, 236, `AND of all → ${tv(acc)}  →  ${acc === true ? 'row kept' : 'row dropped'}`, 'dba-b', 'start', `style="fill:${acc === true ? 'var(--accent)' : 'var(--bad)'}"`);
            // employee chips
            EMP.forEach((r, i) => { s += `<g data-id="e${i}">` + R(x0 + (i % 5) * 68, 252 + Math.floor(i / 5) * 32, 62, 26, i === st.nr ? 'on' : '', 13) + T(x0 + 31 + (i % 5) * 68, 269 + Math.floor(i / 5) * 32, r[1], 'dba-t') + '</g>'; });
            // engine result
            s += L(20, 330, 680, 330, 'thin');
            s += T(20, 356, esc(S.sql), 'dba-m', 'start', 'style="font-size:11px"');
            if (S.err) s += T(20, 384, 'ERROR: ' + esc(S.err), 'dba-err', 'start');
            else { const rows = S.res.rows; s += T(20, 384, `→ ${rows.length} row${rows.length === 1 ? '' : 's'}`, 'dba-b', 'start', `style="fill:${rows.length ? 'var(--accent)' : 'var(--bad)'}"`);
              rows.forEach((r, i) => s += `<g class="dba-pop">` + R(110 + i * 78, 368, 70, 26, 'acc', 6) + T(145 + i * 78, 385, esc(r[0]), 'dba-m') + '</g>');
              if (!rows.length) s += T(110, 385, 'nobody: the NULL in the list made every test unknown', 'dba-t', 'start'); }
            api.svg(SVG(700, 420, s));
          };
          api.stage.addEventListener('click', e => {
            const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id;
            const nx = v => v === true ? false : v === false ? null : true;
            if (id === 'vA') st.a = nx(st.a); else if (id === 'vB') st.b = nx(st.b); else st.nr = +id.slice(1);
            draw(); api.refresh();
          });
          const o = api.overlay(P5.map(([n], i) => `<button class="sbtn dba-chip ${S.sql === P5[i][1] ? 'dba-sel' : ''}" data-p="${i}">${n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.sql = P5[+b.dataset.p][1]; DBA.pick(o, b.dataset.p, 'data-p'); exec(); draw(); api.refresh(); if (S.res && b.dataset.p !== '0') api.toast(`${S.res.rows.length} rows: the trap is gone`); });
          exec(); draw();
        },
        code: st => ({ title: 'NULL gotchas', lines: [DBA.sql(st.p5.sql.slice(0, st.p5.sql.indexOf(' WHERE '))), '  ' + DBA.sql(st.p5.sql.slice(st.p5.sql.indexOf(' WHERE ') + 1)), '',
          DBA.sql("SELECT * FROM emp WHERE salary = NULL;  -- 0 rows, always"), DBA.sql('SELECT * FROM emp WHERE salary IS NULL;  -- Ivy'), DBA.sql('SELECT COUNT(*), COUNT(salary) FROM emp;  -- 9, 8'), DBA.sql('SELECT AVG(salary) FROM emp;  -- ignores Ivy'), DBA.sql("SELECT COALESCE(salary, 0) FROM emp;  -- NULL → 0")],
          hl: [0, 1] }),
        panel: st => ({ title: 'Truth', rows: [{ k: 'A', v: tv(st.a) }, { k: 'B', v: tv(st.b) }, { k: 'Query rows', v: st.p5.res ? st.p5.res.rows.length : '–', hl: true }],
          foot: '<code>COUNT(*)</code> counts rows; <code>COUNT(col)</code>, <code>SUM</code>, <code>AVG</code> skip NULLs. <code>UNIQUE</code> allows many NULLs, because no two unknowns are known to be equal.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Correlated vs decorrelated', tag: 'Deep dive',
        body: `<p>Run as written, a correlated subquery is a <b>nested loop</b>: n outer rows × n inner reads. A smarter plan <b>decorrelates</b> it: compute every department's average once (<code>GROUP BY</code>), then <b>hash join</b>. Same answer, n² work becomes about 2n.</p>
               <p>Race them, then grow the table.</p>`,
        note: ['Real engines', 'PostgreSQL turns <code>IN</code>/<code>EXISTS</code> into semi-joins and <code>NOT EXISTS</code> into anti-joins, but leaves a correlated scalar subquery like this one as a <code>SubPlan</code>, so rewrite it by hand. SQL Server, Oracle and DuckDB unnest many of these automatically (DuckDB follows Neumann &amp; Kemper\'s 2015 paper "Unnesting Arbitrary Queries").'],
        scene(api) {
          const st = api.st; let tm = null;
          const n = 9, nest = n + n * n, dec = n + n;
          const draw = () => {
            const t = st.dt, nn = SIZES[st.dz], bigN = nn + nn * nn, bigD = 2 * nn;
            let s = '';
            // lane A: nested loop grid
            s += R(20, 60, 320, 344, 'alt', 14) + T(36, 84, 'As written: SubPlan per row', 'dba-b', 'start');
            const ta = Math.min(t, nest), gx = 50, gy = 120, cs = 26;
            s += T(gx, gy - 8, 'outer row ↓ × inner row →', 'dba-s', 'start');
            for (let i = 0; i < n; i++) { s += T(gx - 6, gy + i * cs + 17, EMP[i][1], 'dba-s', 'end', 'style="font-size:9px"');
              for (let j = 0; j < n; j++) { const idx = n + i * n + j, done = idx < ta, hit = EMP[j][2] === EMP[i][2]; s += R(gx + 4 + j * cs, gy + i * cs, cs - 3, cs - 3, done ? (hit ? 'hot' : 'acc') : '', 3); } }
            s += T(180, 378, `${Math.min(ta, nest)} / ${nest} row reads`, 'dba-m');
            // lane B: aggregate + hash join
            s += R(360, 60, 320, 344, 'alt', 14) + T(376, 84, 'Decorrelated: GROUP BY + hash join', 'dba-b', 'start');
            const tb = Math.min(t, dec), aggDone = Math.min(tb, n), probe = Math.max(0, tb - n);
            s += T(380, 116, '① scan once, build dept → AVG', 'dba-s', 'start');
            EMP.forEach((r, i) => s += R(380 + i * 32, 124, 28, 22, i < aggDone ? 'acc' : '', 4) + T(394 + i * 32, 139, r[1].slice(0, 3), 'dba-s', 'middle', 'style="font-size:9px"'));
            DEPTS.forEach((d, i) => { const ready = EMP.filter(r => r[2] === d).every(r => EMP.indexOf(r) < aggDone);
              s += R(390 + i * 96, 160, 88, 46, ready ? 'full' : 'ghost', 8) + T(434 + i * 96, 178, d, ready ? 'dba-wb' : 'dba-s') + (ready ? T(434 + i * 96, 197, fmt(davg[d]), 'dba-w') : ''); });
            s += T(380, 232, '② probe the hash table per row', 'dba-s', 'start');
            EMP.forEach((r, i) => { const done = i < probe, keep = r[3] !== null && r[3] > davg[r[2]];
              s += R(380 + (i % 3) * 98, 242 + Math.floor(i / 3) * 34, 92, 28, done ? (keep ? 'on' : '') : 'ghost', 6, done ? '' : 'opacity=".5"') + T(388 + (i % 3) * 98, 260 + Math.floor(i / 3) * 34, `${r[1]} ${fmt(r[3])}${done ? (keep ? ' ✓' : ' ✗') : ''}`, 'dba-m', 'start', 'style="font-size:11px"'); });
            s += T(520, 378, `${tb} / ${dec} row reads`, 'dba-m');
            if (t >= dec) s += T(520, 396, '✓ finished', 'dba-b', 'middle', 'style="fill:var(--accent)"');
            if (t >= nest) s += T(180, 396, '✓ finished', 'dba-b', 'middle', 'style="fill:var(--accent)"');
            // scale-up bars
            const y = 436, mx = Math.log10(bigN + 1);
            s += T(20, y, `with ${fmtN(nn)} employees:`, 'dba-b', 'start');
            s += DBA.meter(200, y + 18, 480, 'nested loop (n + n²)', Math.log10(bigN + 1) / mx, fmtN(bigN) + ' reads', 'hot');
            s += DBA.meter(200, y + 58, 480, 'decorrelated (≈ 2n)', Math.log10(bigD + 1) / mx, fmtN(bigD) + ' reads', 'full');
            s += T(200, y + 92, 'bars on a log scale', 'dba-s', 'start') + T(680, y + 92, `${fmtN(Math.round(bigN / bigD))}× less work`, 'dba-b', 'end', 'style="fill:var(--accent)"');
            api.svg(SVG(700, 540, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); st.dt = 0; tm = setInterval(() => { st.dt++; draw(); api.refresh(); if (st.dt >= nest) stop(); }, 45); };
          const o = api.overlay(`<button class="sbtn pri" data-a="play">▶ Race</button>${SIZES.map((z, i) => `<button class="sbtn dba-chip ${st.dz === i ? 'dba-sel' : ''}" data-z="${i}">n = ${fmtN(z)}</button>`).join('')}`, 'top');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) play(); if (b.dataset.z) { st.dz = +b.dataset.z; DBA.pick(o, st.dz, 'data-z'); } draw(); api.refresh(); });
          api.onLeave(stop);
          if (!st.dt) play(); else draw();
        },
        code: st => ({ title: 'EXPLAIN: two plans', lines: [C('-- as written'), 'Seq Scan on emp e', '  Filter: (salary > (SubPlan 1))', '  SubPlan 1', '    ->  Aggregate', '          ->  Seq Scan on emp d', '                Filter: (dept = e.dept)', '',
          C('-- rewritten by hand (or by a smarter optimizer)'), DBA.sql('SELECT e.name FROM emp e'), DBA.sql('JOIN (SELECT dept, AVG(salary) AS a'), DBA.sql('      FROM emp GROUP BY dept) d ON d.dept = e.dept'), DBA.sql('WHERE e.salary > d.a;'), '',
          'Hash Join', '  Hash Cond: (e.dept = d.dept)', '  Join Filter: (e.salary > d.a)', '  ->  Seq Scan on emp e', '  ->  Hash', '        ->  HashAggregate', '              Group Key: emp.dept', '              ->  Seq Scan on emp'],
          hl: st.dt < 18 ? [14, 19] : [2, 3] }),
        panel: st => ({ title: 'Work', rows: [{ k: 'Nested, n = 9', v: '90 reads' }, { k: 'Decorrelated, n = 9', v: '18 reads', hl: true }, { k: 'At n = ' + fmtN(SIZES[st.dz]), v: fmtN(Math.round((SIZES[st.dz] + SIZES[st.dz] ** 2) / (2 * SIZES[st.dz]))) + '× faster', hl: true }],
          foot: 'The answer is identical: Ada and Di. Only the plan changed. An index on <code>emp(dept)</code> would also shrink each inner run, but it still runs once per row.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Subqueries nest, CTEs name and recurse, window functions compute across rows without collapsing them, and NULL makes logic three-valued. The engine is yours: write a query of your own.</p>
               <p>Next: designing the tables these queries run on.</p>`,
        scene: api => playground(api, P1.concat(P5), 'p7'), code: pgCode('p7'), panel: pgPanel('p7'),
        quiz: [
          { q: 'Why does a correlated subquery usually cost more than an uncorrelated one?', o: ['It returns more columns', 'It refers to the outer row, so it re-runs for each outer row', 'It can\'t use indexes'], a: 1, why: 'An uncorrelated subquery runs once (an InitPlan); a correlated one is a SubPlan, re-run per outer row, unless the optimizer decorrelates it into a join.' },
          { q: '<code>SELECT name FROM emp WHERE id NOT IN (SELECT boss FROM emp)</code> returns 0 rows. Why?', o: ['Every employee is a boss', 'The list contains NULL, so every NOT IN test is unknown', 'NOT IN needs an index'], a: 1, why: 'x <> NULL is unknown, so the AND of all comparisons is never TRUE. Use NOT EXISTS or filter the NULLs out.' },
          { q: 'Why can\'t you write <code>WHERE RANK() OVER (…) = 1</code>?', o: ['RANK only works with GROUP BY', 'Window functions are computed after WHERE, so compute them in a CTE or subquery first', 'RANK returns text'], a: 1, why: 'Logical order: FROM, WHERE, GROUP BY, HAVING, then window functions. Filter on them one level up.' },
        ],
      },
    ],
  });
})();
