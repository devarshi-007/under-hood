// Databases course · Schema Design & Constraints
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
  const tw = (cols, rows, min = 34) => cols.map((c, i) => Math.max(min, Math.min(170, 16 + 7.3 * Math.max(c.length + 1, ...rows.map(r => fmt(r[i]).length)))));
  const sum = a => a.reduce((x, y) => x + y, 0);

  // ---------------- step 1: relationships → tables ----------------
  const ER = {
    '1:1': { L: 'users', Rn: 'profiles', lcols: ['id', 'name'], rcols: ['id', 'user_id', 'bio'], left: [[1, 'ann'], [2, 'bob'], [3, 'cy']], right: [[10, 'loves DBs'], [11, 'cat person'], [12, 'jazz']], init: () => ({ 10: 1, 11: 2, 12: null }),
      why: 'FK on either side, made UNIQUE so each user has at most one profile', fk: 'profiles.user_id UNIQUE REFERENCES users(id)' },
    '1:N': { L: 'authors', Rn: 'books', lcols: ['id', 'name'], rcols: ['id', 'author_id', 'title'], left: [[1, 'Codd'], [2, 'Date'], [3, 'Gray']], right: [[100, 'Relational Model'], [101, 'Intro to DB Systems'], [102, 'Transaction Proc.'], [103, 'SQL & Rel. Theory']], init: () => ({ 100: 1, 101: 2, 102: 3, 103: 2 }),
      why: 'the FK goes on the "many" side: each book row points at one author', fk: 'books.author_id REFERENCES authors(id)' },
    'M:N': { L: 'students', Rn: 'courses', lcols: ['id', 'name'], rcols: ['code', 'title'], left: [[1, 'Ann'], [2, 'Bob'], [3, 'Cy']], right: [['DB101', 'Databases'], ['OS201', 'Op Systems'], ['NET110', 'Networks']], init: () => [[1, 'DB101'], [1, 'OS201'], [2, 'DB101'], [3, 'NET110']],
      why: 'neither side can hold a list, so a join table holds one row per pair', fk: 'enrollments(student_id, course_code) PRIMARY KEY (both)' },
  };
  function erScene(api) {
    const st = api.st;
    const links = () => { const m = st.er.mode, E = ER[m], d = st.er.data[m]; return m === 'M:N' ? d.map(([a, b]) => [E.left.findIndex(r => r[0] === a), E.right.findIndex(r => r[0] === b)]) : E.right.map((r, j) => [E.left.findIndex(l => l[0] === d[r[0]]), j]).filter(([i]) => i >= 0); };
    const draw = () => {
      const m = st.er.mode, E = ER[m], d = st.er.data[m];
      let s = '';
      // ER diagram with crow's feet
      const ex1 = 150, ex2 = 470, ey = 66;
      s += R(ex1 - 70, ey - 20, 140, 40, 'dark', 8) + T(ex1, ey + 5, E.L, 'dba-wb') + R(ex2 - 70, ey - 20, 140, 40, 'dark', 8) + T(ex2, ey + 5, E.Rn, 'dba-wb');
      s += L(ex1 + 70, ey, ex2 - 70, ey, 'acc');
      const bar = x => L(x, ey - 10, x, ey + 10, 'acc'), crow = (x, dir) => `<path class="dba-l acc" d="M ${x} ${ey - 11} L ${x + 14 * dir} ${ey} L ${x} ${ey + 11}"/>`;
      s += bar(ex1 + 84) + bar(ex1 + 90);
      if (m === '1:1') s += bar(ex2 - 84) + bar(ex2 - 90); else s += crow(ex2 - 70, -1) + bar(ex2 - 90);
      if (m === 'M:N') s += crow(ex1 + 70, 1);
      s += T((ex1 + ex2) / 2, ey - 10, m === '1:1' ? 'has one' : m === '1:N' ? 'writes many' : 'enrol in many', 'dba-s');
      s += T(610, ey - 4, m, 'dba-big', 'middle', 'style="font-size:24px"') + T(610, ey + 14, "crow's foot = many", 'dba-s');
      // instances
      const iy = 124, lx = 60, rx = 400;
      s += T(lx, iy - 8, `${E.L} (click one…)`, 'dba-s', 'start') + T(rx, iy - 8, `…then one of ${E.Rn}`, 'dba-s', 'start');
      const ly = i => iy + i * 34, ry = j => iy + j * 34;
      links().forEach(([i, j]) => s += `<path class="dba-l acc" d="M ${lx + 150} ${ly(i) + 13} C 300 ${ly(i) + 13}, 300 ${ry(j) + 13}, ${rx} ${ry(j) + 13}"/>`);
      E.left.forEach((r, i) => s += `<g data-id="l${i}">` + R(lx, ly(i), 150, 26, st.er.sel === i ? 'on' : '', 13) + T(lx + 75, ly(i) + 17, `${r[1]}`, 'dba-t') + '</g>');
      E.right.forEach((r, j) => s += `<g data-id="r${j}">` + R(rx, ry(j), 200, 26, '', 13) + T(rx + 100, ry(j) + 17, `${r[1]}`, 'dba-t') + '</g>');
      // tables
      const ty = 290;
      const lrows = E.left, rrows = m === 'M:N' ? E.right : E.right.map(r => [r[0], d[r[0]] ?? null, r[1]]);
      s += DBA.table(20, ty, E.lcols, lrows, { cw: tw(E.lcols, lrows), title: E.L, key: 0, rh: 24 });
      const rcw = tw(E.rcols, rrows), rx2 = 20 + sum(tw(E.lcols, lrows)) + 24;
      s += DBA.table(rx2, ty, E.rcols, rrows, { cw: rcw, title: E.Rn, key: 0, rh: 24 });
      if (m !== 'M:N') { const fx = rx2 + rcw[0]; s += R(fx, ty, rcw[1], 24 * (rrows.length + 1), 'ghost', 3, 'style="stroke:var(--on);stroke-width:2.5;stroke-dasharray:none"'); }
      if (m === 'M:N') { const jc = ['student_id', 'course_code'], jcw = tw(jc, d), jx = rx2 + sum(rcw) + 24;
        s += `<g class="dba-pop">` + DBA.table(jx, ty, jc, d.slice(0, 7), { cw: jcw, title: 'enrollments', rh: 24, cls: ri => ri === st.er.last ? 'on' : 'acc' }) + '</g>';
        if (d.length > 7) s += T(jx, ty + 24 * 8 + 16, `+${d.length - 7} more`, 'dba-s', 'start'); }
      if (st.er.msg) s += R(20, 476, 660, 44, st.er.err ? 'bad' : 'ok', 10) + T(34, 503, esc(st.er.msg), st.er.err ? 'dba-err' : 'dba-m', 'start', 'style="font-size:11px"');
      else s += T(350, 500, E.why, 'dba-s');
      api.svg(SVG(700, 530, s));
    };
    api.stage.addEventListener('click', e => {
      const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id, m = st.er.mode, E = ER[m], d = st.er.data[m];
      if (id[0] === 'l') { st.er.sel = +id.slice(1); st.er.msg = ''; }
      else if (st.er.sel == null) { st.er.msg = `pick one of ${E.L} first`; st.er.err = true; }
      else {
        const a = E.left[st.er.sel][0], b = E.right[+id.slice(1)][0]; st.er.err = false;
        if (m === 'M:N') { const k = d.findIndex(p => p[0] === a && p[1] === b); if (k >= 0) { d.splice(k, 1); st.er.msg = `DELETE FROM enrollments WHERE student_id = ${a} AND course_code = '${b}';`; st.er.last = -1; } else { d.push([a, b]); st.er.last = d.length - 1; st.er.msg = `INSERT INTO enrollments VALUES (${a}, '${b}');  → one row per pair`; } }
        else if (m === '1:N') { const old = d[b]; d[b] = a; st.er.msg = old === a ? `book ${b} already belongs to ${E.left[st.er.sel][1]}` : `UPDATE books SET author_id = ${a} WHERE id = ${b};  (a book has ONE author_id)`; }
        else { const owner = Object.keys(d).find(k => d[k] === a && +k !== b);
          if (owner) { st.er.err = true; st.er.msg = `ERROR: duplicate key value violates unique constraint "profiles_user_id_key"  (user ${a} already has profile ${owner})`; }
          else { d[b] = a; st.er.msg = `UPDATE profiles SET user_id = ${a} WHERE id = ${b};`; } }
      }
      draw(); api.refresh();
    });
    const o = api.overlay(Object.keys(ER).map(k => `<button class="sbtn ${st.er.mode === k ? 'dba-sel' : ''}" data-m="${k}">${k}</button>`).join('') + `<button class="sbtn dba-chip" data-a="reset">Reset</button>`, 'bottom');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { st.er.mode = b.dataset.m; DBA.pick(o, b.dataset.m, 'data-m'); } else st.er.data[st.er.mode] = ER[st.er.mode].init(); st.er.sel = null; st.er.msg = ''; draw(); api.refresh(); });
    draw();
  }
  const erCode = st => { const m = st.er.mode; return { title: 'DDL for ' + m, lines: m === '1:1' ? [DBA.sql('CREATE TABLE users (id bigint PRIMARY KEY, name text);'), DBA.sql('CREATE TABLE profiles ('), DBA.sql('  id      bigint PRIMARY KEY,'), DBA.sql('  user_id bigint UNIQUE REFERENCES users(id),'), DBA.sql('  bio     text);')]
    : m === '1:N' ? [DBA.sql('CREATE TABLE authors (id bigint PRIMARY KEY, name text);'), DBA.sql('CREATE TABLE books ('), DBA.sql('  id        bigint PRIMARY KEY,'), DBA.sql('  author_id bigint NOT NULL REFERENCES authors(id),'), DBA.sql('  title     text);'), DBA.sql('CREATE INDEX ON books (author_id);  -- FKs are not auto-indexed')]
    : [DBA.sql('CREATE TABLE students (id bigint PRIMARY KEY, name text);'), DBA.sql('CREATE TABLE courses (code text PRIMARY KEY, title text);'), DBA.sql('CREATE TABLE enrollments ('), DBA.sql('  student_id  bigint REFERENCES students(id),'), DBA.sql('  course_code text REFERENCES courses(code),'), DBA.sql('  PRIMARY KEY (student_id, course_code));')], hl: m === 'M:N' ? [2, 5] : [3] }; };
  const erPanel = st => { const m = st.er.mode, d = st.er.data[m]; return { title: 'Relationship', rows: [{ k: 'Kind', v: m, hl: true }, { k: 'Foreign key', v: m === '1:1' ? 'profiles.user_id' : m === '1:N' ? 'books.author_id' : 'join table' }, { k: m === 'M:N' ? 'Enrollment rows' : 'Links', v: m === 'M:N' ? d.length : Object.values(d).filter(v => v != null).length }], foot: ER[m].why + '.' }; };

  // ---------------- step 2: keys + B-tree leaf locality ----------------
  const KT = { email: { lab: 'email (natural)', bytes: 22, seq: false }, ident: { lab: 'bigint identity', bytes: 8, seq: true }, v4: { lab: 'UUIDv4', bytes: 16, seq: false }, v7: { lab: 'UUIDv7', bytes: 16, seq: true } };
  const hex = (r, n) => Array.from({ length: n }, () => '0123456789abcdef'[r() * 16 | 0]).join('');
  function keyFor(type, i, r) {
    if (type === 'ident') return { s: String(i + 1), k: i + 1 };
    if (type === 'v7') { const t = 0x0193a4f1c000 + i * 37; return { s: t.toString(16).padStart(12, '0').replace(/(.{8})(.{4})/, '$1-$2') + '-7' + hex(r, 3), k: i + 1 + r() * 0.5 }; }
    if (type === 'v4') { const h = hex(r, 8); return { s: h + '-' + hex(r, 4) + '-4' + hex(r, 3), k: parseInt(h, 16) }; }
    const names = ['ann', 'bo', 'cy', 'di', 'ed', 'fay', 'gus', 'hal', 'ivy', 'jo', 'kim', 'lu', 'max', 'ned', 'oz', 'pia'];
    const nm = names[r() * names.length | 0] + (r() * 900 + 100 | 0); return { s: nm + '@mail.com', k: nm };
  }
  function leafSim(type, n, seed = 7) {
    const r = DBA.rng(seed), cap = 4, leaves = [[]], touched = [];
    let splits = 0;
    for (let i = 0; i < n; i++) {
      const key = keyFor(type, i, r).k;
      let li = leaves.findIndex((lf, j) => j === leaves.length - 1 || (leaves[j + 1][0] !== undefined && key < leaves[j + 1][0]));
      if (li < 0) li = leaves.length - 1;
      const lf = leaves[li]; lf.push(key); lf.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
      touched.push(li);
      if (lf.length > cap) {
        splits++;
        const right = li === leaves.length - 1 && lf[lf.length - 1] === key;
        const cut = right ? cap : Math.ceil(lf.length / 2);           // rightmost-append split leaves the old page full
        leaves.splice(li + 1, 0, lf.splice(cut));
      }
    }
    const fill = sum(leaves.map(l => l.length)) / (leaves.length * cap);
    return { leaves, splits, fill, touched };
  }

  // ---------------- step 3: FK actions ----------------
  const FK0 = () => ({ cust: [[1, 'Ann'], [2, 'Bob'], [3, 'Chen']], ord: [[101, 1, 40], [102, 3, 250], [103, 1, 85], [104, 2, 3]], items: [[1, 101, 'lamp'], [2, 102, 'desk'], [3, 102, 'chair'], [4, 103, 'rug'], [5, 104, 'pen']], dying: null, out: null });

  // ---------------- step 4: normal forms ----------------
  const NF = {
    name: { 1: 'Ann', 2: 'Bob', 3: 'Chen' }, phones: { 1: ['555-0101', '555-0199'], 2: ['555-0222'], 3: ['555-0333'] },
    course: { DB101: ['Databases', 'Codd', 'B12'], OS201: ['Op Systems', 'Ritchie', 'C3'], DB202: ['Adv Databases', 'Codd', 'B12'] },
    enr: [[1, 'DB101', 'A'], [1, 'OS201', 'B'], [2, 'DB101', 'B'], [3, 'DB101', 'A'], [3, 'DB202', 'A']],
  };
  function nfTables(f) {
    const T_ = [];
    const ec = ['sid'].concat(f.stud ? [] : ['name'], f.nf1 ? [] : ['phones'], ['course'], f.crs ? [] : ['title', 'teacher', 'office'], ['grade']);
    const erow = ([sid, c, g]) => { const o = { sid, name: NF.name[sid], phones: NF.phones[sid].join(', '), course: c, title: NF.course[c][0], teacher: NF.course[c][1], office: NF.course[c][2], grade: g }; return ec.map(k => o[k]); };
    T_.push({ name: f.nf1 ? 'enrollments' : 'enrollments (unnormalised)', cols: ec, rows: NF.enr.map(erow), key: f.nf1 ? ['sid', 'course'] : [] });
    if (f.nf1) T_.push({ name: 'student_phones', cols: ['sid', 'phone'], rows: Object.entries(NF.phones).flatMap(([s, ps]) => ps.map(p => [+s, p])), key: ['sid', 'phone'] });
    if (f.stud) T_.push({ name: 'students', cols: ['sid', 'name'], rows: Object.entries(NF.name).map(([s, n]) => [+s, n]), key: ['sid'] });
    if (f.crs) T_.push({ name: 'courses', cols: ['course', 'title', 'teacher'].concat(f.nf3 ? [] : ['office']), rows: Object.entries(NF.course).map(([c, v]) => [c, v[0], v[1]].concat(f.nf3 ? [] : [v[2]])), key: ['course'] });
    if (f.nf3) T_.push({ name: 'teachers', cols: ['teacher', 'office'], rows: [['Codd', 'B12'], ['Ritchie', 'C3']], key: ['teacher'] });
    return T_;
  }
  const nfStage = f => !f.nf1 ? 0 : !(f.stud && f.crs) ? 1 : !f.nf3 ? 2 : 3;
  const NFN = ['unnormalised', '1NF', '2NF', '3NF'];

  // ---------------- step 5: constraints ----------------
  const CANDS = [
    [1, 'A-100', 'Lamp', 40, 5, null], [2, 'A-100', 'Desk', 250, 1, 'uniq'], [3, 'B-200', null, 12, 3, 'nn'],
    [4, 'C-300', 'Mug', -5, 10, 'price'], [5, 'D-400', 'Pen', 3, -2, 'qty'], [6, 'E-500', 'Book', 18, 0, null]];
  const CERR = { uniq: 'duplicate key value violates unique constraint "products_sku_key"', nn: 'null value in column "name" of relation "products" violates not-null constraint',
    price: 'new row for relation "products" violates check constraint "products_price_check"', qty: 'new row for relation "products" violates check constraint "products_qty_check"' };
  const CLAB = { uniq: 'UNIQUE (sku)', nn: 'NOT NULL (name)', price: 'CHECK (price > 0)', qty: 'CHECK (qty >= 0)' };
  function violates(row, table) { // real checks against current table
    const v = [];
    if (table.some(t => t[1] === row[1])) v.push('uniq');
    if (row[2] === null) v.push('nn');
    if (!(row[3] > 0)) v.push('price');
    if (!(row[4] >= 0)) v.push('qty');
    return v;
  }

  // ---------------- step 6: denormalise ----------------
  const DN0 = () => ({ cust: [[1, 'Ann', 2], [2, 'Bob', 1], [3, 'Chen', 3]], ord: [[1, 40], [3, 250], [1, 85], [2, 3], [3, 40], [3, 12]], reads: { n: 0, d: 0 }, writes: { n: 0, d: 0 }, last: null, bug: false });

  // ---------------- step 7: deep dive ----------------
  const JD0 = () => ({ col: [[1, 'Lamp', 'red', 40], [2, 'Desk', 'oak', 250]], js: [[1, { name: 'Lamp', color: 'red', price: 40 }], [2, { name: 'Desk', color: 'oak', price: 250 }]], msgC: '', msgJ: '', errC: false, q: false });
  const MIG = {
    ec: [
      { t: 'Start: every server runs v1 (uses name)', schema: ['name'], ver: [1, 1, 1, 1], fill: 0, sql: '' },
      { t: 'Expand: add the new column (instant, nullable)', schema: ['name', 'full_name'], ver: [1, 1, 1, 1], fill: 0, sql: 'ALTER TABLE users ADD COLUMN full_name text;' },
      { t: 'Deploy v2: writes BOTH columns, still reads name', schema: ['name', 'full_name'], ver: [2, 2, 1, 1], fill: 0, sql: '-- rolling deploy, half the fleet done' },
      { t: 'v2 everywhere; backfill old rows in small batches', schema: ['name', 'full_name'], ver: [2, 2, 2, 2], fill: 1, sql: 'UPDATE users SET full_name = name WHERE id BETWEEN $1 AND $2 AND full_name IS NULL;' },
      { t: 'Deploy v3: reads and writes full_name only', schema: ['name', 'full_name'], ver: [3, 3, 2, 2], fill: 1, sql: '-- rolling deploy of v3' },
      { t: 'Contract: nobody uses name any more, drop it', schema: ['full_name'], ver: [3, 3, 3, 3], fill: 1, sql: 'ALTER TABLE users DROP COLUMN name;' },
    ],
    naive: [
      { t: 'Start: every server runs v1 (uses name)', schema: ['name'], ver: [1, 1, 1, 1], fill: 0, sql: '' },
      { t: 'Rename in one shot…', schema: ['full_name'], ver: [1, 1, 1, 1], fill: 1, sql: 'ALTER TABLE users RENAME COLUMN name TO full_name;' },
      { t: '…then deploy v3. Old servers fail until replaced', schema: ['full_name'], ver: [3, 3, 1, 1], fill: 1, sql: '-- rolling deploy of v3' },
      { t: 'All servers on v3: errors stop', schema: ['full_name'], ver: [3, 3, 3, 3], fill: 1, sql: '' },
    ],
  };
  const srvOk = (v, ph) => v === 1 ? (ph.schema.includes('name') ? 'ok' : 'err') : v === 2 ? (ph.schema.includes('name') && ph.schema.includes('full_name') ? 'ok' : 'err') : !ph.schema.includes('full_name') ? 'err' : ph.fill < 1 ? 'warn' : 'ok';

  Course.register({
    id: 'modeling',
    state: () => ({
      er: { mode: 'M:N', sel: null, msg: '', err: false, last: -1, data: { '1:1': ER['1:1'].init(), '1:N': ER['1:N'].init(), 'M:N': ER['M:N'].init() } },
      kt: 'v4', kn: 0, kchg: false,
      fk: FK0(), fka: 'CASCADE',
      nf: { nf1: false, stud: false, crs: false, nf3: false, msg: '' },
      con: { on: { uniq: true, nn: true, price: true, qty: true }, table: [], log: [], i: 0 },
      dn: DN0(), dnMode: 'norm', ratio: 20,
      dd: 'json', jd: JD0(), mp: 'ec', mi: 0, tick: 0, errs: 0,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Entities become tables', tag: 'Play',
        body: `<p>Design starts with <b>entities</b> (things: students, courses) and <b>relationships</b> between them. Their <b>cardinality</b> decides where the <b>foreign key</b> goes: 1:1 and 1:N put it in a column, but <b>M:N</b> needs a <b>join table</b>.</p>
               <p>Pick a kind, then link items by clicking one on each side.</p>`,
        note: ['Notation', 'This is <b>crow\'s foot</b> notation from entity-relationship (ER) diagrams. Peter Chen introduced the ER model in 1976; designers still sketch schemas this way before writing any DDL.'],
        scene: erScene, code: erCode, panel: erPanel,
      },
      // 2 ─────────────────────────────
      {
        title: 'Natural or surrogate keys?', tag: 'Play',
        body: `<p>A <b>natural key</b> is a real-world value (an email). A <b>surrogate key</b> is a meaningless id the database makes up. Natural keys change, and every foreign key copies them. Key <b>order</b> matters too: random UUIDs scatter inserts across the index.</p>
               <p>Pick a key type, insert rows, and watch which index leaf pages get hit.</p>`,
        note: ['Rule of thumb', 'Use a surrogate primary key (<code>bigint GENERATED ALWAYS AS IDENTITY</code> or a time-ordered <b>UUIDv7</b>, standardised in RFC 9562, 2024) and put a <code>UNIQUE</code> constraint on the natural key.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const kt = KT[st.kt], r = DBA.rng(3), sample = [0, 1, 2].map(i => keyFor(st.kt, i, r).s);
            let s = '';
            // customers + orders
            const pk = st.kt === 'email' ? 'email' : 'id', cw = st.kt === 'ident' ? [60, 120] : st.kt === 'email' ? [150, 60] : [190, 60];
            const emails = ['ann@mail.com', 'bo@mail.com', 'cy@mail.com'], keyv = st.kt === 'email' ? emails.slice() : sample.slice();
            if (st.kchg && st.kt === 'email') keyv[0] = 'ann@new.org';
            const cust = st.kt === 'email' ? keyv.map((k, i) => [k, ['Ann', 'Bo', 'Cy'][i]]) : keyv.map((k, i) => [k, i === 0 && st.kchg ? 'ann@new.org' : emails[i]]);
            s += DBA.table(20, 126, [pk, st.kt === 'email' ? 'name' : 'email'], cust, { cw: st.kt === 'email' ? [150, 60] : [cw[0], 110], key: 0, title: 'customers', rh: 24, cls: ri => st.kchg && ri === 0 ? 'bad' : ri % 2 ? 'alt' : '' });
            const ords = [[1, 0, 40], [2, 2, 250], [3, 0, 85], [4, 1, 3], [5, 0, 18]];
            const ocw = [44, st.kt === 'ident' ? 96 : st.kt === 'email' ? 150 : 190, 56];
            s += DBA.table(20, 244, ['id', 'customer', 'total'], ords.map(o => [o[0], keyv[o[1]], o[2]]), { cw: ocw, title: 'orders (FK copies the key)', rh: 24, cls: ri => st.kchg && st.kt === 'email' && ords[ri][1] === 0 ? 'bad' : ri % 2 ? 'alt' : '' });
            const changed = st.kchg ? (st.kt === 'email' ? 1 + ords.filter(o => o[1] === 0).length : 1) : 0;
            if (st.kchg) s += T(20, 410, st.kt === 'email' ? `Ann's new email touched ${changed} rows (+ every index on them)` : `only 1 row changed: the id never moves`, 'dba-b', 'start', `style="fill:${st.kt === 'email' ? 'var(--bad)' : 'var(--accent)'}"`);
            // leaf pages
            const sim = leafSim(st.kt, st.kn), recent = new Set(sim.touched.slice(-8));
            const lx = 330, ly = 446;
            s += T(20, ly - 18, `index leaf pages after ${st.kn} inserts (4 keys per page)`, 'dba-s', 'start');
            const nl = sim.leaves.length, w = Math.min(60, (660 - (nl - 1) * 4) / Math.max(1, nl));
            sim.leaves.forEach((lf, i) => { const x = 20 + i * (w + 4), hot = recent.has(i);
              s += R(x, ly, w, 60, hot ? 'on' : 'alt', 4); lf.forEach((_, j) => s += R(x + 3, ly + 46 - j * 14, w - 6, 11, hot ? 'hot' : 'full', 2)); });
            s += T(20, ly + 84, `${nl} pages · ${sim.splits} splits · avg fill ${(sim.fill * 100).toFixed(0)}% · last 8 inserts hit ${recent.size} page${recent.size === 1 ? '' : 's'}`, 'dba-m', 'start');
            // key facts panel on the right
            s += R(lx + 120, 110, 230, 160, 'alt', 12) + T(lx + 136, 134, kt.lab, 'dba-b', 'start') + T(lx + 136, 156, `${kt.bytes} bytes per key${st.kt === 'email' ? ' (avg)' : ''}`, 'dba-t', 'start')
              + T(lx + 136, 176, kt.seq ? 'ever-increasing: appends' : 'random: lands anywhere', 'dba-t', 'start') + T(lx + 136, 196, st.kt === 'email' ? 'changes when the user does' : 'never changes', 'dba-t', 'start')
              + T(lx + 136, 216, st.kt === 'v4' || st.kt === 'v7' ? 'can be made by the app, offline' : st.kt === 'ident' ? 'leaks row counts in URLs' : 'meaningful, human-readable', 'dba-t', 'start')
              + T(lx + 136, 246, 'sample: ' + esc(sample[0].slice(0, 22)), 'dba-s', 'start');
            api.svg(SVG(700, 550, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const ins = () => { stop(); st.kn = 0; tm = setInterval(() => { st.kn++; draw(); api.refresh(); if (st.kn >= 40) { stop(); api.toast(KT[st.kt].seq ? 'All inserts appended at the right edge' : 'Inserts scattered across the index'); } }, 70); };
          const o = api.overlay(Object.keys(KT).map(k => `<button class="sbtn dba-chip ${st.kt === k ? 'dba-sel' : ''}" data-k="${k}">${KT[k].lab}</button>`).join('') + `<button class="sbtn pri" data-a="ins">▶ Insert 40</button><button class="sbtn" data-a="chg">Ann changes email</button>`, 'top');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k) { st.kt = b.dataset.k; st.kchg = false; DBA.pick(o, st.kt, 'data-k'); ins(); }
            if (b.dataset.a === 'ins') ins();
            if (b.dataset.a === 'chg') st.kchg = !st.kchg;
            draw(); api.refresh(); });
          api.onLeave(stop);
          if (!st.kn) ins(); else draw();
        },
        code: st => ({ title: 'Key choices (PostgreSQL)', lines: [C('-- natural key'), DBA.sql('CREATE TABLE customers (email text PRIMARY KEY, …);'), '', C('-- surrogate key + natural key kept unique'), DBA.sql('CREATE TABLE customers ('), DBA.sql('  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,'), DBA.sql('  email text NOT NULL UNIQUE);'), '',
          C('-- UUID keys'), DBA.sql('  id uuid PRIMARY KEY DEFAULT gen_random_uuid()  -- v4'), DBA.sql('  id uuid PRIMARY KEY DEFAULT uuidv7()  -- PostgreSQL 18')], hl: st.kt === 'email' ? [1] : st.kt === 'ident' ? [5, 6] : st.kt === 'v4' ? [9] : [10] }),
        panel: st => { const sim = leafSim(st.kt, st.kn); return { title: 'Index health', rows: [{ k: 'Key type', v: KT[st.kt].lab }, { k: 'Leaf pages', v: sim.leaves.length }, { k: 'Page splits', v: sim.splits }, { k: 'Average fill', v: (sim.fill * 100).toFixed(0) + '%', hl: true }],
          foot: 'Random keys leave pages about 70% full (the classic ln 2 result) and dirty pages all over the index; sequential keys fill pages and touch only the right edge, which the <a href="#/buffer">buffer pool</a> loves.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Foreign keys: CASCADE or RESTRICT', tag: 'Play',
        body: `<p>A <b>foreign key</b> promises that every <code>orders.customer_id</code> points at a real customer. When you delete a customer, its <code>ON DELETE</code> rule decides: <b>RESTRICT</b> refuses, <b>CASCADE</b> deletes the children too, <b>SET NULL</b> orphans them on purpose.</p>
               <p>Pick a rule, then click a customer to delete it.</p>`,
        note: ['Careful', 'PostgreSQL indexes the referenced key but <b>not</b> the referencing column. Without an index on <code>orders(customer_id)</code>, every customer delete scans all of orders to check or cascade.'],
        scene(api) {
          const st = api.st; let tms = [];
          const draw = () => {
            const F = st.fk, D = F.dying || {};
            let s = '';
            s += DBA.table(20, 120, ['id', 'name'], F.cust, { cw: [44, 70], key: 0, title: 'customers', rh: 28, rid: ri => 'c' + F.cust[ri][0], cls: ri => D.c === F.cust[ri][0] ? 'badf' : ri % 2 ? 'alt' : '' });
            s += DBA.table(200, 120, ['id', 'customer_id', 'total'], F.ord, { cw: [50, 100, 56], key: 0, title: 'orders', rh: 28, cls: ri => (D.o || []).includes(F.ord[ri][0]) ? 'badf' : (D.n || []).includes(F.ord[ri][0]) ? 'on' : ri % 2 ? 'alt' : '' });
            s += DBA.table(450, 120, ['id', 'order_id', 'sku'], F.items, { cw: [40, 84, 60], key: 0, title: 'order_items', rh: 28, cls: ri => (D.i || []).includes(F.items[ri][0]) ? 'badf' : ri % 2 ? 'alt' : '' });
            // arrows FK → PK
            s += `<path class="dba-l acc" d="M 250 96 C 230 66, 110 66, 90 96" marker-end="url(#dba-ara)"/>` + T(170, 66, st.fka === 'SET NULL' ? 'ON DELETE SET NULL' : 'ON DELETE ' + st.fka, 'dba-s', 'middle', 'style="fill:var(--accent);font-weight:800"');
            s += `<path class="dba-l acc" d="M 510 96 C 490 40, 290 40, 270 96" marker-end="url(#dba-ara)"/>` + T(390, 44, 'ON DELETE CASCADE', 'dba-s');
            if (F.out) { const lines = F.out.split('\n'); s += R(20, 360, 660, 24 + lines.length * 18, F.out.startsWith('ERROR') ? 'bad' : 'ok', 10); lines.forEach((l, i) => s += T(34, 380 + i * 18, esc(l), F.out.startsWith('ERROR') ? 'dba-err' : 'dba-m', 'start', 'style="font-size:11px"')); }
            else s += T(350, 380, 'click a customer row to DELETE it', 'dba-s');
            api.svg(SVG(700, 460, s));
          };
          const clear = () => { tms.forEach(clearTimeout); tms = []; };
          const later = (ms, f) => tms.push(setTimeout(() => { f(); draw(); api.refresh(); }, ms));
          const del = id => {
            clear(); const F = st.fk; F.dying = null;
            const kids = F.ord.filter(o => o[1] === id).map(o => o[0]);
            if (!F.cust.some(c => c[0] === id)) return;
            if (st.fka === 'RESTRICT' && kids.length) { F.out = `ERROR:  update or delete on table "customers" violates foreign key constraint "orders_customer_id_fkey" on table "orders"\nDETAIL:  Key (id)=(${id}) is still referenced from table "orders".`; F.dying = { c: id }; later(700, () => { F.dying = null; }); draw(); api.refresh(); return; }
            F.dying = { c: id }; F.out = `DELETE FROM customers WHERE id = ${id};`;
            if (st.fka === 'CASCADE') {
              later(450, () => { F.dying.o = kids; });
              later(900, () => { F.dying.i = F.items.filter(i => kids.includes(i[1])).map(i => i[0]); });
              later(1500, () => { const ni = F.items.filter(i => kids.includes(i[1])).length; F.items = F.items.filter(i => !kids.includes(i[1])); F.ord = F.ord.filter(o => o[1] !== id); F.cust = F.cust.filter(c => c[0] !== id); F.dying = null; F.out = `DELETE 1\n(cascade also removed ${kids.length} order${kids.length === 1 ? '' : 's'} and ${ni} order item${ni === 1 ? '' : 's'}: one statement, ${1 + kids.length + ni} rows gone)`; });
            } else {
              later(450, () => { F.dying.n = kids; F.ord.forEach(o => { if (o[1] === id) o[1] = null; }); });
              later(1200, () => { F.cust = F.cust.filter(c => c[0] !== id); F.dying = { n: kids }; F.out = `DELETE 1\n(${kids.length} order${kids.length === 1 ? '' : 's'} now have customer_id = NULL: kept for accounting, owner unknown)`; });
            }
            draw(); api.refresh();
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) del(+g.dataset.id.slice(1)); });
          const o = api.overlay(['RESTRICT', 'CASCADE', 'SET NULL'].map(a => `<button class="sbtn ${st.fka === a ? 'dba-sel' : ''}" data-f="${a}">${a}</button>`).join('') + `<button class="sbtn dba-chip" data-a="bad">INSERT order for customer 9</button><button class="sbtn dba-chip" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.f) { st.fka = b.dataset.f; DBA.pick(o, st.fka, 'data-f'); clear(); st.fk = FK0(); }
            if (b.dataset.a === 'reset') { clear(); st.fk = FK0(); }
            if (b.dataset.a === 'bad') st.fk.out = 'ERROR:  insert or update on table "orders" violates foreign key constraint "orders_customer_id_fkey"\nDETAIL:  Key (customer_id)=(9) is not present in table "customers".';
            draw(); api.refresh(); });
          api.onLeave(clear);
          draw();
        },
        code: st => ({ title: 'Schema', lines: [DBA.sql('CREATE TABLE orders ('), DBA.sql('  id          bigint PRIMARY KEY,'), DBA.sql('  customer_id bigint REFERENCES customers(id)'), DBA.sql(`              ON DELETE ${st.fka},`), DBA.sql('  total       numeric);'), DBA.sql('CREATE TABLE order_items ('), DBA.sql('  id       bigint PRIMARY KEY,'), DBA.sql('  order_id bigint NOT NULL REFERENCES orders(id)'), DBA.sql('           ON DELETE CASCADE,'), DBA.sql('  sku      text);'), DBA.sql('CREATE INDEX ON orders (customer_id);')], hl: [3] }),
        panel: st => ({ title: 'Rows left', rows: [{ k: 'customers', v: st.fk.cust.length }, { k: 'orders', v: st.fk.ord.length }, { k: 'order_items', v: st.fk.items.length }, { k: 'Orphaned orders', v: st.fk.ord.filter(o => o[1] === null).length, hl: st.fk.ord.some(o => o[1] === null) }],
          foot: 'Default is <code>NO ACTION</code>, which acts like RESTRICT but checks at the end of the statement (or at commit, if the constraint is <code>DEFERRABLE</code>).' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Normal forms: split the mess', tag: 'Play',
        body: `<p><b>1NF</b>: every cell holds one value. <b>2NF</b>: no column depends on just <i>part</i> of a composite key. <b>3NF</b>: no column depends on another non-key column. Each fix is a <b>split</b> into a new table, and each split removes copies.</p>
               <p>Click the column that breaks the current rule (it pulses) to split it out.</p>`,
        note: ['Mnemonic', 'Every non-key column must depend on "the key (1NF), the whole key (2NF), and nothing but the key (3NF)". Watch the copies of Codd\'s office drop from 4 to 1.'],
        scene(api) {
          const st = api.st, F = st.nf;
          const draw = () => {
            const tabs = nfTables(F), stage = nfStage(F);
            const cand = stage === 0 ? ['phones'] : stage === 1 ? [].concat(F.stud ? [] : ['name'], F.crs ? [] : ['title', 'teacher', 'office']) : stage === 2 ? ['office'] : [];
            let s = '';
            // stage ladder
            NFN.forEach((n, i) => { s += R(20 + i * 120, 20, 112, 30, i < stage ? 'full' : i === stage ? 'hot' : 'ghost', 15) + T(76 + i * 120, 40, n, i <= stage ? 'dba-wb' : 'dba-s'); if (i < 3) s += L(132 + i * 120, 35, 140 + i * 120, 35, 'acc'); });
            // flow-layout tables
            let x = 20, y = 92, rowH = 0, rh = 24;
            tabs.forEach(t => {
              const cw = tw(t.cols, t.rows), W = sum(cw), H = rh * (t.rows.length + 1);
              if (x + W > 690) { x = 20; y += rowH + 40; rowH = 0; }
              s += DBA.table(x, y, t.cols, t.rows, { cw, rh, title: t.name, cls: ri => ri % 2 ? 'alt' : '' });
              let cx = x; t.cols.forEach((c, i) => {
                const isC = t.name.startsWith('enrollments') || (stage === 2 && t.name === 'courses') ? cand.includes(c) : false;
                if (t.key.includes(c)) s += R(cx + 2, y + 2, cw[i] - 4, rh - 4, 'none', 4, 'style="stroke:var(--on);stroke-width:2;fill:none"');
                s += `<g data-id="h${t.name}|${c}"><rect x="${cx}" y="${y}" width="${cw[i]}" height="${H}" fill="transparent"/>${isC ? R(cx + 1, y + 1, cw[i] - 2, H - 2, 'ghost dba-blink', 4, 'style="stroke:var(--bad);stroke-width:2.5"') : ''}</g>`;
                cx += cw[i]; });
              x += W + 18; rowH = Math.max(rowH, H);
            });
            const cells = sum(tabs.map(t => t.cols.length * t.rows.length)), b12 = sum(tabs.map(t => t.rows.flat().filter(v => v === 'B12').length)), ann = sum(tabs.map(t => t.rows.flat().filter(v => v === 'Ann').length));
            const by = 462;
            s += R(20, by, 660, 44, 'alt', 10) + T(36, by + 27, `cells stored: ${cells}`, 'dba-m', 'start') + T(230, by + 27, `copies of Codd's office: ${b12}`, 'dba-m', 'start', b12 > 1 ? 'style="fill:var(--bad)"' : 'style="fill:var(--accent)"') + T(500, by + 27, `copies of "Ann": ${ann}`, 'dba-m', 'start', ann > 1 ? 'style="fill:var(--bad)"' : 'style="fill:var(--accent)"');
            api.svg(SVG(700, 520, s));
          };
          api.stage.addEventListener('click', e => {
            const g = e.target.closest('[data-id]'); if (!g) return;
            const [tn, c] = g.dataset.id.slice(1).split('|'), stage = nfStage(F);
            if (stage === 0) { if (c === 'phones') { F.nf1 = true; api.toast('1NF: one phone per row, in its own table'); } else api.toast('First fix the cell holding a list: phones'); }
            else if (stage === 1) {
              if (c === 'name' && !F.stud) { F.stud = true; api.toast('name depends on sid alone → students'); }
              else if (['title', 'teacher', 'office'].includes(c) && !F.crs) { F.crs = true; api.toast('title, teacher, office depend on course alone → courses'); }
              else if (c === 'grade') api.toast('grade depends on the whole key (sid, course): it stays');
              else if (c === 'sid' || c === 'course') api.toast('That\'s part of the key');
              else api.toast('Look for a column that depends on only sid or only course');
              if (nfStage(F) === 2) setTimeout(() => api.toast('2NF reached! But office depends on teacher…'), 900);
            } else if (stage === 2) { if (c === 'office' && tn === 'courses') { F.nf3 = true; api.toast('3NF: office depends on teacher, not course → teachers'); } else api.toast('Which column depends on a non-key column? (hint: teacher → ?)'); }
            else api.toast('Already 3NF. Reset to try again');
            draw(); api.refresh();
          });
          const o = api.overlay(`<button class="sbtn dba-chip" data-a="reset">Reset to the mess</button><button class="sbtn dba-chip" data-a="auto">Do the next split for me</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'reset') Object.assign(F, { nf1: false, stud: false, crs: false, nf3: false });
            else { const sg = nfStage(F); if (sg === 0) F.nf1 = true; else if (sg === 1) { if (!F.stud) F.stud = true; else F.crs = true; } else if (sg === 2) F.nf3 = true; }
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const sg = nfStage(st.nf); const L_ = [C('-- functional dependencies (X → Y: X decides Y)'), 'sid           → name', 'sid           → phones (a list!)', 'course        → title, teacher', 'teacher       → office', '(sid, course) → grade', ''];
          L_.push(C(`-- now: ${NFN[sg]}`), sg === 0 ? C('-- 1NF: atomic values; move the list out') : sg === 1 ? C('-- 2NF: drop partial dependencies on (sid, course)') : sg === 2 ? C('-- 3NF: drop transitive course → teacher → office') : C('-- done: every fact stored once'));
          return { title: 'Dependencies', lines: L_, hl: sg === 0 ? [2] : sg === 1 ? [1, 3] : sg === 2 ? [4] : [5] }; },
        panel: st => { const tabs = nfTables(st.nf); return { title: 'Schema', rows: [{ k: 'Normal form', v: NFN[nfStage(st.nf)], hl: true }, { k: 'Tables', v: tabs.length }, { k: 'Cells stored', v: sum(tabs.map(t => t.cols.length * t.rows.length)) }],
          foot: 'Beyond 3NF, <b>BCNF</b> requires every determinant to be a candidate key; 4NF and 5NF deal with multi-valued and join dependencies. In practice, 3NF/BCNF is the usual target.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'CHECK, UNIQUE, NOT NULL', tag: 'Play',
        body: `<p><b>Constraints</b> are rules the database enforces on every write, from every app, forever. <code>NOT NULL</code> forbids missing values, <code>UNIQUE</code> forbids duplicates, <code>CHECK</code> tests any condition on the row.</p>
               <p>Switch constraints off, insert six rows, and see what bad data gets in.</p>`,
        note: ['Why not just check in the app?', 'Two app servers can both run "is this SKU taken?", both see no, and both insert. Only a <code>UNIQUE</code> index, checked inside the database, closes that race.'],
        scene(api) {
          const st = api.st, Cn = st.con; let tm = null;
          const draw = () => {
            let s = '';
            // incoming queue
            s += T(20, 64, 'INSERT queue', 'dba-b', 'start');
            CANDS.forEach((c, i) => { const done = i < Cn.i, cur = i === Cn.i - 1, lg = Cn.log[i];
              s += `<g ${cur ? 'class="dba-pop"' : ''}>` + R(20, 76 + i * 40, 250, 32, done ? (lg.ok ? (lg.bad ? 'on' : 'ok') : 'bad') : '', 8) + T(30, 97 + i * 40, `('${c[1]}', ${c[2] === null ? 'NULL' : "'" + c[2] + "'"}, ${c[3]}, ${c[4]})`, 'dba-m', 'start', 'style="font-size:11px"')
                + (done ? T(262, 97 + i * 40, lg.ok ? (lg.bad ? '⚠ in' : '✓') : '✗', 'dba-b', 'end', `style="fill:${lg.ok ? (lg.bad ? 'var(--on)' : '#3fa34d') : 'var(--bad)'}"`) : '') + '</g>'; });
            // table
            const rows = Cn.table.map(r => [r[0], r[1], r[2], r[3], r[4]]);
            s += DBA.table(300, 76, ['id', 'sku', 'name', 'price', 'qty'], rows, { cw: [36, 70, 64, 60, 50], key: 0, title: 'products', rh: 28, cls: ri => Cn.table[ri][5] ? 'bad' : ri % 2 ? 'alt' : '' });
            const bad = Cn.table.filter(r => r[5]).length;
            s += T(300, 76 + 28 * (rows.length + 1) + 22, bad ? `⚠ ${bad} bad row${bad > 1 ? 's' : ''} got in: they broke a rule that was switched off` : rows.length ? 'only valid rows got in' : '', 'dba-t', 'start', `style="fill:${bad ? 'var(--bad)' : 'var(--accent)'}"`);
            // last message
            const last = Cn.log[Cn.i - 1];
            if (last) s += R(20, 330, 660, 34, last.ok ? 'ok' : 'bad', 8) + T(32, 352, esc(last.ok ? 'INSERT 0 1' + (last.bad ? '   (but this row breaks: ' + last.bad.map(b => CLAB[b]).join(', ') + ')' : '') : 'ERROR:  ' + CERR[last.err]), last.ok ? 'dba-m' : 'dba-err', 'start', 'style="font-size:11px"');
            api.svg(SVG(700, 380, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); Cn.table = []; Cn.log = []; Cn.i = 0; draw();
            tm = setInterval(() => { const c = CANDS[Cn.i], v = violates(c, Cn.table), hit = v.filter(x => Cn.on[x]);
              if (hit.length) Cn.log.push({ ok: false, err: hit[0] }); else { const bad = v.length ? v : null; Cn.table.push([...c.slice(0, 5), bad]); Cn.log.push({ ok: true, bad }); }
              Cn.i++; draw(); api.refresh(); if (Cn.i >= CANDS.length) stop(); }, 650); };
          const o = api.overlay(`<button class="sbtn pri" data-a="go">▶ Insert all</button>` + Object.keys(CLAB).map(k => `<button class="sbtn dba-chip ${Cn.on[k] ? 'dba-sel' : ''}" data-c="${k}">${CLAB[k]}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.c) { Cn.on[b.dataset.c] = !Cn.on[b.dataset.c]; b.classList.toggle('dba-sel', Cn.on[b.dataset.c]); }
            play(); api.refresh(); });
          api.onLeave(stop);
          if (!Cn.i) play(); else draw();
        },
        code: st => ({ title: 'CREATE TABLE products', lines: [DBA.sql('CREATE TABLE products ('), DBA.sql('  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,'), st.con.on.uniq ? DBA.sql('  sku   text UNIQUE,') : DBA.sql('  sku   text,              -- UNIQUE off'), st.con.on.nn ? DBA.sql('  name  text NOT NULL,') : DBA.sql('  name  text,              -- NOT NULL off'),
          DBA.sql('  price numeric' + (st.con.on.price ? ' CHECK (price > 0),' : ',    -- CHECK off')), DBA.sql('  qty   integer' + (st.con.on.qty ? ' CHECK (qty >= 0)' : '     -- CHECK off')), ');', '', C('-- adding one later checks every existing row:'), DBA.sql('ALTER TABLE products ADD CONSTRAINT qty_ok'), DBA.sql('  CHECK (qty >= 0) NOT VALID;  -- skip old rows now'), DBA.sql('ALTER TABLE products VALIDATE CONSTRAINT qty_ok;')],
          hl: (() => { const l = st.con.log[st.con.i - 1]; if (!l) return []; const k = l.ok ? (l.bad || [])[0] : l.err; return k ? [{ uniq: 2, nn: 3, price: 4, qty: 5 }[k]] : []; })() }),
        panel: st => ({ title: 'Constraints', rows: Object.keys(CLAB).map(k => ({ k: CLAB[k], v: st.con.on[k] ? 'on' : 'off', hl: !st.con.on[k] })).concat([{ k: 'Bad rows stored', v: st.con.table.filter(r => r[5]).length, hl: true }]),
          foot: 'A <code>UNIQUE</code> constraint is enforced by a unique B-tree index. PostgreSQL also has <code>EXCLUDE</code> constraints, e.g. "no two bookings for one room may overlap".' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'When to denormalise', tag: 'Play',
        body: `<p>Normalised data is safe but reads may need joins and aggregates. <b>Denormalising</b> stores a derived copy (here <code>order_count</code> on each customer) so reads are cheap, at the price of extra work on every write and the risk of copies <b>drifting</b>.</p>
               <p>Place orders, load the dashboard, and drag the read/write mix.</p>`,
        note: ['Middle ground', 'A <b>materialized view</b> (<code>CREATE MATERIALIZED VIEW … ; REFRESH MATERIALIZED VIEW CONCURRENTLY …</code>) keeps the derived copy in the database, refreshed on your schedule, so it can lag but never silently drift.'],
        scene(api) {
          const st = api.st, Dn = st.dn;
          const truth = id => Dn.ord.filter(o => o[0] === id).length;
          const draw = () => {
            const den = st.dnMode === 'den';
            let s = '';
            s += DBA.table(20, 80, den ? ['id', 'name', 'order_count'] : ['id', 'name'], Dn.cust.map(c => den ? c : c.slice(0, 2)), { cw: den ? [40, 70, 104] : [40, 70], key: 0, title: 'customers', rh: 28,
              cls: ri => den && Dn.cust[ri][2] !== truth(Dn.cust[ri][0]) ? 'bad' : Dn.last && Dn.last.c === Dn.cust[ri][0] && den ? 'on' : ri % 2 ? 'alt' : '' });
            if (den) Dn.cust.forEach((c, i) => { if (c[2] !== truth(c[0])) s += T(240, 80 + 28 * (i + 1) + 18, `real: ${truth(c[0])}`, 'dba-err', 'start'); });
            s += T(330, 72, `orders (${Dn.ord.length} rows)`, 'dba-b', 'start');
            Dn.ord.forEach((o, i) => { const x = 330 + (i % 6) * 58, y = 80 + Math.floor(i / 6) * 30; s += R(x, y, 52, 24, Dn.last && i === Dn.ord.length - 1 && Dn.last.w ? 'on' : Dn.last && Dn.last.r && !den ? 'acc' : '', 6) + T(x + 26, y + 16, `c${o[0]} ${o[1]}`, 'dba-s'); });
            if (Dn.last) s += T(20, 214, Dn.last.msg, 'dba-m', 'start', 'style="fill:var(--accent)"');
            // workload cost model
            const nC = Dn.cust.length, nO = Dn.ord.length, r = st.ratio;
            const costN = r * (nC + nO) + 1, costD = r * nC + 2, mx = Math.max(costN, costD);
            const y = 290;
            s += T(20, y, `rows touched per ${r} dashboard loads + 1 new order (from this data)`, 'dba-s', 'start');
            s += DBA.meter(20, y + 26, 660, 'normalised: every read counts orders', costN / mx, costN + ' rows', costN <= costD ? 'full' : 'hot');
            s += DBA.meter(20, y + 70, 660, 'denormalised: read the counter, write twice', costD / mx, costD + ' rows', costD <= costN ? 'full' : 'hot');
            s += T(20, 238, `${costN <= costD ? 'normalised' : 'denormalised'} wins at this mix${den && Dn.cust.some(c => c[2] !== truth(c[0])) ? ', but the counter has drifted!' : ''}`, 'dba-b', 'start');
            s += T(20, 256, `measured so far: reads touched ${den ? Dn.reads.d : Dn.reads.n} rows, writes touched ${den ? Dn.writes.d : Dn.writes.n}`, 'dba-s', 'start');
            api.svg(SVG(700, 520, s));
          };
          const o = api.overlay(`<div class="dba-bar"><div class="dba-row"><button class="sbtn ${st.dnMode === 'norm' ? 'dba-sel' : ''}" data-m="norm">Normalised</button><button class="sbtn ${st.dnMode === 'den' ? 'dba-sel' : ''}" data-m="den">Denormalised</button>
            <button class="sbtn pri" data-a="ord">Place order</button><button class="sbtn" data-a="dash">Load dashboard</button><button class="sbtn dba-chip ${Dn.bug ? 'dba-sel' : ''}" data-a="bug">app forgets the counter</button></div>
            <div class="dba-row"><label class="slider">reads per write <input type="range" min="0" max="50" value="${st.ratio}" id="md-r"><b id="md-rv">${st.ratio}</b></label></div></div>`, 'bottom');
          o.querySelector('#md-r').oninput = e => { st.ratio = +e.target.value; o.querySelector('#md-rv').textContent = st.ratio; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { st.dnMode = b.dataset.m; DBA.pick(o, st.dnMode, 'data-m'); Dn.last = null; }
            if (b.dataset.a === 'ord') { const c = 1 + (Dn.ord.length * 7) % 3; Dn.ord.push([c, 10 + (Dn.ord.length * 13) % 90]); Dn.writes.n += 1;
              if (!Dn.bug) { Dn.cust.find(x => x[0] === c)[2]++; Dn.writes.d += 2; } else Dn.writes.d += 1;
              Dn.last = { w: true, c, msg: st.dnMode === 'den' ? (Dn.bug ? `INSERT order … (counter NOT updated: bug!)` : `INSERT order + UPDATE customers SET order_count = order_count + 1 WHERE id = ${c}`) : `INSERT INTO orders VALUES (…)  -- 1 row` }; }
            if (b.dataset.a === 'dash') { Dn.reads.n += Dn.cust.length + Dn.ord.length; Dn.reads.d += Dn.cust.length; Dn.last = { r: true, msg: st.dnMode === 'den' ? `SELECT name, order_count FROM customers  -- ${Dn.cust.length} rows read` : `SELECT … JOIN orders … GROUP BY  -- ${Dn.cust.length + Dn.ord.length} rows read` }; }
            if (b.dataset.a === 'bug') { Dn.bug = !Dn.bug; b.classList.toggle('dba-sel', Dn.bug); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: st.dnMode === 'den' ? 'Denormalised counter' : 'Normalised query', lines: st.dnMode === 'den' ? [DBA.sql('ALTER TABLE customers ADD COLUMN order_count int NOT NULL DEFAULT 0;'), '', C('-- keep it right inside the database, not the app:'), DBA.sql('CREATE FUNCTION bump() RETURNS trigger AS $$'), DBA.sql('BEGIN'), DBA.sql('  UPDATE customers SET order_count = order_count + 1'), DBA.sql('  WHERE id = NEW.customer_id;  RETURN NEW;'), DBA.sql('END $$ LANGUAGE plpgsql;'), DBA.sql('CREATE TRIGGER orders_bump AFTER INSERT ON orders'), DBA.sql('  FOR EACH ROW EXECUTE FUNCTION bump();'), '', DBA.sql('SELECT name, order_count FROM customers;')]
          : [DBA.sql('SELECT c.name, COUNT(o.id) AS order_count'), DBA.sql('FROM customers c'), DBA.sql('LEFT JOIN orders o ON o.customer_id = c.id'), DBA.sql('GROUP BY c.id, c.name;')], hl: st.dnMode === 'den' ? [5] : [0] }),
        panel: st => ({ title: 'Trade-off', rows: [{ k: 'Design', v: st.dnMode === 'den' ? 'denormalised' : 'normalised', hl: true }, { k: 'Rows per read', v: st.dnMode === 'den' ? st.dn.cust.length : st.dn.cust.length + st.dn.ord.length }, { k: 'Rows per write', v: st.dnMode === 'den' ? 2 : 1 }, { k: 'Drifted counters', v: st.dn.cust.filter(c => c[2] !== st.dn.ord.filter(o => o[0] === c[0]).length).length, hl: st.dn.bug }],
          foot: 'A hot counter row is also a lock hot spot: every new order for the same customer queues on one row lock. Denormalise for measured read pain, not by default.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'JSONB, and changing a live schema', tag: 'Deep dive',
        body: `<p><b>JSONB</b> columns store flexible documents, but give up types, constraints and planner statistics per key. And real schemas keep changing: on a live system, use <b>expand/contract</b> so old and new app versions both work at every moment.</p>
               <p>Try both tabs: break a JSONB table, then run a rename two ways.</p>`,
        note: ['Locks', 'Every <code>ALTER TABLE</code> usually needs a brief <code>ACCESS EXCLUSIVE</code> lock. Stuck behind one long query, it queues, and everything queues behind it. Set <code>lock_timeout = \'2s\'</code> and retry. Tools such as gh-ost (MySQL) and pgroll (PostgreSQL) automate these patterns.'],
        scene(api) {
          const st = api.st; let tm = null;
          const drawJ = () => {
            const J = st.jd; let s = '';
            s += T(20, 72, 'columns', 'dba-h', 'start') + T(360, 72, 'one JSONB column', 'dba-h', 'start');
            s += DBA.table(20, 86, ['id', 'name', 'color', 'price'], J.col, { cw: [32, 70, 70, 70], key: 0, rh: 26, cls: ri => J.q && J.col[ri][2] === 'red' ? 'on' : ri % 2 ? 'alt' : '' });
            const jr = J.js.map(([id, d]) => [id, JSON.stringify(d)]);
            const jcw = [32, Math.max(220, Math.min(290, 16 + 6.9 * Math.max(...jr.map(r => r[1].length))))];
            s += DBA.table(360, 86, ['id', 'attrs jsonb'], jr, { cw: jcw, key: 0, rh: 26, cls: ri => J.q && J.js[ri][1].color === 'red' ? 'on' : J.js[ri][1].colour || typeof J.js[ri][1].price === 'string' ? 'bad' : ri % 2 ? 'alt' : '' });
            const msg = (y, m, err) => m ? R(y[0], y[1], 320, 40, err ? 'bad' : 'ok', 8) + m.split('\n').map((l, i) => T(y[0] + 10, y[1] + 16 + i * 15, esc(l), err ? 'dba-err' : 'dba-m', 'start', 'style="font-size:10.5px"')).join('') : '';
            s += msg([20, 280], J.msgC, J.errC) + msg([360, 280], J.msgJ, false);
            // bytes
            const colBytes = r => 4 + (r[1].length + 1) + (r[2].length + 1) + 8, jsBytes = d => 4 + 4 + JSON.stringify(d).length;
            const cb = sum(J.col.map(colBytes)) / J.col.length, jb = sum(J.js.map(([, d]) => jsBytes(d))) / J.js.length;
            s += T(20, 366, 'average data bytes per row (≈, before the 23-byte row header)', 'dba-s', 'start');
            s += DBA.meter(20, 388, 660, 'columns: only the values', cb / Math.max(cb, jb), cb.toFixed(0) + ' B', 'full') + DBA.meter(20, 426, 660, 'jsonb: every row also stores its key names', jb / Math.max(cb, jb), jb.toFixed(0) + ' B', 'hot');
            if (J.q) s += T(20, 344, `query color = 'red' → columns: ${J.col.filter(r => r[2] === 'red').length} rows · jsonb: ${J.js.filter(([, d]) => d.color === 'red').length} rows${J.js.some(([, d]) => d.colour) ? ' (the "colour" row is silently missed)' : ''}`, 'dba-b', 'start');
            return s;
          };
          const drawM = () => {
            const P = MIG[st.mp], ph = P[Math.min(st.mi, P.length - 1)];
            let s = '';
            // phase ladder
            P.forEach((p, i) => { const w = 640 / P.length; s += R(30 + i * w, 64, w - 8, 26, i < st.mi ? 'full' : i === st.mi ? 'hot' : 'ghost', 13) + T(30 + i * w + (w - 8) / 2, 81, `phase ${i}`, i <= st.mi ? 'dba-wb' : 'dba-s'); });
            s += T(350, 118, ph.t, 'dba-b');
            if (ph.sql) s += T(350, 138, esc(ph.sql.length > 86 ? ph.sql.slice(0, 85) + '…' : ph.sql), 'dba-s');
            // DB table
            s += R(250, 170, 200, 120, 'alt', 12) + T(350, 190, 'TABLE users', 'dba-b');
            ['id'].concat(ph.schema).forEach((c, i) => { const isNew = c === 'full_name'; s += R(266, 200 + i * 28, 168, 24, isNew ? 'acc' : '', 6) + T(276, 216 + i * 28, c, 'dba-m', 'start'); if (isNew && st.mp === 'ec') { s += R(370, 205 + i * 28, 56, 14, 'alt', 3) + R(370, 205 + i * 28, 56 * (ph.fill >= 1 ? 1 : st.mi >= 2 ? 0.3 : 0), 14, 'full', 3); } });
            // servers
            ph.ver.forEach((v, i) => { const x = i < 2 ? 40 : 520, y = i % 2 ? 250 : 170, ok = srvOk(v, ph), ty = (st.tick + i) % 4;
              s += R(x, y, 140, 60, ok === 'ok' ? 'ok' : ok === 'warn' ? 'on' : 'bad', 10) + T(x + 70, y + 24, `app server ${i + 1}`, 'dba-t') + T(x + 70, y + 44, `v${v}`, 'dba-b');
              const x1 = i < 2 ? x + 140 : x, x2 = i < 2 ? 250 : 450;
              s += `<line class="dba-l ${ok === 'ok' ? 'acc' : ok === 'warn' ? 'on' : 'bad'} dba-l dash" x1="${x1}" y1="${y + 30}" x2="${x2}" y2="${y + 30}"/>`;
              const px = x1 + (x2 - x1) * (ty / 4); s += `<circle cx="${px}" cy="${y + 30}" r="5" style="fill:${ok === 'ok' ? 'var(--accent)' : ok === 'warn' ? 'var(--on)' : 'var(--bad)'}"/>`;
              if (ok === 'err') s += T(x + 70, y + 78, v === 1 ? 'column "name" does not exist' : 'column missing', 'dba-err', 'middle', 'style="font-size:10px"');
              if (ok === 'warn') s += T(x + 70, y + 78, 'reads NULL for old rows', 'dba-s', 'middle', 'style="fill:var(--on)"'); });
            s += T(350, 380, `failed requests so far: ${st.errs}`, 'dba-big', 'middle', `style="font-size:20px;fill:${st.errs ? 'var(--bad)' : 'var(--accent)'}"`);
            s += T(350, 404, 'v1 uses name · v2 writes both, reads name · v3 uses full_name', 'dba-s');
            return s;
          };
          const draw = () => api.svg(SVG(700, 560, st.dd === 'json' ? drawJ() : drawM()));
          const stop = () => { clearInterval(tm); tm = null; };
          const run = () => { stop(); tm = setInterval(() => { st.tick++; if (st.dd === 'mig') { const P = MIG[st.mp], ph = P[Math.min(st.mi, P.length - 1)]; ph.ver.forEach(v => { if (srvOk(v, ph) === 'err') st.errs++; }); } draw(); api.refresh(); }, 500); };
          const bar = () => st.dd === 'json'
            ? `<button class="sbtn dba-chip" data-j="typo">INSERT with key "colour"</button><button class="sbtn dba-chip" data-j="price">INSERT price "cheap"</button><button class="sbtn dba-chip" data-j="q">Query color = 'red'</button><button class="sbtn dba-chip" data-j="reset">Reset</button>`
            : `<button class="sbtn ${st.mp === 'naive' ? 'dba-sel' : ''}" data-p="naive">Naive rename</button><button class="sbtn ${st.mp === 'ec' ? 'dba-sel' : ''}" data-p="ec">Expand / contract</button><button class="sbtn pri" data-a="next">Next phase ▶</button>`;
          const o = api.overlay(`<div class="dba-bar"><div class="dba-row"><button class="sbtn ${st.dd === 'json' ? 'dba-sel' : ''}" data-d="json">JSONB vs columns</button><button class="sbtn ${st.dd === 'mig' ? 'dba-sel' : ''}" data-d="mig">Zero-downtime migration</button></div><div class="dba-row" id="md-bar">${bar()}</div></div>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const J = st.jd;
            if (b.dataset.d) { st.dd = b.dataset.d; DBA.pick(o, st.dd, 'data-d'); o.querySelector('#md-bar').innerHTML = bar(); }
            if (b.dataset.j === 'typo') { J.msgC = 'ERROR:  column "colour" of relation "products"\ndoes not exist'; J.errC = true; J.js.push([J.js.length + 1, { name: 'Mug', colour: 'red', price: 12 }]); J.msgJ = 'INSERT 0 1   (typo stored silently)'; }
            if (b.dataset.j === 'price') { J.msgC = 'ERROR:  invalid input syntax for type numeric:\n"cheap"'; J.errC = true; J.js.push([J.js.length + 1, { name: 'Pen', color: 'blue', price: 'cheap' }]); J.msgJ = 'INSERT 0 1   (price is now a string)'; }
            if (b.dataset.j === 'q') { J.q = true; J.msgC = "SELECT * FROM products WHERE color = 'red';"; J.errC = false; J.msgJ = "SELECT * … WHERE attrs->>'color' = 'red';"; }
            if (b.dataset.j === 'reset') st.jd = JD0();
            if (b.dataset.p) { st.mp = b.dataset.p; st.mi = 0; st.errs = 0; DBA.pick(o, st.mp, 'data-p'); }
            if (b.dataset.a === 'next') { st.mi = (st.mi + 1) % MIG[st.mp].length; if (st.mi === 0) st.errs = 0; }
            draw(); api.refresh(); });
          api.onLeave(stop); run();
          draw();
        },
        code: st => st.dd === 'json' ? { title: 'JSONB in PostgreSQL', lines: [DBA.sql('CREATE TABLE products (id bigint PRIMARY KEY, attrs jsonb);'), '', C('-- containment queries use a GIN index'), DBA.sql('CREATE INDEX ON products USING gin (attrs jsonb_path_ops);'), DBA.sql(`SELECT * FROM products WHERE attrs @> '{"color":"red"}';`), '', C('-- you can claw back some safety'), DBA.sql("ALTER TABLE products ADD CHECK (jsonb_typeof(attrs->'price') = 'number');"), '', C('-- hot keys deserve real columns (generated from the JSON)'), DBA.sql("ALTER TABLE products ADD COLUMN color text"), DBA.sql("  GENERATED ALWAYS AS (attrs->>'color') STORED;")], hl: st.jd.q ? [4] : [7] }
          : { title: 'Expand / contract', lines: [C('-- 1 expand (PostgreSQL 11+: no table rewrite)'), DBA.sql('ALTER TABLE users ADD COLUMN full_name text;'), C('-- 2 deploy app v2: write name AND full_name'), C('-- 3 backfill in small batches, not one huge UPDATE'), DBA.sql('UPDATE users SET full_name = name'), DBA.sql(' WHERE id BETWEEN 1 AND 10000 AND full_name IS NULL;'), C('-- 4 deploy app v3: read/write full_name only'), C('-- 5 contract'), DBA.sql('ALTER TABLE users DROP COLUMN name;'), '', C('-- the naive way, breaks v1 servers instantly:'), DBA.sql('ALTER TABLE users RENAME COLUMN name TO full_name;')],
            hl: st.mp === 'naive' ? [11] : [[], [1], [2], [4, 5], [6], [8]][st.mi] },
        panel: st => st.dd === 'json' ? { title: 'Columns vs JSONB', rows: [{ k: 'Types checked', v: 'columns only' }, { k: 'Typos caught', v: 'columns only' }, { k: 'Per-key planner stats', v: 'columns only' }, { k: 'New fields without DDL', v: 'JSONB', hl: true }], foot: 'Rule of thumb: real columns for fields you filter, join or constrain; JSONB for truly variable, sparse attributes.' }
          : { title: 'Migration', rows: [{ k: 'Plan', v: st.mp === 'ec' ? 'expand/contract' : 'naive' }, { k: 'Phase', v: `${st.mi} / ${MIG[st.mp].length - 1}`, hl: true }, { k: 'Failed requests', v: st.errs, hl: st.errs > 0 }], foot: 'The trick: never change a column a running app version depends on. Add first, migrate readers and writers, remove last.' },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Cardinality places the keys, normal forms remove copies, constraints guard every write, and live schemas change in expand/contract steps. Play with the relationship builder once more.</p>
               <p>Next: how those tables sit in pages on disk, and how an index finds a row.</p>`,
        scene: erScene, code: erCode, panel: erPanel,
        quiz: [
          { q: 'Students take many courses and courses have many students. How do you model it?', o: ['A course_ids array column in students', 'A join table with (student_id, course_id) as its key', 'A student_id column in courses'], a: 1, why: 'M:N needs a join table: one row per pair, with foreign keys to both sides.' },
          { q: 'In enrollments(sid, course, grade, title), title depends only on course. Which normal form does that break?', o: ['1NF', '2NF', '3NF only'], a: 1, why: 'A non-key column depending on part of a composite key is a partial dependency, which 2NF forbids. Move title to a courses table.' },
          { q: 'Why add a new column, backfill, then drop the old one instead of renaming?', o: ['RENAME is not valid SQL', 'Old and new app versions keep working during the rolling deploy', 'It uses less disk'], a: 1, why: 'Expand/contract keeps the schema compatible with every app version that is running at the same time.' },
        ],
      },
    ],
  });
})();
