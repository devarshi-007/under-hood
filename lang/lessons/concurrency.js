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
    .lkz-q{border:1.5px solid var(--line);background:var(--panel);border-radius:10px;padding:6px 8px;min-height:92px} .lkz-q h6{margin:0 0 5px;font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
    .lkz-c{display:block;border-radius:7px;padding:3px 8px;margin:3px 0;font:700 12px var(--mono);background:var(--accent-soft);border:1px solid var(--accent)} .lkz-c.m{background:var(--on-soft);border-color:var(--on)} .lkz-c.r{background:color-mix(in srgb,var(--bad) 14%,var(--panel));border-color:var(--bad)}
    .lkz-in{font:700 14px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:9px;padding:6px 10px;width:180px;outline:none} .lkz-in:focus{border-color:var(--accent)}`;
  document.head.appendChild(css2);
  const BAD = 'var(--bad)', ACC = 'var(--accent)', ON = 'var(--on)', BLUE = '#4f86e8', PUR = '#9b6ad6';
  const seg = (items, cur, attr) => `<div class="lkz-seg">${items.map(([k, v]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-${attr}="${k}">${v}</button>`).join('')}</div>`;
  const hlc = l => { const m = l.indexOf('//'), h = l.indexOf('#'); const i = m >= 0 ? m : h; return i < 0 ? esc(l) : esc(l.slice(0, i)) + C(esc(l.slice(i))); };
  const bindSeg = (o, fn) => o.addEventListener('click', e => { const b = e.target.closest('.lkz-seg button'); if (!b) return; const a = Object.keys(b.dataset)[0]; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); fn(a, b.dataset[a], b); });

  // ---------- generic gantt scheduler (steps 1 and 2) ----------
  // tasks: [{seg:[['cpu',n],['io',n],...]}]
  function sched(tasks, cores, gil) {
    const T = tasks.map(t => ({ seg: t.seg.map(s => [...s]), i: 0, hist: [], ran: 0 })), q = T.map((_, i) => i), maxT = 80; let t = 0, holder = -1, hold = 0;
    const fin = x => x.i >= x.seg.length;
    while (T.some(x => !fin(x)) && t < maxT) {
      const ready = q.filter(i => !fin(T[i]) && T[i].seg[T[i].i][0] === 'cpu');
      let run = [];
      if (gil) {
        if (holder >= 0 && !ready.includes(holder)) { holder = -1; hold = 0; }
        if (holder >= 0 && hold >= 3 && ready.some(i => i !== holder)) { holder = -1; hold = 0; }
        if (holder < 0 && ready.length) { holder = ready.find(i => i !== T.lastHolder) ?? ready[0]; hold = 0; }
        if (holder >= 0) { run = [holder]; hold++; T.lastHolder = holder; }
      } else run = ready.slice(0, cores);
      T.forEach((x, i) => { if (fin(x)) { x.hist.push('done'); return; } const sg = x.seg[x.i]; x.hist.push(sg[0] === 'io' ? 'io' : run.includes(i) ? 'run' + run.indexOf(i) : 'wait'); });
      T.forEach((x, i) => { if (fin(x)) return; const sg = x.seg[x.i]; if (sg[0] === 'io' || run.includes(i)) { sg[1]--; if (sg[1] <= 0) x.i++; } });
      run.forEach(i => { q.splice(q.indexOf(i), 1); q.push(i); });
      t++;
    }
    const total = T.map(x => x.seg.reduce((a, s) => a + s[1], 0));
    return { T, t, hist: T.map(x => x.hist) };
  }
  const seqTime = tasks => tasks.reduce((a, t) => a + t.seg.reduce((b, s) => b + s[1], 0), 0);
  function gantt(S, labels, cols, y0, cellW, extra) {
    let s = '';
    S.hist.forEach((h, r) => {
      const y = y0 + r * 34;
      s += `<text class="lkz-m" x="14" y="${y + 19}">${labels[r]}</text><rect class="lkz-slot" x="${extra.x0 - 3}" y="${y - 1}" width="${cols * cellW + 6}" height="28" rx="6"/>`;
      h.forEach((c, k) => { if (c === 'done') return; const x = extra.x0 + k * cellW, fill = c.startsWith('run') ? [ACC, BLUE, ON, PUR][+c.slice(3)] : c === 'io' ? 'var(--ink3)' : 'none', st = c === 'wait' ? BAD : 'none';
        s += `<rect x="${x}" y="${y + 2}" width="${cellW - 1}" height="22" rx="3" fill="${fill}" stroke="${st}" stroke-dasharray="3 2" opacity="${c === 'io' ? .5 : 1}"/>`; });
    });
    return s;
  }
  const IOT = () => [0, 1, 2, 3].map(() => ({ seg: [['cpu', 3], ['io', 5], ['cpu', 3]] })), CPUT = () => [0, 1, 2, 3].map(() => ({ seg: [['cpu', 8]] }));
  function cvpSVG(c) {
    const tasks = c.io ? IOT() : CPUT(), S = sched(tasks, c.cores, false), seq = seqTime(tasks), cw = Math.min(18, 560 / Math.max(S.t, 1)); let s = `<text class="lkz-s" x="14" y="22">4 TASKS · ${c.cores} CPU CORE${c.cores > 1 ? 'S' : ''} · time →</text>`;
    s += gantt(S, ['task 1', 'task 2', 'task 3', 'task 4'], S.t, 36, cw, { x0: 70 });
    const ly = 36 + 4 * 34 + 8;
    [[ACC, 'running (core 1)'], [BLUE, 'running (core 2)'], ['var(--ink3)', 'waiting for I/O'], [BAD, 'ready, waiting for a core']].forEach(([f, t], i) => s += `<rect x="${[14, 160, 300, 440][i]}" y="${ly}" width="12" height="12" rx="3" fill="${i === 3 ? 'none' : f}" stroke="${i === 3 ? BAD : 'none'}" stroke-dasharray="3 2"/><text class="lkz-s" x="${[14, 160, 300, 440][i] + 17}" y="${ly + 11}">${t}</text>`);
    s += `<text class="lkz-b" x="14" y="${ly + 44}">finished in ${S.t} ticks</text><text class="lkz-t" x="14" y="${ly + 64}">one task after another would take ${seq} ticks · speed-up ${(seq / S.t).toFixed(2)}x</text>`;
    return SVG(680, ly + 84, s);
  }
  function gilSVG(g) {
    const tasks = [0, 1].map(() => ({ seg: g.io ? [['cpu', 1], ['io', 8], ['cpu', 1], ['io', 8], ['cpu', 1]] : [['cpu', 10]] })), S = sched(tasks, 2, g.gil), seq = seqTime(tasks), cw = Math.min(22, 560 / Math.max(S.t, 1));
    let s = `<text class="lkz-s" x="14" y="22">2 PYTHON THREADS · ${g.io ? 'I/O-BOUND' : 'CPU-BOUND'} · ${g.gil ? 'GIL ON' : 'GIL OFF (free-threaded)'} · time →</text>`;
    s += gantt(S, ['thread 1', 'thread 2'], S.t, 36, cw, { x0: 80 });
    const ly = 36 + 2 * 34 + 10;
    [[ACC, 'running Python code'], ['var(--ink3)', 'in a blocking I/O call (GIL released)'], [BAD, 'ready, waiting for the GIL']].forEach(([f, t], i) => s += `<rect x="${[14, 190, 440][i]}" y="${ly}" width="12" height="12" rx="3" fill="${i === 2 ? 'none' : f}" stroke="${i === 2 ? BAD : 'none'}" stroke-dasharray="3 2"/><text class="lkz-s" x="${[14, 190, 440][i] + 17}" y="${ly + 11}" style="font-size:10px">${t}</text>`);
    s += `<text class="lkz-b" x="14" y="${ly + 46}">total ${S.t} ticks</text><text class="lkz-t" x="14" y="${ly + 66}">run one after the other: ${seq} ticks · speed-up from threads: ${(seq / S.t).toFixed(2)}x</text>`;
    s += `<text class="lkz-s" x="14" y="${ly + 90}">illustrative ticks; the real switch interval is 5 ms by default (sys.getswitchinterval())</text>`;
    return SVG(680, ly + 106, s);
  }

  // ---------- 3. event loop (a real mini JS event-loop simulator) ----------
  function splitTop(s, sep) { const o = []; let d = 0, q = '', cur = ''; for (const ch of s) { if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'" || ch === '`') q = ch; else if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--; if (ch === sep && !d && !q) { o.push(cur); cur = ''; } else cur += ch; } if (cur.trim()) o.push(cur); return o; }
  function inner(t, open) { const i = t.indexOf(open); let d = 0; for (let k = i; k < t.length; k++) { if (t[k] === '(') d++; if (t[k] === ')') { d--; if (!d) return [t.slice(i + 1, k), t.slice(k + 1)]; } } throw new Error('unbalanced parentheses'); }
  function parseArrow(a) { a = a.trim(); const m = a.match(/^\(\)\s*=>\s*([\s\S]*)$/); if (!m) throw new Error('expected an arrow function like () => ...: ' + a.slice(0, 30)); let b = m[1].trim(); if (b.startsWith('{') && b.endsWith('}')) b = b.slice(1, -1); return parseStmts(b); }
  function parseStmts(src) {
    return splitTop(src, ';').map(x => x.trim()).filter(Boolean).map(t => {
      let m;
      if ((m = t.match(/^console\.log\(([\s\S]*)\)$/))) return { k: 'log', t: m[1].trim().replace(/^(['"`])([\s\S]*)\1$/, '$2') };
      if ((m = t.match(/^setTimeout\(([\s\S]*)\)$/))) { const a = splitTop(m[1], ','); return { k: 'timer', ms: +(a[1] || 0), body: parseArrow(a[0]) }; }
      if ((m = t.match(/^queueMicrotask\(([\s\S]*)\)$/))) return { k: 'micro', body: parseArrow(m[1]) };
      if (/^Promise\.resolve\(\)\s*\.then\(/.test(t)) { let rest = t.replace(/^Promise\.resolve\(\)\s*/, ''); const fns = []; while (rest.trim().startsWith('.then(')) { const [a, r] = inner(rest, '('); fns.push(parseArrow(a)); rest = r.trim(); } if (rest) throw new Error('unsupported: ' + rest.slice(0, 30)); return { k: 'chain', fns }; }
      throw new Error('this mini engine understands console.log, setTimeout, queueMicrotask and Promise.resolve().then(...): ' + t.slice(0, 40));
    });
  }
  const lab = b => { const f = (function find(x) { for (const o of x) { if (o.k === 'log') return o.t; for (const c of [o.body, ...(o.fns || [])]) if (c) { const r = find(c); if (r) return r; } } })(b || []); return f ? `"${f}"` : 'task'; };
  function runLoop(src) {
    let prog; try { prog = parseStmts(src); } catch (e) { return { err: e.message }; }
    const out = [], micro = [], macro = [], snaps = []; let stack = '', seq = 0, now = 0;
    const snap = msg => snaps.push({ msg, stack, micro: micro.map(m => 'then ' + lab(m.body)), macro: [...macro].sort((a, b) => a.due - b.due || a.seq - b.seq).map(m => `timer ${m.ms}ms → ${lab(m.body)}`), out: [...out] });
    const exec = (body, name) => { stack = name; snap('run: ' + name); for (const o of body) { if (o.k === 'log') { out.push(o.t); snap(`console.log("${o.t}")`); } else if (o.k === 'timer') { macro.push({ due: now + Math.max(1, o.ms), seq: seq++, ms: o.ms, body: o.body }); snap(`setTimeout queues a timer (${o.ms} ms)`); } else if (o.k === 'micro') { micro.push({ body: o.body }); snap('queueMicrotask adds a microtask'); } else { micro.push({ body: o.fns[0], rest: o.fns.slice(1) }); snap('.then adds a microtask'); } } stack = ''; };
    exec(prog, 'main script');
    const drain = () => { while (micro.length) { const m = micro.shift(); exec(m.body, 'microtask ' + lab(m.body)); if (m.rest && m.rest.length) { micro.push({ body: m.rest[0], rest: m.rest.slice(1) }); snap('next .then in the chain queued'); } } };
    drain(); snap('call stack empty, microtasks drained: pick the next timer');
    while (macro.length) { macro.sort((a, b) => a.due - b.due || a.seq - b.seq); const t = macro.shift(); now = t.due; exec(t.body, 'timer callback ' + lab(t.body)); drain(); snap('microtasks drained'); }
    return { out, snaps };
  }
  const EVP = {
    classic: ['classic', "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');"],
    chain: ['chains', "setTimeout(() => console.log('timeout 1'), 0);\nPromise.resolve().then(() => { console.log('then 1'); queueMicrotask(() => console.log('micro inside')); }).then(() => console.log('then 2'));\nsetTimeout(() => console.log('timeout 2'), 0);\nconsole.log('sync');"],
    timers: ['timers', "setTimeout(() => console.log('100ms'), 100);\nsetTimeout(() => { console.log('0ms'); Promise.resolve().then(() => console.log('then in 0ms')); }, 0);\nsetTimeout(() => console.log('50ms'), 50);\nconsole.log('start');"],
  };
  const ev0 = () => ({ src: EVP.classic[1], i: -1, guess: '', res: null });
  function evScene(api) {
    const st = api.st, e = st.ev;
    const build = () => { e.res = runLoop(e.src); };
    const draw = (full) => {
      if (full) api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">Program (valid JavaScript; only these calls are understood)</div><textarea class="lkz-ta" id="evsrc" rows="5" spellcheck="false"></textarea>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="lkz-lab" style="margin:0">Your prediction, console order:</span><input class="lkz-in" id="evg" placeholder="e.g. A D C B"><span id="evr" style="font:700 13px var(--mono)"></span></div><div id="evv"></div></div>`, api.stage.querySelector('#evsrc').value = e.src, api.stage.querySelector('#evg').value = e.guess;
      const r = e.res, v = api.stage.querySelector('#evv'); if (r.err) { v.innerHTML = `<div class="lkz-out"><span class="e">${esc(r.err)}</span></div>`; api.refresh(); return; }
      const sn = e.i >= 0 ? r.snaps[Math.min(e.i, r.snaps.length - 1)] : { msg: 'Press Step to start the event loop.', stack: '', micro: [], macro: [], out: [] };
      v.innerHTML = `<div class="lkz-cols"><div class="lkz-q"><h6>Call stack</h6>${sn.stack ? `<span class="lkz-c">${esc(sn.stack)}</span>` : '<span class="lkz-lab">empty</span>'}</div><div class="lkz-q"><h6>Microtask queue</h6>${sn.micro.map(x => `<span class="lkz-c m">${esc(x)}</span>`).join('') || '<span class="lkz-lab">empty</span>'}</div><div class="lkz-q"><h6>Timers (macrotasks)</h6>${sn.macro.map(x => `<span class="lkz-c r">${esc(x)}</span>`).join('') || '<span class="lkz-lab">empty</span>'}</div><div class="lkz-q" style="background:var(--code-bg)"><h6>Console</h6>${sn.out.map(x => `<span class="lkz-c" style="background:none;border:0;color:var(--code-ink);padding:1px 0">${esc(x)}</span>`).join('')}</div></div><div class="lkz-lab" style="margin-top:8px">${esc(sn.msg)}</div>`;
      api.refresh();
    };
    const o = api.overlay(`${seg(Object.entries(EVP).map(([k, v]) => [k, v[0]]), '', 'p')}<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="all">Run all &amp; check my guess</button><button class="sbtn" data-a="r">Reset</button>`, 'top');
    o.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const n = e.res.snaps ? e.res.snaps.length : 0;
      if (b.dataset.p) { e.src = EVP[b.dataset.p][1]; e.i = -1; api.stage.querySelector('#evsrc').value = e.src; build(); }
      else if (b.dataset.a === 's') e.i = Math.min(n - 1, e.i + 1); else if (b.dataset.a === 'all') { e.i = n - 1; const g = api.stage.querySelector('#evg').value.trim().split(/[\s,]+/).filter(Boolean).join(' '), real = e.res.out.join(' '); api.stage.querySelector('#evr').innerHTML = !g ? '' : g === real.replace(/\s+/g, ' ') ? '<span style="color:var(--accent)">correct!</span>' : `<span style="color:var(--bad)">not quite. Actual: ${esc(real)}</span>`; } else e.i = -1;
      draw(); });
    api.stage.addEventListener('input', ev => { if (ev.target.id === 'evsrc') { e.src = ev.target.value; e.i = -1; build(); draw(); } else if (ev.target.id === 'evg') e.guess = ev.target.value; });
    build(); draw(true);
  }

  // ---------- 4. async/await ----------
  const AS = [
    { msg: 'Not started. Calling fetch_total() only creates the coroutine object; no code runs yet.', st: '—', loc: {}, ev: 'idle', hl: [0] },
    { msg: 'First resume: runs until the first await, which hands control back with "get(1)". The frame stays alive on the heap.', st: 1, loc: {}, ev: 'waiting for get(1)', hl: [1] },
    { msg: 'The network replied 10. Resume: a = 10, run to the next await.', st: 2, loc: { a: 10 }, ev: 'waiting for get(2)', hl: [2] },
    { msg: 'The reply 20 arrives. Resume: b = 20, then return a + b.', st: 'done', loc: { a: 10, b: 20 }, ev: 'returned 30', hl: [3] },
  ];
  const as0 = () => ({ tab: 'sm', i: 0, col: { main: 's', handler: 's', parse: 's', load: 's', fetch: 'a' } });
  const CG = { nodes: [{ id: 'main', x: 80, y: 60 }, { id: 'handler', x: 80, y: 160 }, { id: 'parse', x: 240, y: 230 }, { id: 'load', x: 240, y: 110 }, { id: 'fetch', x: 400, y: 110 }], edges: [['main', 'handler'], ['handler', 'parse'], ['handler', 'load'], ['load', 'fetch']] };
  function cgViol(c) { return CG.edges.filter(([a, b]) => c[a] === 's' && c[b] === 'a'); }
  function asSVG(a) {
    const S = AS[a.i]; let s = `<rect class="lkz-card" x="14" y="14" width="300" height="150" rx="12"/><text class="lkz-s" x="26" y="34">COROUTINE FRAME (lives on the heap)</text>`;
    s += `<text class="lkz-m" x="26" y="64">state: <tspan style="fill:var(--accent)">${S.st}</tspan></text><text class="lkz-m" x="26" y="88">a = ${S.loc.a ?? '?'}</text><text class="lkz-m" x="26" y="112">b = ${S.loc.b ?? '?'}</text><text class="lkz-m" x="26" y="140" style="fill:${S.st === 'done' ? 'var(--accent)' : 'var(--on)'}">${S.ev}</text>`;
    s += `<rect class="lkz-card" x="346" y="14" width="320" height="150" rx="12"/><text class="lkz-s" x="358" y="34">EVENT LOOP</text>`;
    const pend = a.i === 1 ? ['get(1) in flight'] : a.i === 2 ? ['get(2) in flight'] : [], other = ['other task A', 'other task B'];
    s += pend.map((p, k) => `<rect x="358" y="${46 + k * 30}" width="190" height="24" rx="6" fill="var(--on-soft)" stroke="${ON}"/><text class="lkz-m" x="368" y="${62 + k * 30}">${p}</text>`).join('');
    s += `<text class="lkz-t" x="358" y="116">While the coroutine is suspended,</text><text class="lkz-t" x="358" y="134">the loop runs ${other.join(' and ')}.</text>`;
    s += `<text class="lkz-t" x="14" y="${194}">${S.msg}</text>`;
    return SVG(680, 210, s);
  }
  function cgSVG(c) {
    const V = cgViol(c), g = graph(CG.nodes, CG.edges.map(([a, b], i) => ({ id: 'e' + i, a, b })), { clickNodes: true, edge: e => V.some(([a, b]) => a === e.a && b === e.b) ? { stroke: BAD, m: 1, w: 3.5, dash: 1 } : {}, node: n => ({ fill: c[n.id] === 'a' ? 'color-mix(in srgb,var(--on) 35%,var(--panel))' : 'var(--accent-soft)', stroke: c[n.id] === 'a' ? ON : ACC, sub: c[n.id] === 'a' ? 'async' : 'sync', tc: 'lkz-m' }) });
    return SVG(680, 290, g.replace(/(<text x="\d+" y="\d+" text-anchor="middle" class="lkz-s">)/g, '$1') + `<text class="lkz-t" x="560" y="110" text-anchor="middle">click a function to flip its colour</text>` + (V.length ? `<text class="lkz-b" x="340" y="274" text-anchor="middle" style="fill:var(--bad)">${V.map(([a, b]) => `${a} (sync) cannot await ${b} (async)`).join(' · ')}</text>` : `<text class="lkz-b" x="340" y="274" text-anchor="middle" style="fill:var(--accent)">no sync function calls an async one</text>`));
  }

  // ---------- 5. channels ----------
  const ch0 = () => ({ cap: 0, K: 6, P: { i: 1, s: 'ready', pend: null }, C: { reads: 0, s: 'ready', got: [] }, buf: [], log: ['Step the goroutines in any order.'], dead: false });
  function chStep(c, who) {
    if (c.dead) return; const say = t => { c.log.unshift(t); c.log.length = Math.min(c.log.length, 3); };
    if (who === 'P') {
      if (c.P.s === 'blocked') { say('producer is still blocked in ch <- v'); return; } if (c.P.i > 6) { c.P.s = 'done'; say('producer finished all sends'); return; }
      const v = c.P.i;
      if (c.C.s === 'blocked') { c.C.got.push(v); c.C.reads++; c.C.s = 'ready'; c.P.i++; say(`send ${v}: a receiver was waiting, value handed over directly`); }
      else if (c.buf.length < c.cap) { c.buf.push(v); c.P.i++; say(`send ${v}: copied into the buffer`); }
      else { c.P.s = 'blocked'; c.P.pend = v; say(`send ${v}: no room and no receiver, so the producer BLOCKS`); }
    } else {
      if (c.C.reads >= c.K) { c.C.s = 'done'; say('consumer is done (stopped receiving)'); }
      else if (c.buf.length) { const v = c.buf.shift(); c.C.got.push(v); c.C.reads++; say(`recv ${v} from the buffer`); if (c.P.s === 'blocked') { c.buf.push(c.P.pend); c.P.i++; c.P.s = 'ready'; say(`recv ${v}; the blocked sender's value ${c.P.pend} moves into the freed slot and it wakes`); } }
      else if (c.P.s === 'blocked') { const v = c.P.pend; c.C.got.push(v); c.C.reads++; c.P.i++; c.P.s = 'ready'; say(`recv ${v} straight from the blocked sender, which wakes up`); }
      else { c.C.s = 'blocked'; say('recv: nothing available, so the consumer BLOCKS'); }
    }
    if (c.P.s === 'blocked' && c.C.reads >= c.K) { c.dead = true; say('fatal error: all goroutines are asleep - deadlock!'); }
  }
  const itc = n => `hsl(${(n * 67) % 360} 65% 55%)`;
  function chSVG(c) {
    let s = `<rect class="lkz-card ${c.P.s === 'blocked' ? 'bad' : ''}" x="14" y="30" width="170" height="120" rx="12"/><text class="lkz-b" x="28" y="56">producer</text><text class="lkz-s" x="28" y="76">for i := 1; i &lt;= 6; i++ {</text><text class="lkz-s" x="28" y="92">    ch &lt;- i</text><text class="lkz-s" x="28" y="108">}</text><text class="lkz-m" x="28" y="136" style="fill:${c.P.s === 'blocked' ? 'var(--bad)' : 'var(--accent)'}">${c.P.s === 'blocked' ? 'BLOCKED sending ' + c.P.pend : c.P.s === 'done' ? 'done' : 'next: ' + (c.P.i > 6 ? '-' : c.P.i)}</text>`;
    s += `<rect class="lkz-card ${c.C.s === 'blocked' ? 'bad' : ''}" x="496" y="30" width="170" height="120" rx="12"/><text class="lkz-b" x="510" y="56">consumer</text><text class="lkz-s" x="510" y="76">for k &lt; ${c.K} { v := &lt;-ch }</text><text class="lkz-m" x="510" y="136" style="fill:${c.C.s === 'blocked' ? 'var(--bad)' : 'var(--accent)'}">${c.C.s === 'blocked' ? 'BLOCKED receiving' : 'received ' + c.C.reads}</text>`;
    s += `<text class="lkz-s" x="340" y="24" text-anchor="middle">${c.cap ? 'buffered channel, capacity ' + c.cap : 'unbuffered channel (capacity 0)'}</text>`;
    for (let i = 0; i < Math.max(c.cap, 1); i++) { const x = 340 - (Math.max(c.cap, 1) * 46) / 2 + i * 46; s += `<rect class="lkz-slot" x="${x}" y="64" width="40" height="40" rx="8" ${c.cap ? '' : 'style="stroke-dasharray:4 3"'}/>`; if (c.buf[i]) s += `<rect x="${x + 4}" y="68" width="32" height="32" rx="6" fill="${itc(c.buf[i])}"/><text class="lkz-w" x="${x + 20}" y="89" text-anchor="middle">${c.buf[i]}</text>`; }
    if (!c.cap) s += `<text class="lkz-s" x="340" y="124" text-anchor="middle">no storage: sender and receiver must meet</text>`;
    s += `<path class="lkz-ln" d="M184 90 L${340 - Math.max(c.cap, 1) * 23 - 4} 90" marker-end="url(#lkz-a0)"/><path class="lkz-ln" d="M${340 + Math.max(c.cap, 1) * 23 + 4} 90 L496 90" marker-end="url(#lkz-a0)"/>`;
    s += `<text class="lkz-s" x="14" y="182">CONSUMER HAS RECEIVED</text>`; c.C.got.forEach((v, k) => s += `<rect x="${14 + k * 40}" y="190" width="34" height="30" rx="6" fill="${itc(v)}"/><text class="lkz-w" x="${31 + k * 40}" y="210" text-anchor="middle">${v}</text>`);
    c.log.forEach((l, k) => s += `<text class="${k ? 'lkz-s' : 'lkz-t'}" x="14" y="${252 + k * 18}" style="${/deadlock/.test(l) ? 'fill:var(--bad);font-weight:800' : ''}">${esc(l)}</text>`);
    return SVG(680, 310, s);
  }

  // ---------- 6. actors ----------
  const ac0 = () => ({ strat: 'one', w: [1, 2, 3].map(i => ({ id: 'w' + i, state: 0, box: [], restarts: 0, life: 1 })), log: ['Click a worker to send it +1.'] });
  function acTick(a) {
    const crashed = [];
    a.w.forEach(w => { const m = w.box.shift(); if (m == null) return; if (m === 'crash') crashed.push(w); else w.state += m; });
    if (crashed.length) { const set = a.strat === 'all' ? a.w : crashed; set.forEach(w => { w.state = 0; w.box = []; w.restarts++; w.life++; }); a.log.unshift(`${crashed.map(w => w.id).join(', ')} crashed: the supervisor restarts ${a.strat === 'all' ? 'ALL workers' : 'just that worker'} (state and mailbox lost)`); }
    else a.log.unshift('each worker handled one message from its own mailbox'); a.log.length = Math.min(a.log.length, 3);
  }
  function acSVG(a) {
    let s = `<rect class="lkz-card act" x="240" y="10" width="200" height="46" rx="10"/><text class="lkz-b" x="340" y="32" text-anchor="middle">supervisor</text><text class="lkz-s" x="340" y="48" text-anchor="middle">strategy: ${a.strat === 'one' ? 'one_for_one' : 'one_for_all'}</text>`;
    a.w.forEach((w, i) => { const x = 20 + i * 220; s += `<path class="lkz-ln" d="M340 56 L${x + 95} 100"/><g data-id="${w.id}"><rect class="lkz-card" x="${x}" y="100" width="190" height="130" rx="12"/><text class="lkz-b" x="${x + 12}" y="124">${w.id}</text><text class="lkz-s" x="${x + 178}" y="124" text-anchor="end">pid #${w.life}</text><text class="lkz-m" x="${x + 12}" y="148">state = ${w.state}</text><text class="lkz-s" x="${x + 12}" y="172">mailbox (click = send +1):</text>`;
      w.box.slice(0, 4).forEach((m, k) => s += `<rect x="${x + 12 + k * 42}" y="182" width="38" height="30" rx="6" fill="${m === 'crash' ? BAD : ACC}"/><text class="lkz-w" x="${x + 31 + k * 42}" y="202" text-anchor="middle">${m === 'crash' ? '☠' : '+' + m}</text>`); if (w.box.length > 4) s += `<text class="lkz-s" x="${x + 182}" y="202" text-anchor="end">+${w.box.length - 4}</text>`; s += `<text class="lkz-s" x="${x + 12}" y="224" style="fill:var(--ink2)">restarts: ${w.restarts}</text></g>`; });
    a.log.forEach((l, k) => s += `<text class="${k ? 'lkz-s' : 'lkz-t'}" x="20" y="${262 + k * 18}">${esc(l)}</text>`);
    return SVG(680, 320, s);
  }

  // ---------- 7. structured concurrency ----------
  function scSim(sc) {
    const T = [['A', 7], ['B', 3], ['C', 9]], rows = T.map(() => []), N = 12; let parentEnd = null, cancelAt = null;
    const bFails = sc.what === 'fail';
    for (let t = 0; t < N; t++) {
      if (parentEnd == null && ((bFails && t === 3) || (!bFails && t === 4))) { parentEnd = t; if (sc.mode === 's') cancelAt = t; }
      T.forEach(([n, len], r) => {
        const done = rows[r].some(x => x === 'ok' || x === 'fail' || x === 'cancel');
        if (done) { rows[r].push(null); return; }
        if (cancelAt != null && t >= cancelAt) { rows[r].push('cancel'); return; }
        if (n === 'B' && bFails && t === 3) { rows[r].push('fail'); return; }
        if (t >= len) { rows[r].push('ok'); return; }
        rows[r].push(parentEnd != null && t >= parentEnd ? 'orphan' : 'run');
      });
    }
    return { T, rows, parentEnd, N };
  }
  const sc0 = () => ({ mode: 's', what: 'fail', t: 12 });
  function scSVG(sc) {
    const S = scSim(sc), cw = 40, x0 = 90; let s = `<text class="lkz-s" x="14" y="22">${sc.mode === 's' ? 'STRUCTURED: the scope owns its children' : 'UNSTRUCTURED: tasks are fire-and-forget'} · time →</text>`;
    const parent = S.parentEnd;
    s += `<text class="lkz-m" x="14" y="56">parent</text><rect class="lkz-slot" x="${x0 - 3}" y="38" width="${S.N * cw + 6}" height="26" rx="6"/><rect x="${x0}" y="41" width="${(parent ?? S.N) * cw}" height="20" rx="3" fill="${PUR}"/>`;
    if (parent != null) s += `<text class="lkz-s" x="${x0 + parent * cw + 6}" y="55" style="fill:var(--bad)">${sc.what === 'fail' ? 'exits with the error' : 'times out'}</text><line x1="${x0 + parent * cw}" x2="${x0 + parent * cw}" y1="30" y2="${100 + 3 * 40}" stroke="var(--ink3)" stroke-dasharray="4 3"/>`;
    S.T.forEach(([n], r) => { const y = 84 + r * 40; s += `<text class="lkz-m" x="14" y="${y + 20}">task ${n}</text><rect class="lkz-slot" x="${x0 - 3}" y="${y}" width="${S.N * cw + 6}" height="28" rx="6"/>`;
      S.rows[r].forEach((c, k) => { if (!c) return; const f = { run: ACC, ok: ACC, fail: BAD, cancel: 'var(--ink3)', orphan: ON }[c]; s += `<rect x="${x0 + k * cw}" y="${y + 3}" width="${cw - 1}" height="22" rx="3" fill="${f}" opacity="${c === 'cancel' ? .45 : 1}"/>${c === 'fail' ? `<text class="lkz-w" x="${x0 + k * cw + 20}" y="${y + 19}" text-anchor="middle">✗</text>` : c === 'cancel' ? `<text class="lkz-s" x="${x0 + k * cw + 20}" y="${y + 19}" text-anchor="middle">stop</text>` : ''}`; }); });
    const orph = S.rows.flat().filter(c => c === 'orphan').length;
    s += `<text class="lkz-b" x="14" y="${100 + 3 * 40 + 24}" style="fill:${orph ? 'var(--bad)' : 'var(--accent)'}">${orph ? `LEAK: ${S.T.filter((_, r) => S.rows[r].includes('orphan')).map(t => t[0]).join(' and ')} keep running after the parent is gone (amber)` : 'No task outlives its parent: everything was cancelled and joined before the scope exited'}</text>`;
    [[ACC, 'running'], [BAD, 'failed'], ['var(--ink3)', 'cancelled'], [ON, 'orphan (running without an owner)']].forEach(([f, t], i) => s += `<rect x="${[14, 110, 200, 320][i]}" y="${100 + 3 * 40 + 42}" width="12" height="12" rx="3" fill="${f}"/><text class="lkz-s" x="${[14, 110, 200, 320][i] + 17}" y="${100 + 3 * 40 + 53}">${t}</text>`);
    return SVG(680, 100 + 3 * 40 + 70, s);
  }

  L.z.ev = { runLoop, EVP };
  Course.register({
    id: 'concurrency',
    state: () => ({ cvp: { cores: 1, io: true }, gil: { io: false, gil: true }, ev: ev0(), as: as0(), ch: ch0(), ac: ac0(), sc: sc0() }),
    steps: [
      {
        title: 'Concurrency is not parallelism', tag: 'Play',
        body: `<p><b>Concurrency</b> is structuring a program as several tasks that can make progress independently. <b>Parallelism</b> is actually running them at the same instant, on several cores.</p>
               <p>Four tasks, with and without waiting on I/O. Change the cores and see what really speeds things up.</p>`,
        note: ['Rob Pike', 'Concurrency is about dealing with lots of things at once; parallelism is about doing lots of things at once. One core can still be concurrent: while one task waits for the disk, another runs.'],
        scene(api) {
          const st = api.st, c = st.cvp, draw = () => { api.svg(cvpSVG(c)); api.refresh(); };
          const o = api.overlay(seg([[1, '1 core'], [2, '2 cores'], [4, '4 cores']], c.cores, 'c') + seg([['io', 'tasks wait on I/O'], ['cpu', 'tasks only compute']], c.io ? 'io' : 'cpu', 'w'), 'bottom');
          bindSeg(o, (k, v) => { if (k === 'c') c.cores = +v; else c.io = v === 'io'; draw(); });
          draw();
        },
        code: () => ({ title: 'Where each idea lives', lines: [C('# concurrency: many tasks in flight'), 'async with TaskGroup() as tg: ...', '', C('# parallelism: many cores busy'), 'with ProcessPoolExecutor() as pool: ...', '', C('# threads can give you either'), C('# (the OS lock lesson: ../os)')], hl: [] }),
        panel: st => { const tasks = st.cvp.io ? IOT() : CPUT(), S = sched(tasks, st.cvp.cores, false); return { title: 'Result', rows: [{ k: 'Finish time', v: S.t + ' ticks', hl: true }, { k: 'Sequential', v: seqTime(tasks) + ' ticks' }, { k: 'Speed-up', v: (seqTime(tasks) / S.t).toFixed(2) + 'x' }], foot: 'Threads and shared memory with locks: see the <a href="../os/index.html#/sync">Locks &amp; Synchronization</a> lesson of the OS course.' }; },
      },
      {
        title: 'Threads and the GIL', tag: 'Play',
        body: `<p>In standard <b>CPython</b>, a <b>global interpreter lock (GIL)</b> lets only one thread run Python bytecode at a time. CPU-bound threads therefore take turns; threads that block on <b>I/O</b> release the GIL, so they overlap.</p>
               <p>Switch between CPU-bound and I/O-bound work, with the GIL on and off.</p>`,
        note: ['Fact', 'Python 3.13 added an optional <b>free-threaded</b> build (PEP 703; experimental in 3.13, officially supported but still optional from 3.14) that runs without the GIL. Default builds still have it. Measure on your own machine and build before relying on it.'],
        scene(api) {
          const st = api.st, g = st.gil, draw = () => { api.svg(gilSVG(g)); api.refresh(); };
          const o = api.overlay(seg([['cpu', 'CPU-bound'], ['io', 'I/O-bound']], g.io ? 'io' : 'cpu', 'w') + seg([['on', 'GIL on'], ['off', 'GIL off']], g.gil ? 'on' : 'off', 'g'), 'bottom');
          bindSeg(o, (k, v) => { if (k === 'w') g.io = v === 'io'; else g.gil = v === 'on'; draw(); });
          draw();
        },
        code: () => ({ title: 'Try it yourself (python3)', lines: ['import threading, time, sys', 'def cpu():', '    n = 0', '    for _ in range(6_000_000): n += 1', 'def io(): time.sleep(0.5)', '', 'sys.getswitchinterval()   # 0.005 s', 'sys._is_gil_enabled()     # 3.13+ only', C('# time two threads running cpu() vs one')], hl: [] }),
        panel: st => { const g = st.gil, tasks = [0, 1].map(() => ({ seg: g.io ? [['cpu', 1], ['io', 8], ['cpu', 1], ['io', 8], ['cpu', 1]] : [['cpu', 10]] })), S = sched(tasks, 2, g.gil); return { title: 'Speed-up from 2 threads', rows: [{ k: 'Mode', v: (g.io ? 'I/O' : 'CPU') + ', GIL ' + (g.gil ? 'on' : 'off') }, { k: 'Speed-up', sub: 'illustrative', v: (seqTime(tasks) / S.t).toFixed(2) + 'x', hl: true }], foot: 'For CPU-bound work in standard CPython use processes (multiprocessing) or native extensions that release the GIL.' }; },
      },
      {
        title: 'The event loop', tag: 'Play',
        body: `<p>JavaScript runs your code on <b>one thread</b> with an <b>event loop</b>. Run the script, then drain every <b>microtask</b> (promise callbacks), then take <b>one timer</b>, drain microtasks again, and repeat.</p>
               <p>Predict the console order of a preset, then press <b>Run all</b>. This is a real mini event loop; edit the program freely.</p>`,
        note: ['Checked', 'The three presets were also run with Node and give exactly the order this simulator produces. Real engines add more queues (I/O, animation frames) that this model leaves out.'],
        scene: evScene,
        code: () => ({ title: 'Event loop, in outline', lines: ['run(main script)', 'drain(microtasks)', 'while timers or events remain:', '    t = next due timer', '    run(t.callback)', '    drain(microtasks)   # promises first!'], hl: [] }),
        panel: st => ({ title: 'Last run', rows: [{ k: 'Console', v: st.ev.res && st.ev.res.out ? st.ev.res.out.length + ' lines' : '-' }, { k: 'Snapshots', v: st.ev.res && st.ev.res.snaps ? st.ev.res.snaps.length : '-' }], foot: 'Rule of thumb: synchronous code, then all microtasks (promise .then, queueMicrotask), then the next timer (setTimeout).' }),
      },
      {
        title: 'async/await and colours', tag: 'Play',
        body: `<p><code>await</code> is a <b>suspension point</b>: the compiler turns an async function into a <b>state machine</b> (a coroutine) whose locals live in a coroutine object (on the heap in Python and JavaScript; a plain value in Rust until you box or spawn it). Each resume continues from the saved state.</p>
               <p>Use the tabs: step the coroutine, then explore the <b>colour of functions</b> problem.</p>`,
        note: ['Same idea elsewhere', 'Python coroutines are driven by <code>send()</code> just like generators; Rust <code>async fn</code> compiles to a state-machine type implementing <code>Future</code>; C# and JavaScript do similar rewrites. "What Color is Your Function?" (Bob Nystrom, 2015) named the viral async problem.'],
        scene(api) {
          const st = api.st, a = st.as;
          const draw = () => { if (a.tab === 'sm') api.svg(asSVG(a)); else api.svg(cgSVG(a.col)); api.refresh(); };
          const build = () => { o.innerHTML = seg([['sm', 'Coroutine state machine'], ['col', 'Function colours']], a.tab, 't') + (a.tab === 'sm' ? `<button class="sbtn pri" data-a="n">${a.i === 0 ? 'Start the coroutine' : 'I/O finished: resume'}</button><button class="sbtn" data-a="r">Reset</button>` : `<button class="sbtn pri" data-a="fix">Make callers async</button><button class="sbtn" data-a="r">Reset</button>`); };
          const o = api.overlay('', 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { a.tab = b.dataset.t; } else if (b.dataset.a === 'n') a.i = Math.min(3, a.i + 1); else if (b.dataset.a === 'fix') { let ch = true; while (ch) { ch = false; cgViol(a.col).forEach(([x]) => { a.col[x] = 'a'; ch = true; }); } } else { a.i = 0; a.col = as0().col; } build(); draw(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g && a.tab === 'col') { a.col[g.dataset.id] = a.col[g.dataset.id] === 'a' ? 's' : 'a'; draw(); } });
          build(); draw();
        },
        code: st => st.as.tab === 'sm' ? { title: 'A coroutine, driven by hand (python3, real)', lines: ['def fetch_total():', '    a = yield "get(1)"', '    b = yield "get(2)"', '    return a + b', '', 'g = fetch_total()', 'g.send(None)   # "get(1)"', 'g.send(10)     # "get(2)"', 'g.send(20)     # StopIteration, value 30', C('# async def / await uses the same machinery')], hl: [[0], [1], [2], [3]][st.as.i].concat(st.as.i ? [5 + st.as.i] : []) } : { title: 'The colour rule', lines: [C('# a sync function cannot await'), 'def handler():', '    data = await load()   # SyntaxError', '', 'async def handler():', '    data = await load()   # ok, but now every', C('# caller must be async (or run a loop)')], hl: [] },
        panel: st => st.as.tab === 'sm' ? { title: 'Coroutine', rows: [{ k: 'State', v: AS[st.as.i].st, hl: true }, { k: 'a', v: AS[st.as.i].loc.a ?? '?' }, { k: 'b', v: AS[st.as.i].loc.b ?? '?' }], foot: 'The locals survive between awaits because the frame is a coroutine object (in Python and JavaScript), not a slice of the machine stack.' } : { title: 'Colours', rows: [{ k: 'Violations', v: cgViol(st.as.col).length, hl: cgViol(st.as.col).length > 0 }, { k: 'Async functions', v: Object.values(st.as.col).filter(x => x === 'a').length }], foot: 'Go (goroutines), Erlang (processes) and Java 21 virtual threads avoid colours by making blocking calls cheap instead.' },
      },
      {
        title: 'Goroutines and channels', tag: 'Play',
        body: `<p>Go runs many cheap <b>goroutines</b> on a few OS threads (an M:N scheduler). They talk over <b>channels</b>: "do not communicate by sharing memory; share memory by communicating".</p>
               <p>Step the producer and consumer yourself. Try capacity 0 (unbuffered), then make the consumer stop early.</p>`,
        note: ['Real output', 'The deadlock message is the real Go runtime message, produced by a producer/consumer program like this one (abridged here) where main waits for a consumer that stopped after 5 of 6 values.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(chSVG(st.ch)); api.refresh(); };
          const o = api.overlay(seg([[0, 'unbuffered'], [1, 'buffer 1'], [3, 'buffer 3']], st.ch.cap, 'c') + seg([[6, 'consumer reads 6'], [5, 'reads only 5']], st.ch.K, 'k') + `<button class="sbtn pri" data-a="P">Step producer</button><button class="sbtn pri" data-a="C">Step consumer</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = st.ch;
            if (b.dataset.c != null) { Object.assign(st.ch, ch0(), { cap: +b.dataset.c, K: c.K }); o.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (b.dataset.k != null) { Object.assign(st.ch, ch0(), { cap: c.cap, K: +b.dataset.k }); o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (b.dataset.a === 'r') Object.assign(st.ch, ch0(), { cap: c.cap, K: c.K }); else chStep(c, b.dataset.a); draw(); });
          draw();
        },
        code: () => ({ title: 'Go', lines: ['ch := make(chan int)        // unbuffered', 'ch2 := make(chan int, 3)     // buffer of 3', 'go func() {                  // new goroutine', '    for i := 1; i <= 6; i++ { ch <- i }', '}()', 'for k := 0; k < 6; k++ { v := <-ch }'], hl: [0, 3, 5] }),
        panel: st => ({ title: 'Channel', rows: [{ k: 'Capacity', v: st.ch.cap }, { k: 'In buffer', v: st.ch.buf.length }, { k: 'Producer', v: st.ch.P.s, hl: st.ch.P.s === 'blocked' }, { k: 'Consumer', v: st.ch.C.s, hl: st.ch.C.s === 'blocked' }], foot: st.ch.dead ? 'The runtime noticed that no goroutine can ever run again.' : 'Unbuffered: a send completes only when a receive takes it (a rendezvous).' }),
      },
      {
        title: 'Actors: let it crash', tag: 'Play',
        body: `<p>In the <b>actor model</b> (Erlang and Elixir), tiny isolated <b>processes</b> own their state and talk only by sending <b>messages</b> to each other's <b>mailboxes</b>. Nothing is shared, so there are no locks.</p>
               <p>"Let it crash": when a worker fails, a <b>supervisor</b> restarts it fresh. Click workers to queue messages, add a poison pill, and tick.</p>`,
        note: ['Fact', 'Erlang/OTP supervisors have restart strategies named one_for_one, one_for_all and rest_for_one. A restarted process starts with fresh state and an empty mailbox.'],
        scene(api) {
          const st = api.st, a = st.ac, draw = () => { api.svg(acSVG(a)); api.refresh(); };
          const o = api.overlay(seg([['one', 'one_for_one'], ['all', 'one_for_all']], a.strat, 's') + `<button class="sbtn pri" data-a="t">Tick: handle a message</button><button class="sbtn" data-a="x">Poison w2</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          bindSeg(o, (k, v) => { a.strat = v; draw(); });
          o.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; if (b.dataset.a === 't') acTick(a); else if (b.dataset.a === 'x') a.w[1].box.push('crash'); else Object.assign(a, ac0(), { strat: a.strat }); draw(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { a.w.find(w => w.id === g.dataset.id).box.push(1); draw(); } });
          draw();
        },
        code: () => ({ title: 'Elixir (OTP)', lines: ['children = [', '  Supervisor.child_spec({Counter, name: :w1}, id: :w1),', '  Supervisor.child_spec({Counter, name: :w2}, id: :w2)  # and :w3', ']', 'Supervisor.start_link(children,', '  strategy: :one_for_one)', C('# send/receive between processes:'), 'send(pid, {:add, 1})'], hl: [5] }),
        panel: st => ({ title: 'Workers', rows: st.ac.w.map(w => ({ k: w.id, sub: 'restarts ' + w.restarts, v: 'state ' + w.state, hl: w.restarts > 0 })), foot: 'Because failure is isolated and restart is cheap, you write the happy path and let the supervisor handle the rest.' }),
      },
      {
        title: 'Structured concurrency', tag: 'Deep dive',
        body: `<p>Spawning a task and forgetting it leaks work: it can outlive the code that owns its resources. <b>Structured concurrency</b> says a task scope may not exit until all its children finish, and an error or cancel in one propagates to its siblings.</p>
               <p>Compare modes and failure causes. Amber bars are tasks running with no owner.</p>`,
        note: ['In practice', 'Trio calls the scope a nursery; Python 3.11 added <code>asyncio.TaskGroup</code>; Kotlin has <code>coroutineScope</code>; in Go, <code>context</code> cancellation plus <code>errgroup</code> give a similar shape. Java 21 made virtual threads final and offers <code>StructuredTaskScope</code> as a preview API.'],
        scene(api) {
          const st = api.st, s = st.sc, draw = () => { api.svg(scSVG(s)); api.refresh(); };
          const o = api.overlay(seg([['s', 'structured scope'], ['u', 'fire and forget']], s.mode, 'm') + seg([['fail', 'task B fails'], ['to', 'parent times out']], s.what, 'w'), 'bottom');
          bindSeg(o, (k, v) => { if (k === 'm') s.mode = v; else s.what = v; draw(); });
          draw();
        },
        code: () => ({ title: 'Python 3.12 TaskGroup (real run)', lines: ['async def main():', '    try:', '        async with asyncio.TaskGroup() as tg:', '            tg.create_task(work("A", 0.3))', '            tg.create_task(work("B", 0.2, True))', '            tg.create_task(work("C", 0.5))', '    except* RuntimeError as eg:', '        print("group failed:", eg.exceptions)', C('# A cancelled'), C('# C cancelled'), C("# group failed: (RuntimeError('B'),)")], hl: [2, 8, 9, 10] }),
        panel: st => { const S = scSim(st.sc), o = S.rows.flat().filter(c => c === 'orphan').length; return { title: 'Outcome', rows: [{ k: 'Mode', v: st.sc.mode === 's' ? 'structured' : 'unstructured' }, { k: 'Orphan ticks', v: o, hl: o > 0 }, { k: 'Cancelled', v: S.rows.filter(r => r.includes('cancel')).length }], foot: 'Cancellation is cooperative in most systems: a task stops at its next await or check point, and must clean up (see the previous lesson on cleanup).' }; },
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Test your model of concurrency.</p>`,
        scene(api) { api.svg(cvpSVG({ cores: 2, io: true })); },
        quiz: [
          { q: 'Two CPU-bound threads in standard CPython (GIL on) will usually...', o: ['Run twice as fast', 'Take turns, with little or no speed-up', 'Deadlock', 'Use two cores fully'], a: 1, why: 'Only one thread executes Python bytecode at a time. I/O-bound threads do overlap.' },
          { q: 'In JavaScript, what runs first after the synchronous script ends?', o: ['The next setTimeout callback', 'All pending promise (microtask) callbacks', 'Nothing until a click', 'The longest timer'], a: 1, why: 'Microtasks are drained before the loop takes the next timer.' },
          { q: 'What does structured concurrency guarantee?', o: ['No task ever fails', 'A scope does not exit until its child tasks have finished or been cancelled', 'Tasks run in order', 'Threads are never used'], a: 1, why: 'Child tasks cannot outlive the scope that owns them, so work is never leaked.' },
        ],
      },
    ],
  });
})();
