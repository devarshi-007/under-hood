(() => {
  // ---- shared helpers for the `lang` course (agent C), guarded so every file can carry a copy ----
  const L = (window.LNK = window.LNK || {});
  if (!L.z) {
    const css = document.createElement('style');
    css.textContent = `svg .lkz-t{fill:var(--ink);font:600 12px var(--sans)} svg .lkz-b{fill:var(--ink);font:800 14px var(--sans)} svg .lkz-h{fill:var(--ink);font:800 30px var(--mono)}
      svg .lkz-s{fill:var(--ink2);font:600 11px var(--mono)} svg .lkz-m{fill:var(--ink);font:700 12px var(--mono)} svg .lkz-w{fill:#fff;font:800 12px var(--mono)} svg .lkz-wd{fill:var(--ink);font:800 12px var(--mono)}
      svg .lkz-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .lkz-card.act{stroke:var(--accent);stroke-width:2.5} svg .lkz-card.bad{stroke:var(--bad);stroke-width:3;fill:color-mix(in srgb,var(--bad) 12%,var(--panel))}
      svg .lkz-row{fill:var(--accent-soft)} svg .lkz-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .lkz-ln{stroke:var(--ink3);stroke-width:2;fill:none}
      svg .lkz-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite} svg [data-id]{cursor:pointer}
      svg .lkz-pulse{animation:lkzpulse .5s} @keyframes lkzpulse{from{transform:scale(1.25)}}
      .lkz-wrap{position:absolute;inset:0;overflow:auto;padding:58px 16px 64px;display:flex;flex-direction:column;gap:10px}
      .lkz-wrap>*{flex:none} .lkz-wrap a{color:var(--accent);font-weight:600} .lkz-wrap.t2{padding-top:104px} .lkz-wrap.b2{padding-bottom:116px}
      .lkz-ta{flex:none;width:100%;font:600 13.5px/1.6 var(--mono);background:var(--code-bg);color:var(--code-ink);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;resize:none;outline:none;white-space:pre;overflow:auto;tab-size:2}
      .lkz-ta:focus{border-color:var(--accent)}
      .lkz-out{font:600 13px/1.55 var(--mono);background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;white-space:pre-wrap;overflow:auto}
      .lkz-out .e{color:var(--bad)} .lkz-out .g{color:var(--accent)} .lkz-out .d{color:var(--ink2)}
      .lkz-cols{display:flex;gap:12px;min-height:0} .lkz-cols>*{flex:1;min-width:0}
      .lkz-lab{font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin:0 0 4px}
      .lkz-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel)} .lkz-seg button{border:0;background:none;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer} .lkz-seg button.on{background:var(--accent);color:#fff}
      .lkz-tbl{border-collapse:collapse;width:100%;font-size:13px} .lkz-tbl td,.lkz-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top} .lkz-tbl th{background:var(--panel2);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2)}
      .lkz-chip{display:inline-block;border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:2px 8px;font:700 12px var(--mono);margin:2px}`;
    document.head.appendChild(css);
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="lkz-a0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--ink3)"/></marker>
      <marker id="lkz-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--bad)"/></marker>
      <marker id="lkz-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker>
      <marker id="lkz-a3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const sp = c => s => `<span class="${c}">${s}</span>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // generic node/edge graph. nodes {id,x,y,box?}, edges {id,a,b,c?}; fn* return style objects
    function graph(nodes, edges, o) {
      const by = {}; nodes.forEach(n => by[n.id] = n);
      let s = '';
      edges.forEach(e => {
        const a = by[e.a], b = by[e.b], st = o.edge ? o.edge(e) : {};
        const ra = a.box ? 22 : 22, rb = b.box ? 22 : 24;
        let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const x1 = a.x + dx * ra, y1 = a.y + dy * ra, x2 = b.x - dx * (rb + 4), y2 = b.y - dy * (rb + 4);
        const cv = (e.c || 0) * 34, mx = (x1 + x2) / 2 - dy * cv, my = (y1 + y2) / 2 + dx * cv;
        const p = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        s += `<g ${e.id != null && o.clickEdges ? `data-id="${e.id}"` : ''} opacity="${st.op ?? 1}"><path d="${p}" fill="none" stroke="${st.stroke || 'var(--ink3)'}" stroke-width="${st.w || 2.4}" ${st.dash ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lkz-a${st.m || 0})"/>${o.clickEdges ? `<path d="${p}" fill="none" stroke="transparent" stroke-width="18"/>` : ''}</g>`;
      });
      nodes.forEach(n => {
        const st = o.node(n);
        s += `<g ${o.clickNodes ? `data-id="${n.id}"` : ''} opacity="${st.op ?? 1}">${n.box
          ? `<rect x="${n.x - 22}" y="${n.y - 14}" width="44" height="28" rx="7" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="2"/>`
          : `<circle cx="${n.x}" cy="${n.y}" r="22" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="${st.sw || 2.5}" ${st.dash ? 'stroke-dasharray="5 3"' : ''}/>`}
          <text x="${n.x}" y="${n.y + 4.5}" text-anchor="middle" class="${st.tc || 'lkz-m'}">${n.label ?? n.id}</text>
          ${st.top != null ? `<text x="${n.x + 24}" y="${n.y - 18}" class="lkz-s" style="fill:${st.topc || 'var(--on)'};font-size:12px;font-weight:800">${st.top}</text>` : ''}
          ${st.sub != null ? `<text x="${n.x}" y="${n.y + 40}" text-anchor="middle" class="lkz-s">${st.sub}</text>` : ''}</g>`;
      });
      return s;
    }
    L.z = { SVG, K: sp('k'), N: sp('n'), C: sp('c'), S: sp('s'), esc, graph, rnd: n => Math.floor(Math.random() * n),
      onId: (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); }) };
  }
  const { SVG, K, N, C, S, esc, graph, rnd, onId } = L.z;
  const css2 = document.createElement('style');
  css2.textContent = `.lkz-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .lkz-q{border:1.5px solid var(--line);background:var(--panel);border-radius:10px;padding:6px 8px;min-height:70px} .lkz-q h6{margin:0 0 5px;font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
    .lkz-c{display:block;border-radius:7px;padding:3px 8px;margin:3px 0;font:700 12px var(--mono);background:var(--accent-soft);border:1px solid var(--accent)} .lkz-c.m{background:var(--on-soft);border-color:var(--on)} .lkz-c.r{background:color-mix(in srgb,var(--bad) 14%,var(--panel));border-color:var(--bad)} .lkz-c.n{background:var(--panel2);border-color:var(--line);color:var(--ink2)}
    .lkz-chipb{border:1.5px solid var(--line);background:var(--panel);border-radius:9px;padding:5px 10px;font:700 12.5px var(--mono);cursor:pointer;color:var(--ink);margin:3px} .lkz-chipb.on{border-color:var(--accent);background:var(--accent-soft)}
    .lkz-grid td{text-align:center;font:700 13px var(--mono)} .lkz-grid td.y{color:var(--accent);background:var(--accent-soft)} .lkz-grid td.x{color:var(--ink3)}
    .lkz-in{font:700 13px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:9px;padding:6px 10px;outline:none}`;
  document.head.appendChild(css2);
  const BAD = 'var(--bad)', ACC = 'var(--accent)', ON = 'var(--on)';
  const seg = (items, cur, attr) => `<div class="lkz-seg">${items.map(([k, v]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-${attr}="${k}">${v}</button>`).join('')}</div>`;
  const bindSeg = (o, fn) => o.addEventListener('click', e => { const b = e.target.closest('.lkz-seg button'); if (!b) return; const a = Object.keys(b.dataset)[0]; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); fn(a, b.dataset[a], b); });
  const hlc = l => { const m = l.indexOf('//'), h = l.indexOf('#'); const i = m >= 0 ? m : h; return i < 0 ? esc(l) : esc(l.slice(0, i)) + C(esc(l.slice(i))); };
  const traceHTML = (sn, cols) => `<div class="lkz-cols">${sn.groups.map(g => `<div class="lkz-q"><h6>${g.t}</h6>${g.items.map(i => `<span class="lkz-c ${i.c || ''}">${esc(i.t)}</span>`).join('') || '<span class="lkz-lab">empty</span>'}</div>`).join('')}<div class="lkz-q" style="background:var(--code-bg)"><h6>stdout</h6>${sn.out.map(x => `<span class="lkz-c" style="background:none;border:0;color:var(--code-ink);padding:1px 0">${esc(x)}</span>`).join('')}</div></div><div class="lkz-out" style="margin-top:8px">${sn.msg}</div>`;

  // ---------- 1. Python import system ----------
  const IMP = {
    diamond: { name: 'diamond', dirs: { 'app/': { main: [['print', 'main start'], ['import', 'a'], ['import', 'b'], ['import', 'a'], ['print', 'main end']], a: [['print', 'a start'], ['import', 'c'], ['print', 'a end']], b: [['print', 'b start'], ['import', 'c'], ['print', 'b end']], c: [['print', 'c loaded']] }, 'lib/': {} }, path: ['app/', 'lib/'] },
    shadow: { name: 'shadowing', dirs: { 'app/': { main: [['import', 'utils']], utils: [['print', 'utils from app']] }, 'lib/': { utils: [['print', 'utils from lib']] } }, path: ['app/', 'lib/'] },
  };
  function genImport(sc, path) {
    const mods = [], out = [], snaps = []; let cur = 'main';
    const snap = (msg, hl, extra) => snaps.push({ msg, mod: cur, hl, out: [...out], groups: [{ t: 'sys.path (searched in order)', items: path.map(d => ({ t: d + '  [' + Object.keys(sc.dirs[d]).map(x => x + '.py').join(' ') + ']', c: extra && extra.dir === d ? 'm' : 'n' })) }, { t: 'sys.modules (cache)', items: mods.map(m => ({ t: m.n + ' ← ' + m.d })) }] });
    const run = (name, dir, depth) => { const body = sc.dirs[dir][name], prev = cur; cur = name; snap(`Executing ${name}.py (found in ${dir})`, -1, { dir });
      body.forEach(([k, a], i) => { if (k === 'print') { out.push(a); snap(`${name}.py runs print("${a}")`, i, { dir }); } else imp(a, i, name, depth); }); cur = prev; };
    const imp = (n, i, from, depth) => { cur = from; const hit = mods.find(m => m.n === n);
      if (hit) { snap(`import ${n}: already in sys.modules, so nothing is run (the cache hit)`, i); return; }
      snap(`import ${n}: not in sys.modules yet. Search sys.path in order...`, i);
      for (const d of path) { if (sc.dirs[d][n]) { mods.push({ n, d }); snap(`sys.path entry ${d} contains ${n}.py: found. The module is added to sys.modules, then run.`, i, { dir: d }); run(n, d, depth + 1); cur = from; return; } snap(`sys.path entry ${d} has no ${n}.py, try the next one`, i, { dir: d }); }
      snap('ModuleNotFoundError', i); };
    mods.push({ n: '__main__', d: 'app/' }); run('main', 'app/', 0); snap('Program finished.', -1);
    return snaps;
  }
  const im0 = () => ({ k: 'diamond', swap: false, i: 0 });
  function impScene(api) {
    const st = api.st, m = st.im;
    const path = () => m.swap ? [...IMP[m.k].path].reverse() : IMP[m.k].path;
    const draw = () => { const sn = genImport(IMP[m.k], path()); m.n = sn.length; m.cur = sn[Math.min(m.i, sn.length - 1)]; api.stage.innerHTML = `<div class="lkz-wrap">${traceHTML(m.cur)}</div>`; api.refresh(); };
    const o = api.overlay(seg([['diamond', 'diamond: a and b both import c'], ['shadow', 'two files named utils']], m.k, 'k') + (m.k === 'shadow' ? `<button class="sbtn" data-a="swap">Swap sys.path order</button>` : '') + `<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="all">Run all</button><button class="sbtn" data-a="r">Reset</button>`, 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { m.k = b.dataset.k; m.i = 0; m.swap = false; o.innerHTML = o.innerHTML; api.overlay(''); return impScene(api); }
      if (b.dataset.a === 's') m.i = Math.min(m.n - 1, m.i + 1); else if (b.dataset.a === 'all') m.i = m.n - 1; else if (b.dataset.a === 'swap') { m.swap = !m.swap; m.i = 0; } else m.i = 0; draw(); });
    draw();
  }

  // ---------- 2. circular imports ----------
  const CIR = {
    cjs: { n: 'Node CommonJS', ev: [
      ['main calls require("./a"). Module a starts loading; its exports object is {}.', [], [['a', 'loading', '{}'], ['b', 'not loaded', '']]],
      ['a runs: logs "a starting" and sets exports.done = false.', ['a starting'], [['a', 'loading', '{ done: false }'], ['b', 'not loaded', '']]],
      ['a calls require("./b"). b is not loaded yet, so it starts loading.', ['a starting'], [['a', 'loading (paused)', '{ done: false }'], ['b', 'loading', '{}']]],
      ['b logs "b starting", sets exports.done = false, then calls require("./a").', ['a starting', 'b starting'], [['a', 'loading (paused)', '{ done: false }'], ['b', 'loading', '{ done: false }']]],
      ['a is already in the cache but unfinished: require returns its PARTIAL exports { done: false }.', ['a starting', 'b starting', 'in b, a.done = false'], [['a', 'loading (paused)', '{ done: false }'], ['b', 'loading', '{ done: false }']]],
      ['b finishes (done = true) and returns to a, which sees the complete b.', ['a starting', 'b starting', 'in b, a.done = false', 'b done', 'in a, b.done = true'], [['a', 'loading', '{ done: false }'], ['b', 'loaded', '{ done: true }']]],
      ['a finishes. Both loaded; the program ends normally.', ['a starting', 'b starting', 'in b, a.done = false', 'b done', 'in a, b.done = true', 'a done', 'main done'], [['a', 'loaded', '{ done: true }'], ['b', 'loaded', '{ done: true }']]],
    ], code: ['// a.js', "exports.done = false;", "const b = require('./b.js');", "console.log('in a, b.done = %j', b.done);", 'exports.done = true;', '', '// b.js: the same, requiring ./a.js'], note: 'Real Node output, copied from running these two files.' },
    py: { n: 'Python', ev: [
      ['The program imports ca. Python puts a module object for ca into sys.modules first, then runs it.', [], [['ca', 'running', 'no attributes yet'], ['cb', 'not imported', '']]],
      ['ca prints "a start", then runs import cb.', ['a start'], [['ca', 'running (paused)', 'no attributes yet'], ['cb', 'importing', '']]],
      ['cb prints "b start", then runs import ca: it is already in sys.modules, so Python returns the half-built module.', ['a start', 'b start'], [['ca', 'running (paused)', 'no attributes yet'], ['cb', 'running', '']]],
      ['cb checks hasattr(ca, "done"): False, because ca has not got that far. It then sets done = True.', ['a start', 'b start', 'b: a has done? False'], [['ca', 'running (paused)', 'no attributes yet'], ['cb', 'done', 'done = True']]],
      ['Back in ca: cb is complete, so cb.done is True. ca finishes.', ['a start', 'b start', 'b: a has done? False', 'a: b.done = True'], [['ca', 'done', 'done = True'], ['cb', 'done', 'done = True']]],
      ['Variant: if cb said "from ca import done" instead, Python would raise ImportError: cannot import name \'done\' from partially initialized module (most likely due to a circular import).', ['(ImportError)'], [['ca', 'running (paused)', 'no attributes yet'], ['cb', 'crashed', '']]],
    ], code: ['# ca.py', 'print("a start")', 'import cb', 'print("a: b.done =", cb.done)', 'done = True', '', '# cb.py: print, import ca, hasattr(ca, "done")'], note: 'Real Python 3.12 output, copied from running these files.' },
    esm: { n: 'ES modules', ev: [
      ['The loader first parses all modules and finds the import graph (a imports b, b imports a). Nothing runs yet.', [], [['a', 'parsed', ''], ['b', 'parsed', '']]],
      ['Linking creates a LIVE BINDING for each export, but a "let" export is uninitialised until its line runs (the temporal dead zone).', [], [['a', 'linked', 'done: <uninitialised>'], ['b', 'linked', 'done: <uninitialised>']]],
      ['Evaluation goes in dependency order. b is evaluated first (a is already in progress).', [], [['a', 'waiting', 'done: <uninitialised>'], ['b', 'evaluating', 'done: false once reached']]],
      ["b reads the imported binding aDone, which belongs to a and has not been initialised: ReferenceError: Cannot access 'aDone' before initialization.", ["(ReferenceError)"], [['a', 'never ran', ''], ['b', 'crashed', '']]],
    ], code: ['// a.mjs', "import { done as bDone } from './b.mjs';", 'export let done = false;', "console.log('a: b.done =', bDone);", 'done = true;', '', "// b.mjs: the same, importing ./a.mjs"], note: 'Real Node output: it throws the ReferenceError shown.' },
  };
  const ci0 = () => ({ k: 'cjs', i: 0 });
  function ciScene(api) {
    const st = api.st, c = st.ci;
    const draw = () => { const m = CIR[c.k], e = m.ev[Math.min(c.i, m.ev.length - 1)]; api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-cols">${e[2].map(([n, s, ex]) => `<div class="lkz-q"><h6>module ${n}</h6><span class="lkz-c ${/crash/.test(s) ? 'r' : /loaded|done/.test(s) ? '' : /not|never|parsed/.test(s) ? 'n' : 'm'}">${s}</span><span class="lkz-lab" style="margin-top:6px">${c.k === 'esm' ? 'bindings' : c.k === 'cjs' ? 'module.exports' : 'attributes'}</span><span class="lkz-c n">${esc(ex || '-')}</span></div>`).join('')}<div class="lkz-q" style="background:var(--code-bg)"><h6>stdout</h6>${e[1].map(x => `<span class="lkz-c" style="background:none;border:0;color:${/Error/.test(x) ? '#ff8a80' : 'var(--code-ink)'};padding:1px 0">${esc(x)}</span>`).join('')}</div></div><div class="lkz-out" style="margin-top:8px">${esc(e[0])}</div></div>`; api.refresh(); };
    const o = api.overlay(seg([['cjs', 'Node CommonJS'], ['py', 'Python'], ['esm', 'ES modules']], c.k, 'k') + `<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="r">Reset</button>`, 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { c.k = b.dataset.k; c.i = 0; } else if (b.dataset.a === 's') c.i = Math.min(CIR[c.k].ev.length - 1, c.i + 1); else c.i = 0; draw(); });
    draw();
  }

  // ---------- 3. registries, tools, semver ----------
  const TOOL = {
    pip: { lang: 'Python', reg: 'PyPI', man: 'pyproject.toml / requirements.txt', lock: 'none in pip itself; Poetry (poetry.lock) and uv (uv.lock) write one', where: 'site-packages (usually in a virtualenv)', conf: 'one version per package; a backtracking resolver (pip 20.3+)' },
    npm: { lang: 'JavaScript', reg: 'the npm registry', man: 'package.json', lock: 'package-lock.json', where: 'node_modules/ (nested; may hold several versions)', conf: 'duplicates allowed: each dependant can get its own copy' },
    cargo: { lang: 'Rust', reg: 'crates.io', man: 'Cargo.toml', lock: 'Cargo.lock', where: 'downloaded to ~/.cargo, built into target/', conf: 'one version per semver-compatible range; backtracking' },
    maven: { lang: 'Java', reg: 'Maven Central', man: 'pom.xml', lock: 'none by default', where: '~/.m2/repository', conf: 'nearest definition in the dependency tree wins' },
  };
  const sv = s => { const m = String(s).trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/); return m ? [+m[1], m[2] == null ? undefined : +m[2], m[3] == null ? undefined : +m[3]] : null; };
  const full = a => [a[0], a[1] || 0, a[2] || 0];
  const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
  function rangeTest(range, v) {
    range = range.trim(); if (range === '*' || range === '') return true;
    return range.split(/[\s,]+/).filter(Boolean).every(t => {
      let m;
      if ((m = t.match(/^\^(.+)$/))) { const p = sv(m[1]); if (!p) return false; const lo = full(p), up = p[0] > 0 ? [p[0] + 1, 0, 0] : p[1] === undefined ? [1, 0, 0] : p[1] > 0 ? [0, p[1] + 1, 0] : p[2] === undefined ? [0, 1, 0] : [0, 0, p[2] + 1]; return cmp(v, lo) >= 0 && cmp(v, up) < 0; }
      if ((m = t.match(/^~(.+)$/))) { const p = sv(m[1]); if (!p) return false; const lo = full(p), up = p[1] === undefined ? [p[0] + 1, 0, 0] : [p[0], p[1] + 1, 0]; return cmp(v, lo) >= 0 && cmp(v, up) < 0; }
      if ((m = t.match(/^(>=|<=|>|<|=)?\s*(\d.*)$/))) { const p = sv(m[2]); if (!p) return false; const c = cmp(v, full(p)); return { '>=': c >= 0, '<=': c <= 0, '>': c > 0, '<': c < 0, '=': c === 0, undefined: c === 0 }[m[1]]; }
      return false;
    });
  }
  const vs = v => v.join('.');
  const sm0 = () => ({ tool: 'npm', vers: ['0.2.3', '1.2.0', '1.2.5', '1.3.0', '2.0.0'], msg: 'Release a new version and see who picks it up automatically.' });
  const RNG = ['^1.2.0', '~1.2.0', '>=1.2.0', '1.2.0', '^0.2.3', '*'];
  function smScene(api) {
    const st = api.st, s = st.sm;
    const draw = () => {
      const t = TOOL[s.tool];
      api.stage.innerHTML = `<div class="lkz-wrap b2"><div class="lkz-lab">Pick a package manager</div><div>${Object.keys(TOOL).map(k => `<button class="lkz-chipb ${s.tool === k ? 'on' : ''}" data-t="${k}">${k}</button>`).join('')}</div>
        <table class="lkz-tbl"><tr><th>language</th><th>registry</th><th>manifest</th><th>lockfile</th></tr><tr><td>${t.lang}</td><td>${t.reg}</td><td>${t.man}</td><td>${t.lock}</td></tr><tr><th colspan="2">installed into</th><th colspan="2">when versions conflict</th></tr><tr><td colspan="2">${t.where}</td><td colspan="2">${t.conf}</td></tr></table>
        <div class="lkz-lab">Which versions does each range accept?</div>
        <table class="lkz-tbl lkz-grid"><tr><th>version</th>${RNG.map(r => `<th style="font-family:var(--mono)">${r}</th>`).join('')}</tr>${s.vers.map(v => `<tr><td style="text-align:left">${v}</td>${RNG.map(r => { const ok = rangeTest(r, sv(v).map(x => x || 0)); return `<td class="${ok ? 'y' : 'x'}">${ok ? '✓' : '·'}</td>`; }).join('')}</tr>`).join('')}</table><div class="lkz-out">${s.msg}</div></div>`;
      api.refresh();
    };
    const o = api.overlay(`<button class="sbtn pri" data-a="p">Release a bug fix (patch)</button><button class="sbtn pri" data-a="m">Release a feature (minor)</button><button class="sbtn pri" data-a="M">Release a breaking change (major)</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
    const top = vs(s.vers.map(sv).map(full).sort(cmp).pop());
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'r') Object.assign(s, sm0(), { tool: s.tool }); else { const h = s.vers.map(x => full(sv(x))).filter(x => x[0] >= 1).sort(cmp).pop(); const nv = a === 'p' ? [h[0], h[1], h[2] + 1] : a === 'm' ? [h[0], h[1] + 1, 0] : [h[0] + 1, 0, 0]; s.vers.push(vs(nv)); s.vers.sort((x, y) => cmp(full(sv(x)), full(sv(y)))); s.msg = `${vs(nv)} is a ${{ p: 'PATCH', m: 'MINOR', M: 'MAJOR' }[a]} bump: ${{ p: 'backwards-compatible bug fix. ^ and ~ ranges pick it up.', m: 'new backwards-compatible feature. ^1.2.0 accepts it, ~1.2.0 does not.', M: 'breaking changes allowed. ^1.2.0 refuses it: you must opt in.' }[a]}`; }
      draw(); });
    api.stage.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { s.tool = b.dataset.t; draw(); } });
    draw();
  }

  // ---------- 4. dependency resolution ----------
  function parseU(text) {
    const pk = {}, errs = []; let root = null;
    text.split('\n').forEach((ln, i) => { ln = ln.trim(); if (!ln || ln.startsWith('#')) return; const m = ln.match(/^([\w.-]+)\s+(\d+\.\d+\.\d+)\s*:\s*(.*)$/); if (!m) { errs.push(`line ${i + 1}: expected "name 1.2.3: dep ^1.0.0, other ~2.1.0"`); return; }
      const deps = []; m[3].split(',').map(x => x.trim()).filter(Boolean).forEach(d => { const dm = d.match(/^([\w.-]+)\s+(.+)$/); if (dm) deps.push([dm[1], dm[2].trim()]); else errs.push(`line ${i + 1}: bad dependency "${d}"`); });
      (pk[m[1]] = pk[m[1]] || []).push({ v: sv(m[2]).map(x => x || 0), deps }); if (!root) root = { name: m[1], v: sv(m[2]).map(x => x || 0), deps }; });
    return { pk, root, errs };
  }
  const compat = v => v[0] > 0 ? '' + v[0] : v[1] > 0 ? '0.' + v[1] : '0.0.' + v[2];
  function solve(U, mode) {
    const log = [], chosen = {}; let nodes = 0, order = [];
    const keyOf = (n, v) => mode === 'single' ? n : n + '@' + compat(v);
    const L = (d, t, c) => log.push([d, t, c]);
    const go = (q, d) => {
      if (!q.length) return true; if (++nodes > 500) { L(d, 'gave up after 500 steps', 'e'); return false; }
      const [name, range, from] = q[0], rest = q.slice(1);
      const ex = Object.values(chosen).filter(c => c.n === name), ok = ex.find(c => rangeTest(range, c.v));
      if (ok) { L(d, `${from} needs ${name} ${range}: ${name} ${vs(ok.v)} is already chosen, shared ✓`); return go(rest, d); }
      if (!U.pk[name]) { L(d, `✗ ${from} needs ${name}: no such package in the registry`, 'e'); return false; }
      const all = U.pk[name].filter(p => rangeTest(range, p.v)).sort((a, b) => cmp(b.v, a.v)), cands = all.filter(p => !chosen[keyOf(name, p.v)]);
      if (!cands.length) { L(d, `✗ ${from} needs ${name} ${range}: ` + (ex.length ? `conflict with ${name} ${ex.map(x => vs(x.v)).join(', ')} (already chosen)` : 'no version matches'), 'e'); return false; }
      for (const p of cands) { const k = keyOf(name, p.v); chosen[k] = { n: name, v: p.v }; order.push(k); L(d, `${from} needs ${name} ${range}: try ${name} ${vs(p.v)}`); if (go([...p.deps.map(([n, r]) => [n, r, `${name} ${vs(p.v)}`]), ...rest], d + 1)) return true; delete chosen[k]; order = order.filter(x => x !== k); L(d, `backtrack: drop ${name} ${vs(p.v)}`, 'b'); }
      return false;
    };
    const ok = go(U.root.deps.map(([n, r]) => [n, r, U.root.name]), 0);
    return { ok, log, picks: Object.values(chosen).map(c => c.n + ' ' + vs(c.v)) };
  }
  function npmTree(U) {
    const root = { name: U.root.name, v: U.root.v, ch: {}, par: null }, lines = [], errs = [];
    const place = (node, name, range) => {
      for (let n = node; n; n = n.par) { const c = n.ch[name]; if (c) { if (rangeTest(range, c.v)) return c; break; } }
      const pick = (U.pk[name] || []).filter(p => rangeTest(range, p.v)).sort((a, b) => cmp(b.v, a.v))[0]; if (!pick) { errs.push(`no version of ${name} matches ${range}`); return null; }
      const target = !root.ch[name] ? root : node, child = { name, v: pick.v, ch: {}, par: target }; target.ch[name] = child;
      pick.deps.forEach(([n, r]) => place(child, n, r)); return child;
    };
    U.root.deps.forEach(([n, r]) => place(root, n, r));
    const walk = (n, d) => Object.values(n.ch).forEach(c => { lines.push([d, `${c.name} ${vs(c.v)}`]); walk(c, d + 1); }); walk(root, 0);
    const names = lines.map(l => l[1].split(' ')[0]), dup = [...new Set(names.filter((x, i) => names.indexOf(x) !== i))];
    return { lines, dup, errs };
  }
  const UPRE = {
    ok: ['shared', 'app 1.0.0: lib-a ^1.0.0, lib-b ^1.0.0\nlib-a 1.0.0: core ^1.0.0\nlib-a 1.1.0: core ^1.2.0\nlib-b 1.0.0: core ^1.1.0\ncore 1.0.0:\ncore 1.1.0:\ncore 1.2.0:\ncore 2.0.0:'],
    major: ['diamond conflict', 'app 1.0.0: lib-a ^1.0.0, lib-b ^1.0.0\nlib-a 1.0.0: core ^1.0.0\nlib-b 1.0.0: core ^2.0.0\ncore 1.0.0:\ncore 1.4.0:\ncore 2.0.0:\ncore 2.1.0:'],
    back: ['needs backtracking', 'app 1.0.0: lib-a >=1.0.0, lib-b ^1.0.0\nlib-a 1.0.0: core ^1.0.0\nlib-a 2.0.0: core ^2.0.0\nlib-b 1.0.0: core ^1.0.0\ncore 1.0.0:\ncore 1.5.0:\ncore 2.0.0:'],
    impossible: ['impossible', 'app 1.0.0: lib-a ^1.0.0, lib-b ^1.0.0\nlib-a 1.0.0: core =1.0.0\nlib-b 1.0.0: core =1.1.0\ncore 1.0.0:\ncore 1.1.0:'],
  };
  const rs0 = () => ({ src: UPRE.major[1], mode: 'single' });
  function resolve(api, st) { return null; }
  function rsScene(api) {
    const st = api.st, r = st.rs;
    const draw = (init) => {
      if (init) { api.stage.innerHTML = `<div class="lkz-wrap t2"><div class="lkz-lab">Package universe: name version: dependency range, ... (first line is your app)</div><textarea class="lkz-ta" id="rsu" rows="8" spellcheck="false"></textarea><div id="rso"></div></div>`; api.stage.querySelector('#rsu').value = r.src; }
      const U = parseU(r.src), out = api.stage.querySelector('#rso'); let h = '';
      if (U.errs.length || !U.root) h = `<div class="lkz-out"><span class="e">${esc(U.errs[0] || 'empty universe')}</span></div>`;
      else if (r.mode === 'npm') { const T = npmTree(U); h = `<div class="lkz-out"><span class="g"><b>node_modules layout</b></span> (simplified npm-style hoisting)\n${T.lines.map(([d, t]) => '  '.repeat(d + 1) + (d ? '└ node_modules/' : 'node_modules/') + t).join('\n') || '(nothing)'}\n${T.errs.map(e => `<span class="e">${esc(e)}</span>`).join('\n')}<span class="${T.dup.length ? 'e' : 'g'}">${T.dup.length ? 'Duplicated: ' + T.dup.join(', ') + ' (several versions installed)' : 'No duplicates.'}</span></div>`; }
      else { const R = solve(U, r.mode); h = `<div class="lkz-out"><span class="${R.ok ? 'g' : 'e'}"><b>${R.ok ? 'Resolved' : 'No solution'}</b>${R.ok ? ': ' + R.picks.join(', ') : ''}</span>\n${R.log.slice(0, 14).map(([d, t, c]) => '  '.repeat(d) + `<span class="${c === 'e' ? 'e' : c === 'b' ? 'd' : ''}">${esc(t)}</span>`).join('\n')}${R.log.length > 14 ? '\n<span class="d">... ' + (R.log.length - 14) + ' more steps</span>' : ''}</div>`; }
      out.innerHTML = h; st.rsR = U.root ? (r.mode === 'npm' ? npmTree(U) : solve(U, r.mode)) : null; api.refresh();
    };
    const o = api.overlay(seg(Object.entries(UPRE).map(([k, v]) => [k, v[0]]), '', 'p') + seg([['single', 'one version (pip-like)'], ['major', 'one per major (Cargo-like)'], ['npm', 'nested copies (npm-like)']], r.mode, 'm'), 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { r.src = UPRE[b.dataset.p][1]; api.stage.querySelector('#rsu').value = r.src; draw(); } else if (b.dataset.m) { r.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); draw(); } });
    api.stage.addEventListener('input', e => { if (e.target.id === 'rsu') { r.src = e.target.value; draw(); } });
    draw(true);
  }

  // ---------- 5. lockfiles ----------
  const REL = [['1.0.0', 0, ''], ['1.1.0', 1, ''], ['1.2.0', 3, 'bug'], ['2.0.0', 4, 'major']];
  const lk0 = () => ({ lock: false, day: 3 });
  function lkSVG(l) {
    const X0 = 60, W = 560, px = d => X0 + d / 5 * W; let s = `<text class="lkz-s" x="14" y="20">REGISTRY: releases of "core" over time (days)</text><line class="lkz-ln" x1="${X0}" y1="52" x2="${X0 + W}" y2="52"/>`;
    for (let d = 0; d <= 5; d++) s += `<text class="lkz-s" x="${px(d)}" y="76" text-anchor="middle">day ${d}</text>`;
    REL.forEach(([v, d, t]) => s += `<circle cx="${px(d)}" cy="52" r="9" fill="${t === 'bug' ? BAD : t === 'major' ? ON : ACC}"/><text class="lkz-m" x="${px(d)}" y="38" text-anchor="middle" style="font-size:11px">${v}</text>${t === 'bug' ? `<text class="lkz-s" x="${px(d)}" y="94" text-anchor="middle" style="fill:var(--bad)">has a bug</text>` : ''}`);
    s += `<line x1="${px(l.day)}" x2="${px(l.day)}" y1="30" y2="104" stroke="var(--ink)" stroke-dasharray="4 3"/><text class="lkz-s" x="${px(l.day)}" y="118" text-anchor="middle">CI installs here</text>`;
    const picked = REL.filter(([v, d]) => d <= l.day && rangeTest('^1.0.0', sv(v))).pop(), dev = '1.0.0', ci = l.lock ? '1.0.0' : picked[0], bad = ci === '1.2.0';
    [['Dev laptop', 'installed on day 0', dev, 0], ['CI server / teammate', `installs on day ${l.day}`, ci, 1]].forEach(([n, sub, v, i]) => { const x = 14 + i * 335; s += `<rect class="lkz-card ${i && bad ? 'bad' : ''}" x="${x}" y="140" width="320" height="86" rx="12"/><text class="lkz-b" x="${x + 14}" y="164">${n}</text><text class="lkz-s" x="${x + 14}" y="182">${sub} · manifest says core ^1.0.0</text><text class="lkz-h" x="${x + 14}" y="212" style="font-size:22px">core ${v}</text>${i && bad ? `<text class="lkz-b" x="${x + 306}" y="212" text-anchor="end" style="fill:var(--bad)">works on my machine!</text>` : ''}`; });
    s += `<text class="lkz-t" x="340" y="252" text-anchor="middle">${l.lock ? 'The lockfile recorded core 1.0.0 (with a checksum): everyone installs exactly that.' : 'No lockfile: the resolver picks the newest version matching ^1.0.0 at install time, so machines drift apart.'}</text>`;
    return SVG(680, 270, s);
  }

  // ---------- 6. supply chain ----------
  const SCI = [['left-pad', 'March 2016: a maintainer unpublished his packages from npm after a dispute, including the tiny left-pad. Builds across the ecosystem broke until npm restored it; npm later restricted unpublishing.'], ['event-stream', 'Late 2018: in September control of the popular event-stream package passed to a new maintainer, who added a malicious dependency (flatmap-stream) that targeted the Copay wallet. It was discovered in November 2018.'], ['xz backdoor', 'Disclosed March 2024 (CVE-2024-3094): backdoored releases 5.6.0 and 5.6.1 of xz/liblzma, planted by a long-term contributor. A developer noticed slow SSH logins and traced it; the malicious parts were in release tarballs and build scripts.']];
  const SCD = ['Lockfile', 'Hash checking', 'Audit scanner', 'Mirror / vendoring', 'Review updates'];
  const SCM = [
    [[1, 'A fresh install still needs the package to exist. Existing lock entries only help if a copy is still obtainable.'], [0, 'The unpublish removed a legitimately hashed artifact: nothing was tampered with.'], [0, 'No vulnerability advisory exists for an unpublish.'], [2, 'Your own copy or mirror keeps serving the version after it vanishes upstream.'], [0, 'A review of changes cannot restore a package that disappeared.']],
    [[1, 'A lockfile keeps you on the old version until you choose to update, but you were exposed once you updated.'], [0, 'The malicious version was genuinely published, so its hash matched what the registry served.'], [1, 'Scanners flagged it only after the incident was found and an advisory existed.'], [0, 'A mirror would just copy the malicious version if you had updated first.'], [1, 'Reviewing the diff of dependency updates could surface an unexpected new dependency, if someone looks.']],
    [[1, 'A pin delays exposure until you upgrade; it does not make the new version safe.'], [0, 'The official release tarballs were the malicious artifact, so hashes of them matched.'], [1, 'CVE-2024-3094 let scanners and distros react after disclosure.'], [0, 'Mirroring faithfully copies a malicious release.'], [1, 'Because the build script that activated the backdoor existed only in the release tarballs, comparing a release to its source could expose differences.']],
  ];
  const sc0 = () => ({ i: 0, j: 0 });
  function scScene(api) {
    const st = api.st, s = st.sc;
    const draw = () => {
      const [r, txt] = SCM[s.i][s.j];
      api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">Incident (click a row) and defence (click a column)</div><table class="lkz-tbl lkz-grid"><tr><th></th>${SCD.map((d, j) => `<th><button class="lkz-chipb ${s.j === j ? 'on' : ''}" data-j="${j}" style="font-size:11px">${d}</button></th>`).join('')}</tr>${SCI.map(([n], i) => `<tr><td style="text-align:left"><button class="lkz-chipb ${s.i === i ? 'on' : ''}" data-i="${i}">${n}</button></td>${SCM[i].map(([v], j) => `<td class="${v === 2 ? 'y' : v === 1 ? '' : 'x'}" style="${v === 1 ? 'background:var(--on-soft);color:#9a6200' : ''};${i === s.i && j === s.j ? 'outline:2.5px solid var(--accent)' : ''}">${['no', 'partly', 'helps'][v]}</td>`).join('')}</tr>`).join('')}</table>
        <div class="lkz-out"><b>${SCI[s.i][0]} × ${SCD[s.j]}: ${['does not help', 'helps partly', 'helps'][r]}</b>\n${esc(txt)}</div></div>`; api.refresh();
    };
    api.stage.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i != null) s.i = +b.dataset.i; else if (b.dataset.j != null) s.j = +b.dataset.j; draw(); });
    draw();
  }

  // ---------- 7. build graph ----------
  const BN = [{ id: 'util', x: 70, y: 70, f: 'util.c' }, { id: 'main', x: 70, y: 200, f: 'main.c' }, { id: 'lib', x: 250, y: 70, f: 'libutil.a' }, { id: 'app', x: 420, y: 135, f: 'app' }, { id: 'test', x: 590, y: 135, f: 'test result' }];
  const BE = [['util', 'lib'], ['lib', 'app'], ['main', 'app'], ['app', 'test']];
  const bd0 = () => ({ ver: { util: 1, main: 1 }, tool: 1, herm: true, cache: {}, built: {}, res: {}, n: 0, msg: 'Click util or main to edit it, then Build.' });
  function bdBuild(b) {
    const keys = {}, order = ['util', 'main', 'lib', 'app', 'test'], ins = { lib: ['util'], app: ['lib', 'main'], test: ['app'] }; b.res = {}; let built = 0;
    order.forEach(id => { const src = id === 'util' || id === 'main'; if (src) { keys[id] = id + '#' + b.ver[id]; return; }
      const k = ins[id].map(i => keys[i]).join('+') + (b.herm ? '|tool' + b.tool : ''); keys[id] = id + ':' + k;
      if (b.cache[keys[id]] != null) b.res[id] = b.cache[keys[id]].tool !== b.tool ? 'stale' : 'hit'; else { b.cache[keys[id]] = { tool: b.tool }; b.res[id] = 'built'; built++; } });
    b.n++; b.msg = built ? `${built} target${built > 1 ? 's' : ''} rebuilt; the rest came from the cache.` : 'Nothing changed: everything came from the cache.';
    if (Object.values(b.res).includes('stale')) b.msg = 'STALE: the cache served output made by an older compiler, because the compiler was an undeclared input.';
  }
  function bdSVG(b) {
    const col = { built: ON, hit: ACC, stale: BAD };
    let s = graph(BN.map(n => ({ ...n, label: n.id })), BE.map(([a, c], i) => ({ id: 'e' + i, a, b: c })), { clickNodes: true, node: n => { const src = n.id === 'util' || n.id === 'main', r = b.res[n.id]; return { fill: r ? `color-mix(in srgb,${col[r]} 30%,var(--panel))` : 'var(--panel)', stroke: r ? col[r] : src ? ACC : 'var(--ink2)', sw: src ? 3 : 2.5, sub: src ? `${n.f} v${b.ver[n.id]}` : n.f + (r ? ' · ' + (r === 'hit' ? 'cache hit' : r) : ''), top: null }; } });
    s += `<rect class="lkz-card" x="14" y="250" width="652" height="60" rx="10"/><text class="lkz-s" x="28" y="272">COMPILER (undeclared input) v${b.tool} · ${b.herm ? 'hermetic: in every cache key' : 'NOT hermetic: not in the key'}</text><text class="lkz-t" x="28" y="296">${b.msg}</text>`;
    return SVG(680, 330, s);
  }

  L.z.modA = { parseU, solve, npmTree, rangeTest, sv, UPRE, genImport, IMP };
  Course.register({
    id: 'modules',
    state: () => ({ im: im0(), ci: ci0(), sm: sm0(), rs: rs0(), lk: lk0(), sc: sc0(), bd: bd0() }),
    steps: [
      {
        title: 'Files, modules, namespaces', tag: 'Play',
        body: `<p>A <b>module</b> is a file that gets its own <b>namespace</b>. Python's <code>import</code> looks the name up in <code>sys.modules</code> (a cache); if it is missing it searches the <code>sys.path</code> directories <b>in order</b>, runs the first match, and caches it.</p>
               <p>Step through the import tracer, then try the shadowing scenario.</p>`,
        note: ['Gotcha', 'A file of yours named like a library (<code>json.py</code>, <code>random.py</code>) can shadow it, because the script\'s own directory comes first in <code>sys.path</code>. Python also never re-runs a cached module.'],
        scene: impScene,
        code: st => { const m = st.im, sc = IMP[m.k], cur = m.cur || { mod: 'main' }, dirs = Object.keys(sc.dirs).filter(d => sc.dirs[d][cur.mod]), body = dirs.length ? sc.dirs[dirs[0]][cur.mod] : []; return { title: cur.mod + '.py', lines: body.map(([k, a]) => k === 'print' ? `print(${S('"' + a + '"')})` : `${K('import')} ${a}`), hl: cur.hl >= 0 ? [cur.hl] : [] }; },
        panel: st => ({ title: 'Real Python behaviour', rows: [{ k: 'Step', v: (st.im.i + 1) + ' / ' + (st.im.n || 1) }, { k: 'Cache', sub: 'sys.modules', v: (st.im.cur ? st.im.cur.groups[1].items.length : 0) + ' modules', hl: true }], foot: 'The diamond output (main start, a start, c loaded, a end, b start, b end, main end) matches a real python3 run; c loads only once.' }),
      },
      {
        title: 'Circular imports', tag: 'Play',
        body: `<p>What if <code>a</code> imports <code>b</code> and <code>b</code> imports <code>a</code>? Each language answers differently: <b>CommonJS</b> and <b>Python</b> hand back a <b>half-finished</b> module; <b>ES modules</b> link <b>live bindings</b> up front and fail if you read one too early.</p>
               <p>Step through each. The outputs are real.</p>`,
        note: ['Real output', 'All three traces were checked by running two tiny files with Node and Python 3.12 on this machine. The fix is usually to break the cycle: move shared code to a third module.'],
        scene: ciScene,
        code: st => ({ title: CIR[st.ci.k].n, lines: CIR[st.ci.k].code.map(hlc), hl: [] }),
        panel: st => ({ title: 'Semantics', rows: [{ k: 'CommonJS', v: 'partial exports' }, { k: 'Python', v: 'partial module' }, { k: 'ES modules', v: 'live bindings, TDZ', hl: st.ci.k === 'esm' }], foot: CIR[st.ci.k].note }),
      },
      {
        title: 'Registries, managers and versions', tag: 'Play',
        body: `<p>A <b>package manager</b> fetches code from a <b>registry</b> by name and version. Each ecosystem has its own: <code>pip</code> with PyPI, <code>npm</code>, <code>cargo</code> with crates.io, <code>maven</code> with Maven Central.</p>
               <p>Versions follow <b>semver</b>: MAJOR.MINOR.PATCH. Release new versions below and see which ranges accept them.</p>`,
        note: ['Semver', '<code>^1.2.0</code> means ">=1.2.0 and below 2.0.0". <code>~1.2.0</code> means ">=1.2.0 and below 1.3.0". For 0.x versions the caret is stricter: <code>^0.2.3</code> stops before 0.3.0.'],
        scene: smScene,
        code: () => ({ title: 'Range syntax (npm / Cargo)', lines: ['"^1.2.0"    // >=1.2.0 <2.0.0', '"~1.2.0"    // >=1.2.0 <1.3.0', '">=1.2.0"   // anything newer', '"1.2.0"     // exact (Cargo: caret by default!)', '"^0.2.3"    // >=0.2.3 <0.3.0', '"*"         // any'].map(hlc), hl: [] }),
        panel: st => ({ title: TOOL[st.sm.tool].lang + ': ' + st.sm.tool, rows: [{ k: 'Registry', v: TOOL[st.sm.tool].reg }, { k: 'Manifest', v: TOOL[st.sm.tool].man.split(' /')[0] }, { k: 'Lockfile', v: TOOL[st.sm.tool].lock.split(';')[0].split(' in ')[0] }], foot: 'In Cargo.toml a bare "1.2.0" is shorthand for ^1.2.0, unlike npm where it is exact.' }),
      },
      {
        title: 'Dependency resolution', tag: 'Play',
        body: `<p>Dependencies have dependencies, and two packages may need <b>different versions</b> of the same one: a <b>diamond</b>. A <b>resolver</b> picks versions so every range is satisfied.</p>
               <p>Edit the universe (or load a preset) and compare three strategies. The first two are real backtracking searches.</p>`,
        note: ['Facts', 'pip (since 20.3) and Cargo use backtracking resolvers; Poetry and uv use PubGrub. npm instead nests copies in node_modules so conflicts rarely fail but duplicates appear. Maven picks the nearest definition.'],
        scene: rsScene,
        code: () => ({ title: 'Backtracking resolver', lines: ['def go(queue):', '  name, range = queue.pop()', '  if chosen satisfies range: return go(rest)', '  for v in newest_first(matching(range)):', '    choose v; push v.deps', '    if go(...): return True', '    undo v            # backtrack', '  return False'], hl: [3, 4, 5, 6] }),
        panel: st => { const R = st.rsR; return { title: 'Result', rows: [{ k: 'Mode', v: { single: 'one version', major: 'one per major', npm: 'nested' }[st.rs.mode] }, { k: 'Outcome', v: !R ? '-' : R.lines ? (R.dup.length ? 'duplicates' : 'flat') : R.ok ? 'solved' : 'conflict', hl: !!(R && R.ok === false) }, { k: 'Packages', v: !R ? '-' : R.lines ? R.lines.length : R.picks.length }], foot: 'Try "diamond conflict": one-version mode fails, Cargo-like keeps core 1 and core 2 side by side, npm-like nests.' }; },
      },
      {
        title: 'Lockfiles', tag: 'Play',
        body: `<p>The manifest says what you <b>accept</b> (<code>^1.0.0</code>); the <b>lockfile</b> records what you <b>actually got</b>, with checksums. Commit it and every machine installs the same tree.</p>
               <p>Move the CI day and toggle the lockfile. Without it, new releases leak into old builds.</p>`,
        note: ['Files', 'package-lock.json (npm), Cargo.lock (Cargo), poetry.lock (Poetry), uv.lock (uv). They store exact versions, where each came from, and a hash to verify the download.'],
        scene(api) {
          const st = api.st, l = st.lk, draw = () => { api.svg(lkSVG(l)); api.refresh(); };
          const o = api.overlay(seg([[0, 'no lockfile'], [1, 'lockfile committed']], l.lock ? 1 : 0, 'l') + `<label class="lkz-sl">CI day <input type="range" min="0" max="5" value="${l.day}"><span>${l.day}</span></label>`, 'bottom');
          bindSeg(o, (k, v) => { l.lock = v === '1'; draw(); });
          o.querySelector('input').addEventListener('input', e => { l.day = +e.target.value; o.querySelector('span').textContent = l.day; draw(); });
          draw();
        },
        code: () => ({ title: 'What a lock entry looks like (abridged)', lines: ['// package-lock.json', '"node_modules/core": {', '  "version": "1.0.0",', '  "resolved": "https://registry.npmjs.org/core/-/core-1.0.0.tgz",', '  "integrity": "sha512-..."', '}', '# Cargo.lock', '[[package]]', 'name = "core"', 'version = "1.0.0"', 'source = "registry+https://github.com/rust-lang/crates.io-index"', 'checksum = "..."'].map(hlc), hl: [] }),
        panel: st => { const l = st.lk, pk = REL.filter(([v, d]) => d <= l.day && rangeTest('^1.0.0', sv(v))).pop()[0]; return { title: 'Installed versions', rows: [{ k: 'Dev laptop', v: '1.0.0' }, { k: 'CI', v: l.lock ? '1.0.0' : pk, hl: !l.lock && pk !== '1.0.0' }], foot: 'Applications should commit their lockfile. The checksum also catches a tampered download of the same version.' }; },
      },
      {
        title: 'Supply-chain risk', tag: 'Play',
        body: `<p>Every dependency is code you run but did not write. Real incidents show different failure modes: a package <b>vanishing</b>, a <b>takeover</b> of a maintainer account or role, a <b>backdoor</b> in an official release.</p>
               <p>Click an incident and a defence to see how well that defence fits. Ratings are judgement, not a standard.</p>`,
        note: ['Defence in layers', 'No single tool covers everything. Lockfiles and hashes give reproducibility and integrity, scanners give known-bad detection, reviews and mirrors address trust and availability.'],
        scene: scScene,
        code: () => ({ title: 'Defensive habits (real commands)', lines: ['npm ci                       # install exactly the lockfile', 'npm audit                    # known advisories', 'pip install --require-hashes -r requirements.txt', 'cargo install cargo-audit    # then: cargo audit', 'pip-audit                    # known vulnerabilities'].map(hlc), hl: [] }),
        panel: st => ({ title: SCI[st.sc.i][0], rows: [{ k: 'Defence', v: SCD[st.sc.j] }, { k: 'Fit', v: ['no', 'partly', 'helps'][SCM[st.sc.i][st.sc.j][0]], hl: true }], foot: SCI[st.sc.i][1] }),
      },
      {
        title: 'Build systems and hermetic builds', tag: 'Deep dive',
        body: `<p>Big projects use a <b>build system</b> (Make, Bazel, Gradle, Nix) that knows the dependency graph and rebuilds only what changed, caching the rest by a <b>hash of inputs</b>.</p>
               <p>Edit a file and build. Then "upgrade the compiler" with hermetic off: the cache serves stale output, because that input was never declared.</p>`,
        note: ['Idea', 'Bazel runs each step with declared inputs only (sandboxed) and can share a remote cache; Nix names every build output by a hash of all its inputs. Hermetic means: same declared inputs, same output, anywhere.'],
        scene(api) {
          const st = api.st, b = st.bd, draw = () => { api.svg(bdSVG(b)); api.refresh(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="b">Build</button><button class="sbtn" data-a="t">Upgrade compiler (undeclared input)</button>${seg([[1, 'hermetic'], [0, 'not hermetic']], b.herm ? 1 : 0, 'h')}<button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          bindSeg(o, (k, v) => { b.herm = v === '1'; draw(); });
          o.addEventListener('click', e => { const x = e.target.closest('button[data-a]'); if (!x) return; if (x.dataset.a === 'b') bdBuild(b); else if (x.dataset.a === 't') { b.tool++; b.msg = `Compiler upgraded to version ${b.tool}. Build again.`; } else Object.assign(b, bd0(), { herm: b.herm }); draw(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g && (g.dataset.id === 'util' || g.dataset.id === 'main')) { b.ver[g.dataset.id]++; b.res = {}; b.msg = `${g.dataset.id} edited: it is now version ${b.ver[g.dataset.id]}. Build.`; draw(); } });
          draw();
        },
        code: () => ({ title: 'Cache key, in outline', lines: ['key = hash(', '    inputs of this target,', '    keys of its dependencies,', '    compiler + flags + env   # hermetic: all declared', ')', 'if key in cache: reuse', 'else: run and store'], hl: [3] }),
        panel: st => ({ title: 'Monorepo vs polyrepo', rows: [{ k: 'Monorepo', sub: 'one repo, many projects', v: 'atomic changes' }, { k: 'Polyrepo', sub: 'one repo per project', v: 'independent releases' }, { k: 'Builds', v: st.bd.n }], foot: 'A monorepo needs a build system that scales (caching, selective builds), and gives one version of each dependency. Polyrepos need versioned releases between projects.' }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Check what you remember about modules and dependencies.</p>`,
        scene(api) { api.svg(lkSVG({ lock: true, day: 3 })); },
        quiz: [
          { q: 'Which range accepts 1.4.0 but not 2.0.0?', o: ['^1.2.0', '~1.2.0', '1.2.0 (exact)', '^0.2.3'], a: 0, why: '^1.2.0 means >=1.2.0 and <2.0.0. ~1.2.0 stops before 1.3.0.' },
          { q: 'What does a lockfile add that the manifest lacks?', o: ['The source code', 'The exact resolved versions (and hashes) that were installed', 'Newer versions', 'Compiler flags'], a: 1, why: 'The manifest holds ranges; the lockfile pins the result so installs are reproducible.' },
          { q: 'In Python, importing a module that is already in sys.modules...', o: ['Runs it again', 'Returns the cached module without running it', 'Raises an error', 'Searches sys.path again'], a: 1, why: 'The cache means module code runs once per process.' },
        ],
      },
    ],
  });
})();
