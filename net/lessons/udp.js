// Networks course · lesson 'udp' (NETB helper + lesson)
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
// Networks course · UDP, Ports & Sockets
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, recap, layer, along, tabs } = window.NETB;
  const later = (api, fn, ms) => { const h = setTimeout(fn, ms); api.onLeave(() => clearTimeout(h)); };
  const W = 690, HOST = '203.0.113.10';
  if (!document.getElementById('udp-css')) {
    const css = document.createElement('style'); css.id = 'udp-css';
    css.textContent = `.slider.nb-sm input{width:78px} .slider.nb-sm{padding:6px 10px;font-size:12px} .udp-in{font:700 16px var(--mono);width:230px;padding:7px 12px}`;
    document.head.appendChild(css);
  }
  const sm = (id, label, min, max, val, step = 1, shown = val) => `<span class="slider nb-sm">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"> <b id="${id}-v">${shown}</b></span>`;
  const wrap = (txt, n) => { const out = []; let cur = ''; txt.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const bind = (o, id, fn) => { const el = o.querySelector('#' + id); el.addEventListener('input', () => { const v = +el.value; const s = fn(v); o.querySelector('#' + id + '-v').textContent = s == null ? v : s; }); };

  // ---------- step 1: ports demultiplex one address ----------
  const PORTS = [
    ['tcp', 22, 'sshd', 'remote shell'], ['tcp', 80, 'nginx', 'web, HTTP'], ['tcp', 443, 'nginx', 'web, HTTPS'], ['tcp', 8080, null, ''],
    ['udp', 53, 'unbound', 'DNS server'], ['udp', 123, 'chronyd', 'NTP time'], ['udp', 443, 'nginx', 'HTTP/3, QUIC'], ['udp', 9999, null, ''],
  ];
  const PY = i => 82 + i * 40;

  // ---------- step 2: the 5-tuple ----------
  const CLI = [{ n: 'Laptop', ip: '192.0.2.10', y: 92 }, { n: 'Phone', ip: '192.0.2.10', y: 206 }, { n: 'Office PC', ip: '198.51.100.40', y: 320 }];
  const ephem = () => 32768 + Math.floor(Math.random() * 28232);

  // ---------- step 3: a real UDP datagram + checksum ----------
  const ipB = s => s.split('.').map(Number);
  function udpDatagram(text, sport = 50000, dport = 53, flip = false) {
    const data = Array.from(new TextEncoder().encode(text)), len = 8 + data.length;
    const sum16 = arr => { let s = 0; for (let i = 0; i < arr.length; i += 2) s += (arr[i] << 8) + (arr[i + 1] || 0); while (s > 0xffff) s = (s & 0xffff) + (s >>> 16); return s; };
    const pseudo = [...ipB('192.0.2.10'), ...ipB(HOST), 0, 17, len >> 8, len & 255];
    const hdr0 = [sport >> 8, sport & 255, dport >> 8, dport & 255, len >> 8, len & 255, 0, 0];
    let cs = (~sum16([...pseudo, ...hdr0, ...data])) & 0xffff; if (cs === 0) cs = 0xffff;
    const bytes = [...hdr0.slice(0, 6), cs >> 8, cs & 255, ...data];
    const rx = bytes.slice(); if (flip && rx.length > 8) rx[8] ^= 0x04; else if (flip) rx[0] ^= 0x04;
    const check = sum16([...pseudo, ...rx]);
    return { data, len, cs, bytes, rx, check, ok: check === 0xffff };
  }
  const hx = (n, w = 2) => n.toString(16).padStart(w, '0');

  // ---------- step 4: a voice call over UDP vs TCP ----------
  const VN = 120, BASE = 40;
  function voiceSim(proto, lossPct, jit, buf, seed) {
    const r = rng(seed), out = []; let prev = 0;
    const delay = () => BASE + Math.min(4 * jit, -Math.log(1 - r()) * jit * 0.6);
    for (let i = 0; i < VN; i++) {
      const sent = i * 20, lost = r() < lossPct / 100; let arr;
      if (proto === 'udp') arr = lost ? null : sent + delay();
      else { arr = sent + delay(); if (lost) { arr = sent + 60 + 2 * BASE + delay(); if (r() < lossPct / 100) arr += 200; } arr = Math.max(arr, prev); prev = arr; }
      const late = arr !== null && arr > sent + BASE + buf;
      out.push({ i, sent, arr, lost: arr === null, late, wait: arr === null ? null : arr - sent, rtx: proto === 'tcp' && lost });
    }
    return out;
  }

  // ---------- step 5: the sockets API, call by call ----------
  const SOCK = {
    tcp: {
      code: ['# server.py', 's = socket.socket(AF_INET, SOCK_STREAM)', 's.bind(("0.0.0.0", 8080))', 's.listen(128)', 'conn, addr = s.accept()      # blocks', 'data = conn.recv(1024)', 'conn.sendall(data.upper())', 'conn.close()', '', '# client.py', 'c = socket.socket(AF_INET, SOCK_STREAM)', 'c.connect(("203.0.113.10", 8080))', 'c.sendall(b"hello")', 'print(c.recv(1024))          # b\'HELLO\'', 'c.close()'],
      ev: [
        { s: 'srv', ln: 1, call: 'socket()', x: 'Ask the kernel for a TCP endpoint. You get back a <b>file descriptor</b>: a small number, just like an open file.', srv: ['fd 3 · TCP · no address yet'] },
        { s: 'srv', ln: 2, call: 'bind(0.0.0.0:8080)', x: '<b>bind()</b> claims port 8080 on every interface (0.0.0.0). A second program trying the same port gets <b>EADDRINUSE</b>.', srv: ['fd 3 · TCP · bound 0.0.0.0:8080'] },
        { s: 'srv', ln: 3, call: 'listen(128)', x: '<b>listen()</b> makes it a listening socket. From now on the kernel answers handshakes itself and queues finished connections (up to the backlog).', srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080'] },
        { s: 'srv', ln: 4, call: 'accept()', x: '<b>accept()</b> puts the server to sleep until a finished connection is waiting in the queue.', srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080'], sb: 'accept()' },
        { s: 'cli', ln: 10, call: 'socket()', x: 'The client gets its own descriptor. Numbers are per process, so it is also fd 3.', cli: ['fd 3 · TCP · no address yet'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080'], sb: 'accept()' },
        { s: 'cli', ln: 11, call: 'connect(203.0.113.10:8080)', x: '<b>connect()</b> picks a free <b>ephemeral port</b> and runs the three-way handshake. accept() wakes up holding a <b>new</b> socket, fd 4, just for this client. fd 3 keeps listening.', pk: [['r', 'SYN'], ['l', 'SYN-ACK'], ['r', 'ACK']], cli: ['fd 3 · ESTAB 192.0.2.10:51234 → :8080'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080', 'fd 4 · ESTAB ← 192.0.2.10:51234'] },
        { s: 'cli', ln: 12, call: 'sendall(b"hello")', x: '<b>send</b> copies the bytes into the kernel\'s send buffer and returns. TCP ships them when it can.', pk: [['r', 'hello']], cli: ['fd 3 · ESTAB 192.0.2.10:51234 → :8080'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080', 'fd 4 · ESTAB · 5 bytes waiting'] },
        { s: 'srv', ln: 5, call: 'recv(1024)', x: '<b>recv()</b> returns whatever bytes have arrived: maybe all 5, maybe 2. TCP is a <b>byte stream</b>, not a list of messages, so real code loops.', cli: ['fd 3 · ESTAB 192.0.2.10:51234 → :8080'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080', 'fd 4 · ESTAB ← 192.0.2.10:51234'] },
        { s: 'srv', ln: 6, call: 'sendall(b"HELLO")', x: 'The reply goes back on fd 4, the connected socket.', pk: [['l', 'HELLO']], cli: ['fd 3 · ESTAB · 5 bytes waiting'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080', 'fd 4 · ESTAB ← 192.0.2.10:51234'] },
        { s: 'cli', ln: 13, call: 'recv(1024)', x: 'The client reads b\'HELLO\'.', cli: ['fd 3 · ESTAB 192.0.2.10:51234 → :8080'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080', 'fd 4 · ESTAB ← 192.0.2.10:51234'] },
        { s: 'cli', ln: 14, call: 'close()', x: '<b>close()</b> sends FIN: "I have nothing more to send." The server\'s socket moves to CLOSE_WAIT.', pk: [['r', 'FIN'], ['l', 'ACK']], cli: ['fd 3 · FIN_WAIT_2'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080', 'fd 4 · CLOSE_WAIT'] },
        { s: 'srv', ln: 7, call: 'close()', x: 'The server closes fd 4 and sends its own FIN. The client side lingers in <b>TIME_WAIT</b> for 60 s (see ' + nl('tcpdeep', 'TCP in Depth') + '). The listening fd 3 lives on.', pk: [['l', 'FIN'], ['r', 'ACK']], cli: ['(kernel) TIME_WAIT 51234 → :8080'], srv: ['fd 3 · TCP · LISTEN 0.0.0.0:8080'] },
      ],
    },
    udp: {
      code: ['# server.py', 's = socket.socket(AF_INET, SOCK_DGRAM)', 's.bind(("0.0.0.0", 8080))', 'data, addr = s.recvfrom(1024)   # blocks', 's.sendto(data.upper(), addr)', '', '# client.py', 'c = socket.socket(AF_INET, SOCK_DGRAM)', 'c.sendto(b"hello", ("203.0.113.10", 8080))', 'data, addr = c.recvfrom(1024)   # b\'HELLO\''],
      ev: [
        { s: 'srv', ln: 1, call: 'socket(SOCK_DGRAM)', x: 'A <b>datagram</b> socket. No listen, no accept, no connection: one socket talks to everyone.', srv: ['fd 3 · UDP · no address yet'] },
        { s: 'srv', ln: 2, call: 'bind(0.0.0.0:8080)', x: 'Claim UDP port 8080. It is a different port space from TCP 8080: both can be bound at once.', srv: ['fd 3 · UDP · 0.0.0.0:8080'] },
        { s: 'srv', ln: 3, call: 'recvfrom()', x: '<b>recvfrom()</b> sleeps until a datagram arrives, and also returns <b>who sent it</b>.', srv: ['fd 3 · UDP · 0.0.0.0:8080'], sb: 'recvfrom()' },
        { s: 'cli', ln: 7, call: 'socket(SOCK_DGRAM)', x: 'The client\'s datagram socket.', cli: ['fd 3 · UDP · no address yet'], srv: ['fd 3 · UDP · 0.0.0.0:8080'], sb: 'recvfrom()' },
        { s: 'cli', ln: 8, call: 'sendto(b"hello", addr)', x: '<b>sendto()</b> auto-binds an ephemeral port and fires one datagram. No handshake: the first packet already carries data. If it is lost, nobody resends it.', pk: [['r', 'hello']], cli: ['fd 3 · UDP · 0.0.0.0:51234'], srv: ['fd 3 · UDP · 1 datagram waiting'] },
        { s: 'srv', ln: 3, call: 'recvfrom() returns', x: 'One <b>whole message</b> per call: datagram boundaries are kept, unlike TCP\'s byte stream. addr = (\'192.0.2.10\', 51234).', cli: ['fd 3 · UDP · 0.0.0.0:51234'], srv: ['fd 3 · UDP · 0.0.0.0:8080'] },
        { s: 'srv', ln: 4, call: 'sendto(b"HELLO", addr)', x: 'Reply to whatever address the datagram came from.', pk: [['l', 'HELLO']], cli: ['fd 3 · UDP · 1 datagram waiting'], srv: ['fd 3 · UDP · 0.0.0.0:8080'] },
        { s: 'cli', ln: 9, call: 'recvfrom()', x: 'Done in one round trip. A DNS lookup works exactly like this, which is why DNS uses UDP. Nothing to close on the wire either.', cli: ['fd 3 · UDP · 0.0.0.0:51234'], srv: ['fd 3 · UDP · 0.0.0.0:8080'] },
      ],
    },
  };

  // ---------- step 6: ss -tulpn ----------
  const SVC = {
    sshd: { pid: 801, s: [['tcp', 'LISTEN', '0.0.0.0', 22, 128], ['tcp', 'LISTEN', '[::]', 22, 128]] },
    nginx: { pid: 1190, s: [['tcp', 'LISTEN', '0.0.0.0', 80, 511], ['tcp', 'LISTEN', '0.0.0.0', 443, 511], ['udp', 'UNCONN', '0.0.0.0', 443, 0]] },
    postgres: { pid: 930, s: [['tcp', 'LISTEN', '127.0.0.1', 5432, 128]] },
    unbound: { pid: 712, s: [['udp', 'UNCONN', '127.0.0.1', 53, 0], ['tcp', 'LISTEN', '127.0.0.1', 53, 128]] },
    redis: { pid: 1402, s: [['tcp', 'LISTEN', '0.0.0.0', 6379, 511]] },
  };
  const ssRows = on => Object.entries(SVC).filter(([n]) => on[n]).flatMap(([n, v]) => v.s.map(s => ({ n, pid: v.pid, net: s[0], state: s[1], ip: s[2], port: s[3], bl: s[4] }))).sort((a, b) => a.port - b.port || a.net.localeCompare(b.net));
  const SCAN = [[22, 'ssh'], [53, 'domain'], [80, 'http'], [443, 'https'], [5432, 'postgresql'], [6379, 'redis']];

  // ---------- step 7: ephemeral port exhaustion ----------
  const TW = 60;
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };

  Course.register({
    id: 'udp',
    state: () => ({
      pt: { fl: [], counts: {}, last: null, auto: false },
      ft: { conns: [{ c: 0, port: 51234 }, { c: 1, port: 44017 }], fl: [], last: null, rst: 0, hits: 0 },
      uh: { text: 'hi', flip: false },
      vc: { proto: 'udp', loss: 3, jit: 30, buf: 60, seed: 7, k: 0 },
      so: { mode: 'tcp', i: 0, t0: 0 },
      ss: { on: { sshd: true, nginx: true, postgres: true, unbound: true, redis: false }, sel: 1, scan: false },
      ep: { tab: 'ex', rate: 300, pool: false, wide: false, be: 1, t: 0, rp: false, wk: [0, 0, 0, 0], fl: [], wake: 0 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One address, many programs', tag: 'Concept',
        body: `<p>IP gets a packet to the right <b>machine</b>. But this server runs a web server, a DNS server and SSH at once. A 16-bit <b>port number</b> in the TCP or UDP header says which <b>program</b> gets it, so one address carries 65,535 conversations. TCP and UDP have <b>separate</b> port spaces.</p>
               <p>Click a port to send it a packet.</p>`,
        note: ['Well-known ports', 'Ports below 1024 are "well known" and need root (or CAP_NET_BIND_SERVICE) to bind on Linux: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS. IANA keeps the list. Basics: ' + cc('tcp', 'TCP: reliable delivery') + '.'],
        scene(api) {
          const st = api.st, pt = st.pt, ly = layer(api, W, 400);
          const path = (i, back) => { const y = PY(i), p = [[126, 205], [214, 205], [306, y], [440, y]]; if (!back && PORTS[i][2]) p.push([486, y]); return p; };
          const stat = () => {
            let s = R(16, 160, 110, 90, 'alt', 12) + T(71, 198, 'the', 'nb-s') + T(71, 214, 'internet', 'nb-b');
            s += R(196, 26, 262, 360, '', 14) + T(327, 48, 'one machine · ' + HOST, 'nb-b', 'middle', 'style="font-size:13px"');
            s += R(210, 150, 96, 110, 'dark', 9) + T(258, 186, 'kernel', 'nb-wb', 'middle', 'style="font-size:13px"') + T(258, 206, 'look up', 'nb-w', 'middle', 'style="font-size:10.5px"') + T(258, 222, '(proto, port)', 'nb-w', 'middle', 'style="font-size:10.5px"');
            PORTS.forEach(([pr, po, prog, what], i) => {
              const y = PY(i);
              s += L(306, 205, 380, y, 'thin');
              s += `<g data-id="p${i}">` + R(380, y - 13, 70, 26, prog ? (pr === 'tcp' ? 'acc' : 'on') : 'ghost', 13) + T(415, y + 4, pr + '/' + po, 'nb-m', 'middle', 'style="font-size:11px"') + '</g>';
              if (prog) s += L(450, y, 486, y, '') + R(486, y - 15, 188, 30, 'alt', 8) + T(498, y + 4, prog, 'nb-b', 'start', 'style="font-size:12.5px"') + T(566, y + 4, what, 'nb-s', 'start', 'style="font-size:10px"');
              else s += T(486, y + 4, 'nobody listening', 'nb-s', 'start', 'style="font-style:italic"');
            });
            s += T(220, 378, 'teal = TCP ports · orange = UDP ports', 'nb-s', 'start', 'style="font-size:10px"');
            return s;
          };
          const dyn = now => {
            let d = '';
            PORTS.forEach((p, i) => { const k = p[0] + p[1], n = pt.counts[k] || 0; if (n && p[2]) d += R(646, PY(i) - 9, 24, 18, 'full', 9) + T(658, PY(i) + 4, n, 'nb-w', 'middle', 'style="font-size:10px"'); });
            pt.fl = pt.fl.filter(f => {
              const tt = (now - f.t0) / 1100, open = !!PORTS[f.i][2];
              if (tt < 1) { const [x, y] = along(path(f.i), ease(tt)); d += R(x - 26, y - 9, 52, 18, PORTS[f.i][0] === 'tcp' ? 'full' : 'hot', 5) + T(x, y + 4, ':' + PORTS[f.i][1], 'nb-w', 'middle', 'style="font-size:10px"'); return true; }
              if (!f.done) { f.done = true; const k = PORTS[f.i][0] + PORTS[f.i][1]; pt.counts[k] = (pt.counts[k] || 0) + 1; pt.last = f.i; api.refresh(); }
              if (open) return false;
              const tb = (now - f.t0 - 1100) / 900;
              if (tb < 1) { const pts = path(f.i, true).reverse(), [x, y] = along(pts, ease(tb)), lab = PORTS[f.i][0] === 'tcp' ? 'RST' : 'ICMP unreachable'; d += R(x - (lab.length * 3.4 + 8), y - 9, lab.length * 6.8 + 16, 18, 'bad', 5) + T(x, y + 4, lab, 'nb-w', 'middle', 'style="font-size:10px"'); return true; }
              return false;
            });
            return d;
          };
          ly.full(stat(), '');
          anim(api, now => { ly.dyn(dyn(now)); });
          onId(api, id => { const i = +id.slice(1); pt.fl.push({ i, t0: performance.now() }); if (!PORTS[i][2]) later(api, () => api.toast(PORTS[i][0] === 'tcp' ? 'Closed TCP port: the kernel answers with a <b>RST</b>' : 'Closed UDP port: the kernel sends <b>ICMP port unreachable</b>'), 1100); });
          const o = over(api, `<button class="sbtn ${pt.auto ? 'pri' : ''}" data-a="auto">${pt.auto ? '❚❚ Stop traffic' : '▶ Random traffic'}</button><button class="sbtn" data-a="clr">Reset counts</button>`);
          every(api, () => { if (pt.auto) { const w = [3, 2, 6, 1, 4, 1, 3, 1], tot = 21; let r = Math.random() * tot, i = 0; while (r > w[i]) r -= w[i++]; pt.fl.push({ i, t0: performance.now() }); } }, 650);
          onBtn(o, (b, d) => { if (d.a === 'auto') { pt.auto = !pt.auto; b.classList.toggle('pri', pt.auto); b.textContent = pt.auto ? '❚❚ Stop traffic' : '▶ Random traffic'; } if (d.a === 'clr') { pt.counts = {}; pt.last = null; api.refresh(); } });
        },
        code: st => { const l = st.pt.last, p = l == null ? null : PORTS[l], open = p && p[2]; return code('Inside the kernel (simplified)', ['// every arriving TCP/UDP packet:', 'sk = lookup(proto, dst_ip, dst_port);   // a hash table', 'if (sk) {', '    queue_on(sk, pkt);   // wake the process in recv()', '} else if (proto == TCP) {', '    send_rst(pkt);       // "connection refused"', '} else {', '    icmp_send(pkt, PORT_UNREACHABLE);', '}', '', p ? `// last packet: ${p[0]} port ${p[1]} → ${open ? p[2] : 'no socket'}` : '// click a port'], p ? (open ? [1, 3] : p[0] === 'tcp' ? [1, 5] : [1, 7]) : [1]); },
        panel: st => ({ title: 'Packets delivered', rows: PORTS.filter(p => p[2]).map(p => ({ k: p[0] + '/' + p[1], sub: p[2], v: st.pt.counts[p[0] + p[1]] || 0, hl: st.pt.last != null && PORTS[st.pt.last] === p })).concat([{ k: 'Refused', sub: 'closed ports', v: (st.pt.counts.tcp8080 || 0) + (st.pt.counts.udp9999 || 0) }]), foot: 'tcp/443 and udp/443 are two different sockets: nginx serves HTTPS on one and HTTP/3 on the other.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The 5-tuple', tag: 'Play',
        body: `<p>A busy server has thousands of connections, all to port 443. How does the kernel tell them apart? By five fields: <b>protocol, source IP, source port, destination IP, destination port</b>. The client picks a random <b>ephemeral</b> source port for each new connection, so even two tabs on one laptop differ.</p>
               <p>Open connections, then send data.</p>`,
        note: ['Same IP, no problem', 'Laptop and phone share one public IP (home NAT). Only the source port tells their connections apart. Change any one of the five fields and it is a different connection.'],
        scene(api) {
          const st = api.st, ft = st.ft, ly = layer(api, W, 420);
          const rowY = k => 132 + k * 36;
          const stat = () => {
            let s = '';
            CLI.forEach((c, i) => { s += `<g data-id="c${i}">` + R(16, c.y - 30, 130, 60, 'dark', 10) + T(81, c.y - 6, c.n, 'nb-wb', 'middle', 'style="font-size:13px"') + T(81, c.y + 13, c.ip, 'nb-w', 'middle', 'style="font-size:10.5px"') + '</g>'; s += L(146, c.y, 236, 206, 'thin'); });
            s += T(81, 384, 'click a device to open', 'nb-s') + T(81, 398, 'a new connection', 'nb-s');
            s += R(236, 30, 438, 370, '', 14) + T(250, 54, 'nginx on ' + HOST, 'nb-b', 'start', 'style="font-size:13px"') + T(660, 54, 'socket table', 'nb-s', 'end');
            s += R(250, 70, 410, 30, 'alt', 7) + T(262, 90, 'LISTEN', 'nb-b', 'start', 'style="font-size:11px;fill:var(--accent)"') + T(320, 90, 'TCP  *:*  →  0.0.0.0:443   (new connections)', 'nb-m', 'start', 'style="font-size:11px"');
            s += T(262, 120, 'proto  source IP : port          →  destination IP : port', 'nb-s', 'start', 'style="font-size:10px"');
            ft.conns.forEach((c, k) => { const y = rowY(k), hit = ft.last === k; s += R(250, y - 2, 410, 30, hit ? 'on' : 'alt', 7) + T(262, y + 18, `TCP    ${CLI[c.c].ip.padEnd(13)}: ${c.port}  →  ${HOST} : 443`, 'nb-m', 'start', 'xml:space="preserve" style="font-size:11px"') + R(612, y + 4, 40, 18, 'goodsoft', 9) + T(632, y + 17, 'ESTAB', 'nb-s', 'middle', 'style="font-size:8.5px"'); });
            if (!ft.conns.length) s += T(455, 170, 'no connections yet', 'nb-s', 'middle', 'style="font-style:italic"');
            return s;
          };
          const redraw = () => ly.full(stat(), '');
          const dyn = now => {
            let d = '';
            ft.fl = ft.fl.filter(f => {
              const tt = (now - f.t0) / 1000, y0 = CLI[f.c].y, ty = f.kind === 'syn' ? 85 : f.k >= 0 ? rowY(f.k) + 13 : 380;
              const pts = [[146, y0], [236, 206], [250, ty]];
              if (tt < 1) { const [x, y] = along(pts, ease(tt)), lab = f.kind === 'syn' ? 'SYN' : f.kind === 'bad' ? 'src :' + f.port : ':' + f.port; d += R(x - 30, y - 9, 60, 18, f.kind === 'bad' ? 'bad' : f.kind === 'syn' ? 'hot' : 'full', 5) + T(x, y + 4, lab, 'nb-w', 'middle', 'style="font-size:9.5px"'); return true; }
              if (!f.done) {
                f.done = true;
                if (f.kind === 'syn') { ft.conns.push({ c: f.c, port: f.port }); if (ft.conns.length > 7) ft.conns.shift(); ft.last = ft.conns.length - 1; }
                else if (f.kind === 'data') { ft.last = ft.conns.findIndex(c => c.port === f.port && c.c === f.c); ft.hits++; }
                else { ft.last = null; ft.rst++; api.toast('No socket matches this 5-tuple: the kernel replies <b>RST</b>'); }
                redraw(); api.refresh();
              }
              if (f.kind === 'bad') { const tb = (now - f.t0 - 1000) / 900; if (tb < 1) { const [x, y] = along(pts.slice().reverse(), ease(tb)); d += R(x - 18, y - 9, 36, 18, 'bad', 5) + T(x, y + 4, 'RST', 'nb-w', 'middle', 'style="font-size:9.5px"'); return true; } }
              return false;
            });
            return d;
          };
          redraw(); anim(api, now => ly.dyn(dyn(now)));
          onId(api, id => { const c = +id.slice(1); ft.fl.push({ c, kind: 'syn', port: ephem(), t0: performance.now() }); });
          const o = over(api, `<button class="sbtn pri" data-a="d">Send data on a random connection</button><button class="sbtn" data-a="b">Forged packet (unknown port)</button><button class="sbtn" data-a="x">Clear</button>`);
          onBtn(o, (b, d) => {
            if (d.a === 'd') { if (!ft.conns.length) { api.toast('Click a device first to open a connection'); return; } const c = ft.conns[Math.floor(Math.random() * ft.conns.length)]; ft.fl.push({ c: c.c, kind: 'data', port: c.port, k: ft.conns.indexOf(c), t0: performance.now() }); }
            if (d.a === 'b') ft.fl.push({ c: 0, kind: 'bad', port: ephem(), k: -1, t0: performance.now() });
            if (d.a === 'x') { ft.conns = []; ft.last = null; ft.fl = []; redraw(); api.refresh(); }
          });
        },
        code: st => { const ft = st.ft; return code('Linux: list them with ss', [['$ ss -tn state established \'( sport = :443 )\'', 'sh'], ['Recv-Q Send-Q  Local Address:Port    Peer Address:Port', 'txt'], ...ft.conns.map(c => [`0      0       ${HOST}:443    ${CLI[c.c].ip}:${c.port}`, 'txt']), ...(ft.conns.length ? [] : [['(none yet)', 'txt']]), '', '// demux key for a connected socket:', 'hash(proto, saddr, sport, daddr, dport)'], ft.last != null && ft.last >= 0 ? [ft.last + 2] : []); },
        panel: st => ({ title: 'This server', rows: [{ k: 'Listening sockets', v: 1 }, { k: 'Connections', sub: 'all to port 443', v: st.ft.conns.length, hl: true }, { k: 'Data packets matched', v: st.ft.hits }, { k: 'Forged packets refused', v: st.ft.rst }], foot: 'Linux picks ephemeral ports from <code>net.ipv4.ip_local_port_range</code>, by default 32768–60999.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'UDP: an 8-byte header', tag: 'Play',
        body: `<p>UDP adds just four 16-bit fields to IP: <b>source port, destination port, length, checksum</b>. No sequence numbers, no ACKs, no connection, no ordering. TCP's header is at least <b>20 bytes</b> because it carries all that machinery. The checksum covers the data and a <b>pseudo-header</b> of the IP addresses.</p>
               <p>Type a payload. Then corrupt a bit in transit.</p>`,
        note: ['RFC 768', 'UDP\'s whole specification, from 1980, is three pages long. The checksum is optional in IPv4 (0 means "none") but mandatory in IPv6.'],
        scene(api) {
          const st = api.st, uh = st.uh;
          const draw = () => {
            const u = udpDatagram(uh.text, 50000, 53, uh.flip), x0 = 62, bw = 15, rh = 36;
            let s = T(20, 22, 'UDP datagram: 192.0.2.10:50000 → ' + HOST + ':53', 'nb-b', 'start', 'style="font-size:13px"');
            [0, 8, 16, 24, 31].forEach(b => s += T(x0 + b * bw + bw / 2, 44, b, 'nb-s', 'middle', 'style="font-size:9px"'));
            const fld = (y, b0, nb, lab, val, cls) => R(x0 + b0 * bw + 1, y, nb * bw - 2, rh - 3, cls, 5) + T(x0 + (b0 + nb / 2) * bw, y + 15, lab, 'nb-s', 'middle', 'style="font-size:9.5px' + (cls === 'full' || cls === 'bad' ? ';fill:#fff' : '') + '"') + T(x0 + (b0 + nb / 2) * bw, y + 29, val, cls === 'full' || cls === 'bad' ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:12px"');
            s += T(x0 - 8, 72, '0–3', 'nb-s', 'end', 'style="font-size:9.5px"') + T(x0 - 8, 108, '4–7', 'nb-s', 'end', 'style="font-size:9.5px"');
            s += fld(50, 0, 16, 'source port', uh.flip && !u.data.length ? '51024 (flipped!)' : '50000', uh.flip && !u.data.length ? 'bad' : 'acc') + fld(50, 16, 16, 'destination port', '53', 'acc');
            s += fld(86, 0, 16, 'length (header + data)', u.len, 'acc') + fld(86, 16, 16, 'checksum', '0x' + hx(u.cs, 4), 'full');
            const nrow = Math.min(3, Math.ceil(u.data.length / 4));
            for (let r = 0; r < nrow; r++) {
              const y = 122 + r * rh; s += T(x0 - 8, y + 22, (8 + r * 4) + '–' + (11 + r * 4), 'nb-s', 'end', 'style="font-size:9.5px"');
              for (let c = 0; c < 4; c++) { const i = r * 4 + c; if (i >= u.data.length) break; const b = u.data[i], bad = uh.flip && i === 0; const ch = b >= 32 && b < 127 ? String.fromCharCode(b) : '·'; s += fld(y, c * 8, 8, bad ? 'flipped!' : '\'' + esc(ch) + '\'', '0x' + hx(bad ? b ^ 4 : b), bad ? 'bad' : 'alt'); }
            }
            if (u.data.length > 12) s += T(x0, 122 + 3 * rh + 14, `… ${u.data.length - 12} more data bytes`, 'nb-s', 'start');
            if (!u.data.length) s += T(x0, 140, '(empty payload: legal, 8 bytes total)', 'nb-s', 'start');
            // receiver check
            const cy = 64;
            s += R(x0 + 32 * bw + 14, cy - 14, 690 - (x0 + 32 * bw + 14) - 10, 120, u.ok ? 'goodsoft' : 'badsoft', 10);
            const cx = x0 + 32 * bw + 14 + (690 - (x0 + 32 * bw + 14) - 10) / 2;
            s += T(cx, cy + 6, 'receiver', 'nb-b', 'middle', 'style="font-size:12px"') + T(cx, cy + 26, 'sums all words:', 'nb-s', 'middle', 'style="font-size:9.5px"') + T(cx, cy + 46, '0x' + hx(u.check, 4).toUpperCase(), 'nb-m', 'middle') + T(cx, cy + 70, u.ok ? '✓ = 0xFFFF' : '✗ ≠ 0xFFFF', 'nb-b', 'middle', `style="font-size:12px;fill:${u.ok ? '#3fa34d' : 'var(--bad)'}"`) + T(cx, cy + 90, u.ok ? 'deliver' : 'silently', 'nb-s', 'middle', 'style="font-size:9.5px"') + T(cx, cy + 102, u.ok ? '' : 'dropped', 'nb-s', 'middle', 'style="font-size:9.5px"');
            // TCP comparison
            const ty = 300, th = 22;
            s += T(20, ty - 10, 'TCP header for comparison: 20 bytes before options (usually 32 with timestamps)', 'nb-s', 'start');
            const tf = (y, b0, nb, lab) => R(x0 + b0 * bw + 1, y, nb * bw - 2, th - 2, 'alt', 4) + T(x0 + (b0 + nb / 2) * bw, y + 14, lab, 'nb-s', 'middle', 'style="font-size:9.5px"');
            s += tf(ty, 0, 16, 'source port') + tf(ty, 16, 16, 'destination port') + tf(ty + th, 0, 32, 'sequence number') + tf(ty + 2 * th, 0, 32, 'acknowledgment number') + tf(ty + 3 * th, 0, 4, 'off') + tf(ty + 3 * th, 4, 12, 'flags: SYN ACK FIN RST…') + tf(ty + 3 * th, 16, 16, 'receive window') + tf(ty + 4 * th, 0, 16, 'checksum') + tf(ty + 4 * th, 16, 16, 'urgent pointer');
            api.svg(SVG(W, 420, s));
          };
          const o = over(api, `<input class="sinput udp-in" id="uh-in" maxlength="40" value="${esc(uh.text)}" placeholder="payload"><button class="sbtn ${uh.flip ? 'pri' : ''}" data-a="f">⚡ Flip a bit in transit</button><button class="sbtn" data-a="dns">Empty payload</button>`);
          const inp = o.querySelector('#uh-in'); inp.addEventListener('input', () => { uh.text = inp.value; draw(); api.refresh(); });
          onBtn(o, (b, d) => { if (d.a === 'f') { uh.flip = !uh.flip; b.classList.toggle('pri', uh.flip); if (uh.flip) api.toast('One flipped bit: the sum no longer comes out to 0xFFFF'); } if (d.a === 'dns') { uh.text = ''; inp.value = ''; } draw(); api.refresh(); });
          draw();
        },
        code: st => { const u = udpDatagram(st.uh.text, 50000, 53, false), hex = u.bytes.map(b => hx(b)).join(' '); return code('Building it by hand (Python)', ['import struct', `payload = ${JSON.stringify(st.uh.text).slice(0, 44)}.encode()`, `hdr = struct.pack("!HHHH", 50000, 53, 8 + len(payload), 0)`, '# one\'s-complement sum of 16-bit words over', '# pseudo-header (src IP, dst IP, 0, 17, length) + hdr + payload', `checksum = ~sum16(pseudo + hdr + payload) & 0xFFFF   # 0x${hx(u.cs, 4)}`, '', '# bytes on the wire:', [hex.slice(0, 48), 'txt'], ...(hex.length > 48 ? [[hex.slice(48, 96) + (hex.length > 96 ? ' …' : ''), 'txt']] : []), '', '# in practice the kernel (or the NIC) does all of this:', 'sock.sendto(payload, ("203.0.113.10", 53))'], [5], 'py'); },
        panel: st => { const n = new TextEncoder().encode(st.uh.text).length; const udp = 20 + 8 + n, tcp = 20 + 32 + n; return { title: 'Bytes on the wire (IPv4)', rows: [{ k: 'Payload', v: n + ' B' }, { k: 'IP + UDP', sub: '20 + 8 header', v: udp + ' B', hl: true }, { k: 'IP + TCP', sub: '20 + 32 typical header', v: tcp + ' B' }, { k: 'Header share, UDP', v: Math.round(2800 / udp) + '%' }, { k: 'Header share, TCP', v: Math.round(5200 / tcp) + '%' }], foot: 'And TCP needs a handshake before the first byte: one extra round trip that UDP never pays.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'When late is worse than lost', tag: 'Play',
        body: `<p>A voice call sends a packet every <b>20 ms</b>. The receiver plays each one at a fixed deadline set by its <b>jitter buffer</b>. A packet after its deadline is useless. Over <b>UDP</b> a loss is a 20 ms blip the codec hides. Over <b>TCP</b> the lost packet is resent and everything behind it waits (<b>head-of-line blocking</b>).</p>
               <p>Raise the loss, then switch between UDP and TCP (top right).</p>`,
        note: ['Who picks UDP', '<b>DNS</b> (one question, one answer, no handshake), <b>games</b> (only the newest position matters), <b>voice and video</b> (RTP over UDP) and <b>QUIC</b>, which rebuilds reliability per stream on top of UDP (' + nl('http', 'HTTP/3') + ').'],
        scene(api) {
          const st = api.st, vc = st.vc, ly = layer(api, W, 420); let sim = null, t0 = performance.now();
          const tog = () => ly.full(['udp', 'tcp'].map((p, i) => `<g data-id="${p}">` + R(560 + i * 58, 4, 52, 24, vc.proto === p ? 'full' : 'alt', 12) + T(586 + i * 58, 21, p.toUpperCase(), vc.proto === p ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:11.5px"') + '</g>').join(''), '');
          const re = () => { sim = voiceSim(vc.proto, vc.loss, vc.jit, vc.buf, vc.seed); };
          re();
          const draw = now => {
            vc.k = Math.min(VN, Math.floor((now - t0) / 40));
            if (now - t0 > VN * 40 + 1500) { vc.seed++; t0 = now; re(); }
            const gx = 64, gy = 64, gw = 600, gh = 200, ymax = 420, X = i => gx + i / (VN - 1) * gw, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh;
            let s = R(gx, gy, gw, gh, '', 6);
            [0, 100, 200, 300, 400].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v, 'nb-s', 'end'));
            s += T(gx - 44, 21, `${vc.proto.toUpperCase()}: delay from "spoken" to "arrived" (ms), 1 dot = 20 ms`, 'nb-b', 'start', 'style="font-size:12.5px"');
            const dl = BASE + vc.buf;
            s += `<rect x="${gx}" y="${gy}" width="${gw}" height="${Y(dl) - gy}" style="fill:var(--bad);opacity:.07"/>`;
            s += L(gx, Y(dl), gx + gw, Y(dl), 'bad dash') + T(gx + gw - 6, Y(dl) - 6, `playout deadline ${dl} ms (too late above)`, 'nb-s', 'end', 'style="fill:var(--bad)"');
            s += T(gx - 6, gy - 22, 'lost', 'nb-s', 'end', 'style="font-size:9.5px"');
            sim.slice(0, vc.k).forEach(p => {
              if (p.lost) s += T(X(p.i), gy - 18, '×', 'nb-b', 'middle', 'style="fill:var(--ink3);font-size:13px"');
              else s += `<circle cx="${X(p.i).toFixed(1)}" cy="${Y(p.wait).toFixed(1)}" r="3.4" style="fill:${p.late ? 'var(--bad)' : p.rtx ? 'var(--on)' : 'var(--accent)'}"/>`;
            });
            s += T(gx, gy + gh + 16, 'packets →  (2.4 s of speech)', 'nb-s', 'start');
            // waveform of what the listener hears
            const wy = 318; s += T(gx, wy - 26, 'what the listener hears', 'nb-s', 'start');
            s += R(gx, wy - 18, gw, 40, 'alt', 6);
            sim.slice(0, vc.k).forEach(p => {
              const x = X(p.i), amp = 4 + 12 * Math.abs(Math.sin(p.i * 0.37) * Math.sin(p.i * 0.11 + 1));
              if (p.lost) s += R(x - 1.6, wy - 1.5, 3.2, 3, 'grey', 1);
              else if (p.late) s += R(x - 2, wy - 14, 4, 28, 'badsoft', 1);
              else s += R(x - 1.6, wy - amp, 3.2, amp * 2, 'full', 1);
            });
            const seen = sim.slice(0, vc.k), lost = seen.filter(p => p.lost).length, late = seen.filter(p => p.late).length;
            s += T(gx, wy + 44, 'teal = played · grey = lost, concealed (20 ms) · red = arrived too late, silence', 'nb-s', 'start', 'style="font-size:10px"');
            s += R(gx, wy + 56, gw, 32, late > 3 ? 'badsoft' : 'goodsoft', 8) + T(gx + 12, wy + 77, `${seen.length - lost - late} played on time · ${lost} lost · ${late} late${vc.proto === 'tcp' && late ? '  (one loss stalls the whole queue behind it)' : ''}`, 'nb-m', 'start', 'style="font-size:11.5px"');
            ly.dyn(s);
          };
          tog(); anim(api, draw);
          every(api, () => api.refresh(), 500);
          const o = over(api, sm('vc-l', 'loss %', 0, 10, vc.loss) + sm('vc-j', 'jitter ms', 0, 80, vc.jit, 5) + sm('vc-b', 'buffer ms', 20, 200, vc.buf, 10));
          const restart = () => { re(); t0 = performance.now(); };
          bind(o, 'vc-l', v => { vc.loss = v; restart(); }); bind(o, 'vc-j', v => { vc.jit = v; restart(); }); bind(o, 'vc-b', v => { vc.buf = v; restart(); });
          onId(api, id => { vc.proto = id; tog(); restart(); api.refresh(); if (id === 'tcp') api.toast('TCP: watch one loss drag the packets behind it past the deadline'); });
        },
        code: st => st.vc.proto === 'udp' ? code('Receiver with a jitter buffer (UDP)', ['sock = socket.socket(AF_INET, SOCK_DGRAM)', 'sock.bind(("0.0.0.0", 5004))          # RTP', 'while True:', '    pkt, addr = sock.recvfrom(1500)', '    seq, ts = parse_rtp(pkt)', '    if ts + PLAYOUT_DELAY < now():      # missed its slot', '        continue                       # drop it, never wait', '    jitter_buffer.put(seq, pkt)', '', '# player thread, every 20 ms:', 'frame = jitter_buffer.get(next_seq) or conceal()'], [5, 6], 'py') : code('The same receiver over TCP', ['conn = socket.create_connection((peer, 5004))', 'while True:', '    pkt = read_exactly(conn, 160)   # in order, always', '    # a lost segment is resent ~1 RTT later;', '    # every packet behind it waits in the kernel', '    # (head-of-line blocking), then all arrive late', '    jitter_buffer.put(pkt)'], [2, 5], 'py'),
        panel: st => { const v = st.vc, s = voiceSim(v.proto, v.loss, v.jit, v.buf, v.seed).slice(0, Math.max(1, v.k)), lost = s.filter(p => p.lost).length, late = s.filter(p => p.late).length; return { title: 'Call quality so far', rows: [{ k: 'Played on time', v: Math.round(100 * (s.length - lost - late) / s.length) + '%', hl: true }, { k: 'Lost (concealed)', v: lost }, { k: 'Too late (silence)', v: late }, { k: 'Mouth-to-ear delay', sub: 'network + buffer', v: (BASE + v.buf) + ' ms' }], foot: 'A bigger buffer hides more jitter but adds delay. ITU-T G.114 suggests keeping one-way delay under about 150 ms. Network numbers are illustrative; the timing logic is real.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'The sockets API', tag: 'Play',
        body: `<p>Every networked program, in every language, sits on the same few system calls from 1983 BSD Unix: <b>socket, bind, listen, accept, connect</b> for TCP, and <b>sendto / recvfrom</b> for UDP. Python's names are the C names.</p>
               <p>Step through a tiny echo server, call by call. Then switch to UDP.</p>`,
        note: ['C signatures', '<code>int socket(int domain, int type, int proto); int bind(int fd, const struct sockaddr *a, socklen_t n); int listen(int fd, int backlog); int accept(int fd, struct sockaddr *a, socklen_t *n);</code> Each returns -1 and sets <code>errno</code> on failure.'],
        scene(api) {
          const st = api.st, so = st.so;
          const draw = now => {
            const S = SOCK[so.mode], e = S.ev[so.i], prev = S.ev.slice(0, so.i + 1);
            const cliF = (prev.slice().reverse().find(x => x.cli) || {}).cli || [], srvF = (prev.slice().reverse().find(x => x.srv) || {}).srv || [];
            let s = '';
            const box = (x, name, ip, fds, blk, act) => {
              let b = R(x, 30, 230, 220, act ? 'acc' : '', 12) + T(x + 14, 54, name, 'nb-b', 'start') + T(x + 216, 54, ip, 'nb-s', 'end');
              b += T(x + 14, 78, 'file descriptors', 'nb-s', 'start', 'style="font-size:9.5px"');
              fds.forEach((f, i) => b += R(x + 12, 86 + i * 34, 206, 28, 'dark', 6) + T(x + 22, 104 + i * 34, f, 'nb-w', 'start', 'style="font-size:10px"'));
              if (!fds.length) b += T(x + 115, 112, '(none yet)', 'nb-s', 'middle', 'style="font-style:italic"');
              b += R(x + 12, 206, 206, 30, blk ? 'badsoft' : 'alt', 15) + T(x + 115, 226, blk ? 'sleeping in ' + blk : 'running', 'nb-t', 'middle', blk ? 'class="nb-blink"' : '');
              return b;
            };
            s += box(16, 'client', '192.0.2.10', cliF, null, e.s === 'cli');
            const sb = e.sb || null;
            s += box(444, 'server', HOST, srvF, sb, e.s === 'srv');
            s += L(246, 150, 444, 150, 'thin') + T(345, 140, 'network', 'nb-s');
            if (e.pk) {
              const per = 750, k = Math.min(e.pk.length - 1, Math.floor((now - so.t0) / per)), tt = clamp(((now - so.t0) - k * per) / (per * 0.85), 0, 1);
              const [dir, lab] = e.pk[k], x = dir === 'r' ? 252 + (438 - 252) * ease(tt) : 438 - (438 - 252) * ease(tt);
              const w = lab.length * 7 + 18; s += R(x - w / 2, 141, w, 20, /SYN|FIN|ACK/.test(lab) ? 'hot' : 'full', 5) + T(x, 155, lab, 'nb-w', 'middle', 'style="font-size:10.5px"');
              s += T(345, 186, e.pk.map(p => p[1]).join(' → '), 'nb-s');
            }
            s += R(16, 268, 658, 112, 'alt', 12);
            s += T(30, 294, `${so.i + 1}/${S.ev.length}  ${e.s === 'cli' ? 'client' : 'server'}: ${e.call}`, 'nb-m', 'start', 'style="font-size:13px"');
            wrap(e.x.replace(/<[^>]+>/g, ''), 96).forEach((ln, i) => s += T(30, 318 + i * 18, esc(ln), 'nb-t', 'start', 'style="font-size:12.5px;font-weight:500"'));
            api.svg(SVG(W, 390, s));
          };
          const o = over(api, `<button class="sbtn" data-a="b">◀ Back</button><button class="sbtn pri" data-a="n">Next call ▶</button><button class="sbtn ${so.mode === 'tcp' ? 'pri' : ''}" data-m="tcp">TCP</button><button class="sbtn ${so.mode === 'udp' ? 'pri' : ''}" data-m="udp">UDP</button>`);
          onBtn(o, (b, d) => {
            const n = SOCK[so.mode].ev.length;
            if (d.a === 'n') so.i = (so.i + 1) % n; if (d.a === 'b') so.i = (so.i - 1 + n) % n;
            if (d.m) { so.mode = d.m; so.i = 0; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            so.t0 = performance.now(); api.refresh();
          });
          so.t0 = performance.now();
          anim(api, draw);
        },
        code: st => { const S = SOCK[st.so.mode]; return code(st.so.mode === 'tcp' ? 'TCP echo server and client' : 'UDP echo server and client', S.code, [S.ev[st.so.i].ln], 'py'); },
        panel: st => { const S = SOCK[st.so.mode], e = S.ev[st.so.i]; return { title: 'This call', rows: [{ k: 'Side', v: e.s === 'cli' ? 'client' : 'server' }, { k: 'System call', v: e.call.replace(/\(.*$/, '()'), hl: true }, { k: 'Packets on the wire', v: e.pk ? e.pk.map(p => p[1]).join(', ') : 'none' }], foot: st.so.mode === 'tcp' ? 'Notice how many calls send <b>nothing</b>: socket, bind, listen and accept only set up kernel state.' : 'UDP has no connection, so there is nothing to accept and nothing to close on the wire.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Who is listening? ss -tulpn', tag: 'Play',
        body: `<p><b>ss</b> (socket statistics) lists sockets: <b>-t</b> TCP, <b>-u</b> UDP, <b>-l</b> listening, <b>-p</b> process, <b>-n</b> numeric. The <b>local address</b> decides who can reach it: <b>0.0.0.0</b> or <b>[::]</b> means every interface, <b>127.0.0.1</b> means this machine only.</p>
               <p>Click a row. Start Redis, then scan from outside.</p>`,
        note: ['A real-world mistake', 'Databases and caches bound to 0.0.0.0 with no password are found by internet-wide scanners within hours. Binding to 127.0.0.1 (and a firewall: ' + nl('firewalls', 'Firewalls') + ') keeps them private.'],
        scene(api) {
          const st = api.st, ss = st.ss;
          const draw = () => {
            const rows = ssRows(ss.on); if (ss.sel >= rows.length) ss.sel = rows.length - 1;
            let s = R(16, 12, 658, 34 + rows.length * 21 + 26, 'term', 9);
            s += `<circle cx="29" cy="23" r="3.5" fill="#ff5f57"/><circle cx="41" cy="23" r="3.5" fill="#febc2e"/><circle cx="53" cy="23" r="3.5" fill="#28c840"/>`;
            s += `<text class="nb-tt" x="70" y="27"><tspan class="nb-tg">$</tspan> sudo ss -tulpn</text>`;
            const cx = [28, 66, 120, 168, 330, 340, 456], hy = 50;
            const head = ['Netid', 'State', 'Recv-Q', 'Send-Q', 'Local Address:Port', 'Peer Address:Port', 'Process'];
            head.forEach((h, i) => s += T(cx[i], hy, h, 'nb-tc', i === 4 ? 'end' : 'start', 'style="font-size:10.5px"'));
            rows.forEach((r, k) => {
              const y = hy + 20 + k * 21, sel = ss.sel === k, pub = r.ip !== '127.0.0.1';
              s += `<g data-id="r${k}">` + `<rect x="20" y="${y - 14}" width="650" height="19" rx="4" style="fill:${sel ? 'rgba(127,214,160,.18)' : 'transparent'}"/>`;
              const cells = [r.net, r.state, '0', String(r.bl), `${r.ip}:${r.port}`, r.ip === '[::]' ? '[::]:*' : '0.0.0.0:*', `users:(("${r.n}",pid=${r.pid},fd=${3 + (k % 4)}))`];
              cells.forEach((c, i) => s += T(cx[i], y, esc(c), i === 4 ? (pub ? 'nb-ty' : 'nb-tg') : 'nb-tt', i === 4 ? 'end' : 'start', 'style="font-size:10.5px"'));
              s += '</g>';
            });
            const by = 12 + 34 + rows.length * 21 + 26 + 12;
            s += T(20, by + 4, 'yellow = every interface (reachable from the network) · green = loopback only', 'nb-s', 'start', 'style="font-size:10px"');
            if (ss.scan) {
              const pubs = rows.filter(r => r.net === 'tcp' && r.ip !== '127.0.0.1').map(r => r.port);
              const lines = ['$ nmap -p 22,53,80,443,5432,6379 ' + HOST, 'PORT     STATE  SERVICE', ...SCAN.map(([p, n]) => { const op = pubs.includes(p); return [`${(p + '/tcp').padEnd(9)}${(op ? 'open' : 'closed').padEnd(7)}${n}${op && p === 6379 ? '   <-- exposed to the internet!' : ''}`, op ? (p === 6379 ? 'nb-tr' : 'nb-tg') : 'nb-tc']; })];
              s += term(16, by + 14, 658, Math.max(150, 400 - by - 14), lines, 'from another machine');
            }
            api.svg(SVG(W, 410, s));
          };
          onId(api, id => { ss.sel = +id.slice(1); draw(); api.refresh(); });
          const o = over(api, Object.keys(SVC).map(n => `<button class="sbtn ${ss.on[n] ? 'pri' : ''}" data-s="${n}">${n}</button>`).join('') + `<button class="sbtn" data-a="scan">🔍 Scan from outside</button>`);
          onBtn(o, (b, d) => {
            if (d.s) { ss.on[d.s] = !ss.on[d.s]; b.classList.toggle('pri', ss.on[d.s]); if (d.s === 'redis' && ss.on.redis) api.toast('Redis listens on 0.0.0.0:6379: every interface'); }
            if (d.a === 'scan') { ss.scan = true; if (ss.on.redis) later(api, () => api.toast('Port 6379 answers from the internet'), 200); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const r = ssRows(st.ss.on)[st.ss.sel]; return code('Bind address decides reachability (C)', ['struct sockaddr_in a = { .sin_family = AF_INET,', `                        .sin_port = htons(${r ? r.port : 0}) };`, r && r.ip === '127.0.0.1' ? 'a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);  // 127.0.0.1' : 'a.sin_addr.s_addr = htonl(INADDR_ANY);       // 0.0.0.0', 'bind(fd, (struct sockaddr *)&a, sizeof a);', r && r.net === 'tcp' ? `listen(fd, ${r.bl});    // shows as Send-Q` : '// UDP: no listen(); ss shows UNCONN', '', '# other handy views:', ['$ ss -tan state established   # live connections', 'sh'], ['$ ss -s                       # summary counts', 'sh'], ['$ sudo lsof -i :443           # who owns a port', 'sh']], [2, 4]); },
        panel: st => { const r = ssRows(st.ss.on)[st.ss.sel]; if (!r) return { title: 'Row', rows: [{ k: 'Nothing listening', v: '–' }] }; const pub = r.ip !== '127.0.0.1'; return { title: `${r.n} · ${r.net}/${r.port}`, rows: [{ k: 'State', sub: r.net === 'udp' ? 'UDP has no LISTEN' : 'waiting for SYNs', v: r.state }, { k: 'Bound to', v: r.ip, hl: true }, { k: 'Reachable from', v: pub ? 'the network' : 'this host only' }, { k: 'Send-Q', sub: r.state === 'LISTEN' ? 'max accept backlog' : 'unsent bytes', v: r.bl }, { k: 'Process', v: r.n + ' (pid ' + r.pid + ')' }], foot: 'For a LISTEN socket, Recv-Q is connections waiting for accept() and Send-Q is the backlog limit. PIDs here are illustrative.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Ephemeral ports run out', tag: 'Deep dive',
        body: `<p>A proxy opening fresh connections to one backend needs a <b>unique source port</b> for each, since the other four tuple fields never change. Closed connections still hold their port for 60 s in <b>TIME_WAIT</b>. At 470 new connections a second, Linux's 28,232 default ports are gone, and connect() fails with <b>EADDRNOTAVAIL</b>.</p>`,
        note: ['SO_REUSEPORT', 'Since Linux 3.9 (2013) many processes can each bind their own socket to the same port with <b>SO_REUSEPORT</b>. The kernel hashes each new connection\'s 4-tuple to pick one, spreading load without one shared accept queue. nginx enables it with <code>listen 443 reuseport</code>.'],
        scene(api) {
          const st = api.st, ep = st.ep;
          const cap = () => (ep.wide ? 64512 : 28232) * ep.be;
          const need = () => (ep.pool ? ep.rate / 20 : ep.rate) * TW;
          let last = performance.now();
          const drawEx = now => {
            const dt = (now - last) / 1000; last = now; ep.t = Math.min(TW * 1.3, ep.t + dt * 12);
            const used = Math.min(need() * Math.min(1, ep.t / TW), cap()), full = need() * Math.min(1, ep.t / TW) >= cap();
            let s = T(20, 22, `proxy 10.0.0.2 → backend${ep.be > 1 ? 's' : ''} 10.0.0.5${ep.be > 1 ? '…' + (4 + ep.be) : ''}:80 · new connections: ${ep.rate}/s${ep.pool ? ' (pooled: ' + ep.rate / 20 + '/s really opened)' : ''}`, 'nb-b', 'start', 'style="font-size:12.5px"');
            s += T(20, 40, `simulated time ${Math.floor(ep.t)} s (12× speed) · each square = ${fmt(cap() / 200)} ports`, 'nb-s', 'start');
            const frac = used / cap(), nfill = Math.round(frac * 200);
            for (let i = 0; i < 200; i++) { const x = 20 + (i % 25) * 26, y = 54 + Math.floor(i / 25) * 26; s += R(x, y, 22, 22, i < nfill ? (full ? 'bad' : 'hot') : 'alt', 4); }
            const by = 54 + 8 * 26 + 10;
            s += R(20, by, 646, 54, full ? 'badsoft' : 'goodsoft', 10);
            s += T(34, by + 22, `${fmt(used)} of ${fmt(cap())} source ports in use (mostly TIME_WAIT)`, 'nb-m', 'start');
            s += T(34, by + 42, full ? `connect(): EADDRNOTAVAIL "Cannot assign requested address" · ${fmt((ep.pool ? ep.rate / 20 : ep.rate) - cap() / TW)} failures/s` : `steady state needs ${fmt(need())} ports · sustainable up to ${fmt(cap() / TW * (ep.pool ? 20 : 1))} conn/s`, full ? 'nb-b' : 'nb-s', 'start', full ? 'style="fill:var(--bad);font-size:12px"' : '');
            api.svg(SVG(W, 400, s));
            if (full && !ep.warned) { ep.warned = true; api.toast('Out of ephemeral ports'); }
          };
          const drawRp = now => {
            let s = T(20, 22, ep.rp ? 'SO_REUSEPORT: 4 sockets on :443, kernel hashes the 4-tuple' : 'one shared listening socket: every idle worker is woken', 'nb-b', 'start', 'style="font-size:12.5px"');
            s += R(20, 150, 120, 80, 'alt', 12) + T(80, 186, 'new', 'nb-s') + T(80, 202, 'connections', 'nb-b', 'middle', 'style="font-size:12px"');
            if (!ep.rp) s += R(220, 160, 110, 60, 'dark', 10) + T(275, 186, 'one queue', 'nb-wb', 'middle', 'style="font-size:12px"') + T(275, 204, 'fd on :443', 'nb-w', 'middle', 'style="font-size:10px"');
            const mx = Math.max(1, ...ep.wk);
            for (let w = 0; w < 4; w++) {
              const y = 60 + w * 82;
              if (ep.rp) s += R(220, y + 8, 110, 44, 'dark', 8) + T(275, y + 35, 'socket ' + (w + 1) + ' :443', 'nb-w', 'middle', 'style="font-size:10px"');
              s += L(ep.rp ? 330 : 330, ep.rp ? y + 30 : 190, 400, y + 30, 'thin');
              s += R(400, y + 8, 120, 44, ep.wake && now - ep.wake < 400 && !ep.rp ? 'on' : '', 8) + T(460, y + 35, 'worker ' + (w + 1), 'nb-t', 'middle');
              s += R(536, y + 18, 130 * ep.wk[w] / mx, 24, 'full', 4) + T(540, y + 14, ep.wk[w] + ' accepted', 'nb-s', 'start', 'style="font-size:9.5px"');
            }
            ep.fl = ep.fl.filter(f => {
              const tt = (now - f.t0) / 800; if (tt >= 1) return false;
              const y = 60 + f.w * 82 + 30, pts = ep.rp ? [[140, 190], [220, y], [400, y]] : [[140, 190], [220, 190], [330, 190], [400, y]];
              const [x, yy] = along(pts, ease(tt)); s += C(x, yy, 6, 'on'); return true;
            });
            if (!ep.rp && ep.wake && now - ep.wake < 400) s += T(460, 392, 'all 4 woke, 1 won: "thundering herd"', 'nb-s', 'middle', 'style="fill:var(--bad)"');
            api.svg(SVG(W, 400, s));
          };
          anim(api, now => ep.tab === 'ex' ? drawEx(now) : drawRp(now));
          const ctrls = () => ep.tab === 'ex'
            ? tabs([['ex', 'Port exhaustion'], ['rp', 'SO_REUSEPORT']], ep.tab) + sm('ep-r', 'conn/s', 50, 1500, ep.rate, 50) + `<button class="sbtn ${ep.pool ? 'pri' : ''}" data-f="pool">Keep-alive pool</button><button class="sbtn ${ep.wide ? 'pri' : ''}" data-f="wide">Wider range</button><button class="sbtn" data-f="be">Backends: ${ep.be}</button>`
            : tabs([['ex', 'Port exhaustion'], ['rp', 'SO_REUSEPORT']], ep.tab) + `<button class="sbtn ${ep.rp ? '' : 'pri'}" data-r="0">Shared socket</button><button class="sbtn ${ep.rp ? 'pri' : ''}" data-r="1">SO_REUSEPORT</button><button class="sbtn" data-a="burst">Send 12 connections</button>`;
          const o = over(api, '');
          const wire = () => { o.innerHTML = ctrls(); if (ep.tab === 'ex') bind(o, 'ep-r', v => { ep.rate = v; ep.t = 0; ep.warned = false; api.refresh(); }); };
          wire();
          onBtn(o, (b, d) => {
            if (d.tab) { ep.tab = d.tab; wire(); }
            if (d.f === 'pool') { ep.pool = !ep.pool; } if (d.f === 'wide') ep.wide = !ep.wide; if (d.f === 'be') ep.be = ep.be % 4 + 1;
            if (d.f) { ep.t = 0; ep.warned = false; wire(); }
            if (d.r) { ep.rp = d.r === '1'; ep.wk = [0, 0, 0, 0]; wire(); }
            if (d.a === 'burst') for (let k = 0; k < 12; k++) later(api, () => {
              const tuple = `198.51.100.${(Math.random() * 250) | 0}:${ephem()}`; let w;
              if (ep.rp) w = fnv(tuple) % 4; else { w = [0, 0, 1, 0, 2, 0, 0, 1][(Math.random() * 8) | 0]; ep.wake = performance.now(); }
              ep.wk[w]++; ep.fl.push({ w, t0: performance.now() }); api.refresh();
            }, k * 160);
            api.refresh();
          });
        },
        code: st => st.ep.tab === 'ex' ? code('Diagnose and fix', [['$ sysctl net.ipv4.ip_local_port_range', 'sh'], [st.ep.wide ? 'net.ipv4.ip_local_port_range = 1024 65535' : 'net.ipv4.ip_local_port_range = 32768 60999', 'txt'], ['$ ss -tan state time-wait | wc -l', 'sh'], [String(Math.min((st.ep.pool ? st.ep.rate / 20 : st.ep.rate) * TW, (st.ep.wide ? 64512 : 28232) * st.ep.be)), 'txt'], '', '# fixes, best first:', '# 1. reuse connections (HTTP keep-alive pools)', '# 2. spread over more backend IPs or ports', ['$ sysctl -w net.ipv4.ip_local_port_range="1024 65535"', 'sh'], ['$ sysctl -w net.ipv4.tcp_tw_reuse=1   # outgoing only', 'sh']], [st.ep.pool ? 6 : st.ep.be > 1 ? 7 : st.ep.wide ? 8 : 3]) : code('One socket per worker (C)', ['int fd = socket(AF_INET, SOCK_STREAM, 0);', 'int one = 1;', 'setsockopt(fd, SOL_SOCKET, SO_REUSEPORT, &one, sizeof one);', 'bind(fd, (struct sockaddr *)&addr, sizeof addr);  // :443', 'listen(fd, 511);', '// run this in each of 4 worker processes:', '// the kernel picks a socket by hash(saddr, sport,', '// daddr, dport), so each worker has its own queue'], st.ep.rp ? [2] : [0]),
        panel: st => { const ep = st.ep; if (ep.tab === 'rp') return { title: 'Accepted per worker', rows: ep.wk.map((n, i) => ({ k: 'Worker ' + (i + 1), v: n })), foot: ep.rp ? 'The hash spreads connections roughly evenly, and only one worker wakes per connection.' : 'With a shared socket the busiest-looking worker often wins again and again, and every wakeup costs CPU. Distribution here is illustrative.' }; const c = (ep.wide ? 64512 : 28232) * ep.be; return { title: 'Port budget', rows: [{ k: 'Ports per backend IP', v: fmt(ep.wide ? 64512 : 28232) }, { k: 'Backends', v: ep.be }, { k: 'TIME_WAIT', v: TW + ' s' }, { k: 'Max new conn/s', sub: 'ports ÷ 60 s', v: fmt(c / TW), hl: true }, { k: 'Opened per second', v: fmt(ep.pool ? ep.rate / 20 : ep.rate) }], foot: 'The limit is per destination: the kernel can reuse a source port for a different backend address, because the 4-tuple then differs.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Ports pick the program; the 5-tuple picks the connection. UDP is an 8-byte envelope that wins when late data is worthless or a handshake costs too much. Under every language sits the same sockets API. Click a slab. Next: what TCP does with all those header fields.</p>`,
        quiz: [
          { q: 'A server has 10,000 connections, all on port 443. What lets the kernel deliver each packet to the right socket?', o: ['The destination port', 'The full 5-tuple, including the client\'s source IP and port', 'The MAC address', 'The packet size'], a: 1, why: 'Destination IP and port are the same for all of them; source IP and ephemeral source port differ.' },
          { q: 'Why does a voice call prefer UDP?', o: ['UDP packets are smaller, so never lost', 'A late packet is useless, and TCP would stall everything behind a loss', 'UDP is encrypted', 'TCP cannot carry audio'], a: 1, why: 'Head-of-line blocking turns one loss into many late packets; UDP lets the codec conceal a single 20 ms gap.' },
          { q: 'ss shows postgres on 127.0.0.1:5432. Who can connect?', o: ['Anyone on the internet', 'Only programs on the same machine', 'Only the local subnet', 'Nobody, it is closed'], a: 1, why: '127.0.0.1 is the loopback interface; 0.0.0.0 would mean every interface.' },
        ],
        scene(api) { recap(api, [['ep', 'EPHEMERAL', '28,232 ports ÷ 60 s TIME_WAIT'], ['ss', 'ss -tulpn', '0.0.0.0 = everyone, 127.0.0.1 = local'], ['sock', 'SOCKETS', 'socket bind listen accept connect'], ['voice', 'LATE = LOST', 'real-time picks UDP'], ['hdr', 'UDP HEADER', '8 bytes: ports, length, checksum'], ['tup', '5-TUPLE', 'proto + 2 IPs + 2 ports'], ['port', 'PORTS', '16 bits pick the program']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Port', sub: '16-bit, per protocol', v: '0–65535' }, { k: '5-tuple', sub: 'identifies a connection', v: 'demux' }, { k: 'UDP header', sub: 'no ACKs, no order', v: '8 B' }, { k: 'Jitter buffer', sub: 'late = dropped', v: 'RTP' }, { k: 'Sockets API', sub: 'BSD, 1983', v: 'fd' }, { k: 'Ephemeral range', sub: 'Linux default', v: '32768–60999' }] }),
      },
    ],
  });
})();
