// Networks course · lesson 'routing' (NETK helper + lesson)
(() => {
  // Shared helpers for the Computer Networks course. Every lesson carries this guarded copy,
  // because load order is not guaranteed.
  window.NETK = window.NETK || (() => {
    if (!document.getElementById('nk-css')) {
      const css = document.createElement('style'); css.id = 'nk-css';
      css.textContent = `svg .nk-t{fill:var(--ink);font:600 12px var(--sans)} svg .nk-b{fill:var(--ink);font:800 14px var(--sans)} svg .nk-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .nk-s{fill:var(--ink2);font:600 11px var(--mono)} svg .nk-m{fill:var(--ink);font:700 12px var(--mono)} svg .nk-w{fill:#fff;font:700 12px var(--mono)} svg .nk-wb{fill:#fff;font:800 14px var(--sans)}
        svg .nk-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .nk-r.alt{fill:var(--panel2)} svg .nk-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .nk-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .nk-r.full{fill:var(--accent);stroke:var(--accent)} svg .nk-r.hot{fill:var(--on);stroke:var(--on)}
        svg .nk-r.bad{fill:var(--bad);stroke:var(--bad)} svg .nk-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .nk-r.good{fill:#3fa34d;stroke:#3fa34d} svg .nk-r.goodsoft{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
        svg .nk-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .nk-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .nk-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .nk-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .nk-r.term{fill:#1b1d22;stroke:#30333a}
        svg .nk-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .nk-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .nk-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .nk-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .nk-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .nk-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .nk-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:nk-flow .5s linear infinite}
        svg .nk-l.acc{stroke:var(--accent);stroke-width:2.5} svg .nk-l.on{stroke:var(--on);stroke-width:3} svg .nk-l.bad{stroke:var(--bad);stroke-width:2.5} svg .nk-l.good{stroke:#3fa34d;stroke-width:2.5}
        svg .nk-l.thin{stroke-width:1;stroke:var(--line)} svg .nk-l.dash{stroke-dasharray:5 4} svg .nk-l.fat{stroke-width:5}
        svg .nk-dot{fill:var(--accent)} svg .nk-dot.on{fill:var(--on)} svg .nk-dot.bad{fill:var(--bad)} svg .nk-dot.good{fill:#3fa34d} svg .nk-dot.ink{fill:var(--ink3)}
        svg .nk-land{fill:color-mix(in srgb,var(--ink3) 22%,var(--panel));stroke:color-mix(in srgb,var(--ink3) 40%,var(--panel));stroke-width:1}
        svg .nk-sea{fill:color-mix(in srgb,var(--accent) 7%,var(--panel))}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .nk-r{stroke:var(--accent);stroke-width:2.5}
        a.nk-a{color:var(--accent);font-weight:700}
        svg .nk-pop{animation:nk-pop .35s ease-out} @keyframes nk-pop{from{opacity:0}}
        @keyframes nk-flow{to{stroke-dashoffset:-14}} @keyframes nk-blink{50%{opacity:.2}} svg .nk-blink{animation:nk-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="nk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="nk-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="nk-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="nk-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="nk-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'nk-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="nk-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="nk-l ${c}" d="${d}" ${ex}/>`;
    const C = (x, y, r, c = '', ex = '') => `<circle class="nk-dot ${c}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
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
        if (!c) c = t.startsWith('$ ') ? 'p' : t.startsWith(';') ? 'nk-tc' : 'nk-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'nk-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="nk-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="nk-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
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
    const cc = (id, label) => `<a class="nk-a" href="../computer/index.html#/${id}">${label}</a>`;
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
    return { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, hlLine, over, every, anim, onId, onBtn, ease, cc, slider, recap };
  })();
})();
// Networks course · Routing & BGP
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, slider, recap } = window.NETK;
  const W = 690;

  // ---------- step 1: longest-prefix match ----------
  const ip2n = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const o = m.slice(1).map(Number); if (o.some(x => x > 255)) return null; return ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0; };
  const n2ip = n => [24, 16, 8, 0].map(k => (n >>> k) & 255).join('.');
  const mask = len => len === 0 ? 0 : (0xffffffff << (32 - len)) >>> 0;
  const ROUTES = [
    { p: '0.0.0.0/0', via: 'via 203.0.113.1', note: 'default: upstream ISP' },
    { p: '10.0.0.0/8', via: 'via 10.255.0.1', note: 'company WAN' },
    { p: '10.1.0.0/16', via: 'via 10.1.255.1', note: 'London office' },
    { p: '10.1.2.0/24', via: 'via 10.1.2.1', note: 'London lab' },
    { p: '192.168.0.0/16', via: 'dev eth1', note: 'directly connected' },
    { p: '198.51.100.0/24', via: 'via 192.0.2.9', note: 'customer A' },
    { p: '198.51.100.128/25', via: 'via 192.0.2.10', note: 'customer B (half of A\'s block)' },
  ].map(r => { const [a, l] = r.p.split('/'); return { ...r, net: ip2n(a), len: +l }; });
  function lpm(dst) {
    let best = null;
    const rows = ROUTES.map(r => {
      let k = -1; for (let i = 0; i < r.len; i++) if (((dst >>> (31 - i)) & 1) !== ((r.net >>> (31 - i)) & 1)) { k = i; break; }
      const ok = k < 0; if (ok && (!best || r.len > best.len)) best = r; return { r, ok, k };
    });
    return { rows, best };
  }

  // ---------- step 2: link state (Dijkstra) ----------
  const GN = { A: [70, 200], B: [215, 80], C: [215, 320], D: [360, 200], E: [505, 80], F: [505, 320], G: [630, 200] };
  const GE = [['A', 'B', 2], ['A', 'C', 5], ['B', 'C', 2], ['B', 'D', 4], ['C', 'D', 1], ['B', 'E', 7], ['D', 'E', 2], ['D', 'F', 6], ['C', 'F', 8], ['E', 'G', 3], ['F', 'G', 2], ['E', 'F', 1]];
  function dijkstra(src, cut) {
    const N = Object.keys(GN), dist = {}, prev = {}, done = new Set(), snaps = [];
    N.forEach(n => { dist[n] = Infinity; prev[n] = null; }); dist[src] = 0;
    snaps.push({ cur: null, dist: { ...dist }, prev: { ...prev }, done: new Set(), rel: [], line: 1 });
    while (true) {
      let u = null; N.forEach(n => { if (!done.has(n) && dist[n] < Infinity && (u === null || dist[n] < dist[u])) u = n; });
      if (u === null) break;
      done.add(u); const rel = [];
      GE.forEach(([a, b, w], i) => {
        if (cut.has(i) || (a !== u && b !== u)) return;
        const v = a === u ? b : a; if (done.has(v)) return;
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; rel.push(i); }
      });
      snaps.push({ cur: u, dist: { ...dist }, prev: { ...prev }, done: new Set(done), rel, line: rel.length ? 6 : 4 });
    }
    snaps.push({ ...snaps[snaps.length - 1], cur: null, rel: [], line: 8 });
    return snaps;
  }
  const nextHop = (sn, src, d) => { if (d === src || sn.dist[d] === Infinity) return null; let n = d; while (sn.prev[n] && sn.prev[n] !== src) n = sn.prev[n]; return n; };

  // ---------- step 3: distance vector ----------
  const DN = { A: [90, 120], B: [250, 120], C: [410, 120], D: [570, 120] };
  const DE = [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['B', 'D', 6]];
  const INF = 16;
  const dvInit = () => ({ d: { A: 3, B: 2, C: 1, D: 0 }, nh: { A: 'B', B: 'C', C: 'D', D: '-' }, cut: new Set(), round: 0, hist: [{ A: 3, B: 2, C: 1 }], pr: false, auto: false });
  function dvRound(dv) {
    const nd = {}, nn = {};
    Object.keys(DN).forEach(n => {
      if (n === 'D') { nd.D = 0; nn.D = '-'; return; }
      let best = INF, via = '–';
      DE.forEach(([a, b, w], i) => {
        if (dv.cut.has(i) || (a !== n && b !== n)) return;
        const m = a === n ? b : a;
        const adv = dv.pr && dv.nh[m] === n ? INF : dv.d[m];   // poison reverse: tell the next hop "∞"
        const c = Math.min(INF, w + adv); if (c < best || (c === best && m < via)) { best = c; via = m; }
      });
      nd[n] = best; nn[n] = best >= INF ? '–' : via;
    });
    dv.d = nd; dv.nh = nn; dv.round++; dv.hist.push({ A: nd.A, B: nd.B, C: nd.C }); if (dv.hist.length > 22) dv.hist.shift();
  }

  // ---------- steps 4-6: BGP between autonomous systems ----------
  const AS = {
    3356: { n: 'Lumen', x: 190, y: 84, t1: 1 }, 1299: { n: 'Arelion', x: 345, y: 34, t1: 1 }, 174: { n: 'Cogent', x: 500, y: 84, t1: 1 },
    36561: { n: 'YouTube', x: 66, y: 172 }, 64500: { n: 'Your ISP', x: 250, y: 186 }, 64501: { n: 'Mobile ISP', x: 440, y: 186 }, 3491: { n: 'PCCW Global', x: 616, y: 172 },
    32934: { n: 'Facebook', x: 110, y: 312 }, 64503: { n: 'Small ISP', x: 345, y: 312 }, 17557: { n: 'Pakistan Tel.', x: 616, y: 308 },
  };
  const LINKS = [[3356, 1299, 'pp'], [1299, 174, 'pp'], [3356, 174, 'pp'], [36561, 3356, 'cp'], [64500, 3356, 'cp'], [64500, 1299, 'cp'], [64501, 1299, 'cp'], [64501, 174, 'cp'],
    [3491, 174, 'cp'], [17557, 3491, 'cp'], [64503, 64501, 'cp'], [32934, 3356, 'cp'], [64500, 64503, 'pp'], [64500, 32934, 'pp']];
  const lk = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  // relationship of b as seen from a
  const rel = (a, b) => { for (const [x, y, t] of LINKS) { if (t === 'pp' && ((x == a && y == b) || (x == b && y == a))) return 'peer'; if (t === 'cp' && x == a && y == b) return 'prov'; if (t === 'cp' && x == b && y == a) return 'cust'; } return null; };
  const LP = { cust: 200, peer: 100, prov: 50 };
  const nbrs = (a, down) => LINKS.filter(([x, y]) => (x == a || y == a) && !down.has(lk(x, y))).map(([x, y]) => +(x == a ? y : x));
  const pfx = s => { const [a, l] = s.split('/'); return { net: ip2n(a), len: +l }; };
  const better = (r1, r2) => !r2 || r1.lp > r2.lp || (r1.lp === r2.lp && (r1.path.length < r2.path.length || (r1.path.length === r2.path.length && r1.from < r2.from)));
  // anns: [{o, p, prep:{nbr: extraCopies}}]; opt: {lp:{'a>b':v}, down:Set, rov:Set, roa:{p:{o, max}}}
  function bgp(anns, opt = {}) {
    const down = opt.down || new Set(), rov = opt.rov || new Set(), roa = opt.roa || {}, lpo = opt.lp || {};
    const ids = Object.keys(AS).map(Number);
    let best = {}; ids.forEach(a => best[a] = {});
    anns.forEach(an => best[an.o][an.p] = { path: [], from: null, lp: 1000, prep: an.prep || {} });
    const rounds = []; let adj = {};
    for (let it = 0; it < 14; it++) {
      const nadj = {}; ids.forEach(a => nadj[a] = {});
      const msgs = [];
      ids.forEach(a => Object.entries(best[a]).forEach(([p, r]) => {
        nbrs(a, down).forEach(b => {
          if (r.from !== null && rel(a, r.from) !== 'cust' && rel(a, b) !== 'cust') return; // valley-free export rule
          if (b === r.from) return;
          const extra = r.from === null && r.prep[b] ? Array(r.prep[b]).fill(a) : [];
          const path = [a, ...extra, ...r.path];
          if (path.includes(b)) return;                                        // loop prevention
          const origin = path[path.length - 1], ro = roa[p], P = pfx(p);
          if (rov.has(b) && ro && (ro.o !== origin || P.len > ro.max)) return; // RPKI origin validation
          (nadj[b][p] = nadj[b][p] || []).push({ path, from: a, lp: lpo[b + '>' + a] ?? LP[rel(b, a)] });
          const key = a + '>' + b + ':' + p, old = (adj[b] && adj[b][p] || []).find(x => x.from === a);
          if (!old || old.path.join() !== path.join()) msgs.push([a, b, p]);
        });
      }));
      const nbest = {}; let changed = false;
      ids.forEach(a => {
        nbest[a] = {};
        anns.forEach(an => { if (an.o === a) nbest[a][an.p] = best[a][an.p]; });
        Object.entries(nadj[a]).forEach(([p, cands]) => { if (nbest[a][p] && nbest[a][p].from === null) return; let bb = null; cands.forEach(c => { if (better(c, bb)) bb = c; }); nbest[a][p] = bb; });
        const k1 = Object.entries(best[a]).map(([p, r]) => p + r.path.join(' ')).sort().join('|'), k2 = Object.entries(nbest[a]).map(([p, r]) => p + r.path.join(' ')).sort().join('|');
        if (k1 !== k2) changed = true;
      });
      adj = nadj; best = nbest;
      rounds.push(msgs);
      if (!changed && !msgs.length) break;
      if (!changed && it > 0) { break; }
    }
    return { best, adj, rounds: rounds.filter(r => r.length) };
  }
  // where does traffic from AS x to address dst end up? (LPM at every hop)
  function walk(sim, x, dst) {
    const hops = [x]; let cur = x;
    for (let i = 0; i < 12; i++) {
      const own = Object.keys(sim.best[cur]).find(p => { const P = pfx(p); return sim.best[cur][p].from === null && ((dst & mask(P.len)) >>> 0) === P.net; });
      if (own) return { hops, end: cur, p: own };   // inside its own network: delivered internally
      let bp = null; Object.keys(sim.best[cur]).forEach(p => { const P = pfx(p); if (((dst & mask(P.len)) >>> 0) === P.net && (!bp || P.len > pfx(bp).len)) bp = p; });
      if (!bp) return { hops, end: null };
      const r = sim.best[cur][bp]; if (r.from === null) return { hops, end: cur, p: bp };
      cur = r.from; hops.push(cur);
    }
    return { hops, end: null };
  }
  // draw the AS graph
  function asGraph(o = {}) {
    let s = '';
    const pos = a => [AS[a].x, AS[a].y], down = o.down || new Set(), live = o.live || new Set(), hl = o.path || [];
    const onPath = new Set(); for (let i = 0; i + 1 < hl.length; i++) onPath.add(lk(hl[i], hl[i + 1]));
    LINKS.forEach(([a, b, t]) => {
      const [x1, y1] = pos(a), [x2, y2] = pos(b), k = lk(a, b), dn = down.has(k);
      const cls = dn ? 'bad dash' : onPath.has(k) ? (o.pathCls || 'on') + ' fat' : live.has(k) ? 'live' : t === 'pp' ? 'acc dash' : '';
      s += `<g data-id="L${k}">` + L(x1, y1, x2, y2, cls) + L(x1, y1, x2, y2, '', 'style="stroke:transparent;stroke-width:14"') + '</g>';
      if (dn) s += T((x1 + x2) / 2, (y1 + y2) / 2 + 4, '✂', 'nk-b', 'middle', 'style="fill:var(--bad)"');
    });
    Object.entries(AS).forEach(([a, v]) => {
      const cls = (o.fill && o.fill[a]) || (v.t1 ? 'dark' : ''), w = 104, sel = o.sel == a;
      const white = ['dark', 'full', 'hot', 'bad', 'good'].includes(cls);
      s += `<g data-id="A${a}">` + R(v.x - w / 2, v.y - 20, w, 40, cls, 9, sel ? 'style="stroke:var(--on);stroke-width:3.5"' : '') + T(v.x, v.y - 3, 'AS' + a, white ? 'nk-w' : 'nk-m', 'middle', 'style="font-size:11.5px"') + T(v.x, v.y + 12, esc(v.n), white ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10px' + (white ? ';font-weight:600' : '') + '"') + '</g>';
      if (o.label && o.label[a]) s += T(v.x, v.y + (a == 1299 ? 32 : 33), esc(o.label[a]), 'nk-s', 'middle', 'style="font-size:9.5px;fill:var(--ink);paint-order:stroke;stroke:var(--panel);stroke-width:4px;stroke-linejoin:round"');
    });
    return s;
  }
  const legend = (x, y) => L(x, y, x + 26, y) + T(x + 32, y + 4, 'customer → provider (pays for transit)', 'nk-s', 'start', 'style="font-size:10px"') + L(x + 270, y, x + 296, y, 'acc dash') + T(x + 302, y + 4, 'peers (swap traffic free)', 'nk-s', 'start', 'style="font-size:10px"');

  // scenario sims for step 6
  const YT22 = '208.65.152.0/22', YT24 = '208.65.153.0/24', YT25a = '208.65.153.0/25', YT25b = '208.65.153.128/25';
  function ytSim(h) {
    const anns = [{ o: 36561, p: YT22 }];
    if (h.pk) anns.push({ o: 17557, p: YT24 });
    if (h.fight) anns.push({ o: 36561, p: YT25a }, { o: 36561, p: YT25b });
    return bgp(anns, { rov: h.rov ? new Set([3356, 1299, 174, 64501]) : new Set(), roa: { [YT22]: { o: 36561, max: 25 }, [YT24]: { o: 36561, max: 25 }, [YT25a]: { o: 36561, max: 25 }, [YT25b]: { o: 36561, max: 25 } } });
  }
  const FBW = '157.240.0.0/16', FBD = '129.134.30.0/23';
  const fbSim = h => bgp(h.wd ? [{ o: 32934, p: FBW }] : [{ o: 32934, p: FBW }, { o: 32934, p: FBD }]);

  Course.register({
    id: 'routing',
    state: () => ({
      lp: { dst: '10.1.2.77' },
      ls: { src: 'A', cut: new Set(), k: 999, auto: false },
      dv: dvInit(),
      bg: { o: 36561, r: -1, sel: 64500 },
      bp: { dst: 64503, peerDown: false, pref3356: false, prep: false },
      hj: { sc: 'yt', pk: false, rov: false, fight: false, wd: false, sel: 64500 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Longest prefix wins', tag: 'Play',
        body: `<p>A router doesn't know every address. Its <b>routing table</b> holds <b>prefixes</b>: <code>10.1.0.0/16</code> means "every address whose first 16 bits match". Often several match; the router picks the <b>longest</b>, most specific one. <code>0.0.0.0/0</code> matches everything: the <b>default route</b>.</p>
               <p>Type a destination and compare the bits.</p>`,
        note: ['Recap', 'An IP address is 32 bits, split into network and host parts (see ' + cc('network', 'Networks') + '). A core router holds about <b>a million</b> IPv4 prefixes and does this lookup for every packet, in nanoseconds, using tries or TCAM hardware.'],
        scene(api) {
          const st = api.st, lp = st.lp;
          const draw = () => {
            const dst = ip2n(lp.dst);
            const bx = i => 162 + i * 13 + Math.floor(i / 8) * 6;
            let s = T(20, 22, 'destination', 'nk-s', 'start');
            if (dst === null) { s += T(196, 22, 'type an IPv4 address like 10.1.2.77', 'nk-m', 'start'); api.svg(SVG(W, 420, s)); return; }
            s += T(20, 42, lp.dst, 'nk-b', 'start');
            for (let i = 0; i < 32; i++) { const b = (dst >>> (31 - i)) & 1; s += R(bx(i), 28, 11.5, 22, b ? 'full' : 'alt', 2) + T(bx(i) + 5.75, 43, b, b ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10.5px"'); }
            [0, 8, 16, 24].forEach(k => s += T(bx(k), 62, 'bit ' + k, 'nk-s', 'start', 'style="font-size:9px"'));
            const { rows, best } = lpm(dst);
            rows.forEach(({ r, ok, k }, j) => {
              const y = 74 + j * 42, win = r === best;
              s += R(14, y, 662, 36, win ? 'on' : '', 8);
              s += T(24, y + 16, r.p, 'nk-m', 'start', 'style="font-size:11.5px"') + T(24, y + 30, esc(r.note.replace(' (half of A\'s block)', '')), 'nk-s', 'start', 'style="font-size:9.5px"');
              for (let i = 0; i < 32; i++) {
                if (i >= r.len) { s += `<circle cx="${bx(i) + 5.75}" cy="${y + 18}" r="1.5" style="fill:var(--ink3)"/>`; continue; }
                const b = (r.net >>> (31 - i)) & 1, c = ok ? 'good' : i < k ? 'goodsoft' : i === k ? 'bad' : 'alt';
                s += R(bx(i), y + 7, 11.5, 22, c, 2) + T(bx(i) + 5.75, y + 22, b, c === 'good' || c === 'bad' ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10.5px"');
              }
              s += T(668, y + 22, ok ? (win ? '★ /' + r.len : '✓ /' + r.len) : '✗ bit ' + k, 'nk-m', 'end', ok ? (win ? 'style="font-weight:800"' : 'style="fill:#3fa34d"') : 'style="fill:var(--bad)"');
            });
            const y2 = 74 + rows.length * 42 + 6;
            s += R(14, y2, 662, 34, 'dark', 9) + T(30, y2 + 22, `→ ${best.p} wins (/${best.len}): forward ${best.via}`, 'nk-wb', 'start', 'style="font-size:13px"');
            api.svg(SVG(W, y2 + 100, s));
          };
          const PRE = ['10.1.2.77', '10.200.0.1', '8.8.8.8', '198.51.100.200'];
          const o = over(api, `<input class="sinput" id="rt-ip" value="${lp.dst}" spellcheck="false" style="width:150px;font-size:14px;padding:7px 10px">` + PRE.map(p => `<button class="sbtn" data-ip="${p}">${p}</button>`).join(''));
          const inp = o.querySelector('#rt-ip');
          inp.addEventListener('input', () => { lp.dst = inp.value.trim(); draw(); api.refresh(); });
          onBtn(o, b => { if (b.dataset.ip) { lp.dst = inp.value = b.dataset.ip; draw(); api.refresh(); } });
          draw();
        },
        code: st => { const d = ip2n(st.lp.dst), b = d === null ? null : lpm(d).best; return code('The lookup, two ways', ['$ ip route get ' + (d === null ? '…' : st.lp.dst), d === null ? '' : `${st.lp.dst} ${b.via}  # matched ${b.p}`, '', '// the obvious version: O(number of routes)', 'struct route *best = NULL;', 'for (r = table; r; r = r->next)', '    if ((dst & mask(r->len)) == r->net &&', '        (!best || r->len > best->len))', '        best = r;', '// real routers: a trie walks the bits, ≤ 32 steps'].map((l, i) => i < 2 ? [l, 'sh'] : l), d === null ? [0] : [1, 6, 7]); },
        panel: st => { const d = ip2n(st.lp.dst); if (d === null) return { title: 'Lookup', rows: [{ k: 'Destination', v: 'invalid' }] }; const { rows, best } = lpm(d); return { title: 'Lookup', rows: [{ k: 'Destination', v: st.lp.dst }, { k: 'Matching prefixes', v: rows.filter(x => x.ok).length }, { k: 'Winner', v: best.p, hl: true }, { k: 'Next hop', v: best.via.replace('via ', '') }], foot: 'Why longest? A more specific route is a deliberate exception: "all of 10/8 goes to the WAN, <b>except</b> the London /16". Remember this rule: it is what makes BGP hijacks work, at the end of this lesson.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Link-state: everyone draws the map', tag: 'Play',
        body: `<p>Who fills in those tables? Inside one network, routers run a <b>link-state</b> protocol (<b>OSPF</b> or <b>IS-IS</b>). Each router <b>floods</b> a list of its links and their costs to every other router, so all of them hold the same map. Then each runs <b>Dijkstra's</b> shortest-path algorithm from itself.</p>
               <p>Run it. Click a cost to cut a link; click a router to change the source.</p>`,
        note: ['1956', 'Edsger Dijkstra designed the algorithm in about 20 minutes at a café in Amsterdam in 1956, without pencil and paper, and published it in 1959. It now runs inside nearly every ISP network.'],
        scene(api) {
          const st = api.st, ls = st.ls; let snaps = dijkstra(ls.src, ls.cut), tm = null;
          const draw = () => {
            const sn = snaps[Math.min(ls.k, snaps.length - 1)];
            let s = '';
            const tree = new Set(); Object.entries(sn.prev).forEach(([v, u]) => { if (u && sn.done.has(v)) GE.forEach(([a, b], i) => { if ((a === u && b === v) || (a === v && b === u)) tree.add(i); }); });
            GE.forEach(([a, b, w], i) => {
              const [x1, y1] = GN[a], [x2, y2] = GN[b], cut = ls.cut.has(i), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
              s += L(x1, y1, x2, y2, cut ? 'bad dash' : sn.rel.includes(i) ? 'on fat' : tree.has(i) ? 'acc fat' : '');
              s += `<g data-id="e${i}">` + `<circle cx="${mx}" cy="${my}" r="13" class="nk-dot ${cut ? 'bad' : 'ink'}" style="${cut ? '' : 'fill:var(--panel);stroke:var(--line);stroke-width:1.5'}"/>` + T(mx, my + 4, cut ? '✂' : w, cut ? 'nk-w' : 'nk-m', 'middle', 'style="font-size:11.5px"') + '</g>';
            });
            Object.entries(GN).forEach(([n, [x, y]]) => {
              const cls = n === sn.cur ? 'hot' : sn.done.has(n) ? 'full' : n === ls.src ? 'acc' : '';
              s += `<g data-id="n${n}">` + `<circle cx="${x}" cy="${y}" r="24" class="nk-dot" style="fill:var(--${cls === 'hot' ? 'on' : cls === 'full' ? 'accent' : 'panel'});stroke:var(--${cls ? (cls === 'hot' ? 'on' : 'accent') : 'line'});stroke-width:2.5"/>` + T(x, y + 6, n, cls === 'hot' || cls === 'full' ? 'nk-wb' : 'nk-b', 'middle', 'style="font-size:17px"') + '</g>';
              const d = sn.dist[n];
              const py = y > 250 ? y + 30 : y - 50;
              s += R(x - 20, py, 40, 20, d === Infinity ? 'alt' : 'acc', 10) + T(x, py + 14, d === Infinity ? '∞' : d, 'nk-m', 'middle', 'style="font-size:11.5px"');
            });
            const msg = sn.line === 1 ? `Start: distance(${ls.src}) = 0, everyone else ∞` : sn.line === 8 ? 'Done: teal edges form the shortest-path tree' : `Visit ${sn.cur} (closest unvisited)` + (sn.rel.length ? ': found shorter paths to ' + sn.rel.map(i => GE[i][0] === sn.cur ? GE[i][1] : GE[i][0]).join(', ') : ': nothing improves');
            s += R(16, 384, 658, 34, 'alt', 9) + T(345, 406, esc(msg), 'nk-m');
            api.svg(SVG(W, 430, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const recompute = msg => { snaps = dijkstra(ls.src, ls.cut); ls.k = 999; draw(); api.refresh(); if (msg) api.toast(msg); };
          onId(api, id => {
            stop();
            if (id[0] === 'e') { const i = +id.slice(1); ls.cut.has(i) ? ls.cut.delete(i) : ls.cut.add(i); recompute(`Link ${GE[i][0]}–${GE[i][1]} ${ls.cut.has(i) ? 'down' : 'up'}: new LSA flooded, SPF rerun`); }
            else { ls.src = id.slice(1); recompute(); }
          });
          const o = over(api, `<button class="sbtn pri" data-a="run">▶ Run Dijkstra</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="heal">Restore links</button>`);
          onBtn(o, b => {
            const a = b.dataset.a; stop();
            if (a === 'run') { ls.k = 0; draw(); api.refresh(); tm = setInterval(() => { if (ls.k >= snaps.length - 1) return stop(); ls.k++; draw(); api.refresh(); }, 800); }
            if (a === 'step') { if (ls.k >= snaps.length - 1) ls.k = 0; else ls.k++; draw(); api.refresh(); }
            if (a === 'heal') { ls.cut.clear(); recompute(); }
          });
          api.onLeave(stop);
          draw();
        },
        code: st => { const sn = dijkstra(st.ls.src, st.ls.cut), k = Math.min(st.ls.k, sn.length - 1); return code('Dijkstra (shortest path first)', ['dist[*] = ∞; dist[src] = 0', 'unvisited = all routers', 'while unvisited not empty:', '    u = unvisited router with smallest dist', '    remove u from unvisited', '    for each link (u, v, cost) that is up:', '        if dist[u] + cost < dist[v]:', '            dist[v] = dist[u] + cost; prev[v] = u', '# next hop to d = first step on prev-chain from src'], [sn[k].line === 1 ? 0 : sn[k].line === 8 ? 8 : sn[k].line === 6 ? 7 : 3], 'py'); },
        panel: st => { const sn = dijkstra(st.ls.src, st.ls.cut), f = sn[sn.length - 1]; return { title: `Router ${st.ls.src}'s forwarding table`, rows: Object.keys(GN).filter(d => d !== st.ls.src).map(d => ({ k: 'to ' + d, sub: f.dist[d] === Infinity ? 'unreachable' : 'cost ' + f.dist[d], v: nextHop(f, st.ls.src, d) ? 'via ' + nextHop(f, st.ls.src, d) : '—', hl: false })), foot: 'Every router runs this on the same map, so their choices agree and packets don\'t loop. OSPF floods a new LSA within milliseconds of a link failure.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Distance-vector: rumours from neighbours', tag: 'Play',
        body: `<p>The older approach, <b>distance-vector</b> (RIP, 1988), needs no map. Each router just tells its neighbours "I can reach D at cost <i>n</i>", and picks the neighbour with the smallest cost + link. Simple, but <b>bad news travels slowly</b>: cut a link and routers can believe each other's stale rumours, <b>counting to infinity</b>.</p>
               <p>Cut C–D, then exchange rounds.</p>`,
        note: ['Why 16?', 'RIP defines 16 as "infinity" so counting stops quickly; the price is that no RIP network can be more than 15 hops wide. <b>Poison reverse</b> fixes two-router loops: never advertise a route back to the neighbour you use for it.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const dv = st.dv; let s = T(20, 22, 'every router\'s best route to D', 'nk-s', 'start');
            DE.forEach(([a, b, w], i) => {
              const [x1, y1] = DN[a], [x2, y2] = DN[b], cut = dv.cut.has(i), arc = a === 'B' && b === 'D';
              const d = arc ? `M${x1},${y1 + 24} C${x1 + 40},${y1 + 120} ${x2 - 40},${y1 + 120} ${x2},${y2 + 24}` : `M${x1 + 26},${y1} L${x2 - 26},${y2}`;
              s += `<g data-id="d${i}">` + P(d, cut ? 'bad dash' : 'fat', 'style="' + (cut ? '' : 'stroke:var(--line)') + '"') + P(d, '', 'style="stroke:transparent;stroke-width:16"') + '</g>';
              const mx = arc ? (x1 + x2) / 2 : (x1 + x2) / 2, my = arc ? y1 + 96 : y1 - 12;
              s += T(mx, my, cut ? '✂ cut' : 'cost ' + w, 'nk-s', 'middle', cut ? 'style="fill:var(--bad)"' : '');
            });
            Object.entries(DN).forEach(([n, [x, y]]) => {
              const d = dv.d[n], bad = d >= INF, isD = n === 'D';
              s += `<circle cx="${x}" cy="${y}" r="24" style="fill:var(--${isD ? 'accent' : 'panel'});stroke:var(--${isD ? 'accent' : 'line'});stroke-width:2.5"/>` + T(x, y + 6, n, isD ? 'nk-wb' : 'nk-b', 'middle', 'style="font-size:17px"');
              if (!isD) s += R(x - 42, y + 34, 84, 40, bad ? 'bad' : 'acc', 8) + T(x, y + 51, bad ? '∞ (16)' : 'cost ' + d, bad ? 'nk-w' : 'nk-m', 'middle', 'style="font-size:11.5px"') + T(x, y + 66, bad ? 'unreachable' : 'via ' + dv.nh[n], bad ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10px"');
            });
            // history chart
            const gx = 70, gy = 262, gw = 590, gh = 130, X = i => gx + i * gw / 21, Y = v => gy + gh - Math.min(v, INF) / INF * gh;
            s += R(gx, gy, gw, gh, '', 6) + T(gx, gy - 8, `cost to D after each exchange round (round ${dv.round})`, 'nk-s', 'start');
            [0, 4, 8, 12, 16].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v === 16 ? '∞' : v, 'nk-s', 'end'));
            const COLS = { A: 'var(--accent)', B: 'var(--on)', C: 'var(--bad)' };
            const lst = dv.hist[dv.hist.length - 1], labs = ['A', 'B', 'C'].map(n => ({ n, y: Y(lst[n]) + 4 })).sort((a, b) => a.y - b.y);
            labs.forEach((l, i) => { if (i && l.y < labs[i - 1].y + 12) l.y = labs[i - 1].y + 12; });
            ['A', 'B', 'C'].forEach(n => s += `<polyline points="${dv.hist.map((h, i) => `${X(i)},${Y(h[n])}`).join(' ')}" style="fill:none;stroke:${COLS[n]};stroke-width:2.5"/>`);
            labs.forEach(l => s += T(X(dv.hist.length - 1) + 8, l.y, l.n, 'nk-b', 'start', `style="fill:${COLS[l.n]};font-size:12px"`));
            api.svg(SVG(W, 410, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const round = () => { dvRound(st.dv); draw(); api.refresh(); const d = st.dv.d; if (d.A >= INF && d.B >= INF && d.C >= INF && st.dv.round > 1) { stop(); api.toast('Everyone finally agrees: D is unreachable'); } };
          onId(api, id => { const i = +id.slice(1); st.dv.cut.has(i) ? st.dv.cut.delete(i) : st.dv.cut.add(i); draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn pri" data-a="r">Exchange 1 round</button><button class="sbtn" data-a="auto">▶ Auto</button><button class="sbtn ${st.dv.pr ? 'pri' : ''}" data-a="pr">Poison reverse</button><button class="sbtn" data-a="x">Reset</button>`);
          onBtn(o, b => {
            const a = b.dataset.a;
            if (a === 'r') { stop(); round(); }
            if (a === 'auto') { if (tm) return stop(); tm = setInterval(round, 600); }
            if (a === 'pr') { st.dv.pr = !st.dv.pr; b.classList.toggle('pri', st.dv.pr); api.refresh(); }
            if (a === 'x') { stop(); const pr = st.dv.pr; st.dv = dvInit(); st.dv.pr = pr; draw(); api.refresh(); }
          });
          api.onLeave(stop);
          draw();
        },
        code: st => code('Distance-vector update (Bellman-Ford)', ['every 30 s (RIP), or when something changes:', '  for each neighbour m:', '    send m my table, except:', '      if poison_reverse and next_hop[d] == m:', '        tell m: cost[d] = 16   # "not via me!"', '  on receiving m\'s table:', '    for each destination d:', '      c = min(16, link_cost(m) + m.cost[d])', '      if c < cost[d] or next_hop[d] == m:', '        cost[d] = c; next_hop[d] = m'], st.dv.pr ? [3, 4] : [7, 8, 9], 'py'),
        panel: st => { const dv = st.dv; return { title: 'Tables (destination D)', rows: ['A', 'B', 'C'].map(n => ({ k: 'Router ' + n, sub: dv.d[n] >= INF ? 'unreachable' : 'via ' + dv.nh[n], v: dv.d[n] >= INF ? '∞' : dv.d[n], hl: dv.nh[n] !== '–' && dv.nh[dv.nh[n]] === n })).concat([{ k: 'Round', v: dv.round }]), foot: 'A highlighted row is in a <b>routing loop</b>: its next hop points straight back at it, so packets bounce until their TTL runs out. Link-state protocols converge much faster, which is why OSPF and IS-IS replaced RIP in ISPs.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The internet: a network of networks', tag: 'Play',
        body: `<p>The internet is ~75,000 <b>autonomous systems</b> (ASes): ISPs, clouds, universities, each with a number and its own internal routing. Between them runs <b>BGP</b>. An AS <b>announces</b> its prefixes; each neighbour adds its own number to the <b>AS path</b> and passes the route on, following money: customers' routes go to everyone, but a route from a peer or provider goes only to customers.</p>
               <p>Click an AS to make it the origin, then announce.</p>`,
        note: ['Valley-free', '"Your ISP" pays both its providers. It will never pass Lumen\'s routes to Arelion: that would make it carry traffic between two giants, for free. Relationships drawn here are simplified.'],
        scene(api) {
          const st = api.st, bg = st.bg; let tm = null, sim = bgp([{ o: bg.o, p: '203.0.113.0/24' }]);
          const draw = () => {
            const nR = sim.rounds.length, r = bg.r < 0 ? nR : bg.r;
            // state after r rounds: replay a shorter sim
            const part = r >= nR ? sim : partial(r);
            const live = new Set(r < nR && r >= 0 ? (sim.rounds[r] || []).map(([a, b]) => lk(a, b)) : []);
            const label = {}, fill = {};
            Object.keys(AS).forEach(a => { const rr = part.best[a]['203.0.113.0/24']; if (+a === bg.o) { label[a] = 'origin'; fill[a] = 'hot'; } else if (rr) { label[a] = rr.path.join(' '); fill[a] = AS[a].t1 ? 'dark' : 'acc'; } });
            const w = part.best[bg.sel] && part.best[bg.sel]['203.0.113.0/24'] ? walk(part, +bg.sel, ip2n('203.0.113.9')) : null;
            let s = asGraph({ label, fill, live, sel: bg.sel, path: w && w.end ? w.hops : [] });
            s += legend(30, 368);
            const got = Object.keys(AS).filter(a => part.best[a]['203.0.113.0/24']).length;
            s += R(16, 384, 658, 32, 'alt', 9) + T(345, 405, r < nR ? `round ${r + 1}: ${live.size} announcements in flight` : `${got} of ${Object.keys(AS).length} ASes can reach 203.0.113.0/24 · orange = traffic from AS${bg.sel}`, 'nk-m');
            api.svg(SVG(W, 428, s));
          };
          const partial = r => { // rerun with an iteration cap = r
            const ids = Object.keys(AS); const res = { best: {} }; ids.forEach(a => res.best[a] = {});
            res.best[bg.o]['203.0.113.0/24'] = { path: [], from: null };
            const seen = new Set([bg.o]);
            for (let i = 0; i < r; i++) (sim.rounds[i] || []).forEach(([a, b]) => seen.add(b));
            ids.forEach(a => { if (seen.has(+a) && sim.best[a]['203.0.113.0/24']) res.best[a]['203.0.113.0/24'] = sim.best[a]['203.0.113.0/24']; });
            return res;
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const announce = () => { stop(); sim = bgp([{ o: bg.o, p: '203.0.113.0/24' }]); bg.r = 0; draw(); api.refresh(); tm = setInterval(() => { bg.r++; if (bg.r >= sim.rounds.length) { bg.r = -1; stop(); api.toast('Converged: every AS has picked a best path'); } draw(); api.refresh(); }, 1000); };
          onId(api, id => { if (id[0] !== 'A') return; const a = +id.slice(1); if (bg.mode === 'origin') { bg.o = a; bg.mode = null; announce(); } else { bg.sel = a; draw(); api.refresh(); } });
          const o = over(api, `<button class="sbtn pri" data-a="ann">Announce ▶</button><button class="sbtn" data-a="org">Pick new origin…</button><span class="slider" style="font-weight:600">click an AS to trace its traffic</span>`);
          onBtn(o, b => { if (b.dataset.a === 'ann') announce(); if (b.dataset.a === 'org') { bg.mode = 'origin'; api.toast('Now click the AS that should announce 203.0.113.0/24'); } });
          api.onLeave(stop);
          draw();
        },
        code: st => { const sim = bgp([{ o: st.bg.o, p: '203.0.113.0/24' }]), r = sim.best[st.bg.sel]['203.0.113.0/24'], cands = sim.adj[st.bg.sel]['203.0.113.0/24'] || []; return code(`AS${st.bg.sel}: BGP table (FRRouting style)`, [`router# show bgp ipv4 unicast 203.0.113.0/24`, `BGP routing table entry for 203.0.113.0/24`, `Paths: (${st.bg.o === st.bg.sel ? 1 : cands.length} available)`, ...(st.bg.o === st.bg.sel ? ['  Local', '    0.0.0.0 from 0.0.0.0, sourced, best'] : cands.flatMap(c => [`  ${c.path.join(' ')}`, `    from AS${c.from} (${rel(st.bg.sel, c.from)}), localpref ${c.lp}${c === r ? ', best' : ''}`]))], [], 'txt'); },
        panel: st => { const sim = bgp([{ o: st.bg.o, p: '203.0.113.0/24' }]), r = sim.best[st.bg.sel]['203.0.113.0/24']; return { title: `AS${st.bg.sel} · ${AS[st.bg.sel].n}`, rows: [{ k: 'Origin', v: 'AS' + st.bg.o }, { k: 'Best AS path', v: st.bg.o === st.bg.sel ? '(own prefix)' : r ? r.path.join(' ') : 'none', hl: true }, { k: 'Learned from', v: r && r.from ? `AS${r.from} (${rel(st.bg.sel, r.from)})` : '—' }, { k: 'Routes received', v: (sim.adj[st.bg.sel]['203.0.113.0/24'] || []).length }], foot: 'Loop prevention is built in: an AS drops any announcement whose path already contains its own number. The full table today is about 1 million IPv4 prefixes.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'How BGP picks a path', tag: 'Play',
        body: `<p>When several neighbours offer a route, BGP runs a fixed <b>decision process</b>. First, highest <b>LOCAL_PREF</b>: pure policy, usually customer &gt; peer &gt; provider, because customers pay you and providers bill you. Only on a tie does the <b>shortest AS path</b> matter. Network engineers steer traffic by tweaking exactly these knobs.</p>
               <p>You run "Your ISP". Change the policy and watch the choice.</p>`,
        note: ['AS-path prepending', 'An origin can make a path look worse by repeating its own number: <code>64503 64503 64503</code>. It is the polite way to say "please send traffic the other way". Nobody is forced to obey, because LOCAL_PREF wins first.'],
        scene(api) {
          const st = api.st, bp = st.bp;
          const draw = () => {
            const sim = bgp([{ o: bp.dst, p: '198.51.100.0/24', prep: bp.prep ? { 64501: 3 } : {} }], { down: bp.peerDown ? new Set([lk(64500, 64503)]) : new Set(), lp: bp.pref3356 ? { '64500>3356': 300 } : {} });
            const best = sim.best[64500]['198.51.100.0/24'], cands = (sim.adj[64500]['198.51.100.0/24'] || []).slice().sort((a, b) => better(a, b) ? -1 : 1);
            const w = walk(sim, 64500, ip2n('198.51.100.7'));
            let g = asGraph({ fill: { 64500: 'acc', [bp.dst]: 'hot' }, sel: 64500, path: w.end ? w.hops : [], down: bp.peerDown ? new Set([lk(64500, 64503)]) : new Set() });
            let s = `<g transform="translate(2,0) scale(0.62)">${g}</g>`;
            // decision process
            const decided = cands.length < 2 ? -1 : cands[0].lp !== cands[1].lp ? 0 : cands[0].path.length !== cands[1].path.length ? 1 : 6;
            const DP = ['1. highest LOCAL_PREF', '2. shortest AS_PATH', '3. lowest ORIGIN (IGP < EGP < ?)', '4. lowest MED', '5. eBGP over iBGP', '6. closest next hop (IGP cost)', '7. lowest router ID'];
            s += T(440, 18, 'DECISION PROCESS', 'nk-s', 'start');
            DP.forEach((t, i) => s += R(436, 26 + i * 30, 238, 26, i === decided ? 'hot' : i < decided ? 'goodsoft' : 'alt', 6) + T(446, 43 + i * 30, (i < decided ? '= tie  ' : '') + t, i === decided ? 'nk-w' : 'nk-m', 'start', 'style="font-size:11px"'));
            // candidates
            const y0 = 252;
            s += T(20, y0 - 8, `Your ISP's routes to 198.51.100.0/24 (AS${bp.dst}, ${AS[bp.dst].n})`, 'nk-s', 'start');
            cands.forEach((c, i) => {
              const y = y0 + i * 52, b = c === best, rr = rel(64500, c.from);
              s += R(16, y, 658, 46, b ? 'on' : '', 9);
              s += T(30, y + 19, (b ? '*> ' : '*  ') + 'AS path: ' + c.path.join(' '), 'nk-m', 'start', 'style="font-size:12px"');
              s += T(30, y + 37, `via AS${c.from} ${AS[c.from].n} (${rr})`, 'nk-s', 'start');
              s += T(470, y + 19, 'LOCAL_PREF ' + c.lp, 'nk-m', 'start', decided === 0 ? 'style="font-weight:800"' : '') + T(470, y + 37, 'path length ' + c.path.length, 'nk-s', 'start', decided === 1 ? 'style="font-weight:800;fill:var(--ink)"' : '');
              if (b) s += T(662, y + 28, 'BEST', 'nk-b', 'end', 'style="font-size:12px"');
            });
            if (!cands.length) s += T(345, y0 + 30, 'No route: this destination is unreachable from Your ISP', 'nk-m');
            api.svg(SVG(W, y0 + 3 * 52 + 70, s));
          };
          const D = [[64503, 'Small ISP'], [36561, 'YouTube'], [64501, 'Mobile']];
          const o = over(api, D.map(([a, n]) => `<button class="sbtn ${bp.dst === a ? 'pri' : ''}" data-d="${a}">→ ${n}</button>`).join('') + `<button class="sbtn ${bp.peerDown ? 'pri' : ''}" data-a="peer">IXP peer down</button><button class="sbtn ${bp.pref3356 ? 'pri' : ''}" data-a="lp">Lumen LP 300</button><button class="sbtn ${bp.prep ? 'pri' : ''}" data-a="prep">Prepend ×3</button>`);
          onBtn(o, b => {
            if (b.dataset.d) { bp.dst = +b.dataset.d; o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); }
            const a = b.dataset.a;
            if (a === 'peer') { bp.peerDown = !bp.peerDown; b.classList.toggle('pri', bp.peerDown); }
            if (a === 'lp') { bp.pref3356 = !bp.pref3356; b.classList.toggle('pri', bp.pref3356); }
            if (a === 'prep') { bp.prep = !bp.prep; b.classList.toggle('pri', bp.prep); if (bp.prep && bp.dst !== 64503) api.toast('Prepending is done by the origin: try it with Small ISP'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const bp = st.bp; return code('Your ISP\'s router config (FRRouting)', ['router bgp 64500', ' neighbor 192.0.2.1 remote-as 3356     ! Lumen (provider)', ' neighbor 192.0.2.5 remote-as 1299     ! Arelion (provider)', ' neighbor 198.51.100.9 remote-as 64503 ! peer at an IXP' + (bp.peerDown ? ' (down)' : ''), ' address-family ipv4 unicast', '  neighbor 192.0.2.1 route-map LUMEN-IN in', '!', 'route-map LUMEN-IN permit 10', `  set local-preference ${bp.pref3356 ? 300 : 50}`, '! on AS64503, toward Mobile ISP:', bp.prep ? '  set as-path prepend 64503 64503 64503' : '  ! (no prepending)'], bp.pref3356 ? [8] : bp.prep ? [10] : bp.peerDown ? [3] : [], 'txt'); },
        panel: st => { const bp = st.bp, sim = bgp([{ o: bp.dst, p: '198.51.100.0/24', prep: bp.prep ? { 64501: 3 } : {} }], { down: bp.peerDown ? new Set([lk(64500, 64503)]) : new Set(), lp: bp.pref3356 ? { '64500>3356': 300 } : {} }), b = sim.best[64500]['198.51.100.0/24']; return { title: 'Chosen route', rows: [{ k: 'Destination', v: 'AS' + bp.dst }, { k: 'Exit via', v: b ? 'AS' + b.from : 'none', hl: true }, { k: 'Relationship', v: b ? rel(64500, b.from) : '—' }, { k: 'Cost to you', v: b ? (rel(64500, b.from) === 'peer' ? 'free (peering)' : rel(64500, b.from) === 'cust' ? 'they pay you' : 'you pay (transit)') : '—' }], foot: 'Default LOCAL_PREF here: customer 200, peer 100, provider 50. Steps 3–7 are real BGP rules too, but this toy breaks remaining ties by the lowest neighbour AS number.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'When BGP goes wrong', tag: 'Deep dive',
        body: `<p>BGP trusts what neighbours say. In <b>2008</b>, Pakistan Telecom announced <code>208.65.153.0/24</code> to block YouTube at home; its provider PCCW passed it on, and because a /24 is <b>more specific</b> than YouTube's /22, much of the world sent YouTube traffic to Pakistan for about two hours. In <b>2021</b>, Facebook <b>withdrew</b> the routes to its own DNS servers and vanished for six hours.</p>`,
        note: ['RPKI', 'Today an address holder can publish a signed <b>ROA</b>: "only AS36561 may originate 208.65.152.0/22, up to /25". Networks doing <b>route origin validation</b> drop announcements that break it. Over half of announced prefixes now have ROAs.'],
        scene(api) {
          const st = api.st, hj = st.hj;
          const draw = () => {
            let s = '';
            if (hj.sc === 'yt') {
              const sim = ytSim(hj), dst = ip2n('208.65.153.10'), fill = {}, label = {};
              Object.keys(AS).forEach(a => { const w = walk(sim, +a, dst); fill[a] = w.end === 36561 ? 'good' : w.end === 17557 ? 'bad' : 'alt'; let bp = null; Object.keys(sim.best[a]).forEach(p => { const P = pfx(p); if (((dst & mask(P.len)) >>> 0) === P.net && (!bp || P.len > pfx(bp).len)) bp = p; }); label[a] = bp ? bp.replace('208.65.', '…') : 'no route'; });
              const w = walk(sim, hj.sel, dst);
              s += asGraph({ fill, label, sel: hj.sel, path: w.hops, pathCls: w.end === 17557 ? 'bad' : 'good' });
              const bad = Object.values(fill).filter(x => x === 'bad').length;
              s += R(16, 372, 658, 44, bad > 2 ? 'badsoft' : 'goodsoft', 9) + T(345, 390, `traffic for 208.65.153.10 (youtube.com): green reaches YouTube, red sinks into Pakistan Telecom`, 'nk-s', 'middle', 'style="fill:var(--ink)"') + T(345, 407, `${bad} of 10 ASes hijacked · labels show the prefix each AS matches`, 'nk-m', 'middle');
            } else {
              const sim = fbSim(hj), fill = {}, label = {};
              Object.keys(AS).forEach(a => { const dnsOk = walk(sim, +a, ip2n('129.134.30.12')).end === 32934; fill[a] = +a === 32934 ? 'hot' : dnsOk ? 'good' : 'bad'; label[a] = dnsOk ? 'DNS reachable' : 'no route to DNS'; });
              const w = walk(sim, hj.sel, ip2n('129.134.30.12'));
              s += asGraph({ fill, label, sel: hj.sel, path: w.end ? w.hops : [], pathCls: 'good' });
              s += R(16, 372, 658, 44, hj.wd ? 'badsoft' : 'goodsoft', 9) + T(345, 390, hj.wd ? 'a.ns.facebook.com is unreachable: every lookup of facebook.com fails' : 'Facebook announces its web prefix and its DNS servers\' prefix', 'nk-m', 'middle') + T(345, 407, hj.wd ? 'the web servers\' prefix is still announced, but nobody can find their addresses' : 'press "Withdraw DNS prefix" to replay 4 October 2021', 'nk-s', 'middle', 'style="fill:var(--ink)"');
            }
            api.svg(SVG(W, 490, s));
          };
          const mk = () => over(api, `<button class="sbtn ${hj.sc === 'yt' ? 'pri' : ''}" data-sc="yt">2008 YouTube</button><button class="sbtn ${hj.sc === 'fb' ? 'pri' : ''}" data-sc="fb">2021 Facebook</button>` + (hj.sc === 'yt' ? `<button class="sbtn ${hj.pk ? 'pri' : ''}" data-a="pk">😈 Announce /24</button><button class="sbtn ${hj.fight ? 'pri' : ''}" data-a="fight">YouTube: /25s</button><button class="sbtn ${hj.rov ? 'pri' : ''}" data-a="rov">RPKI at big ASes</button>` : `<button class="sbtn ${hj.wd ? 'pri' : ''}" data-a="wd">Withdraw DNS prefix</button>`));
          const o = mk();
          onBtn(o, b => {
            if (b.dataset.sc) { hj.sc = b.dataset.sc; mk(); draw(); api.refresh(); return; }
            const a = b.dataset.a; hj[a] = !hj[a]; b.classList.toggle('pri', hj[a]);
            if (a === 'pk' && hj.pk && !hj.rov && !hj.fight) api.toast('More specific /24 wins everywhere it spreads');
            if (a === 'rov' && hj.rov && hj.pk) api.toast('Invalid origin: the big networks drop the /24');
            if (a === 'fight' && hj.fight) api.toast('Even more specific /25s win the traffic back');
            if (a === 'wd' && hj.wd) api.toast('DNS gone: facebook.com stops resolving everywhere');
            draw(); api.refresh();
          });
          onId(api, id => { if (id[0] === 'A') { hj.sel = +id.slice(1); draw(); api.refresh(); } });
          draw();
        },
        code: st => { const hj = st.hj; if (hj.sc === 'fb') return code('4 October 2021, from anywhere', hj.wd ? ['$ dig facebook.com', ';; ->>HEADER<<- opcode: QUERY, status: SERVFAIL', '$ dig @a.ns.facebook.com facebook.com', ';; connection timed out; no servers could be reached', '$ whois -h whois.radb.net 129.134.30.0', 'route: 129.134.30.0/23  origin: AS32934', '# announced: no longer (withdrawn 15:40 UTC)'] : ['$ dig facebook.com +short', '157.240.1.35', '$ dig NS facebook.com +short', 'a.ns.facebook.com.', 'b.ns.facebook.com.', '# a.ns.facebook.com lives in 129.134.30.0/23'], hj.wd ? [1, 3] : [1], 'dig'); const sim = ytSim(hj), r = walk(sim, hj.sel, ip2n('208.65.153.10')); return code(`AS${hj.sel}: where does 208.65.153.10 go?`, [`router# show ip bgp 208.65.153.10`, ...Object.entries(sim.best[hj.sel]).filter(([p]) => p.startsWith('208.65.')).map(([p, rr]) => `${p.padEnd(18)} path ${rr.path.length ? rr.path.join(' ') : '(local)'}`), `→ longest match: ${r.p || 'none'} → AS${r.end || '?'}`, '', '# RPKI view (routinator vrps)', 'ASN,Prefix,MaxLength', 'AS36561,208.65.152.0/22,25', `# AS17557 + /24 → ${hj.pk ? 'INVALID (wrong origin)' : 'not announced'}`], [Object.keys(sim.best[hj.sel]).filter(p => p.startsWith('208.65.')).length + 1], 'txt'); },
        panel: st => st.hj.sc === 'yt' ? ({ title: '24 Feb 2008 (UTC)', rows: [{ k: '18:47', sub: 'AS17557 announces the /24', v: 'hijack', hl: st.hj.pk }, { k: '20:07', sub: 'YouTube announces the /24 too', v: 'fight' }, { k: '20:18', sub: 'YouTube adds two /25s', v: 'win', hl: st.hj.fight }, { k: '21:01', sub: 'PCCW withdraws the bad route', v: 'fixed' }], foot: 'RPKI did not exist in 2008; the toggle shows what route origin validation does today. Times from RIPE NCC\'s analysis.' }) : ({ title: '4 Oct 2021', rows: [{ k: 'Trigger', sub: 'a maintenance command', v: 'backbone cut' }, { k: 'DNS servers', sub: 'lost their data centres', v: 'withdrew BGP', hl: st.hj.wd }, { k: 'Outage', v: '≈ 6 hours' }, { k: 'Users hit', v: 'billions' }], foot: 'Facebook\'s DNS servers were designed to stop announcing themselves when they could not reach the data centres. Every one did so at once. Engineers had to get physical access to routers to restore service.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Routers forward by <b>longest prefix</b>; inside a network, <b>link-state</b> (Dijkstra) or <b>distance-vector</b> protocols fill the tables; between networks, <b>BGP</b> follows business policy, and trusts too easily. Click a slab. Next: once a route exists, how fast should TCP send down it?</p>`,
        quiz: [
          { q: 'A router has routes for <code>10.0.0.0/8</code>, <code>10.1.0.0/16</code> and <code>0.0.0.0/0</code>. Which one carries a packet to 10.1.7.7?', o: ['0.0.0.0/0', '10.0.0.0/8', '10.1.0.0/16', 'All three, round-robin'], a: 2, why: 'All three match; the longest prefix (/16) wins.' },
          { q: 'An ISP gets a route from its customer and one from its provider, with the provider\'s AS path shorter. Which does BGP normally choose?', o: ['The provider\'s: shorter path', 'The customer\'s: higher LOCAL_PREF is checked first', 'Whichever arrived first', 'Both, splitting traffic'], a: 1, why: 'LOCAL_PREF comes before AS-path length, and policy sets customers highest.' },
          { q: 'Why did the 2008 Pakistan Telecom announcement capture YouTube traffic worldwide?', o: ['It had a shorter AS path', 'Its /24 was more specific than YouTube\'s /22', 'It used a newer BGP version', 'It cut YouTube\'s fibre'], a: 1, why: 'Every router prefers the longest matching prefix, whoever announced it.' },
        ],
        scene(api) { recap(api, [['rpki', 'RPKI', 'signed ROAs reject the wrong origin'], ['dp', 'POLICY', 'LOCAL_PREF first, then AS-path length'], ['bgp', 'BGP', 'ASes announce prefixes; paths grow'], ['dv', 'DIST-VEC', 'neighbours\' rumours; count to infinity'], ['ls', 'LINK-STATE', 'flood the map, run Dijkstra'], ['lpm', 'LPM', 'most specific matching prefix wins']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Prefix', sub: 'network/length', v: '/24' }, { k: 'OSPF, IS-IS', sub: 'link-state + Dijkstra', v: 'inside' }, { k: 'RIP', sub: 'distance-vector', v: '16 = ∞' }, { k: 'AS', sub: 'one network, one policy', v: 'ASN' }, { k: 'BGP', sub: 'policy routing between ASes', v: 'paths' }, { k: 'RPKI', sub: 'origin validation', v: 'ROA' }] }),
      },
    ],
  });
})();
