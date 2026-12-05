// Databases course · Tables & SQL
(() => {
  // ---- shared Databases-course helpers (guarded copy in every db lesson) ----
  window.DBK = window.DBK || (() => {
    const css = document.createElement('style'); css.id = 'dbk-css';
    css.textContent = `svg .db-t{fill:var(--ink);font:600 12px var(--sans)} svg .db-b{fill:var(--ink);font:800 14px var(--sans)} svg .db-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .db-s{fill:var(--ink2);font:600 11px var(--mono)} svg .db-m{fill:var(--ink);font:700 12px var(--mono)} svg .db-w{fill:#fff;font:700 12px var(--mono)} svg .db-wb{fill:#fff;font:800 13px var(--sans)}
      svg .db-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .db-r.alt{fill:var(--panel2)} svg .db-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .db-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .db-r.full{fill:var(--accent);stroke:var(--accent)} svg .db-r.hot{fill:var(--on);stroke:var(--on)}
      svg .db-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .db-r.badf{fill:var(--bad);stroke:var(--bad)}
      svg .db-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2} svg .db-r.okf{fill:#3fa34d;stroke:#3fa34d}
      svg .db-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .db-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .db-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .db-l.acc{stroke:var(--accent);stroke-width:2.5} svg .db-l.on{stroke:var(--on);stroke-width:3} svg .db-l.bad{stroke:var(--bad);stroke-width:2.5} svg .db-l.thin{stroke-width:1;stroke:var(--line)}
      svg .db-l.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:db-flow .5s linear infinite} @keyframes db-flow{to{stroke-dashoffset:-14}}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .db-r{stroke:var(--accent);stroke-width:2.5}
      svg .db-pop{animation:db-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes db-pop{from{transform:translateY(-8px);opacity:.3}}
      svg .db-blink{animation:db-blink 1.1s infinite} @keyframes db-blink{50%{opacity:.35}}
      .db-sql{font:600 14px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;width:min(640px,100%);outline:none}
      .db-sql:focus{border-color:var(--accent)} .db-chip{font:700 12px var(--mono);padding:5px 9px} .sbtn.db-sel{background:var(--accent);border-color:var(--accent);color:#fff}`;
    if (!document.getElementById('dbk-css')) document.head.appendChild(css);
    const D = {};
    D.SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="db-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="db-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="db-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="db-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    D.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="db-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
    D.T = (x, y, s, c = 'db-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    D.L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="db-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    D.K = s => `<span class="k">${s}</span>`; D.C = s => `<span class="c">${s}</span>`; D.N = s => `<span class="n">${s}</span>`; D.S = s => `<span class="s">${s}</span>`;
    // simple SQL keyword highlighter for code-panel lines (input is plain text)
    D.sql = line => D.esc(line).replace(/(--.*)$/, '<span class="c">$1</span>').replace(/('[^']*')/g, '<span class="s">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|ORDER BY|GROUP BY|HAVING|JOIN|ON|AS|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|PRIMARY KEY|REFERENCES|BEGIN|COMMIT|ROLLBACK|LIMIT|DESC|ASC|COUNT|SUM|AVG|MIN|MAX|EXPLAIN|ANALYZE|USING|ISOLATION LEVEL|SET TRANSACTION|FOR UPDATE|NULL|INTEGER|TEXT|NUMERIC|SERIAL|DATE|BTREE|HASH)\b/g, '<span class="k">$1</span>');
    // draw a small table grid. cols: [name, ...]; rows: [[...], ...]; opts: {cw:[widths], rh, hl:Set(rowIdx), dim:Set, cls:(ri)=>cls, title, key:colIdx}
    D.table = (x, y, cols, rows, o = {}) => {
      const cw = o.cw || cols.map(() => 80), rh = o.rh || 24, W = cw.reduce((a, b) => a + b, 0);
      let s = '';
      if (o.title) s += D.T(x, y - 8, o.title, 'db-b', 'start');
      s += D.R(x, y, W, rh, 'dark', 6);
      let cx = x; cols.forEach((c, i) => { s += D.T(cx + 8, y + rh / 2 + 4, (o.key === i ? '🔑 ' : '') + c, 'db-w', 'start'); cx += cw[i]; });
      rows.forEach((r, ri) => {
        const yy = y + rh * (ri + 1), cls = o.cls ? o.cls(ri) : (o.hl && o.hl.has(ri) ? 'on' : ri % 2 ? 'alt' : '');
        s += `<g ${o.rid ? `data-id="${o.rid(ri)}"` : ''} ${o.dim && o.dim.has(ri) ? 'opacity=".35"' : ''}>` + D.R(x, yy, W, rh, cls, 0);
        cx = x; r.forEach((v, i) => { s += D.T(cx + 8, yy + rh / 2 + 4, D.esc(v === null ? 'NULL' : v), 'db-m', 'start'); cx += cw[i]; });
        s += '</g>';
      });
      return s;
    };
    return D;
  })();
  const { SVG, R, T, L, K, C, N, S, esc } = DBK;
  if (!document.getElementById('tb-css')) {
    const css = document.createElement('style'); css.id = 'tb-css';
    css.textContent = `.tb-bar{display:flex;flex-direction:column;gap:6px;align-items:center;width:100%}
      .tb-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:100%} .tb-row .db-sql{flex:1;max-width:560px}
      svg .tb-err{fill:var(--bad);font:700 12px var(--mono)} svg .tb-cell:hover{stroke:var(--accent);stroke-width:2}`;
    document.head.appendChild(css);
  }

  // ---------------- data ----------------
  const DB = {
    customers: { cols: ['id', 'name', 'city'], types: ['integer', 'text', 'text'], rows: [[1, 'Ann', 'Paris'], [2, 'Bob', 'Berlin'], [3, 'Chen', 'Tokyo'], [4, 'Dana', 'Paris'], [5, 'Eve', 'Lima']] },
    orders: { cols: ['id', 'customer_id', 'item', 'amount'], types: ['integer', 'integer', 'text', 'numeric'], rows: [[101, 1, 'lamp', 40], [102, 3, 'desk', 250], [103, 1, 'chair', 85], [104, 2, 'pen', 3], [105, 3, 'lamp', 40], [106, 4, 'book', 18], [107, 3, 'mug', 12]] },
  };

  // ---------------- a tiny real SQL engine ----------------
  const KW = new Set(['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'ORDER', 'GROUP', 'BY', 'HAVING', 'JOIN', 'INNER', 'LEFT', 'OUTER', 'ON', 'AS', 'ASC', 'DESC', 'LIMIT', 'LIKE', 'IS', 'NULL', 'DISTINCT']);
  const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
  function lex(src) {
    const re = /\s*(?:(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)|(<=|>=|<>|!=|[=<>(),*+\-\/;]))/y, out = [];
    let m; re.lastIndex = 0;
    while (re.lastIndex < src.length) {
      const at = re.lastIndex;
      if (/^\s*$/.test(src.slice(at))) break;
      m = re.exec(src);
      if (!m) throw new Error(`syntax error at or near "${src.slice(at).trim().split(/\s/)[0]}"`);
      if (m[1] != null) out.push({ t: 'num', v: +m[1] });
      else if (m[2] != null) out.push({ t: 'str', v: m[2].replace(/''/g, "'") });
      else if (m[3] != null) { const u = m[3].toUpperCase(); out.push(KW.has(u) || AGG.has(u) ? { t: 'kw', v: u } : { t: 'id', v: m[3].toLowerCase() }); }
      else out.push({ t: 'op', v: m[4] });
    }
    return out;
  }
  function parse(src) {
    const tk = lex(src); let p = 0;
    const peek = (v, k = 0) => { const t = tk[p + k]; return t && (v == null || t.v === v); };
    const eat = v => { if (peek(v)) return tk[p++]; return null; };
    const need = v => { const t = eat(v); if (!t) throw new Error(`syntax error at or near "${tk[p] ? tk[p].v : 'end of input'}"`); return t; };
    const ident = () => { const t = tk[p]; if (!t || t.t !== 'id') throw new Error(`syntax error at or near "${t ? t.v : 'end of input'}"`); p++; return t.v; };
    function primary() {
      const t = tk[p];
      if (!t) throw new Error('syntax error at end of input');
      if (t.t === 'num') { p++; return { k: 'num', v: t.v }; }
      if (t.t === 'str') { p++; return { k: 'str', v: t.v }; }
      if (t.v === 'NULL') { p++; return { k: 'null' }; }
      if (t.v === '(') { p++; const e = expr(); need(')'); return e; }
      if (t.t === 'kw' && AGG.has(t.v)) {
        p++; need('('); let arg = null;
        if (eat('*')) { if (t.v !== 'COUNT') throw new Error('syntax error at or near "*"'); } else arg = expr();
        need(')'); return { k: 'agg', f: t.v, arg };
      }
      if (t.t === 'id') { p++; const [a, b] = t.v.split('.'); return b ? { k: 'col', t: a, c: b } : { k: 'col', c: a }; }
      throw new Error(`syntax error at or near "${t.v}"`);
    }
    function mul() { let l = primary(); while (peek('*') || peek('/')) { const op = tk[p++].v; l = { k: 'bin', op, l, r: primary() }; } return l; }
    function add() { let l = mul(); while (peek('+') || peek('-')) { const op = tk[p++].v; l = { k: 'bin', op, l, r: mul() }; } return l; }
    function cmp() {
      const l = add();
      for (const op of ['=', '<>', '!=', '<=', '>=', '<', '>']) if (eat(op)) return { k: 'bin', op: op === '!=' ? '<>' : op, l, r: add() };
      if (eat('LIKE')) return { k: 'bin', op: 'LIKE', l, r: add() };
      if (eat('IS')) { const neg = !!eat('NOT'); need('NULL'); return { k: 'isnull', e: l, neg }; }
      return l;
    }
    function not() { return eat('NOT') ? { k: 'not', e: not() } : cmp(); }
    function and() { let l = not(); while (eat('AND')) l = { k: 'bin', op: 'AND', l, r: not() }; return l; }
    function expr() { let l = and(); while (eat('OR')) l = { k: 'bin', op: 'OR', l, r: and() }; return l; }
    const tref = () => { const t = ident(); let a = t; eat('AS'); if (tk[p] && tk[p].t === 'id') a = ident(); return { t, a }; };

    const q = { cols: [], star: false };
    need('SELECT'); q.distinct = !!eat('DISTINCT');
    if (eat('*')) q.star = true;
    else do { const e = expr(); let alias = null; if (eat('AS')) alias = ident(); else if (tk[p] && tk[p].t === 'id') alias = ident(); q.cols.push({ e, alias }); } while (eat(','));
    need('FROM'); q.from = tref();
    if (peek('JOIN') || peek('INNER') || peek('LEFT')) {
      const left = !!eat('LEFT'); eat('OUTER'); eat('INNER'); need('JOIN');
      q.join = { ...tref(), left }; need('ON'); q.join.on = expr();
    }
    if (eat('WHERE')) q.where = expr();
    if (eat('GROUP')) { need('BY'); q.group = []; do q.group.push(expr()); while (eat(',')); }
    if (eat('HAVING')) q.having = expr();
    if (eat('ORDER')) { need('BY'); q.order = []; do { const e = expr(); const desc = !!eat('DESC'); if (!desc) eat('ASC'); q.order.push({ e, desc }); } while (eat(',')); }
    if (eat('LIMIT')) { const t = tk[p++]; if (!t || t.t !== 'num') throw new Error('LIMIT needs a number'); q.limit = t.v; }
    eat(';');
    if (p < tk.length) throw new Error(`syntax error at or near "${tk[p].v}"`);
    return q;
  }
  const show = e => e.k === 'col' ? (e.t ? e.t + '.' : '') + e.c : e.k === 'num' ? String(e.v) : e.k === 'str' ? `'${e.v}'` : e.k === 'null' ? 'NULL'
    : e.k === 'agg' ? `${e.f}(${e.arg ? show(e.arg) : '*'})` : e.k === 'not' ? `NOT ${show(e.e)}` : e.k === 'isnull' ? `${show(e.e)} IS ${e.neg ? 'NOT ' : ''}NULL` : `${show(e.l)} ${e.op} ${show(e.r)}`;
  const hasAgg = e => !!e && (e.k === 'agg' || (e.l && hasAgg(e.l)) || (e.r && hasAgg(e.r)) || (e.e && hasAgg(e.e)));
  const colName = c => c.alias || (c.e.k === 'col' ? c.e.c : c.e.k === 'agg' ? c.e.f.toLowerCase() : '?column?');

  // run: returns {cols, rows:[{v:[], refs:{table:Set}}], stages:[[label,count]], refs:{table:Set}}
  function run(src) {
    const q = parse(src);
    const scope = [q.from, q.join].filter(Boolean);
    scope.forEach(s => { if (!DB[s.t]) throw new Error(`relation "${s.t}" does not exist`); });
    const resolve = (e) => {
      if (e.t) { const s = scope.find(s => s.a === e.t || s.t === e.t); if (!s) throw new Error(`missing FROM-clause entry for table "${e.t}"`); if (!DB[s.t].cols.includes(e.c)) throw new Error(`column ${e.t}.${e.c} does not exist`); return [s.a, DB[s.t].cols.indexOf(e.c)]; }
      const hits = scope.filter(s => DB[s.t].cols.includes(e.c));
      if (!hits.length) throw new Error(`column "${e.c}" does not exist`);
      if (hits.length > 1) throw new Error(`column reference "${e.c}" is ambiguous`);
      return [hits[0].a, DB[hits[0].t].cols.indexOf(e.c)];
    };
    const ev = (e, row, grp) => {
      switch (e.k) {
        case 'num': case 'str': return e.v;
        case 'null': return null;
        case 'col': { const r = grp ? grp[0] : row; const [a, i] = resolve(e); return r && r.vals[a] ? r.vals[a][i] : null; }
        case 'agg': {
          if (!grp) throw new Error('aggregate functions are not allowed in WHERE');
          if (!e.arg) return grp.length;
          const vs = grp.map(r => ev(e.arg, r)).filter(v => v !== null);
          if (e.f === 'COUNT') return vs.length;
          if (!vs.length) return null;
          if (e.f === 'SUM') return vs.reduce((a, b) => a + b, 0);
          if (e.f === 'AVG') return Math.round(vs.reduce((a, b) => a + b, 0) / vs.length * 100) / 100;
          return vs.reduce((a, b) => (e.f === 'MIN' ? b < a : b > a) ? b : a);
        }
        case 'not': { const v = ev(e.e, row, grp); return v === null ? null : !v; }
        case 'isnull': { const v = ev(e.e, row, grp) === null; return e.neg ? !v : v; }
        case 'bin': {
          const l = ev(e.l, row, grp), r = ev(e.r, row, grp);
          if (e.op === 'AND') return l === false || r === false ? false : l === null || r === null ? null : true;
          if (e.op === 'OR') return l === true || r === true ? true : l === null || r === null ? null : false;
          if (l === null || r === null) return null;
          if (['+', '-', '*', '/'].includes(e.op) && (typeof l !== 'number' || typeof r !== 'number')) throw new Error(`operator does not exist: ${typeof l === 'number' ? 'integer' : 'text'} ${e.op} ${typeof r === 'number' ? 'integer' : 'text'}`);
          if (['=', '<>', '<', '>', '<=', '>='].includes(e.op) && typeof l !== typeof r) throw new Error(`invalid input syntax for type integer: "${typeof l === 'string' ? l : r}"`);
          switch (e.op) {
            case '=': return l === r; case '<>': return l !== r; case '<': return l < r; case '>': return l > r; case '<=': return l <= r; case '>=': return l >= r;
            case '+': return l + r; case '-': return l - r; case '*': return l * r;
            case '/': if (r === 0) throw new Error('division by zero'); return Number.isInteger(l) && Number.isInteger(r) ? Math.trunc(l / r) : l / r;
            case 'LIKE': return new RegExp('^' + String(r).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$').test(String(l));
          }
        }
      }
    };
    const stages = [];
    // FROM / JOIN (nested loop)
    let rows = [];
    const A = q.from, B = q.join;
    DB[A.t].rows.forEach((ra, ia) => {
      if (!B) { rows.push({ vals: { [A.a]: ra }, refs: { [A.t]: [ia] } }); return; }
      let hit = false;
      DB[B.t].rows.forEach((rb, ib) => { const r = { vals: { [A.a]: ra, [B.a]: rb }, refs: { [A.t]: [ia], [B.t]: [ib] } }; if (ev(B.on, r) === true) { rows.push(r); hit = true; } });
      if (B.left && !hit) rows.push({ vals: { [A.a]: ra, [B.a]: null }, refs: { [A.t]: [ia] } });
    });
    stages.push([B ? (B.left ? 'LEFT JOIN' : 'JOIN') : 'FROM ' + A.t, rows.length]);
    if (q.where) { if (hasAgg(q.where)) throw new Error('aggregate functions are not allowed in WHERE'); rows = rows.filter(r => ev(q.where, r) === true); stages.push(['WHERE', rows.length]); }
    // output columns
    let cols = q.cols;
    if (q.star) cols = scope.flatMap(s => DB[s.t].cols.map(c => ({ e: { k: 'col', t: s.a, c }, alias: c })));
    const grouped = !!q.group || cols.some(c => hasAgg(c.e)) || hasAgg(q.having);
    let out;
    if (grouped) {
      const gkeys = (q.group || []);
      const groups = new Map();
      rows.forEach(r => { const k = JSON.stringify(gkeys.map(g => ev(g, r))); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
      if (!q.group && !groups.size) groups.set('[]', []);
      const gstr = gkeys.map(g => { const [a, i] = g.k === 'col' ? resolve(g) : [show(g)]; return a + ':' + i; });
      const check = e => { if (!e || e.k === 'agg') return; if (e.k === 'col') { const [a, i] = resolve(e); if (!gstr.includes(a + ':' + i)) throw new Error(`column "${e.t ? e.t + '.' : ''}${e.c}" must appear in the GROUP BY clause or be used in an aggregate function`); } [e.l, e.r, e.e].forEach(check); };
      cols.forEach(c => check(c.e));
      stages.push(['GROUP BY', groups.size]);
      out = [...groups.values()].map(g => ({ g, v: cols.map(c => ev(c.e, null, g)), refs: g.flatMap(r => Object.entries(r.refs)) }));
      if (q.having) { out = out.filter(o => ev(q.having, null, o.g) === true); stages.push(['HAVING', out.length]); }
    } else out = rows.map(r => ({ r, v: cols.map(c => ev(c.e, r)), refs: Object.entries(r.refs) }));
    if (q.distinct) { const seen = new Set(); out = out.filter(o => { const k = JSON.stringify(o.v); if (seen.has(k)) return false; seen.add(k); return true; }); stages.push(['DISTINCT', out.length]); }
    if (q.order) {
      const names = cols.map(colName);
      const key = (o, e) => { if (e.k === 'num') return o.v[e.v - 1]; if (e.k === 'col' && !e.t && names.includes(e.c)) return o.v[names.indexOf(e.c)]; return o.g ? ev(e, null, o.g) : ev(e, o.r); };
      out.sort((x, y) => { for (const { e, desc } of q.order) { const a = key(x, e), b = key(y, e); if (a === b) continue; if (a === null) return 1; if (b === null) return -1; return (a < b ? -1 : 1) * (desc ? -1 : 1); } return 0; });
      stages.push(['ORDER BY', out.length]);
    }
    if (q.limit != null) { out = out.slice(0, q.limit); stages.push(['LIMIT ' + q.limit, out.length]); }
    const refs = { customers: new Set(), orders: new Set() };
    out.forEach(o => o.refs.forEach(([t, ix]) => ix.forEach(i => refs[t].add(i))));
    return { q, cols: cols.map(colName), rows: out.map(o => o.v), stages, refs, scope: scope.map(s => s.t) };
  }

  // ---------------- drawing helpers ----------------
  const fmt = v => v === null ? 'NULL' : typeof v === 'boolean' ? (v ? 't' : 'f') : String(v);
  const widths = (cols, rows, key = -1, min = 40) => cols.map((c, i) => Math.max(min, Math.min(160, 18 + 7.8 * Math.max(c.length + (i === key ? 3 : 0), ...rows.map(r => fmt(r[i]).length)))));
  // draw source table with highlighting: state 'hit' set, others dimmed when active
  function srcTable(x, y, name, hit, active, o = {}) {
    const t = DB[name], cw = o.cw || widths(t.cols, t.rows, 0);
    return DBK.table(x, y, t.cols, t.rows, { cw, rh: o.rh || 26, title: name, key: 0, cls: ri => hit && hit.has(ri) ? 'on' : ri % 2 ? 'alt' : '', dim: active && hit ? new Set(t.rows.map((_, i) => i).filter(i => !hit.has(i))) : null, rid: o.rid });
  }
  function resultTable(x, y, res, maxRows = 8) {
    if (!res) return '';
    const shown = res.rows.slice(0, maxRows), cw = widths(res.cols, shown);
    let s = DBK.table(x, y, res.cols, shown.map(r => r.map(fmt)), { cw, rh: 26, cls: ri => 'acc' });
    s = s.replace(/<g /g, '<g class="db-pop" ');
    const yy = y + 26 * (shown.length + 1) + 16;
    s += T(x, yy, `(${res.rows.length} row${res.rows.length === 1 ? '' : 's'})` + (res.rows.length > maxRows ? ` · showing ${maxRows}` : ''), 'db-s', 'start');
    return s;
  }

  // ---------------- the playground scene (reused on the last step) ----------------
  const PRESETS = [
    ['WHERE', "SELECT name, city FROM customers WHERE city = 'Paris';"],
    ['ORDER BY', 'SELECT item, amount FROM orders ORDER BY amount DESC LIMIT 3;'],
    ['JOIN', 'SELECT c.name, o.item, o.amount FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.amount > 30;'],
    ['GROUP BY', 'SELECT c.name, COUNT(*) AS orders, SUM(o.amount) AS total FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.name ORDER BY total DESC;'],
    ['LEFT JOIN', 'SELECT c.name, o.item FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;'],
  ];
  function playground(api) {
    const st = api.st;
    const exec = () => { try { st.res = run(st.sql); st.err = null; } catch (e) { st.res = null; st.err = e.message; } };
    const draw = () => {
      const r = st.res, act = !!r;
      let s = srcTable(20, 128, 'customers', r && r.scope.includes('customers') ? r.refs.customers : null, act && r.scope.includes('customers'));
      s += srcTable(270, 128, 'orders', r && r.scope.includes('orders') ? r.refs.orders : null, act && r.scope.includes('orders'));
      s += T(20, 360, 'RESULT', 'db-b', 'start') + T(90, 360, 'lit source rows fed this result', 'db-s', 'start');
      if (r) { s += T(530, 360, 'pipeline (rows out)', 'db-b', 'start'); r.stages.forEach(([l, n], i) => { s += R(530, 372 + i * 28, 150, 24, i === r.stages.length - 1 ? 'hot' : 'alt', 6) + T(540, 388 + i * 28, l, 'db-m', 'start') + T(670, 388 + i * 28, n, 'db-m', 'end'); }); }
      if (st.err) s += R(20, 372, 660, 50, 'bad', 10) + T(36, 402, 'ERROR:  ' + esc(st.err), 'tb-err', 'start');
      else s += resultTable(20, 372, r, 6);
      api.svg(SVG(700, 580, s));
    };
    const o = api.overlay(`<div class="tb-bar"><div class="tb-row"><input class="db-sql" id="tb-q" spellcheck="false" autocomplete="off"><button class="sbtn pri" id="tb-run">▶ Run</button></div>
      <div class="tb-row">${PRESETS.map(([n], i) => `<button class="sbtn db-chip" data-p="${i}">${n}</button>`).join('')}</div></div>`);
    const inp = o.querySelector('#tb-q'); inp.value = st.sql;
    const go = () => { st.sql = inp.value; exec(); draw(); api.refresh(); if (st.res && !st.err && st.res.rows.length === 0) api.toast('0 rows: nothing matched'); };
    o.querySelector('#tb-run').onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    o.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; inp.value = PRESETS[+b.dataset.p][1]; go(); });
    exec(); draw();
  }
  const pgCode = st => {
    const parts = st.sql.replace(/\s+(FROM|JOIN|LEFT JOIN|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT)\b/gi, '\n$1').split('\n').map(l => l.trim());
    const lines = parts.map(l => DBK.sql(l).replace(/^(?!<span class="k">SELECT)/, '  '));
    lines.push('', C('-- logical order the engine follows:'), C('-- FROM/JOIN → WHERE → GROUP BY → HAVING'), C('-- → SELECT → ORDER BY → LIMIT'));
    return { title: 'psql', lines, hl: st.err ? [] : [0] };
  };
  const pgPanel = st => ({ title: 'Query result', rows: st.err ? [{ k: 'Error', v: 'see stage', hl: true }] : [
    { k: 'Rows returned', v: st.res ? st.res.rows.length : 0, hl: true },
    { k: 'customers rows used', v: st.res && st.res.scope.includes('customers') ? st.res.refs.customers.size + ' / 5' : '–' },
    { k: 'orders rows used', v: st.res && st.res.scope.includes('orders') ? st.res.refs.orders.size + ' / 7' : '–' }],
    foot: 'Supports SELECT, WHERE (AND/OR/NOT, LIKE, IS NULL), [LEFT] JOIN … ON, GROUP BY, HAVING, COUNT/SUM/AVG/MIN/MAX, ORDER BY, LIMIT. Error messages match PostgreSQL\'s.' });

  // ---------------- step 4: denormalised table ----------------
  const FLAT0 = () => [
    [101, 'Ann', 'Paris', 'lamp', 40], [102, 'Chen', 'Tokyo', 'desk', 250], [103, 'Ann', 'Paris', 'chair', 85], [104, 'Bob', 'Berlin', 'pen', 3], [105, 'Chen', 'Tokyo', 'lamp', 40], [106, 'Dana', 'Paris', 'book', 18], [107, 'Chen', 'Tokyo', 'mug', 12]];
  const NORM0 = () => ({ cust: DB.customers.rows.slice(0, 4).map(r => r.slice()), ord: DB.orders.rows.map(r => r.slice()) });

  // ---------------- step 6: plans for the same query ----------------
  function plans(th) {
    const C_ = DB.customers.rows, O = DB.orders.rows, res = [];
    let a = 0; const ra = [];
    C_.forEach(c => O.forEach(o => { a++; if (o[1] === c[0]) ra.push([c, o]); }));
    const fa = ra.filter(([, o]) => { a++; return o[3] > th; });
    res.push({ id: 'A', name: 'Join everything, then filter', work: a, steps: [`Nested Loop: compare ${C_.length} × ${O.length} = ${C_.length * O.length} pairs`, `Filter ${ra.length} joined rows on amount > ${th}`], rows: fa,
      plan: ['Filter  (amount > ' + th + ')', '  ->  Nested Loop', '        Join Filter: (o.customer_id = c.id)', '        ->  Seq Scan on customers c', '        ->  Seq Scan on orders o'] });
    let b = 0; const fo = O.filter(o => { b++; return o[3] > th; }); const rb = [];
    fo.forEach(o => C_.forEach(c => { b++; if (o[1] === c[0]) rb.push([c, o]); }));
    res.push({ id: 'B', name: 'Filter orders first, then join', work: b, steps: [`Scan ${O.length} orders, keep ${fo.length}`, `Nested Loop: ${fo.length} × ${C_.length} = ${fo.length * C_.length} pairs`], rows: rb,
      plan: ['Nested Loop', '  Join Filter: (o.customer_id = c.id)', '  ->  Seq Scan on orders o', '        Filter: (amount > ' + th + ')', '  ->  Seq Scan on customers c'] });
    let c = 0; const fo2 = O.filter(o => { c++; return o[3] > th; }); const rc = [];
    fo2.forEach(o => { let lo = 0, hi = C_.length - 1; while (lo <= hi) { c++; const m = (lo + hi) >> 1; if (C_[m][0] === o[1]) { rc.push([C_[m], o]); break; } if (C_[m][0] < o[1]) lo = m + 1; else hi = m - 1; } });
    res.push({ id: 'C', name: 'Filter, then look up by primary key', work: c, steps: [`Scan ${O.length} orders, keep ${fo2.length}`, `${fo2.length} binary searches in the primary-key index`], rows: rc,
      plan: ['Nested Loop', '  ->  Seq Scan on orders o', '        Filter: (amount > ' + th + ')', '  ->  Index Scan using customers_pkey on customers c', '        Index Cond: (id = o.customer_id)'] });
    return res;
  }

  Course.register({
    id: 'tables',
    state: () => ({
      cust: DB.customers.rows.map(r => r.slice()), ins: null, sel: null, selCol: null,
      sql: PRESETS[0][1], res: null, err: null,
      jl: false, jk: 0, jrun: false,
      gk: 'customer_id', ga: 'SUM', gn: 0,
      flat: FLAT0(), norm: NORM0(), nf: false, anom: null,
      th: 50, plan: 'A',
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Data as a table', tag: 'Concept',
        body: `<p>A database stores facts in <b>tables</b>. Each <b>row</b> is one thing (a customer); each <b>column</b> is one attribute with a fixed <b>type</b>. One column is the <b>primary key</b>: a value that is never repeated, so every row can be found by it.</p>
               <p>Try inserting rows. The database refuses the bad ones.</p>`,
        note: ['History', 'Edgar F. Codd at IBM proposed the <b>relational model</b> in 1970. Nearly every database you have heard of (PostgreSQL, MySQL, SQLite, Oracle) still follows it.'],
        scene(api) {
          const st = api.st;
          const TRY = [
            ["(6, 'Femi', 'Lagos')", [6, 'Femi', 'Lagos'], null],
            ["(2, 'Bo', 'Oslo')", [2, 'Bo', 'Oslo'], 'duplicate key value violates unique constraint "customers_pkey"'],
            ["('seven', 'Gus', 'Rome')", ['seven', 'Gus', 'Rome'], 'invalid input syntax for type integer: "seven"'],
            ["(NULL, 'Ivy', 'Kyiv')", [null, 'Ivy', 'Kyiv'], 'null value in column "id" of relation "customers" violates not-null constraint'],
          ];
          const draw = () => {
            const t = DB.customers, rows = st.cust, cw = [90, 130, 130], x0 = 40, y0 = 92, rh = 34, W = 350;
            let s = T(x0, y0 - 14, 'TABLE customers', 'db-h', 'start');
            s += R(x0, y0, W, rh, 'dark', 8);
            let cx = x0;
            t.cols.forEach((c, i) => { s += `<g data-id="c${i}">` + `<rect x="${cx}" y="${y0}" width="${cw[i]}" height="${rh}" fill="transparent"/>` + T(cx + 10, y0 + 15, (i === 0 ? '🔑 ' : '') + c, 'db-wb', 'start') + T(cx + 10, y0 + 28, t.types[i], 'db-w', 'start', 'style="font-size:10px;opacity:.75"') + '</g>'; cx += cw[i]; });
            rows.forEach((r, ri) => {
              const y = y0 + rh * (ri + 1), sel = st.sel === ri, last = st.ins && st.ins.ok && ri === rows.length - 1, dup = st.ins && st.ins.dup === ri;
              s += `<g data-id="r${ri}" class="${last ? 'db-pop' : ''}">` + R(x0, y, W, rh, dup ? 'badf' : sel ? 'on' : last ? 'acc' : ri % 2 ? 'alt' : '', 0);
              cx = x0; r.forEach((v, i) => { s += R(cx, y, cw[i], rh, st.selCol === i ? 'acc' : '', 0, 'style="fill:transparent"') + T(cx + 10, y + 22, esc(v), dup ? 'db-w' : 'db-m', 'start', st.selCol === i ? 'style="fill:var(--accent-ink)"' : ''); cx += cw[i]; });
              s += '</g>';
            });
            if (st.selCol != null) { const xs = x0 + cw.slice(0, st.selCol).reduce((a, b) => a + b, 0); s += R(xs, y0, cw[st.selCol], rh * (rows.length + 1), 'ghost', 4, 'style="stroke:var(--accent);stroke-width:2.5;stroke-dasharray:none"'); }
            // explanation side
            const sx = 420; let y = 100;
            if (st.sel != null) { const r = rows[st.sel]; s += T(sx, y, 'ROW = one customer', 'db-b', 'start'); t.cols.forEach((c, i) => s += T(sx, y + 24 + i * 20, `${c}: ${esc(r[i])}`, 'db-m', 'start')); y += 100; }
            if (st.selCol != null) { s += T(sx, y, 'COLUMN = one attribute', 'db-b', 'start') + T(sx, y + 22, `"${t.cols[st.selCol]}", every value is ${t.types[st.selCol]}`, 'db-t', 'start') + (st.selCol === 0 ? T(sx, y + 42, 'primary key: unique + not null', 'db-t', 'start') : ''); y += 70; }
            if (st.sel == null && st.selCol == null) s += T(sx, y, 'click a row or a column header', 'db-s', 'start');
            if (st.ins) {
              s += R(40, 400, 620, 56, st.ins.err ? 'bad' : 'ok', 10);
              s += T(56, 422, 'INSERT INTO customers VALUES ' + esc(st.ins.label) + ';', 'db-m', 'start');
              s += T(56, 444, st.ins.err ? 'ERROR:  ' + esc(st.ins.err) : 'INSERT 0 1', st.ins.err ? 'tb-err' : 'db-m', 'start');
            }
            api.svg(SVG(700, 520, s));
          };
          api.stage.addEventListener('click', e => {
            const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id;
            if (id[0] === 'r') { st.sel = st.sel === +id.slice(1) ? null : +id.slice(1); }
            else { st.selCol = st.selCol === +id.slice(1) ? null : +id.slice(1); }
            draw(); api.refresh();
          });
          const o = api.overlay(TRY.map(([l], i) => `<button class="sbtn db-chip" data-i="${i}">INSERT ${esc(l)}</button>`).join('') + `<button class="sbtn db-chip" data-i="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.i === 'reset') { st.cust = DB.customers.rows.map(r => r.slice()); st.ins = null; }
            else {
              const [label, row, err] = TRY[+b.dataset.i];
              if (!err && st.cust.some(r => r[0] === row[0])) st.ins = { label, err: 'duplicate key value violates unique constraint "customers_pkey"', dup: st.cust.findIndex(r => r[0] === row[0]) };
              else if (err) st.ins = { label, err, dup: err.startsWith('duplicate') ? st.cust.findIndex(r => r[0] === row[0]) : null };
              else { st.cust.push(row.slice()); st.ins = { label, ok: true }; api.toast('Row added: id 6 was unused'); }
            }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'Defining the table (PostgreSQL)', lines: [
          DBK.sql('CREATE TABLE customers ('), '  id    ' + K('integer PRIMARY KEY') + ',  ' + C('-- unique, not null'), '  name  ' + K('text NOT NULL') + ',', '  city  ' + K('text'), ');', '',
          DBK.sql("INSERT INTO customers VALUES (1, 'Ann', 'Paris');"), C('-- … 4 more rows')],
          hl: st.selCol != null ? [1 + st.selCol] : st.ins ? [6] : [] }),
        panel: st => ({ title: 'Table customers', rows: [{ k: 'Rows', v: st.cust.length, hl: !!(st.ins && st.ins.ok) }, { k: 'Columns', v: 3 }, { k: 'Primary key', v: 'id' }, { k: 'Last INSERT', v: st.ins ? (st.ins.err ? 'rejected' : 'ok') : '–', hl: !!(st.ins && st.ins.err) }],
          foot: 'Types and constraints are the database\'s promise: no matter which program writes, bad data can\'t get in.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Ask with SQL', tag: 'Play',
        body: `<p><b>SQL</b> is the language for asking. <code>SELECT</code> picks columns, <code>FROM</code> names the table, <code>WHERE</code> keeps matching rows, <code>ORDER BY</code> sorts, <code>LIMIT</code> trims.</p>
               <p>This is a real (tiny) SQL engine running in your browser. Edit the query, press Enter, and watch which rows light up.</p>`,
        note: ['Try', '<code>SELECT * FROM orders WHERE item LIKE \'%a%\' AND amount &lt; 100;</code> or a mistake like <code>SELECT nme FROM customers;</code> to see a real PostgreSQL error message.'],
        scene: playground, code: pgCode, panel: pgPanel,
      },
      // 3 ─────────────────────────────
      {
        title: 'JOIN: rows pair up', tag: 'Play',
        body: `<p>Orders don't repeat the customer's name; they store <code>customer_id</code>, a <b>foreign key</b> pointing at <code>customers.id</code>. A <b>JOIN</b> pairs every row on the left with each row on the right where the <code>ON</code> condition is true.</p>
               <p>Play the join. <b>LEFT JOIN</b> also keeps customers with no match, filling the gap with <code>NULL</code>.</p>`,
        note: ['Look', 'Eve never ordered. An inner JOIN silently drops her; a LEFT JOIN keeps her with NULLs. Many "missing data" bugs are exactly this.'],
        scene(api) {
          const st = api.st; let tm = null;
          const C_ = DB.customers.rows, O = DB.orders.rows, total = C_.length * O.length;
          const draw = () => {
            const k = st.jk, ci = Math.min(C_.length - 1, Math.floor(k / O.length)), oi = k % O.length, done = k >= total;
            const res = [];
            for (let c = 0; c < C_.length; c++) {
              let hit = false;
              for (let o = 0; o < O.length; o++) { const idx = c * O.length + o; if (idx >= k) break; if (O[o][1] === C_[c][0]) { res.push([c, o]); hit = true; } }
              if (st.jl && !hit && k >= (c + 1) * O.length) res.push([c, null]);
            }
            let s = T(40, 40, 'customers c', 'db-b', 'start') + T(420, 40, 'orders o', 'db-b', 'start');
            const cy = i => 56 + i * 40, oy = i => 52 + i * 32;
            // links for matched pairs
            res.forEach(([c, o]) => { if (o != null) s += `<path class="db-l acc" d="M 200 ${cy(c) + 15} C 300 ${cy(c) + 15}, 320 ${oy(o) + 13}, 418 ${oy(o) + 13}"/>`; });
            if (!done) s += `<path class="db-l ${O[oi][1] === C_[ci][0] ? 'on' : ''}" d="M 200 ${cy(ci) + 15} C 300 ${cy(ci) + 15}, 320 ${oy(oi) + 13}, 418 ${oy(oi) + 13}" style="${O[oi][1] === C_[ci][0] ? '' : 'stroke-dasharray:5 4'}"/>`;
            C_.forEach((r, i) => { const matched = res.some(([c, o]) => c === i && o != null), cur = !done && i === ci; s += R(40, cy(i), 160, 30, cur ? 'on' : matched ? 'acc' : st.jl && res.some(([c, o]) => c === i && o == null) ? 'bad' : '', 8) + T(52, cy(i) + 20, `${r[0]}  ${r[1]}`, 'db-m', 'start'); });
            O.forEach((r, i) => { const matched = res.some(([, o]) => o === i), cur = !done && i === oi; s += R(420, oy(i), 240, 26, cur ? 'on' : matched ? 'acc' : '', 6) + T(430, oy(i) + 17, `${r[0]}  cust=${r[1]}  ${r[2]}`, 'db-m', 'start'); });
            if (!done) s += T(330, 290, `c.id = ${C_[ci][0]}  vs  o.customer_id = ${O[oi][1]}  →  ${O[oi][1] === C_[ci][0] ? 'MATCH' : 'no'}`, 'db-m', 'middle', O[oi][1] === C_[ci][0] ? 'style="fill:var(--accent)"' : '');
            // result
            s += T(40, 320, `RESULT  (${res.length} rows so far)`, 'db-s', 'start');
            res.slice(-6).forEach(([c, o], i) => { const y = 330 + i * 24, r = [C_[c][1], o == null ? 'NULL' : O[o][2], o == null ? 'NULL' : O[o][3]]; s += `<g class="${i === Math.min(5, res.length - 1) ? 'db-pop' : ''}">` + R(40, y, 300, 22, o == null ? 'bad' : 'acc', 4) + T(50, y + 15, r[0], 'db-m', 'start') + T(130, y + 15, r[1], 'db-m', 'start') + T(240, y + 15, r[2], 'db-m', 'start') + '</g>'; });
            s += T(420, 345, `comparisons: ${Math.min(k, total)} / ${total}`, 'db-b', 'start') + T(420, 367, 'every customer × every order', 'db-s', 'start');
            if (done) s += T(420, 395, '✓ join complete', 'db-b', 'start', 'style="fill:var(--accent)"');
            api.svg(SVG(700, 520, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); if (st.jk >= total) st.jk = 0; tm = setInterval(() => { st.jk++; draw(); api.refresh(); if (st.jk >= total) { stop(); api.toast(st.jl ? 'Eve kept, with NULLs' : 'Eve vanished: no orders'); } }, 140); };
          const o = api.overlay(`<button class="sbtn pri" data-a="play">▶ Play join</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="all">Finish</button>
            <button class="sbtn ${st.jl ? '' : 'db-sel'}" data-a="inner">INNER JOIN</button><button class="sbtn ${st.jl ? 'db-sel' : ''}" data-a="left">LEFT JOIN</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'play') play();
            if (a === 'step') { stop(); st.jk = st.jk >= total ? 0 : st.jk + 1; }
            if (a === 'all') { stop(); st.jk = total; }
            if (a === 'inner' || a === 'left') { st.jl = a === 'left'; o.querySelector('[data-a=inner]').classList.toggle('db-sel', !st.jl); o.querySelector('[data-a=left]').classList.toggle('db-sel', st.jl); }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The query', lines: [DBK.sql('SELECT c.name, o.item, o.amount'), DBK.sql('FROM customers c'), DBK.sql(`${st.jl ? 'LEFT JOIN' : 'JOIN'} orders o ON o.customer_id = c.id;`), '', C('-- what the engine does (nested loop):'), K('for') + ' c ' + K('in') + ' customers:', '    ' + K('for') + ' o ' + K('in') + ' orders:', '        ' + K('if') + ' o.customer_id == c.id: emit(c, o)', st.jl ? '    ' + K('if') + ' no match: emit(c, NULL)' : C('    # unmatched customers are dropped')],
          hl: st.jk >= 35 ? [2] : [7] }),
        panel: st => ({ title: 'Join progress', rows: [{ k: 'Comparisons', v: Math.min(st.jk, 35) + ' / 35', hl: true }, { k: 'Join type', v: st.jl ? 'LEFT' : 'INNER' }, { k: 'Cost shape', v: 'n × m' }], foot: '5 × 7 = 35 is nothing, but 1 million × 1 million is 10¹². The Query Planning lesson races smarter join algorithms.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'GROUP BY: rows into buckets', tag: 'Play',
        body: `<p><code>GROUP BY</code> sorts rows into <b>buckets</b> that share a value, then an <b>aggregate</b> (<code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MAX</code>) folds each bucket into a single row.</p>
               <p>Pick a grouping column and an aggregate, then drop the rows in.</p>`,
        note: ['Rule', 'After grouping, every selected column must be in the GROUP BY or inside an aggregate. Otherwise PostgreSQL says <i>"must appear in the GROUP BY clause or be used in an aggregate function"</i>: which of three amounts would it show?'],
        scene(api) {
          const st = api.st; let tm = null;
          const O = DB.orders.rows, ki = st => DB.orders.cols.indexOf(st.gk);
          const draw = () => {
            const k = ki(st), keys = [...new Set(O.map(r => r[k]))].sort((a, b) => a < b ? -1 : 1), n = st.gn;
            let s = T(30, 40, 'orders', 'db-b', 'start');
            O.forEach((r, i) => { const moved = i < n; s += R(30, 52 + i * 34, 220, 28, moved ? 'ghost' : i === n ? 'on' : '', 6) + (moved ? '' : T(40, 52 + i * 34 + 19, `${r[0]}  c=${r[1]}  ${r[2]}  ${r[3]}`, 'db-m', 'start')); });
            const bw = 126, cols = 3, bh = 170;
            keys.forEach((kv, j) => {
              const bx = 280 + (j % cols) * (bw + 10), by = 52 + Math.floor(j / cols) * (bh + 12), inB = O.map((r, i) => [r, i]).filter(([r, i]) => i < n && r[k] === kv);
              s += R(bx, by, bw, bh, 'alt', 10) + T(bx + bw / 2, by + 18, `${st.gk} = ${kv}`, 'db-s');
              inB.forEach(([r, i], m) => { s += `<g class="${i === n - 1 ? 'db-pop' : ''}">` + R(bx + 6, by + 26 + m * 24, bw - 12, 20, 'acc', 4) + T(bx + bw / 2, by + 40 + m * 24, `${r[2]} ${r[3]}`, 'db-m') + '</g>'; });
              const vals = inB.map(([r]) => r[3]);
              const agg = !vals.length ? '–' : st.ga === 'COUNT' ? vals.length : st.ga === 'SUM' ? vals.reduce((a, b) => a + b, 0) : st.ga === 'AVG' ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 100) / 100 : Math.max(...vals);
              s += R(bx, by + bh - 30, bw, 30, n >= O.length ? 'hot' : 'dark', 8) + T(bx + bw / 2, by + bh - 10, `${st.ga} = ${agg}`, n >= O.length ? 'db-m' : 'db-w', 'middle');
            });
            api.svg(SVG(700, 520, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); st.gn = 0; draw(); tm = setInterval(() => { st.gn++; draw(); api.refresh(); if (st.gn >= O.length) stop(); }, 450); };
          const o = api.overlay(`<button class="sbtn pri" data-a="play">▶ Group</button>` + ['customer_id', 'item'].map(g => `<button class="sbtn db-chip ${st.gk === g ? 'db-sel' : ''}" data-g="${g}">BY ${g}</button>`).join('') + ['COUNT', 'SUM', 'AVG', 'MAX'].map(a => `<button class="sbtn db-chip ${st.ga === a ? 'db-sel' : ''}" data-ag="${a}">${a}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a) play();
            if (b.dataset.g) { st.gk = b.dataset.g; o.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('db-sel', x === b)); play(); }
            if (b.dataset.ag) { st.ga = b.dataset.ag; o.querySelectorAll('[data-ag]').forEach(x => x.classList.toggle('db-sel', x === b)); }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          if (st.gn === 0) play(); else draw();
        },
        code: st => ({ title: 'GROUP BY in SQL', lines: [DBK.sql(`SELECT ${st.gk}, ${st.ga === 'COUNT' ? 'COUNT(*)' : st.ga + '(amount)'}`), DBK.sql('FROM orders'), DBK.sql(`GROUP BY ${st.gk};`), '', C('-- add a filter on the groups:'), DBK.sql('-- HAVING COUNT(*) > 1'), '', C('-- engine: hash each row by its key,'), C('-- keep a running aggregate per bucket')], hl: st.gn < 7 ? [2] : [0] }),
        panel: st => ({ title: 'Buckets', rows: [{ k: 'Rows dropped in', v: st.gn + ' / 7', hl: st.gn < 7 }, { k: 'Groups', v: new Set(DB.orders.rows.map(r => r[DB.orders.cols.indexOf(st.gk)])).size }, { k: 'Output rows', v: 'one per group', hl: st.gn >= 7 }] }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Why split tables? Normalisation', tag: 'Concept',
        body: `<p>Why not one big table with the customer's name and city on every order? Because <b>repeated facts drift apart</b>. Updating, deleting or inserting then causes <b>anomalies</b>.</p>
               <p>Fire the three operations on the wide table, then flip to the <b>normalised</b> design: each fact lives in exactly one place.</p>`,
        note: ['Normal forms', 'Codd\'s <b>normal forms</b> (1NF, 2NF, 3NF, BCNF) formalise this: every non-key column should depend on "the key, the whole key, and nothing but the key".'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            const a = st.anom;
            if (!st.nf) {
              const cw = [56, 76, 80, 70, 70];
              s += DBK.table(40, 60, ['id', 'name', 'city', 'item', 'amount'], st.flat, { cw, rh: 28, title: 'orders_wide (one table)', key: 0,
                cls: ri => a && a.rows && a.rows.includes(ri) ? (a.bad ? 'bad' : 'on') : ri % 2 ? 'alt' : '' });
              if (a && a.lostRow) s += T(40, 60 + 28 * (st.flat.length + 1) + 20, a.lostRow, 'tb-err', 'start');
            } else {
              s += DBK.table(40, 60, ['id', 'name', 'city'], st.norm.cust, { cw: [44, 70, 80], rh: 28, title: 'customers', key: 0, cls: ri => a && a.crow === ri ? (a.bad ? 'bad' : 'on') : ri % 2 ? 'alt' : '' });
              s += DBK.table(270, 60, ['id', 'customer_id', 'item', 'amount'], st.norm.ord, { cw: [50, 110, 66, 70], rh: 28, title: 'orders', key: 0, cls: ri => a && a.orow === ri ? 'on' : ri % 2 ? 'alt' : '' });
            }
            if (a) s += R(40, 400, 620, 62, a.bad ? 'bad' : 'ok', 10) + T(56, 424, a.title, 'db-b', 'start') + T(56, 446, a.msg, 'db-t', 'start');
            else s += T(350, 430, 'fire an operation below', 'db-s');
            api.svg(SVG(700, 520, s));
          };
          const ops = {
            update() {
              if (!st.nf) { st.flat = FLAT0(); st.flat[0][2] = 'Lyon'; st.anom = { rows: [0, 2], bad: true, title: 'Update anomaly', msg: 'UPDATE hit row 101 only: now Ann lives in Lyon AND Paris. Which is true?' }; }
              else { st.norm = NORM0(); st.norm.cust[0][2] = 'Lyon'; st.anom = { crow: 0, title: 'One fact, one place', msg: "UPDATE customers SET city = 'Lyon' WHERE id = 1;  →  1 row, always consistent." }; }
            },
            del() {
              if (!st.nf) { st.flat = FLAT0().filter(r => r[0] !== 104); st.anom = { rows: [], bad: true, title: 'Deletion anomaly', msg: 'Deleting Bob\'s only order (104) also erased the fact that Bob exists and lives in Berlin.', lostRow: '✗ Bob is gone entirely' }; }
              else { st.norm = NORM0(); st.norm.ord = st.norm.ord.filter(r => r[0] !== 104); st.anom = { crow: 1, title: 'Customer survives', msg: 'Order 104 deleted; Bob (id 2) is still safe in customers.' }; }
            },
            ins() {
              if (!st.nf) { st.flat = FLAT0(); st.flat.push([null, 'Eve', 'Lima', null, null]); st.anom = { rows: [7], bad: true, title: 'Insertion anomaly', msg: 'Eve has no order yet, so the row needs a fake order: id NULL. But id is the primary key!' }; }
              else { st.norm = NORM0(); st.norm.cust.push([5, 'Eve', 'Lima']); st.anom = { crow: 4, title: 'Just add the customer', msg: "INSERT INTO customers VALUES (5, 'Eve', 'Lima');  no order needed." }; }
            },
          };
          const o = api.overlay(`<button class="sbtn ${st.nf ? '' : 'db-sel'}" data-v="0">One wide table</button><button class="sbtn ${st.nf ? 'db-sel' : ''}" data-v="1">Normalised</button>
            <button class="sbtn db-chip" data-o="update">Ann moves to Lyon</button><button class="sbtn db-chip" data-o="del">Delete order 104</button><button class="sbtn db-chip" data-o="ins">Add customer Eve</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.v) { st.nf = b.dataset.v === '1'; st.anom = null; st.flat = FLAT0(); st.norm = NORM0(); o.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('db-sel', x === b)); }
            if (b.dataset.o) ops[b.dataset.o]();
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: st.nf ? 'Normalised schema' : 'Wide (denormalised) schema', lines: st.nf
          ? [DBK.sql('CREATE TABLE customers ('), '  id ' + K('integer PRIMARY KEY') + ', name ' + K('text') + ', city ' + K('text'), ');', DBK.sql('CREATE TABLE orders ('), '  id          ' + K('integer PRIMARY KEY') + ',', '  customer_id ' + K('integer REFERENCES') + ' customers(id),', '  item ' + K('text') + ', amount ' + K('numeric'), ');']
          : [DBK.sql('CREATE TABLE orders_wide ('), '  id ' + K('integer PRIMARY KEY') + ',', '  name ' + K('text') + ', city ' + K('text') + ',  ' + C('-- repeated per order!'), '  item ' + K('text') + ', amount ' + K('numeric'), ');'],
          hl: st.nf ? [5] : [2] }),
        panel: st => ({ title: 'Anomaly check', rows: [{ k: 'Design', v: st.nf ? '2 tables (3NF)' : '1 wide table' }, { k: 'Copies of Ann\'s city', v: st.nf ? 1 : 2, hl: !st.nf }, { k: 'Last result', v: st.anom ? (st.anom.bad ? 'ANOMALY' : 'consistent') : '–', hl: !!(st.anom && st.anom.bad) }],
          foot: '<code>REFERENCES</code> is a foreign key: PostgreSQL rejects an order whose customer_id does not exist.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Say what, not how', tag: 'Deep dive',
        body: `<p>SQL is <b>declarative</b>: you describe the result, never the loops. The database's <b>query planner</b> picks one of many equivalent <b>plans</b>, all returning the same rows with very different amounts of work.</p>
               <p>Compare three plans for one query and drag the filter threshold.</p>`,
        note: ['Coming up', 'Plan C uses an <b>index</b>, the subject of the <a href="#/indexes">Pages, Indexes & B-Trees</a> lesson. The <a href="#/queries">Query Planning</a> lesson shows how PostgreSQL estimates costs and prints plans with <code>EXPLAIN</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = plans(st.th), max = Math.max(...P.map(p => p.work));
            let s = T(30, 34, `SELECT c.name, o.item FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.amount > ${st.th}`, 'db-m', 'start', 'style="font-size:11px"');
            P.forEach((p, i) => {
              const y = 56 + i * 96, me = st.plan === p.id;
              s += `<g data-id="${p.id}">` + R(30, y, 640, 86, me ? 'on' : '', 12) + T(46, y + 24, `Plan ${p.id}: ${p.name}`, 'db-b', 'start');
              p.steps.forEach((t, j) => s += T(46, y + 44 + j * 17, '• ' + t, 'db-t', 'start', 'style="font-size:11px"'));
              const w = 200 * p.work / max; s += R(440, y + 34, 200, 18, 'alt', 4) + R(440, y + 34, Math.max(4, w), 18, p.work === Math.min(...P.map(q => q.work)) ? 'full' : 'hot', 4) + T(640, y + 72, `${p.work} comparisons`, 'db-m', 'end') + '</g>';
            });
            const rows = P.find(p => p.id === st.plan).rows, same = P.every(p => JSON.stringify(p.rows.map(r => [r[0][1], r[1][2]]).sort()) === JSON.stringify(rows.map(r => [r[0][1], r[1][2]]).sort()));
            s += T(30, 362, `Result of plan ${st.plan}: ${rows.length} rows`, 'db-b', 'start') + T(670, 362, same ? '✓ all three plans return identical rows' : '', 'db-s', 'end', 'style="fill:var(--accent)"');
            rows.slice(0, 4).forEach(([c, o], i) => { s += R(30 + i * 160, 374, 150, 26, 'acc', 6) + T(40 + i * 160, 392, `${c[1]} · ${o[2]}`, 'db-m', 'start'); });
            if (rows.length > 4) s += T(30, 420, `+ ${rows.length - 4} more`, 'db-s', 'start');
            api.svg(SVG(700, 520, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.plan = g.dataset.id; draw(); api.refresh(); });
          const o = api.overlay(`<label class="slider">amount &gt; <input type="range" min="0" max="260" step="5" value="${st.th}" id="tb-th"><b id="tb-thv">${st.th}</b></label>`, 'bottom');
          o.querySelector('#tb-th').oninput = e => { st.th = +e.target.value; o.querySelector('#tb-thv').textContent = st.th; draw(); api.refresh(); };
          draw();
        },
        code: st => { const p = plans(st.th).find(p => p.id === st.plan); return { title: 'EXPLAIN (plan ' + p.id + ')', lines: [DBK.sql('EXPLAIN SELECT c.name, o.item'), DBK.sql('FROM customers c JOIN orders o'), DBK.sql(`  ON o.customer_id = c.id WHERE o.amount > ${st.th};`), '', ...p.plan.map(l => esc(l))], hl: [4] }; },
        panel: st => { const P = plans(st.th); const best = P.reduce((a, b) => a.work <= b.work ? a : b); return { title: 'Planner\'s view', rows: P.map(p => ({ k: 'Plan ' + p.id, sub: p.id === best.id ? 'cheapest' : '', v: p.work, hl: p.id === best.id })), foot: 'A real planner never runs all plans: it <b>estimates</b> each one\'s cost from table statistics and runs only the cheapest. Pushing filters below joins ("predicate pushdown") is a rule every planner applies.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Tables hold typed rows, keys identify them, SQL describes the answer and the engine finds it. The playground is yours: try a query of your own.</p>
               <p>Next: <b>Advanced SQL</b> (subqueries, CTEs and window functions). Later we look at where those rows physically live on disk and how an <b>index</b> finds one in a million with a handful of reads.</p>`,
        scene: playground, code: pgCode, panel: pgPanel,
        quiz: [
          { q: 'Why does <code>orders</code> store <code>customer_id</code> instead of the customer\'s name and city?', o: ['It is faster to type', 'So each fact lives in one place and can\'t drift (normalisation)', 'SQL can\'t store text in two tables'], a: 1, why: 'Repeating facts invites update, deletion and insertion anomalies; a foreign key points at the single copy.' },
          { q: 'A customer with no orders appears in which join?', o: ['INNER JOIN only', 'LEFT JOIN (customers on the left), with NULLs', 'Neither'], a: 1, why: 'LEFT JOIN keeps every left-side row, padding missing right-side columns with NULL.' },
          { q: 'What does "SQL is declarative" mean?', o: ['You describe the result; the planner chooses how to compute it', 'Every query declares its variables first', 'Queries always run in the order they are written'], a: 0, why: 'The same query can run as many different plans; the planner picks the cheapest it can estimate.' },
        ],
      },
    ],
  });
})();
