// Networks course · lesson 'http' (NETK helper + lesson)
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
// Networks course · HTTP/1.1, HTTP/2 & HTTP/3
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, slider, recap } = window.NETK;
  const W = 690;
  const KB = n => n >= 1024 ? (n / 1024).toFixed(1) + ' KB' : n + ' B';

  // ---------- step 1: a tiny HTTP/1.1 server ----------
  const PATHS = ['/', '/logo.png', '/old-page', '/admin', '/nope'];
  function serve(rq) {
    const H = [], g = rq.gzip;
    const ok = (type, len, etag) => { const L2 = g && /text/.test(type) ? Math.round(len * 0.31) : len; H.push(['Content-Type', type]); if (g && /text/.test(type)) H.push(['Content-Encoding', 'gzip']); H.push(['Content-Length', L2]); if (etag) H.push(['ETag', etag]); H.push(['Cache-Control', 'max-age=60']); return L2; };
    let code = 200, reason = 'OK', body = 0, note = '';
    if (rq.path === '/old-page') { code = 301; reason = 'Moved Permanently'; H.push(['Location', '/']); note = 'the browser follows Location automatically'; }
    else if (rq.path === '/nope') { code = 404; reason = 'Not Found'; body = ok('text/html', 512); note = 'the server is fine; the thing you asked for isn\'t there'; }
    else if (rq.path === '/admin' && !rq.auth) { code = 401; reason = 'Unauthorized'; H.push(['WWW-Authenticate', 'Basic realm="admin"']); note = 'send credentials in an Authorization header'; }
    else if ((rq.m === 'POST' || rq.m === 'DELETE') && rq.path !== '/admin') { code = 405; reason = 'Method Not Allowed'; H.push(['Allow', 'GET, HEAD']); note = 'this resource can only be read'; }
    else if (rq.inm && rq.m !== 'POST' && (rq.path === '/' || rq.path === '/logo.png')) { code = 304; reason = 'Not Modified'; H.push(['ETag', rq.path === '/' ? '"v42"' : '"img7"']); H.push(['Cache-Control', 'max-age=60']); note = 'your cached copy is still good: no body sent'; }
    else if (rq.path === '/admin' && rq.m === 'POST') { code = 201; reason = 'Created'; H.push(['Location', '/admin/notes/17']); body = ok('application/json', 64); note = 'a new resource was created'; }
    else if (rq.path === '/admin' && rq.m === 'DELETE') { code = 204; reason = 'No Content'; note = 'done; nothing to send back'; }
    else if (rq.path === '/logo.png') body = ok('image/png', 18431, '"img7"');
    else if (rq.path === '/admin') body = ok('text/html', 2210);
    else body = ok('text/html; charset=utf-8', 4096, '"v42"');
    if (rq.m === 'HEAD') { note = note || 'same headers as GET, but no body'; body = 0; }
    return { code, reason, H: [['Date', 'Sat, 05 Dec 2026 10:00:00 GMT'], ['Server', 'nginx']].concat(H), body, note };
  }
  const reqLines = rq => [`${rq.m} ${rq.path} HTTP/1.1`, 'Host: example.com', 'User-Agent: curl/8.11.1', 'Accept: */*'].concat(rq.gzip ? ['Accept-Encoding: gzip'] : [], rq.auth ? ['Authorization: Basic YWRtaW46aHVudGVyMg=='] : [], rq.inm ? ['If-None-Match: "v42"'] : [], rq.m === 'POST' ? ['Content-Type: application/json', 'Content-Length: 18'] : []);

  // ---------- step 2: browser cache ----------
  const CPOL = { m60: 'max-age=60', nc: 'no-cache', ns: 'no-store', imm: 'max-age=31536000, immutable' };
  function reload(c) {
    const e = c.entry, pol = c.pol, now = c.t, sent = e && pol !== 'ns' ? e.ver : null;
    let out;
    if (e && pol !== 'ns' && pol !== 'nc' && now - e.at < (pol === 'imm' ? 31536000 : 60) && (pol !== 'imm' || e.ver === c.ver || true)) out = { kind: 'fresh', bytes: 0, rtt: 0, code: '200 (memory cache)' };
    else if (e && pol !== 'ns') { if (e.ver === c.ver) { out = { kind: '304', bytes: 180, rtt: 1, code: '304 Not Modified' }; e.at = now; } else { out = { kind: '200', bytes: 14336, rtt: 1, code: '200 OK (changed)' }; c.entry = { at: now, ver: c.ver }; } }
    else { out = { kind: '200', bytes: 14336, rtt: 1, code: '200 OK' }; if (pol !== 'ns') c.entry = { at: now, ver: c.ver }; }
    if (pol === 'imm' && e && e.ver !== c.ver) out.stale = true;
    c.log.unshift({ t: now, sent, ...out }); c.log = c.log.slice(0, 4); c.bytes += out.bytes; c.ms += out.rtt * 80; c.n++;
    return out;
  }

  // ---------- step 3: HTTP/1.1 waterfall with N connections ----------
  const PAGE = [['index.html', 30, 'html'], ['style.css', 40, 'css'], ['app.js', 120, 'js'], ['hero.jpg', 300, 'img'], ['font.woff2', 50, 'css'], ['vendor.js', 90, 'js'],
    ['a.png', 20, 'img'], ['b.png', 25, 'img'], ['c.png', 15, 'img'], ['d.png', 30, 'img'], ['e.png', 20, 'img'], ['f.png', 18, 'img'], ['g.png', 22, 'img'], ['h.png', 26, 'img'],
    ['ads.js', 60, 'js'], ['i.png', 14, 'img'], ['j.png', 12, 'img'], ['k.png', 28, 'img'], ['l.png', 16, 'img'], ['m.png', 24, 'img'], ['n.png', 19, 'img']];
  const TYPECOL = { html: 'var(--ink)', css: 'var(--accent)', js: 'var(--on)', img: '#8a6fd1' };
  const PKT = 1200, SLOT = PKT * 8 / 20e6 * 1000; // 20 Mbit/s → 0.48 ms per packet
  const hsh = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h / 4294967296; };
  // a small packet-level page-load simulator shared by steps 3 and 6
  const PLC = new Map();
  function pageLoad(proto, rtt, loss, nconn = 6, seed = 1) {
    const key = [proto, rtt, loss, nconn, seed].join(':'); if (PLC.has(key)) return PLC.get(key);
    const res = PAGE.map(([n, kb, ty], i) => ({ n, ty, i, np: Math.ceil(kb * 1024 / PKT), start: null, done: null, cnt: 0, mx: 0 }));
    const H1 = proto === 'h1', TCP = proto !== 'h3', conns = [], hs = (proto === 'h3' ? 1 : 2) * rtt;
    const mkConn = t0 => ({ q: [], seq: 0, arr: new Map(), next: 0, dl: 0, openAt: t0 + hs, busy: false, cw: 10, ss: 1e9, nextOk: 0 });
    conns.push(mkConn(0));
    let t = 0, pending = res.slice(1), htmlDone = null, guard = 0, rr = 0;
    const request = (c, r, now) => { r.start = now; r.hsFrom = c.used ? null : c.openAt - hs; c.used = true; const ready = now + rtt / 2; for (let k = 0; k < r.np; k++) c.q.push({ r, k, ready, att: 0, seq: c.seq++ }); };
    // eager delivery bookkeeping: TCP hands data to the app in sequence order per connection, QUIC per stream
    const arrive = (c, p, at) => {
      if (!TCP) { const r = p.r; r.cnt++; r.mx = Math.max(r.mx, at); if (r.cnt === r.np) r.done = r.mx; return; }
      c.arr.set(p.seq, { at, r: p.r });
      while (c.arr.has(c.next)) { const a = c.arr.get(c.next); c.arr.delete(c.next); c.next++; c.dl = Math.max(c.dl, a.at); a.r.cnt++; if (a.r.cnt === a.r.np) a.r.done = c.dl; }
    };
    request(conns[0], res[0], conns[0].openAt);
    if (H1) conns[0].busy = res[0];
    while (res.some(r => r.done === null || r.done > t) && guard++ < 100000) {
      let sent = false;
      for (let ci = 0; ci < conns.length && !sent; ci++) {
        const c = conns[(ci + rr) % conns.length];
        let idx = -1;
        if (H1) idx = c.q.findIndex(p => p.ready <= t);
        else { // interleave: round-robin across streams that have a ready packet
          const seen = []; for (let k = 0; k < c.q.length; k++) { const p = c.q[k]; if (p.ready <= t && !seen.some(x => x.r === p.r)) seen.push({ r: p.r, k }); }
          if (seen.length) idx = seen[guard % seen.length].k;
        }
        if (idx < 0 || t < c.nextOk) continue;
        const p = c.q.splice(idx, 1)[0]; sent = true;
        c.nextOk = t + rtt / c.cw;                       // congestion window as a pacing rate: cwnd packets per RTT
        if (hsh(seed + ':' + p.r.i + ':' + p.k + ':' + p.att) < loss) { c.q.unshift({ ...p, ready: t + rtt, att: p.att + 1 }); if (t > (c.cut || -1e9) + rtt) { c.ss = c.cw = Math.max(2, c.cw / 2); c.cut = t; } } // lost: noticed ~1 RTT later, resent; window halves
        else { arrive(c, p, t + SLOT + rtt / 2); c.cw += c.cw < c.ss ? 1 : 1 / c.cw; }
      }
      rr++;
      if (sent) t += SLOT;
      else { // jump to the next moment anything can happen
        const nx = [];
        conns.forEach(c => { if (c.q.length) { let m = Infinity; for (const p of c.q) if (p.ready < m) m = p.ready; nx.push(Math.max(m, c.nextOk)); } if (c.busy && c.busy.done !== null) nx.push(c.busy.done); if (pending.length) nx.push(c.openAt); });
        if (res[0].done !== null) nx.push(res[0].done);
        res.forEach(r => { if (r.done !== null) nx.push(r.done); });
        const f = nx.filter(v => v > t + 1e-9); t = f.length ? Math.min(...f) : t + 1;
      }
      if (htmlDone === null && res[0].done !== null && res[0].done <= t) {
        htmlDone = res[0].done;
        if (H1) { conns[0].busy = false; for (let k = 1; k < nconn; k++) conns.push(mkConn(htmlDone)); }
        else { pending.forEach(r => request(conns[0], r, htmlDone)); pending = []; }
      }
      if (H1 && htmlDone !== null) conns.forEach(c => {
        if (c.busy && c.busy.done !== null && c.busy.done <= t) c.busy = false;
        if (!c.busy && pending.length && t >= c.openAt) { const r = pending.shift(); c.busy = r; request(c, r, Math.max(t, c.openAt)); }
      });
    }
    const out = { res, total: Math.max(...res.map(r => r.done)), render: Math.max(...[0, 1, 2, 4, 5].map(i => res[i].done)), conns: conns.length, html: htmlDone };
    PLC.set(key, out); return out;
  }

  // ---------- step 4: HTTP/2 frames + HPACK ----------
  const STREAMS = [{ id: 1, n: 'index.html', col: 'var(--ink)', frames: 3 }, { id: 3, n: 'style.css', col: 'var(--accent)', frames: 4 }, { id: 5, n: 'app.js', col: 'var(--on)', frames: 6 }, { id: 7, n: 'hero.jpg', col: '#8a6fd1', frames: 9 }];
  const h2frames = () => { const out = []; STREAMS.forEach(s => out.push({ s, type: 'HEADERS', len: 38 + s.id, flags: 0x04 })); let left = STREAMS.map(s => s.frames), k = 0; while (left.some(x => x > 0)) { const i = k++ % 4; if (left[i] > 0) { left[i]--; out.push({ s: STREAMS[i], type: 'DATA', len: left[i] ? 16384 : 4120 + i * 700, flags: left[i] ? 0 : 0x01 }); } } return out; };
  const FR = h2frames();
  // HPACK size of one request (no Huffman): static-table hits cost 1 byte; literals cost name index + length + value
  const HDRS = [[':method', 'GET', 2], [':scheme', 'https', 7], [':authority', 'example.com', 1, 'n'], [':path', '/style.css', 4, 'n'], ['user-agent', 'Mozilla/5.0 (X11; Linux x86_64) Firefox/133.0', 58, 'n'], ['accept', 'text/css,*/*;q=0.1', 19, 'n'], ['accept-encoding', 'gzip, deflate, br', 16, 'v'], ['cookie', 'session=8f2c1e9a7b3d4c5e6f70', 32, 'n']];
  function hpack(nth) {
    return HDRS.map(([k, v, idx, kind]) => {
      const raw = k.length + v.length + 4;
      let bytes, how;
      if (!kind || kind === 'v') { bytes = kind === 'v' && nth === 0 ? 1 + 1 + v.length : 1; how = kind === 'v' && nth === 0 ? 'static name + literal value (indexed)' : (kind === 'v' ? 'dynamic table hit' : 'static table #' + idx); }
      else if (k === ':path') { bytes = 1 + 1 + v.length; how = 'static name, new value'; }
      else { bytes = nth === 0 ? 1 + 1 + v.length : 1; how = nth === 0 ? 'literal, added to dynamic table' : 'dynamic table hit'; }
      return { k, v, raw, bytes, how };
    });
  }

  // ---------- step 5: handshakes ----------
  const HS = {
    'tcp12': { n: 'TCP + TLS 1.2', rtts: 4, legs: ['SYN →', '← SYN-ACK', 'ACK, ClientHello →', '← ServerHello, Cert, Done', 'KeyExchange, Finished →', '← Finished', 'GET / →', '← 200 OK'] },
    'tcp13': { n: 'TCP + TLS 1.3 (HTTP/2)', rtts: 3, legs: ['SYN →', '← SYN-ACK', 'ACK, ClientHello →', '← ServerHello … Finished', 'Finished, GET / →', '← 200 OK'] },
    'quic': { n: 'QUIC (HTTP/3)', rtts: 2, legs: ['Initial: ClientHello →', '← Initial + Handshake', 'Finished, GET / →', '← 200 OK'] },
    'quic0': { n: 'QUIC 0-RTT (resumed)', rtts: 1, legs: ['ClientHello + GET / →', '← 200 OK'] },
  };

  // ---------- step 7: QUIC packet anatomy ----------
  const QLONG = [
    ['form', '1', 1, 'Header Form = 1: long header (used during the handshake)', true], ['fixed', '1', 1, 'Fixed Bit = 1, always set (RFC 9000)', true], ['type', '00', 2, 'Long Packet Type 00 = Initial (01 0-RTT, 10 Handshake, 11 Retry)', true],
    ['pnl', '••', 4, 'reserved bits + packet number length: hidden by header protection', false], ['ver', '0x00000001', 32, 'Version 1. A version field lets QUIC evolve without breaking middleboxes', true],
    ['dcidl', '8', 8, 'Destination Connection ID length', true], ['dcid', 'c3f1…9a', 64, 'Destination Connection ID: in the first Initial, a random value the client picks; later, the ID the server chose, which survives IP changes', true],
    ['scidl', '8', 8, 'Source Connection ID length', true], ['scid', '7e02…41', 64, 'Source Connection ID', true], ['tok', '0', 8, 'Token Length (varint): address-validation token from a Retry', true],
    ['len', '1182', 16, 'Length (varint) of packet number + payload', true], ['pn', '••', 8, 'Packet Number: encrypted by header protection, never reused', false],
    ['pay', 'CRYPTO(ClientHello) + PADDING', 200, 'Payload: frames, AEAD-encrypted. Initial packets are padded to ≥ 1200 bytes', false],
  ];
  const QSHORT = [
    ['form', '0', 1, 'Header Form = 0: short header, used after the handshake', true], ['fixed', '1', 1, 'Fixed Bit', true], ['spin', 'S', 1, 'Spin bit: lets on-path observers estimate RTT, if enabled', true],
    ['res', '••', 2, 'Reserved bits (protected)', false], ['kp', '•', 1, 'Key Phase (protected): flips when keys are updated', false], ['pnl', '••', 2, 'Packet number length (protected)', false],
    ['dcid', 'c3f1…9a', 64, 'Destination Connection ID: how a server (or load balancer) finds the connection, even after you change networks', true],
    ['pn', '••••', 16, 'Packet Number (protected)', false], ['pay', 'STREAM(id 0) + ACK', 220, 'Payload: STREAM, ACK, MAX_DATA… frames, all encrypted and authenticated', false],
  ];

  Course.register({
    id: 'http',
    state: () => ({
      rq: { m: 'GET', path: '/', gzip: false, auth: false, inm: false, f: 0 },
      ca: { pol: 'm60', t: 0, entry: null, ver: 1, log: [], bytes: 0, ms: 0, n: 0 },
      h1: { n: 6, rtt: 100 },
      h2: { k: 0, lost: -1, sel: 4, on: true, nth: 0 },
      h3: { rtt: 100, f: 0, mig: false },
      wf: { loss: 0.01, rtt: 100, seed: 1 },
      qp: { long: true, mb: false, sel: 'dcid' },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Speak raw HTTP/1.1', tag: 'Play',
        body: `<p>HTTP/1.1 is plain text over a TCP (usually TLS) connection. A <b>request</b> is a method, a path and <b>headers</b>; the <b>response</b> is a status code, headers, then the body. Status classes tell the story: <b>2xx</b> success, <b>3xx</b> go elsewhere, <b>4xx</b> your mistake, <b>5xx</b> the server's.</p>
               <p>Build a request and send it.</p>`,
        note: ['Recap', 'The ' + cc('web', 'How the Web Works') + ' lesson showed one GET. Here is the grammar. <code>Host</code> is the only required header: it lets one IP address serve thousands of sites.'],
        scene(api) {
          const st = api.st, rq = st.rq; let t0 = performance.now();
          const draw = now => {
            const r = serve(rq), f = clamp((now - t0) / 900, 0, 1), cls = r.code < 300 ? 'good' : r.code < 400 ? 'full' : 'bad';
            let s = '';
            s += term(14, 14, 318, 230, reqLines(rq).concat(['', rq.m === 'POST' ? '{"note":"hi there"}' : '']), 'request');
            s += term(358, 14, 318, 230, f < 0.5 ? ['(waiting…)'] : [[`HTTP/1.1 ${r.code} ${r.reason}`, r.code < 300 ? 'nk-tg' : r.code < 400 ? 'nk-ty' : 'nk-tr']].concat(r.H.map(([k, v]) => k + ': ' + v), ['', r.body ? `<${KB(r.body)} of body>` : '(no body)']), 'response');
            // flying envelope
            const x = f < 0.5 ? 332 + 26 * (f * 2) : 358 - 26 * ((f - 0.5) * 2);
            if (f < 1) s += `<circle cx="${x}" cy="130" r="7" style="fill:var(--${f < 0.5 ? 'accent' : 'on'})"/>`;
            s += R(14, 258, 662, 64, f >= 0.5 ? cls + 'soft' : 'alt', 10);
            if (f >= 0.5) s += R(28, 272, 84, 36, cls, 8) + T(70, 296, r.code, 'nk-wb', 'middle', 'style="font-size:18px"') + T(126, 285, esc(r.reason), 'nk-b', 'start') + T(126, 304, esc(r.note || (r.code === 200 ? 'here is the resource' : '')), 'nk-s', 'start', 'style="fill:var(--ink)"');
            const rqBytes = reqLines(rq).join('\r\n').length + 4, rsBytes = (`HTTP/1.1 ${r.code} ${r.reason}\r\n` + r.H.map(([k, v]) => k + ': ' + v + '\r\n').join('')).length + 2;
            s += T(14, 342, `request ${rqBytes} bytes · response headers ${rsBytes} bytes · body ${KB(r.body)}`, 'nk-s', 'start');
            api.svg(SVG(W, 400, s));
          };
          anim(api, now => draw(now));
          const o = over(api, ['GET', 'HEAD', 'POST', 'DELETE'].map(m => `<button class="sbtn ${rq.m === m ? 'pri' : ''}" data-m="${m}">${m}</button>`).join('') + `<select class="sbtn" id="ht-path">${PATHS.map(p => `<option ${p === rq.path ? 'selected' : ''}>${p}</option>`).join('')}</select>` + [['gzip', 'gzip'], ['auth', 'Authorization'], ['inm', 'If-None-Match']].map(([k, n]) => `<button class="sbtn ${rq[k] ? 'pri' : ''}" data-h="${k}">${n}</button>`).join(''));
          o.querySelector('#ht-path').addEventListener('change', e => { rq.path = e.target.value; t0 = performance.now(); api.refresh(); });
          onBtn(o, (b, d) => {
            if (d.m) { rq.m = d.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (d.h) { rq[d.h] = !rq[d.h]; b.classList.toggle('pri', rq[d.h]); }
            t0 = performance.now(); api.refresh();
            const r = serve(rq); if (r.code === 304) api.toast('304: zero body bytes, the cache is reused');
          });
        },
        code: st => { const rq = st.rq, r = serve(rq); return code('curl -v (TLS lines trimmed)', [`$ curl -v ${rq.m === 'HEAD' ? '-I' : rq.m === 'GET' ? '' : '-X ' + rq.m} ${rq.gzip ? '--compressed ' : ''}${rq.auth ? '-u admin:hunter2 ' : ''}${rq.inm ? "-H 'If-None-Match: \"v42\"' " : ''}https://example.com${rq.path}`.replace(/  +/g, ' '), '* Connected to example.com (93.184.215.14) port 443', ...reqLines(rq).map(l => '> ' + l), '>', `< HTTP/1.1 ${r.code} ${r.reason}`, ...r.H.map(([k, v]) => `< ${k}: ${v}`), '<'], [2 + reqLines(rq).length + 1], 'http'); },
        panel: st => { const r = serve(st.rq); return { title: 'Status codes you meet', rows: [[200, 'OK'], [201, 'Created'], [204, 'No Content'], [301, 'Moved Permanently'], [304, 'Not Modified'], [401, 'Unauthorized'], [404, 'Not Found'], [405, 'Method Not Allowed']].map(([c, n]) => ({ k: c, sub: n, v: c === r.code ? '◀' : '', hl: c === r.code })), foot: 'Others worth knowing: <b>429</b> Too Many Requests (rate limited), <b>500</b> Internal Server Error, <b>502</b>/<b>504</b> from a proxy whose backend failed or timed out.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Caching: Cache-Control and ETag', tag: 'Play',
        body: `<p>The fastest request is the one you never send. <b>Cache-Control: max-age=60</b> lets the browser reuse a response for 60 s without asking. After that it <b>revalidates</b>: "I have version <code>"v1"</code>" (<b>If-None-Match</b>, using the <b>ETag</b>). If unchanged, the server answers <b>304</b> with no body.</p>
               <p>Pick a policy, reload, move the clock, deploy.</p>`,
        note: ['Naming', '<code>no-cache</code> doesn\'t mean "don\'t cache"; it means "always revalidate first". <code>no-store</code> means never keep it. For files with a hash in their name (<code>app.3f9a.css</code>), use <code>immutable</code>: they never change, so a deploy simply uses a new URL.'],
        scene(api) {
          const st = api.st, c = st.ca; let t0 = 0;
          const draw = now => {
            const f = clamp((now - t0) / 800, 0, 1), last = c.log[0];
            let s = '';
            // browser + cache
            s += R(14, 14, 300, 196, 'alt', 12) + T(30, 38, 'Browser', 'nk-b', 'start');
            const e = c.entry, age = e ? c.t - e.at : 0, maxAge = c.pol === 'imm' ? 31536000 : c.pol === 'm60' ? 60 : 0, fresh = e && c.pol !== 'nc' && age < maxAge;
            s += R(30, 52, 268, 74, e ? (fresh ? 'goodsoft' : 'badsoft') : '', 9);
            s += T(44, 74, e ? 'cache: ' + (c.pol === 'imm' ? 'app.3f9a.css' : 'app.css') + '  ETag "v' + e.ver + '"' : 'cache: empty', 'nk-m', 'start');
            if (e) { s += T(44, 94, `age ${age} s · ${c.pol === 'nc' ? 'must revalidate every time' : fresh ? 'FRESH: use without asking' : 'STALE: must revalidate'}`, 'nk-s', 'start', 'style="fill:var(--ink)"'); if (maxAge && maxAge < 1e6) { s += R(44, 104, 240, 10, '', 5) + R(44, 104, 240 * clamp(1 - age / maxAge, 0, 1), 10, fresh ? 'good' : 'bad', 5); } }
            s += T(30, 150, 'Cache-Control: ' + CPOL[c.pol], 'nk-m', 'start', 'style="font-size:11px"');
            s += T(30, 172, `clock: t = ${c.t} s`, 'nk-s', 'start') + T(30, 192, `server has version v${c.ver}`, 'nk-s', 'start');
            // server
            s += R(500, 14, 176, 196, 'dark', 12) + T(588, 46, 'Server', 'nk-wb') + T(588, 70, 'app.css', 'nk-w') + T(588, 92, 'ETag "v' + c.ver + '"', 'nk-w');
            // arrows
            if (last && last.kind !== 'fresh') {
              const x1 = 314, x2 = 500, yq = 90, yr = 140;
              s += L(x1, yq, x2, yq, f > 0 ? 'acc' : 'thin', 'marker-end="url(#nk-ara)"') + T(407, yq - 8, last.sent ? 'GET + If-None-Match: "v' + last.sent + '"' : 'GET /app.css', 'nk-s', 'middle', 'style="font-size:10px"');
              if (f > 0.5) s += L(x2, yr, x1, yr, last.kind === '304' ? 'good' : 'on', 'marker-end="url(#nk-aro)"') + T(407, yr + 16, last.code + (last.bytes ? ' · ' + KB(last.bytes) : ' · no body'), 'nk-s', 'middle', 'style="font-size:10px"');
            } else if (last) s += T(407, 120, '⚡ no request at all', 'nk-b', 'middle', 'style="fill:#3fa34d"');
            // log
            s += T(14, 236, 'RELOAD LOG', 'nk-s', 'start');
            c.log.forEach((l, i) => { const y = 246 + i * 26; s += R(14, y, 662, 22, l.kind === 'fresh' ? 'goodsoft' : l.kind === '304' ? 'acc' : 'alt', 6) + T(26, y + 15, `t=${l.t}s`, 'nk-m', 'start', 'style="font-size:11px"') + T(110, y + 15, l.code, 'nk-m', 'start', 'style="font-size:11px"') + T(400, y + 15, l.kind === 'fresh' ? '0 ms, 0 bytes' : `${l.rtt * 80} ms, ${KB(l.bytes)}`, 'nk-s', 'start') + (l.stale ? T(560, y + 15, 'old file kept!', 'nk-s', 'start', 'style="fill:var(--bad)"') : ''); });
            api.svg(SVG(W, 470, s));
          };
          anim(api, now => draw(now));
          const o = over(api, Object.entries({ m60: 'max-age=60', nc: 'no-cache', ns: 'no-store', imm: 'immutable' }).map(([k, n]) => `<button class="sbtn ${c.pol === k ? 'pri' : ''}" data-p="${k}">${n}</button>`).join('') + slider('ca-t', 'clock', 0, 300, c.t, 5, c.t + 's') + `<button class="sbtn pri" data-a="r">⟳ Reload</button><button class="sbtn" data-a="d">Deploy v${c.ver + 1}</button>`);
          o.querySelector('#ca-t').addEventListener('input', e => { c.t = Math.max(c.t, +e.target.value); e.target.value = c.t; o.querySelector('#ca-t-v').textContent = c.t + 's'; api.refresh(); });
          onBtn(o, (b, d) => {
            if (d.p) { c.pol = d.p; c.entry = null; c.log = []; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (d.a === 'r') { const r = reload(c); t0 = performance.now(); if (r.kind === 'fresh') api.toast('Served from cache: 0 ms'); }
            if (d.a === 'd') { c.ver++; b.textContent = 'Deploy v' + (c.ver + 1); api.toast(c.pol === 'imm' ? 'New build = new file name (app.' + (c.ver * 7919).toString(16) + '.css)' : 'Server now has v' + c.ver); if (c.pol === 'imm' && c.entry) c.entry = null; }
            api.refresh();
          });
        },
        code: st => { const c = st.ca, l = c.log[0]; if (!l) return code('Revalidation, seen by curl', ['$ curl -sI https://example.com/app.css', '# press Reload'], [], 'http'); return code('Revalidation, seen by curl', l.kind === 'fresh' ? ['# nothing on the wire: DevTools shows', '#   app.css   200   (memory cache)   0 ms', `# age ${c.entry ? c.t - c.entry.at : 0} s < max-age`] : [`$ curl -v https://example.com/app.css${l.sent ? ' -H \'If-None-Match: "v' + l.sent + '"\'' : ''}`, '> GET /app.css HTTP/1.1', '> Host: example.com', ...(l.sent ? [`> If-None-Match: "v${l.sent}"`] : []), `< HTTP/1.1 ${l.kind === '304' ? '304 Not Modified' : '200 OK'}`, `< Cache-Control: ${CPOL[c.pol]}`, `< ETag: "v${c.ver}"`, ...(l.kind === '304' ? ['< (no body)'] : ['< Content-Length: 14336'])], [l.kind === 'fresh' ? 1 : 4], 'http'); },
        panel: st => { const c = st.ca; return { title: 'Totals', rows: [{ k: 'Reloads', v: c.n }, { k: 'Bytes downloaded', v: KB(c.bytes), hl: true }, { k: 'Time on network', sub: 'RTT 80 ms each', v: c.ms + ' ms' }, { k: 'Policy', v: CPOL[c.pol].split(',')[0] }], foot: 'Shared caches (CDNs, next lesson) read <code>s-maxage</code> and <code>Cache-Control: public/private</code> too. <code>Last-Modified</code> / <code>If-Modified-Since</code> is the older, date-based version of ETags.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Head-of-line blocking', tag: 'Play',
        body: `<p>On an HTTP/1.1 connection, a request must wait until the previous response is <b>completely</b> received: a big image blocks everything queued behind it. This is <b>head-of-line blocking</b>. Browsers work around it by opening up to <b>6 connections per host</b>, each costing its own TCP + TLS handshake.</p>
               <p>Try 1 connection, then 6. Change the round-trip time.</p>`,
        note: ['Pipelining', 'HTTP/1.1 allowed sending several requests without waiting, but responses still had to come back in order, and buggy proxies broke it. Browsers shipped it disabled. Sites "sharded" images over img1., img2. hostnames to get more connections.'],
        scene(api) {
          const st = api.st, h = st.h1;
          const draw = () => {
            const sim = pageLoad('h1', h.rtt, 0, h.n), tot = sim.total, X = t => 120 + t / Math.max(tot, 1) * 530;
            let s = T(20, 20, `20 Mbit/s link · RTT ${h.rtt} ms · ${h.n} connection${h.n > 1 ? 's' : ''} · each bar = one file, from request to last byte`, 'nk-s', 'start');
            sim.res.forEach((r, i) => {
              const y = 32 + i * 17.5;
              s += T(112, y + 11, r.n, 'nk-s', 'end', 'style="font-size:10px"');
              if (r.hsFrom !== null && r.hsFrom !== undefined) s += `<rect x="${X(r.hsFrom)}" y="${y + 4}" width="${Math.max(2, X(r.start) - X(r.hsFrom))}" height="8" rx="2" style="fill:none;stroke:var(--bad);stroke-dasharray:3 2"/>`;
              if (r.start !== null) { s += R(X(r.start), y + 2, Math.max(2, X(r.start + h.rtt) - X(r.start)), 12, 'alt', 3) + `<rect x="${X(r.start + h.rtt)}" y="${y + 2}" width="${Math.max(2, X(r.done) - X(r.start + h.rtt))}" height="12" rx="3" style="fill:${TYPECOL[r.ty]}"/>`; }
            });
            for (let k = 0; k <= 4; k++) { const tt = tot * k / 4; s += L(X(tt), 30, X(tt), 32 + 21 * 17.5, 'thin') + T(X(tt), 32 + 21 * 17.5 + 14, Math.round(tt) + ' ms', 'nk-s'); }
            s += R(120, 420, 530, 34, 'dark', 9) + T(385, 442, `page loaded in ${fmt(tot)} ms`, 'nk-wb');
            s += T(120, 474, 'red dashed = new connection handshake (TCP + TLS) · grey = waiting for first byte · colour = downloading', 'nk-s', 'start', 'style="font-size:10px"');
            api.svg(SVG(W, 530, s));
          };
          const o = over(api, slider('h1-n', 'connections', 1, 6, h.n) + slider('h1-r', 'RTT', 20, 300, h.rtt, 10, h.rtt + ' ms'));
          o.querySelector('#h1-n').addEventListener('input', e => { h.n = +e.target.value; o.querySelector('#h1-n-v').textContent = h.n; draw(); api.refresh(); });
          o.querySelector('#h1-r').addEventListener('input', e => { h.rtt = +e.target.value; o.querySelector('#h1-r-v').textContent = h.rtt + ' ms'; draw(); api.refresh(); });
          draw();
        },
        code: st => code('One connection, strictly in turn', ['# connection 1 (keep-alive)', '> GET /index.html HTTP/1.1', '< HTTP/1.1 200 OK   (30 KB)', '> GET /style.css HTTP/1.1      # only now!', '< HTTP/1.1 200 OK   (40 KB)', '> GET /hero.jpg HTTP/1.1', '< HTTP/1.1 200 OK   (300 KB)  # everyone waits', '> GET /a.png HTTP/1.1', '…', `# with ${st.h1.n} connections: ${st.h1.n} of these lanes,`, `# but ${st.h1.n} TCP + TLS handshakes (2 RTT each)`], [6], 'http'),
        panel: st => { const a = pageLoad('h1', st.h1.rtt, 0, 1).total, b = pageLoad('h1', st.h1.rtt, 0, 6).total, c = pageLoad('h1', st.h1.rtt, 0, st.h1.n); return { title: 'Page load (21 files, 1.1 MB)', rows: [{ k: '1 connection', v: fmt(a) + ' ms' }, { k: '6 connections', v: fmt(b) + ' ms' }, { k: 'You chose ' + st.h1.n, v: fmt(c) + ' ms', hl: true }, { k: 'Pure transfer time', sub: 'if the link never idled', v: fmt(PAGE.reduce((x, p) => x + Math.ceil(p[1] * 1024 / PKT), 0) * SLOT) + ' ms' }], foot: 'The gap between "pure transfer time" and the real load time is round trips spent waiting. High RTT (mobile, far servers) makes HTTP/1.1 much worse.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'HTTP/2: many streams, one connection', tag: 'Play',
        body: `<p>HTTP/2 (2015) keeps the same methods and headers but sends them as binary <b>frames</b>. Every request is a <b>stream</b> with an ID; frames of different streams <b>interleave</b> on a single connection, so nothing waits for a big file. Headers are compressed with <b>HPACK</b>. But it all rides one TCP byte stream, and TCP delivers <b>in order</b>.</p>
               <p>Watch the frames, click one, then lose a packet.</p>`,
        note: ['TCP head-of-line', 'One lost TCP segment stalls <b>every</b> stream until it is retransmitted, even streams whose data already arrived. On lossy networks HTTP/2 can be slower than six HTTP/1.1 connections. That is the problem HTTP/3 solves.'],
        scene(api) {
          const st = api.st, h = st.h2; let last = 0, stallUntil = 0;
          const draw = now => {
            if (h.on && now - last > 260) { last = now; h.k = h.k >= FR.length + 8 ? 0 : h.k + 1; if (h.k === 0) h.lost = -1; }
            const stalled = now < stallUntil;
            let s = T(20, 20, 'one TCP connection: frames travel server → browser', 'nk-s', 'start');
            s += R(14, 30, 92, 64, 'acc', 10) + T(60, 58, 'browser', 'nk-b') + T(60, 76, 'TCP buffer', 'nk-s');
            s += R(584, 30, 92, 64, 'dark', 10) + T(630, 66, 'server', 'nk-wb');
            s += R(114, 42, 462, 40, 'alt', 20);
            // frames in flight: the last 8 sent
            for (let j = Math.max(0, h.k - 8); j < Math.min(h.k, FR.length); j++) {
              const fr = FR[j], pos = (h.k - j) / 8, x = 560 - pos * 440, lost = j === h.lost;
              if (x - 24 < 114) continue;
              s += `<g data-id="f${j}">` + `<rect x="${x - 24}" y="48" width="48" height="28" rx="5" style="fill:${lost ? 'var(--bad)' : fr.s.col};opacity:${lost ? 0.9 : 1};stroke:${h.sel === j ? 'var(--ink)' : 'none'};stroke-width:2.5"/>` + T(x, 61, fr.type === 'HEADERS' ? 'HDR' : 'DATA', 'nk-w', 'middle', 'style="font-size:9.5px"') + T(x, 72, 's' + fr.s.id, 'nk-w', 'middle', 'style="font-size:9px"') + '</g>';
              if (lost) s += T(x, 100, '✗ lost', 'nk-b', 'middle', 'style="fill:var(--bad);font-size:11px"');
            }
            // stream progress
            const arrived = j => j < h.k - 8;
            const blockedFrom = h.lost >= 0 && stalled ? h.lost : Infinity;
            STREAMS.forEach((sm, i) => {
              const y = 132 + i * 46, tot = 1 + sm.frames;
              const got = FR.filter((f, j) => f.s === sm && arrived(j)).length, usable = FR.filter((f, j) => f.s === sm && arrived(j) && j < blockedFrom).length;
              s += T(20, y + 17, `stream ${sm.id}`, 'nk-m', 'start') + T(20, y + 32, sm.n, 'nk-s', 'start');
              s += R(120, y + 6, 440, 22, 'alt', 6) + `<rect x="120" y="${y + 6}" width="${440 * usable / tot}" height="22" rx="6" style="fill:${sm.col}"/>`;
              if (got > usable) s += `<rect x="${120 + 440 * usable / tot}" y="${y + 6}" width="${440 * (got - usable) / tot}" height="22" rx="0" style="fill:${sm.col};opacity:.3"/>`;
              s += T(668, y + 22, usable >= tot ? 'done ✓' : got > usable ? 'blocked' : Math.round(usable / tot * 100) + '%', 'nk-m', 'end', got > usable ? 'style="fill:var(--bad)"' : '');
            });
            if (stalled) s += R(120, 318, 440, 30, 'bad', 8) + T(340, 338, 'TCP waits for the retransmission: ALL streams stall', 'nk-wb', 'middle', 'style="font-size:12px"');
            // frame inspector
            const fr = FR[h.sel] || FR[0], len = fr.len, sid = fr.s.id;
            const hex = [(len >> 16) & 255, (len >> 8) & 255, len & 255, fr.type === 'DATA' ? 0 : 1, fr.flags, 0, 0, 0, sid].map(b => b.toString(16).padStart(2, '0'));
            const lab = ['length (24 bits)', '', '', 'type', 'flags', 'stream id (31 bits)', '', '', ''];
            s += T(20, 372, `FRAME HEADER (9 bytes) of the selected frame: ${fr.type} on stream ${sid}, ${fmt(len)} bytes${fr.flags & 1 ? ', END_STREAM' : ''}${fr.flags & 4 ? ', END_HEADERS' : ''}`, 'nk-s', 'start');
            hex.forEach((hx, i) => { const x = 20 + i * 52 + (i >= 3 ? 8 : 0) + (i >= 4 ? 8 : 0) + (i >= 5 ? 8 : 0); s += R(x, 380, 46, 30, i < 3 ? 'soft' : i === 3 ? 'full' : i === 4 ? 'hot' : 'dark', 5) + T(x + 23, 400, hx, i < 3 ? 'nk-m' : 'nk-w', 'middle', 'style="font-size:12px"'); if (lab[i]) s += T(x, 424, lab[i], 'nk-s', 'start', 'style="font-size:9.5px"'); });
            api.svg(SVG(W, 470, s));
            if (stalled !== h._st) { h._st = stalled; api.refresh(); }
          };
          anim(api, now => draw(now));
          onId(api, id => { h.sel = +id.slice(1); api.refresh(); });
          const o = over(api, `<button class="sbtn" data-a="p">${h.on ? '❚❚ Pause' : '▶ Play'}</button><button class="sbtn pri" data-a="lose">💥 Lose a packet</button><button class="sbtn" data-a="r">Restart</button><button class="sbtn" data-a="hp">HPACK: request #${h.nth + 1}</button>`);
          onBtn(o, (b, d) => {
            if (d.a === 'p') { h.on = !h.on; b.textContent = h.on ? '❚❚ Pause' : '▶ Play'; }
            if (d.a === 'lose') { const j = Math.max(0, Math.min(FR.length - 1, h.k - 4)); h.lost = j; stallUntil = performance.now() + 1700; api.toast('Segment lost: TCP holds back everything after it'); }
            if (d.a === 'r') { h.k = 0; h.lost = -1; stallUntil = 0; }
            if (d.a === 'hp') { h.nth = h.nth ? 0 : 1; b.textContent = 'HPACK: request #' + (h.nth + 1); }
            api.refresh();
          });
        },
        code: st => { const hp = hpack(st.h2.nth), raw = hp.reduce((a, x) => a + x.raw, 0), enc = hp.reduce((a, x) => a + x.bytes, 0); return code(`HPACK, request #${st.h2.nth + 1}: ${raw} B of headers → ${enc} B`, [['$ nghttp -nv https://example.com/style.css   (abridged)', 'sh'], ['[  0.041] send HEADERS frame <length=' + enc + ', flags=0x25, stream_id=' + (st.h2.nth ? 15 : 13) + '>', 'txt'], ...hp.map(x => [`${String(x.bytes).padStart(3)} B  ${x.k}: ${x.v.length > 16 ? x.v.slice(0, 16) + '…' : x.v}  (${x.how})`, 'txt']), ['[  0.083] recv DATA frame <length=16384, flags=0x00, stream_id=13>', 'txt']], [1]); },
        panel: st => { const hp0 = hpack(0), hp1 = hpack(1), r0 = hp0.reduce((a, x) => a + x.raw, 0), e0 = hp0.reduce((a, x) => a + x.bytes, 0), e1 = hp1.reduce((a, x) => a + x.bytes, 0); return { title: 'HTTP/2 in numbers', rows: [{ k: 'Connections', v: '1' }, { k: 'Max frame (default)', v: '16,384 B' }, { k: 'Headers, request #1', sub: 'HPACK, no Huffman', v: `${r0} → ${e0} B` }, { k: 'Headers, request #2', sub: 'dynamic table reused', v: `${r0} → ${e1} B`, hl: true }], foot: 'HPACK has a 61-entry <b>static table</b> of common headers and a <b>dynamic table</b> both sides build up, so repeated cookies and user-agents shrink to one byte. Real HPACK also Huffman-codes literals.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'HTTP/3: QUIC on UDP', tag: 'Play',
        body: `<p><b>HTTP/3</b> runs on <b>QUIC</b>, a new transport built on UDP. QUIC merges the transport and TLS 1.3 handshakes into <b>one round trip</b> (zero when resuming), keeps streams <b>independent</b> so a loss only stalls its own stream, and names connections by <b>connection ID</b> instead of IP and port.</p>
               <p>Compare the handshakes; then walk out of Wi-Fi range.</p>`,
        note: ['How browsers find it', 'The first visit uses HTTP/2; the server advertises <code>Alt-Svc: h3=":443"</code> (or a DNS <b>HTTPS</b> record), and the next connection tries QUIC, falling back to TCP if UDP is blocked.'],
        scene(api) {
          const st = api.st, h = st.h3; let t0 = performance.now();
          const draw = now => {
            const keys = Object.keys(HS), lw = 165, maxR = 4, sc = 300 / maxR, f = (now - t0) / 1000 * 1.3;
            let s = '';
            keys.forEach((k, i) => {
              const x = 14 + i * (lw + 6), hs = HS[k], cx1 = x + 22, cx2 = x + lw - 22, y0 = 64;
              s += T(x + lw / 2, 18, hs.n, 'nk-b', 'middle', 'style="font-size:11px"') + T(x + lw / 2, 34, `${hs.rtts} RTT = ${hs.rtts * h.rtt} ms`, 'nk-m', 'middle', 'style="font-size:11.5px"');
              s += T(cx1, 52, 'you', 'nk-s') + T(cx2, 52, 'server', 'nk-s');
              s += L(cx1, y0, cx1, y0 + maxR * sc, 'thin') + L(cx2, y0, cx2, y0 + maxR * sc, 'thin');
              hs.legs.forEach((lab, j) => {
                const dir = lab.endsWith('→') ? 1 : -1, ya = y0 + j * sc / 2, yb = ya + sc / 2, prog = clamp(f - j * 0.5, 0, 0.5) * 2;
                if (prog <= 0) return;
                const xa = dir > 0 ? cx1 : cx2, xb = dir > 0 ? cx2 : cx1;
                const isData = /GET|200/.test(lab);
                s += L(xa, ya, xa + (xb - xa) * prog, ya + (yb - ya) * prog, isData ? 'on' : 'acc', 'style="stroke-width:2"');
                s += T((cx1 + cx2) / 2, ya + sc / 4 - 3, esc(lab.replace(/ ?[→←] ?/g, '')), 'nk-s', 'middle', 'style="font-size:9px;paint-order:stroke;stroke:var(--panel);stroke-width:3px"');
              });
              const doneY = y0 + hs.rtts * sc;
              if (f >= hs.legs.length * 0.5) s += R(x + 8, doneY + 4, lw - 16, 22, 'good', 11) + T(x + lw / 2, doneY + 19, 'page starts', 'nk-w', 'middle', 'style="font-size:10.5px"');
            });
            for (let r = 0; r <= maxR; r++) s += T(8, 64 + r * sc + 4, '', 'nk-s');
            // migration
            const my = 410;
            s += R(14, my, 662, 52, h.mig ? 'alt' : '', 10);
            if (!h.mig) s += T(345, my + 31, 'Press "Change network" to switch from Wi-Fi (192.168.1.20) to 5G (10.64.3.7) mid-download', 'nk-s', 'middle', 'style="fill:var(--ink)"');
            else { s += T(30, my + 21, 'TCP (HTTP/2): connection = (src IP, src port, dst IP, dst port). New IP → connection dead.', 'nk-s', 'start', 'style="fill:var(--bad)"') + T(30, my + 40, 'QUIC: packets carry the connection ID; server checks the new path (PATH_CHALLENGE) and carries on.', 'nk-s', 'start', 'style="fill:#3fa34d"'); }
            api.svg(SVG(W, 476, s));
          };
          anim(api, now => draw(now));
          const o = over(api, slider('h3-r', 'RTT', 10, 300, h.rtt, 10, h.rtt + ' ms') + `<button class="sbtn pri" data-a="go">▶ Replay</button><button class="sbtn ${h.mig ? 'pri' : ''}" data-a="mig">📶 Change network</button>`);
          o.querySelector('#h3-r').addEventListener('input', e => { h.rtt = +e.target.value; o.querySelector('#h3-r-v').textContent = h.rtt + ' ms'; api.refresh(); });
          onBtn(o, (b, d) => { if (d.a === 'go') t0 = performance.now(); if (d.a === 'mig') { h.mig = !h.mig; b.classList.toggle('pri', h.mig); if (h.mig) api.toast(`TCP must reconnect: ≈ ${2 * h.rtt} ms + slow start again. QUIC: ~0`); } api.refresh(); });
        },
        code: st => { const r = st.h3.rtt / 1000; return code('curl timings (-w), same server', [['$ curl -so /dev/null --http2 -w "%{time_connect} %{time_appconnect} %{time_starttransfer}\\n" https://example.com', 'sh'], [`${r.toFixed(3)} ${(2 * r).toFixed(3)} ${(3 * r).toFixed(3)}    # TCP, +TLS, first byte`, 'txt'], ['$ curl -so /dev/null --http3-only -w "…same…" https://example.com', 'sh'], [`${r.toFixed(3)} ${r.toFixed(3)} ${(2 * r).toFixed(3)}    # QUIC + TLS together`, 'txt'], ['$ curl -sI https://example.com | grep -i alt-svc', 'sh'], ['alt-svc: h3=":443"; ma=86400', 'txt']], [3]); },
        panel: st => ({ title: `Time to first byte at ${st.h3.rtt} ms RTT`, rows: Object.values(HS).map(h => ({ k: h.n, v: h.rtts * st.h3.rtt + ' ms', hl: h.rtts === 2 })), foot: '0-RTT sends the request inside the very first flight, using keys from a previous visit. It can be <b>replayed</b> by an attacker, so it is only safe for idempotent requests like GET (more in the TLS lesson).' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The waterfall race', tag: 'Play',
        body: `<p>Load the same 21-file page three ways over a lossy link. <b>HTTP/1.1</b>: a request per file, six handshakes. <b>HTTP/2</b>: all requests at once, but a loss stalls every stream. <b>HTTP/3</b>: one handshake round trip less, and a loss stalls only its own stream, so the page <b>renders</b> sooner.</p>
               <p>Raise the loss rate. Who finishes first?</p>`,
        note: ['Surprise', 'At high loss, six HTTP/1.1 connections can <b>finish</b> first: each loss halves only one of six congestion windows, while HTTP/2 and HTTP/3 halve their single window. The same packets are lost in all three runs (a seeded hash), on the same 20 Mbit/s link.'],
        scene(api) {
          const st = api.st, wf = st.wf;
          const draw = () => {
            const P3 = ['h1', 'h2', 'h3'].map(p => ({ p, sim: pageLoad(p, wf.rtt, wf.loss, 6, wf.seed) })), mx = Math.max(...P3.map(x => x.sim.total));
            let s = '';
            const best = Math.min(...P3.map(x => x.sim.total)), bestR = Math.min(...P3.map(x => x.sim.render));
            P3.forEach(({ p, sim }, i) => {
              const x0 = 14 + i * 226, w = 214, X = t => x0 + 8 + t / mx * (w - 16);
              s += R(x0, 10, w, 430, 'alt', 10);
              s += T(x0 + w / 2, 32, { h1: 'HTTP/1.1 · 6 conns', h2: 'HTTP/2 · 1 TCP conn', h3: 'HTTP/3 · QUIC' }[p], 'nk-b', 'middle', 'style="font-size:12.5px"');
              sim.res.forEach((r, j) => { const y = 46 + j * 16.5; if (r.start !== null) s += `<rect x="${X(r.start)}" y="${y}" width="${Math.max(2, X(r.done) - X(r.start))}" height="11" rx="3" style="fill:${TYPECOL[r.ty]}"/>`; });
              s += L(X(sim.render), 44, X(sim.render), 46 + 21 * 16.5, 'acc dash') + L(X(sim.total), 44, X(sim.total), 46 + 21 * 16.5, 'bad dash');
              s += T(x0 + w / 2, 406, 'render ' + fmt(sim.render) + ' ms', 'nk-b', 'middle', `style="font-size:13px;fill:var(--accent)${sim.render === bestR ? ';text-decoration:underline' : ''}"`) + T(x0 + w / 2, 426, 'loaded ' + fmt(sim.total) + ' ms', 'nk-b', 'middle', `style="font-size:13px;fill:var(--bad)${sim.total === best ? ';text-decoration:underline' : ''}"`);
            });
            s += T(14, 462, '■ html  ', 'nk-s', 'start', `style="fill:${TYPECOL.html}"`) + T(70, 462, '■ css/font', 'nk-s', 'start', `style="fill:${TYPECOL.css}"`) + T(150, 462, '■ js', 'nk-s', 'start', `style="fill:${TYPECOL.js}"`) + T(190, 462, '■ images', 'nk-s', 'start', `style="fill:${TYPECOL.img}"`) + T(676, 462, 'dashed: teal = CSS+JS ready (render), red = all loaded', 'nk-s', 'end');
            api.svg(SVG(W, 476, s));
          };
          const LS = [0, 0.002, 0.005, 0.01, 0.02, 0.03];
          const o = over(api, slider('wf-l', 'loss', 0, LS.length - 1, LS.indexOf(wf.loss), 1, (wf.loss * 100) + '%') + slider('wf-r', 'RTT', 20, 300, wf.rtt, 10, wf.rtt + ' ms') + `<button class="sbtn" data-a="seed">🎲 Reroll losses</button>`);
          o.querySelector('#wf-l').addEventListener('input', e => { wf.loss = LS[+e.target.value]; o.querySelector('#wf-l-v').textContent = (wf.loss * 100) + '%'; draw(); api.refresh(); });
          o.querySelector('#wf-r').addEventListener('input', e => { wf.rtt = +e.target.value; o.querySelector('#wf-r-v').textContent = wf.rtt + ' ms'; draw(); api.refresh(); });
          onBtn(o, (b, d) => { if (d.a === 'seed') { wf.seed++; draw(); api.refresh(); } });
          draw();
        },
        code: st => { const wf = st.wf, R3 = ['h1', 'h2', 'h3'].map(p => pageLoad(p, wf.rtt, wf.loss, 6, wf.seed)); return code('DevTools-style summary (simulated numbers from this model)', [`# loss ${(wf.loss * 100).toFixed(1)}%  RTT ${wf.rtt} ms  20 Mbit/s  21 requests`, 'protocol   handshake  requests      render / loaded', `http/1.1   2 RTT ×6   one per conn  ${fmt(R3[0].render)} / ${fmt(R3[0].total)} ms`, `h2         2 RTT      all at once   ${fmt(R3[1].render)} / ${fmt(R3[1].total)} ms`, `h3         1 RTT      all at once   ${fmt(R3[2].render)} / ${fmt(R3[2].total)} ms`, '', '# see it in Chrome: DevTools → Network →', '# right-click the header → enable "Protocol"'], [2 + R3.map(r => r.total).indexOf(Math.min(...R3.map(r => r.total)))], 'txt'); },
        panel: st => { const wf = st.wf, R3 = ['h1', 'h2', 'h3'].map(p => pageLoad(p, wf.rtt, wf.loss, 6, wf.seed)); return { title: 'Render / fully loaded', rows: [{ k: 'HTTP/1.1', v: fmt(R3[0].render) + ' / ' + fmt(R3[0].total) + ' ms' }, { k: 'HTTP/2', v: fmt(R3[1].render) + ' / ' + fmt(R3[1].total) + ' ms' }, { k: 'HTTP/3', v: fmt(R3[2].render) + ' / ' + fmt(R3[2].total) + ' ms', hl: true }, { k: 'Packets lost', v: wf.loss ? '≈ ' + Math.round(PAGE.reduce((x, p) => x + Math.ceil(p[1] * 1024 / PKT), 0) * wf.loss) : 0 }], foot: 'At 0% loss HTTP/2 and HTTP/3 differ only by the handshake. With loss, HTTP/3 gets CSS and JS through while HTTP/2 waits on retransmissions for other streams. Real browsers also prioritise CSS and JS over images.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Inside a QUIC packet', tag: 'Deep dive',
        body: `<p>QUIC encrypts almost everything, even most of its header. Handshake packets use a <b>long header</b> (version, both connection IDs); afterwards a lean <b>short header</b> carries only the destination connection ID. Inside are <b>frames</b>: STREAM, ACK, CRYPTO. Because routers and firewalls can't read or rewrite it, QUIC can keep evolving.</p>
               <p>Click fields. Toggle what a middlebox can see.</p>`,
        note: ['Why user space?', 'TCP lives in OS kernels and is frozen by middleboxes that inspect it, so changes take a decade to deploy. QUIC is a library inside the app (Chrome, curl, nginx), updated with the app every few weeks. The price: more CPU per byte than kernel TCP.'],
        scene(api) {
          const st = api.st, q = st.qp;
          const draw = () => {
            const F = q.long ? QLONG : QSHORT;
            const tot = F.reduce((a, f) => a + Math.max(f[2], 6), 0), sc = 640 / tot;
            let s = T(20, 22, q.long ? 'LONG HEADER · Initial packet (client → server, first flight)' : 'SHORT HEADER · 1-RTT packet (after the handshake)', 'nk-s', 'start');
            // bit ruler of fields (proportional, with a minimum width)
            let x = 25;
            const rowY = 40;
            F.forEach(([id, val, bits, d, vis]) => {
              const w = Math.max(bits, 6) * sc, hidden = q.mb && !vis, sel = q.sel === id;
              s += `<g data-id="${id}">` + R(x, rowY, w - 2, 46, hidden ? 'grey' : id === 'pay' ? 'soft' : vis ? 'acc' : 'hot', 5, sel ? 'style="stroke:var(--ink);stroke-width:2.5"' : '') + '</g>';
              if (w > 26) s += T(x + w / 2 - 1, rowY + 28, hidden ? '🔒' : esc(val.length * 6.5 > w - 6 ? val.slice(0, Math.max(1, Math.floor((w - 6) / 6.5) - 1)) + '…' : val), hidden ? 'nk-m' : 'nk-m', 'middle', 'style="font-size:10.5px;pointer-events:none"');
              x += w;
            });
            // field list
            F.forEach(([id, val, bits, d, vis], i) => {
              const y = 104 + i * 22.5, sel = q.sel === id;
              s += `<g data-id="${id}">` + R(20, y, 650, 20, sel ? 'on' : i % 2 ? 'alt' : '', 4) + T(30, y + 14, id === 'pay' ? 'payload' : id, 'nk-m', 'start', 'style="font-size:10.5px"') + T(120, y + 14, bits >= 200 ? 'many bytes' : bits + ' bit' + (bits > 1 ? 's' : ''), 'nk-s', 'start', 'style="font-size:10px"') + T(210, y + 14, esc(q.mb && !vis ? '(encrypted: invisible to the network)' : val), 'nk-s', 'start', 'style="font-size:10px;fill:var(--ink)"') + T(668, y + 14, vis ? 'visible' : 'protected', 'nk-s', 'end', `style="font-size:10px;fill:${vis ? 'var(--accent)' : 'var(--on)'}"`) + '</g>';
            });
            const sel = F.find(f => f[0] === q.sel) || F[0], yb = 104 + F.length * 22.5 + 8;
            { const ws = sel[3].split(' '), l1 = []; while (ws.length && (l1.join(' ') + ' ' + ws[0]).length < 92) l1.push(ws.shift()); const two = ws.length > 0;
              s += R(20, yb, 650, two ? 48 : 40, 'dark', 9) + T(34, yb + (two ? 20 : 25), esc(l1.join(' ')), 'nk-w', 'start', 'style="font-size:11px"') + (two ? T(34, yb + 37, esc(ws.join(' ')), 'nk-w', 'start', 'style="font-size:11px"') : ''); }
            api.svg(SVG(W, yb + 100, s));
          };
          onId(api, id => { q.sel = id; draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn ${q.long ? 'pri' : ''}" data-a="long">Long header</button><button class="sbtn ${q.long ? '' : 'pri'}" data-a="short">Short header</button><button class="sbtn ${q.mb ? 'pri' : ''}" data-a="mb">👁 Middlebox view</button>`);
          onBtn(o, (b, d) => {
            if (d.a === 'long' || d.a === 'short') { q.long = d.a === 'long'; o.querySelector('[data-a=long]').classList.toggle('pri', q.long); o.querySelector('[data-a=short]').classList.toggle('pri', !q.long); q.sel = 'dcid'; }
            if (d.a === 'mb') { q.mb = !q.mb; b.classList.toggle('pri', q.mb); if (q.mb) api.toast('A router sees UDP port 443, a connection ID… and noise'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Seeing QUIC from outside and inside', [['$ sudo tcpdump -ni wlan0 udp port 443 -c 2', 'sh'], ['IP 192.168.1.20.53122 > 198.51.100.7.443: UDP, length 1252', 'txt'], ['IP 198.51.100.7.443 > 192.168.1.20.53122: UDP, length 1200', 'txt'], ['# that is all a router learns. To decrypt your own traffic:', 'sh'], ['$ SSLKEYLOGFILE=keys.log curl --http3-only -v https://example.com', 'sh'], ['* using HTTP/3', 'txt'], ['> GET / HTTP/3', 'txt'], ['< HTTP/3 200', 'txt'], ['# then load keys.log into Wireshark: QUIC frames appear', 'sh']], [st.qp.mb ? 1 : 5]),
        panel: st => ({ title: 'QUIC vs TCP + TLS', rows: [{ k: 'Transport', v: 'UDP vs TCP' }, { k: 'Handshake', v: '1 RTT vs 2' }, { k: 'Streams', sub: 'loss isolation', v: 'yes vs no' }, { k: 'Header encrypted', v: 'mostly vs no', hl: true }, { k: 'Runs in', v: 'app vs kernel' }], foot: 'QUIC is RFC 9000 (2021); HTTP/3 is RFC 9114 (2022). Packet numbers are never reused, even for retransmissions, which removes TCP\'s "was this ACK for the original or the resend?" ambiguity.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>HTTP semantics (methods, status codes, caching headers) stayed the same while the wire format evolved: text over TCP, binary frames over one TCP connection, then independent streams over QUIC. Click a slab. Next: the TLS handshake that keeps all of it private.</p>`,
        quiz: [
          { q: 'A response has <code>Cache-Control: max-age=60</code> and an ETag. After 90 seconds you reload. What usually happens?', o: ['The browser reuses it without asking', 'The browser sends If-None-Match; an unchanged file gets 304 with no body', 'The browser always downloads the whole file again', 'The server pushes the file'], a: 1, why: 'Stale after 60 s, so it revalidates; a matching ETag gives 304 Not Modified.' },
          { q: 'Why can one lost packet stall all streams in HTTP/2 but not HTTP/3?', o: ['HTTP/2 has no stream IDs', 'TCP delivers its byte stream strictly in order; QUIC orders each stream separately', 'HTTP/3 never loses packets', 'HTTP/2 uses UDP'], a: 1, why: 'TCP-level head-of-line blocking; QUIC streams are independent.' },
          { q: 'How many round trips before the first response byte with QUIC on a first visit?', o: ['0', '1', '2', '4'], a: 2, why: 'One for the combined QUIC+TLS handshake, one for the request: 2 (vs 3 for TCP + TLS 1.3).' },
        ],
        scene(api) { recap(api, [['quic', 'QUIC', 'UDP, encrypted headers, connection IDs'], ['h3', 'HTTP/3', '1-RTT setup, per-stream loss recovery'], ['h2', 'HTTP/2', 'frames + streams on one TCP connection'], ['hol', 'HOL', '1.1: one response at a time, 6 conns'], ['cache', 'CACHE', 'max-age, ETag, 304'], ['h1', 'HTTP/1.1', 'method, path, headers, status']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Status classes', sub: '2xx 3xx 4xx 5xx', v: 'codes' }, { k: 'Cache-Control', sub: 'max-age, no-cache', v: 'freshness' }, { k: 'ETag', sub: 'If-None-Match → 304', v: 'revalidate' }, { k: 'HTTP/2', sub: 'streams, HPACK', v: '1 conn' }, { k: 'HTTP/3', sub: 'QUIC streams', v: 'UDP' }, { k: '0-RTT', sub: 'resumed, replayable', v: 'GET only' }] }),
      },
    ],
  });
})();
