// Networks course · lesson 'datacenter' (NETB helper + lesson)
(() => {
  // Shared helpers for the Computer Networks course (lessons udp, tcpdeep, realtime, firewalls, datacenter). Each carries this guarded copy,
  // because load order is not guaranteed.
  window.NETB = window.NETB || (() => {
    if (!document.getElementById('nb-css')) {
      const css = document.createElement('style'); css.id = 'nb-css';
      css.textContent = `svg .nb-t{fill:var(--ink);font:600 12px var(--sans)} svg .nb-b{fill:var(--ink);font:800 14px var(--sans)} svg .nb-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .nb-s{fill:var(--ink2);font:600 11px var(--mono)} svg .nb-m{fill:var(--ink);font:700 12px var(--mono)} svg .nb-w{fill:#fff;font:700 12px var(--mono)} svg .nb-wb{fill:#fff;font:800 14px var(--sans)}
        svg .nb-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .nb-r.alt{fill:var(--panel2)} svg .nb-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .nb-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .nb-r.full{fill:var(--accent);stroke:var(--accent)} svg .nb-r.hot{fill:var(--on);stroke:var(--on)}
        svg .nb-r.bad{fill:var(--bad);stroke:var(--bad)} svg .nb-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .nb-r.good{fill:#3fa34d;stroke:#3fa34d} svg .nb-r.goodsoft{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
        svg .nb-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .nb-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .nb-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .nb-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .nb-r.term{fill:#1b1d22;stroke:#30333a}
        svg .nb-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .nb-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .nb-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .nb-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .nb-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .nb-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .nb-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:nb-flow .5s linear infinite}
        svg .nb-l.acc{stroke:var(--accent);stroke-width:2.5} svg .nb-l.on{stroke:var(--on);stroke-width:3} svg .nb-l.bad{stroke:var(--bad);stroke-width:2.5} svg .nb-l.good{stroke:#3fa34d;stroke-width:2.5}
        svg .nb-l.thin{stroke-width:1;stroke:var(--line)} svg .nb-l.dash{stroke-dasharray:5 4} svg .nb-l.fat{stroke-width:5}
        svg .nb-dot{fill:var(--accent)} svg .nb-dot.on{fill:var(--on)} svg .nb-dot.bad{fill:var(--bad)} svg .nb-dot.good{fill:#3fa34d} svg .nb-dot.ink{fill:var(--ink3)}
        svg .nb-land{fill:color-mix(in srgb,var(--ink3) 22%,var(--panel));stroke:color-mix(in srgb,var(--ink3) 40%,var(--panel));stroke-width:1}
        svg .nb-sea{fill:color-mix(in srgb,var(--accent) 7%,var(--panel))}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .nb-r{stroke:var(--accent);stroke-width:2.5}
        a.nb-a{color:var(--accent);font-weight:700}
        svg .nb-pop{animation:nb-pop .35s ease-out} @keyframes nb-pop{from{opacity:0}}
        @keyframes nb-flow{to{stroke-dashoffset:-14}} @keyframes nb-blink{50%{opacity:.2}} svg .nb-blink{animation:nb-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="nb-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="nb-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="nb-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="nb-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="nb-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'nb-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="nb-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="nb-l ${c}" d="${d}" ${ex}/>`;
    const C = (x, y, r, c = '', ex = '') => `<circle class="nb-dot ${c}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    // seeded random numbers (mulberry32), so simulations are repeatable
    const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : t.startsWith(';') ? 'nb-tc' : 'nb-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'nb-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="nb-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="nb-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned return if else while for do break continue sizeof bool true false NULL ' +
      'def in import from not and or None True False elif lambda class yield with as let var function new').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      if (lang === 'sh' || lang === 'dig') {
        const re = lang === 'dig' ? /(;.*$)|("(?:[^"\\]|\\.)*")|(^\$ )|([\s\S])/g : /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g;
        while ((m = re.exec(line))) {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        }
        return out;
      }
      if (lang === 'http') {
        // curl -v style: "> " request, "< " response, "* " info
        const mm = line.match(/^([><*] ?)?(.*)$/), pre = mm[1] || '', rest = mm[2];
        if (pre.startsWith('*')) return `<span class="c">${esc(line)}</span>`;
        if (line.startsWith('$ ')) return `<span class="k">$ </span>${esc(line.slice(2))}`;
        let h = esc(rest);
        const st = rest.match(/^(GET|HEAD|POST|PUT|DELETE|PATCH|OPTIONS) (\S+) (HTTP\/[\d.]+)$/), rs = rest.match(/^(HTTP\/[\d.]+) (\d{3})(.*)$/), hd = rest.match(/^([A-Za-z0-9-:]+?):( .*)?$/);
        if (st) h = `<span class="k">${st[1]}</span> <span class="s">${esc(st[2])}</span> ${st[3]}`;
        else if (rs) h = `${rs[1]} <span class="n">${rs[2]}</span>${esc(rs[3])}`;
        else if (hd) h = `<span class="k">${esc(hd[1])}</span>:${esc(hd[2] || '')}`;
        return (pre ? `<span class="c">${esc(pre)}</span>` : '') + h;
      }
      const cm = lang === 'py' ? /(#.*$)/ : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)/;
      const re = new RegExp(cm.source + /|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/.source, 'g');
      while ((m = re.exec(line))) {
        if (m[1]) out += /^\s*#\s*(include|define)/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
        else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
        else if (m[3]) out += `<span class="n">${m[3]}</span>`;
        else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
        else out += esc(m[5]);
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = () => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const onBtn = (o, fn) => o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b, b.dataset); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const nl = (id, label) => `<a class="nb-a" href="#/${id}">${label}</a>`;
    const cc = (id, label) => `<a class="nb-a" href="../computer/index.html#/${id}">${label}</a>`;
    const slider = (id, label, min, max, val, step = 1, shown = val) => `<span class="slider">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"> <b id="${id}-v">${shown}</b></span>`;
    // recap scene: a clickable isometric stack, one slab per idea
    function recap(api, items, key = 'rc') {
      const st = api.st;
      const draw = () => {
        Iso.reset(28); let s = '';
        s += Iso.box(-0.6, -0.6, -0.4, 6.2, 6.2, 0.4, { cls: 'board' });
        items.forEach(([id, lab], i) => { const sel = st[key] === id; s += Iso.box(sel ? -0.4 : 0, sel ? -0.4 : 0, i * 0.9, 5, 5, 0.7, { cls: 'click' + (sel ? ' on' : ''), id, extra: Iso.textL(2.5 - (sel ? 0.4 : 0), 5 - (sel ? 0.4 : 0), i * 0.9 + 0.35, lab, 'big', 11) }); });
        if (st[key]) { const i = items.findIndex(b => b[0] === st[key]); s += Iso.pill(2.5, 2.5, i * 0.9 + 0.7, items[i][2], 'acc', 70 + (items.length - 1 - i) * 10); }
        api.svg(Iso.svg(s, 40, 560, 400));
      };
      onId(api, id => { st[key] = id; draw(); });
      draw();
    }
    // static + dynamic layers: clickable things live in the static layer (redrawn on demand); the animated part is a <g> refreshed every frame
    const layer = (api, w, h) => ({ full(s, d = '') { api.svg(SVG(w, h, s + `<g class="nb-dyn">${d}</g>`)); }, dyn(d) { const g = api.stage.querySelector('.nb-dyn'); if (g) g.innerHTML = d; } });
    // a point a fraction t of the way along a polyline
    const along = (pts, t) => {
      const d = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const v = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(v); tot += v; }
      let r = clamp(t, 0, 1) * tot;
      for (let i = 0; i < d.length; i++) { if (r <= d[i]) { const f = d[i] ? r / d[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } r -= d[i]; }
      return pts[pts.length - 1];
    };
    // tab buttons for steps with several modes
    const tabs = (list, cur, key = 'tab') => list.map(([v, lab]) => `<button class="sbtn ${v === cur ? 'pri' : ''}" data-${key}="${v}">${lab}</button>`).join('');
    return { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, hlLine, over, every, anim, onId, onBtn, ease, cc, nl, slider, recap, layer, along, tabs };
  })();
})();
// Networks course · Data Center Networks & SDN
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, recap, layer, along, tabs } = window.NETB;
  const later = (api, fn, ms) => { const h = setTimeout(fn, ms); api.onLeave(() => clearTimeout(h)); };
  const W = 690;
  if (!document.getElementById('dc-css')) {
    const css = document.createElement('style'); css.id = 'dc-css';
    css.textContent = `.slider.nb-sm input{width:78px} .slider.nb-sm{padding:6px 10px;font-size:12px}`;
    document.head.appendChild(css);
  }
  const sm = (id, label, min, max, val, step = 1, shown = val) => `<span class="slider nb-sm">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"> <b id="${id}-v">${shown}</b></span>`;
  const bind = (o, id, fn) => { const el = o.querySelector('#' + id); el.addEventListener('input', () => { const v = +el.value; const s = fn(v); o.querySelector('#' + id + '-v').textContent = s == null ? v : s; }); };
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15; return h >>> 0; };
  const loadCls = u => u > 1 ? 'bad' : u > 0.7 ? 'hot' : 'full';
  const loadCol = u => u > 1 ? 'var(--bad)' : u > 0.7 ? 'var(--on)' : 'var(--accent)';

  // ---------- step 1: racks in a hall (isometric) ----------
  const RX = [0, 1.7, 3.4, 5.1, 6.8, 8.5];
  const SPX = [[1.6, 2.6], [5.4, 6.4]];

  // ---------- step 2: three-tier tree vs leaf-spine ----------
  function treeLoads(stp) {
    // 8 access switches, 4 aggregation, 2 core; with STP only core 0 and the first uplink are active
    const load = {}, add = k => load[k] = (load[k] || 0) + 1;
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      if (a === b) continue;
      const ga = a >> 1, gb = b >> 1;
      add(`acc${a}-agg${ga}`); add(`acc${b}-agg${gb}`);
      if (ga !== gb) { const core = stp ? 0 : (a + b) % 2; add(`agg${ga}-core${core}`); add(`agg${gb}-core${core}`); }
    }
    return load;
  }
  function closLoads(nS) {
    const load = {};
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { if (a === b) continue; for (let s = 0; s < nS; s++) { load[`leaf${a}-sp${s}`] = (load[`leaf${a}-sp${s}`] || 0) + 1 / nS; load[`leaf${b}-sp${s}`] = (load[`leaf${b}-sp${s}`] || 0) + 1 / nS; } }
    return load;
  }

  // ---------- step 3: ECMP ----------
  const NSP = 4, NLF = 6;
  const FLOWS = Array.from({ length: 24 }, (_, i) => { const r = rng(100 + i); const a = Math.floor(r() * NLF); let b = Math.floor(r() * NLF); if (b === a) b = (a + 1 + Math.floor(r() * (NLF - 1))) % NLF; return { a, b, tuple: `tcp 10.0.${a}.${10 + i}:${40000 + Math.floor(r() * 20000)} > 10.0.${b}.${20 + i}:443` }; });
  const pickSpine = (f, live, mode) => mode === 'mod' ? live[fnv(f.tuple) % live.length] : live.reduce((best, s) => fnv(f.tuple + '#' + s) > fnv(f.tuple + '#' + best) ? s : best, live[0]);

  // ---------- step 5: VXLAN ----------
  const VMS = {
    redA: { host: 0, ip: '192.168.0.5', vni: 5001, ten: 'red', mac: '52:54:00:aa:00:05' }, blueA: { host: 0, ip: '192.168.0.5', vni: 5002, ten: 'blue', mac: '52:54:00:bb:00:05' },
    redB: { host: 1, ip: '192.168.0.6', vni: 5001, ten: 'red', mac: '52:54:00:aa:00:06' }, blueB: { host: 1, ip: '192.168.0.6', vni: 5002, ten: 'blue', mac: '52:54:00:bb:00:06' },
  };
  const HOSTS = [{ n: 'host 1 · rack 1', ip: '10.1.1.11', x: 130 }, { n: 'host 2 · rack 4', ip: '10.1.4.12', x: 560 }];

  // ---------- step 6: SDN ----------
  const SW = { S1: [150, 150], S2: [540, 150], S3: [540, 320], S4: [150, 320] };
  const HOST = { h1: 'S1', h2: 'S2', h3: 'S3', h4: 'S4' };
  const LINKS = [['S1', 'S2'], ['S2', 'S3'], ['S3', 'S4'], ['S4', 'S1'], ['S1', 'S3']];
  const lk = (a, b) => [a, b].sort().join('-');
  function bfs(src, dst, down) {
    const prev = { [src]: null }, q = [src];
    while (q.length) { const u = q.shift(); if (u === dst) break; LINKS.forEach(([a, b]) => { if (down.has(lk(a, b))) return; const v = a === u ? b : b === u ? a : null; if (v && !(v in prev)) { prev[v] = u; q.push(v); } }); }
    if (!(dst in prev)) return null; const path = []; for (let v = dst; v; v = prev[v]) path.unshift(v); return path;
  }
  const sdnInit = () => ({ tables: { S1: [], S2: [], S3: [], S4: [] }, down: new Set(), block: false, pin: 0, mods: 0, fwd: 0, anim: null, sel: 'S1', log: 'Send a packet. The first one has no matching flow.' });

  // ---------- step 7: RDMA and all-reduce ----------
  const TCPPATH = [['app buffer', 'user'], ['send() copy', 'kernel'], ['TCP/IP stack', 'kernel'], ['driver + NIC', 'hw'], ['wire', 'net'], ['NIC + driver', 'hw'], ['TCP/IP stack', 'kernel'], ['recv() copy', 'kernel'], ['app buffer', 'user']];
  const RDMAPATH = [['app buffer (registered)', 'user'], ['RDMA NIC reads memory (DMA)', 'hw'], ['wire', 'net'], ['RDMA NIC writes memory (DMA)', 'hw'], ['app buffer', 'user']];

  Course.register({
    id: 'datacenter',
    state: () => ({
      rk: { a: 0, b: 4, t0: 0, pick: 'a' },
      tp: { topo: 'tree', stp: true },
      ec: { live: [0, 1, 2, 3], mode: 'res', moved: 0, last: null },
      ew: { fan: 20, up: 4, t0: 0 },
      vx: { from: 'redA', to: 'redB', t0: 0 },
      sdn: sdnInit(),
      rd: { tab: 'copy', n: 8, gb: 4, bw: 400, slow: false, t0: 0 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Inside the hall: racks and ToR switches', tag: 'Concept',
        body: `<p>A data center is rows of <b>racks</b>, each holding a few dozen servers. On top of each rack sits a <b>top-of-rack (ToR)</b> switch, cabled to every server below it. ToR switches connect upward to <b>spine</b> switches, so any server can reach any other.</p>
               <p>Click two racks to send a packet between them.</p>`,
        note: ['Scale', 'A large hyperscale building holds on the order of 100,000 servers. Inside a rack, servers typically connect at 25–100 Gbit/s; switch-to-switch links run at 100–800 Gbit/s. Numbers vary by operator; these are typical, not measured.'],
        scene(api) {
          const st = api.st, rk = st.rk;
          const draw = () => {
            Iso.reset(30); let s = '';
            s += Iso.box(-1, -4.5, -0.3, 11.6, 7, 0.3, { cls: 'board' });
            const sp = (rk.a * 7 + rk.b * 3) % 2;
            RX.forEach((x, i) => SPX.forEach(([x0, x1], j) => { const live = rk.a !== rk.b && (i === rk.a || i === rk.b) && j === sp; s += Iso.line([[x + 0.5, 0.6, 3.45], [x0 + 0.6 + (x1 - x0) * i / 5, -3.1, 5.2]], live ? 'wire live' : 'wire'); }));
            SPX.forEach(([x0, x1], i) => { s += Iso.box(x0, -3.6, 5.2, x1 - x0 + 1.2, 1, 0.5, { cls: i === sp && rk.a !== rk.b ? 'on' : '', extra: Iso.textL(x0 + (x1 - x0 + 1.2) / 2, -2.6, 5.45, 'spine ' + (i + 1), '', 10) }); });
            RX.forEach((x, i) => {
              const sel = i === rk.a || i === rk.b;
              s += Iso.box(x, 0, 0, 1, 1.2, 3.2, { cls: 'click' + (sel ? ' on' : ''), id: 'r' + i, extra: Iso.textL(x + 0.5, 1.2, 1.6, 'rack ' + (i + 1), '', 10) });
              s += Iso.box(x, 0, 3.2, 1, 1.2, 0.25, { cls: sel ? 'on' : '', id: 'r' + i });
            });
            const same = rk.a === rk.b;
            s += Iso.pill(RX[rk.a] + 0.5, 0.6, 3.5, 'from', 'acc', 30);
            if (!same) s += Iso.pill(RX[rk.b] + 0.5, 0.6, 3.5, 'to', 'acc', 30);
            api.svg(Iso.svg(s, 30, 600, 380));
          };
          onId(api, id => { const i = +id.slice(1); if (rk.pick === 'a') { rk.a = i; rk.pick = 'b'; } else { rk.b = i; rk.pick = 'a'; } draw(); api.refresh(); if (rk.a === rk.b) api.toast('Same rack: the ToR switch turns it around in one hop'); });
          draw();
        },
        code: st => { const rk = st.rk, same = rk.a === rk.b, sp = (rk.a * 7 + rk.b * 3) % 2 + 1; return code('Path of one packet', [['$ traceroute -n 10.0.' + (rk.b + 1) + '.23', 'sh'], ...(same ? [[' 1  10.0.' + (rk.a + 1) + '.23   0.04 ms   (delivered by the ToR, layer 2)', 'txt']] : [[` 1  10.0.${rk.a + 1}.1     0.05 ms   tor-${rk.a + 1}`, 'txt'], [` 2  10.255.0.${sp}   0.09 ms   spine-${sp}`, 'txt'], [` 3  10.0.${rk.b + 1}.1     0.12 ms   tor-${rk.b + 1}`, 'txt'], [` 4  10.0.${rk.b + 1}.23    0.14 ms`, 'txt']]), '', '# times are illustrative: inside one building,', '# a round trip is tens of microseconds'], same ? [1] : [2]); },
        panel: st => { const same = st.rk.a === st.rk.b; return { title: 'This hall (illustrative)', rows: [{ k: 'Racks', v: 6 }, { k: 'Servers per rack', v: 40 }, { k: 'Switches on the path', v: same ? '1 (ToR)' : '3 (ToR, spine, ToR)', hl: true }, { k: 'Spine switches', v: 2 }], foot: 'Every rack connects to <b>every</b> spine. That is the key idea of the next step.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Tree vs spine-leaf (Clos)', tag: 'Play',
        body: `<p>Old data centers were <b>trees</b>: access switches, aggregation, then a few big core switches. Spanning Tree Protocol blocks redundant links to avoid loops, so cross-pod traffic squeezes through one core. A <b>spine-leaf</b> (Clos) fabric connects every leaf to every spine: any two racks are always 3 switches apart, over many equal paths.</p>
               <p>Run all-to-all traffic on each design.</p>`,
        note: ['Charles Clos, 1953', 'Clos designed multi-stage telephone switching networks at Bell Labs, building a huge switch out of many small ones. Google, Facebook and others revived the idea in the 2000s and 2010s, using cheap identical switches instead of a few giant chassis.'],
        scene(api) {
          const st = api.st, tp = st.tp;
          const draw = now => {
            let s = '';
            const ph = (now / 40) % 14;
            const link = (x1, y1, x2, y2, ld, cap, blocked) => {
              if (blocked) return L(x1, y1, x2, y2, 'dash', 'style="stroke:var(--ink3);opacity:.5"');
              const u = (ld || 0) / cap, w = 1.5 + Math.min(u, 1.6) * 4;
              return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${ld ? loadCol(u) : 'var(--line)'};stroke-width:${w};stroke-dasharray:${ld ? '8 6' : 'none'};stroke-dashoffset:${-ph * Math.min(u, 2)}"/>`;
            };
            const node = (x, y, lab, cls = 'dark', w = 56) => R(x - w / 2, y - 14, w, 28, cls, 7) + T(x, y + 4, lab, 'nb-w', 'middle', 'style="font-size:10px"');
            let maxU = 0;
            if (tp.topo === 'tree') {
              const ld = treeLoads(tp.stp), cap = 16;
              const ax = i => 60 + i * 81, gx = j => 100 + j * 162, cx = k => 240 + k * 210;
              for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) { const key = `agg${j}-core${k}`, bl = tp.stp && k === 1; s += link(gx(j), 170, cx(k), 70, ld[key], cap, bl); if (!bl) maxU = Math.max(maxU, (ld[key] || 0) / cap); }
              for (let i = 0; i < 8; i++) for (let j = i >> 1; j <= (i >> 1); j++) { const key = `acc${i}-agg${j}`; s += link(ax(i), 290, gx(j), 170, ld[key], cap); maxU = Math.max(maxU, (ld[key] || 0) / cap); const j2 = (i >> 1) ^ 1; s += link(ax(i), 290, gx(j2), 170, 0, cap, tp.stp); }
              for (let k = 0; k < 2; k++) s += node(cx(k), 70, 'core ' + (k + 1), tp.stp && k === 1 ? 'grey' : 'dark', 70);
              for (let j = 0; j < 4; j++) s += node(gx(j), 170, 'agg ' + (j + 1));
              for (let i = 0; i < 8; i++) s += node(ax(i), 290, 'acc ' + (i + 1), 'full', 52);
              s += T(20, 26, tp.stp ? 'three-tier tree · Spanning Tree blocks the dashed links' : 'three-tier tree · no STP: traffic split over both cores', 'nb-b', 'start', 'style="font-size:12.5px"');
            } else {
              const ld = closLoads(4), cap = 16, sx = k => 120 + k * 150, lx = i => 60 + i * 81;
              for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) { const key = `leaf${i}-sp${k}`; s += link(lx(i), 290, sx(k), 90, ld[key], cap); maxU = Math.max(maxU, ld[key] / cap); }
              for (let k = 0; k < 4; k++) s += node(sx(k), 90, 'spine ' + (k + 1), 'dark', 70);
              for (let i = 0; i < 8; i++) s += node(lx(i), 290, 'leaf ' + (i + 1), 'full', 52);
              s += T(20, 26, 'spine-leaf · every leaf to every spine · ECMP spreads each flow set', 'nb-b', 'start', 'style="font-size:12.5px"');
            }
            s += R(20, 330, 650, 52, maxU > 1 ? 'badsoft' : 'goodsoft', 10) + T(34, 352, `all-to-all: every rack sends 1 unit to every other · busiest link at ${Math.round(maxU * 100)}% of capacity`, 'nb-m', 'start', 'style="font-size:11px"') + T(34, 372, maxU > 1 ? 'Overloaded: cross-pod traffic queues at the core, everyone slows down.' : 'Every link has headroom: load is spread evenly.', 'nb-s', 'start');
            api.svg(SVG(W, 392, s));
          };
          anim(api, draw);
          const o = over(api, tabs([['tree', 'Three-tier tree'], ['clos', 'Spine-leaf']], tp.topo, 't') + `<button class="sbtn ${tp.stp ? 'pri' : ''}" data-a="stp">Spanning Tree ${tp.stp ? 'ON' : 'OFF'}</button>`);
          onBtn(o, (b, d) => { if (d.t) { tp.topo = d.t; o.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('pri', x === b)); } if (d.a === 'stp') { tp.stp = !tp.stp; b.classList.toggle('pri', tp.stp); b.textContent = 'Spanning Tree ' + (tp.stp ? 'ON' : 'OFF'); } api.refresh(); });
        },
        code: st => code('Link loads, computed (JavaScript in this page)', st.tp.topo === 'tree' ? ['for a, b in all pairs of access switches:', '    up(a → agg(a));  down(agg(b) → b)', '    if agg(a) != agg(b):          // different pod', '        core = stp ? 0 : (a + b) % 2', '        up(agg(a) → core); down(core → agg(b))', '', `// busiest agg→core link: ${Math.max(...Object.entries(treeLoads(st.tp.stp)).filter(([k]) => k.includes('core')).map(([, v]) => v))} units (both directions) on a link of 16`] : ['for a, b in all pairs of leaves:', '    for s in spines:              // ECMP: equal split', '        up(a → s)   += 1 / len(spines)', '        down(s → b) += 1 / len(spines)', '', `// every leaf↔spine link: ${(closLoads(4)['leaf0-sp0']).toFixed(1)} units of 16`], st.tp.topo === 'tree' ? [3, 4] : [1, 2], 'py'),
        panel: st => { const tree = st.tp.topo === 'tree'; return { title: tree ? 'Three-tier tree' : 'Spine-leaf', rows: [{ k: 'Switches between racks', v: tree ? '1, 3 or 5' : 'always 3' }, { k: 'Active paths between pods', v: tree ? (st.tp.stp ? '1' : '2') : '4 (one per spine)', hl: true }, { k: 'Grow capacity by', v: tree ? 'buying a bigger core' : 'adding spines' }, { k: 'Loop prevention', v: tree ? 'STP blocks links' : 'routing (BGP/ECMP)' }], foot: 'Capacity 16 units per link (8 each way) is illustrative; the loads are computed from real routes on this graph.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Fail a spine: ECMP reroutes', tag: 'Play',
        body: `<p>With 4 spines there are 4 equal-cost paths between any two leaves. <b>ECMP</b> (equal-cost multipath) hashes each flow's 5-tuple to pick one, so a flow's packets stay in order on one path while different flows spread out. Kill a spine: its flows rehash over the survivors and capacity drops by a quarter, not to zero.</p>
               <p>Click spines to fail and restore them.</p>`,
        note: ['Modulo vs resilient hashing', 'Plain <b>hash mod N</b> reshuffles almost every flow when N changes, breaking connections that pass through stateful middleboxes. <b>Resilient</b> (consistent-style) hashing moves only the flows that were on the failed path. Toggle it and compare "flows moved".'],
        scene(api) {
          const st = api.st, ec = st.ec, ly = layer(api, W, 390);
          const sx = k => 135 + k * 140, lx = i => 70 + i * 110, SY = 80, LY = 290;
          const stat = () => {
            let s = '';
            for (let k = 0; k < NSP; k++) { const up = ec.live.includes(k); s += `<g data-id="s${k}">` + R(sx(k) - 50, SY - 20, 100, 40, up ? 'dark' : 'badsoft', 9) + T(sx(k), SY + 5, up ? 'spine ' + (k + 1) : '✗ spine ' + (k + 1), up ? 'nb-wb' : 'nb-b', 'middle', `style="font-size:12px;${up ? '' : 'fill:var(--bad)'}"`) + '</g>'; }
            for (let i = 0; i < NLF; i++) { s += R(lx(i) - 40, LY - 16, 80, 32, 'full', 8) + T(lx(i), LY + 5, 'leaf ' + (i + 1), 'nb-w', 'middle', 'style="font-size:11px"'); for (let k = 0; k < NSP; k++) s += L(lx(i), LY - 16, sx(k), SY + 20, ec.live.includes(k) ? 'thin' : 'dash', ec.live.includes(k) ? '' : 'style="stroke:var(--bad);opacity:.35"'); }
            return s;
          };
          const dyn = now => {
            let d = '';
            const cnt = [0, 0, 0, 0];
            FLOWS.forEach((f, i) => {
              const s = pickSpine(f, ec.live, ec.mode); cnt[s]++;
              const tt = ((now / 2600) + i / FLOWS.length) % 1, pts = [[lx(f.a), LY - 16], [sx(s), SY + 20], [lx(f.b), LY - 16]];
              const [x, y] = along(pts, tt); d += C(x, y, 4.5, ec.last && ec.last.has(i) ? 'on' : '');
            });
            for (let k = 0; k < NSP; k++) if (ec.live.includes(k)) { const u = cnt[k] / 8; d += R(sx(k) - 40, SY - 40, 80, 8, 'alt', 4) + R(sx(k) - 40, SY - 40, Math.min(80, 80 * u), 8, loadCls(u), 4) + T(sx(k), SY - 46, cnt[k] + ' flows', 'nb-s', 'middle', 'style="font-size:9.5px"'); }
            d += R(20, 336, 650, 46, 'alt', 10) + T(34, 356, `${ec.live.length} of 4 spines up · capacity ${ec.live.length * 25}% · ${ec.moved} flow${ec.moved === 1 ? '' : 's'} changed path on the last change (orange)`, 'nb-m', 'start', 'style="font-size:11px"') + T(34, 374, ec.mode === 'mod' ? 'hash mod N: changing N reshuffles flows that were fine' : 'resilient hashing: only flows from the failed spine move', 'nb-s', 'start');
            return d;
          };
          ly.full(stat(), ''); anim(api, now => ly.dyn(dyn(now)));
          onId(api, id => {
            const k = +id.slice(1), before = FLOWS.map(f => pickSpine(f, ec.live, ec.mode));
            if (ec.live.includes(k)) { if (ec.live.length === 1) { api.toast('Keep at least one spine'); return; } ec.live = ec.live.filter(x => x !== k); } else ec.live = [...ec.live, k].sort();
            const after = FLOWS.map(f => pickSpine(f, ec.live, ec.mode)); ec.last = new Set(after.map((s, i) => s !== before[i] ? i : -1).filter(i => i >= 0)); ec.moved = ec.last.size;
            ly.full(stat(), ''); api.refresh();
            if (ec.mode === 'mod' && ec.moved > 8) api.toast(`${ec.moved} of 24 flows moved, not just the ones on that spine`);
          });
          const o = over(api, tabs([['res', 'Resilient hashing'], ['mod', 'Hash mod N']], ec.mode, 'm') + `<button class="sbtn" data-a="all">Restore all</button>`);
          onBtn(o, (b, d) => { if (d.m) { ec.mode = d.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); } if (d.a === 'all') ec.live = [0, 1, 2, 3]; ec.last = null; ec.moved = 0; ly.full(stat(), ''); api.refresh(); });
        },
        code: st => { const ec = st.ec, f = FLOWS[0]; return code('How a switch picks the path', ['// per packet, in switch hardware:', 'h = hash(proto, src_ip, dst_ip, src_port, dst_port);', ec.mode === 'mod' ? 'next_hop = live_spines[h % live_spines.length];' : 'next_hop = resilient_table[h % TABLE_SIZE];  // buckets', ec.mode === 'mod' ? '' : '// on failure, only the dead spine\'s buckets are refilled', '', `// flow 1: ${f.tuple}`, `//   → spine ${pickSpine(f, ec.live, ec.mode) + 1}`, '', '# Linux hosts do the same for multipath routes:', ['$ ip route add 10.9.0.0/16 nexthop via 10.0.0.1 nexthop via 10.0.0.2', 'sh'], ['$ sysctl net.ipv4.fib_multipath_hash_policy=1   # hash on L4 ports too', 'sh']], [1, 2]); },
        panel: st => { const ec = st.ec, cnt = [0, 0, 0, 0]; FLOWS.forEach(f => cnt[pickSpine(f, ec.live, ec.mode)]++); return { title: 'Flows per spine (24 total)', rows: cnt.map((n, k) => ({ k: 'Spine ' + (k + 1), sub: ec.live.includes(k) ? '' : 'down', v: ec.live.includes(k) ? n : '–', hl: ec.live.includes(k) && n === Math.max(...cnt) })), foot: 'Hashing per flow keeps packets of one TCP connection in order. Its weakness: two huge "elephant" flows can hash onto the same link while another sits idle.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'East-west traffic and oversubscription', tag: 'Play',
        body: `<p>One user request (<b>north-south</b>, in and out of the building) fans out into dozens of calls between servers: auth, caches, databases, search shards. This <b>east-west</b> traffic dwarfs the rest. A leaf switch with more server bandwidth below than uplink bandwidth above is <b>oversubscribed</b>: fine when racks talk to themselves, a bottleneck when everyone goes cross-rack.</p>`,
        note: ['Real numbers', 'Facebook wrote in 2014 that machine-to-machine traffic in its data centers was several orders of magnitude larger than traffic to the internet. Oversubscription of 3:1 was a common design point; AI training fabrics aim for 1:1 (non-blocking).'],
        scene(api) {
          const st = api.st, ew = st.ew;
          const draw = now => {
            let s = T(20, 22, 'one request from a user, fanned out inside', 'nb-b', 'start', 'style="font-size:12.5px"');
            const t = ((now - ew.t0) % 2400) / 2400;
            s += R(20, 50, 90, 40, 'alt', 9) + T(65, 75, 'user', 'nb-b', 'middle', 'style="font-size:11.5px"');
            s += R(170, 50, 90, 40, 'dark', 9) + T(215, 75, 'web', 'nb-wb', 'middle', 'style="font-size:11.5px"');
            s += L(110, 70, 170, 70, t < 0.2 || t > 0.85 ? 'on' : 'thin');
            const n = ew.fan, cols = Math.min(25, n), rows = Math.ceil(n / 25);
            for (let i = 0; i < n; i++) {
              const x = 300 + (i % 25) * 15, y = 40 + Math.floor(i / 25) * 26, act = t > 0.2 && t < 0.85;
              s += R(x, y, 11, 18, 'full', 2);
              if (act) { const f = clamp((t - 0.2 - (i % 7) * 0.02) / 0.3, 0, 1), xx = 260 + (x - 260) * (f < 0.5 ? f * 2 : 2 - f * 2); s += C(xx, 70 + (y + 9 - 70) * (f < 0.5 ? f * 2 : 2 - f * 2), 2.4, 'on'); }
            }
            const nsB = 2 * 1, ewB = n * 2 * 4;
            s += T(300, 40 + rows * 26 + 14, `${n} calls · east-west ≈ ${ewB / nsB}× north-south bytes (illustrative)`, 'nb-s', 'start', 'style="font-size:10px"');
            // oversubscription
            const oy = 150, down = 48 * 25, up = ew.up * 100, ratio = down / up, per = Math.min(25, up / 48);
            s += T(20, oy, `one leaf switch: 48 servers × 25 Gbit/s down = ${fmt(down)} Gbit/s · ${ew.up} × 100 Gbit/s up = ${fmt(up)} Gbit/s`, 'nb-b', 'start', 'style="font-size:12px"');
            s += R(20, oy + 14, 650, 30, 'alt', 6);
            const uw = Math.min(650, 650 * up / down); s += R(20, oy + 14, uw, 30, ratio > 1.01 ? 'hot' : 'good', 6) + T(30, oy + 34, `uplinks: ${fmt(up)} Gbit/s`, 'nb-w', 'start', 'style="font-size:11px"');
            s += T(670, oy + 60, `oversubscription ${ratio >= 1 ? ratio.toFixed(ratio % 1 ? 1 : 0) + ':1' : '1:' + (1 / ratio).toFixed(1)}`, 'nb-b', 'end', `style="font-size:14px;fill:${ratio > 1.01 ? 'var(--on)' : '#3fa34d'}"`);
            s += T(20, oy + 80, 'if every server sends off-rack at once, each gets:', 'nb-s', 'start');
            for (let i = 0; i < 48; i++) { const x = 20 + i * 13.5, h = 110 * per / 25; s += R(x, oy + 200 - 110, 10, 110, 'alt', 2) + R(x, oy + 200 - h, 10, h, per < 25 ? 'hot' : 'full', 2); }
            s += T(20, oy + 222, `${per.toFixed(1)} of 25 Gbit/s per server${per < 25 ? ' · ' + Math.round(100 - per * 4) + '% of what the NIC could do' : ' · full speed (non-blocking)'}`, 'nb-m', 'start', 'style="font-size:11.5px"');
            api.svg(SVG(W, 390, s));
          };
          ew.t0 = performance.now(); anim(api, draw);
          const o = over(api, sm('ew-f', 'fan-out', 1, 75, ew.fan) + sm('ew-u', 'uplinks', 1, 12, ew.up, 1, ew.up + '×100G'));
          bind(o, 'ew-f', v => { ew.fan = v; api.refresh(); }); bind(o, 'ew-u', v => { ew.up = v; api.refresh(); if (v === 12) api.toast('1:1: the leaf is non-blocking'); return v + '×100G'; });
        },
        code: st => { const ew = st.ew, r = 1200 / (ew.up * 100); return code('The arithmetic', ['down = 48 * 25          # Gbit/s toward servers', `up   = ${ew.up} * 100         # Gbit/s toward spines`, `ratio = down / up        # ${r.toFixed(2)} : 1`, `per_server = min(25, up / 48)   # ${Math.min(25, ew.up * 100 / 48).toFixed(1)} Gbit/s worst case`, '', '# measure a real path between two servers:', ['$ iperf3 -c 10.0.4.23 -P 8 -t 10', 'sh'], ['[SUM]  0.00-10.00 sec  27.4 GBytes  23.5 Gbits/sec  receiver   (illustrative)', 'txt']], [2, 3], 'py'); },
        panel: st => { const ew = st.ew, r = 1200 / (ew.up * 100); return { title: 'This leaf', rows: [{ k: 'Server ports', v: '48 × 25G' }, { k: 'Uplinks', v: ew.up + ' × 100G' }, { k: 'Oversubscription', v: r >= 1 ? r.toFixed(1) + ' : 1' : 'under 1:1', hl: true }, { k: 'Worst-case per server', v: Math.min(25, ew.up * 100 / 48).toFixed(1) + ' Gbit/s' }, { k: 'Internal calls per request', v: ew.fan }], foot: 'Schedulers place chatty jobs in the same rack partly to dodge oversubscription. A request\'s latency is set by its <b>slowest</b> internal call, so fan-out also magnifies tail latency.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Overlays: VXLAN', tag: 'Play',
        body: `<p>Virtual machines and containers want their own networks: tenant "red" and tenant "blue" may both use 192.168.0.5, and a VM may move to another rack. An <b>overlay</b> gives each tenant a virtual layer-2 network on top of the routed fabric: the host's <b>VTEP</b> wraps each frame in UDP (port <b>4789</b>) with a 24-bit <b>VNI</b> saying which tenant it belongs to.</p>
               <p>Send within a tenant, then try across tenants.</p>`,
        note: ['Why not VLANs?', 'A VLAN ID is 12 bits: at most 4,094 usable networks, and stretching layer 2 across a whole data center is fragile. A VNI is 24 bits: about 16 million segments, carried over plain IP routing. VXLAN is RFC 7348 (2014); Geneve (RFC 8926) is its extensible successor.'],
        scene(api) {
          const st = api.st, vx = st.vx, ly = layer(api, W, 400);
          const vmPos = k => { const v = VMS[k], x = HOSTS[v.host].x + (v.ten === 'red' ? -55 : 55); return [x, 92]; };
          const stat = () => {
            let s = '';
            HOSTS.forEach((h, i) => { s += R(h.x - 120, 40, 240, 150, 'alt', 12) + T(h.x, 32, h.n + ' · ' + h.ip, 'nb-s', 'middle'); s += R(h.x - 100, 140, 200, 36, 'dark', 8) + T(h.x, 163, 'VTEP (vxlan0)', 'nb-wb', 'middle', 'style="font-size:11.5px"'); });
            Object.entries(VMS).forEach(([k, v]) => { const [x, y] = vmPos(k), sel = vx.from === k; s += `<g data-id="${k}">` + R(x - 50, y - 36, 100, 66, v.ten === 'red' ? 'badsoft' : 'acc', 9, sel ? 'style="stroke-width:3.5"' : '') + T(x, y - 14, 'VM ' + v.ten, 'nb-b', 'middle', 'style="font-size:11.5px"') + T(x, y + 4, v.ip, 'nb-m', 'middle', 'style="font-size:10.5px"') + T(x, y + 21, 'VNI ' + v.vni, 'nb-s', 'middle', 'style="font-size:9.5px"') + '</g>'; });
            s += R(260, 230, 170, 40, 'dark', 9) + T(345, 255, 'spine (plain IP)', 'nb-wb', 'middle', 'style="font-size:11.5px"');
            s += L(HOSTS[0].x, 176, 260, 250, 'thin') + L(HOSTS[1].x, 176, 430, 250, 'thin');
            return s;
          };
          const dyn = now => {
            const a = VMS[vx.from], b = VMS[vx.to], ok = a.vni === b.vni, tt = clamp((now - vx.t0) / 2600, 0, 1);
            const [ax, ay] = vmPos(vx.from), [bx, by] = vmPos(vx.to);
            const pts = [[ax, ay + 30], [HOSTS[a.host].x, 158], [345, 250], [HOSTS[b.host].x, 158], [bx, by + 30]];
            let d = '';
            const stop = ok ? 1 : 0.75, f = Math.min(tt, stop) / stop * (ok ? 1 : 0.75), [x, y] = along(pts, ease(Math.min(tt, stop)));
            const outer = f > 0.18 && f < 0.82;
            d += R(x - (outer ? 30 : 16), y - 9, outer ? 60 : 32, 18, outer ? 'hot' : a.ten === 'red' ? 'bad' : 'full', 5) + T(x, y + 4, outer ? 'VNI ' + a.vni : 'frame', 'nb-w', 'middle', 'style="font-size:9px"');
            if (!ok && tt >= stop) d += T(HOSTS[b.host].x, 210, `✗ VNI ${a.vni} has no member here: dropped`, 'nb-b', 'middle', 'style="font-size:11.5px;fill:var(--bad)"');
            // header stack
            const hy = 292, parts = [['outer Eth', 14, 'grey'], ['outer IP', 20, 'dark'], ['UDP', 8, 'full'], ['VXLAN', 8, 'hot'], ['inner Eth', 14, 'alt'], ['inner IP', 20, 'alt'], ['payload', 30, 'alt']];
            d += T(20, hy - 8, outer ? 'on the fabric, the frame travels as:' : 'inside the tenant network it is just an ordinary frame:', 'nb-s', 'start');
            let px = 20; const tot = parts.reduce((s2, p) => s2 + p[1], 0);
            parts.forEach(([lab, by2, cls], i) => { const w = 650 * by2 / tot, show = outer || i >= 4; d += R(px, hy, w - 3, 44, show ? cls : 'ghost', 5) + (show ? T(px + (w - 3) / 2, hy + 18, lab, ['grey', 'dark', 'full', 'hot'].includes(cls) ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:9px"') + T(px + (w - 3) / 2, hy + 34, by2 + (i === 6 ? '+ B' : ' B'), ['grey', 'dark', 'full', 'hot'].includes(cls) ? 'nb-w' : 'nb-s', 'middle', 'style="font-size:9px"') : ''); px += w; });
            d += T(20, hy + 60, outer ? `outer IP ${HOSTS[a.host].ip} → ${HOSTS[b.host].ip} · UDP dst 4789 · VNI ${a.vni} · inner ${a.ip} → ${b.ip}` : '', 'nb-m', 'start', 'style="font-size:10px"');
            d += T(20, hy + 78, outer ? 'overhead: 14 + 20 + 8 + 8 = 50 bytes, so the fabric runs a larger MTU (e.g. 9000) or VMs use 1450' : '', 'nb-s', 'start', 'style="font-size:10px"');
            return d;
          };
          ly.full(stat(), ''); anim(api, now => ly.dyn(dyn(now)));
          onId(api, id => { vx.from = id; const v = VMS[id]; vx.to = Object.keys(VMS).find(k => VMS[k].host !== v.host && VMS[k].ten === v.ten); vx.t0 = performance.now(); ly.full(stat(), ''); api.refresh(); });
          const o = over(api, `<button class="sbtn pri" data-a="same">Send to same tenant</button><button class="sbtn" data-a="cross">Red → blue (other tenant)</button>`);
          onBtn(o, (b, d) => { const v = VMS[vx.from]; vx.to = Object.keys(VMS).find(k => VMS[k].host !== v.host && (d.a === 'same' ? VMS[k].ten === v.ten : VMS[k].ten !== v.ten)); vx.t0 = performance.now(); api.refresh(); if (d.a === 'cross') later(api, () => api.toast('Different VNI: the tenants are isolated even with identical IPs'), 2000); });
          vx.t0 = performance.now();
        },
        code: st => { const a = VMS[st.vx.from]; return code('Create a VXLAN interface on Linux', [['$ ip link add vxlan' + a.vni + ' type vxlan id ' + a.vni + ' dstport 4789 \\', 'sh'], ['      local ' + HOSTS[a.host].ip + ' nolearning', 'sh'], ['$ bridge fdb append 00:00:00:00:00:00 dev vxlan' + a.vni + ' dst ' + HOSTS[1 - a.host].ip, 'sh'], ['$ ip link set vxlan' + a.vni + ' master br-' + a.ten + ' up', 'sh'], '', '# on the wire (tcpdump decodes it):', ['IP ' + HOSTS[a.host].ip + '.51515 > ' + HOSTS[1 - a.host].ip + '.4789: VXLAN, flags [I] (0x08), vni ' + a.vni, 'txt'], ['IP ' + a.ip + ' > ' + (a.ip === '192.168.0.5' ? '192.168.0.6' : '192.168.0.5') + ': ICMP echo request', 'txt']], [0, 6]); },
        panel: st => { const a = VMS[st.vx.from], b = VMS[st.vx.to]; return { title: 'This frame', rows: [{ k: 'From', v: `${a.ten} ${a.ip}` }, { k: 'To', v: `${b.ten} ${b.ip}` }, { k: 'VNI', v: a.vni + (a.vni === b.vni ? '' : ' ≠ ' + b.vni), hl: true }, { k: 'Delivered', v: a.vni === b.vni ? 'yes' : 'no: other tenant' }, { k: 'Overhead', v: '50 B' }], foot: 'Who tells a VTEP where 192.168.0.6 lives? Early VXLAN flooded and learned; modern fabrics distribute it with BGP EVPN, or an SDN controller programs it directly.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'SDN: a controller programs the switches', tag: 'Play',
        body: `<p>Every switch has a <b>data plane</b> (forward packets fast, by table lookup) and a <b>control plane</b> (decide what goes in the tables). <b>Software-defined networking</b> moves the control plane to a central <b>controller</b>. Switches hold <b>flow tables</b> of match → action rules; a packet that matches nothing is sent up to the controller, which computes a path and installs rules.</p>
               <p>Send packets. Then fail a link or add a policy.</p>`,
        note: ['OpenFlow and after', 'OpenFlow came out of Stanford in 2008. Google\'s B4 WAN (described in 2013) used SDN to run its inter-data-center links at near 100% utilisation. Today the idea lives on in P4-programmable switches, cloud virtual networks, and Open vSwitch on every hypervisor.'],
        scene(api) {
          const st = api.st, sd = st.sdn, ly = layer(api, W, 420);
          const CTL = [345, 40];
          const stat = () => {
            let s = R(CTL[0] - 90, CTL[1] - 22, 180, 44, 'acc', 10) + T(CTL[0], CTL[1] + 5, 'SDN controller', 'nb-b', 'middle', 'style="font-size:13px"');
            Object.values(SW).forEach(([x, y]) => s += L(CTL[0], CTL[1] + 22, x, y - 20, 'dash', 'style="stroke:var(--ink3);opacity:.35"'));
            LINKS.forEach(([a, b]) => { const down = sd.down.has(lk(a, b)); s += `<g data-id="L${a}${b}">` + `<line x1="${SW[a][0]}" y1="${SW[a][1]}" x2="${SW[b][0]}" y2="${SW[b][1]}" style="stroke:transparent;stroke-width:16"/>` + L(SW[a][0], SW[a][1], SW[b][0], SW[b][1], down ? 'bad dash' : '', 'style="stroke-width:3"') + '</g>'; if (down) s += T((SW[a][0] + SW[b][0]) / 2, (SW[a][1] + SW[b][1]) / 2 - 6, '✗', 'nb-b', 'middle', 'style="fill:var(--bad);font-size:16px"'); });
            Object.entries(SW).forEach(([n, [x, y]]) => {
              s += `<g data-id="${n}">` + R(x - 34, y - 20, 68, 40, sd.sel === n ? 'hot' : 'dark', 9) + T(x, y + 5, n, 'nb-wb', 'middle', 'style="font-size:12px"') + '</g>';
              const h = Object.keys(HOST).find(k => HOST[k] === n), hx2 = x + (x < 345 ? -78 : 78);
              s += L(x + (x < 345 ? -34 : 34), y, hx2 + (x < 345 ? 22 : -22), y, 'thin') + R(hx2 - 22, y - 13, 44, 26, 'alt', 13) + T(hx2, y + 4, h, 'nb-m', 'middle', 'style="font-size:11px"');
              // flow table card
              const cx0 = x < 345 ? x - 120 : x - 60, cy0 = y < 200 ? y + 28 : y + 28, ents = sd.tables[n];
              s += R(cx0, cy0, 180, 16 + Math.max(1, ents.length) * 14, 'term', 5);
              if (!ents.length) s += T(cx0 + 8, cy0 + 19, '(table empty → ask controller)', 'nb-tc', 'start', 'style="font-size:9.5px"');
              ents.slice(0, 4).forEach((e, i) => s += T(cx0 + 8, cy0 + 19 + i * 14, `${e.m.padEnd(13)} → ${e.a}`, e.a === 'drop' ? 'nb-tr' : 'nb-tg', 'start', 'xml:space="preserve" style="font-size:9.5px"'));
            });
            return s;
          };
          const dyn = now => {
            let d = R(20, 392, 650, 24, 'alt', 6) + T(30, 408, esc(sd.log), 'nb-s', 'start', 'style="fill:var(--ink)"');
            const a = sd.anim; if (!a) return d;
            const tt = (now - a.t0) / 1000;
            if (a.pin && tt < 1.6) { const f = clamp(tt / 0.8, 0, 2), sw = SW[a.path ? a.path[0] : HOST[a.src]]; const [x, y] = f <= 1 ? [sw[0] + (CTL[0] - sw[0]) * f, sw[1] + (CTL[1] + 22 - sw[1]) * f] : [CTL[0], CTL[1] + 22]; d += R(x - 30, y - 8, 60, 16, 'hot', 4) + T(x, y + 4, 'packet-in', 'nb-w', 'middle', 'style="font-size:8.5px"'); if (tt > 0.8 && a.path) a.path.forEach(n => { const g = clamp((tt - 0.8) / 0.8, 0, 1), sw2 = SW[n]; const xx = CTL[0] + (sw2[0] - CTL[0]) * g, yy = CTL[1] + 22 + (sw2[1] - 20 - CTL[1] - 22) * g; d += R(xx - 26, yy - 8, 52, 16, 'full', 4) + T(xx, yy + 4, 'flow-mod', 'nb-w', 'middle', 'style="font-size:8.5px"'); }); }
            const t2 = a.pin ? tt - 1.6 : tt;
            if (a.path && t2 > 0 && !a.drop) { const pts = a.path.map(n => SW[n]); const [x, y] = along(pts, clamp(t2 / (0.5 * pts.length), 0, 1)); d += C(x, y, 7, 'on'); }
            return d;
          };
          ly.full(stat(), ''); anim(api, now => ly.dyn(dyn(now)));
          const send = (src, dst) => {
            const s0 = HOST[src], has = sd.tables[s0].find(e => e.m === `dst=${dst}`);
            if (has) {
              if (has.a === 'drop') { has.n++; sd.anim = { t0: performance.now(), path: [s0], drop: true }; sd.log = `${src}→${dst}: matched "drop" in ${s0}'s table. Blocked in the data plane.`; }
              else { const path = [s0]; let cur = s0; for (let g = 0; g < 5 && cur !== HOST[dst]; g++) { const e = sd.tables[cur].find(x => x.m === `dst=${dst}`); if (!e) break; e.n++; if (e.a === 'local') break; cur = e.a.replace('out:', ''); path.push(cur); } sd.fwd++; sd.anim = { t0: performance.now(), path }; sd.log = `${src}→${dst}: every switch had a matching rule. No controller involved.`; }
            } else {
              sd.pin++;
              if (sd.block && src === 'h2' && dst === 'h3') { sd.tables[s0].push({ m: `dst=${dst}`, a: 'drop', n: 1 }); sd.mods++; sd.anim = { t0: performance.now(), pin: true, path: [s0], drop: true }; sd.log = 'Controller policy says h2 may not reach h3: it installs a drop rule at S2.'; }
              else {
                const path = bfs(s0, HOST[dst], sd.down);
                if (!path) { sd.log = 'No path left: the controller cannot route around this.'; sd.anim = { t0: performance.now(), pin: true, path: [s0], drop: true }; }
                else { path.forEach((n, i) => { sd.tables[n] = sd.tables[n].filter(e => e.m !== `dst=${dst}`); sd.tables[n].push({ m: `dst=${dst}`, a: i === path.length - 1 ? 'local' : 'out:' + path[i + 1], n: 1 }); sd.mods++; }); sd.anim = { t0: performance.now(), pin: true, path }; sd.log = `Table miss at ${s0} → packet-in → controller computes ${path.join('→')} → ${path.length} flow-mods.`; sd.fwd++; }
              }
            }
            ly.full(stat(), ''); api.refresh();
          };
          onId(api, id => {
            if (id[0] === 'L') { const k = lk(id.slice(1, 3), id.slice(3, 5)); if (sd.down.has(k)) sd.down.delete(k); else { sd.down.add(k); Object.keys(sd.tables).forEach(n => sd.tables[n] = sd.tables[n].filter(e => { const nx = e.a.replace('out:', ''); return !(e.a.startsWith('out:') && lk(n, nx) === k); })); sd.log = `Link ${k} failed: switches report it, the controller deletes flows that used it. The next packet will be rerouted.`; api.toast('Port down → flows removed'); } }
            else sd.sel = id;
            ly.full(stat(), ''); api.refresh();
          });
          const o = over(api, `<button class="sbtn pri" data-s="h1:h3">h1 → h3</button><button class="sbtn" data-s="h2:h3">h2 → h3</button><button class="sbtn" data-s="h4:h2">h4 → h2</button><button class="sbtn ${sd.block ? 'pri' : ''}" data-a="blk">Policy: block h2→h3</button><button class="sbtn" data-a="x">Clear</button>`);
          onBtn(o, (b, d) => {
            if (d.s) { const [a2, b2] = d.s.split(':'); send(a2, b2); }
            if (d.a === 'blk') { sd.block = !sd.block; b.classList.toggle('pri', sd.block); Object.keys(sd.tables).forEach(n => sd.tables[n] = sd.tables[n].filter(e => !(n === 'S2' && e.m === 'dst=h3'))); sd.log = sd.block ? 'Policy added at the controller. It applies at the next table miss.' : 'Policy removed.'; ly.full(stat(), ''); api.refresh(); }
            if (d.a === 'x') { const blk = sd.block; Object.assign(sd, sdnInit(), { block: blk }); ly.full(stat(), ''); api.refresh(); }
          });
        },
        code: st => { const sd = st.sdn, n = sd.sel, ents = sd.tables[n]; return code(`$ ovs-ofctl dump-flows ${n.toLowerCase()}`, [...ents.map(e => [`cookie=0x0, table=0, n_packets=${e.n}, priority=100,ip,nw_dst=10.0.0.${e.m.slice(-1)} actions=${e.a === 'drop' ? 'drop' : e.a === 'local' ? 'output:"' + e.m.slice(4) + '"' : 'output:"to-' + e.a.slice(4).toLowerCase() + '"'}`, 'txt']), ['cookie=0x0, table=0, n_packets=' + sd.pin + ', priority=0 actions=CONTROLLER:65535', 'txt'], '', '# the controller side (Ryu-style Python, abridged):', ['def packet_in(ev):', 'py'], ['    path = shortest_path(ev.switch, host_location(ev.dst))', 'py'], ['    for sw, out_port in path:', 'py'], ['        sw.send(FlowMod(match=Match(ipv4_dst=ev.dst),', 'py'], ['                        actions=[Output(out_port)]))', 'py']], [ents.length], 'sh'); },
        panel: st => { const sd = st.sdn; return { title: 'Control vs data plane', rows: [{ k: 'Packet-ins', sub: 'trips to the controller', v: sd.pin }, { k: 'Flow-mods', sub: 'rules installed', v: sd.mods }, { k: 'Forwarded', sub: 'packets delivered', v: sd.fwd, hl: true }, { k: 'Links down', v: sd.down.size }], foot: 'Click a switch to see its table in the panel; click a link to fail or restore it. Real controllers also install rules proactively, so most packets never wait for a packet-in.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'RDMA, RoCE and AI clusters', tag: 'Deep dive',
        body: `<p>Training a large model splits work over thousands of GPUs that must swap gradients every step (<b>all-reduce</b>). Through the normal TCP stack, each message is copied by the CPU and processed by the kernel. <b>RDMA</b> lets the network card read and write application memory directly: no copies, no kernel. <b>RoCE</b> runs RDMA over Ethernet, which needs a network that almost never drops packets.</p>`,
        note: ['Why losses hurt so much', 'All-reduce is a lockstep: every GPU waits for the slowest link. Many RoCE NICs recover from loss with go-back-N retransmission, so one drop costs a lot. Fabrics use Priority Flow Control (pause frames) and ECN-based congestion control to stay near-lossless. Background on GPUs: ' + cc('gpu', 'GPUs') + '.'],
        scene(api) {
          const st = api.st, rd = st.rd;
          const drawCopy = now => {
            let s = '';
            const lane = (y, path, title, speed, cls) => {
              let g = T(20, y - 30, title, 'nb-b', 'start', 'style="font-size:12.5px"');
              const n = path.length, w = 650 / n;
              path.forEach(([lab, kind], i) => { const x = 20 + i * w; g += R(x + 2, y - 18, w - 6, 50, kind === 'kernel' ? 'badsoft' : kind === 'hw' ? 'acc' : kind === 'net' ? 'grey' : 'alt', 7); const words = lab.split(' '), half = Math.ceil(words.length / 2); g += T(x + w / 2, y + 2, words.slice(0, half).join(' '), kind === 'net' ? 'nb-w' : 'nb-s', 'middle', 'style="font-size:9.5px;fill:' + (kind === 'net' ? '#fff' : 'var(--ink)') + '"') + T(x + w / 2, y + 16, words.slice(half).join(' '), kind === 'net' ? 'nb-w' : 'nb-s', 'middle', 'style="font-size:9.5px;fill:' + (kind === 'net' ? '#fff' : 'var(--ink)') + '"'); });
              const t = ((now - rd.t0) / speed) % 1.25, x = 20 + clamp(t, 0, 1) * 650;
              g += C(x, y + 38, 6, cls);
              return g;
            };
            s += lane(70, TCPPATH, 'TCP sockets: 2 CPU copies, kernel on both ends', 5200, 'bad');
            s += lane(200, RDMAPATH, 'RDMA (InfiniBand / RoCE): zero-copy, kernel bypass', 1500, 'good');
            s += T(20, 290, 'red = CPU + kernel work · teal = done by the network card · same distance, less work', 'nb-s', 'start', 'style="font-size:10px"');
            s += R(20, 304, 650, 70, 'alt', 10) + T(34, 326, 'Typical small-message latency (illustrative orders of magnitude):', 'nb-s', 'start') + T(34, 346, 'kernel TCP: around 10+ µs per message, with CPU busy on copies', 'nb-m', 'start', 'style="font-size:11px"') + T(34, 364, 'RDMA: a few µs, CPU free for computation', 'nb-m', 'start', 'style="font-size:11px;fill:var(--accent)"');
            api.svg(SVG(W, 384, s));
          };
          const drawAr = now => {
            const N = rd.n, tIdeal = 2 * (N - 1) / N * rd.gb * 8 / rd.bw, t = tIdeal * (rd.slow ? 4 : 1);
            let s = T(20, 22, `ring all-reduce: ${N} GPUs, ${rd.gb} GB of gradients, ${rd.bw} Gbit/s links`, 'nb-b', 'start', 'style="font-size:12.5px"');
            const cx = 200, cy = 200, r = 130, ph = ((now - rd.t0) / 1800) % 1;
            for (let i = 0; i < N; i++) {
              const a = i / N * Math.PI * 2 - Math.PI / 2, b = (i + 1) / N * Math.PI * 2 - Math.PI / 2, x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a), x2 = cx + r * Math.cos(b), y2 = cy + r * Math.sin(b), slow = rd.slow && i === 2;
              s += L(x1, y1, x2, y2, slow ? 'bad' : 'acc', `style="stroke-width:${slow ? 2 : 3.5}"`);
              const f = slow ? (ph * 0.25 + 0.0) % 1 : ph; const px = x1 + (x2 - x1) * f, py = y1 + (y2 - y1) * f; s += R(px - 5, py - 5, 10, 10, slow ? 'bad' : 'hot', 2);
              s += R(x1 - 20, y1 - 14, 40, 28, 'dark', 7) + T(x1, y1 + 4, 'GPU' + i, 'nb-w', 'middle', 'style="font-size:9.5px"');
            }
            s += T(cx, cy - 4, 'each step:', 'nb-s', 'middle') + T(cx, cy + 14, 'reduce-scatter', 'nb-m', 'middle', 'style="font-size:11px"') + T(cx, cy + 30, '+ all-gather', 'nb-m', 'middle', 'style="font-size:11px"');
            s += R(380, 60, 290, 250, 'alt', 12);
            s += T(396, 86, 'time per all-reduce', 'nb-s', 'start') + T(396, 116, `2 × (N−1)/N × size / bandwidth`, 'nb-m', 'start', 'style="font-size:11px"');
            s += T(396, 146, `= 2 × ${N - 1}/${N} × ${rd.gb * 8} Gbit / ${rd.bw}`, 'nb-m', 'start', 'style="font-size:11px"');
            s += T(396, 182, `= ${(tIdeal * 1000).toFixed(0)} ms`, 'nb-b', 'start', 'style="font-size:20px;fill:var(--accent)"');
            if (rd.slow) s += T(396, 216, `one congested link at ¼ speed:`, 'nb-s', 'start', 'style="fill:var(--bad)"') + T(396, 244, `= ${(t * 1000).toFixed(0)} ms for EVERY GPU`, 'nb-b', 'start', 'style="font-size:16px;fill:var(--bad)"');
            s += T(396, 290, 'nearly independent of N: bandwidth is what matters', 'nb-s', 'start', 'style="font-size:9.5px"');
            api.svg(SVG(W, 380, s));
          };
          rd.t0 = performance.now(); anim(api, now => rd.tab === 'copy' ? drawCopy(now) : drawAr(now));
          const o = over(api, '');
          const wire = () => {
            o.innerHTML = tabs([['copy', 'Copy path'], ['ar', 'All-reduce']], rd.tab) + (rd.tab === 'ar' ? sm('rd-n', 'GPUs', 4, 16, rd.n) + sm('rd-g', 'GB', 1, 20, rd.gb) + `<button class="sbtn ${rd.slow ? 'pri' : ''}" data-a="slow">One slow link</button>` : '');
            if (rd.tab === 'ar') { bind(o, 'rd-n', v => { rd.n = v; api.refresh(); }); bind(o, 'rd-g', v => { rd.gb = v; api.refresh(); }); }
          };
          wire();
          onBtn(o, (b, d) => { if (d.tab) { rd.tab = d.tab; wire(); } if (d.a === 'slow') { rd.slow = !rd.slow; b.classList.toggle('pri', rd.slow); if (rd.slow) api.toast('One straggler link slows the whole ring'); } api.refresh(); });
        },
        code: st => st.rd.tab === 'copy' ? code('Two ways to send a buffer (C, abridged)', ['// sockets: the kernel copies buf into its own memory', 'send(fd, buf, len, 0);', '', '// RDMA verbs: register memory once, then the NIC', '// writes straight into the peer\'s registered buffer', 'mr = ibv_reg_mr(pd, buf, len, IBV_ACCESS_LOCAL_WRITE);', 'wr.opcode = IBV_WR_RDMA_WRITE;', 'wr.wr.rdma.remote_addr = peer_addr;  wr.wr.rdma.rkey = peer_rkey;', 'ibv_post_send(qp, &wr, &bad_wr);   // no syscall per message'], [1, 8]) : code('What a training framework calls', ['import torch.distributed as dist', 'dist.init_process_group("nccl")     # NCCL uses RDMA when available', 'loss.backward()', 'for p in model.parameters():', '    dist.all_reduce(p.grad)          # every GPU gets the sum', '    p.grad /= dist.get_world_size()', '', '# NCCL picks ring or tree algorithms and spreads', '# traffic over every NIC (often 8 per server)'], [4], 'py'),
        panel: st => { const rd = st.rd, t = 2 * (rd.n - 1) / rd.n * rd.gb * 8 / rd.bw; return rd.tab === 'copy' ? { title: 'Per message', rows: [{ k: 'CPU copies', v: 'TCP 2 · RDMA 0', hl: true }, { k: 'Kernel involved', v: 'TCP yes · RDMA no' }, { k: 'Needs lossless fabric', v: 'RoCE: nearly' }, { k: 'Transport', v: 'InfiniBand or RoCEv2 (UDP 4791)' }], foot: 'RoCEv2 wraps InfiniBand transport packets in UDP/IP, port 4791, so they can be routed across a Clos fabric.' } : { title: 'All-reduce budget', rows: [{ k: 'GPUs in ring', v: rd.n }, { k: 'Gradient size', v: rd.gb + ' GB' }, { k: 'Ideal time', v: (t * 1000).toFixed(0) + ' ms', hl: true }, { k: 'With one slow link', v: (t * 4000).toFixed(0) + ' ms' }], foot: 'Real jobs overlap communication with computation and use several NICs per server, but the lockstep remains: the fabric must be fast, flat (1:1) and nearly lossless.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Racks hang off ToR switches; spine-leaf (Clos) fabrics give every rack many equal paths, and ECMP hashes flows across them. East-west traffic dominates, so oversubscription matters. VXLAN overlays give tenants virtual networks; SDN controllers program flow tables; AI clusters push for RDMA over near-lossless, non-blocking fabrics. Click a slab.</p>`,
        quiz: [
          { q: 'In a 4-spine leaf-spine fabric, one spine fails. What happens to cross-rack capacity?', o: ['Drops to zero until it is repaired', 'Drops by about a quarter; flows rehash onto the other 3 spines', 'Unchanged', 'Halves'], a: 1, why: 'ECMP removes the dead next hop and spreads flows over the remaining equal-cost paths.' },
          { q: 'A leaf has 48×25G server ports and 4×100G uplinks. Its oversubscription is…', o: ['1:1', '3:1', '12:1', '1:3'], a: 1, why: '1,200 Gbit/s down vs 400 Gbit/s up = 3:1.' },
          { q: 'What does the VNI in a VXLAN header identify?', o: ['The physical switch port', 'Which tenant\'s virtual network the inner frame belongs to', 'The VM\'s MAC address', 'The spine to use'], a: 1, why: 'The 24-bit VNI separates tenants, even when they use the same inner IP addresses.' },
        ],
        scene(api) { recap(api, [['rdma', 'RDMA', 'zero-copy, near-lossless fabric'], ['sdn', 'SDN', 'controller writes match → action'], ['vx', 'VXLAN', 'UDP 4789, 24-bit VNI'], ['ew', 'EAST-WEST', 'oversubscription = down ÷ up'], ['ecmp', 'ECMP', 'hash the 5-tuple, spread flows'], ['clos', 'CLOS', 'every leaf to every spine'], ['tor', 'ToR', 'a switch on every rack']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Spine-leaf', sub: 'Clos, 1953', v: '3 hops' }, { k: 'ECMP', sub: 'per-flow hashing', v: 'in order' }, { k: 'Oversubscription', sub: 'AI fabrics', v: '1:1' }, { k: 'VXLAN', sub: 'overhead', v: '50 B' }, { k: 'SDN', sub: 'OpenFlow, 2008', v: 'flow tables' }, { k: 'RoCEv2', sub: 'UDP port', v: '4791' }] }),
      },
    ],
  });
})();
