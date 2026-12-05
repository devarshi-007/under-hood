// Networks course · lesson 'tcpdeep' (NETB helper + lesson)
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
// Networks course · TCP in Depth
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, recap, layer, along, tabs } = window.NETB;
  const later = (api, fn, ms) => { const h = setTimeout(fn, ms); api.onLeave(() => clearTimeout(h)); };
  const W = 690, CIP = '192.0.2.10', SIP = '203.0.113.10';
  if (!document.getElementById('tcpd-css')) {
    const css = document.createElement('style'); css.id = 'tcpd-css';
    css.textContent = `.slider.nb-sm input{width:78px} .slider.nb-sm{padding:6px 10px;font-size:12px}`;
    document.head.appendChild(css);
  }
  const sm = (id, label, min, max, val, step = 1, shown = val) => `<span class="slider nb-sm">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"> <b id="${id}-v">${shown}</b></span>`;
  const bind = (o, id, fn) => { const el = o.querySelector('#' + id); el.addEventListener('input', () => { const v = +el.value; const s = fn(v); o.querySelector('#' + id + '-v').textContent = s == null ? v : s; }); };
  const rand32 = () => crypto.getRandomValues(new Uint32Array(1))[0];
  const u32 = n => (n >>> 0);
  const arrow = (x1, y1, x2, y2, cls, mk = 'nb-ar') => `<line class="nb-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${mk})"/>`;

  // ---------- step 1: handshake with real sequence numbers ----------
  const REPLY = 'HTTP/1.1 200 OK\r\n\r\n';
  function hsSegs(h) {
    const x = h.isn[0], y = h.isn[1], L = new TextEncoder().encode(h.msg + '\r\n\r\n').length, M = REPLY.length;
    return [
      { d: 'r', f: 'SYN', seq: x, ack: null, len: 0, why: 'Client picks a random ISN x and sends SYN. A SYN consumes one sequence number.' },
      { d: 'l', f: 'SYN, ACK', seq: y, ack: u32(x + 1), len: 0, why: 'Server picks its own random ISN y, and ACKs x+1: "next byte I expect from you".' },
      { d: 'r', f: 'ACK', seq: u32(x + 1), ack: u32(y + 1), len: 0, why: 'Client ACKs y+1. Both sides now know both starting numbers: ESTABLISHED.' },
      { d: 'r', f: 'PSH, ACK', seq: u32(x + 1), ack: u32(y + 1), len: L, why: `Data! ${L} bytes, numbered x+1 … x+${L}. Sequence numbers count bytes, not packets.` },
      { d: 'l', f: 'PSH, ACK', seq: u32(y + 1), ack: u32(x + 1 + L), len: M, why: `Server replies with ${M} bytes and ACKs x+1+${L}: everything received.` },
      { d: 'r', f: 'ACK', seq: u32(x + 1 + L), ack: u32(y + 1 + M), len: 0, why: 'Client ACKs the reply. Pure ACKs carry no data, so they use no sequence numbers.' },
    ];
  }
  const hsState = i => [['SYN_SENT', 'LISTEN'], ['SYN_SENT', 'SYN_RCVD'], ['ESTABLISHED', 'ESTABLISHED']][Math.min(i, 2)];

  // ---------- step 2: the state machine ----------
  const SN = {
    CLOSED: [345, 30], LISTEN: [345, 82], SYN_RCVD: [135, 134], SYN_SENT: [555, 134], ESTABLISHED: [345, 186],
    FIN_WAIT_1: [135, 244], CLOSE_WAIT: [555, 244], FIN_WAIT_2: [135, 314], CLOSING: [345, 280], LAST_ACK: [555, 314], TIME_WAIT: [345, 348],
  };
  const SDESC = {
    CLOSED: 'No connection.', LISTEN: 'Waiting for a SYN (a server after listen()).', SYN_SENT: 'Sent SYN, waiting for SYN-ACK (client in connect()).', SYN_RCVD: 'Got a SYN, sent SYN-ACK, waiting for the final ACK. A half-open connection.',
    ESTABLISHED: 'Open: data flows both ways.', FIN_WAIT_1: 'We called close() and sent FIN; waiting for its ACK.', FIN_WAIT_2: 'Our FIN is ACKed. Waiting for the peer to close too (it may still send data).',
    CLOSE_WAIT: 'Peer sent FIN. Waiting for OUR app to call close(). Many sockets stuck here = an app that forgets to close.', CLOSING: 'Both sides sent FIN at the same moment (simultaneous close).',
    LAST_ACK: 'We sent our FIN after the peer\'s; waiting for the last ACK.', TIME_WAIT: 'Active closer waits 2×MSL (60 s on Linux) so stray packets die and a lost final ACK can be resent.',
  };
  // transitions: [from, event, to, send]
  const TR = [
    ['CLOSED', 'listen', 'LISTEN', null], ['CLOSED', 'connect', 'SYN_SENT', 'SYN'], ['LISTEN', 'SYN', 'SYN_RCVD', 'SYN-ACK'], ['SYN_SENT', 'SYN-ACK', 'ESTABLISHED', 'ACK'],
    ['SYN_RCVD', 'ACK', 'ESTABLISHED', null], ['ESTABLISHED', 'close', 'FIN_WAIT_1', 'FIN'], ['ESTABLISHED', 'FIN', 'CLOSE_WAIT', 'ACK'], ['FIN_WAIT_1', 'ACK', 'FIN_WAIT_2', null],
    ['FIN_WAIT_1', 'FIN', 'CLOSING', 'ACK'], ['FIN_WAIT_2', 'FIN', 'TIME_WAIT', 'ACK'], ['CLOSING', 'ACK', 'TIME_WAIT', null], ['CLOSE_WAIT', 'close', 'LAST_ACK', 'FIN'],
    ['LAST_ACK', 'ACK', 'CLOSED', null], ['TIME_WAIT', 'timeout', 'CLOSED', null], ['SYN_SENT', 'close', 'CLOSED', null], ['LISTEN', 'close', 'CLOSED', null],
  ];
  const fsmInit = () => ({ c: 'CLOSED', s: 'CLOSED', q: [], last: null, log: ['both sockets start CLOSED'], manual: false, tw: 0, sel: 'ESTABLISHED' });
  function fsmApply(m, side, ev) {
    const cur = m[side], tr = TR.find(t => t[0] === cur && t[1] === ev);
    const who = side === 'c' ? 'client' : 'server';
    if (!tr && ev === 'SYN' && cur === 'CLOSED') { m.log.push(`${who} has no listener: replies RST`); m.q.push({ to: side === 'c' ? 's' : 'c', seg: 'RST', t0: performance.now() }); return true; }
    if (!tr && ev === 'RST') { m[side] = 'CLOSED'; m.last = null; m.log.push(`${who} got RST → CLOSED ("connection refused")`); return true; }
    if (!tr) { if (/SYN|FIN/.test(ev)) m.log.push(`${who} in ${cur} ignores ${ev}`); return false; }
    m[side] = tr[2]; m.last = { side, tr };
    m.log.push(`${who}: ${ev === 'timeout' ? '2×MSL timer' : /^[a-z]/.test(ev) ? ev + '()' : 'got ' + ev} → ${tr[2]}${tr[3] ? ', sends ' + tr[3] : ''}`);
    if (tr[3]) m.q.push({ to: side === 'c' ? 's' : 'c', seg: tr[3], t0: performance.now() });
    if (tr[2] === 'TIME_WAIT') m.tw = performance.now();
    if (m.log.length > 6) m.log.shift();
    return true;
  }

  // ---------- step 3: sliding window + flow control ----------
  const FB = 12, FD = 4;
  const flowInit = () => ({ t: 0, una: 0, next: 0, rwnd: FB, buf: 0, rnext: 0, acc: 0, rate: 0.5, net: [], probes: 0, persist: 0, pint: 6, upd: 0, lostUpd: 0, lose: false, hist: [], on: true, ev: '' });
  function flowTick(f) {
    f.t++;
    const arr = f.net.filter(p => p.at <= f.t); f.net = f.net.filter(p => p.at > f.t);
    arr.forEach(p => {
      if (p.k === 'data') { if (f.buf < FB) { f.buf++; f.rnext++; } f.net.push({ k: 'ack', ack: f.rnext, win: FB - f.buf, at: f.t + FD, sent: f.t }); }
      else if (p.k === 'probe') f.net.push({ k: 'ack', ack: f.rnext, win: FB - f.buf, at: f.t + FD, sent: f.t, probe: true });
      else if (p.k === 'ack') { f.una = Math.max(f.una, p.ack); f.rwnd = p.win; if (p.win > 0) { f.persist = 0; f.pint = 6; } if (p.probe) f.ev = `probe answered: window ${p.win}`; else if (p.upd) f.ev = `window update: ${p.win} free`; }
    });
    // the application reads from the receive buffer
    const before = FB - f.buf; f.acc += f.rate;
    while (f.acc >= 1 && f.buf > 0) { f.buf--; f.acc--; }
    if (f.buf === 0) f.acc = Math.min(f.acc, 1);
    const after = FB - f.buf;
    if (before === 0 && after >= FB / 2) { f.upd++; if (f.lose) { f.lostUpd++; f.ev = 'window update LOST in the network'; } else f.net.push({ k: 'ack', ack: f.rnext, win: after, at: f.t + FD, sent: f.t, upd: true }); }
    // the sender
    if (f.next - f.una < f.rwnd) { f.net.push({ k: 'data', seq: f.next++, at: f.t + FD, sent: f.t }); f.ev = f.ev && f.t % 6 ? f.ev : 'sending'; }
    else if (f.rwnd === 0 && f.next === f.una) {
      f.persist++; if (f.persist >= f.pint) { f.net.push({ k: 'probe', at: f.t + FD, sent: f.t }); f.probes++; f.persist = 0; f.pint = Math.min(48, f.pint * 2); f.ev = `zero window: probe sent, next in ${f.pint} ticks`; }
      else if (!/probe|LOST/.test(f.ev)) f.ev = 'zero window: sender stalls';
    }
    f.hist.push(f.rwnd); if (f.hist.length > 90) f.hist.shift();
  }

  // ---------- step 4: RTO estimation (RFC 6298) ----------
  const rtoInit = () => ({ base: 100, jit: 10, spike: 0, s: [], srtt: 0, rv: 0, rto: 300, n: 0, karn: true, back: 1, lose: 0, spur: 0, on: true, last: null });
  const gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += Math.random(); return (u - 2) / 0.58; };
  function rtoTick(r) {
    let x = Math.max(5, r.base + r.jit * gauss() + (r.spike > 0 ? 260 * Math.sin(Math.PI * r.spike / 6) : 0)); if (r.spike > 0) r.spike--;
    let kind = 'ok';
    if (r.lose) { r.lose = 0; kind = 'lost'; r.back = Math.min(64, r.back * 2); r.s.push({ x: r.rto * r.back / 2, kind: 'rto', rto: r.rto * r.back }); if (r.s.length > 60) r.s.shift(); r.last = 'timeout'; return; }
    if (r.s.length && r.s[r.s.length - 1].kind === 'rto') {
      // the ACK for a retransmitted segment is ambiguous
      if (r.karn) { r.back = 1; r.s.push({ x, kind: 'skip', rto: r.rto }); if (r.s.length > 60) r.s.shift(); r.last = 'karn'; return; }
      x = Math.max(5, x * 0.25); kind = 'amb';
    }
    if (x > r.rto * r.back) { r.spur++; kind = kind === 'ok' ? 'spur' : kind; }
    if (!r.n) { r.srtt = x; r.rv = x / 2; } else { r.rv = 0.75 * r.rv + 0.25 * Math.abs(r.srtt - x); r.srtt = 0.875 * r.srtt + 0.125 * x; }
    r.n++; r.back = 1; r.rto = Math.max(200, r.srtt + Math.max(1, 4 * r.rv));
    r.s.push({ x, kind, rto: r.rto, srtt: r.srtt }); if (r.s.length > 60) r.s.shift(); r.last = kind;
  }

  // ---------- step 5: Nagle vs delayed ACK ----------
  function nagleSim(n) {
    const h = n.rtt / 2, DA = 40, ev = []; let done;
    if (n.pat === 'w') { ev.push(['r', 0, h, 'request 150 B']); ev.push(['l', h + 1, n.rtt + 1, 'response + ACK']); done = n.rtt + 1; }
    else if (!n.nagle) { ev.push(['r', 0, h, 'header 100 B']); ev.push(['r', 0.6, h + 0.6, 'body 50 B']); ev.push(['l', h + 1.6, n.rtt + 1.6, 'response + ACK']); done = n.rtt + 1.6; }
    else {
      const ackAt = h + (n.dack ? DA : 0);
      ev.push(['r', 0, h, 'header 100 B']); ev.push(['l', ackAt, ackAt + h, 'ACK']);
      if (n.dack) ev.push(['timer', h, ackAt, 'delayed-ACK timer 40 ms']);
      ev.push(['hold', 0, ackAt + h, 'Nagle holds the 50 B body']);
      const s2 = ackAt + h; ev.push(['r', s2, s2 + h, 'body 50 B']); ev.push(['l', s2 + h + 1, s2 + 2 * h + 1, 'response + ACK']); done = s2 + 2 * h + 1;
    }
    return { ev, done };
  }

  // ---------- step 6: SYN floods and SYN cookies ----------
  const BL = 16, HALF = 26;
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
  const synInit = () => ({ rate: 0, cookies: false, bl: [], t: 0, ok: 0, fail: 0, ck: null, fl: [], on: true, pend: [] });
  function cookie(tuple, t, mssIdx) {
    const tt = (t >> 2) & 31, hash = fnv('s3cr3t|' + tuple + '|' + tt) & 0xffffff;
    return { tt, mssIdx, hash, isn: u32((tt << 27) | (mssIdx << 24) | hash) };
  }
  function synTick(s) {
    s.t++;
    s.bl = s.bl.filter(e => s.t - e.t < HALF);
    for (let k = 0; k < s.rate; k++) { if (s.bl.length < BL) s.bl.push({ who: 'atk', t: s.t }); else if (!s.cookies) { /* dropped */ } }
    if (s.t % 3 === 0) {
      const tuple = `198.51.100.${20 + (s.t % 200)}:${32768 + (s.t * 7919) % 28000}`;
      if (s.bl.length < BL) { s.bl.push({ who: 'ok', t: s.t, tuple }); s.pend.push({ at: s.t + 2, tuple, mode: 'q' }); s.fl.push({ ok: true, t0: performance.now() }); }
      else if (s.cookies) { const c = cookie(tuple, s.t, 3); s.ck = { ...c, tuple, t: s.t }; s.pend.push({ at: s.t + 2, tuple, mode: 'c', c }); s.fl.push({ ok: true, ck: true, t0: performance.now() }); }
      else { s.fail++; s.fl.push({ ok: false, t0: performance.now() }); }
    }
    s.pend = s.pend.filter(p => { if (p.at > s.t) return true; if (p.mode === 'q') { const i = s.bl.findIndex(e => e.tuple === p.tuple); if (i >= 0) s.bl.splice(i, 1); s.ok++; } else { const chk = cookie(p.tuple, p.c ? s.t - 2 : s.t, 3); if (chk.isn === p.c.isn || cookie(p.tuple, s.t, 3).isn === p.c.isn) s.ok++; else s.fail++; } return false; });
  }

  // ---------- step 7: why TIME_WAIT ----------
  const TWS = {
    ack: [
      ['r', 'FIN', 'client closes first'], ['l', 'ACK', ''], ['l', 'FIN', 'server closes'], ['r', 'ACK', 'final ACK… lost!', 'lost'],
      ['l', 'FIN', 'timeout: resend', 'rtx'], ['r', '?', ''],
    ],
    old: [
      ['r', 'seq 1001: "PAY $10"', 'old connection sends data', 'slow'], ['r', 'FIN / ACK …', 'old connection closes'], ['r', 'SYN', 'NEW connection, same 4-tuple'], ['l', 'SYN-ACK', ''], ['r', 'ACK', ''], ['x', 'old "PAY $10" arrives', '', 'late'],
    ],
  };

  Course.register({
    id: 'tcpdeep',
    state: () => ({
      hs: { isn: [rand32(), rand32()], i: 0, msg: 'GET / HTTP/1.1', rel: false },
      fsm: fsmInit(),
      fl: flowInit(),
      rt: rtoInit(),
      ng: { nagle: true, dack: true, pat: 'wwr', rtt: 20 },
      sf: synInit(),
      tw: { sc: 'ack', on: true, i: 0 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The handshake, with real numbers', tag: 'Play',
        body: `<p>TCP numbers every <b>byte</b>. Each side picks a random 32-bit <b>initial sequence number</b> (ISN), and the handshake is how they swap them. An <b>ACK number</b> means "I have every byte before this one; send this next". SYN and FIN each use up one number.</p>
               <p>Step through. Then start a new connection and watch the ISNs change.</p>`,
        note: ['Why random?', 'Predictable ISNs let an attacker forge packets into a connection without seeing it. Kevin Mitnick\'s 1994 attack on Tsutomu Shimomura\'s machines used exactly this. RFC 6528 now asks for a keyed hash plus a clock. Basics: ' + cc('tcp', 'TCP: reliable delivery') + '.'],
        scene(api) {
          const st = api.st, h = st.hs;
          const draw = () => {
            const segs = hsSegs(h), cx = 150, sx = 540, y0 = 78, dy = 50, x = h.isn[0], y = h.isn[1];
            const show = (v, base) => v == null ? '–' : h.rel ? String(u32(v - base)) : String(v);
            const [cs, ss] = hsState(h.i);
            let s = R(cx - 80, 14, 160, 44, 'dark', 10) + T(cx, 34, 'client ' + CIP, 'nb-wb', 'middle', 'style="font-size:12px"') + T(cx, 50, 'ISN x = ' + (h.rel ? 0 : x), 'nb-w', 'middle', 'style="font-size:10px"');
            s += R(sx - 80, 14, 160, 44, 'dark', 10) + T(sx, 34, 'server ' + SIP + ':80', 'nb-wb', 'middle', 'style="font-size:12px"') + T(sx, 50, h.i >= 1 ? 'ISN y = ' + (h.rel ? 0 : y) : 'ISN y = ?', 'nb-w', 'middle', 'style="font-size:10px"');
            s += L(cx, 60, cx, y0 + 6 * dy, 'fat', 'style="stroke:var(--line)"') + L(sx, 60, sx, y0 + 6 * dy, 'fat', 'style="stroke:var(--line)"');
            segs.forEach((g, i) => {
              if (i > h.i) return;
              const ya = y0 + i * dy, yb = ya + dy - 14, r = g.d === 'r', cur = i === h.i;
              s += arrow(r ? cx + 4 : sx - 4, ya, r ? sx - 8 : cx + 8, yb, cur ? 'on' : 'acc', cur ? 'nb-aro' : 'nb-ara');
              const mx = (cx + sx) / 2, my = (ya + yb) / 2;
              const lab = `${g.f}  seq=${show(g.seq, r ? x : y)}${g.ack != null ? '  ack=' + show(g.ack, r ? y : x) : ''}${g.len ? '  len=' + g.len : ''}`;
              const w = lab.length * 6.6 + 16;
              s += R(mx - w / 2, my - 22, w, 18, cur ? 'on' : 'alt', 9) + T(mx, my - 9, esc(lab), 'nb-m', 'middle', 'style="font-size:10.5px"');
            });
            s += T(cx - 92, y0 + 6 * dy + 26, '', 'nb-s');
            const g = segs[h.i];
            s += R(16, y0 + 6 * dy + 4, 658, 46, 'alt', 10) + T(30, y0 + 6 * dy + 23, `${h.i + 1}/6 · client ${cs} · server ${ss}`, 'nb-b', 'start', 'style="font-size:12px"') + T(30, y0 + 6 * dy + 41, esc(g.why), 'nb-t', 'start', 'style="font-size:11.5px;font-weight:500"');
            api.svg(SVG(W, y0 + 6 * dy + 56, s));
          };
          const o = over(api, `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Next segment ▶</button><button class="sbtn" data-a="new">🎲 New connection</button><button class="sbtn ${h.rel ? 'pri' : ''}" data-a="rel">Relative numbers</button>`);
          onBtn(o, (b, d) => {
            if (d.a === 'n') h.i = Math.min(5, h.i + 1); if (d.a === 'b') h.i = Math.max(0, h.i - 1);
            if (d.a === 'new') { h.isn = [rand32(), rand32()]; h.i = 0; api.toast('Fresh random ISNs, from crypto.getRandomValues'); }
            if (d.a === 'rel') { h.rel = !h.rel; b.classList.toggle('pri', h.rel); if (h.rel) api.toast('Wireshark shows relative numbers by default: ISN = 0'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const h = st.hs, segs = hsSegs(h).slice(0, h.i + 1); return code('$ sudo tcpdump -S -n port 80', segs.map((g, i) => { const r = g.d === 'r', src = r ? CIP + '.51234' : SIP + '.80', dst = r ? SIP + '.80' : CIP + '.51234', fl = { SYN: 'S', 'SYN, ACK': 'S.', ACK: '.', 'PSH, ACK': 'P.' }[g.f]; return [`IP ${src} > ${dst}: Flags [${fl}], seq ${g.len ? g.seq + ':' + u32(g.seq + g.len) : g.seq}${g.ack != null ? ', ack ' + g.ack : ''}, win ${i < 2 ? (r ? 64240 : 65160) : (r ? 502 : 509)}${i < 2 ? ', options [mss 1460,sackOK,TS,nop,wscale 7]' : ''}, length ${g.len}`, 'txt']; }).concat([['', 'txt'], ['# -S prints absolute sequence numbers', 'sh']]), [h.i]); },
        panel: st => { const h = st.hs, [cs, ss] = hsState(h.i), L = new TextEncoder().encode(h.msg + '\r\n\r\n').length; return { title: 'Sequence space', rows: [{ k: 'Client ISN x', v: h.isn[0] }, { k: 'Server ISN y', v: h.i >= 1 ? h.isn[1] : '?' }, { k: 'Client state', v: cs, hl: true }, { k: 'Server state', v: ss }, { k: 'Request bytes', sub: 'numbered x+1 …', v: L }], foot: 'Numbers wrap around at 2³² = 4,294,967,296. At 100 Gbit/s that takes about 0.3 s, which is why TCP timestamps (PAWS) exist.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The state machine', tag: 'Play',
        body: `<p>Every TCP socket is in one of <b>11 states</b>. Events move it along: an app call (<b>connect, listen, close</b>) or an arriving segment (<b>SYN, ACK, FIN</b>). You have seen these names in <code>ss</code>. Drive both ends (C = client, S = server). Click any state to read about it.</p>
               <p>Try: listen, connect, then have each side close. Then try closing both at once.</p>`,
        note: ['Who gets TIME_WAIT?', 'Whoever closes <b>first</b> (the active closer) ends in TIME_WAIT. The side that closes second passes through CLOSE_WAIT and LAST_ACK. Simultaneous close (both FINs cross) goes through the rare CLOSING state.'],
        scene(api) {
          const st = api.st, m = st.fsm, ly = layer(api, W, 420);
          const edge = t => { const a = SN[t[0]], b = SN[t[2]]; return [a, b]; };
          const stat = () => {
            let s = '';
            TR.forEach(t => { if (t[1] === 'close' && (t[0] === 'SYN_SENT' || t[0] === 'LISTEN')) return; const [a, b] = edge(t); s += L(a[0], a[1], b[0], b[1], 'thin', 'style="stroke:var(--ink3);opacity:.45"'); });
            Object.entries(SN).forEach(([n, [x, y]]) => { s += `<g data-id="${n}">` + R(x - 62, y - 13, 124, 26, m.sel === n ? 'acc' : 'alt', 13) + T(x, y + 4, n, 'nb-m', 'middle', 'style="font-size:10.5px"') + '</g>'; });
            return s;
          };
          const dyn = now => {
            let d = '';
            if (m.last) { const [a, b] = edge(m.last.tr); d += `<line class="nb-l on" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke-width:3.5;opacity:.8"/>`; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, lab = (m.last.tr[1].match(/^[a-z]/) ? m.last.tr[1] + '()' : 'rcv ' + m.last.tr[1]) + (m.last.tr[3] ? ' / send ' + m.last.tr[3] : ''); d += R(mx - lab.length * 3.4 - 6, my - 10, lab.length * 6.8 + 12, 18, 'hot', 9) + T(mx, my + 3, lab, 'nb-w', 'middle', 'style="font-size:10px"'); }
            const badge = (side, dx) => { const [x, y] = SN[m[side]]; return R(x + dx - 11, y - 9, 22, 18, side === 'c' ? 'full' : 'dark', 9) + T(x + dx, y + 4, side === 'c' ? 'C' : 'S', 'nb-w', 'middle', 'style="font-size:10.5px"'); };
            d += badge('c', -76) + badge('s', 76);
            if (m.c === 'TIME_WAIT' || m.s === 'TIME_WAIT') { const left = Math.max(0, 4 - (now - m.tw) / 1000); d += T(SN.TIME_WAIT[0] + 92, SN.TIME_WAIT[1] + 4, `2×MSL: ${left.toFixed(1)} s (60 s real)`, 'nb-s', 'start', 'style="font-size:10px"'); if (left <= 0) { if (m.c === 'TIME_WAIT') fsmApply(m, 'c', 'timeout'); if (m.s === 'TIME_WAIT') fsmApply(m, 's', 'timeout'); api.refresh(); } }
            // segments in flight between the two badges' states
            m.q.forEach((g, i) => { const tt = m.manual ? 0.5 : clamp((now - g.t0) / 900, 0, 1); const x = g.to === 's' ? 30 + 70 * tt : 100 - 70 * tt; d += R(574, 396 - i * 22 - 6, 100, 18, g.seg === 'FIN' || g.seg === 'RST' ? 'bad' : 'hot', 9) + T(624, 396 - i * 22 + 7, (g.to === 's' ? 'C→S ' : 'S→C ') + g.seg, 'nb-w', 'middle', 'style="font-size:10px"'); });
            if (m.q.length) d += T(624, 396 - m.q.length * 22 + 6, 'in flight', 'nb-s', 'middle', 'style="font-size:9.5px"');
            m.log.slice(-3).forEach((l, i, a) => d += T(16, 410 - (a.length - 1 - i) * 15, esc(l), 'nb-s', 'start', `style="font-size:10px;${i === a.length - 1 ? 'fill:var(--ink);font-weight:700' : ''}"`));
            if (!m.manual && m.q.length && now - m.q[0].t0 > 900) { const g = m.q.shift(); fsmApply(m, g.to, g.seg); api.refresh(); }
            return d;
          };
          ly.full(stat(), ''); anim(api, now => ly.dyn(dyn(now)));
          onId(api, id => { m.sel = id; ly.full(stat(), ''); api.refresh(); });
          const o = over(api, `<button class="sbtn" data-e="s:listen">S: listen()</button><button class="sbtn" data-e="c:connect">C: connect()</button><button class="sbtn" data-e="c:close">C: close()</button><button class="sbtn" data-e="s:close">S: close()</button><button class="sbtn ${m.manual ? 'pri' : ''}" data-a="man">Hold</button><button class="sbtn" data-a="rst">Reset</button>`);
          onBtn(o, (b, d) => {
            if (d.e) { const [side, ev] = d.e.split(':'); if (!fsmApply(m, side, ev)) api.toast(`${side === 'c' ? 'Client' : 'Server'} in ${m[side]} can't ${ev}() now`); else if (ev === 'close' && m.c === 'FIN_WAIT_1' && m.s === 'FIN_WAIT_1') api.toast('Both FINs are crossing: simultaneous close'); }
            if (d.a === 'man') { m.manual = !m.manual; b.classList.toggle('pri', m.manual); b.textContent = m.manual ? 'Deliver ▶' : 'Hold'; if (!m.manual) m.q.forEach((g, i) => g.t0 = performance.now() + i * 300); }
            if (d.a === 'rst') { Object.assign(m, fsmInit(), { sel: m.sel, manual: m.manual }); m.log = ['reset: both sockets CLOSED']; }
            api.refresh();
          });
        },
        code: st => { const m = st.fsm, rows = TR.filter(t => !(t[1] === 'close' && (t[0] === 'SYN_SENT' || t[0] === 'LISTEN'))); const idx = m.last ? rows.indexOf(m.last.tr) : -1; return code('Transition table (RFC 9293, abridged)', ['state       + event   → new state   send', ...rows.map(t => `${t[0].padEnd(11)} + ${t[1].padEnd(7)} → ${t[2].padEnd(11)} ${t[3] || ''}`)], idx >= 0 ? [idx + 1] : [], 'txt'); },
        panel: st => ({ title: st.fsm.sel, rows: [{ k: 'Client', v: st.fsm.c, hl: st.fsm.c === st.fsm.sel }, { k: 'Server', v: st.fsm.s, hl: st.fsm.s === st.fsm.sel }, { k: 'In flight', v: st.fsm.q.map(g => g.seg).join(', ') || 'nothing' }], foot: SDESC[st.fsm.sel] + ' <br>Count them on a live machine: <code>ss -tan | awk \'{print $1}\' | sort | uniq -c</code>' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Sliding window and flow control', tag: 'Play',
        body: `<p>Every ACK also carries a <b>receive window</b>: how much free space is left in the receiver's buffer. The sender may have at most that many unacknowledged bytes out. A slow app fills the buffer, the window shrinks to <b>zero</b>, and the sender stops. This is <b>flow control</b>: protecting the receiver, not the network.</p>
               <p>Slow the app down. Then lose the window update.</p>`,
        note: ['Zero-window probes', 'If the "window open again" update is lost, both sides would wait forever. So a stalled sender runs a <b>persist timer</b> and sends tiny probes, backing off exponentially, until a reply shows space. Congestion control (the network\'s limit) is a separate window: ' + nl('congestion', 'TCP Congestion Control') + '.'],
        scene(api) {
          const st = api.st, f = st.fl; let last = 0;
          const draw = now => {
            if (f.on && now - last > 260) { last = now; flowTick(f); api.refresh(); }
            const ph = f.on ? clamp((now - last) / 260, 0, 1) : 0;
            let s = T(20, 22, 'sender\'s byte stream (one cell = one segment)', 'nb-s', 'start');
            const first = Math.max(0, f.una - 5), cw = 28, x0 = 20, y0 = 32;
            for (let i = 0; i < 23; i++) {
              const n = first + i, x = x0 + i * cw;
              const cls = n < f.una ? 'grey' : n < f.next ? 'hot' : n < f.una + f.rwnd ? 'acc' : 'alt';
              s += R(x, y0, cw - 3, 26, cls, 4) + T(x + (cw - 3) / 2, y0 + 17, n, cls === 'grey' || cls === 'hot' ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:9.5px"');
            }
            const wx0 = x0 + (f.una - first) * cw, wx1 = wx0 + f.rwnd * cw - 3;
            s += P(`M${wx0} ${y0 + 34} v6 H${Math.max(wx0 + 2, wx1)} v-6`, 'acc') + T((wx0 + Math.max(wx0, wx1)) / 2, y0 + 54, `window = ${f.rwnd}`, 'nb-b', 'middle', 'style="font-size:11.5px;fill:var(--accent)"');
            s += T(x0, y0 + 74, 'grey = ACKed · orange = sent, not ACKed · teal = may send now · white = must wait', 'nb-s', 'start', 'style="font-size:9.5px"');
            // the wire
            const wy = 172, sx = 120, rx = 470;
            s += R(20, wy - 26, 100, 52, 'dark', 9) + T(70, wy - 2, 'sender', 'nb-wb', 'middle', 'style="font-size:12px"') + T(70, wy + 14, `next ${f.next}`, 'nb-w', 'middle', 'style="font-size:10px"');
            s += L(sx, wy - 10, rx, wy - 10, 'thin') + L(sx, wy + 10, rx, wy + 10, 'thin');
            f.net.forEach(p => {
              const tt = clamp((f.t - p.sent + ph) / FD, 0, 1);
              if (p.k === 'data') { const x = sx + (rx - sx) * tt; s += R(x - 9, wy - 18, 18, 16, 'hot', 3) + T(x, wy - 6, p.seq, 'nb-w', 'middle', 'style="font-size:8.5px"'); }
              else if (p.k === 'probe') { const x = sx + (rx - sx) * tt; s += R(x - 20, wy - 18, 40, 16, 'bad', 3) + T(x, wy - 6, 'probe', 'nb-w', 'middle', 'style="font-size:8.5px"'); }
              else { const x = rx - (rx - sx) * tt, lab = 'win ' + p.win; s += R(x - 22, wy + 3, 44, 15, p.win === 0 ? 'bad' : p.upd ? 'good' : 'full', 3) + T(x, wy + 14, lab, 'nb-w', 'middle', 'style="font-size:8.5px"'); }
            });
            // receiver buffer
            s += R(rx, wy - 46, 100, 92, '', 9) + T(rx + 50, wy - 52, 'receive buffer', 'nb-s', 'middle');
            for (let i = 0; i < FB; i++) { const col = i % 4, row = Math.floor(i / 4); s += R(rx + 8 + col * 22, wy - 38 + (2 - row) * 26, 18, 22, i < f.buf ? 'hot' : 'alt', 3); }
            s += L(rx + 100, wy, 590, wy, 'on', 'marker-end="url(#nb-aro)"');
            s += R(594, wy - 26, 80, 52, 'dark', 9) + T(634, wy - 2, 'app', 'nb-wb', 'middle', 'style="font-size:12px"') + T(634, wy + 14, `reads ${f.rate}/tick`, 'nb-w', 'middle', 'style="font-size:9.5px"');
            // history
            const gx = 50, gy = 256, gw = 620, gh = 84;
            s += R(gx, gy, gw, gh, '', 6) + T(gx - 6, gy + 4, FB, 'nb-s', 'end') + T(gx - 6, gy + gh + 4, 0, 'nb-s', 'end') + T(gx, gy - 6, 'advertised window over time', 'nb-s', 'start');
            if (f.hist.length > 1) s += `<polyline points="${f.hist.map((v, i) => `${(gx + i * gw / 89).toFixed(1)},${(gy + gh - v / FB * gh).toFixed(1)}`).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
            s += R(20, 356, 650, 34, f.rwnd === 0 ? 'badsoft' : 'alt', 8) + T(34, 378, esc(f.ev || 'sending'), 'nb-m', 'start');
            api.svg(SVG(W, 398, s));
          };
          anim(api, draw);
          const o = over(api, sm('fl-r', 'app reads/tick', 0, 2, f.rate, 0.25) + `<button class="sbtn ${f.lose ? 'pri' : ''}" data-a="lose">Lose window updates</button><button class="sbtn" data-a="p">${f.on ? '❚❚' : '▶'}</button><button class="sbtn" data-a="x">Reset</button>`);
          bind(o, 'fl-r', v => { f.rate = v; if (v === 0) api.toast('The app stopped reading: watch the window close'); });
          onBtn(o, (b, d) => { if (d.a === 'lose') { f.lose = !f.lose; b.classList.toggle('pri', f.lose); } if (d.a === 'p') { f.on = !f.on; b.textContent = f.on ? '❚❚' : '▶'; } if (d.a === 'x') { const r = f.rate, lo = f.lose; Object.assign(f, flowInit(), { rate: r, lose: lo }); } api.refresh(); });
        },
        code: st => { const f = st.fl; return code('What tcpdump shows', [['$ sudo tcpdump -n host 203.0.113.10', 'sh'], ['… > 192.0.2.10.51234: Flags [.], ack 88001, win 4096', 'txt'], ['… > 192.0.2.10.51234: Flags [.], ack 92097, win 0      <- full', 'txt'], ['192.0.2.10.51234 > …: Flags [.], seq 92097:92098, length 1  <- probe', 'txt'], ['… > 192.0.2.10.51234: Flags [.], ack 92097, win 0', 'txt'], ['… > 192.0.2.10.51234: Flags [.], ack 92097, win 32768  <- update', 'txt'], '', '// sender rule', 'usable = una + rwnd - next;', 'if (usable > 0) send(next++);', 'else if (rwnd == 0 && next == una) persist_timer();  // probe, back off ×2'], f.rwnd === 0 ? [2, 3, 10] : [8, 9]); },
        panel: st => { const f = st.fl; return { title: 'Flow control', rows: [{ k: 'Advertised window', v: f.rwnd, hl: true }, { k: 'In flight', v: f.next - f.una }, { k: 'Receive buffer', v: f.buf + ' / ' + FB }, { k: 'Window updates sent', v: f.upd }, { k: '…of which lost', v: f.lostUpd }, { k: 'Zero-window probes', v: f.probes }], foot: 'The receiver only re-opens the window once half the buffer is free, to avoid "silly window syndrome" (dribbling tiny segments). The real window field is 16 bits, scaled by the wscale option up to 1 GB.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'How long to wait: the RTO', tag: 'Play',
        body: `<p>If no ACK comes, TCP resends after the <b>retransmission timeout</b>. Too short and it resends packets that were only slow; too long and a real loss stalls everything. So TCP measures each round trip and keeps a smoothed average (<b>SRTT</b>) and its variation (<b>RTTVAR</b>): RTO = SRTT + 4 × RTTVAR.</p>
               <p>Add jitter, spikes and losses.</p>`,
        note: ['Karn\'s algorithm (1987)', 'When a retransmitted segment is ACKed, was it the original or the copy? Nobody knows, so Phil Karn\'s rule says: take no RTT sample from it, and keep the doubled (backed-off) timer until a clean sample arrives. Turn it off to see the estimate collapse.'],
        scene(api) {
          const st = api.st, r = st.rt; let last = 0;
          const draw = now => {
            if (r.on && now - last > 420) { last = now; rtoTick(r); api.refresh(); }
            const gx = 56, gy = 44, gw = 610, gh = 280, ymax = Math.max(400, ...r.s.map(p => Math.min(p.rto || 0, 1600) + 40), ...r.s.map(p => p.x + 40));
            const X = i => gx + i * gw / 59, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh;
            let s = R(gx, gy, gw, gh, '', 6);
            const step = ymax > 1000 ? 400 : ymax > 600 ? 200 : 100;
            for (let v = 0; v <= ymax; v += step) s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v, 'nb-s', 'end');
            s += T(gx, 22, 'round-trip samples (ms) · teal = SRTT · red = RTO', 'nb-b', 'start', 'style="font-size:12.5px"');
            const pts = r.s.map((p, i) => [X(i), p]);
            const sr = pts.filter(([, p]) => p.srtt).map(([x, p]) => `${x.toFixed(1)},${Y(p.srtt).toFixed(1)}`);
            if (sr.length > 1) s += `<polyline points="${sr.join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:3"/>`;
            const ro = pts.map(([x, p]) => `${x.toFixed(1)},${Y(p.rto).toFixed(1)}`);
            if (ro.length > 1) s += `<polyline points="${ro.join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2;stroke-dasharray:5 4"/>`;
            pts.forEach(([x, p]) => {
              if (p.kind === 'rto') s += T(x, Y(p.rto) - 6, '⏱', 'nb-b', 'middle', 'style="font-size:12px"') + T(x, Y(p.rto) - 20, '×' + Math.round(p.rto / (r.rto || 1)), 'nb-s', 'middle', 'style="font-size:9px"');
              else s += `<circle cx="${x.toFixed(1)}" cy="${Y(p.x).toFixed(1)}" r="4" style="fill:${p.kind === 'spur' ? 'var(--bad)' : p.kind === 'skip' ? 'none' : p.kind === 'amb' ? 'var(--on)' : 'var(--ink2)'};stroke:${p.kind === 'skip' ? 'var(--ink3)' : 'none'};stroke-width:1.5"/>`;
            });
            s += T(gx, gy + gh + 18, 'grey = sample · red = later than RTO (spurious resend) · ⏱ = timeout, ×2 · hollow = skipped (Karn) · orange = ambiguous', 'nb-s', 'start', 'style="font-size:9px"');
            s += R(gx, gy + gh + 28, gw, 34, 'dark', 8) + T(gx + 12, gy + gh + 50, `SRTT ${r.srtt.toFixed(0)} · RTTVAR ${r.rv.toFixed(0)} · RTO = max(200, ${r.srtt.toFixed(0)} + 4×${r.rv.toFixed(0)}) = ${r.rto.toFixed(0)} ms${r.back > 1 ? ' · backed off ×' + r.back : ''}`, 'nb-w', 'start', 'style="font-size:11.5px"');
            api.svg(SVG(W, 400, s));
          };
          anim(api, draw);
          const o = over(api, sm('rt-j', 'jitter', 0, 80, r.jit, 5) + `<button class="sbtn" data-a="spike">Spike</button><button class="sbtn" data-a="route">${r.base === 100 ? 'Long route' : 'Short route'}</button><button class="sbtn" data-a="lose">Lose one</button><button class="sbtn ${r.karn ? 'pri' : ''}" data-a="karn">Karn</button>`);
          bind(o, 'rt-j', v => { r.jit = v; });
          onBtn(o, (b, d) => {
            if (d.a === 'spike') r.spike = 6;
            if (d.a === 'route') { r.base = r.base === 100 ? 250 : 100; b.textContent = r.base === 100 ? 'Long route' : 'Short route'; }
            if (d.a === 'lose') r.lose = 1;
            if (d.a === 'karn') { r.karn = !r.karn; b.classList.toggle('pri', r.karn); }
            api.refresh();
          });
        },
        code: st => { const r = st.rt; return code('RFC 6298; Linux floors the variance term at 200 ms (ms)', ['def on_rtt_sample(R):              # only for un-retransmitted segments', '    if first_sample:', '        srtt, rttvar = R, R / 2', '    else:', '        rttvar = 3/4 * rttvar + 1/4 * abs(srtt - R)', '        srtt   = 7/8 * srtt   + 1/8 * R', '    rto = max(200, srtt + 4 * rttvar)   # RFC says ≥ 1000; Linux 200', '', 'def on_timeout():', '    rto = min(rto * 2, 120000)          # exponential backoff', '    retransmit(oldest_unacked)', '', `# now: srtt=${r.srtt.toFixed(1)}  rttvar=${r.rv.toFixed(1)}  rto=${r.rto.toFixed(0)}`], r.last === 'timeout' ? [9, 10] : r.last === 'karn' ? [0] : [4, 5, 6], 'py'); },
        panel: st => { const r = st.rt; return { title: 'Estimator', rows: [{ k: 'SRTT', sub: 'gain 1/8', v: r.srtt.toFixed(0) + ' ms' }, { k: 'RTTVAR', sub: 'gain 1/4', v: r.rv.toFixed(0) + ' ms' }, { k: 'RTO', v: (r.rto * r.back).toFixed(0) + ' ms', hl: true }, { k: 'Spurious resends', v: r.spur }, { k: 'Karn\'s rule', v: r.karn ? 'on' : 'off' }], foot: 'Van Jacobson added the variance term in 1988; before that the timer was a fixed multiple (2×) of the average, and fired constantly whenever delay jittered. See it on your machine: <code>ss -ti</code> prints <code>rto:204 rtt:3.1/1.5</code>.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Nagle meets delayed ACK', tag: 'Play',
        body: `<p><b>Nagle's algorithm</b> (1984): while data is unacknowledged, hold back small writes and bundle them. <b>Delayed ACK</b>: wait up to 40 ms before ACKing, hoping to piggyback the ACK on a reply. Each is sensible. Together, a <b>write-write-read</b> pattern stalls: the sender waits for an ACK the receiver is deliberately delaying.</p>
               <p>Toggle each one and the write pattern.</p>`,
        note: ['The fix', 'Send the whole request in <b>one write</b> (or <code>writev</code>), or set <b>TCP_NODELAY</b> to disable Nagle. Most RPC frameworks, browsers and databases set TCP_NODELAY by default. Linux\'s minimum delayed-ACK timer is 40 ms; Windows has used 200 ms.'],
        scene(api) {
          const st = api.st, n = st.ng;
          const draw = () => {
            const sim = nagleSim(n), cx = 180, sx = 520, y0 = 70, tmax = Math.max(130, sim.done + 10), sc = 300 / tmax, Y = t => y0 + t * sc;
            let s = R(cx - 80, 16, 160, 40, 'dark', 9) + T(cx, 41, 'client', 'nb-wb', 'middle', 'style="font-size:12.5px"') + R(sx - 80, 16, 160, 40, 'dark', 9) + T(sx, 41, 'server', 'nb-wb', 'middle', 'style="font-size:12.5px"');
            s += L(cx, 58, cx, y0 + 310, 'fat', 'style="stroke:var(--line)"') + L(sx, 58, sx, y0 + 310, 'fat', 'style="stroke:var(--line)"');
            for (let t = 0; t <= tmax; t += tmax > 200 ? 50 : 20) s += T(cx - 92, Y(t) + 4, t + ' ms', 'nb-s', 'end', 'style="font-size:9.5px"') + L(cx - 86, Y(t), cx - 80, Y(t), 'thin');
            sim.ev.forEach(e => {
              if (e[0] === 'timer') s += R(sx + 8, Y(e[1]), 12, (e[2] - e[1]) * sc, 'badsoft', 4) + T(sx + 26, Y((e[1] + e[2]) / 2) + 4, e[3], 'nb-s', 'start', 'style="fill:var(--bad);font-size:10px"');
              else if (e[0] === 'hold') s += R(cx - 20, Y(e[1]) + 4, 12, (e[2] - e[1]) * sc - 4, 'badsoft', 4) + T(cx - 26, Y((e[1] + e[2]) / 2) + 4, e[3], 'nb-s', 'end', 'style="fill:var(--bad);font-size:10px"');
              else { const r = e[0] === 'r'; s += arrow(r ? cx + 2 : sx - 2, Y(e[1]), r ? sx - 6 : cx + 6, Y(e[2]), /response/.test(e[3]) ? 'good' : r ? 'acc' : 'on', 'nb-ara'); const mx = (cx + sx) / 2 + (r ? -40 : 40), my = Y((e[1] + e[2]) / 2); s += R(mx - e[3].length * 3.3 - 6, my - 17, e[3].length * 6.6 + 12, 16, 'alt', 8) + T(mx, my - 5, e[3], 'nb-s', 'middle', 'style="font-size:10px;fill:var(--ink)"'); }
            });
            s += L(cx - 30, Y(sim.done), sx + 30, Y(sim.done), 'dash') + T(sx + 34, Y(sim.done) + 4, `done: ${sim.done.toFixed(0)} ms`, 'nb-b', 'start', 'style="font-size:12px"');
            api.svg(SVG(W, 400, s));
          };
          const o = over(api, `<button class="sbtn ${n.nagle ? 'pri' : ''}" data-a="nagle">Nagle ${n.nagle ? 'ON' : 'OFF'}</button><button class="sbtn ${n.dack ? 'pri' : ''}" data-a="dack">Delayed ACK ${n.dack ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="pat">${n.pat === 'w' ? 'One write' : 'Write, write, read'}</button>` + sm('ng-r', 'RTT ms', 2, 100, n.rtt, 2));
          bind(o, 'ng-r', v => { n.rtt = v; draw(); api.refresh(); });
          onBtn(o, (b, d) => {
            if (d.a === 'nagle') { n.nagle = !n.nagle; b.classList.toggle('pri', n.nagle); b.textContent = 'Nagle ' + (n.nagle ? 'ON' : 'OFF'); }
            if (d.a === 'dack') { n.dack = !n.dack; b.classList.toggle('pri', n.dack); b.textContent = 'Delayed ACK ' + (n.dack ? 'ON' : 'OFF'); }
            if (d.a === 'pat') { n.pat = n.pat === 'w' ? 'wwr' : 'w'; b.textContent = n.pat === 'w' ? 'One write' : 'Write, write, read'; }
            draw(); api.refresh();
            if (n.nagle && n.dack && n.pat === 'wwr') api.toast('+40 ms on every request, on a fast LAN');
          });
          draw();
        },
        code: st => { const n = st.ng; return code('Client code (C)', ['int one = 1;', n.nagle ? '// Nagle on (the default)' : 'setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);', '', n.pat === 'w' ? '// one write: header and body together' : 'write(fd, header, 100);   // goes out at once', n.pat === 'w' ? 'struct iovec v[2] = {{header, 100}, {body, 50}};' : 'write(fd, body, 50);      // small + unACKed data → Nagle holds it', n.pat === 'w' ? 'writev(fd, v, 2);' : '', 'read(fd, reply, sizeof reply);', '', '// server side (Linux): ACK right away this time', n.dack ? '// (default: delayed ACK, up to 40 ms)' : 'setsockopt(fd, IPPROTO_TCP, TCP_QUICKACK, &one, sizeof one);'], n.pat === 'wwr' && n.nagle ? [4] : n.pat === 'w' ? [5] : [1]); },
        panel: st => { const n = st.ng, sim = nagleSim(n); return { title: 'One request', rows: [{ k: 'Latency', v: sim.done.toFixed(0) + ' ms', hl: true }, { k: 'Network RTT', v: n.rtt + ' ms' }, { k: 'Wasted waiting', v: Math.max(0, sim.done - n.rtt - 1).toFixed(0) + ' ms' }, { k: 'Segments', v: sim.ev.filter(e => e[0] === 'r' || e[0] === 'l').length }], foot: 'Nagle still helps a byte-at-a-time stream like a slow SSH typist: instead of 41 bytes of headers per keystroke, keystrokes are bundled while one is in flight.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'SYN floods and SYN cookies', tag: 'Deep dive',
        body: `<p>Each SYN makes a server store a <b>half-open</b> connection (SYN_RCVD) until the final ACK. Spoofed SYNs never send that ACK, so a flood fills the queue and real clients are turned away. <b>SYN cookies</b> store nothing: the server encodes the connection's details into its ISN and checks them when the ACK returns.</p>
               <p>Start the flood. Then turn cookies on.</p>`,
        note: ['History', 'SYN floods hit the ISP Panix in September 1996. Daniel J. Bernstein and Eric Schenk designed SYN cookies weeks later; Linux has them (<code>net.ipv4.tcp_syncookies=1</code>) and uses them only when the queue overflows, because a cookie can\'t encode every TCP option.'],
        scene(api) {
          const st = api.st, s = st.sf; let last = 0;
          const draw = now => {
            if (s.on && now - last > 220) { last = now; synTick(s); api.refresh(); }
            let g = T(20, 22, `SYN backlog (half-open connections): ${s.bl.length} / ${BL} slots · each expires after ${HALF} ticks of SYN-ACK retries`, 'nb-s', 'start', 'style="font-size:10.5px"');
            for (let i = 0; i < BL; i++) { const e = s.bl[i], x = 220 + (i % 8) * 44, y = 40 + Math.floor(i / 8) * 44; g += R(x, y, 38, 38, e ? (e.who === 'atk' ? 'bad' : 'full') : 'alt', 6); if (e) g += T(x + 19, y + 24, e.who === 'atk' ? '☠' : '✓', 'nb-w', 'middle'); }
            g += R(20, 40, 170, 82, 'badsoft', 10) + T(105, 66, 'attacker', 'nb-b', 'middle', 'style="font-size:12px"') + T(105, 86, `${s.rate} spoofed SYN/tick`, 'nb-s', 'middle') + T(105, 104, 'never answers SYN-ACK', 'nb-s', 'middle', 'style="font-size:9.5px"');
            g += R(20, 140, 170, 60, 'goodsoft', 10) + T(105, 164, 'real clients', 'nb-b', 'middle', 'style="font-size:12px"') + T(105, 184, '1 SYN every 3 ticks', 'nb-s', 'middle');
            g += R(586, 40, 88, 82, s.cookies ? 'acc' : 'alt', 10) + T(630, 70, 'server', 'nb-b', 'middle', 'style="font-size:12px"') + T(630, 90, 'cookies', 'nb-s', 'middle') + T(630, 106, s.cookies ? 'ON' : 'OFF', 'nb-b', 'middle', `style="font-size:12px;fill:${s.cookies ? 'var(--accent)' : 'var(--ink3)'}"`);
            s.fl = s.fl.filter(f => { const tt = (now - f.t0) / 700; if (tt > 1) return false; const x = 190 + 390 * tt, y = 170 - 60 * tt; g += C(x, y, 6, f.ok ? (f.ck ? 'on' : 'good') : 'bad'); if (!f.ok && tt > 0.5) g += T(x, y - 10, 'dropped', 'nb-s', 'middle', 'style="fill:var(--bad);font-size:9.5px"'); return true; });
            g += R(220, 140, 350, 60, s.fail > s.ok && s.rate ? 'badsoft' : 'alt', 10) + T(236, 164, `real clients connected: ${s.ok}`, 'nb-m', 'start') + T(236, 186, `turned away: ${s.fail}`, 'nb-m', 'start', s.fail ? 'style="fill:var(--bad)"' : '');
            // the cookie
            const cy = 226; g += T(20, cy, 'the SYN cookie (Bernstein\'s layout): the server\'s ISN carries the state', 'nb-b', 'start', 'style="font-size:12px"');
            if (s.ck) {
              const bits = s.ck.isn.toString(2).padStart(32, '0'), bx = 20, bw = 20.3;
              for (let i = 0; i < 32; i++) g += R(bx + i * bw, cy + 12, bw - 2, 26, i < 5 ? 'hot' : i < 8 ? 'full' : 'alt', 3) + T(bx + i * bw + (bw - 2) / 2, cy + 30, bits[i], i < 8 ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:11px"');
              g += T(bx + 2.5 * bw, cy + 54, `t mod 32 = ${s.ck.tt}`, 'nb-s', 'middle', 'style="font-size:9.5px"') + T(bx + 6.5 * bw, cy + 54, `MSS idx ${s.ck.mssIdx}`, 'nb-s', 'middle', 'style="font-size:9.5px"') + T(bx + 20 * bw, cy + 54, `24-bit hash(secret, ${s.ck.tuple} → ${SIP}:443, t) = 0x${s.ck.hash.toString(16).padStart(6, '0')}`, 'nb-s', 'middle', 'style="font-size:9.5px"');
              g += T(20, cy + 80, `ISN = ${s.ck.isn}. When the ACK returns with ack = ${u32(s.ck.isn + 1)}, the server recomputes the hash; a match proves the client got the SYN-ACK, so it is not spoofed.`, 'nb-s', 'start', 'style="font-size:9.8px;fill:var(--ink)"');
            } else g += T(20, cy + 34, s.cookies ? 'cookies are sent only when the backlog is full: raise the flood' : 'turn cookies on and flood the server to see one', 'nb-s', 'start', 'style="font-style:italic"');
            api.svg(SVG(W, 330, g));
          };
          anim(api, draw);
          const o = over(api, sm('sf-r', 'flood SYN/tick', 0, 8, s.rate) + `<button class="sbtn ${s.cookies ? 'pri' : ''}" data-a="ck">SYN cookies ${s.cookies ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="x">Reset counts</button>`);
          bind(o, 'sf-r', v => { s.rate = v; });
          onBtn(o, (b, d) => { if (d.a === 'ck') { s.cookies = !s.cookies; b.classList.toggle('pri', s.cookies); b.textContent = 'SYN cookies ' + (s.cookies ? 'ON' : 'OFF'); } if (d.a === 'x') { s.ok = 0; s.fail = 0; } api.refresh(); });
        },
        code: st => code('Defences on Linux', [['$ sysctl net.ipv4.tcp_syncookies          # 1 = when queue overflows', 'sh'], ['$ sysctl net.ipv4.tcp_max_syn_backlog     # half-open queue size', 'sh'], ['$ sysctl net.ipv4.tcp_synack_retries      # 5 ≈ 63 s before giving up', 'sh'], ['$ ss -tan state syn-recv | wc -l          # how many half-open now', 'sh'], ['$ nstat -az TcpExtSyncookiesSent TcpExtListenDrops', 'sh'], '', '// cookie check when the ACK arrives', 'isn = ack - 1;', 't = isn >> 27;  mss = MSS_TABLE[(isn >> 24) & 7];', 'if ((isn & 0xFFFFFF) == hash(secret, saddr, sport, daddr, dport, t)', '    && fresh(t)) create_established_socket(mss);'], st.sf.cookies ? [7, 8, 9, 10] : [3], 'c'),
        panel: st => { const s = st.sf; return { title: 'Under attack', rows: [{ k: 'Backlog used', v: s.bl.length + ' / ' + BL, hl: s.bl.length >= BL }, { k: 'Real clients served', v: s.ok }, { k: 'Real clients refused', v: s.fail }, { k: 'State per cookie SYN', v: s.cookies ? '0 bytes' : '–' }], foot: 'Queue size and timings are scaled down so you can watch; the logic is the real one. Big floods are also filtered upstream by scrubbing centres (see ' + nl('cdn', 'CDNs') + ').' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Why TIME_WAIT exists', tag: 'Deep dive',
        body: `<p>The side that closes first keeps a dead connection around for <b>2 × MSL</b> (maximum segment lifetime; Linux fixes TIME_WAIT at 60 s). It looks wasteful, but it does two jobs: it can <b>re-send the final ACK</b> if that was lost, and it stops <b>old delayed segments</b> from leaking into a new connection with the same 4-tuple.</p>
               <p>Play each case with TIME_WAIT on, then off.</p>`,
        note: ['Tuning it', 'Don\'t shorten it with hacks. <code>tcp_tw_reuse</code> lets <b>outgoing</b> connections reuse a TIME_WAIT 4-tuple safely using timestamps. The old <code>tcp_tw_recycle</code> broke clients behind NAT and was removed in Linux 4.12 (2017).'],
        scene(api) {
          const st = api.st, w = st.tw;
          const draw = () => {
            const ev = TWS[w.sc], cx = 250, sx = 540, y0 = 70, dy = 44;
            let s = R(cx - 80, 14, 160, 40, 'dark', 9) + T(cx, 39, 'client (closes first)', 'nb-wb', 'middle', 'style="font-size:12px"') + R(sx - 80, 14, 160, 40, 'dark', 9) + T(sx, 39, 'server', 'nb-wb', 'middle', 'style="font-size:12px"');
            s += L(cx, 56, cx, y0 + 6 * dy + 10, 'fat', 'style="stroke:var(--line)"') + L(sx, 56, sx, y0 + 6 * dy + 10, 'fat', 'style="stroke:var(--line)"');
            let out = '';
            ev.forEach((e, i) => {
              if (i > w.i) return;
              const ya = y0 + i * dy, yb = ya + dy - 12, r = e[0] === 'r';
              if (w.sc === 'ack' && i === 5) { const lab = w.on ? 'ACK (re-sent from TIME_WAIT)' : 'RST (no socket remembers this)'; s += arrow(cx + 2, ya, sx - 6, yb, w.on ? 'good' : 'bad', w.on ? 'nb-ara' : 'nb-arb'); s += T((cx + sx) / 2, (ya + yb) / 2 - 6, lab, 'nb-b', 'middle', `style="font-size:11.5px;fill:${w.on ? '#3fa34d' : 'var(--bad)'}"`); out = w.on ? 'Server gets its ACK and closes cleanly.' : 'Server app sees "connection reset by peer" on a perfectly good close.'; return; }
              if (w.sc === 'old' && i === 5) {
                if (w.on) { s += T((cx + sx) / 2, ya + 10, 'the old segment expired in the network long ago (TTL)', 'nb-b', 'middle', 'style="font-size:11.5px;fill:#3fa34d"'); s += T((cx + sx) / 2, ya + 28, 'TIME_WAIT blocked the 4-tuple for 2×MSL, so the new connection opened later', 'nb-s', 'middle'); out = 'The new connection only gets its own data.'; }
                else { s += arrow(cx + 2, y0 + 4, sx - 6, yb, 'bad dash', 'nb-arb'); s += T((cx + sx) / 2 + 60, ya + 14, '"PAY $10" lands inside the new window!', 'nb-b', 'middle', 'style="font-size:11.5px;fill:var(--bad)"'); out = 'Its sequence number happens to fit the new connection, so it is accepted as fresh data. Corruption.'; }
                return;
              }
              const lost = e[3] === 'lost', slow = e[3] === 'slow';
              if (slow) { s += L(cx + 2, ya, cx + 70, ya + 30, 'bad dash') + T(cx + 76, ya + 34, e[1] + ' stuck in a slow path…', 'nb-s', 'start', 'style="fill:var(--bad)"'); }
              else if (lost) { const mx = cx + (sx - cx) * 0.55, my = ya + (yb - ya) * 0.55; s += L(r ? cx + 2 : sx - 2, ya, mx, my, 'bad') + T(mx + 8, my + 4, '✗ lost', 'nb-b', 'start', 'style="fill:var(--bad);font-size:12px"'); }
              else s += arrow(r ? cx + 2 : sx - 6, ya, r ? sx - 6 : cx + 6, yb, e[3] === 'rtx' ? 'on' : 'acc', e[3] === 'rtx' ? 'nb-aro' : 'nb-ara');
              if (!slow) s += T((cx + sx) / 2, (ya + yb) / 2 - 6, e[1], 'nb-m', 'middle', 'style="font-size:11px"');
              if (e[2]) s += T(r ? cx - 12 : sx + 12, ya + 4, e[2], 'nb-s', r ? 'end' : 'start', 'style="font-size:9.5px"');
            });
            if (w.sc === 'ack' && w.i >= 3) s += R(cx - 8, y0 + 3 * dy + 4, 16, Math.min(w.i, 5) * dy - 3 * dy + 6, w.on ? 'goodsoft' : 'badsoft', 4) + T(cx - 14, y0 + 4 * dy + 10, w.on ? 'TIME_WAIT' : 'CLOSED', 'nb-b', 'end', `style="font-size:10.5px;fill:${w.on ? '#3fa34d' : 'var(--bad)'}"`);
            if (w.i >= 5) s += R(16, y0 + 6 * dy + 16, 658, 30, w.on ? 'goodsoft' : 'badsoft', 8) + T(30, y0 + 6 * dy + 36, out, 'nb-t', 'start', 'style="font-size:12px"');
            api.svg(SVG(W, 400, s));
          };
          const o = over(api, tabs([['ack', 'Lost final ACK'], ['old', 'Old duplicate']], w.sc, 'sc') + `<button class="sbtn ${w.on ? 'pri' : ''}" data-a="on">TIME_WAIT ${w.on ? 'ON' : 'OFF'}</button><button class="sbtn pri" data-a="n">Next ▶</button>`);
          onBtn(o, (b, d) => {
            if (d.sc) { w.sc = d.sc; w.i = 0; o.querySelectorAll('[data-sc]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (d.a === 'on') { w.on = !w.on; b.classList.toggle('pri', w.on); b.textContent = 'TIME_WAIT ' + (w.on ? 'ON' : 'OFF'); }
            if (d.a === 'n') { w.i = w.i >= 5 ? 0 : w.i + 1; if (w.i === 5 && !w.on) api.toast(w.sc === 'ack' ? 'Without TIME_WAIT, the clean close becomes an error' : 'Without TIME_WAIT, old data corrupts the new connection'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('See and reason about it', [['$ ss -tan state time-wait | head -3', 'sh'], ['Recv-Q Send-Q Local Address:Port  Peer Address:Port', 'txt'], ['0      0      192.0.2.10:51234     203.0.113.10:80', 'txt'], ['0      0      192.0.2.10:51240     203.0.113.10:80', 'txt'], '', '/* include/net/tcp.h */', '#define TCP_TIMEWAIT_LEN (60*HZ)  /* how long to wait to destroy TIME-WAIT', '                                   * state, about 60 seconds */', '', '// a TIME_WAIT socket costs only ~ a few hundred bytes', '// of kernel memory: no file descriptor, no buffers'], [st.tw.sc === 'ack' ? 2 : 6], 'c'),
        panel: st => ({ title: st.tw.sc === 'ack' ? 'Case 1: lost final ACK' : 'Case 2: old duplicate', rows: [{ k: 'TIME_WAIT', v: st.tw.on ? 'on (60 s)' : 'off', hl: true }, { k: 'MSL', sub: 'RFC 793 suggested', v: '2 min' }, { k: 'Linux TIME_WAIT', sub: 'fixed, not 2×MSL', v: '60 s' }, { k: 'Held by', v: 'active closer' }], foot: 'That is why servers prefer clients to close first: the TIME_WAIT then sits on the many clients, not the one server. See port exhaustion in ' + nl('udp', 'UDP, Ports &amp; Sockets') + '.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>TCP numbers bytes from a random ISN, moves through 11 states, lets the receiver throttle the sender with its window, times retransmits from measured RTTs, and lingers in TIME_WAIT for safety. Click a slab. Next: how TCP shares the network fairly, in ${nl('congestion', 'TCP Congestion Control')}.</p>`,
        quiz: [
          { q: 'Client ISN is 1000. It sends SYN, then 200 bytes of data. What ACK number does the server send after the data?', o: ['1200', '1201', '201', '1001'], a: 1, why: 'The SYN uses number 1000, data is 1001–1200, so the next expected byte is 1201.' },
          { q: 'A server shows thousands of sockets in CLOSE_WAIT. Most likely cause?', o: ['A SYN flood', 'The server application never calls close()', 'Packet loss', 'TIME_WAIT is too long'], a: 1, why: 'CLOSE_WAIT means the peer has closed and the kernel is waiting for the local app to close its socket.' },
          { q: 'The receiver advertises a window of 0. What does the sender do?', o: ['Closes the connection', 'Stops sending data and sends periodic zero-window probes', 'Halves its congestion window', 'Sends faster to fill the gap'], a: 1, why: 'Flow control stops the sender; the persist timer probes so a lost window update cannot deadlock the connection.' },
        ],
        scene(api) { recap(api, [['tw', 'TIME_WAIT', 'resend last ACK, let strays die'], ['syn', 'SYN COOKIES', 'state in the ISN, nothing stored'], ['nag', 'NAGLE × DELACK', '40 ms stalls; TCP_NODELAY'], ['rto', 'RTO', 'SRTT + 4·RTTVAR, Karn, backoff'], ['win', 'rwnd', 'receiver\'s free buffer; probes'], ['fsm', '11 STATES', 'LISTEN … ESTABLISHED … TIME_WAIT'], ['isn', 'SEQ NUMBERS', 'random ISN, count bytes']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'ISN', sub: 'random 32-bit', v: 'RFC 6528' }, { k: 'States', sub: 'ss -tan shows them', v: '11' }, { k: 'rwnd', sub: 'flow control', v: 'receiver' }, { k: 'RTO', sub: 'min on Linux', v: '200 ms' }, { k: 'Delayed ACK', sub: 'Linux minimum', v: '40 ms' }, { k: 'TIME_WAIT', sub: 'Linux', v: '60 s' }] }),
      },
    ],
  });
})();
