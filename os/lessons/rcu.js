// OS course · Lock-Free & RCU
(() => {
  // Shared helpers for the "Kernel Internals" unit. Every lesson in the unit carries this guarded copy,
  // because load order is not guaranteed.
  window.OSKI = window.OSKI || (() => {
    if (!document.getElementById('ki-css')) {
      const css = document.createElement('style'); css.id = 'ki-css';
      css.textContent = `svg .ki-t{fill:var(--ink);font:600 12px var(--sans)} svg .ki-b{fill:var(--ink);font:800 14px var(--sans)} svg .ki-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .ki-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ki-m{fill:var(--ink);font:700 12px var(--mono)} svg .ki-w{fill:#fff;font:700 12px var(--mono)} svg .ki-wb{fill:#fff;font:800 14px var(--sans)}
        svg .ki-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ki-r.alt{fill:var(--panel2)} svg .ki-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .ki-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .ki-r.full{fill:var(--accent);stroke:var(--accent)} svg .ki-r.hot{fill:var(--on);stroke:var(--on)}
        svg .ki-r.bad{fill:var(--bad);stroke:var(--bad)} svg .ki-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .ki-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .ki-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .ki-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .ki-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .ki-r.term{fill:#1b1d22;stroke:#30333a}
        svg .ki-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .ki-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .ki-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .ki-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .ki-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .ki-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .ki-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:ki-flow .5s linear infinite}
        svg .ki-l.acc{stroke:var(--accent);stroke-width:2.5} svg .ki-l.bad{stroke:var(--bad);stroke-width:2.5} svg .ki-l.thin{stroke-width:1;stroke:var(--line)} svg .ki-l.dash{stroke-dasharray:5 4}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .ki-r{stroke:var(--accent);stroke-width:2.5}
        a.ki-a{color:var(--accent);font-weight:700}
        svg .ki-pop{animation:ki-pop .35s ease-out} @keyframes ki-pop{from{opacity:0}}
        @keyframes ki-flow{to{stroke-dashoffset:-14}} @keyframes ki-blink{50%{opacity:.2}} svg .ki-blink{animation:ki-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="ki-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="ki-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="ki-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="ki-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'ki-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="ki-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="ki-l ${c}" d="${d}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : 'ki-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'ki-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="ki-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="ki-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned signed short return if else while for do break continue sizeof size_t ssize_t loff_t ' +
      'u8 u16 u32 u64 bool true false NULL __init __exit __user __rcu goto switch case default typedef enum union extern inline volatile _Atomic SEC').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      const re = lang === 'sh'
        ? /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g
        : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|([A-Za-z_]\w*)|([\s\S])/g;
      while ((m = re.exec(line))) {
        if (lang === 'sh') {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        } else {
          if (m[1]) out += /^\s*#/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="n">${m[3]}</span>`;
          else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
          else out += esc(m[5]);
        }
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = t => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    return { SVG, R, T, L, P, esc, fmt, term, code, hlLine, over, every, anim, onId, ease };
  })();
})();
(() => {
  const { SVG, R, T, L, P, esc, fmt, term, code, over, every, anim, onId, ease } = window.OSKI;
  const W = 690;

  // ---------- step 1: Universal Scalability Law ----------
  const USL = { spin: [0.05, 0.0015, 'global spinlock'], rw: [0.01, 0.0008, 'reader-writer lock'], rcu: [0, 0, 'RCU readers'] };
  const usl = (k, n) => { const [s, c] = USL[k]; return n / (1 + s * (n - 1) + c * n * (n - 1)); };

  // ---------- step 3/4: a tiny heap of stack nodes ----------
  const ADDR = i => '0x' + (0x1000 * (i + 1)).toString(16);

  // ---------- step 5: RCU simulation ----------
  function rcuInit() {
    return { tick: 0, gp: 1, vers: [{ id: 1, a: 10, freed: false }], cpus: [0, 1, 2].map(i => ({ cs: false, ver: null, rem: 3 + i * 4 })), w: { ph: 'idle', t: 0, nv: null, old: null, wait: [] }, hist: [], slow: false, frees: 0, updates: 0 };
  }
  function rcuTick(r) {
    r.tick++;
    r.cpus.forEach((c, i) => {
      c.rem--;
      if (c.rem > 0) return;
      if (c.cs) { c.cs = false; c.ver = null; c.rem = 3 + (Math.random() * 6 | 0); r.w.wait = r.w.wait.filter(x => x !== i); }
      else { c.cs = true; c.ver = r.gp; c.rem = (r.slow && i === 1) ? 90 : 8 + (Math.random() * 12 | 0); }
    });
    const w = r.w; w.t++;
    if (w.ph === 'copy' && w.t > 8) { w.ph = 'update'; w.t = 0; r.vers.find(v => v.id === w.nv).a += 1; }
    else if (w.ph === 'update' && w.t > 6) { w.ph = 'publish'; w.t = 0; w.old = r.gp; r.gp = w.nv; w.wait = r.cpus.map((c, i) => c.cs ? i : -1).filter(i => i >= 0); }
    else if (w.ph === 'publish' && w.t > 3) { w.ph = 'gp'; w.t = 0; }
    else if (w.ph === 'gp' && !w.wait.length) { w.ph = 'free'; w.t = 0; }
    else if (w.ph === 'free' && w.t > 6) { const o = r.vers.find(v => v.id === w.old); if (o) o.freed = true; r.frees++; w.ph = 'idle'; w.t = 0; }
    r.vers = r.vers.filter(v => !v.freed || r.tick - (v.ft || (v.ft = r.tick)) < 14);
    r.hist.push({ c: r.cpus.map(c => c.cs ? c.ver : null), g: w.ph === 'gp' || w.ph === 'publish', p: w.ph === 'publish' && w.t === 0, f: w.ph === 'free' && w.t === 0 });
    if (r.hist.length > 110) r.hist.shift();
  }

  // ---------- step 6: reclamation schemes ----------
  function recInit() { return { t: 0, stall: false, g: { rcu: 0, ebr: 0, hp: 0 }, h: { rcu: [], ebr: [], hp: [] }, pend: { rcu: [], ebr: [] } }; }
  function recTick(m) {
    m.t++;
    // every tick 2 nodes are retired by writers
    ['rcu', 'ebr'].forEach(k => { m.g[k] += 2; });
    m.g.hp += 2;
    // grace period / epoch: completes every 6 (rcu) or 4 (ebr) ticks unless a reader is stalled
    if (!m.stall && m.t % 6 === 0) m.g.rcu = Math.min(m.g.rcu, 4);
    if (!m.stall && m.t % 4 === 0) m.g.ebr = Math.min(m.g.ebr, 3);
    // hazard pointers: scan every 8 retirements; only nodes named in a hazard slot survive
    if (m.g.hp >= 10) m.g.hp = 2 + (m.stall ? 1 : 0);
    ['rcu', 'ebr', 'hp'].forEach(k => { m.h[k].push(m.g[k]); if (m.h[k].length > 120) m.h[k].shift(); });
  }

  Course.register({
    id: 'rcu',
    state: () => ({
      sc: { mode: 'spin', n: 16 },
      cas: { x: 5, A: { pc: 0, old: null, msg: 'ready' }, B: { pc: 0, old: null, msg: 'ready' }, ok: 0, fail: 0, last: null, log: [] },
      ts: null,
      aba: { i: 0, tag: false },
      r: null,
      rec: null,
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why locks hurt at scale', tag: 'Play',
        body: `<p>A <a class="ki-a" href="#/sync">lock</a> lets one CPU in at a time. Worse, the lock word itself is a <b>cache line</b> that bounces between cores on every acquire, even for a reader-writer lock where readers only bump a counter. Add cores and throughput <i>falls</i>.</p>
               <p>Slide the core count and compare.</p>`,
        note: ['The model', 'Curves use Gunther\'s Universal Scalability Law: speedup = N / (1 + σ(N−1) + κN(N−1)). σ is contention (waiting), κ is coherency (cache lines moving between cores).'],
        scene(api) {
          const st = api.st, sc = st.sc; let hold = 0, tk = 0;
          const draw = () => {
            tk++;
            const n = sc.n, cols = 8, rows = Math.ceil(n / cols);
            if (tk % 3 === 0) hold = Math.random() * n | 0;
            let s = T(20, 22, `${n} cores`, 'ki-b', 'start') + T(320, 22, sc.mode === 'rcu' ? 'every core reads at once' : 'one holder; the lock\'s cache line hops to it', 'ki-s', 'end');
            for (let i = 0; i < n; i++) {
              const x = 20 + (i % cols) * 38, y = 34 + Math.floor(i / cols) * 34, on = sc.mode === 'rcu' || i === hold;
              s += R(x, y, 32, 28, on ? 'hot' : 'alt', 5) + (sc.mode !== 'rcu' && i === hold ? `<circle cx="${x + 16}" cy="${y + 14}" r="5" style="fill:var(--bad)"/>` : '');
            }
            // graph
            const gx = 360, gy = 34, gw = 310, gh = 280, X = v => gx + (v - 1) / 63 * gw, Y = v => gy + gh - v / 64 * gh;
            s += R(gx, gy, gw, gh, '', 6);
            [0, 16, 32, 48, 64].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v + '×', 'ki-s', 'end'));
            [1, 16, 32, 48, 64].forEach(v => s += T(X(v), gy + gh + 16, v, 'ki-s'));
            s += T(gx + gw / 2, gy + gh + 32, 'cores →   (y: throughput vs 1 core)', 'ki-s');
            Object.keys(USL).forEach(k => {
              const pts = []; for (let v = 1; v <= 64; v++) pts.push(`${X(v)},${Y(usl(k, v))}`);
              const col = k === 'spin' ? 'var(--bad)' : k === 'rw' ? 'var(--on)' : 'var(--accent)';
              s += `<polyline points="${pts.join(' ')}" style="fill:none;stroke:${col};stroke-width:${sc.mode === k ? 3.5 : 1.8};opacity:${sc.mode === k ? 1 : 0.5}"/>`;
            });
            s += T(X(60), Y(usl('rcu', 60)) + 18, 'RCU', 'ki-b', 'end', 'style="fill:var(--accent)"') + T(X(60), Y(usl('rw', 60)) - 8, 'rwlock', 'ki-b', 'end', 'style="fill:var(--on)"') + T(X(60), Y(usl('spin', 60)) - 8, 'spinlock', 'ki-b', 'end', 'style="fill:var(--bad)"');
            s += L(X(n), gy, X(n), gy + gh, 'acc') + `<circle cx="${X(n)}" cy="${Y(usl(sc.mode, n))}" r="7" style="fill:var(--on);stroke:var(--panel);stroke-width:2"/>`;
            const sp = usl(sc.mode, n);
            s += R(20, 330, 320, 70, sc.mode === 'rcu' ? 'acc' : sp < n / 4 ? 'badsoft' : 'alt', 12) + T(180, 358, `${USL[sc.mode][2]} on ${n} cores`, 'ki-t') + T(180, 386, `${sp.toFixed(1)}× the work of one core`, 'ki-h');
            api.svg(SVG(W, 480, s));
          };
          every(api, draw, 160);
          const o = over(api, Object.entries(USL).map(([k, v]) => `<button class="sbtn ${sc.mode === k ? 'pri' : ''}" data-m="${k}">${v[2]}</button>`).join('') + `<span class="slider">cores <input type="range" min="1" max="64" value="${sc.n}" id="rc-n"> <b id="rc-nv">${sc.n}</b></span>`);
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sc.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          o.querySelector('#rc-n').oninput = e => { sc.n = +e.target.value; o.querySelector('#rc-nv').textContent = sc.n; draw(); api.refresh(); };
          draw();
        },
        code: st => st.sc.mode === 'rcu'
          ? code('Read side: RCU', ['rcu_read_lock();        // no shared write', 'p = rcu_dereference(gp);', 'val = p->a;', 'rcu_read_unlock();', '', '// non-preemptible kernels: these two', '// calls compile to NOTHING at all.', '// No cache line is written, so cores', '// never fight over one.'], [0, 1, 2, 3])
          : st.sc.mode === 'rw'
            ? code('Read side: rwlock', ['read_lock(&lock);   // atomic add on a', '                    // shared counter', 'val = gp->a;', 'read_unlock(&lock); // atomic sub', '', '// Readers never wait for each other,', '// but each one WRITES the lock word:', '// its cache line moves to every core.'], [0, 3])
            : code('Read side: spinlock', ['spin_lock(&lock);   // lock cmpxchg', 'val = gp->a;', 'spin_unlock(&lock);', '', '// Only one CPU inside at a time, and', '// the lock word bounces between', '// caches on every acquire.'], [0, 2]),
        panel: st => ({ title: 'Speedup at ' + st.sc.n + ' cores', rows: Object.entries(USL).map(([k, v]) => ({ k: v[2], v: usl(k, st.sc.n).toFixed(1) + '×', hl: st.sc.mode === k })), foot: 'Parameters are illustrative; the shape is what real benchmarks of shared locks show.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Compare-and-swap', tag: 'Play',
        body: `<p>Lock-free code is built on one atomic instruction: <b>compare-and-swap</b>. <code>CAS(&amp;x, old, new)</code> writes <code>new</code> only if <code>x</code> still equals <code>old</code>, all in one indivisible step, and reports whether it worked. If another thread got there first, you <b>retry</b> with the fresh value.</p>
               <p>Interleave the two threads by hand.</p>`,
        note: ['On x86', '<code>lock cmpxchg</code> is CAS. ARM uses a load-linked / store-conditional pair (<code>ldxr</code>/<code>stxr</code>), or the single <code>cas</code> instruction added in ARMv8.1.'],
        scene(api) {
          const st = api.st, c = st.cas; let flash = 0, fcol = '';
          const step = who => {
            const t = c[who], other = who === 'A' ? 'B' : 'A';
            if (t.pc === 0) { t.old = c.x; t.pc = 1; t.msg = `old = x  (${t.old})`; c.log.push(`${who}: load x → ${t.old}`); }
            else {
              if (c.x === t.old) { c.x = t.old + 1; t.msg = `CAS(x, ${t.old}, ${t.old + 1}) ✓`; c.ok++; t.pc = 0; c.log.push(`${who}: CAS(${t.old}→${t.old + 1}) succeeded`); flash = performance.now(); fcol = 'ok'; }
              else { c.log.push(`${who}: CAS expected ${t.old}, found ${c.x}: failed`); t.msg = `CAS failed: x is ${c.x}, retry`; t.old = c.x; c.fail++; flash = performance.now(); fcol = 'bad'; if (c.fail === 1) api.toast('Nothing was lost: the CAS just told ' + who + ' to try again'); }
            }
            c.last = who; c.log = c.log.slice(-5); draw(); api.refresh();
          };
          const draw = () => {
            const fl = performance.now() - flash < 500;
            let s = '';
            const card = (who, x) => {
              const t = c[who], hot = c.last === who;
              let o = R(x, 30, 200, 190, hot ? 'on' : '', 14) + T(x + 100, 58, 'thread ' + who, 'ki-h');
              o += T(x + 20, 92, 'old', 'ki-s', 'start') + R(x + 70, 76, 110, 28, 'alt', 6) + T(x + 125, 95, t.old == null ? '—' : t.old, 'ki-m');
              o += T(x + 20, 128, 'new', 'ki-s', 'start') + R(x + 70, 112, 110, 28, 'alt', 6) + T(x + 125, 131, t.old == null ? '—' : t.old + 1, 'ki-m');
              o += T(x + 100, 168, t.pc === 0 ? 'next: load x' : 'next: CAS', 'ki-t') + T(x + 100, 196, esc(t.msg), 'ki-s', 'middle', 'style="fill:var(--ink)"');
              return o;
            };
            s += card('A', 20) + card('B', 470);
            s += R(270, 70, 150, 110, fl ? (fcol === 'ok' ? 'full' : 'bad') : 'dark', 16) + T(345, 100, 'shared x', 'ki-wb') + T(345, 152, c.x, 'ki-wb', 'middle', 'style="font-size:40px"');
            s += L(220, 125, 270, 125, c.last === 'A' ? 'live' : '', '') + L(420, 125, 470, 125, c.last === 'B' ? 'live' : '', '');
            s += T(345, 210, `${c.ok} increments · ${c.fail} retries`, 'ki-b');
            s += term(20, 236, 650, 140, c.log.length ? c.log : [['# try: load A, load B, CAS B, CAS A', 'ki-tc']], 'what happened');
            api.svg(SVG(W, 390, s));
          };
          const o = over(api, `<button class="sbtn pri" data-w="A">Step A</button><button class="sbtn pri" data-w="B">Step B</button><button class="sbtn" data-w="r">Reset</button>`);
          o.addEventListener('click', e => { const w = e.target.closest('button')?.dataset.w; if (!w) return; if (w === 'r') { Object.assign(c, { x: 5, A: { pc: 0, old: null, msg: 'ready' }, B: { pc: 0, old: null, msg: 'ready' }, ok: 0, fail: 0, last: null, log: [] }); draw(); api.refresh(); } else step(w); });
          every(api, draw, 250); draw();
        },
        code: st => { const t = st.cas.last ? st.cas[st.cas.last] : null; return code('atomic increment, lock-free', ['_Atomic int x;', '', 'void inc(void)', '{', '    int old = atomic_load(&x);', '    while (!atomic_compare_exchange_weak(', '               &x, &old, old + 1))', '        ;  // failed: old = current x', '}', '', '// x86-64 compiles the CAS to:', '//   lock cmpxchg [x], edx', '// if [x] == eax: [x] = edx, ZF = 1', '// else:         eax = [x],  ZF = 0'], !t ? [] : t.pc === 1 && t.msg.startsWith('old') ? [4] : t.msg.includes('failed') ? [7] : [5, 6]); },
        panel: st => ({ title: 'CAS', rows: [{ k: 'x', v: st.cas.x, hl: true }, { k: 'Successful CAS', v: st.cas.ok }, { k: 'Failed CAS (retried)', v: st.cas.fail }, { k: 'Lost updates', v: 0 }], foot: 'x always equals 5 + successful increments: no update is ever lost, and nobody ever waits holding a lock.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'A lock-free stack', tag: 'Play',
        body: `<p>The <b>Treiber stack</b> (1986) needs no lock. <b>Push</b>: make a node, point it at the current top, then CAS <code>top</code> from that old value to the node. <b>Pop</b>: read top, read its next, CAS <code>top</code> from the node to next. If the CAS fails, someone changed <code>top</code>: start again.</p>
               <p>Thread A pushes, thread B pops. Interleave them.</p>`,
        note: ['Progress', 'Lock-free means some thread always makes progress: a CAS only fails because another one succeeded. A thread that is paused can never block the others, unlike a thread paused while holding a lock.'],
        scene(api) {
          const st = api.st;
          const TS0 = () => ({ nodes: [{ v: 30, next: 1 }, { v: 20, next: 2 }, { v: 10, next: null }], top: 0, A: { pc: 0, n: null, seen: null, msg: 'idle' }, B: { pc: 0, t: null, next: null, msg: 'idle' }, nextV: 40, log: [], fails: 0, popped: [] });
          if (!st.ts) st.ts = TS0();
          const s0 = st.ts;
          const stepA = () => {
            const a = s0.A;
            if (a.pc === 0) { s0.nodes.push({ v: s0.nextV, next: null }); a.n = s0.nodes.length - 1; s0.nextV += 10; a.pc = 1; a.msg = `n = new node(${s0.nodes[a.n].v})`; }
            else if (a.pc === 1) { a.seen = s0.top; s0.nodes[a.n].next = s0.top; a.pc = 2; a.msg = `n->next = top (${a.seen == null ? 'NULL' : s0.nodes[a.seen].v})`; }
            else { if (s0.top === a.seen) { s0.top = a.n; a.msg = `CAS(top, ${a.seen == null ? 'NULL' : s0.nodes[a.seen].v}, ${s0.nodes[a.n].v}) ✓ pushed`; a.pc = 0; } else { a.msg = 'CAS failed: top moved, retry'; a.pc = 1; s0.fails++; api.toast('A\'s CAS failed: B changed top in between'); } }
            s0.log.push('A: ' + a.msg); s0.log = s0.log.slice(-4);
          };
          const stepB = () => {
            const b = s0.B;
            if (b.pc === 0) { b.t = s0.top; if (b.t == null) { b.msg = 'top is NULL: empty'; } else { b.pc = 1; b.msg = `t = top (${s0.nodes[b.t].v})`; } }
            else if (b.pc === 1) { b.next = s0.nodes[b.t].next; b.pc = 2; b.msg = `next = t->next (${b.next == null ? 'NULL' : s0.nodes[b.next].v})`; }
            else { if (s0.top === b.t) { s0.top = b.next; b.msg = `CAS(top, ${s0.nodes[b.t].v}, ${b.next == null ? 'NULL' : s0.nodes[b.next].v}) ✓ popped ${s0.nodes[b.t].v}`; s0.popped.push(b.t); b.pc = 0; } else { b.msg = 'CAS failed: top moved, retry'; b.pc = 0; s0.fails++; api.toast('B\'s CAS failed: A pushed in between'); } }
            s0.log.push('B: ' + b.msg); s0.log = s0.log.slice(-4);
          };
          const draw = () => {
            let s = '';
            // stack chain from top
            const chain = []; let p = s0.top, guard = 0; while (p != null && guard++ < 12) { chain.push(p); p = s0.nodes[p].next; }
            s += T(345, 22, 'shared stack', 'ki-s');
            s += R(300, 34, 90, 30, 'dark', 8) + T(345, 54, 'top', 'ki-wb');
            chain.forEach((id, i) => { const y = 84 + i * 46; s += L(345, y - 20, 345, y, '', 'marker-end="url(#ki-ar)"') + R(295, y, 100, 34, s0.A.n === id && s0.A.pc ? 'on' : s0.B.t === id && s0.B.pc ? 'acc' : '', 8) + T(345, y + 22, s0.nodes[id].v, 'ki-b'); });
            if (!chain.length) s += T(345, 98, 'NULL (empty)', 'ki-s');
            // A's private node (pushed but not yet visible)
            const a = s0.A, b = s0.B;
            const card = (x, who, lines, pc, ops) => {
              let o = R(x, 34, 220, 210, '', 14) + T(x + 110, 60, who, 'ki-h');
              ops.forEach((op, i) => o += R(x + 14, 76 + i * 34, 192, 28, pc === i ? 'hot' : 'alt', 6) + T(x + 24, 95 + i * 34, op, 'ki-m', 'start', 'style="font-size:11.5px"'));
              o += T(x + 110, 196, esc(lines), 'ki-s', 'middle', 'style="fill:var(--ink)"');
              return o;
            };
            s += card(20, 'A: push', a.msg, a.pc, ['n = new node(v)', 'n->next = top', 'CAS(top, n->next, n)']);
            s += card(450, 'B: pop', b.msg, b.pc, ['t = top', 'next = t->next', 'CAS(top, t, next)']);
            if (a.pc >= 1 && a.n != null) { s += R(140, 214, 100, 34, 'on', 8) + T(190, 236, 'n = ' + s0.nodes[a.n].v, 'ki-b'); if (a.pc === 2) s += P(`M240 231 C 270 231, 270 ${a.seen == null ? 98 : 101 + chain.indexOf(a.seen) * 46}, 295 ${a.seen == null ? 98 : 101 + chain.indexOf(a.seen) * 46}`, 'acc dash', 'marker-end="url(#ki-ara)"'); }
            s += term(20, 300, 650, 96, s0.log.length ? s0.log : [['# e.g. Step A twice, Step B three times, then Step A', 'ki-tc']], null);
            api.svg(SVG(W, 410, s));
          };
          const o = over(api, `<button class="sbtn pri" data-w="A">Step A (push)</button><button class="sbtn pri" data-w="B">Step B (pop)</button><button class="sbtn" data-w="r">Reset</button>`);
          o.addEventListener('click', e => { const w = e.target.closest('button')?.dataset.w; if (!w) return; if (w === 'A') stepA(); if (w === 'B') stepB(); if (w === 'r') Object.assign(s0, TS0()); draw(); api.refresh(); });
          draw();
        },
        code: st => { const t = st.ts || { A: { pc: 0 }, B: { pc: 0 } }; return code('Treiber stack (C11 atomics)', ['void push(struct node *n)', '{', '    n->next = atomic_load(&top);', '    while (!atomic_compare_exchange_weak(', '               &top, &n->next, n))', '        ;   // n->next = new top, retry', '}', '', 'struct node *pop(void)', '{', '    struct node *t = atomic_load(&top);', '    while (t && !atomic_compare_exchange_weak(', '               &top, &t, t->next))', '        ;   // t = new top, retry', '    return t;   // ...but when to free t?', '}'], [t.A.pc === 2 ? 3 : 2, t.B.pc === 2 ? 11 : 10]); },
        panel: st => { const s0 = st.ts; return s0 ? { title: 'Stack', rows: [{ k: 'Depth', v: (() => { let n = 0, p = s0.top; while (p != null && n < 20) { n++; p = s0.nodes[p].next; } return n; })() }, { k: 'Failed CAS', v: s0.fails, hl: s0.fails > 0 }, { k: 'Popped', v: s0.popped.map(i => s0.nodes[i].v).join(', ') || '—' }], foot: 'Notice pop() returns the node but never frees it. That is the hard part: next step.' } : { title: 'Stack', rows: [] }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The ABA problem', tag: 'Play',
        body: `<p>CAS compares <i>addresses</i>, not history. Thread 1 reads top = <b>A</b> and is paused. Meanwhile thread 2 pops A, pops B, frees B, and pushes A back (the allocator reused the address). Thread 1 wakes, sees top is still A, and its CAS <b>succeeds</b>, installing a pointer to freed B.</p>
               <p>Step through it, then turn on the tag counter.</p>`,
        note: ['Fixes', 'Pair the pointer with a counter that changes on every update (x86-64 <code>cmpxchg16b</code> swaps 16 bytes at once), or make sure memory isn\'t reused while anyone might hold it: that is exactly what RCU and hazard pointers do.'],
        scene(api) {
          const st = api.st, ab = st.aba;
          const SCRIPT = [
            { who: 0, t: 'start: top → A → B → C' },
            { who: 1, t: 'T1 pop: t = top (A)' },
            { who: 1, t: 'T1: next = t->next (B)  …then T1 is preempted' },
            { who: 2, t: 'T2 pop → A   (top → B)' },
            { who: 2, t: 'T2 pop → B, and free(B)   (top → C)' },
            { who: 2, t: 'T2 push(A): malloc reused A\'s address   (top → A → C)' },
            { who: 1, t: '' },
            { who: 1, t: '' },
          ];
          // derive the world at step i
          const world = i => {
            const w = { top: 'A', next: { A: 'B', B: 'C', C: null }, freed: {}, tag: 0, t1: {}, res: null };
            if (i >= 1) { w.t1.t = 'A'; w.t1.tag = 0; }
            if (i >= 2) w.t1.next = 'B';
            if (i >= 3) { w.top = 'B'; w.tag++; }
            if (i >= 4) { w.top = 'C'; w.freed.B = true; w.tag++; }
            if (i >= 5) { w.top = 'A'; w.next.A = 'C'; w.tag++; }
            if (i >= 6) {
              const okCas = ab.tag ? (w.top === w.t1.t && w.tag === w.t1.tag) : w.top === w.t1.t;
              if (okCas) { w.top = w.t1.next; w.res = 'bad'; }
              else { w.res = 'retry'; }
            }
            if (i >= 7 && w.res === 'retry') { w.t1 = { t: 'A', tag: w.tag, next: 'C' }; w.top = 'C'; w.tag++; w.res = 'good'; }
            return w;
          };
          const draw = () => {
            const w = world(ab.i);
            let s = '';
            // memory: three nodes at fixed addresses
            const pos = { A: [240, 70], B: [380, 70], C: [520, 70] };
            s += T(20, 26, 'heap', 'ki-s', 'start');
            Object.entries(pos).forEach(([k, [x, y]]) => {
              const fr = w.freed[k];
              s += R(x, y, 110, 60, fr ? 'badsoft' : (w.top === k ? 'on' : ''), 10) + T(x + 55, y + 26, k + (fr ? ' (freed!)' : ''), fr ? 'ki-b' : 'ki-b', 'middle', fr ? 'style="fill:var(--bad)"' : '') + T(x + 55, y + 46, ADDR('ABC'.indexOf(k)), 'ki-s');
              const nx = w.next[k]; if (nx && !fr) { const [x2] = pos[nx]; s += P(x2 > x ? `M${x + 110} ${y + 30} L${x2} ${y + 30}` : `M${x + 55} ${y + 60} C ${x + 55} ${y + 100}, ${x2 + 55} ${y + 100}, ${x2 + 55} ${y + 62}`, '', 'marker-end="url(#ki-ar)"'); }
            });
            // top pointer
            s += R(40, 70, 130, 60, 'dark', 10) + T(105, 96, 'top', 'ki-wb') + T(105, 116, ab.tag ? `${w.top || 'NULL'} · tag ${w.tag}` : (w.top || 'NULL'), 'ki-w');
            if (w.top) { const [tx] = pos[w.top]; s += P(`M170 100 C 190 100, ${tx - 30} ${w.top === 'A' ? 100 : 150}, ${tx} ${w.top === 'A' ? 100 : 128}`, w.res === 'bad' ? 'bad' : 'acc', `marker-end="url(#${w.res === 'bad' ? 'ki-ar' : 'ki-ara'})"`); }
            // T1's saved view
            s += R(40, 180, 300, 96, ab.i === 2 || ab.i >= 6 ? 'on' : 'alt', 12) + T(56, 204, 'T1 (paused between reads and CAS)', 'ki-b', 'start', 'style="font-size:12.5px"');
            s += T(56, 230, 't    = ' + (w.t1.t ? w.t1.t + (ab.tag ? ` (tag ${w.t1.tag})` : '') : '—'), 'ki-m', 'start') + T(56, 254, 'next = ' + (w.t1.next || '—'), 'ki-m', 'start');
            s += R(360, 180, 290, 96, ab.i >= 3 && ab.i <= 5 ? 'on' : 'alt', 12) + T(376, 204, 'T2 (runs while T1 sleeps)', 'ki-b', 'start', 'style="font-size:12.5px"');
            s += T(376, 232, ab.i >= 3 ? 'pop A' + (ab.i >= 4 ? ', pop B, free(B)' : '') : '—', 'ki-m', 'start') + T(376, 256, ab.i >= 5 ? 'push(A)  ← same address' : '', 'ki-m', 'start');
            // caption
            const cap = ab.i === 6 ? (w.res === 'bad' ? 'T1: CAS(top, A, B) SUCCEEDS: top still "looks" like A' : `T1: CAS(top, A·tag0, B) FAILS: tag is now ${w.tag - 0}`) : ab.i === 7 ? (w.res === 'bad' ? 'top → freed B. C is lost, and B\'s memory will be reused: corruption' : 'T1 retries with fresh values: t = A, next = C → top → C. Correct.') : SCRIPT[ab.i].t;
            s += R(20, 300, 650, 56, ab.i >= 6 ? (w.res === 'bad' ? 'bad' : 'full') : 'dark', 12) + T(36, 322, `${ab.i + 1}/8`, 'ki-w', 'start') + T(345, 336, esc(cap), 'ki-wb', 'middle', 'style="font-size:13px"');
            api.svg(SVG(W, 370, s));
          };
          const o = over(api, `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Next ▶</button><button class="sbtn" data-a="r">Restart</button><button class="sbtn ${ab.tag ? 'pri' : ''}" data-a="t">${ab.tag ? '☑' : '☐'} tag counter</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 'n') { ab.i = Math.min(7, ab.i + 1); if (ab.i === 6) api.toast(ab.tag ? 'Tag mismatch: the CAS refuses' : 'ABA: same address, different history'); }
            if (a === 'b') ab.i = Math.max(0, ab.i - 1);
            if (a === 'r') ab.i = 0;
            if (a === 't') { ab.tag = !ab.tag; b.textContent = (ab.tag ? '☑' : '☐') + ' tag counter'; b.classList.toggle('pri', ab.tag); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code(st.aba.tag ? 'Fix: a tagged pointer' : 'pop(), with the ABA window', st.aba.tag
          ? ['struct tagged {', '    struct node *p;', '    uintptr_t   tag;  // +1 on every change', '};', '_Atomic struct tagged top;  // 16 bytes', '', 'old = atomic_load(&top);', 'new.p   = old.p->next;', 'new.tag = old.tag + 1;', '// x86-64: lock cmpxchg16b', 'atomic_compare_exchange_strong(', '    &top, &old, new);  // A·0 != A·3']
          : ['struct node *pop(void)', '{', '    struct node *t, *next;', '    do {', '        t = atomic_load(&top);   // A', '        if (!t) return NULL;', '        next = t->next;          // B', '        /* T1 is preempted HERE */', '    } while (!atomic_compare_exchange_weak(', '                 &top, &t, next));', '    return t;', '}'], st.aba.tag ? (st.aba.i >= 6 ? [10, 11] : [6, 7, 8]) : (st.aba.i === 1 ? [4] : st.aba.i === 2 ? [6, 7] : st.aba.i >= 6 ? [8, 9] : [])),
        panel: st => ({ title: 'ABA', rows: [{ k: 'Step', v: `${st.aba.i + 1} / 8` }, { k: 'Tag counter', v: st.aba.tag ? 'on' : 'off' }, { k: 'Outcome', v: st.aba.i < 6 ? '…' : st.aba.tag ? 'safe retry' : 'corrupted', hl: st.aba.i >= 6 }], foot: 'The root cause: a node was freed and reused while another thread still held a pointer to it.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'RCU: readers never wait', tag: 'Play',
        body: `<p><b>Read-Copy-Update</b> is how Linux shares read-mostly data. Readers just follow a pointer, with no lock and no shared write. A writer <b>copies</b> the object, <b>updates</b> the copy, and <b>publishes</b> it with one pointer store. The old version can't be freed yet: it waits a <b>grace period</b>, until every reader that might still see it has finished.</p>`,
        note: ['In the kernel', 'RCU protects routing tables, the dentry cache, the module list, process lists and thousands more structures. Paul McKenney led its development; it entered Linux in 2002 (2.5.43).'],
        scene(api) {
          const st = api.st; if (!st.r) st.r = rcuInit(); const r = st.r;
          const COLS = ['var(--accent)', 'var(--on)', '#9b7bd8', '#4aa3df', '#e07b9b'];
          const vc = id => COLS[(id - 1) % COLS.length];
          const draw = () => {
            let s = '';
            // the pointer + versions
            s += R(20, 20, 90, 44, 'dark', 10) + T(65, 40, 'gp', 'ki-wb') + T(65, 56, 'pointer', 'ki-w', 'middle', 'style="font-size:10px"');
            const live = r.vers;
            live.forEach((v, i) => {
              const x = 170 + i * 128, cur = v.id === r.gp, old = !cur && !v.freed, priv = r.w.nv === v.id && (r.w.ph === 'copy' || r.w.ph === 'update');
              s += `<g class="${v.freed ? '' : ''}" style="opacity:${v.freed ? 0.35 : 1}">` + R(x, 14, 112, 56, v.freed ? 'ghost' : priv ? 'ghost' : '', 10, `style="stroke:${vc(v.id)};stroke-width:3"`) + T(x + 56, 36, `v${v.id}  { a = ${v.a} }`, 'ki-m') + T(x + 56, 56, v.freed ? 'kfree()d' : priv ? 'private copy' : cur ? 'published' : 'old: waiting', 'ki-s') + '</g>';
              if (cur) s += P(i === 0 ? `M110 42 L${x} 42` : `M110 32 C 150 2, ${x + 56} -4, ${x + 56} 12`, 'acc', 'marker-end="url(#ki-ara)"');
            });
            // CPUs
            r.cpus.forEach((c, i) => {
              const y = 96 + i * 50;
              s += R(20, y, 130, 40, c.cs ? 'on' : 'alt', 8) + T(32, y + 17, `CPU ${i}` + (r.slow && i === 1 ? ' (slow)' : ''), 'ki-b', 'start', 'style="font-size:12px"') + T(32, y + 33, c.cs ? `reading v${c.ver}` : 'quiescent', 'ki-s', 'start');
              if (c.cs) { const vi = live.findIndex(v => v.id === c.ver); if (vi >= 0) s += P(`M150 ${y + 20} C 200 ${y + 20}, ${226 + vi * 128} 110, ${226 + vi * 128} 72`, '', `style="stroke:${vc(c.ver)};stroke-width:2;opacity:.8" marker-end="url(#ki-ar)"`); }
            });
            const w = r.w, wy = 96 + 3 * 50;
            s += R(20, wy, 130, 40, w.ph !== 'idle' ? 'hot' : 'alt', 8) + T(32, wy + 17, 'CPU 3 writer', 'ki-b', 'start', 'style="font-size:12px"') + T(32, wy + 33, { idle: 'idle', copy: 'copying', update: 'updating copy', publish: 'rcu_assign_pointer', gp: 'synchronize_rcu()', free: 'kfree(old)' }[w.ph], 'ki-s', 'start');
            // timelines
            const tx = 170, tw = 500, ty = 96, n = 110, dx = tw / n;
            s += T(tx + tw, ty - 8, 'time →   bars = read-side sections, coloured by version', 'ki-s', 'end');
            r.hist.forEach((h, k) => {
              const x = tx + (n - r.hist.length + k) * dx;
              if (h.g) s += R(x, ty, dx + 0.5, 190, 'soft', 0, 'style="opacity:.35"');
              h.c.forEach((v, i) => { if (v) s += `<rect x="${x}" y="${ty + i * 50 + 8}" width="${dx + 0.6}" height="24" style="fill:${vc(v)}"/>`; });
              if (h.p) s += L(x, ty - 2, x, ty + 192, 'acc') + T(x, ty + 204, 'publish', 'ki-s');
              if (h.f) s += L(x, ty - 2, x, ty + 192, 'bad') + T(x, ty + 216, 'free old', 'ki-s', 'middle', 'style="fill:var(--bad)"');
            });
            [0, 1, 2, 3].forEach(i => s += L(tx, ty + i * 50 + 40, tx + tw, ty + i * 50 + 40, 'thin'));
            // status
            const msg = w.ph === 'gp' ? `grace period: waiting for CPU ${w.wait.join(', CPU ')} to leave the critical section` : w.ph === 'idle' ? 'Readers never blocked, never wrote shared memory. Press Update.' : w.ph === 'publish' ? 'New readers now see the new version; old readers keep the old one' : w.ph === 'free' ? 'Grace period over: no one can hold the old version. Free it.' : 'Writer works on a private copy; readers see nothing yet';
            s += R(20, 330, 650, 46, w.ph === 'gp' ? 'on' : 'dark', 10) + T(345, 358, esc(msg), w.ph === 'gp' ? 'ki-b' : 'ki-wb', 'middle', 'style="font-size:12.5px"');
            api.svg(SVG(W, 400, '<g transform="translate(0,10)">' + s + '</g>'));
          };
          every(api, () => { rcuTick(r); draw(); if (r.tick % 4 === 0) api.refresh(); }, 90);
          const o = over(api, `<button class="sbtn pri" data-a="u">Update (writer)</button><button class="sbtn ${r.slow ? 'pri' : ''}" data-a="s">${r.slow ? '☑' : '☐'} slow reader on CPU 1</button><button class="sbtn" data-a="r">Reset</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 'u') { if (r.w.ph !== 'idle') return api.toast('Updates are serialized: one writer at a time'); const cur = r.vers.find(v => v.id === r.gp); const id = Math.max(...r.vers.map(v => v.id)) + 1; r.vers.push({ id, a: cur.a, freed: false }); r.w = { ph: 'copy', t: 0, nv: id, old: null, wait: [] }; r.updates++; }
            if (a === 's') { r.slow = !r.slow; b.textContent = (r.slow ? '☑' : '☐') + ' slow reader on CPU 1'; b.classList.toggle('pri', r.slow); }
            if (a === 'r') { Object.assign(r, rcuInit()); o.querySelector('[data-a="s"]').textContent = '☐ slow reader on CPU 1'; o.querySelector('[data-a="s"]').classList.remove('pri'); }
            api.refresh();
          });
          draw();
        },
        code: st => { const ph = st.r ? st.r.w.ph : 'idle'; return code('Real kernel RCU API', ['struct cfg { int a; struct rcu_head rcu; };', 'struct cfg __rcu *gp;', '', '/* reader: any CPU, any time */', 'rcu_read_lock();', 'p = rcu_dereference(gp);', 'use(p->a);', 'rcu_read_unlock();', '', '/* writer (holds cfg_lock) */', 'old = rcu_dereference_protected(gp,', '          lockdep_is_held(&cfg_lock));', 'new = kmalloc(sizeof(*new), GFP_KERNEL);', '*new = *old;            // copy', 'new->a++;               // update', 'rcu_assign_pointer(gp, new); // publish', 'synchronize_rcu();      // grace period', 'kfree(old);', '/* or, without blocking: */', 'kfree_rcu(old, rcu);'], { idle: [4, 5, 6, 7], copy: [12, 13], update: [14], publish: [15], gp: [16], free: [17] }[ph]); },
        panel: st => { const r = st.r; if (!r) return { title: 'RCU', rows: [] }; return { title: 'RCU state', rows: [{ k: 'gp →', v: 'v' + r.gp, hl: true }, { k: 'Versions alive', v: r.vers.filter(v => !v.freed).length }, { k: 'Writer', v: r.w.ph }, { k: 'Readers blocked', v: '0, ever' }, { k: 'Old versions freed', v: r.frees }], foot: 'A CPU that context-switches, idles or returns to user space has passed a <b>quiescent state</b>: it can\'t be inside a read-side section.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Deep dive: when is it safe to free?', tag: 'Deep dive',
        body: `<p>Every lock-free structure must answer one question: when can retired memory be reused? <b>Grace periods</b> (RCU) and <b>epochs</b> (EBR) make reads nearly free, but one stuck reader blocks <i>all</i> reclamation. <b>Hazard pointers</b> make each reader announce what it holds: reads cost a memory fence, but garbage stays bounded.</p>
               <p>Stall a reader and watch the garbage.</p>`,
        note: ['Real world', 'Linux warns "rcu: INFO: rcu_preempt detected stalls" when a grace period is blocked for 21 seconds by default. C++26 adds both <code>std::rcu</code> and <code>std::hazard_pointer</code> to the standard library.'],
        scene(api) {
          const st = api.st; if (!st.rec) st.rec = recInit(); const m = st.rec;
          const S = [['rcu', 'RCU grace periods', 'var(--accent)', '≈ 0 ns', 'rcu_read_lock(): often no instructions'], ['ebr', 'Epoch-based (EBR)', 'var(--on)', '~ a few ns', 'announce the global epoch on entry'], ['hp', 'Hazard pointers', '#9b7bd8', '~ 20 ns', 'store pointer + full fence per access']];
          const draw = () => {
            let s = '';
            const gx = 60, gy = 20, gw = 610, gh = 200, ymax = 240, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh, X = i => gx + i * gw / 119;
            s += R(gx, gy, gw, gh, '', 6);
            [0, 80, 160, 240].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v, 'ki-s', 'end'));
            s += T(gx, gy + gh + 16, 'time →', 'ki-s', 'start') + T(gx + gw, gy + gh + 16, 'y: retired nodes not yet freed', 'ki-s', 'end');
            S.forEach(([k, n, col]) => { const h = m.h[k]; if (h.length > 1) s += `<polyline points="${h.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" style="fill:none;stroke:${col};stroke-width:3"/>`; });
            if (m.stall) s += T(gx + 12, gy + 20, 'a reader is stuck inside its read-side section', 'ki-b', 'start', 'style="fill:var(--bad)"');
            S.forEach(([k, n, col, cost, how], i) => {
              const y = 260 + i * 46;
              s += `<rect x="20" y="${y}" width="10" height="36" rx="3" style="fill:${col}"/>` + T(40, y + 15, n, 'ki-b', 'start', 'style="font-size:12.5px"') + T(40, y + 31, how, 'ki-s', 'start');
              s += T(470, y + 15, 'read cost', 'ki-s', 'end') + T(470, y + 31, cost, 'ki-m', 'end');
              const g = m.g[k], bad = g > 60;
              s += R(490, y + 4, 180, 28, bad ? 'badsoft' : 'alt', 6) + T(580, y + 23, `garbage: ${g}`, 'ki-m');
            });
            api.svg(SVG(W, 400, s));
          };
          every(api, () => { recTick(m); draw(); if (m.t % 5 === 0) api.refresh(); }, 120);
          const o = over(api, `<button class="sbtn ${m.stall ? 'pri' : ''}" data-a="s">${m.stall ? '☑' : '☐'} stall a reader</button><button class="sbtn" data-a="r">Reset</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 's') { m.stall = !m.stall; b.textContent = (m.stall ? '☑' : '☐') + ' stall a reader'; b.classList.toggle('pri', m.stall); if (m.stall) api.toast('Grace periods and epochs stop; hazard pointers keep freeing'); }
            if (a === 'r') { Object.assign(m, recInit()); o.querySelector('[data-a="s"]').textContent = '☐ stall a reader'; o.querySelector('[data-a="s"]').classList.remove('pri'); }
            api.refresh();
          });
          draw();
        },
        code: () => code('Three ways to know a node is unused', ['// RCU / QSBR: wait until every CPU', '// passed a quiescent state', 'call_rcu(&old->rcu, free_cb);', '', '// EBR: free nodes retired 2 epochs ago;', '// the epoch advances only when all', '// active threads have seen it', '', '// Hazard pointers (per reader):', 'do {', '    p = atomic_load(&head);', '    hp[me] = p;          // announce', '    atomic_thread_fence(', '        memory_order_seq_cst);', '} while (p != atomic_load(&head));', '// reclaimer frees retired nodes that', '// appear in no hp[] slot'], []),
        panel: st => { const m = st.rec; if (!m) return { title: 'Garbage', rows: [] }; return { title: 'Unfreed nodes', rows: [{ k: 'RCU', v: m.g.rcu, hl: m.g.rcu > 60 }, { k: 'EBR', v: m.g.ebr, hl: m.g.ebr > 60 }, { k: 'Hazard pointers', v: m.g.hp }], foot: 'Writers retire 2 nodes per tick. Numbers are a simulation; the shapes match the published trade-offs.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Locks serialize and bounce cache lines; CAS lets threads race safely; ABA and memory reuse are the traps; RCU makes reads free and defers frees past a grace period. Click a block to recall. Next: the <b>tools</b> that tell you where time actually goes.</p>`,
        quiz: [
          { q: 'Why does a reader-writer lock still scale badly with many readers?', o: ['Readers wait for each other', 'Each reader writes the lock\'s counter, so its cache line bounces between cores', 'It disables interrupts', 'It uses floating point'], a: 1, why: 'Even "shared" acquisition is an atomic write to one cache line.' },
          { q: 'In the ABA problem, why does the stale CAS succeed?', o: ['CAS is not atomic', 'The pointer value matches again even though the node was freed and reused', 'The tag counter overflowed', 'Interrupts were disabled'], a: 1, why: 'CAS compares bits, not history. A tag or safe reclamation fixes it.' },
          { q: 'When may an RCU writer free the old version?', o: ['Right after rcu_assign_pointer()', 'After a grace period: every pre-existing reader has finished', 'When the reader count reaches zero', 'Never; RCU leaks memory'], a: 1, why: 'synchronize_rcu() (or kfree_rcu) waits for all readers that could hold the old pointer.' },
        ],
        scene(api) {
          const st = api.st;
          const parts = { lock: 'lock: one at a time, cache line bounces', cas: 'CAS: write only if unchanged', aba: 'ABA: same address, new history', rcu: 'RCU: copy, publish, wait, free', hp: 'hazard pointers: announce, then read' };
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.4, 12.4, 6.6, 0.4, { cls: 'board' });
            const B = [['lock', 0, 0, 'LOCK'], ['cas', 4.2, 0, 'CAS'], ['aba', 8.4, 0, 'ABA'], ['rcu', 1.8, 3.4, 'RCU'], ['hp', 6.6, 3.4, 'HAZARD']];
            B.forEach(([id, x, y, lab]) => s += Iso.box(x, y, 0, 3, 2.4, st.rc === id ? 1.4 : 0.8, { cls: 'click' + (st.rc === id ? ' on' : ''), id, extra: Iso.textL(x + 1.5, y + 2.4, 0.4, lab, 'big', 12) }));
            if (st.rc) { const b = B.find(q => q[0] === st.rc); s += Iso.pill(b[1] + 1.5, b[2] + 1.2, 1.4, parts[st.rc], 'acc', 100); }
            api.svg(Iso.svg(s, 40, 560, 380));
          };
          onId(api, id => { st.rc = id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Contention', sub: 'cache-line bouncing', v: 'USL' }, { k: 'CAS', sub: 'lock cmpxchg', v: 'retry' }, { k: 'Treiber stack', sub: 'lock-free push/pop', v: '1986' }, { k: 'ABA', sub: 'tags or safe reclamation', v: 'trap' }, { k: 'RCU', sub: 'grace periods', v: 'kernel' }] }),
      },
    ],
  });
})();
