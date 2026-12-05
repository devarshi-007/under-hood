// Networks course · lesson 'cdn' (NETK helper + lesson)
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
// Networks course · CDNs & Load Balancers
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, slider, recap } = window.NETK;
  const W = 690;
  const btn = (a, label, on, ex = '') => `<button class="sbtn ${on ? 'pri' : ''}" data-a="${a}" ${ex}>${label}</button>`;
  // FNV-1a plus murmur3's finaliser, so similar strings (user:1, user:2) land far apart
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return h >>> 0; };
  const BADGE = { London: -15, Frankfurt: 14 }; // nudge overlapping site badges

  // ---------- world map (equirectangular, low-poly continents) ----------
  const LAND = [
    [[-165, 65], [-140, 70], [-95, 72], [-80, 63], [-62, 58], [-55, 50], [-66, 44], [-75, 35], [-81, 25], [-97, 26], [-97, 18], [-87, 15], [-78, 8], [-85, 10], [-105, 20], [-117, 32], [-124, 40], [-125, 49], [-135, 58], [-150, 60], [-165, 62]],
    [[-55, 60], [-42, 60], [-20, 70], [-20, 80], [-60, 82], [-70, 77], [-55, 70]],
    [[-78, 8], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-72, -30], [-70, -18], [-81, -5], [-80, 2]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [45, 55], [40, 45], [28, 41], [22, 37], [15, 38], [12, 44], [5, 43], [0, 39]],
    [[-5, 50], [1, 51], [2, 53], [-2, 57], [-5, 58], [-6, 55], [-3, 54]],
    [[-17, 15], [-17, 21], [-10, 30], [-6, 36], [10, 37], [20, 31], [32, 31], [35, 25], [43, 12], [51, 11], [40, -3], [40, -15], [33, -26], [20, -35], [17, -29], [12, -17], [13, -5], [8, 4], [-8, 5], [-15, 10]],
    [[44, -25], [50, -15], [49, -12], [44, -17]],
    [[28, 41], [40, 45], [45, 55], [40, 67], [60, 70], [80, 73], [110, 77], [140, 72], [180, 68], [180, 65], [160, 60], [142, 52], [140, 45], [128, 38], [122, 30], [120, 22], [108, 18], [109, 12], [104, 9], [100, 13], [98, 8], [103, 1], [98, 4], [92, 20], [88, 22], [80, 15], [77, 8], [72, 20], [67, 25], [57, 25], [56, 26], [58, 23], [52, 17], [44, 12], [38, 20], [35, 28], [35, 33], [30, 36]],
    [[130, 31], [135, 34], [140, 35], [142, 40], [141, 45], [145, 44], [140, 41], [136, 37], [131, 34]],
    [[95, 5], [105, -6], [115, -8], [120, -9], [125, -8], [119, -4], [110, -2], [104, 0], [98, 4]],
    [[109, 2], [117, 7], [119, 5], [117, 0], [116, -4], [110, -3]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [150, -37], [141, -38], [135, -35], [131, -31], [115, -34]],
    [[172, -35], [178, -38], [174, -41], [171, -46], [167, -46], [172, -41]],
  ];
  const MX = 10, MW = 670, MY = 12, MH = 300; // map box; latitude 80N..60S
  const proj = (lat, lon) => [MX + (lon + 180) / 360 * MW, MY + (80 - lat) / 140 * MH];
  const mapSVG = () => R(MX, MY, MW, MH, '', 10, 'style="fill:color-mix(in srgb,var(--accent) 7%,var(--panel));stroke:var(--line)"') + LAND.map(poly => `<polygon class="nk-land" points="${poly.map(([lo, la]) => proj(la, lo).map(v => v.toFixed(1)).join(',')).join(' ')}"/>`).join('');
  const CITY = {
    'San Francisco': [37.77, -122.42, 'SFO'], 'New York': [40.71, -74.01, 'EWR'], 'São Paulo': [-23.55, -46.63, 'GRU'], 'London': [51.51, -0.13, 'LHR'], 'Frankfurt': [50.11, 8.68, 'FRA'],
    'Johannesburg': [-26.2, 28.05, 'JNB'], 'Mumbai': [19.08, 72.88, 'BOM'], 'Singapore': [1.35, 103.82, 'SIN'], 'Tokyo': [35.68, 139.69, 'NRT'], 'Sydney': [-33.87, 151.21, 'SYD'],
  };
  const USERS = { 'Los Angeles': [34.05, -118.24], 'Chicago': [41.88, -87.63], 'Toronto': [43.65, -79.38], 'Mexico City': [19.43, -99.13], 'Bogotá': [4.71, -74.07], 'Lima': [-12.05, -77.04], 'Buenos Aires': [-34.6, -58.38],
    'Madrid': [40.42, -3.7], 'Paris': [48.86, 2.35], 'Stockholm': [59.33, 18.07], 'Moscow': [55.76, 37.62], 'Istanbul': [41.01, 28.98], 'Cairo': [30.04, 31.24], 'Lagos': [6.52, 3.38], 'Nairobi': [-1.29, 36.82],
    'Dubai': [25.2, 55.27], 'Delhi': [28.61, 77.21], 'Bangkok': [13.76, 100.5], 'Jakarta': [-6.2, 106.85], 'Manila': [14.6, 120.98], 'Seoul': [37.57, 126.98], 'Perth': [-31.95, 115.86], 'Auckland': [-36.85, 174.76] };
  const rad = d => d * Math.PI / 180;
  const hav = (a, b) => { const [la1, lo1] = a, [la2, lo2] = b, dp = rad(la2 - la1), dl = rad(lo2 - lo1); const h = Math.sin(dp / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(dl / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
  // great-circle path as screen segments (split where it crosses the date line)
  function arc(a, b, n = 48) {
    const v = ([la, lo]) => [Math.cos(rad(la)) * Math.cos(rad(lo)), Math.cos(rad(la)) * Math.sin(rad(lo)), Math.sin(rad(la))];
    const A = v(a), B = v(b), om = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, s1 = om < 1e-6 ? 1 - t : Math.sin((1 - t) * om) / Math.sin(om), s2 = om < 1e-6 ? t : Math.sin(t * om) / Math.sin(om); const p = A.map((x, k) => s1 * x + s2 * B[k]); pts.push([Math.asin(clamp(p[2], -1, 1)) * 180 / Math.PI, Math.atan2(p[1], p[0]) * 180 / Math.PI]); }
    const segs = [[]]; pts.forEach((p, i) => { if (i && Math.abs(p[1] - pts[i - 1][1]) > 180) segs.push([]); segs[segs.length - 1].push(proj(p[0], p[1])); });
    return { segs, pts };
  }
  const arcPath = (segs, cls, ex = '') => segs.filter(s => s.length > 1).map(s => P('M' + s.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L'), cls, ex)).join('');
  const FIBRE = 200000; // km/s: light in glass, refractive index ≈ 1.47
  const LASTMILE = 10;  // ms: Wi-Fi / cable / DSL round trip to your ISP

  // ---------- step 2: edge cache simulation ----------
  const NOBJ = 50, EDGES = [['Frankfurt', 'FRA'], ['Singapore', 'SIN'], ['São Paulo', 'GRU']];
  const NALL = 3000; // the whole catalogue; the grid shows the 50 most popular files
  const ZIPF = (() => { const w = Array.from({ length: NALL }, (_, i) => 1 / Math.pow(i + 1, 0.9)), s = w.reduce((a, b) => a + b, 0); let c = 0; return w.map(x => (c += x / s)); })();
  const zipf = r => { const u = r(); let lo = 0, hi = NALL - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ZIPF[m] < u) lo = m + 1; else hi = m; } return lo; };
  const OBJN = i => i === 0 ? '/index.html' : i === 1 ? '/app.js' : i === 2 ? '/style.css' : i < 10 ? `/img/hero${i}.jpg` : `/img/p${i}.webp`;

  // ---------- step 4: load-balancer race ----------
  const SPEED = [1, 1, 2, 0.5]; // relative server speeds; speed 1 = 10 requests/s
  const ALGS = [['rr', 'Round robin'], ['lc', 'Least connections'], ['p2c', 'Power of two'], ['ch', 'Consistent hash']];
  function ringOf(names, vn) { const r = []; names.forEach((n, si) => { for (let v = 0; v < vn; v++) r.push([fnv(n + '#' + v) / 4294967296, si]); }); return r.sort((a, b) => a[0] - b[0]); }
  const ringFind = (ring, h) => { let lo = 0, hi = ring.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ring[m][0] < h) lo = m + 1; else hi = m; } return ring[lo % ring.length][1]; };
  function lbSim(seed) {
    const r = rng(seed), ring = ringOf(['s1', 's2', 's3', 's4'], 100);
    const S = ALGS.map(([id]) => ({ id, srv: SPEED.map(() => ({ free: 0, done: [], n: 0 })), lat: [], rr: 0 }));
    let t = 0;
    const expo = m => -Math.log(1 - r()) * m;
    return {
      S, get t() { return t; },
      step(dt, load) {
        const lam = load * SPEED.reduce((a, b) => a + b, 0) * 10, end = t + dt;
        while (true) {
          const nt = t + expo(1 / lam); if (nt > end) { t = end; break; } t = nt;
          const size = expo(0.1), client = Math.floor(Math.pow(r(), 2.2) * 300), pa = Math.floor(r() * 4), pb = Math.floor(r() * 3);
          S.forEach(s => {
            s.srv.forEach(v => { while (v.done.length && v.done[0] <= t) v.done.shift(); });
            let k;
            if (s.id === 'rr') k = s.rr++ % 4;
            else if (s.id === 'lc') { k = 0; s.srv.forEach((v, i) => { if (v.done.length < s.srv[k].done.length) k = i; }); }
            else if (s.id === 'p2c') { const b = pb >= pa ? pb + 1 : pb; k = s.srv[pa].done.length <= s.srv[b].done.length ? pa : b; }
            else k = ringFind(ring, fnv('client' + client) / 4294967296);
            const v = s.srv[k], st = Math.max(t, v.free), dn = st + size / SPEED[k]; v.free = dn; v.done.push(dn); v.n++;
            s.lat.push((dn - t) * 1000); if (s.lat.length > 3000) s.lat.shift();
          });
        }
        S.forEach(s => s.srv.forEach(v => { while (v.done.length && v.done[0] <= t) v.done.shift(); }));
      },
    };
  }
  const pct = (a, p) => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };

  Course.register({
    id: 'cdn',
    state: () => ({
      la: { you: 'London', srv: 'Sydney', f: 1.4, edge: false, mode: 'srv' },
      ca: { ttl: 60, shield: false, hit: 0, miss: 0, orig: 0, last: null },
      ac: { down: [], sel: 'Nairobi' },
      lb: { alg: 'rr', load: 0.7 },
      ch: { n: 4, vn: 1, prevN: 4, show: false },
      l7: { mode: 'l7', dead: [], log: [], err: 0, ok: 0 },
      dd: { cdn: false, kind: 'udp', gbps: 1350 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Latency is distance', tag: 'Play',
        body: `<p>Bandwidth keeps growing; the speed of light does not. In glass fibre light travels about <b>200,000 km/s</b>, two-thirds of its speed in vacuum. Every round trip to a far server costs real time, and a page needs several: <b>TCP</b>, <b>TLS</b>, then the request.</p>
               <p>Click cities to move the server. Stretch the cable route.</p>`,
        note: ['Recap', 'The ' + cc('tcp', 'TCP') + ' and ' + cc('web', 'Web') + ' lessons counted round trips. Here they cost milliseconds. Cables follow coasts and seabeds, so real paths are 1.2–2× longer than the great circle. London–Sydney never gets below about 250 ms.'],
        scene(api) {
          const st = api.st.la;
          let t0 = performance.now();
          const calc = () => { const a = CITY[st.you] || USERS[st.you], b = CITY[st.srv], km = hav(a, b), one = km * st.f / FIBRE * 1000; return { a, b, km, one, rtt: 2 * one + LASTMILE }; };
          let pts = [], per = 1000;
          const draw = () => {
            const c = calc(); let s = mapSVG();
            const ar = arc(c.a, c.b), segs = ar.segs; pts = ar.pts; per = Math.max(400, c.rtt * 10);
            s += arcPath(segs, 'acc', 'style="stroke-width:2.5"');
            // pulse: one round trip, slowed 10×
            const p0 = proj(pts[0][0], pts[0][1]);
            s += C(p0[0], p0[1], 6, 'on', 'id="la-pulse" style="stroke:#fff;stroke-width:2"');
            Object.entries(CITY).forEach(([n, [la, lo]]) => { const [x, y] = proj(la, lo), you = n === st.you, sv = n === st.srv, lx = n === 'London' ? x - 8 : n === 'Frankfurt' ? x + 8 : x, ly = n === 'Frankfurt' ? y + 16 : y - 11; s += `<g data-id="${n}">` + C(x, y, you || sv ? 8 : 5, you ? 'on' : sv ? '' : 'ink', 'style="stroke:var(--panel);stroke-width:2"') + T(lx, ly, (you ? '📍 ' : sv ? '🖥 ' : '') + n, 'nk-s', n === 'London' ? 'end' : n === 'Frankfurt' ? 'start' : 'middle', `style="font-size:10px;paint-order:stroke;stroke:var(--panel);stroke-width:3px${you || sv ? ';font-weight:800;fill:var(--ink)' : ''}"`) + '</g>'; });
            // bars: origin vs edge
            const page = 3 * c.rtt, edge = 3 * (LASTMILE + 2 * 30 * st.f / FIBRE * 1000);
            const mx = Math.max(page, 300), BX = 150, BW = 310;
            s += T(14, 340, `${fmt(c.km)} km great circle × ${st.f.toFixed(1)} route = ${fmt(c.km * st.f)} km of fibre → ${c.one.toFixed(1)} ms one way`, 'nk-t', 'start', 'style="font-size:12px"');
            const bar = (y, lab, v, cls, sub) => T(14, y + 14, lab, 'nk-t', 'start') + R(BX, y, BW, 20, '', 5) + R(BX, y, Math.max(3, BW * v / mx), 20, cls, 5) + T(BX + BW + 8, y + 15, fmt(v) + ' ms', 'nk-b', 'start', 'style="font-size:13px"') + T(BX + BW + 70, y + 15, sub, 'nk-s', 'start', 'style="font-size:10px"');
            s += bar(356, 'RTT to ' + st.srv, c.rtt, 'full', 'incl. 10 ms last mile');
            s += bar(384, 'First byte (3 RTT)', page, 'hot', 'TCP + TLS + GET');
            if (st.edge) s += bar(412, 'Via edge in ' + st.you, edge, 'good', 'edge ≈ 30 km away');
            api.svg(SVG(W, 470, s));
          };
          anim(api, now => { const el = api.stage.querySelector('#la-pulse'); if (!el || !pts.length) return; const ph = ((now - t0) % per) / per, k = ph < 0.5 ? ph * 2 : 2 - ph * 2, idx = Math.round(k * (pts.length - 1)), pp = proj(pts[idx][0], pts[idx][1]); el.setAttribute('cx', pp[0].toFixed(1)); el.setAttribute('cy', pp[1].toFixed(1)); });
          draw();
          const mk = () => { const o = over(api, btn('mode', st.mode === 'srv' ? 'Clicking moves 🖥 server' : 'Clicking moves 📍 you', true) + slider('la-f', 'route', 1, 2, st.f, 0.1, st.f.toFixed(1) + '×') + btn('edge', '🟢 CDN edge near me', st.edge)); o.querySelector('#la-f').addEventListener('input', e => { st.f = +e.target.value; o.querySelector('#la-f-v').textContent = st.f.toFixed(1) + '×'; draw(); api.refresh(); }); return o; };
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'mode') st.mode = st.mode === 'srv' ? 'you' : 'srv'; if (d.a === 'edge') st.edge = !st.edge; mk(); draw(); api.refresh(); });
          onId(api, id => { if (st.mode === 'srv') { if (id !== st.you) st.srv = id; } else if (id !== st.srv) st.you = id; t0 = performance.now(); draw(); api.refresh(); });
        },
        code: st => { const s = st.la, a = CITY[s.you], b = CITY[s.srv], km = hav(a, b), rtt = 2 * km * s.f / FIBRE * 1000 + LASTMILE, r = rng(fnv(s.you + s.srv));
          return code(`ping from ${s.you} to ${s.srv}`, [[`$ ping -c 3 ${CITY[s.srv][2].toLowerCase()}.example.net`, 'sh'], ...[1, 2, 3].map(i => [`64 bytes from 198.51.100.${20 + i}: icmp_seq=${i} ttl=${52 - Math.round(km / 2000)} time=${(rtt + r() * 3).toFixed(1)} ms`, 'txt']), [`rtt min/avg/max = ${rtt.toFixed(1)}/${(rtt + 1.4).toFixed(1)}/${(rtt + 2.9).toFixed(1)} ms`, 'txt'], [`# physics floor: ${fmt(km)} km × 2 / 200,000 km/s = ${(2 * km / FIBRE * 1000).toFixed(1)} ms`, 'sh']], [4]); },
        panel: st => { const s = st.la, km = hav(CITY[s.you], CITY[s.srv]), rtt = 2 * km * s.f / FIBRE * 1000 + LASTMILE; return { title: s.you + ' → ' + s.srv, rows: [{ k: 'Great circle', v: fmt(km) + ' km' }, { k: 'Light in fibre', v: '200,000 km/s' }, { k: 'Round trip', v: fmt(rtt) + ' ms', hl: true }, { k: 'First byte', sub: 'TCP + TLS 1.3 + GET', v: fmt(3 * rtt) + ' ms' }, { k: 'Via a nearby edge', v: fmt(3 * (LASTMILE + 0.3 * s.f)) + ' ms' }], foot: 'You cannot make light faster, so CDNs move the server closer: hundreds of <b>edge</b> sites, so most users are a few milliseconds from one.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Edge caches', tag: 'Play',
        body: `<p>A <b>CDN</b> keeps copies of your files on <b>edge</b> servers worldwide. A request the edge can answer is a <b>hit</b>; otherwise it is a <b>miss</b>, and the edge fetches from your <b>origin</b> and keeps the copy for its <b>TTL</b> (from <code>Cache-Control: max-age</code>). An <b>origin shield</b> adds a middle cache, so misses from every edge collapse into one.</p>
               <p>Change the TTL, then turn on the shield.</p>`,
        note: ['Popularity helps', 'Requests follow a <b>Zipf</b> curve: the top few files get most of the traffic, so even a short TTL catches them. The long tail of rare files is what keeps reaching the origin.'],
        scene(api) {
          const st = api.st, c = st.ca, r = rng(7);
          const E = EDGES.map(() => new Map()), SH = new Map();
          let t = 0, hist = [], recent = [];
          const tick = () => {
            t++; let orig = 0, hits = 0, miss = 0;
            const flows = EDGES.map(() => 0);
            EDGES.forEach((e, ei) => {
              for (let k = 0; k < 30; k++) {
                const o = zipf(r), ex = E[ei].get(o);
                if (ex && ex > t) { hits++; c.last = { e: e[1], o, edge: 'HIT', sh: null, age: c.ttl - (ex - t) }; continue; }
                miss++; flows[ei]++;
                let shs = null;
                if (c.shield) { const se = SH.get(o); if (se && se > t) shs = 'HIT'; else { shs = 'MISS'; orig++; SH.set(o, t + c.ttl); } } else orig++;
                E[ei].set(o, t + c.ttl); c.last = { e: e[1], o, edge: 'MISS', sh: shs, age: 0 };
              }
            });
            c.hit += hits; c.miss += miss; c.orig += orig;
            hist.push(orig); if (hist.length > 60) hist.shift();
            recent.push([hits, miss]); if (recent.length > 10) recent.shift();
            draw(flows, orig);
          };
          const draw = (flows = [0, 0, 0], orig = 0) => {
            let s = '';
            EDGES.forEach((e, ei) => {
              const y = 10 + ei * 100;
              s += R(10, y, 236, 94, 'alt', 10) + T(22, y + 20, '⚡ Edge ' + e[1], 'nk-b', 'start', 'style="font-size:12.5px"') + T(236, y + 20, e[0], 'nk-s', 'end');
              for (let i = 0; i < NOBJ; i++) { const ex = E[ei].get(i), left = ex ? (ex - t) / c.ttl : 0, x = 22 + (i % 10) * 21, yy = y + 28 + Math.floor(i / 10) * 12.5; s += left > 0 ? `<rect x="${x}" y="${yy}" width="18" height="10" rx="2" style="fill:var(--accent);opacity:${(0.25 + 0.75 * left).toFixed(2)}"/>` : R(x, yy, 18, 10, '', 2); }
              const to = c.shield ? [395, 150] : [610, 150];
              s += L(246, y + 47, to[0] - 70, to[1], flows[ei] ? 'on' : 'thin', `style="stroke-width:${1 + Math.min(8, flows[ei] / 2)}"`) + T(254, y + 40, flows[ei] + ' miss/s', 'nk-s', 'start', 'style="font-size:10px"');
            });
            if (c.shield) { s += R(325, 115, 140, 70, 'acc', 10) + T(395, 142, '🛡 Shield', 'nk-b') + T(395, 162, 'Ashburn (IAD)', 'nk-s'); s += L(465, 150, 540, 150, orig ? 'on' : 'thin', `style="stroke-width:${1 + Math.min(8, orig / 2)}"`); }
            const load = orig / 30;
            s += R(540, 110, 140, 80, load > 0.5 ? 'badsoft' : 'dark', 10) + T(610, 136, 'Origin', load > 0.5 ? 'nk-b' : 'nk-wb') + T(610, 160, orig + ' req/s', load > 0.5 ? 'nk-m' : 'nk-w') + T(610, 178, 'Virginia', load > 0.5 ? 'nk-s' : 'nk-w', 'middle', 'style="font-size:10px"');
            // chart of origin requests per second
            const cx = 10, cy = 322, cw = 670, chh = 44, mx = 60;
            s += T(cx, cy - 4, 'requests reaching the origin per second (last 60 s) · catalogue: 3,000 files; grids show the top 50', 'nk-s', 'start') + R(cx, cy, cw, chh, '', 6);
            if (hist.length > 1) s += P('M' + hist.map((v, i) => (cx + i * cw / 59).toFixed(1) + ',' + (cy + chh - Math.min(v, mx) / mx * chh).toFixed(1)).join('L'), 'bad', 'style="stroke-width:2"');
            const rh = recent.reduce((a, b) => a + b[0], 0), rm = recent.reduce((a, b) => a + b[1], 0), ratio = rh + rm ? rh / (rh + rm) : 0;
            s += R(10, 374, 670, 36, 'alt', 10) + T(24, 397, `edge hit ratio ${(ratio * 100).toFixed(0)}%   ·   origin offload ${c.hit + c.miss ? (100 - c.orig / (c.hit + c.miss) * 100).toFixed(0) : 0}%   ·   TTL ${c.ttl >= 3600 ? '1 h' : c.ttl + ' s'}   ·   t = ${t} s`, 'nk-t', 'start', 'style="font-size:12.5px"');
            api.svg(SVG(W, 470, s));
          };
          every(api, () => { tick(); api.refresh(); }, 250);
          const mk = () => over(api, [[10, 'TTL 10 s'], [60, 'TTL 60 s'], [3600, 'TTL 1 h']].map(([v, l]) => btn('ttl', l, c.ttl === v, `data-v="${v}"`)).join('') + btn('sh', '🛡 Origin shield', c.shield) + btn('purge', '🧹 Purge', false));
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'ttl') c.ttl = +d.v; if (d.a === 'sh') c.shield = !c.shield; if (d.a === 'purge' || d.a === 'ttl') { E.forEach(m => m.clear()); SH.clear(); } c.hit = c.miss = c.orig = 0; mk(); draw(); api.refresh(); });
          draw();
        },
        code: st => { const c = st.ca, l = c.last || { e: 'FRA', o: 0, edge: 'MISS', sh: null, age: 0 };
          return code('Response headers from the last request', [[`$ curl -sI https://cdn.example.com${OBJN(l.o)}`, 'sh'], ['HTTP/2 200', 'http'], [`cache-control: public, max-age=${c.ttl}`, 'http'], [`age: ${Math.max(0, Math.round(l.age))}`, 'http'], [`x-served-by: ${c.shield ? 'cache-iad-IAD, ' : ''}cache-${l.e.toLowerCase()}-${l.e}`, 'http'], [`x-cache: ${l.sh ? l.sh + ', ' : ''}${l.edge}`, 'http'], ['# x-cache lists each cache layer: shield first, edge last', 'sh'], ['# "age" = seconds the copy has sat in cache', 'sh']], [5]); },
        panel: st => { const c = st.ca, tot = c.hit + c.miss; return { title: 'Cache stats since last change', rows: [{ k: 'Requests', v: fmt(tot) }, { k: 'Edge hits', v: tot ? (c.hit / tot * 100).toFixed(1) + '%' : '–' }, { k: 'Reached origin', v: fmt(c.orig), hl: true }, { k: 'Origin offload', v: tot ? (100 - c.orig / tot * 100).toFixed(1) + '%' : '–' }], foot: 'Longer TTLs mean fewer misses but staler content. Sites use long TTLs with versioned file names (<code>app.3f9c.js</code>) and <b>purge</b> the CDN when HTML changes.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Anycast: one address, many places', tag: 'Play',
        body: `<p>How does a user reach the <i>nearest</i> edge? With <b>anycast</b>: every site announces the <b>same IP prefix</b> in BGP. Routers pick the shortest path, which is usually the closest site. If a site fails, its announcement is <b>withdrawn</b> and traffic flows to the next one within seconds.</p>
               <p>Click a site to take it down. Click a city to follow it.</p>`,
        note: ['BGP is not geography', 'Anycast follows <b>routing policy</b>, not distance. A user in Nairobi may land in London if their ISP has no peering in Johannesburg. CDNs tune this by choosing where to peer and by prepending AS paths (see ' + '<a class="nk-a" href="#/routing">Routing & BGP</a>).'],
        scene(api) {
          const a = api.st.ac;
          const draw = () => {
            let s = mapSVG();
            const live = Object.keys(CITY).filter(n => !a.down.includes(n));
            const near = u => live.reduce((b, n) => hav(USERS[u], CITY[n]) < hav(USERS[u], CITY[b]) ? n : b, live[0]);
            Object.keys(USERS).forEach(u => { if (!live.length) return; const p = near(u), sel = u === a.sel; s += arcPath(arc(USERS[u], CITY[p], 16).segs, sel ? 'on' : 'thin', sel ? '' : 'style="stroke:var(--ink3);opacity:.5"'); });
            Object.entries(USERS).forEach(([u, [la, lo]]) => { const [x, y] = proj(la, lo), sel = u === a.sel; s += `<g data-id="u:${u}">` + C(x, y, sel ? 6 : 3.5, sel ? 'on' : 'ink') + (sel ? T(x, y + 25, u, 'nk-s', 'middle', 'style="font-weight:800;fill:var(--ink);paint-order:stroke;stroke:var(--panel);stroke-width:3px"') : '') + '</g>'; });
            Object.entries(CITY).forEach(([n, [la, lo, code]]) => { const [x0, y] = proj(la, lo), x = x0 + (BADGE[n] || 0), dn = a.down.includes(n); s += `<g data-id="p:${n}">` + R(x - 17, y - 9, 34, 18, dn ? 'badsoft' : 'full', 5) + T(x, y + 4, dn ? '✕' : code, dn ? 'nk-s' : 'nk-w', 'middle', 'style="font-size:10px"') + '</g>'; });
            const p = live.length ? near(a.sel) : null, km = p ? hav(USERS[a.sel], CITY[p]) : 0;
            s += R(10, 324, 670, 86, 'alt', 10);
            s += T(24, 348, 'All ' + Object.keys(CITY).length + ' sites announce 1.1.1.0/24 from AS13335.  Live: ' + live.length + '.', 'nk-t', 'start');
            s += T(24, 372, p ? `${a.sel} → ${p} (${CITY[p][2]}) · ${fmt(km)} km · RTT ≈ ${fmt(2 * km * 1.4 / FIBRE * 1000 + LASTMILE)} ms` : 'Every site is down: the prefix is gone from the internet.', 'nk-b', 'start', 'style="font-size:13px"');
            s += T(24, 394, a.down.length ? 'Withdrawn: ' + a.down.map(n => CITY[n][2]).join(', ') + '. Their users moved on their own; nobody changed DNS.' : 'Same address everywhere; each network delivers it to the closest announcement.', 'nk-s', 'start');
            api.svg(SVG(W, 470, s));
          };
          const o = over(api, btn('all', '↺ Restore all sites', false) + btn('fra', '💥 Fail FRA + LHR', false));
          onBtn(o, (b, d) => { if (d.a === 'all') a.down = []; if (d.a === 'fra') a.down = [...new Set([...a.down, 'Frankfurt', 'London'])]; draw(); api.refresh(); });
          onId(api, id => { const [k, n] = [id.slice(0, 1), id.slice(2)]; if (k === 'p') a.down = a.down.includes(n) ? a.down.filter(x => x !== n) : [...a.down, n]; else a.sel = n; draw(); api.refresh(); });
          draw();
        },
        code: st => { const a = st.ac, live = Object.keys(CITY).filter(n => !a.down.includes(n)), p = live.length ? live.reduce((b, n) => hav(USERS[a.sel], CITY[n]) < hav(USERS[a.sel], CITY[b]) ? n : b, live[0]) : null;
          return code(`From ${a.sel}: which site answered?`, [['$ curl -s https://1.1.1.1/cdn-cgi/trace | grep colo', 'sh'], [p ? 'colo=' + CITY[p][2] : 'curl: (7) Failed to connect', 'txt'], ['$ dig +short CH TXT id.server @1.1.1.1', 'sh'], [p ? `"${CITY[p][2]}"` : ';; connection timed out', 'txt'], ['$ whois -h whois.radb.net 1.1.1.0/24 | grep origin', 'sh'], ['origin:         AS13335', 'txt'], ['# same prefix, same AS, announced from every site', 'sh']], [1, 3]); },
        panel: st => { const a = st.ac; return { title: 'Anycast', rows: [{ k: 'Address', v: '1.1.1.1' }, { k: 'Sites announcing', v: Object.keys(CITY).length - a.down.length + ' / ' + Object.keys(CITY).length, hl: true }, { k: 'Failover', sub: 'BGP withdraw', v: 'seconds' }, { k: 'Best for', v: 'UDP, short TCP' }], foot: 'A route change mid-connection could send a TCP flow to a different site, which has no state for it. In practice routes are stable, and CDNs hand long sessions to unicast addresses or share state.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Load balancers: the race', tag: 'Play',
        body: `<p>Behind each site sit many servers, and a <b>load balancer</b> picks one per request. <b>Round robin</b> takes turns. <b>Least connections</b> picks the least busy. <b>Power of two choices</b> samples two at random and takes the less busy. <b>Consistent hashing</b> sends each client to the same server, which helps caches.</p>
               <p>One server here is twice as fast and one is half speed. Raise the load.</p>`,
        note: ['Why two choices?', 'Checking <b>every</b> server needs fresh global state; a stale view makes all balancers pile onto the same "least busy" server. Sampling just <b>two</b> random servers gets almost all the benefit, which is why Envoy, NGINX and HAProxy offer it.'],
        scene(api) {
          const st = api.st.lb, sim = lbSim(11);
          for (let i = 0; i < 300; i++) sim.step(0.1, st.load); // warm up: 30 simulated seconds
          const draw = () => {
            const S = sim.S.find(x => x.id === st.alg), tot = S.srv.reduce((a, v) => a + v.n, 0) || 1;
            let s = T(14, 22, ALGS.find(a => a[0] === st.alg)[1].toUpperCase() + ': open connections per server', 'nk-s', 'start', 'style="font-weight:800"');
            S.srv.forEach((v, i) => {
              const y = 34 + i * 58, n = v.done.length, cap = SPEED[i] * 10;
              s += R(10, y, 670, 50, n > 30 ? 'badsoft' : 'alt', 9) + T(22, y + 21, 's' + (i + 1) + ' · ' + SPEED[i] + '×', 'nk-b', 'start', 'style="font-size:13px"') + T(22, y + 38, cap + ' req/s max', 'nk-s', 'start', 'style="font-size:10px"');
              for (let k = 0; k < Math.min(n, 32); k++) s += `<rect x="${118 + k * 12.5}" y="${y + 14}" width="10" height="22" rx="2" style="fill:${k < SPEED[i] * 2 ? 'var(--accent)' : 'var(--on)'}"/>`;
              if (n > 32) s += T(522, y + 30, "+" + (n - 32), 'nk-b', 'start', 'style="fill:var(--bad)"');
              s += T(668, y + 30, (v.n / tot * 100).toFixed(0) + '% of requests', 'nk-s', 'end', 'style="font-size:10px"');
            });
            // race results
            const y0 = 280, BX = 150, BW = 340, lg = v => clamp(Math.log10(Math.max(v, 10)) - 1, 0, 3) / 3; // 10 ms .. 10 s, log scale
            s += T(14, y0, 'RACE: same requests, all four balancers (latency, log scale)', 'nk-s', 'start', 'style="font-weight:800"');
            [10, 100, 1000, 10000].forEach(v => { const x = BX + lg(v) * BW; s += L(x, y0 + 8, x, y0 + 8 + 4 * 30, 'thin') + T(x, y0 + 8 + 4 * 30 + 13, v >= 1000 ? v / 1000 + ' s' : v + ' ms', 'nk-s', 'middle', 'style="font-size:9.5px"'); });
            sim.S.forEach((x, i) => {
              const y = y0 + 10 + i * 30, p50 = pct(x.lat, 0.5), p99 = pct(x.lat, 0.99), sel = x.id === st.alg;
              s += T(14, y + 15, ALGS[i][1], 'nk-t', 'start', sel ? 'style="font-weight:800;fill:var(--accent)"' : '');
              s += R(BX, y + 3, Math.max(3, lg(p99) * BW), 16, p99 > 1000 ? 'bad' : 'hot', 4) + R(BX, y + 3, Math.max(3, lg(p50) * BW), 16, 'full', 4);
              s += T(BX + BW + 10, y + 15, 'p50 ' + fmt(p50) + ' · p99 ' + fmt(p99) + ' ms', 'nk-s', 'start', 'style="font-size:10.5px"');
            });
            api.svg(SVG(W, 470, s));
          };
          every(api, () => { sim.step(0.1, st.load); draw(); }, 100);
          every(api, () => api.refresh(), 700);
          const mk = () => { const o = over(api, ALGS.map(([k, l]) => btn('alg', l, st.alg === k, `data-k="${k}"`)).join('') + slider('lb-l', 'load', 0.3, 0.95, st.load, 0.05, Math.round(st.load * 100) + '%')); o.querySelector('#lb-l').addEventListener('input', e => { st.load = +e.target.value; o.querySelector('#lb-l-v').textContent = Math.round(st.load * 100) + '%'; }); return o; };
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'alg') { st.alg = d.k; mk(); draw(); api.refresh(); } });
          draw();
        },
        code: ({ lb }) => code('nginx: picking the algorithm', [['upstream app {', 'c'], [lb.alg === 'rr' ? '    # (default) round robin' : lb.alg === 'lc' ? '    least_conn;' : lb.alg === 'p2c' ? '    random two least_conn;' : '    hash $remote_addr consistent;', 'c'], ['    server 10.0.0.11:8080;           # s1', 'c'], ['    server 10.0.0.12:8080;           # s2', 'c'], ['    server 10.0.0.13:8080;           # s3, fast', 'c'], ['    server 10.0.0.14:8080;           # s4, slow', 'c'], ['}', 'c'], ['# watch live connections on a backend:', 'sh'], ['$ ss -tn state established "( sport = :8080 )" | wc -l', 'sh']], [1]),
        panel: ({ lb }) => ({ title: 'Servers', rows: [{ k: 's1, s2', v: '10 req/s each' }, { k: 's3', sub: 'fast', v: '20 req/s' }, { k: 's4', sub: 'slow', v: '5 req/s' }, { k: 'Arrivals', v: fmt(lb.load * 45) + ' req/s', hl: true }, { k: 'Round robin to s4', v: (lb.load * 45 / 4).toFixed(1) + ' req/s' }], foot: 'Round robin and hashing ignore speed: once s4 gets more than its 5 req/s, its queue grows without limit and p99 explodes. Load-aware choices route around it. (Real-time simulation, exponential job sizes, 100 ms mean.)' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Consistent hashing', tag: 'Play',
        body: `<p>Caches want the same key on the same server. <b>hash(key) mod N</b> works until N changes; then almost every key moves and every cache goes cold. <b>Consistent hashing</b> puts servers and keys on a <b>ring</b>; a key belongs to the next server clockwise. Adding a server moves only about <b>1/N</b> of the keys.</p>
               <p>Add and remove servers. Watch which keys move.</p>`,
        note: ['Virtual nodes', 'With one point per server the arcs are uneven, so loads differ a lot. Giving each server ~100 <b>virtual nodes</b> on the ring evens it out. Akamai built its CDN on this idea (Karger et al., 1997); Cassandra, DynamoDB and Envoy\'s ring hash use it too.'],
        scene(api) {
          const st = api.st.ch;
          const COL = ['#2f6fdf', '#ef8a22', '#14a08f', '#8a4fd1', '#d6453d', '#3fa34d', '#c2185b', '#6d4c41'];
          const KEYS = Array.from({ length: 72 }, (_, i) => 'user:' + (i + 1));
          const own = (n, vn, k) => ringFind(ringOf(Array.from({ length: n }, (_, i) => 'S' + (i + 1)), vn), fnv(k) / 4294967296);
          const draw = () => {
            const names = Array.from({ length: st.n }, (_, i) => 'S' + (i + 1)), ring = ringOf(names, st.vn), cx = 220, cy = 220, Rr = 165;
            const now = KEYS.map(k => ringFind(ring, fnv(k) / 4294967296)), before = KEYS.map(k => own(st.prevN, st.vn, k));
            let s = `<circle cx="${cx}" cy="${cy}" r="${Rr}" style="fill:none;stroke:var(--line);stroke-width:10"/>`;
            const pos = (h, r) => [cx + r * Math.sin(h * 2 * Math.PI), cy - r * Math.cos(h * 2 * Math.PI)];
            ring.forEach(([h, si]) => { const [x1, y1] = pos(h, Rr - 14), [x2, y2] = pos(h, Rr + 14); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${COL[si]};stroke-width:${st.vn > 10 ? 1.5 : 4}"/>`; });
            if (st.vn === 1) ring.forEach(([h, si], j) => { const [x, y] = pos(h, Rr + 30 + (j && h - ring[j - 1][0] < 0.04 ? 18 : 0)); s += T(x, y + 4, 'S' + (si + 1), 'nk-b', 'middle', `style="fill:${COL[si]};font-size:13px"`); });
            KEYS.forEach((k, i) => { const h = fnv(k) / 4294967296, [x, y] = pos(h, Rr - 30), mv = now[i] !== before[i]; s += C(x, y, mv ? 6 : 4.5, '', `style="fill:${COL[now[i]]};${mv ? 'stroke:var(--ink);stroke-width:2' : ''}"`); });
            s += T(cx, cy - 8, st.n + ' servers', 'nk-h', 'middle') + T(cx, cy + 14, st.vn + (st.vn === 1 ? ' point' : ' virtual nodes') + ' each', 'nk-s') + T(cx, cy + 32, '72 keys', 'nk-s');
            // right: keys per server + moved comparison over 2,000 keys
            const N = 2000, cnt = names.map(() => 0); let movR = 0, movM = 0;
            const ringP = ringOf(Array.from({ length: st.prevN }, (_, i) => 'S' + (i + 1)), st.vn);
            for (let i = 0; i < N; i++) { const h = fnv('k' + i), a = ringFind(ring, h / 4294967296); cnt[a]++; if (a !== ringFind(ringP, h / 4294967296)) movR++; if (h % st.n !== h % st.prevN) movM++; }
            s += T(430, 30, 'KEYS PER SERVER (of 2,000)', 'nk-s', 'start', 'style="font-weight:800"');
            const mxc = Math.max(...cnt);
            cnt.forEach((c, i) => { const y = 42 + i * 22; s += T(430, y + 13, 'S' + (i + 1), 'nk-s', 'start', `style="fill:${COL[i]};font-weight:800"`) + `<rect x="456" y="${y + 2}" width="${Math.max(2, c / mxc * 150)}" height="14" rx="3" style="fill:${COL[i]}"/>` + T(612, y + 14, fmt(c), 'nk-s', 'start'); });
            const by = 42 + 8 * 22 + 14;
            s += T(430, by, st.prevN === st.n ? 'KEYS MOVED (change N to see)' : `KEYS MOVED: ${st.prevN} → ${st.n} servers`, 'nk-s', 'start', 'style="font-weight:800"');
            s += T(430, by + 24, 'ring', 'nk-t', 'start') + R(490, by + 12, 150, 16, '', 4) + R(490, by + 12, Math.max(2, movR / N * 150), 16, 'full', 4) + T(646, by + 25, (movR / N * 100).toFixed(0) + '%', 'nk-b', 'start', 'style="font-size:12px"');
            s += T(430, by + 50, 'mod N', 'nk-t', 'start') + R(490, by + 38, 150, 16, '', 4) + R(490, by + 38, Math.max(2, movM / N * 150), 16, 'bad', 4) + T(646, by + 51, (movM / N * 100).toFixed(0) + '%', 'nk-b', 'start', 'style="font-size:12px"');
            s += T(430, by + 76, 'ideal: ' + (st.prevN === st.n ? '0' : (Math.abs(st.n - st.prevN) / Math.max(st.n, st.prevN) * 100).toFixed(0)) + '% (only the keys that must move)', 'nk-s', 'start', 'style="font-size:10px"');
            s += T(14, 420, 'Ringed dots changed server in the last change.', 'nk-s', 'start');
            api.svg(SVG(W, 470, s));
          };
          const mk = () => over(api, btn('add', '＋ Server', false, st.n >= 8 ? 'disabled' : '') + btn('rm', '－ Server', false, st.n <= 2 ? 'disabled' : '') + [1, 3, 100].map(v => btn('vn', v === 1 ? '1 point' : v + ' vnodes', st.vn === v, `data-v="${v}"`)).join(''));
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'add' && st.n < 8) { st.prevN = st.n; st.n++; } if (d.a === 'rm' && st.n > 2) { st.prevN = st.n; st.n--; } if (d.a === 'vn') { st.vn = +d.v; st.prevN = st.n; } mk(); draw(); api.refresh(); });
          draw();
        },
        code: st => { const c = st.ch; return code('Ring lookup in Python', [['import bisect, hashlib', 'py'], ['h = lambda s: int(hashlib.md5(s.encode()).hexdigest(), 16)', 'py'], [`ring = sorted((h(f"S{i}#{v}"), f"S{i}")`, 'py'], [`              for i in range(1, ${c.n + 1}) for v in range(${c.vn}))`, 'py'], ['def owner(key):', 'py'], ['    i = bisect.bisect(ring, (h(key),)) % len(ring)', 'py'], ['    return ring[i][1]          # next point clockwise', 'py'], ['owner("user:42")', 'py']], [5]); },
        panel: ({ ch: c }) => ({ title: 'Ring vs mod N', rows: [{ k: 'Servers', v: c.n }, { k: 'Points per server', v: c.vn }, { k: 'Add 1 server: ring', v: '≈ 1/' + (c.n + 1) + ' move', hl: true }, { k: 'Add 1 server: mod N', v: '≈ ' + Math.round(c.n / (c.n + 1) * 100) + '% move' }], foot: 'CDNs hash URLs onto the servers in a site, so each object lives on one machine and the site\'s total cache is the sum of all disks, not one disk copied many times.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'L4 vs L7, health checks', tag: 'Play',
        body: `<p>A <b>layer-4</b> balancer sees only IPs and ports: it forwards whole TCP connections, fast, without decrypting. A <b>layer-7</b> balancer ends TLS and reads HTTP, so it can route by path, add headers and <b>retry</b>. Both send <b>health checks</b>; after several failures a server is marked down.</p>
               <p>Kill a server. Compare what users see in L4 and L7.</p>`,
        note: ['Detection takes time', 'With HAProxy\'s defaults (<code>inter 2s fall 3 rise 2</code>) a dead server keeps getting traffic for up to <b>6 s</b>. An L4 balancer sends users into it; an L7 balancer can retry the request on another server, so users rarely notice.'],
        scene(api) {
          const st = api.st.l7;
          const REQS = ['GET /api/cart', 'GET /img/logo.png', 'POST /api/login', 'GET /img/hero.jpg', 'GET /api/user'];
          const B = ['web1', 'web2', 'web3'].map(n => ({ n, up: true, fails: 0, oks: 0 }));
          let t = 0, ri = 0, rr = 0, probe = -1, flash = null;
          const pool = req => st.mode === 'l4' ? [0, 1, 2] : /img/.test(req) ? [2] : [0, 1];
          const tick = () => {
            t += 0.5;
            if (t % 2 === 0) { probe = t; B.forEach((b, i) => { const ok = !st.dead.includes(i); if (ok) { b.fails = 0; b.oks++; if (!b.up && b.oks >= 2) { b.up = true; st.log.push(['good', `t=${t}s  health: ${b.n} UP (2 checks passed)`]); } } else { b.oks = 0; b.fails++; if (b.up && b.fails >= 3) { b.up = false; st.log.push(['ok', `t=${t}s  health: ${b.n} DOWN after 3 failed checks`]); } } }); }
            const req = REQS[ri++ % REQS.length], cand = pool(req).filter(i => B[i].up);
            if (!cand.length) { st.err++; st.log.push(['bad', `t=${t}s  ${req} → 503 no server available`]); flash = [req, -1, 'bad']; }
            else {
              const k = cand[rr++ % cand.length];
              if (!st.dead.includes(k)) { st.ok++; flash = [req, k, 'ok']; }
              else if (st.mode === 'l4') { st.err++; st.log.push(['bad', `t=${t}s  ${req} → ${B[k].n}: connection refused (user sees an error)`]); flash = [req, k, 'bad']; }
              else { const alt = cand.find(i => i !== k && !st.dead.includes(i)); if (alt !== undefined) { st.ok++; st.log.push(['good', `t=${t}s  ${req} → ${B[k].n} failed, retried on ${B[alt].n}: 200`]); flash = [req, alt, 'retry', k]; } else { st.err++; st.log.push(['bad', `t=${t}s  ${req} → ${B[k].n} failed, no other server: 502`]); flash = [req, k, 'bad']; } }
            }
            if (st.log.length > 30) st.log.splice(0, st.log.length - 30);
            draw();
          };
          const draw = () => {
            let s = '';
            s += R(10, 70, 110, 70, 'acc', 10) + T(65, 100, '👥 Users', 'nk-b') + T(65, 120, 'HTTPS', 'nk-s');
            s += R(200, 50, 150, 110, 'dark', 12) + T(275, 80, st.mode === 'l4' ? 'L4 balancer' : 'L7 balancer', 'nk-wb') + T(275, 102, st.mode === 'l4' ? 'sees IP:port only' : 'ends TLS, reads HTTP', 'nk-w', 'middle', 'style="font-size:10.5px"') + T(275, 122, st.mode === 'l4' ? 'TLS passes through' : 'routes by path', 'nk-w', 'middle', 'style="font-size:10.5px"') + T(275, 142, 'health check every 2 s', 'nk-w', 'middle', 'style="font-size:10px"');
            s += L(120, 105, 200, 105, flash && flash[2] === 'bad' ? 'bad' : 'on', 'marker-end="url(#nk-aro)"');
            B.forEach((b, i) => {
              const y = 14 + i * 64, dead = st.dead.includes(i), x = 450;
              const hit = flash && flash[1] === i, failHit = flash && flash[3] === i;
              s += L(350, 105, x, y + 26, hit ? (flash[2] === 'bad' ? 'bad' : 'on') : failHit ? 'bad dash' : 'thin', hit ? `marker-end="url(#${flash[2] === 'bad' ? 'nk-arb' : 'nk-aro'})"` : '');
              s += `<g data-id="b:${i}">` + R(x, y, 230, 52, dead ? 'badsoft' : 'alt', 10) + T(x + 12, y + 21, (dead ? '💀 ' : '🟢 ') + b.n, 'nk-b', 'start', 'style="font-size:13px"') + T(x + 12, y + 40, st.mode === 'l4' ? 'pool: all' : i === 2 ? 'pool: static (/img)' : 'pool: api (/api)', 'nk-s', 'start', 'style="font-size:10px"');
              s += R(x + 150, y + 10, 70, 18, b.up ? 'good' : 'bad', 5) + T(x + 185, y + 23, 'LB: ' + (b.up ? 'UP' : 'DOWN'), 'nk-w', 'middle', 'style="font-size:10px"');
              for (let k = 0; k < 3; k++) s += C(x + 162 + k * 16, y + 40, 4, k < b.fails ? 'bad' : 'ink');
              s += '</g>';
            });
            if (flash) s += T(275, 182, flash[0] + (flash[2] === 'retry' ? '  (retried)' : ''), 'nk-m', 'middle', `style="font-size:11.5px;fill:${flash[2] === 'bad' ? 'var(--bad)' : 'var(--ink)'}"`);
            s += T(676, 212, 'red dots = failed health checks (3 → DOWN)', 'nk-s', 'end', 'style="font-size:10px"');
            s += R(10, 222, 670, 150, 'term', 9);
            st.log.slice(-8).forEach((l, i) => { s += T(22, 242 + i * 17, esc(l[1]), l[0] === 'bad' ? 'nk-tr' : l[0] === 'good' ? 'nk-tg' : 'nk-ty', 'start', 'style="font-size:11px"'); });
            if (!st.log.length) s += T(22, 242, '# click a server to kill it; events appear here', 'nk-tc', 'start');
            const tot = st.ok + st.err;
            s += R(10, 382, 670, 34, st.err ? 'badsoft' : 'goodsoft', 9) + T(345, 404, `requests ${tot} · errors seen by users ${st.err} (${tot ? (st.err / tot * 100).toFixed(1) : 0}%)`, 'nk-b', 'middle', 'style="font-size:12.5px"');
            api.svg(SVG(W, 470, s));
          };
          every(api, () => { tick(); }, 300);
          every(api, () => api.refresh(), 900);
          const mk = () => over(api, btn('mode', 'L4 (TCP)', st.mode === 'l4', 'data-k="l4"') + btn('mode', 'L7 (HTTP)', st.mode === 'l7', 'data-k="l7"') + btn('kill', '💀 Kill web1', st.dead.includes(0)) + btn('rst', '↺ Reset', false));
          const o = mk();
          const reset = () => { st.dead = []; st.log = []; st.err = st.ok = 0; B.forEach(b => { b.up = true; b.fails = b.oks = 0; }); };
          onBtn(o, (b, d) => { if (d.a === 'mode') { st.mode = d.k; reset(); } if (d.a === 'kill') st.dead = st.dead.includes(0) ? st.dead.filter(x => x !== 0) : [...st.dead, 0]; if (d.a === 'rst') reset(); mk(); draw(); api.refresh(); });
          onId(api, id => { const i = +id.split(':')[1]; st.dead = st.dead.includes(i) ? st.dead.filter(x => x !== i) : [...st.dead, i]; mk(); draw(); api.refresh(); });
          draw();
        },
        code: ({ l7: st }) => st.mode === 'l4'
          ? code('haproxy.cfg: layer 4', [['frontend fe_https', 'sh'], ['    mode tcp                      # bytes only, no HTTP', 'sh'], ['    bind :443                     # TLS passes through', 'sh'], ['    default_backend be_all', 'sh'], ['backend be_all', 'sh'], ['    mode tcp', 'sh'], ['    server web1 10.0.0.11:443 check inter 2s fall 3 rise 2', 'sh'], ['    server web2 10.0.0.12:443 check inter 2s fall 3 rise 2', 'sh'], ['    server web3 10.0.0.13:443 check inter 2s fall 3 rise 2', 'sh']], [1])
          : code('haproxy.cfg: layer 7', [['frontend fe_https', 'sh'], ['    mode http', 'sh'], ['    bind :443 ssl crt /etc/ssl/site.pem   # TLS ends here', 'sh'], ['    use_backend be_static if { path_beg /img }', 'sh'], ['    default_backend be_api', 'sh'], ['backend be_api', 'sh'], ['    option httpchk GET /healthz', 'sh'], ['    retries 2', 'sh'], ['    option redispatch             # retry on another server', 'sh'], ['    server web1 10.0.0.11:8080 check inter 2s fall 3 rise 2', 'sh'], ['    server web2 10.0.0.12:8080 check inter 2s fall 3 rise 2', 'sh']], [3, 8]),
        panel: ({ l7: st }) => ({ title: st.mode === 'l4' ? 'Layer 4' : 'Layer 7', rows: [{ k: 'Sees', v: st.mode === 'l4' ? 'IP, port' : 'URL, headers' }, { k: 'TLS', v: st.mode === 'l4' ? 'passed through' : 'terminated' }, { k: 'Can retry a request', v: st.mode === 'l4' ? 'no' : 'yes', hl: true }, { k: 'Errors so far', v: st.err }, { k: 'Cost per request', v: st.mode === 'l4' ? 'tiny' : 'higher' }], foot: 'Big sites stack both: an L4 tier (Google Maglev, Facebook Katran, using consistent hashing) spreads packets across many L7 proxies (Envoy, NGINX, HAProxy), which do the HTTP work.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'DDoS: absorbing the flood', tag: 'Deep dive',
        body: `<p>A <b>DDoS</b> attack floods a target from thousands of machines at once. A single origin with a 10 Gbit/s link is gone in seconds. Behind an <b>anycast</b> CDN the flood splits across every site, each one filters it near its source, and only clean traffic reaches the origin.</p>
               <p>Size the attack. Then put the CDN in front.</p>`,
        note: ['GitHub, 2018', 'Attackers sent tiny spoofed requests to open <b>memcached</b> servers, which replied to GitHub up to 51,000× larger: <b>1.35 Tbit/s</b>. GitHub moved behind Akamai Prolexic and was back within about 10 minutes. Cloudflare reported mitigating attacks above <b>7 Tbit/s</b> in 2025, and records keep being broken.'],
        scene(api) {
          const st = api.st.dd, r0 = rng(5);
          const BOTS = Object.keys(USERS).flatMap(u => [0, 1, 2].map(() => [USERS[u][0] + (r0() - 0.5) * 8, USERS[u][1] + (r0() - 0.5) * 10]));
          const ORIGIN = [38.9, -77.4];
          const POPCAP = 30000; // Gbit/s per site in this model
          const draw = () => {
            let s = mapSVG();
            const live = Object.keys(CITY), per = st.gbps / BOTS.length, load = {}; live.forEach(n => { load[n] = 0; });
            BOTS.forEach(b => { const tgt = st.cdn ? live.reduce((best, n) => hav(b, CITY[n]) < hav(b, CITY[best]) ? n : best, live[0]) : null; if (tgt) load[tgt] += per; const to = tgt ? CITY[tgt] : ORIGIN; const [x1, y1] = proj(b[0], b[1]), [x2, y2] = proj(to[0], to[1]); s += L(x1, y1, x2, y2, 'bad', `style="stroke-width:${st.cdn ? 0.8 : 1};opacity:${st.cdn ? 0.45 : 0.35}"`) + C(x1, y1, 2.2, 'bad'); });
            const filtered = st.kind === 'udp' ? 1 : 0.995, leak = st.cdn ? st.gbps * (1 - filtered) : st.gbps, oLoad = (leak + 2) / 10;
            if (st.cdn) Object.entries(CITY).forEach(([n, [la, lo, cd]]) => { const [x0, y] = proj(la, lo), x = x0 + (BADGE[n] || 0), u = load[n] / POPCAP; s += R(x - 17, y - 9, 34, 18, 'full', 5) + T(x, y + 4, cd, 'nk-w', 'middle', 'style="font-size:10px"') + R(x - 17, y + 11, 34, 5, '', 2) + R(x - 17, y + 11, Math.max(1, 34 * Math.min(1, u)), 5, u > 1 ? 'bad' : 'good', 2); if (st.cdn) s += L(x, y, proj(ORIGIN[0], ORIGIN[1])[0], proj(ORIGIN[0], ORIGIN[1])[1], 'good', 'style="stroke-width:1;opacity:.5"'); });
            const [ox, oy] = proj(ORIGIN[0], ORIGIN[1]);
            s += C(ox, oy, 5, oLoad > 1 ? 'bad' : '', 'style="stroke:var(--panel);stroke-width:2"') + L(ox, oy + 4, ox - 24, oy + 26, 'thin') + R(ox - 66, oy + 24, 76, 22, oLoad > 1 ? 'bad' : 'dark', 6) + T(ox - 28, oy + 39, 'origin (VA)', 'nk-w', 'middle', 'style="font-size:10.5px"');
            const maxPop = st.cdn ? Math.max(...Object.values(load)) / POPCAP : 0;
            s += R(10, 324, 670, 88, oLoad > 1 ? 'badsoft' : 'goodsoft', 10);
            s += T(24, 348, `Attack: ${fmt(st.gbps)} Gbit/s of ${st.kind === 'udp' ? 'UDP reflection (memcached replies from port 11211)' : 'HTTP requests (GET floods from a botnet)'}`, 'nk-t', 'start');
            s += T(24, 372, st.cdn ? `Busiest edge site at ${(maxPop * 100).toFixed(maxPop < 0.1 ? 1 : 0)}% of capacity; ${st.kind === 'udp' ? 'all dropped: websites never expect UDP from port 11211' : '99.5% blocked by rate limits and bot challenges'}.` : 'Every bot aims at one 10 Gbit/s link. The link fills long before any server sees a request.', 'nk-s', 'start');
            s += T(24, 398, oLoad > 1 ? `💥 Origin link at ${fmt(oLoad * 100)}%: real users cannot get in.` : `✓ Origin receives ${(leak).toFixed(leak < 1 ? 2 : 0)} Gbit/s of attack + its normal 2 Gbit/s: ${(oLoad * 100).toFixed(0)}% of its link.`, 'nk-b', 'start', 'style="font-size:13px"');
            api.svg(SVG(W, 470, s));
          };
          const SIZES = [10, 50, 300, 1350, 3000, 7300];
          const mk = () => { const o = over(api, btn('cdn', st.cdn ? '🛡 Behind anycast CDN' : '🎯 Origin alone', st.cdn) + btn('kind', 'UDP reflection', st.kind === 'udp', 'data-k="udp"') + btn('kind', 'HTTP flood', st.kind === 'http', 'data-k="http"') + slider('dd-s', 'size', 0, SIZES.length - 1, SIZES.indexOf(st.gbps), 1, fmt(st.gbps) + ' Gb/s')); o.querySelector('#dd-s').addEventListener('input', e => { st.gbps = SIZES[+e.target.value]; o.querySelector('#dd-s-v').textContent = fmt(st.gbps) + ' Gb/s'; draw(); api.refresh(); }); return o; };
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'cdn') st.cdn = !st.cdn; if (d.a === 'kind') st.kind = d.k; mk(); draw(); api.refresh(); });
          draw();
        },
        code: ({ dd: st }) => st.kind === 'udp'
          ? code('Defence: drop what a website never needs', [['# the edge drops reflection traffic by source port, statelessly', 'sh'], ['$ sudo nft add rule inet filter input udp sport 11211 drop', 'sh'], ['$ sudo nft add rule inet filter input udp sport 53 ct state new drop', 'sh'], ['# and the real fix: memcached stopped listening on UDP', 'sh'], ['# by default (version 1.5.6, 2018)', 'sh'], ['$ memcached -U 0      # disable UDP', 'sh'], ['$ sudo tcpdump -ni eth0 udp src port 11211 -c 3', 'sh'], ['IP 203.0.113.50.11211 > 198.51.100.7.443: UDP, length 1400', 'txt']], [1])
          : code('Defence: rate-limit at the edge', [['# nginx: at most 10 requests/s per client IP, small burst', 'c'], ['limit_req_zone $binary_remote_addr zone=perip:10m rate=10r/s;', 'c'], ['server {', 'c'], ['    location / {', 'c'], ['        limit_req zone=perip burst=20 nodelay;', 'c'], ['        limit_req_status 429;', 'c'], ['    }', 'c'], ['}', 'c'], ['# CDNs add bot scores, JS/proof-of-work challenges and', 'sh'], ['# caching, so most floods never touch the origin', 'sh']], [1, 4]),
        panel: ({ dd: st }) => ({ title: 'Who absorbs the flood', rows: [{ k: 'Attack', v: fmt(st.gbps) + ' Gbit/s' }, { k: 'Origin link', v: '10 Gbit/s' }, { k: 'Edge sites', sub: '30 Tbit/s each in this toy', v: Object.keys(CITY).length }, { k: 'Reaches origin', v: st.cdn ? (st.kind === 'udp' ? '0' : fmt(st.gbps * 0.005)) + ' Gbit/s' : fmt(st.gbps) + ' Gbit/s', hl: true }], foot: 'Anycast turns one target into hundreds, and botnets are spread worldwide, so each site sees only its local share. Hide the origin\'s real IP too, or attackers simply go around the CDN.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Light in fibre sets a floor on latency, so CDNs move content close to users: edge <b>caches</b>, reached by <b>anycast</b>, with <b>load balancers</b> spreading work inside each site and <b>health checks</b> routing around failures. The same spread absorbs DDoS floods. Click a slab. That completes the course.</p>`,
        quiz: [
          { q: 'London to Sydney is about 17,000 km. What is the lowest possible round-trip time over fibre?', o: ['About 17 ms', 'About 85 ms', 'About 170 ms', 'About 1.7 s'], a: 2, why: '34,000 km at 200,000 km/s = 0.17 s, before any detours or queues.' },
          { q: 'One server is half as fast as the others. Which balancer keeps p99 latency low under heavy load?', o: ['Round robin', 'Consistent hashing on client IP', 'Least connections (or power of two choices)', 'DNS round robin'], a: 2, why: 'Only load-aware choices notice the slow server\'s growing queue.' },
          { q: 'Why does an anycast CDN survive a 1 Tbit/s flood that would sink an origin?', o: ['It encrypts the traffic', 'The flood splits across many sites, each filtering its local share', 'It blocks all UDP on the internet', 'It changes the site\'s IP every second'], a: 1, why: 'Every site announces the same prefix, so bots hit their nearest site and the load is spread.' },
        ],
        scene(api) { recap(api, [['ddos', 'DDoS', 'spread the flood, filter at the edge'], ['l7', 'L4 / L7', 'packets vs requests; health checks'], ['lb', 'BALANCE', 'least-conn, two choices, hash rings'], ['any', 'ANYCAST', 'one prefix, nearest site'], ['cache', 'CACHE', 'edge hits, TTL, origin shield'], ['lat', 'LATENCY', 'fibre: 200,000 km/s']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Speed of light', sub: 'in fibre', v: '200 km/ms' }, { k: 'Edge cache', sub: 'hit, miss, TTL', v: 'offload' }, { k: 'Anycast', sub: 'BGP picks nearest', v: '1 IP' }, { k: 'Least conn / P2C', sub: 'load aware', v: 'low p99' }, { k: 'Consistent hash', sub: 'add a server', v: '1/N move' }, { k: 'L7 retries', sub: 'fall 3 × inter 2 s', v: '≤ 6 s' }] }),
      },
    ],
  });
})();
