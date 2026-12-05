// Networks course · lesson 'realtime' (NETB helper + lesson)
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
// Networks course · Real-Time: WebSockets & gRPC
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, recap, layer, along, tabs } = window.NETB;
  const later = (api, fn, ms) => { const h = setTimeout(fn, ms); api.onLeave(() => clearTimeout(h)); };
  const W = 690;
  if (!document.getElementById('rt-css')) {
    const css = document.createElement('style'); css.id = 'rt-css';
    css.textContent = `.slider.nb-sm input{width:78px} .slider.nb-sm{padding:6px 10px;font-size:12px} .rt-in{font:700 14px var(--mono);width:120px;padding:7px 10px} .rt-in.w{width:200px} .rt-f{font:700 13px var(--mono);width:84px;border:1px solid var(--line);border-radius:6px;background:var(--panel2);color:var(--ink);padding:3px 6px}`;
    document.head.appendChild(css);
  }
  const sm = (id, label, min, max, val, step = 1, shown = val) => `<span class="slider nb-sm">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"> <b id="${id}-v">${shown}</b></span>`;
  const bind = (o, id, fn) => { const el = o.querySelector('#' + id); el.addEventListener('input', () => { const v = +el.value; const s = fn(v); o.querySelector('#' + id + '-v').textContent = s == null ? v : s; }); };
  const hx = (n, w = 2) => n.toString(16).padStart(w, '0');
  const utf8 = s => Array.from(new TextEncoder().encode(s));
  const arrow = (x1, y1, x2, y2, cls, mk = 'nb-ar') => `<line class="nb-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${mk})"/>`;

  // ---------- SHA-1 and base64, for the real Sec-WebSocket-Accept ----------
  function sha1(bytes) {
    const rotl = (x, n) => (x << n) | (x >>> (32 - n));
    const ml = bytes.length * 8, m = bytes.slice(); m.push(0x80); while (m.length % 64 !== 56) m.push(0);
    for (let i = 7; i >= 0; i--) m.push(Math.floor(ml / Math.pow(2, i * 8)) & 255);
    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
    const w = new Array(80);
    for (let c = 0; c < m.length; c += 64) {
      for (let i = 0; i < 16; i++) w[i] = (m[c + 4 * i] << 24) | (m[c + 4 * i + 1] << 16) | (m[c + 4 * i + 2] << 8) | m[c + 4 * i + 3];
      for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let a = h0, b = h1, cc2 = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        const f = i < 20 ? (b & cc2) | (~b & d) : i < 40 ? b ^ cc2 ^ d : i < 60 ? (b & cc2) | (b & d) | (cc2 & d) : b ^ cc2 ^ d;
        const k = i < 20 ? 0x5A827999 : i < 40 ? 0x6ED9EBA1 : i < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
        const t = (rotl(a, 5) + f + e + k + w[i]) | 0; e = d; d = cc2; cc2 = rotl(b, 30); b = a; a = t;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + cc2) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].flatMap(h => [h >>> 24, (h >>> 16) & 255, (h >>> 8) & 255, h & 255]);
  }
  const b64 = bytes => btoa(String.fromCharCode(...bytes));
  const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
  const accept = key => { const d = sha1(utf8(key + GUID)); return { digest: d, acc: b64(d) }; };

  // ---------- step 1: polling vs long polling vs SSE vs WebSocket ----------
  const SPAN = 60;
  function chatSim(P, rttMs, seed) {
    const r = rng(seed), rtt = rttMs / 1000, msgs = [], mine = [];
    let t = 1 + r() * 3; while (t < SPAN - 2) { msgs.push(t); t += 1 + -Math.log(1 - r()) * 4.5; }
    t = 4 + r() * 4; while (t < SPAN - 2) { mine.push(t); t += 6 + r() * 8; }
    const out = {};
    // polling
    { const req = [], del = []; for (let q = 0; q <= SPAN; q += P) req.push(q); msgs.forEach(m => { const q = Math.ceil((m - rtt / 2) / P) * P; del.push([m, q + rtt]); }); out.poll = { req: req.length + mine.length, reqT: req, del, holds: [] }; }
    // long polling
    { const req = [], del = [], holds = []; let q = 0, i = 0; while (q < SPAN) { req.push(q); const atSrv = q + rtt / 2; while (i < msgs.length && msgs[i] < atSrv - rtt) i++; const pending = msgs.filter(m => m <= atSrv && !del.some(d => d[0] === m)); let resp; if (pending.length) resp = atSrv; else { const nx = msgs.find(m => m > atSrv); resp = nx !== undefined && nx < atSrv + 30 ? nx : atSrv + 30; } msgs.forEach(m => { if (m <= resp && !del.some(d => d[0] === m)) del.push([m, resp + rtt / 2]); }); holds.push([q, resp + rtt / 2]); q = resp + rtt / 2; } out.lp = { req: req.length + mine.length, reqT: req.filter(x => x < SPAN), del, holds }; }
    // SSE and WebSocket: one long-lived connection
    out.sse = { req: 1 + mine.length, reqT: [0], del: msgs.map(m => [m, m + rtt / 2]), holds: [[0, SPAN]] };
    out.ws = { req: 1, reqT: [0], del: msgs.map(m => [m, m + rtt / 2]), holds: [[0, SPAN]] };
    return { msgs, mine, out };
  }
  const LANES = [['poll', 'Polling'], ['lp', 'Long polling'], ['sse', 'Server-Sent Events'], ['ws', 'WebSocket']];

  // ---------- step 3: WebSocket frames ----------
  const OPS = { text: 1, binary: 2, close: 8, ping: 9, pong: 10 };
  function wsFrame(f) {
    let pay = f.op === 'close' ? [1000 >> 8, 1000 & 255, ...utf8(f.text).slice(0, 123)] : f.op === 'binary' ? utf8(f.text).map(b => b ^ 0) : utf8(f.text);
    if (f.op === 'ping' || f.op === 'pong') pay = pay.slice(0, 125);
    const n = pay.length, mask = f.dir === 'c2s', hdr = [0x80 | OPS[f.op]];
    if (n < 126) hdr.push((mask ? 0x80 : 0) | n); else if (n < 65536) hdr.push((mask ? 0x80 : 0) | 126, n >> 8, n & 255); else hdr.push((mask ? 0x80 : 0) | 127, 0, 0, 0, 0, n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255);
    const key = mask ? f.key : [];
    const body = mask ? pay.map((b, i) => b ^ key[i % 4]) : pay;
    return { hdr, key, pay, body, n, total: hdr.length + key.length + n, mask };
  }
  const rndKey = () => Array.from(crypto.getRandomValues(new Uint8Array(4)));

  // ---------- step 4: protobuf encoding ----------
  const varint = n => { const out = []; n = Math.max(0, Math.floor(n)); do { let b = n & 0x7f; n = Math.floor(n / 128); if (n) b |= 0x80; out.push(b); } while (n); return out; };
  function pbEncode(m) {
    const parts = [];
    if (m.id) parts.push({ f: 1, name: 'id', wt: 0, bytes: [0x08, ...varint(m.id)] });
    if (m.user) { const b = utf8(m.user); parts.push({ f: 2, name: 'user', wt: 2, bytes: [0x12, ...varint(b.length), ...b] }); }
    if (m.text) { const b = utf8(m.text); parts.push({ f: 3, name: 'text', wt: 2, bytes: [0x1a, ...varint(b.length), ...b] }); }
    if (m.urgent) parts.push({ f: 4, name: 'urgent', wt: 0, bytes: [0x20, 1] });
    if (m.tags.length) { const b = m.tags.flatMap(varint); parts.push({ f: 5, name: 'tags', wt: 2, bytes: [0x2a, ...varint(b.length), ...b] }); }
    const json = JSON.stringify({ id: m.id, user: m.user, text: m.text, urgent: m.urgent, tags: m.tags });
    return { parts, bytes: parts.flatMap(p => p.bytes), json };
  }
  const PBC = ['var(--accent)', 'var(--on)', '#7a6ff0', '#3fa34d', '#d0587e'];

  // ---------- step 5: gRPC call shapes on one HTTP/2 stream ----------
  const H2 = {
    unary: [['c', 'HEADERS', ':path /chat.Chat/Send'], ['c', 'DATA', 'ChatMsg · END_STREAM'], ['s', 'HEADERS', ':status 200'], ['s', 'DATA', 'Ack'], ['s', 'HEADERS', 'grpc-status: 0 · END_STREAM']],
    server: [['c', 'HEADERS', ':path /chat.Chat/Subscribe'], ['c', 'DATA', 'Room · END_STREAM'], ['s', 'HEADERS', ':status 200'], ['s', 'DATA', 'ChatMsg 1'], ['s', 'DATA', 'ChatMsg 2'], ['s', 'DATA', 'ChatMsg 3'], ['s', 'HEADERS', 'grpc-status: 0 · END_STREAM']],
    client: [['c', 'HEADERS', ':path /chat.Chat/Upload'], ['c', 'DATA', 'ChatMsg 1'], ['c', 'DATA', 'ChatMsg 2'], ['c', 'DATA', 'ChatMsg 3 · END_STREAM'], ['s', 'HEADERS', ':status 200'], ['s', 'DATA', 'Summary'], ['s', 'HEADERS', 'grpc-status: 0 · END_STREAM']],
    bidi: [['c', 'HEADERS', ':path /chat.Chat/Talk'], ['s', 'HEADERS', ':status 200'], ['c', 'DATA', 'ChatMsg "hi"'], ['s', 'DATA', 'ChatMsg "hello"'], ['c', 'DATA', 'ChatMsg "how?"'], ['s', 'DATA', 'ChatMsg "fine"'], ['c', 'DATA', '(done) END_STREAM'], ['s', 'HEADERS', 'grpc-status: 0 · END_STREAM']],
  };
  const RPC = { unary: ['Unary', 'rpc Send(ChatMsg) returns (Ack);', 'ack = stub.Send(ChatMsg(id=150, user="ada", text="hi"))'], server: ['Server streaming', 'rpc Subscribe(Room) returns (stream ChatMsg);', 'for msg in stub.Subscribe(Room(name="general")): print(msg.text)'], client: ['Client streaming', 'rpc Upload(stream ChatMsg) returns (Summary);', 'summary = stub.Upload(iter(backlog))'], bidi: ['Bidirectional', 'rpc Talk(stream ChatMsg) returns (stream ChatMsg);', 'for reply in stub.Talk(my_messages()): print(reply.text)'] };

  // ---------- step 6: connections at scale ----------
  const IDLE = 60;
  function hbSim(on, every_, seed) {
    const r = rng(seed), app = [18, 26, 150, 252], ev = app.map(t => ({ t, k: 'app' }));
    if (on) for (let t = every_; t < 300; t += every_) ev.push({ t, k: 'ping' });
    ev.sort((a, b) => a.t - b.t);
    let last = 0, dead = null;
    for (const e of ev) { if (e.t - last > IDLE) { dead = last + IDLE; break; } last = e.t; }
    if (dead === null && 300 - last > IDLE) dead = last + IDLE;
    const fail = dead === null ? null : (ev.find(e => e.t > dead) || { t: null }).t;
    return { ev, dead, fail, r };
  }

  Course.register({
    id: 'realtime',
    state: () => ({
      ch: { P: 5, rtt: 100, seed: 3 },
      up: { key: b64(Array.from(crypto.getRandomValues(new Uint8Array(16)))) },
      fr: { text: 'Hello', dir: 'c2s', op: 'text', key: rndKey() },
      pb: { id: 150, user: 'ada', text: 'hi', urgent: false, tags: [3, 270] },
      g: { kind: 'unary', t0: 0 },
      sc: { tab: 'hb', hbOn: false, every: 30, seed: 1, srv: [250, 250, 250, 250], herd: [], jitter: false, t: 0, prod: 100, cons: 60, mode: 'unb', q: [], qn: 0, dropped: 0 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Four ways to hear "new message"', tag: 'Play',
        body: `<p>HTTP is request → response, so how does a server tell you something new? <b>Polling</b>: ask every few seconds. <b>Long polling</b>: ask, and the server holds the request open until there is news. <b>Server-Sent Events</b>: one response that never ends. <b>WebSocket</b>: upgrade to a two-way pipe.</p>
               <p>A friend sends messages at random. Compare the lanes.</p>`,
        note: ['Trade-offs', 'Polling is simple and cache-friendly but slow or wasteful. SSE (the <code>EventSource</code> API) is one-way, plain HTTP, and auto-reconnects. WebSocket is two-way and binary-capable, but proxies and load balancers must understand it. HTTP basics: ' + nl('http', 'HTTP/1.1, /2 and /3') + '.'],
        scene(api) {
          const st = api.st, ch = st.ch; let t0 = performance.now(), sim = chatSim(ch.P, ch.rtt, ch.seed);
          const re = () => { sim = chatSim(ch.P, ch.rtt, ch.seed); t0 = performance.now(); };
          const draw = now => {
            const tnow = Math.min(SPAN, (now - t0) / 1000 * 6); if (tnow >= SPAN && now - t0 > 12000) { ch.seed++; re(); api.refresh(); }
            const gx = 150, gw = 520, X = t => gx + t / SPAN * gw;
            let s = T(gx, 20, `60 s of chat at 6× speed · RTT ${ch.rtt} ms`, 'nb-s', 'start');
            s += T(140, 46, 'friend sends', 'nb-b', 'end', 'style="font-size:11.5px"') + L(gx, 42, gx + gw, 42, 'thin');
            sim.msgs.forEach(m => { if (m <= tnow) s += C(X(m), 42, 5, 'on'); });
            s += T(140, 70, 'you send', 'nb-s', 'end', 'style="font-size:10px"') + L(gx, 66, gx + gw, 66, 'thin');
            sim.mine.forEach(m => { if (m <= tnow) s += C(X(m), 66, 4, 'ink'); });
            LANES.forEach(([k, lab], i) => {
              const y = 106 + i * 66, o = sim.out[k];
              s += T(140, y + 4, lab, 'nb-b', 'end', 'style="font-size:12px"') + R(gx, y - 16, gw, 32, 'alt', 6);
              o.holds.forEach(([a, b]) => { if (a <= tnow) s += R(X(a), y - 7, Math.max(2, X(Math.min(b, tnow)) - X(a)), 14, 'soft', 3); });
              o.reqT.forEach(q => { if (q <= tnow) s += L(X(q), y - 15, X(q), y + 15, 'acc', 'style="stroke-width:1.5"'); });
              if (k !== 'ws') sim.mine.forEach(m => { if (m <= tnow) s += L(X(m), y - 15, X(m), y + 15, '', 'style="stroke:var(--ink3);stroke-width:1.2;stroke-dasharray:2 2"'); });
              o.del.forEach(([m, d]) => { if (d <= tnow) { const lat = d - m; s += L(X(m), y - 16, X(d), y, lat > 2 ? 'bad' : 'good', 'style="stroke-width:1.4;opacity:.7"') + C(X(d), y, 4.5, lat > 2 ? 'bad' : 'good'); } });
              const done = o.del.filter(([, d]) => d <= tnow), avg = done.length ? done.reduce((a, [m, d]) => a + d - m, 0) / done.length : 0;
              s += T(140, y + 20, `${done.length ? (avg < 1 ? Math.round(avg * 1000) + ' ms' : avg.toFixed(1) + ' s') : '–'} · ${o.req} req`, 'nb-s', 'end', 'style="font-size:9.5px"');
            });
            s += L(X(tnow), 34, X(tnow), 384, 'on', 'style="stroke-width:1.5;opacity:.6"');
            s += T(gx, 400, 'ticks = HTTP requests · shaded = held open · dots = delivered (red > 2 s) · dashed = your POSTs', 'nb-s', 'start', 'style="font-size:9px"');
            api.svg(SVG(W, 410, s));
          };
          anim(api, draw);
          const o = over(api, sm('ch-p', 'poll every', 1, 15, ch.P, 1, ch.P + ' s') + sm('ch-r', 'RTT', 20, 400, ch.rtt, 20, ch.rtt + ' ms') + `<button class="sbtn" data-a="re">↻ New chat</button>`);
          bind(o, 'ch-p', v => { ch.P = v; re(); api.refresh(); return v + ' s'; }); bind(o, 'ch-r', v => { ch.rtt = v; re(); api.refresh(); return v + ' ms'; });
          onBtn(o, () => { ch.seed++; re(); api.refresh(); });
        },
        code: () => code('The client side of each (JavaScript)', ['// polling', 'setInterval(async () => show(await (await fetch("/msgs?since=" + last)).json()), 5000);', '// long polling: the server answers only when there is news', 'while (true) show(await (await fetch("/msgs/wait?since=" + last)).json());', '// Server-Sent Events: server writes "data: …\\n\\n" forever', 'new EventSource("/stream").onmessage = e => show(JSON.parse(e.data));', '// WebSocket: one connection, both directions', 'const ws = new WebSocket("wss://chat.example/ws");', 'ws.onmessage = e => show(JSON.parse(e.data));', 'ws.send(JSON.stringify({ text: "hi" }));'], [7, 8, 9], 'c'),
        panel: st => { const s = chatSim(st.ch.P, st.ch.rtt, st.ch.seed); const avg = k => { const d = s.out[k].del; return d.length ? d.reduce((a, [m, x]) => a + x - m, 0) / d.length : 0; }; const f = v => v < 1 ? Math.round(v * 1000) + ' ms' : v.toFixed(1) + ' s'; return { title: 'Over the full 60 s', rows: LANES.map(([k, lab]) => ({ k: lab, sub: s.out[k].req + ' HTTP requests', v: f(avg(k)), hl: k === 'ws' })), foot: `Each HTTP request also carries several hundred bytes of headers (illustrative: ~800 B round trip); a WebSocket frame adds 2–14 bytes. ${s.msgs.length} messages received, ${s.mine.length} sent.` }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The upgrade handshake', tag: 'Play',
        body: `<p>A WebSocket starts life as an ordinary HTTP/1.1 GET with <b>Upgrade: websocket</b> and a random <b>Sec-WebSocket-Key</b>. The server proves it really speaks WebSocket by appending a fixed GUID, taking <b>SHA-1</b>, and sending back the <b>base64</b>: <b>101 Switching Protocols</b>. After that, the TCP connection carries frames, not HTTP.</p>
               <p>Generate keys and watch the accept value change.</p>`,
        note: ['Why the hash?', 'It is not security: anyone can compute it. It stops a confused HTTP server or cache from "accepting" a WebSocket by accident, and stops a page from forging the handshake with plain XHR. The GUID is a fixed constant from RFC 6455 (2011).'],
        scene(api) {
          const st = api.st, up = st.up;
          const draw = () => {
            const { digest, acc } = accept(up.key);
            let s = '';
            const box = (y, lab, val, cls, sub) => R(20, y, 650, 50, cls, 10) + T(34, y + 20, lab, 'nb-s', 'start', 'style="font-size:10px"') + T(34, y + 40, val, 'nb-m', 'start', 'style="font-size:12.5px"') + (sub ? T(656, y + 20, sub, 'nb-s', 'end', 'style="font-size:9.5px"') : '');
            s += box(14, 'Sec-WebSocket-Key (browser: 16 random bytes, base64)', up.key, 'acc', 'from the request');
            s += T(345, 84, '+ append the RFC 6455 GUID', 'nb-s') + L(345, 66, 345, 74, 'acc');
            s += box(92, 'concatenated string', esc(up.key) + `<tspan style="fill:var(--on)">${GUID}</tspan>`, 'alt');
            s += T(345, 162, 'SHA-1 → 20 bytes', 'nb-s') + L(345, 144, 345, 152, 'acc');
            s += R(20, 170, 650, 50, 'alt', 10) + T(34, 190, 'SHA-1 digest (hex)', 'nb-s', 'start', 'style="font-size:10px"');
            digest.forEach((b, i) => s += R(34 + i * 31.5, 196, 28, 18, 'dark', 3) + T(48 + i * 31.5, 209, hx(b), 'nb-w', 'middle', 'style="font-size:10px"'));
            s += T(345, 240, 'base64', 'nb-s') + L(345, 222, 345, 230, 'acc');
            s += box(248, 'Sec-WebSocket-Accept (server response)', acc, 'goodsoft', '101 Switching Protocols');
            s += R(20, 316, 650, 74, 'dark', 10);
            s += T(34, 338, 'then frames flow on the same TCP connection:', 'nb-w', 'start', 'style="font-size:11px"');
            ['GET /chat', '101', 'frame', 'frame', 'frame', 'frame'].forEach((f, i) => s += R(34 + i * 104, 350, 94, 26, i < 2 ? 'grey' : i % 2 ? 'hot' : 'full', 6) + T(81 + i * 104, 367, f, 'nb-w', 'middle', 'style="font-size:10.5px"'));
            api.svg(SVG(W, 400, s));
          };
          const o = over(api, `<button class="sbtn pri" data-a="new">🎲 New key</button><button class="sbtn" data-a="rfc">RFC 6455 example</button>`);
          onBtn(o, (b, d) => { if (d.a === 'new') up.key = b64(Array.from(crypto.getRandomValues(new Uint8Array(16)))); if (d.a === 'rfc') { up.key = 'dGhlIHNhbXBsZSBub25jZQ=='; api.toast('The RFC\'s own example: accept must be s3pPLMBiTxaQ9kYGzzhZRbK+xOo='); } draw(); api.refresh(); });
          draw();
        },
        code: st => { const a = accept(st.up.key).acc; return code('On the wire (curl -v style)', ['> GET /chat HTTP/1.1', '> Host: chat.example', '> Upgrade: websocket', '> Connection: Upgrade', `> Sec-WebSocket-Key: ${st.up.key}`, '> Sec-WebSocket-Version: 13', '> Origin: https://chat.example', '', '< HTTP/1.1 101 Switching Protocols', '< Upgrade: websocket', '< Connection: Upgrade', `< Sec-WebSocket-Accept: ${a}`, '', '* now speaking WebSocket frames'], [4, 11], 'http'); },
        panel: st => { const a = accept(st.up.key).acc; return { title: 'Check it yourself', rows: [{ k: 'Key', v: st.up.key }, { k: 'Accept', v: a, hl: true }, { k: 'RFC example ok?', v: accept('dGhlIHNhbXBsZSBub25jZQ==').acc === 's3pPLMBiTxaQ9kYGzzhZRbK+xOo=' ? 'yes ✓' : 'no' }], foot: 'Computed right here with a small SHA-1 in JavaScript. In a shell: <code>printf %s "$KEY$GUID" | openssl sha1 -binary | base64</code>' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Inside a WebSocket frame', tag: 'Play',
        body: `<p>Each message is a <b>frame</b> with a 2-byte header: <b>FIN</b> (last piece?), an <b>opcode</b> (text, binary, close, ping, pong), a <b>MASK</b> bit and a 7-bit <b>length</b> (126 and 127 mean "a longer length follows"). Frames from the browser are <b>masked</b>: XORed with 4 random bytes.</p>
               <p>Type a message. Change direction and opcode.</p>`,
        note: ['Why mask?', 'In 2010, researchers showed that unmasked bytes could trick buggy transparent proxies into caching attacker-chosen content. Random client masks make the bytes on the wire unpredictable to the page, so RFC 6455 requires them from clients only.'],
        scene(api) {
          const st = api.st, f = st.fr;
          const draw = () => {
            const fr = wsFrame(f), b0 = fr.hdr[0], b1 = fr.hdr[1];
            let s = T(20, 20, `${f.dir === 'c2s' ? 'browser → server (masked)' : 'server → browser (not masked)'} · ${f.op} frame · ${fr.total} bytes for ${fr.n} bytes of payload`, 'nb-b', 'start', 'style="font-size:12.5px"');
            const bits = (b0 << 8 | b1).toString(2).padStart(16, '0'), bw = 38, x0 = 30;
            const grp = [[0, 1, 'FIN'], [1, 3, 'RSV1-3'], [4, 4, 'opcode = ' + OPS[f.op]], [8, 1, 'MASK'], [9, 7, 'payload len = ' + (b1 & 127)]];
            for (let i = 0; i < 16; i++) { const g = i === 0 ? 'hot' : i < 4 ? 'alt' : i < 8 ? 'full' : i === 8 ? 'hot' : 'acc'; s += R(x0 + i * bw, 40, bw - 3, 34, g, 4) + T(x0 + i * bw + (bw - 3) / 2, 62, bits[i], g === 'alt' || g === 'acc' ? 'nb-m' : 'nb-w', 'middle', 'style="font-size:14px"'); }
            grp.forEach(([a, n, lab]) => s += P(`M${x0 + a * bw} 80 v5 H${x0 + (a + n) * bw - 3} v-5`, '') + T(x0 + (a + n / 2) * bw, 98, lab, 'nb-s', 'middle', 'style="font-size:9.5px"'));
            s += T(x0, 120, `byte 0 = 0x${hx(b0)}   byte 1 = 0x${hx(b1)}${fr.hdr.length > 2 ? '   extended length: ' + fr.hdr.slice(2).map(b => hx(b)).join(' ') : ''}`, 'nb-m', 'start', 'style="font-size:11.5px"');
            let y = 146;
            if (fr.mask) { s += T(x0, y, 'masking key (random per frame)', 'nb-s', 'start'); fr.key.forEach((k, i) => s += R(x0 + 230 + i * 44, y - 15, 40, 22, 'on', 4) + T(x0 + 250 + i * 44, y, hx(k), 'nb-m', 'middle')); y += 30; }
            s += T(x0, y, fr.mask ? 'payload: original byte  XOR  key[i mod 4]  =  sent byte' : 'payload: sent as-is', 'nb-s', 'start'); y += 12;
            const nshow = Math.min(fr.n, 16);
            for (let i = 0; i < nshow; i++) {
              const x = x0 + i * 39, p = fr.pay[i], ch = p >= 32 && p < 127 ? String.fromCharCode(p) : '·';
              s += R(x, y, 35, 22, 'alt', 3) + T(x + 17.5, y + 15, esc(ch), 'nb-m', 'middle', 'style="font-size:11px"');
              s += T(x + 17.5, y + 36, hx(p), 'nb-s', 'middle', 'style="font-size:10px"');
              if (fr.mask) s += T(x + 17.5, y + 52, '⊕' + hx(fr.key[i % 4]), 'nb-s', 'middle', 'style="font-size:9px;fill:var(--on)"');
              s += R(x, y + (fr.mask ? 60 : 44), 35, 22, 'dark', 3) + T(x + 17.5, y + (fr.mask ? 75 : 59), hx(fr.body[i]), 'nb-w', 'middle', 'style="font-size:11px"');
            }
            if (fr.n > 16) s += T(x0 + 16 * 39, y + 15, '…', 'nb-b', 'start');
            y += fr.mask ? 100 : 84;
            s += T(x0, y, 'whole frame on the wire:', 'nb-s', 'start');
            const all = [...fr.hdr, ...fr.key, ...fr.body], hexs = all.slice(0, 40).map(b => hx(b)).join(' ') + (all.length > 40 ? ' …' : '');
            s += R(x0 - 6, y + 8, 642, 26, 'term', 6) + T(x0 + 4, y + 26, hexs, 'nb-tg', 'start', 'style="font-size:11px"');
            api.svg(SVG(W, Math.max(380, y + 44), s));
          };
          const o = over(api, `<input class="sinput rt-in w" id="fr-in" maxlength="200" value="${esc(f.text)}">` + tabs([['c2s', 'Browser→server'], ['s2c', 'Server→browser']], f.dir, 'd') + tabs([['text', 'text'], ['binary', 'binary'], ['ping', 'ping'], ['close', 'close']], f.op, 'op'));
          const inp = o.querySelector('#fr-in'); inp.addEventListener('input', () => { f.text = inp.value; f.key = rndKey(); draw(); api.refresh(); if (utf8(f.text).length === 126) api.toast('126+ bytes: the length moves to a 16-bit extended field'); });
          onBtn(o, (b, d) => { if (d.d) { f.dir = d.d; o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); } if (d.op) { f.op = d.op; o.querySelectorAll('[data-op]').forEach(x => x.classList.toggle('pri', x === b)); } f.key = rndKey(); draw(); api.refresh(); });
          draw();
        },
        code: st => { const fr = wsFrame(st.fr); return code('Building a frame (Python)', ['payload = ' + (st.fr.op === 'close' ? 'struct.pack("!H", 1000) + reason' : JSON.stringify(st.fr.text).slice(0, 40) + '.encode()'), `hdr = bytes([0x80 | ${OPS[st.fr.op]}])           # FIN=1, opcode=${OPS[st.fr.op]} (${st.fr.op})`, 'n = len(payload); MASK = 0x80 if is_client else 0', 'if n < 126:      hdr += bytes([MASK | n])', 'elif n < 65536:  hdr += bytes([MASK | 126]) + struct.pack("!H", n)', 'else:            hdr += bytes([MASK | 127]) + struct.pack("!Q", n)', fr.mask ? 'key = os.urandom(4)            # clients must mask' : '# servers must NOT mask', fr.mask ? 'body = bytes(b ^ key[i % 4] for i, b in enumerate(payload))' : 'body = payload', fr.mask ? 'frame = hdr + key + body' : 'frame = hdr + body'], [fr.n < 126 ? 3 : fr.n < 65536 ? 4 : 5, fr.mask ? 7 : 6], 'py'); },
        panel: st => { const fr = wsFrame(st.fr); return { title: 'This frame', rows: [{ k: 'Payload', v: fr.n + ' B' }, { k: 'Header', sub: '2 + extended length', v: fr.hdr.length + ' B' }, { k: 'Mask key', v: fr.key.length + ' B' }, { k: 'Total', v: fr.total + ' B', hl: true }, { k: 'Same message by polling', sub: 'with HTTP headers (illustrative)', v: '~' + (fr.n + 700) + ' B' }], foot: 'Control frames (ping, pong, close) must have ≤ 125 bytes of payload and can be sent between the pieces of a fragmented message.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Protobuf: bytes, not text', tag: 'Play',
        body: `<p><b>gRPC</b> sends <b>Protocol Buffers</b>: a schema gives each field a number, and the wire carries only <b>tag + value</b>, never field names. Integers are <b>varints</b>: 7 bits per byte, low bits first, with the top bit meaning "more bytes follow". So 150 becomes <b>96 01</b>.</p>
               <p>Edit the message and compare with JSON.</p>`,
        note: ['Tag byte', 'Each tag is (field number << 3) | wire type. Wire type 0 = varint, 2 = length-delimited (strings, bytes, nested messages, packed lists). Field 1 as a varint is 0x08; field 2 as a string is 0x12. Fields left at their default are not sent at all.'],
        scene(api) {
          const st = api.st, m = st.pb;
          const draw = () => {
            const e = pbEncode(m);
            let s = T(20, 20, `protobuf: ${e.bytes.length} bytes`, 'nb-b', 'start', 'style="font-size:13px;fill:var(--accent)"') + T(670, 20, `JSON: ${utf8(e.json).length} bytes`, 'nb-b', 'end', 'style="font-size:13px"');
            let x = 20, y = 36; const bw = 30;
            e.parts.forEach((p, pi) => {
              p.bytes.forEach((b, bi) => {
                if (x + bw > 672) { x = 20; y += 46; }
                const col = PBC[(p.f - 1) % 5], tag = bi === 0;
                s += `<rect x="${x}" y="${y}" width="${bw - 3}" height="26" rx="4" style="fill:${tag ? col : 'color-mix(in srgb,' + col + ' 22%,var(--panel))'};stroke:${col};stroke-width:1.5"/>` + T(x + (bw - 3) / 2, y + 17, hx(b), tag ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:11px"');
                if (tag) s += T(x, y + 40, `${p.name}·${p.f}`, 'nb-s', 'start', `style="font-size:9px;fill:${col}"`);
                x += bw;
              });
              x += 6;
            });
            y += 60;
            // varint breakdown for id
            s += T(20, y, `varint for id = ${m.id}:`, 'nb-b', 'start', 'style="font-size:12px"'); y += 14;
            const vb = varint(m.id);
            vb.forEach((b, i) => {
              const bx = 20 + i * 168, bits = b.toString(2).padStart(8, '0');
              for (let k = 0; k < 8; k++) s += R(bx + k * 19, y, 17, 24, k === 0 ? (bits[0] === '1' ? 'hot' : 'grey') : 'alt', 3) + T(bx + k * 19 + 8.5, y + 16, bits[k], k === 0 ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:11px"');
              s += T(bx + 76, y + 40, `0x${hx(b)} · ${bits[0] === '1' ? 'more follows' : 'last byte'}`, 'nb-s', 'middle', 'style="font-size:9.5px"');
            });
            y += 56;
            const groups = vb.map(b => (b & 127).toString(2).padStart(7, '0')).reverse();
            s += T(20, y, `drop the top bits, reverse the groups: ${groups.join(' ')} = ${m.id}`, 'nb-m', 'start', 'style="font-size:11.5px"'); y += 24;
            s += R(20, y, 650, 44, 'alt', 8) + T(30, y + 18, 'the same message as JSON:', 'nb-s', 'start', 'style="font-size:10px"') + T(30, y + 35, esc(e.json.length > 92 ? e.json.slice(0, 90) + '…' : e.json), 'nb-m', 'start', 'style="font-size:11px"');
            api.svg(SVG(W, Math.max(360, y + 54), s));
          };
          const o = over(api, `<label class="slider nb-sm">id <input class="rt-f" id="pb-id" type="number" min="0" max="999999999" value="${m.id}"></label><label class="slider nb-sm">user <input class="rt-f" id="pb-u" maxlength="20" value="${esc(m.user)}"></label><label class="slider nb-sm">text <input class="rt-f" id="pb-t" maxlength="60" value="${esc(m.text)}"></label><button class="sbtn ${m.urgent ? 'pri' : ''}" data-a="u">urgent</button><button class="sbtn" data-a="tag">+ tag</button>`);
          const hook = (id, fn) => o.querySelector('#' + id).addEventListener('input', e => { fn(e.target.value); draw(); api.refresh(); });
          hook('pb-id', v => { m.id = clamp(Math.floor(+v || 0), 0, 999999999); if (m.id >= 128 && m.id < 160) api.toast('Over 127: the varint needs a second byte'); });
          hook('pb-u', v => m.user = v); hook('pb-t', v => m.text = v);
          onBtn(o, (b, d) => { if (d.a === 'u') { m.urgent = !m.urgent; b.classList.toggle('pri', m.urgent); } if (d.a === 'tag') { m.tags = m.tags.length >= 5 ? [] : [...m.tags, [3, 270, 16384, 7, 1][m.tags.length]]; } draw(); api.refresh(); });
          draw();
        },
        code: st => { const e = pbEncode(st.pb); return code('chat.proto', ['syntax = "proto3";', 'message ChatMsg {', '  int32  id     = 1;    // varint', '  string user   = 2;    // length-delimited', '  string text   = 3;', '  bool   urgent = 4;', '  repeated int32 tags = 5;   // packed', '}', '', `// ${st.pb.tags.length ? 'tags = [' + st.pb.tags.join(', ') + ']' : 'no tags'}`, `// $ protoc --decode_raw < msg.bin`, ...e.parts.map(p => `// ${p.f}: ${p.name === 'user' || p.name === 'text' ? JSON.stringify(st.pb[p.name]) : p.name === 'tags' ? '"' + p.bytes.slice(2).map(b => '\\x' + hx(b)).join('') + '"' : p.name === 'urgent' ? 1 : st.pb.id}`)], [2], 'c'); },
        panel: st => { const e = pbEncode(st.pb), j = utf8(e.json).length; return { title: 'Size', rows: [{ k: 'Protobuf', v: e.bytes.length + ' B', hl: true }, { k: 'JSON', v: j + ' B' }, { k: 'Ratio', v: (j / Math.max(1, e.bytes.length)).toFixed(1) + '×' }, { k: 'Field names on the wire', v: 'none' }], foot: 'Both sides need the .proto to decode field numbers back to names. That is also how schemas evolve: never reuse a field number, and old readers just skip fields they don\'t know.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'gRPC on HTTP/2: four call shapes', tag: 'Play',
        body: `<p>A gRPC call is one <b>HTTP/2 stream</b>: a POST to <b>/package.Service/Method</b>, DATA frames each holding one length-prefixed protobuf message, and a final <b>trailer</b> with <b>grpc-status</b>. Because a stream can stay open, either side may send many messages: <b>unary</b>, <b>server streaming</b>, <b>client streaming</b>, or <b>bidirectional</b>.</p>
               <p>Pick a shape and play it.</p>`,
        note: ['Many calls, one connection', 'Each call is its own stream (client streams use odd IDs 1, 3, 5…), multiplexed on one TCP connection, as in ' + nl('http', 'HTTP/2') + '. Browsers can\'t send HTTP/2 trailers from JavaScript, which is why gRPC-Web exists.'],
        scene(api) {
          const st = api.st, g = st.g;
          const draw = now => {
            const fr = H2[g.kind], cx = 150, sx = 540, y0 = 70, dy = Math.min(40, 300 / fr.length), k = Math.floor((now - g.t0) / 550);
            let s = R(cx - 90, 14, 180, 40, 'dark', 9) + T(cx, 39, 'client stub', 'nb-wb', 'middle', 'style="font-size:12.5px"') + R(sx - 90, 14, 180, 40, 'dark', 9) + T(sx, 39, 'gRPC server', 'nb-wb', 'middle', 'style="font-size:12.5px"');
            s += L(cx, 56, cx, y0 + fr.length * dy + 6, 'fat', 'style="stroke:var(--line)"') + L(sx, 56, sx, y0 + fr.length * dy + 6, 'fat', 'style="stroke:var(--line)"');
            s += T(345, 66, `HTTP/2 stream 1 · ${RPC[g.kind][0]}`, 'nb-s');
            fr.forEach(([who, type, lab], i) => {
              if (i > k) return;
              const y = y0 + 14 + i * dy, c = who === 'c', tt = i === k ? clamp(((now - g.t0) - i * 550) / 450, 0, 1) : 1;
              const x1 = c ? cx + 4 : sx - 4, x2 = c ? sx - 8 : cx + 8, xe = x1 + (x2 - x1) * ease(tt);
              s += arrow(x1, y, xe, y + dy * 0.45, type === 'HEADERS' ? 'on' : 'acc', type === 'HEADERS' ? 'nb-aro' : 'nb-ara');
              const txt = type + '  ' + lab, w = txt.length * 6.3 + 14, mx = (cx + sx) / 2;
              if (tt > 0.6) s += R(mx - w / 2, y - 6, w, 17, type === 'HEADERS' ? 'hot' : 'full', 8) + T(mx, y + 6, esc(txt), 'nb-w', 'middle', 'style="font-size:10px"');
            });
            const fin = k >= fr.length;
            s += R(16, y0 + fr.length * dy + 18, 658, 48, fin ? 'goodsoft' : 'alt', 10);
            const e = pbEncode(st.pb), n = e.bytes.length;
            s += T(30, y0 + fr.length * dy + 38, 'each DATA frame = 1 byte compressed? + 4 byte length + protobuf:', 'nb-s', 'start', 'style="font-size:10px"');
            s += T(30, y0 + fr.length * dy + 56, `00 ${hx(n >>> 24)} ${hx((n >> 16) & 255)} ${hx((n >> 8) & 255)} ${hx(n & 255)} | ${e.bytes.slice(0, 26).map(b => hx(b)).join(' ')}${n > 26 ? ' …' : ''}`, 'nb-m', 'start', 'style="font-size:11px"');
            api.svg(SVG(W, Math.max(380, y0 + fr.length * dy + 74), s));
          };
          anim(api, draw);
          const o = over(api, tabs(Object.entries(RPC).map(([k, v]) => [k, v[0]]), g.kind, 'k') + `<button class="sbtn" data-a="play">▶ Replay</button>`);
          onBtn(o, (b, d) => { if (d.k) { g.kind = d.k; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); } g.t0 = performance.now(); api.refresh(); });
          g.t0 = performance.now();
        },
        code: st => { const r = RPC[st.g.kind]; return code('chat.proto + a Python client', ['service Chat {', '  rpc Send(ChatMsg) returns (Ack);', '  rpc Subscribe(Room) returns (stream ChatMsg);', '  rpc Upload(stream ChatMsg) returns (Summary);', '  rpc Talk(stream ChatMsg) returns (stream ChatMsg);', '}', '', '# python -m grpc_tools.protoc --python_out=. --grpc_python_out=. chat.proto', 'channel = grpc.secure_channel("chat.example:443", grpc.ssl_channel_credentials())', 'stub = chat_pb2_grpc.ChatStub(channel)', r[2]], [{ unary: 1, server: 2, client: 3, bidi: 4 }[st.g.kind], 10], 'py'); },
        panel: st => ({ title: RPC[st.g.kind][0], rows: [{ k: 'Request messages', v: { unary: 1, server: 1, client: 3, bidi: 3 }[st.g.kind] }, { k: 'Response messages', v: { unary: 1, server: 3, client: 1, bidi: 2 }[st.g.kind] }, { k: 'HTTP/2 frames', v: H2[st.g.kind].length, hl: true }, { k: 'Status', sub: 'in the trailers', v: 'grpc-status 0 = OK' }], foot: 'Deadlines travel too: the client sends <code>grpc-timeout: 200m</code> and every hop can cancel work the caller has stopped waiting for.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'A million open connections', tag: 'Deep dive',
        body: `<p>Long-lived connections bring their own problems. Silent ones are killed by <b>idle timeouts</b> in NATs and load balancers, so apps send <b>heartbeats</b>. They don't rebalance when you add servers, and a restart makes everyone reconnect at once. And a slow reader needs <b>backpressure</b>, or its queue grows without limit.</p>`,
        note: ['Real defaults', 'AWS Application Load Balancers close connections idle for 60 s by default; home NATs often forget UDP mappings in 30 s. Browsers expose a WebSocket\'s queued bytes as <code>ws.bufferedAmount</code>; HTTP/2 and gRPC have flow-control windows built in.'],
        scene(api) {
          const st = api.st, sc = st.sc; let last = performance.now();
          const drawHb = () => {
            const sim = hbSim(sc.hbOn, sc.every, sc.seed), gx = 40, gw = 620, X = t => gx + t / 300 * gw, y = 120;
            let s = T(20, 22, `client ⇄ load balancer (idle timeout ${IDLE} s) ⇄ server · 5 minutes`, 'nb-b', 'start', 'style="font-size:12.5px"');
            s += R(gx, y - 20, sim.dead !== null ? X(sim.dead) - gx : gw, 40, 'goodsoft', 6);
            if (sim.dead !== null) s += R(X(sim.dead), y - 20, gx + gw - X(sim.dead), 40, 'badsoft', 6) + T(X(sim.dead) + 6, y + 36, `LB drops the idle connection at ${Math.round(sim.dead)} s, silently`, 'nb-s', 'start', 'style="fill:var(--bad)"') + T(X(sim.dead), y + 6, '✗', 'nb-b', 'middle', 'style="fill:var(--bad);font-size:18px"');
            sim.ev.forEach(e => s += L(X(e.t), y - 18, X(e.t), y + 18, e.k === 'app' ? 'on' : 'acc', `style="stroke-width:${e.k === 'app' ? 3 : 1.5}"`));
            for (let t = 0; t <= 300; t += 60) s += T(X(t), y + 58, t + ' s', 'nb-s');
            s += T(gx, 74, 'orange = real messages · teal = heartbeats (ping/pong)', 'nb-s', 'start');
            s += R(20, 210, 650, 60, sim.dead === null ? 'goodsoft' : 'badsoft', 10);
            s += T(34, 234, sim.dead === null ? 'Connection stayed up the whole time: every gap is under the idle timeout.' : `The app only finds out at ${sim.fail !== null ? Math.round(sim.fail) + ' s' : 'its next send'}, when a message vanishes or gets a reset.`, 'nb-t', 'start', 'style="font-size:12px"');
            s += T(34, 254, sc.hbOn ? `Heartbeat every ${sc.every} s. Two missed pongs = dead peer, reconnect.` : 'No heartbeats: long quiet periods look exactly like dead connections.', 'nb-s', 'start');
            api.svg(SVG(W, 300, s));
          };
          const drawLb = now => {
            const dt = (now - last) / 1000; last = now; sc.t += dt;
            sc.herd = sc.herd.filter(h => { if (sc.t >= h.at) { const i = sc.srv.indexOf(Math.min(...sc.srv)); sc.srv[i]++; return false; } return true; });
            let s = T(20, 22, `${sc.srv.reduce((a, b) => a + b, 0)} long-lived connections · new ones go to the least-loaded server`, 'nb-b', 'start', 'style="font-size:12.5px"');
            const mx = Math.max(300, ...sc.srv);
            sc.srv.forEach((n, i) => { const x = 40 + i * 120; s += R(x, 60, 90, 200, 'alt', 8) + R(x, 260 - 200 * n / mx, 90, 200 * n / mx, n === 0 ? 'grey' : 'full', 8) + T(x + 45, 280, 'server ' + (i + 1), 'nb-t', 'middle') + T(x + 45, 250 - 200 * n / mx, n, 'nb-b', 'middle', 'style="font-size:12px"'); });
            // reconnect rate chart
            const hist = sc.hh || (sc.hh = []); const recent = sc.herd.filter(h => h.at - sc.t < 0.5).length; if (!sc.lastH || now - sc.lastH > 200) { sc.lastH = now; hist.push(sc.pend0 ? sc.pend0 - sc.herd.length : 0); sc.pend0 = sc.herd.length; if (hist.length > 50) hist.shift(); }
            const cx0 = 40 + Math.min(sc.srv.length, 5) * 120 + 10, cw = 650 - cx0, mh = Math.max(20, ...hist);
            if (cw > 80) { s += R(cx0, 60, cw, 200, '', 6) + T(cx0 + 4, 54, 'reconnects / 0.2 s', 'nb-s', 'start', 'style="font-size:9.5px"'); hist.forEach((v, i) => s += R(cx0 + 4 + i * (cw - 8) / 50, 258 - 196 * v / mh, Math.max(1, (cw - 8) / 50 - 1), 196 * v / mh, v > 40 ? 'bad' : 'on', 1)); }
            s += T(20, 312, sc.srv.length > 4 && sc.srv[4] === 0 ? 'The new server sits idle: existing connections never move by themselves.' : sc.herd.length ? `${sc.herd.length} clients still waiting to reconnect…` : 'Restart a server and compare an instant reconnect with jittered backoff.', 'nb-s', 'start', 'style="fill:var(--ink)"');
            api.svg(SVG(W, 330, s));
          };
          const drawBp = now => {
            const dt = Math.min(0.1, (now - last) / 1000) * 5; last = now; sc.t += dt;
            const inR = sc.mode === 'bp' && sc.qn >= 200 ? Math.min(sc.prod, sc.cons) : sc.prod;
            sc.qn += (inR - sc.cons) * dt; if (sc.qn < 0) sc.qn = 0;
            if (sc.mode === 'drop' && sc.qn > 200) { sc.dropped += sc.qn - 200; sc.qn = 200; }
            if (sc.mode === 'unb' && sc.qn > 5000) { sc.qn = 0; sc.ooms = (sc.ooms || 0) + 1; api.toast('Out of memory: the process was killed'); }
            if (!sc.lq || now - sc.lq > 150) { sc.lq = now; sc.q.push(sc.qn); if (sc.q.length > 80) sc.q.shift(); }
            let s = T(20, 22, `(5× speed) producer ${sc.prod} msg/s → [ server-side queue ] → slow client ${sc.cons} msg/s`, 'nb-b', 'start', 'style="font-size:12.5px"');
            const gx = 60, gy = 50, gw = 600, gh = 200, ym = sc.mode === 'unb' ? 5000 : 400;
            s += R(gx, gy, gw, gh, '', 6) + T(gx - 6, gy + 4, ym, 'nb-s', 'end') + T(gx - 6, gy + gh + 4, 0, 'nb-s', 'end');
            if (sc.mode !== 'unb') s += L(gx, gy + gh - 200 / ym * gh, gx + gw, gy + gh - 200 / ym * gh, 'bad dash') + T(gx + gw - 4, gy + gh - 200 / ym * gh - 5, sc.mode === 'bp' ? 'high-water mark: pause producer' : 'cap: drop oldest', 'nb-s', 'end', 'style="fill:var(--bad)"');
            else s += T(gx + gw - 4, gy + 14, 'memory limit', 'nb-s', 'end', 'style="fill:var(--bad)"');
            if (sc.q.length > 1) s += `<polyline points="${sc.q.map((v, i) => `${(gx + i * gw / 79).toFixed(1)},${(gy + gh - Math.min(v, ym) / ym * gh).toFixed(1)}`).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:3"/>`;
            s += T(gx, gy + gh + 22, `queued: ${Math.round(sc.qn)} messages${sc.mode === 'drop' ? ' · dropped ' + fmt(sc.dropped) : ''}${sc.mode === 'bp' && sc.qn >= 200 && sc.prod > sc.cons ? ' · producer paused to ' + sc.cons + ' msg/s' : ''}${sc.ooms ? ' · crashes: ' + sc.ooms : ''}`, 'nb-m', 'start');
            api.svg(SVG(W, 300, s));
          };
          anim(api, now => sc.tab === 'hb' ? drawHb() : sc.tab === 'lb' ? drawLb(now) : drawBp(now));
          const o = over(api, '');
          const wire = () => {
            const t = tabs([['hb', 'Heartbeats'], ['lb', 'Rebalancing'], ['bp', 'Backpressure']], sc.tab);
            o.innerHTML = t + (sc.tab === 'hb' ? `<button class="sbtn ${sc.hbOn ? 'pri' : ''}" data-a="hb">Heartbeats ${sc.hbOn ? 'ON' : 'OFF'}</button>` + sm('sc-e', 'every', 10, 120, sc.every, 5, sc.every + ' s')
              : sc.tab === 'lb' ? `<button class="sbtn" data-a="add">+ Server</button><button class="sbtn" data-a="rs">Restart server 1</button><button class="sbtn ${sc.jitter ? 'pri' : ''}" data-a="jit">Jittered backoff</button>`
                : sm('sc-c', 'client', 10, 150, sc.cons, 10, sc.cons + '/s') + tabs([['unb', 'Unbounded queue'], ['bp', 'Pause producer'], ['drop', 'Drop oldest']], sc.mode, 'm'));
            if (sc.tab === 'hb') bind(o, 'sc-e', v => { sc.every = v; api.refresh(); return v + ' s'; });
            if (sc.tab === 'bp') bind(o, 'sc-c', v => { sc.cons = v; return v + '/s'; });
          };
          wire();
          onBtn(o, (b, d) => {
            if (d.tab) { sc.tab = d.tab; last = performance.now(); wire(); }
            if (d.a === 'hb') { sc.hbOn = !sc.hbOn; wire(); }
            if (d.a === 'add' && sc.srv.length < 5) sc.srv.push(0);
            if (d.a === 'rs') { const n = sc.srv[0]; sc.srv[0] = 0; for (let i = 0; i < n; i++) sc.herd.push({ at: sc.t + (sc.jitter ? 0.3 + Math.random() * 6 : 0.3 + Math.random() * 0.4) }); if (!sc.jitter) later(api, () => api.toast('Thundering herd: everyone reconnects in the same instant'), 300); }
            if (d.a === 'jit') { sc.jitter = !sc.jitter; b.classList.toggle('pri', sc.jitter); }
            if (d.m) { sc.mode = d.m; sc.qn = 0; sc.q = []; sc.dropped = 0; wire(); }
            api.refresh();
          });
        },
        code: st => { const t = st.sc.tab; return t === 'hb' ? code('Heartbeats (Python, websockets library)', ['async with websockets.connect(URL,', '        ping_interval=' + st.sc.every + ',   # send a ping every N s', '        ping_timeout=20) as ws:   # no pong in 20 s → close', '    async for msg in ws:', '        handle(msg)', '', '# TCP has its own keepalive, but Linux waits 2 hours', ['$ sysctl net.ipv4.tcp_keepalive_time', 'sh'], ['net.ipv4.tcp_keepalive_time = 7200', 'txt']], [1, 2], 'py') : t === 'lb' ? code('Reconnect with jittered exponential backoff', ['let delay = 500;', 'function reconnect() {', '  const ws = new WebSocket(URL);', '  ws.onopen  = () => { delay = 500; };', '  ws.onclose = () => {', '    const wait = Math.random() * delay;   // "full jitter"', '    delay = Math.min(delay * 2, 30000);', '    setTimeout(reconnect, wait);', '  };', '}'], st.sc.jitter ? [5, 6] : [2], 'c') : code('Respect backpressure (Node.js ws)', ['function pump(ws, source) {', '  for (const msg of source) {', '    ws.send(msg);', '    if (ws.bufferedAmount > HIGH_WATER) {   // client is slow', '      source.pause();                       // stop producing', '      setTimeout(() => { source.resume(); pump(ws, source); }, 50);', '      return;', '    }', '  }', '}'], st.sc.mode === 'bp' ? [3, 4] : [2], 'c'); },
        panel: st => { const sc = st.sc; if (sc.tab === 'hb') { const sim = hbSim(sc.hbOn, sc.every, sc.seed); return { title: 'Heartbeats', rows: [{ k: 'Idle timeout', v: IDLE + ' s' }, { k: 'Heartbeat', v: sc.hbOn ? 'every ' + sc.every + ' s' : 'off' }, { k: 'Connection', v: sim.dead === null ? 'alive' : 'dropped at ' + Math.round(sim.dead) + ' s', hl: true }], foot: 'Rule of thumb: heartbeat at well under the shortest idle timeout on the path, e.g. 20–30 s.' }; } if (sc.tab === 'lb') return { title: 'Servers', rows: sc.srv.map((n, i) => ({ k: 'Server ' + (i + 1), v: n })).concat([{ k: 'Waiting to reconnect', v: sc.herd.length, hl: true }]), foot: 'Fixes: jittered backoff on clients, slowly draining servers before restarts, and occasionally asking clients to reconnect so load spreads to new servers.' }; return { title: 'Slow consumer', rows: [{ k: 'Producer', v: sc.prod + ' msg/s' }, { k: 'Client reads', v: sc.cons + ' msg/s' }, { k: 'Strategy', v: { unb: 'unbounded queue', bp: 'pause producer', drop: 'drop oldest' }[sc.mode], hl: true }], foot: 'Drop-oldest suits live data (prices, positions) where only the latest value matters; pausing suits data that must all arrive.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Push beats polling: long polling, SSE or a WebSocket deliver news in half a round trip. WebSockets upgrade from HTTP with a SHA-1 proof, then send small masked frames. gRPC sends compact protobuf over HTTP/2 streams, in four call shapes. At scale: heartbeats, jittered reconnects, backpressure. Click a slab.</p>`,
        quiz: [
          { q: 'Messages arrive about every 5 s and you poll every 10 s. Roughly what is the average delay?', o: ['Half a round trip', 'About 5 s (half the poll interval)', '10 s exactly', 'Zero'], a: 1, why: 'A message waits on average half the interval for the next poll, plus a round trip.' },
          { q: 'What does the server put in Sec-WebSocket-Accept?', o: ['The same key, echoed', 'base64(SHA-1(key + a fixed GUID))', 'A session cookie', 'Its TLS certificate'], a: 1, why: 'RFC 6455 defines it; it proves the server understood the WebSocket handshake.' },
          { q: 'The protobuf varint for 300 is…', o: ['01 2c', 'ac 02', '2c 01', '03 00'], a: 1, why: '300 = 0b1_0010_1100: low 7 bits 0101100 with the "more" bit = 0xac, then 0b10 = 0x02.' },
        ],
        scene(api) { recap(api, [['scale', 'AT SCALE', 'heartbeats, jitter, backpressure'], ['grpc', 'gRPC', 'HTTP/2 stream, 4 call shapes'], ['pb', 'PROTOBUF', 'tag + varint, no field names'], ['frame', 'FRAMES', '2-byte header, client masks'], ['up', 'UPGRADE', '101 + SHA-1 accept'], ['push', 'PUSH', 'poll → long poll → SSE → WS']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'SSE', sub: 'one-way, plain HTTP', v: 'EventSource' }, { k: 'WebSocket', sub: 'RFC 6455, 2011', v: '101' }, { k: 'Frame header', sub: 'small messages', v: '2–14 B' }, { k: 'Varint', sub: '150', v: '96 01' }, { k: 'gRPC status', sub: 'in trailers', v: 'grpc-status' }, { k: 'Idle timeout', sub: 'typical LB', v: '60 s' }] }),
      },
    ],
  });
})();
