// Networks course · NETA helper (guarded copy, shared by the Basics lessons)
(() => {
  // Shared helpers for the Computer Networks course. Every lesson carries this guarded copy,
  // because load order is not guaranteed.
  window.NETA = window.NETA || (() => {
    if (!document.getElementById('na-css')) {
      const css = document.createElement('style'); css.id = 'na-css';
      css.textContent = `svg .na-t{fill:var(--ink);font:600 12px var(--sans)} svg .na-b{fill:var(--ink);font:800 14px var(--sans)} svg .na-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .na-s{fill:var(--ink2);font:600 11px var(--mono)} svg .na-m{fill:var(--ink);font:700 12px var(--mono)} svg .na-w{fill:#fff;font:700 12px var(--mono)} svg .na-wb{fill:#fff;font:800 14px var(--sans)}
        svg .na-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .na-r.alt{fill:var(--panel2)} svg .na-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .na-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .na-r.full{fill:var(--accent);stroke:var(--accent)} svg .na-r.hot{fill:var(--on);stroke:var(--on)}
        svg .na-r.bad{fill:var(--bad);stroke:var(--bad)} svg .na-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .na-r.good{fill:#3fa34d;stroke:#3fa34d} svg .na-r.goodsoft{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
        svg .na-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .na-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .na-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .na-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .na-r.term{fill:#1b1d22;stroke:#30333a}
        svg .na-r.c0{fill:#7a5cc7;stroke:#7a5cc7} svg .na-r.c1{fill:#2f80d1;stroke:#2f80d1} svg .na-r.c2{fill:#d08a1e;stroke:#d08a1e} svg .na-r.c3{fill:#3a9a4a;stroke:#3a9a4a} svg .na-r.c4{fill:#c2477a;stroke:#c2477a}
        svg .na-r.s0{fill:color-mix(in srgb,#7a5cc7 22%,var(--panel));stroke:#7a5cc7} svg .na-r.s1{fill:color-mix(in srgb,#2f80d1 22%,var(--panel));stroke:#2f80d1} svg .na-r.s2{fill:color-mix(in srgb,#d08a1e 22%,var(--panel));stroke:#d08a1e} svg .na-r.s3{fill:color-mix(in srgb,#3a9a4a 22%,var(--panel));stroke:#3a9a4a} svg .na-r.s4{fill:color-mix(in srgb,#c2477a 22%,var(--panel));stroke:#c2477a}
        svg .na-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .na-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .na-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .na-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .na-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .na-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .na-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:na-flow .5s linear infinite}
        svg .na-l.acc{stroke:var(--accent);stroke-width:2.5} svg .na-l.on{stroke:var(--on);stroke-width:3} svg .na-l.bad{stroke:var(--bad);stroke-width:2.5} svg .na-l.good{stroke:#3fa34d;stroke-width:2.5}
        svg .na-l.thin{stroke-width:1;stroke:var(--line)} svg .na-l.dash{stroke-dasharray:5 4} svg .na-l.fat{stroke-width:5}
        svg .na-dot{fill:var(--accent)} svg .na-dot.on{fill:var(--on)} svg .na-dot.bad{fill:var(--bad)} svg .na-dot.good{fill:#3fa34d} svg .na-dot.ink{fill:var(--ink3)}
        svg .na-land{fill:color-mix(in srgb,var(--ink3) 22%,var(--panel));stroke:color-mix(in srgb,var(--ink3) 40%,var(--panel));stroke-width:1}
        svg .na-sea{fill:color-mix(in srgb,var(--accent) 7%,var(--panel))}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .na-r{stroke:var(--accent);stroke-width:2.5}
        a.na-a{color:var(--accent);font-weight:700}
        svg .na-pop{animation:na-pop .35s ease-out} @keyframes na-pop{from{opacity:0}}
        @keyframes na-flow{to{stroke-dashoffset:-14}} @keyframes na-blink{50%{opacity:.2}} svg .na-blink{animation:na-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="na-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="na-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="na-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="na-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="na-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'na-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="na-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="na-l ${c}" d="${d}" ${ex}/>`;
    const C = (x, y, r, c = '', ex = '') => `<circle class="na-dot ${c}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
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
        if (!c) c = t.startsWith('$ ') ? 'p' : t.startsWith(';') ? 'na-tc' : 'na-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'na-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="na-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="na-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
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
    const nl = (id, label) => `<a class="na-a" href="#/${id}">${label}</a>`;
    const onHover = (api, fn) => { api.stage.addEventListener('mouseover', e => { const g = e.target.closest('[data-h]'); if (g) fn(g.dataset.h, g); }); };
    const cc = (id, label) => `<a class="na-a" href="../computer/index.html#/${id}">${label}</a>`;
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
    return { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, hlLine, over, every, anim, onId, onBtn, ease, cc, nl, onHover, slider, recap };
  })();
})();
// Networks course · Layers & Packets
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, onHover, slider, recap } = window.NETA;
  const W = 690;

  // ---------- step 1: a tiny network ----------
  const NODES = {
    laptop: { x: 80, y: 90, n: 'Laptop', ip: '192.168.1.20' },
    phone: { x: 80, y: 230, n: 'Phone', ip: '192.168.1.31' },
    printer: { x: 80, y: 370, n: 'Printer', ip: '192.168.1.40' },
    home: { x: 270, y: 230, n: 'Home router', ip: '192.168.1.1' },
    isp: { x: 430, y: 230, n: 'ISP router', ip: '100.64.0.1' },
    core: { x: 560, y: 120, n: 'Internet core', ip: 'many routers' },
    server: { x: 600, y: 370, n: 'Web server', ip: '203.0.113.80' },
  };
  const LINKS = [['laptop', 'home', 'Wi-Fi'], ['phone', 'home', 'Wi-Fi'], ['printer', 'home', 'cable'], ['home', 'isp', 'fibre'], ['isp', 'core', 'fibre'], ['core', 'server', 'fibre'], ['isp', 'server', 'fibre']];
  const ENDS = ['laptop', 'phone', 'printer', 'server'];
  function bfs(a, b) {
    const prev = { [a]: null }, q = [a];
    while (q.length) { const u = q.shift(); if (u === b) break; LINKS.forEach(([x, y]) => { const v = x === u ? y : y === u ? x : null; if (v && !(v in prev)) { prev[v] = u; q.push(v); } }); }
    const path = []; for (let u = b; u; u = prev[u]) path.unshift(u); return path;
  }

  // ---------- step 2: encapsulation ----------
  const HTTP = 'GET / HTTP/1.1\r\nHost: example.com\r\n\r\n';
  const SEG = { eth: ['Ethernet', 14, 0], ip: ['IP', 20, 1], tcp: ['TCP', 20, 2], http: ['HTTP', HTTP.length, 3], fcs: ['FCS', 4, 0] };
  // phases: [where, layerRow, segments present, caption]
  const PH = [
    ['L', 0, ['http'], 'The browser writes an HTTP request: just text, 37 bytes.'],
    ['L', 1, ['tcp', 'http'], 'Transport (TCP) adds 20 bytes: ports 51514 → 80, a sequence number.'],
    ['L', 2, ['ip', 'tcp', 'http'], 'Network (IP) adds 20 bytes: from 192.168.1.20 to 203.0.113.80, TTL 64.'],
    ['L', 3, ['eth', 'ip', 'tcp', 'http', 'fcs'], 'Link (Ethernet) adds 14 bytes in front, 4 behind: MAC addresses and a checksum.'],
    ['w1', 3, ['eth', 'ip', 'tcp', 'http', 'fcs'], 'Bits on the wire to the router, the next hop.'],
    ['M', 2, ['ip', 'tcp', 'http'], 'Router strips the Ethernet envelope, reads the IP header, TTL 64 → 63.'],
    ['M', 3, ['eth', 'ip', 'tcp', 'http', 'fcs'], 'Router wraps it in a NEW link header for the next link. IP stays the same.'],
    ['w2', 3, ['eth', 'ip', 'tcp', 'http', 'fcs'], 'Across the next link to the server.'],
    ['S', 3, ['eth', 'ip', 'tcp', 'http', 'fcs'], 'Server\'s link layer checks the checksum and the MAC: it\'s for me.'],
    ['S', 2, ['ip', 'tcp', 'http'], 'IP: destination 203.0.113.80 is me. Unwrap.'],
    ['S', 1, ['tcp', 'http'], 'TCP: port 80 belongs to the web server program. Unwrap.'],
    ['S', 0, ['http'], 'The web server reads exactly the text the browser wrote.'],
  ];
  const LAYN = ['Application', 'Transport', 'Network', 'Link'];
  const LAYP = ['HTTP', 'TCP', 'IP', 'Ethernet'];

  // ---------- step 3: OSI vs TCP/IP ----------
  const OSI = [
    { n: 'Application', k: 7, m: 0, pdu: 'data', ex: 'HTTP, DNS, SMTP, SSH', dev: 'web servers, L7 load balancers', adr: 'URLs, names' },
    { n: 'Presentation', k: 6, m: 0, pdu: 'data', ex: 'encodings, compression, TLS (roughly)', dev: 'none of its own', adr: '–' },
    { n: 'Session', k: 5, m: 0, pdu: 'data', ex: 'session setup and resume (roughly)', dev: 'none of its own', adr: '–' },
    { n: 'Transport', k: 4, m: 1, pdu: 'segment / datagram', ex: 'TCP, UDP, QUIC', dev: 'L4 load balancers, firewalls', adr: 'port numbers' },
    { n: 'Network', k: 3, m: 2, pdu: 'packet', ex: 'IPv4, IPv6, ICMP', dev: 'routers', adr: 'IP addresses' },
    { n: 'Data link', k: 2, m: 3, pdu: 'frame', ex: 'Ethernet, Wi-Fi (802.11), ARP', dev: 'switches, access points', adr: 'MAC addresses' },
    { n: 'Physical', k: 1, m: 3, pdu: 'bits / symbols', ex: 'copper pairs, fibre, radio', dev: 'cables, hubs, repeaters', adr: '–' },
  ];
  const TCPIP = ['Application', 'Transport', 'Internet', 'Link'];

  // ---------- step 4: a real packet ----------
  function buildPacket() {
    const b = [];
    const push = (...xs) => xs.forEach(x => b.push(x & 255));
    const p16 = v => push(v >> 8, v);
    const p32 = v => push(v >>> 24, v >>> 16, v >>> 8, v);
    const DST = [0xa4, 0x91, 0xb1, 0x2c, 0x07, 0xe3], SRC = [0x3c, 0x22, 0xfb, 0x9a, 0x41, 0x0c];
    push(...DST, ...SRC); p16(0x0800);
    const ipStart = b.length, payload = [...HTTP].map(c => c.charCodeAt(0)), tlen = 20 + 20 + payload.length;
    push(0x45, 0x00); p16(tlen); p16(0x1c46); p16(0x4000); push(64, 6); p16(0); push(192, 168, 1, 20, 203, 0, 113, 80);
    const csum = arr => { let s = 0; for (let i = 0; i < arr.length; i += 2) s += (arr[i] << 8) + (arr[i + 1] || 0); while (s >> 16) s = (s & 0xffff) + (s >> 16); return (~s) & 0xffff; };
    const ipc = csum(b.slice(ipStart, ipStart + 20)); b[ipStart + 10] = ipc >> 8; b[ipStart + 11] = ipc & 255;
    const tcpStart = b.length;
    p16(51514); p16(80); p32(0x6b3c90a1); p32(0x2f11d204); push(0x50, 0x18); p16(501); p16(0); p16(0);
    push(...payload);
    const pseudo = [192, 168, 1, 20, 203, 0, 113, 80, 0, 6, (20 + payload.length) >> 8, (20 + payload.length) & 255];
    const tc = csum(pseudo.concat(b.slice(tcpStart))); b[tcpStart + 16] = tc >> 8; b[tcpStart + 17] = tc & 255;
    return b;
  }
  const PKT = buildPacket();
  const hx = (a, i, n) => a.slice(i, i + n).map(v => v.toString(16).padStart(2, '0')).join(' ');
  const u16 = i => (PKT[i] << 8) | PKT[i + 1], u32 = i => ((PKT[i] << 24) >>> 0) + (PKT[i + 1] << 16) + (PKT[i + 2] << 8) + PKT[i + 3];
  const mac = i => hx(PKT, i, 6).replace(/ /g, ':'), ip4 = i => PKT.slice(i, i + 4).join('.');
  // [start, len, layer(0 eth,1 ip,2 tcp,3 http), name, decoded, explanation]
  const FIELDS = [
    [0, 6, 0, 'Destination MAC', () => mac(0), 'The next hop on this link: the home router, not the web server.'],
    [6, 6, 0, 'Source MAC', () => mac(6), 'This laptop\'s network card.'],
    [12, 2, 0, 'EtherType', () => '0x0800 = IPv4', 'What is inside: 0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP.'],
    [14, 1, 1, 'Version + header length', () => 'v4, 5 words = 20 bytes', 'High nibble 4 = IPv4; low nibble counts 32-bit words.'],
    [15, 1, 1, 'DSCP / ECN', () => '0x00', 'Priority marking and congestion signals. Usually zero.'],
    [16, 2, 1, 'Total length', () => u16(16) + ' bytes', 'IP header + TCP header + data.'],
    [18, 2, 1, 'Identification', () => '0x' + u16(18).toString(16), 'Groups the pieces if the packet is ever fragmented.'],
    [20, 2, 1, 'Flags + fragment offset', () => 'DF (don\'t fragment)', 'Modern stacks set DF and discover the path MTU instead.'],
    [22, 1, 1, 'TTL', () => PKT[22] + ' hops', 'Each router subtracts 1; at 0 the packet is dropped.'],
    [23, 1, 1, 'Protocol', () => '6 = TCP', 'Which transport header follows: 6 TCP, 17 UDP, 1 ICMP.'],
    [24, 2, 1, 'Header checksum', () => '0x' + u16(24).toString(16).padStart(4, '0'), 'Real one\'s-complement sum over the 20 header bytes. Routers recompute it after changing TTL.'],
    [26, 4, 1, 'Source IP', () => ip4(26), 'The laptop (a private address; NAT will rewrite it).'],
    [30, 4, 1, 'Destination IP', () => ip4(30), 'The web server. Stays the same across every hop.'],
    [34, 2, 2, 'Source port', () => String(u16(34)), 'A temporary port the OS picked for this connection.'],
    [36, 2, 2, 'Destination port', () => u16(36) + ' (HTTP)', 'Which program on the server: 80 is plain HTTP.'],
    [38, 4, 2, 'Sequence number', () => String(u32(38)), 'Byte position of this data in the stream, so the receiver can reorder.'],
    [42, 4, 2, 'Acknowledgment', () => String(u32(42)), 'The next byte expected from the other side.'],
    [46, 1, 2, 'Data offset', () => '5 words = 20 bytes', 'Length of the TCP header (options would make it longer).'],
    [47, 1, 2, 'Flags', () => 'PSH, ACK', 'ACK: the ack number is valid. PSH: hand this to the app now.'],
    [48, 2, 2, 'Window', () => String(u16(48)), 'How much more data the sender of this segment can receive (scaled).'],
    [50, 2, 2, 'Checksum', () => '0x' + u16(50).toString(16).padStart(4, '0'), 'Covers TCP header, data and a pseudo-header of the IP addresses.'],
    [52, 2, 2, 'Urgent pointer', () => '0', 'Almost never used.'],
    [54, HTTP.length, 3, 'HTTP request', () => 'GET / HTTP/1.1, Host: example.com', 'Plain text with \\r\\n line endings, then a blank line.'],
  ];
  const fieldAt = i => FIELDS.findIndex(f => i >= f[0] && i < f[0] + f[1]);
  const LCOL = ['Ethernet', 'IPv4', 'TCP', 'HTTP'];

  // ---------- step 5: circuit vs packet ----------
  function trafficPlan(load, seed) {
    const r = rng(seed), arr = [[], [], []];
    for (let u = 0; u < 3; u++) { let on = r() < 0.5; for (let t = 0; t < 400; t++) { if (r() < (on ? 0.12 : load)) on = !on; arr[u].push(on && r() < 0.8 ? 1 : 0); } }
    return arr;
  }
  function simSwitch(plan, ticks) {
    const res = {};
    ['circ', 'pkt'].forEach(mode => {
      const q = [[], [], []], slots = []; let busy = 0, waits = 0, sent = 0, fifo = [];
      for (let t = 0; t < ticks; t++) {
        for (let u = 0; u < 3; u++) if (plan[u][t]) { q[u].push(t); fifo.push([u, t]); }
        let used = -1;
        if (mode === 'circ') { const u = t % 3; if (q[u].length) { waits += t - q[u].shift(); used = u; } }
        else if (fifo.length) { const [u, at] = fifo.shift(); q[u].shift(); waits += t - at; used = u; }
        if (used >= 0) { busy++; sent++; }
        slots.push([used, t % 3]);
      }
      res[mode] = { slots, busy, waits, sent, q: q.map(x => x.length) };
    });
    return res;
  }

  // ---------- step 6: hourglass ----------
  const HG = [
    ['app', ['HTTP', 'DNS', 'SMTP', 'SSH', 'WebRTC']],
    ['tr', ['TCP', 'UDP', 'QUIC']],
    ['ip', ['IP']],
    ['link', ['Ethernet', 'Wi-Fi', '4G / 5G', 'DOCSIS', 'PON']],
    ['phy', ['copper', 'radio', 'fibre']],
  ];
  const LEAK = {
    mtu: { n: 'MTU', hit: ['IP', 'Ethernet', 'TCP'], t: 'Ethernet carries at most 1500 bytes per frame. A VPN tunnel adds ~60 bytes of its own headers, so full-size packets no longer fit. If the ICMP "packet too big" replies are filtered, connections hang right after the handshake: a <b>PMTU black hole</b>.' },
    nat: { n: 'NAT', hit: ['IP', 'SSH', 'WebRTC', 'TCP', 'UDP'], t: 'IP was designed end-to-end: every host reachable by its address. <b>NAT</b> rewrites addresses and ports, so incoming connections fail and protocols that carry addresses inside their data (FTP, SIP) need special helpers. Video calls need tricks to get through.' },
    oss: { n: 'Middleboxes', hit: ['TCP', 'QUIC', 'UDP'], t: 'Firewalls and "accelerators" peek at TCP headers and drop what they don\'t recognise, so new TCP features barely deploy: <b>ossification</b>. QUIC escapes by running over UDP and encrypting almost all of its own header.' },
    wl: { n: 'Wireless loss', hit: ['TCP', 'Wi-Fi', '4G / 5G', 'radio'], t: 'Classic TCP reads a lost packet as <b>congestion</b> and slows down. On radio, loss is often just noise. Wi-Fi and 4G hide it with link-layer retries, trading loss for extra delay, so the layers aren\'t truly independent.' },
  };

  const css = document.createElement('style');
  css.textContent = `svg .layers-bit{font:700 10px var(--mono);fill:var(--on)}`;
  document.head.appendChild(css);

  Course.register({
    id: 'layers',
    state: () => ({
      nw: { a: 'laptop', b: 'server', pick: null, t0: 0, sent: 0 },
      en: { i: 0 },
      osi: { sel: 4 },
      hx: { f: 12 },
      sw: { load: 0.06, t: 40, run: true },
      hg: { leak: null, sel: ['HTTP', 'Wi-Fi'] },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'What is a network?', tag: 'Concept',
        body: `<p>A <b>network</b> is devices joined by <b>links</b> (cables, radio, fibre) that follow shared rules called <b>protocols</b>. Data never travels as one long stream: it is cut into small chunks called <b>packets</b>, each carrying the address it is going to.</p>
               <p>Click a device to send from it, then another to send to it.</p>`,
        note: ['Start gently', 'New to all this? The ' + cc('network', 'Networks') + ' lesson in The Machine Inside is a 10-minute warm-up. This course goes much deeper, starting right here.'],
        scene(api) {
          const st = api.st, nw = st.nw;
          const draw = now => {
            const path = bfs(nw.a, nw.b), f = ((now - nw.t0) / 900) % path.length;
            let s = '';
            LINKS.forEach(([a, b, m]) => {
              const A = NODES[a], B = NODES[b], on = path.some((u, i) => i && ((path[i - 1] === a && u === b) || (path[i - 1] === b && u === a)));
              s += L(A.x, A.y, B.x, B.y, on ? 'on' : '') + T((A.x + B.x) / 2, (A.y + B.y) / 2 - 6, m, 'na-s');
            });
            Object.entries(NODES).forEach(([k, n]) => {
              const end = ENDS.includes(k), sel = k === nw.a || k === nw.b, pk = nw.pick === k;
              const w = 118, h = 50;
              s += `<g data-id="${k}">` + R(n.x - w / 2, n.y - h / 2, w, h, pk ? 'on' : k === nw.a ? 'acc' : k === nw.b ? 'goodsoft' : end ? '' : 'alt', 10) + T(n.x, n.y - 3, n.n, 'na-b', 'middle', 'style="font-size:13px"') + T(n.x, n.y + 14, n.ip, 'na-s') + '</g>';
              if (k === nw.a) s += T(n.x, n.y - 32, 'FROM', 'na-s', 'middle', 'style="fill:var(--accent)"');
              if (k === nw.b) s += T(n.x, n.y - 32, 'TO', 'na-s', 'middle', 'style="fill:#3fa34d"');
            });
            if (!nw.pick && path.length > 1) {
              const seg = Math.floor(f), tt = ease(f - seg);
              if (seg < path.length - 1) {
                const A = NODES[path[seg]], B = NODES[path[seg + 1]], x = A.x + (B.x - A.x) * tt, y = A.y + (B.y - A.y) * tt;
                s += R(x - 22, y - 10, 44, 20, 'hot', 5) + T(x, y + 4, 'pkt', 'na-w', 'middle', 'style="font-size:10px"');
              }
            }
            const msg = nw.pick ? `From ${NODES[nw.pick].n}. Now click where to send it.` : `${NODES[nw.a].n} → ${NODES[nw.b].n}: ${path.length - 1} link${path.length > 2 ? 's' : ''}, passing ${Math.max(0, path.length - 2)} box${path.length - 2 === 1 ? '' : 'es'} in between.`;
            s += R(16, 420, 658, 38, 'alt', 10) + T(345, 444, esc(msg), 'na-m');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => {
            if (!ENDS.includes(id)) { api.toast(NODES[id].n + ' only passes packets along; pick a laptop, phone, printer or server'); return; }
            if (!nw.pick) { nw.pick = id; }
            else if (id !== nw.pick) { nw.a = nw.pick; nw.b = id; nw.pick = null; nw.t0 = performance.now(); nw.sent++; api.refresh(); }
          });
          anim(api, draw);
        },
        code: st => { const p = bfs(st.nw.a, st.nw.b), dst = NODES[st.nw.b], hops = p.length - 1, ttl = 64 - Math.max(0, p.length - 2) - (st.nw.b === 'server' ? 8 : 0); return code('Is it reachable? (times illustrative)', [`$ ping -c 3 ${dst.ip}`, `PING ${dst.ip} (${dst.ip}) 56(84) bytes of data.`, ...[1, 2, 3].map(i => `64 bytes from ${dst.ip}: icmp_seq=${i} ttl=${ttl} time=${(hops * (st.nw.b === 'server' ? 4.1 : 1.6) + i * 0.3).toFixed(1)} ms`), `--- ${dst.ip} ping statistics ---`, '3 packets transmitted, 3 received, 0% packet loss'], [2], 'sh'); },
        panel: st => { const p = bfs(st.nw.a, st.nw.b); return { title: 'This trip', rows: [{ k: 'From', v: NODES[st.nw.a].n }, { k: 'To', v: NODES[st.nw.b].n }, { k: 'Links crossed', v: p.length - 1, hl: true }, { k: 'Path', v: p.map(x => NODES[x].n.split(' ')[0]).join(' → ') }], foot: 'Every box in between reads only the <b>address</b> on the packet and passes it on. Ping\'s <code>ttl</code> drops by one at each router, so it hints how far away something is.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Envelopes inside envelopes', tag: 'Play',
        body: `<p>Sending is split into <b>layers</b>, each with one job. Going down, each layer wraps what it got in its own <b>header</b>: <b>encapsulation</b>. Going up, each layer reads and strips its twin's header. Watch a real web request travel through a router.</p>`,
        note: ['Key idea', 'The <b>link</b> envelope is replaced at every hop; the <b>IP</b> envelope travels end to end. Routers never open the TCP or HTTP envelopes.'],
        scene(api) {
          const st = api.st, en = st.en; let t0 = performance.now(), tm = null;
          const COL = { L: [20, 210], M: [250, 190], S: [480, 190] };
          COL.L = [16, 200]; COL.M = [245, 200]; COL.S = [474, 200];
          const rowY = r => 50 + r * 62;
          const draw = now => {
            const ph = PH[en.i], f = clamp((now - t0) / 600, 0, 1);
            let s = '';
            const col = (k, title, rows) => {
              const [x, w] = COL[k];
              s += T(x + w / 2, 30, title, 'na-b');
              rows.forEach(r => { const act = (ph[0] === k) && ph[1] === r; s += R(x, rowY(r), w, 52, act ? 'on' : 's' + [3, 2, 1, 0][r], 9) + T(x + 12, rowY(r) + 22, LAYN[r], 'na-b', 'start', 'style="font-size:13px"') + T(x + 12, rowY(r) + 40, LAYP[r], 'na-s', 'start'); });
            };
            col('L', 'Laptop', [0, 1, 2, 3]); col('M', 'Router', [2, 3]); col('S', 'Web server', [0, 1, 2, 3]);
            s += T(345, 92, 'a router only needs', 'na-s') + T(345, 108, 'the bottom two layers:', 'na-s') + T(345, 124, 'it never reads TCP or HTTP', 'na-s');
            // wires
            const wy = rowY(3) + 70;
            s += L(116, rowY(3) + 52, 116, wy) + L(116, wy, 574, wy) + L(345, rowY(3) + 52, 345, wy) + L(574, rowY(3) + 52, 574, wy);
            if (ph[0] === 'w1') s += L(116, wy, 345, wy, 'live'); if (ph[0] === 'w2') s += L(345, wy, 574, wy, 'live');
            // moving token
            let tx, ty;
            if (ph[0] === 'w1' || ph[0] === 'w2') { const x0 = ph[0] === 'w1' ? 116 : 345, x1 = ph[0] === 'w1' ? 345 : 574; tx = x0 + (x1 - x0) * ease(f); ty = wy; }
            else { const [x, w] = COL[ph[0]]; tx = x + w - 34; ty = rowY(ph[1]) + 26; }
            s += R(tx - 26, ty - 11, 52, 22, 'hot', 6) + T(tx, ty + 4, (ph[2].length > 3 ? 95 : ph[2].reduce((a, k) => a + SEG[k][1], 0)) + ' B', 'na-w', 'middle', 'style="font-size:11px"');
            // packet bar
            const by = 352, segs = ph[2], tot = segs.reduce((a, k) => a + SEG[k][1], 0), sc = 640 / 95;
            let x = 345 - tot * sc / 2;
            const prevSegs = en.i ? PH[en.i - 1][2] : [];
            segs.forEach(k => {
              const [n, b, c] = SEG[k], w = b * sc, fresh = !prevSegs.includes(k) && f < 1;
              s += `<g ${fresh ? `style="opacity:${f}"` : ''}>` + R(x, by, w - 2, 34, 'c' + c, 5) + (w > 34 ? T(x + w / 2, by + 15, n, 'na-w', 'middle', 'style="font-size:11px"') + T(x + w / 2, by + 28, b + ' B', 'na-w', 'middle', 'style="font-size:10px;opacity:.85"') : T(x + w / 2, by + 22, n, 'na-w', 'middle', 'style="font-size:9px"')) + '</g>';
              x += w;
            });
            s += T(345, by + 52, 'what is on the wire right now: ' + tot + ' bytes, of which ' + (tot - HTTP.length) + ' are headers', 'na-s');
            s += R(16, 422, 658, 38, en.i === PH.length - 1 ? 'goodsoft' : 'alt', 10) + T(345, 446, esc((en.i + 1) + '/' + PH.length + '  ' + ph[3]), 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          const go = d => { en.i = clamp(en.i + d, 0, PH.length - 1); t0 = performance.now(); api.refresh(); if (en.i === PH.length - 1 && d > 0) api.toast('Delivered: four envelopes on, four off, and a new link envelope at the router'); };
          const o = over(api, `<button class="sbtn" data-a="back">◀</button><button class="sbtn pri" data-a="step">Step ▶</button><button class="sbtn" data-a="play">Play all</button><button class="sbtn" data-a="reset">Reset</button>`);
          onBtn(o, b => {
            clearInterval(tm);
            const a = b.dataset.a;
            if (a === 'back') go(-1);
            if (a === 'step') go(1);
            if (a === 'reset') { en.i = 0; go(0); }
            if (a === 'play') { en.i = 0; go(0); tm = setInterval(() => { if (en.i >= PH.length - 1) return clearInterval(tm); go(1); }, 1100); }
          });
          api.onLeave(() => clearInterval(tm));
          anim(api, draw);
        },
        code: st => {
          const i = st.en.i, r = PH[i][1], ttl = i >= 5 ? 63 : 64;
          const H = {
            0: ['GET / HTTP/1.1', 'Host: example.com', ''],
            1: ['TCP  src port 51514 → dst port 80', '     seq 1798082721  ack 789172740', '     flags [PSH, ACK]  window 501'],
            2: ['IPv4 192.168.1.20 → 203.0.113.80', `     ttl ${ttl}  proto TCP (6)  len 77`, '     flags DF  id 0x1c46'],
            3: [i >= 6 ? 'Ethernet 52:54:00:1e:9b:7a → 08:00:27:5d:c4:10' : 'Ethernet 3c:22:fb:9a:41:0c → a4:91:b1:2c:07:e3', '         type IPv4 (0x0800)', '         + 4-byte CRC-32 trailer (FCS)'],
          };
          const verb = PH[i][0] === 'L' || (PH[i][0] === 'M' && r === 3) ? 'adds' : PH[i][0].startsWith('w') ? 'sends' : 'reads and strips';
          const lines = [`# ${LAYN[r]} layer ${verb}:`, ...H[r]];
          return code('Header at this layer (decoded)', lines, [1], 'sh');
        },
        panel: st => { const ph = PH[st.en.i], tot = ph[2].reduce((a, k) => a + SEG[k][1], 0); return { title: 'Right now', rows: [{ k: 'Where', v: { L: 'Laptop', M: 'Router', S: 'Server', w1: 'Wire 1', w2: 'Wire 2' }[ph[0]] }, { k: 'Layer', v: LAYN[ph[1]], hl: true }, { k: 'Bytes', v: tot }, { k: 'Header overhead', v: Math.round(100 * (tot - HTTP.length) / tot) + '%' }], foot: 'A bigger request would add the <b>same</b> 58 bytes of headers per packet, so overhead shrinks for full 1500-byte packets (about 4%).' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Seven layers or four?', tag: 'Concept',
        body: `<p>Textbooks teach the <b>OSI model</b>: 7 layers. The internet actually runs on the simpler <b>TCP/IP model</b>: 4 layers. Engineers mix both: "an <b>L2</b> switch", "an <b>L7</b> load balancer" use OSI numbers.</p>
               <p>Click a layer to see what lives there.</p>`,
        note: ['History', 'OSI was standardised by ISO in 1984 with its own protocol suite, which lost to TCP/IP. The protocols faded; the layer numbers stuck.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            const sel = OSI[st.osi.sel];
            s += T(115, 28, 'OSI (7 layers)', 'na-b') + T(575, 28, 'TCP/IP (4 layers)', 'na-b');
            OSI.forEach((l, i) => { const y = 40 + i * 54, on = i === st.osi.sel; s += `<g data-id="o${i}">` + R(20, y, 190, 46, on ? 'on' : 's' + [3, 3, 3, 2, 1, 0, 4][i], 8) + T(38, y + 29, 'L' + l.k, 'na-b', 'start') + T(72, y + 29, l.n, 'na-t', 'start', 'style="font-size:13px"') + '</g>'; });
            const spans = [[0, 3], [3, 4], [4, 5], [5, 7]];
            spans.forEach(([a, b], m) => {
              const y0 = 40 + a * 54, y1 = 40 + b * 54 - 8, on = sel.m === m;
              s += `<g data-id="t${m}">` + R(480, y0, 190, y1 - y0, on ? 'on' : 's' + [3, 2, 1, 0][m], 8) + T(575, (y0 + y1) / 2 + 5, TCPIP[m], 'na-b') + '</g>';
              s += P(`M210,${y0 + 4} L480,${y0 + 4} M210,${y1 - 4} L480,${y1 - 4}`, on ? 'acc dash' : 'thin dash');
            });
            // detail card
            const y = 70;
            s += R(232, y, 226, 300, 'acc', 12) + T(345, y + 28, 'L' + sel.k + ' ' + sel.n, 'na-b');
            [['Unit of data', sel.pdu], ['Protocols', sel.ex], ['Boxes here', sel.dev], ['Addresses', sel.adr]].forEach(([k, v], i) => {
              s += T(248, y + 62 + i * 58, k, 'na-s', 'start');
              const words = v.split(' '); let line = '', ln = 0, out = [];
              words.forEach(w => { if ((line + ' ' + w).trim().length > 28) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); out.push(line);
              out.slice(0, 2).forEach((t, j) => s += T(248, y + 80 + i * 58 + j * 16, esc(t), 'na-t', 'start', 'style="font-size:12.5px"'));
            });
            s += T(345, 440, 'A "layer 2" device reads frames; "layer 3" reads IP packets; "layer 7" reads HTTP.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => { if (id[0] === 'o') st.osi.sel = +id.slice(1); else st.osi.sel = OSI.findIndex(l => l.m === +id.slice(1)); draw(); api.refresh(); });
          draw();
        },
        code: st => code('Which layer does a tool see?', ['$ ip link        # L2: interfaces and MAC addresses', '$ ip addr        # L3: IP addresses', '$ ip route       # L3: where packets go next', '$ ss -tn         # L4: TCP connections and ports', '$ curl -v http://example.com/   # L7: HTTP'], [{ 5: 0, 4: 1, 3: 3, 0: 4 }[st.osi.sel] ?? -1], 'sh'),
        panel: st => ({ title: 'Data has a different name per layer', rows: [{ k: 'L7 app', v: 'message', hl: st.osi.sel < 3 }, { k: 'L4 transport', sub: 'TCP / UDP', v: 'segment / datagram', hl: st.osi.sel === 3 }, { k: 'L3 network', v: 'packet', hl: st.osi.sel === 4 }, { k: 'L2 link', v: 'frame', hl: st.osi.sel === 5 }, { k: 'L1 physical', v: 'bits', hl: st.osi.sel === 6 }], foot: 'Layers 5 and 6 don\'t map cleanly onto real protocols; TLS is often filed under 6, but it runs inside the application.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Read a real packet', tag: 'Play',
        body: `<p>This is the exact <b>91 bytes</b> a laptop sends for that request, as a packet sniffer shows them in <b>hexadecimal</b> (two hex digits per byte). <b>Hover</b> any byte to see which layer wrote it and what it means.</p>`,
        note: ['Real checksums', 'The IP and TCP checksums here are computed live from the other bytes. Change one byte and the receiver would throw the packet away. The 4-byte Ethernet FCS is checked and removed by the network card, so sniffers rarely show it.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            const cur = FIELDS[st.hx.f];
            const rows = Math.ceil(PKT.length / 16);
            s += T(20, 26, 'offset', 'na-s', 'start') + T(296, 26, 'bytes (hex)', 'na-s') + T(572, 26, 'as text', 'na-s');
            for (let r = 0; r < rows; r++) {
              const y = 38 + r * 30;
              s += T(20, y + 18, (r * 16).toString(16).padStart(4, '0'), 'na-s', 'start');
              for (let c = 0; c < 16 && r * 16 + c < PKT.length; c++) {
                const i = r * 16 + c, fi = fieldAt(i), f = FIELDS[fi], on = fi === st.hx.f;
                const x = 66 + c * 29 + (c >= 8 ? 6 : 0);
                s += `<g data-h="${fi}" data-id="b${i}">` + R(x, y, 26, 24, on ? 'c' + f[2] : 's' + f[2], 4) + T(x + 13, y + 16, PKT[i].toString(16).padStart(2, '0'), on ? 'na-w' : 'na-m', 'middle', 'style="font-size:11px"') + '</g>';
                const ch = PKT[i] >= 32 && PKT[i] < 127 ? String.fromCharCode(PKT[i]) : '·';
                s += T(518 + c * 9.5, y + 16, esc(ch), on ? 'na-b' : 'na-s', 'middle', on ? 'style="font-size:12px;fill:var(--accent)"' : '');
              }
            }
            // legend
            const ly = 228;
            [[0, 14], [1, 20], [2, 20], [3, HTTP.length]].forEach(([c, n], i) => { const x = 66 + i * 140; s += R(x, ly, 18, 18, 'c' + c, 4) + T(x + 26, ly + 14, `${LCOL[c]}  ${n} B`, 'na-t', 'start'); });
            // detail
            const y = 268;
            s += R(20, y, 650, 148, 's' + cur[2], 12);
            s += R(36, y + 16, 92, 24, 'c' + cur[2], 6) + T(82, y + 33, LCOL[cur[2]], 'na-w', 'middle', 'style="font-size:11px"') + T(142, y + 34, cur[3], 'na-h', 'start');
            s += T(36, y + 66, 'bytes ' + cur[0] + (cur[1] > 1 ? '–' + (cur[0] + cur[1] - 1) : ''), 'na-s', 'start') + T(160, y + 66, esc(hx(PKT, cur[0], Math.min(cur[1], 12)) + (cur[1] > 12 ? ' …' : '')), 'na-m', 'start');
            s += T(36, y + 92, 'means', 'na-s', 'start') + T(160, y + 92, esc(cur[4]()), 'na-b', 'start', 'style="font-size:14px"');
            s += T(36, y + 124, esc(cur[5]), 'na-t', 'start', 'style="font-size:12px"');
            s += T(345, 440, 'Hover or click the bytes. The same 4-layer nesting you just watched, frozen in bytes.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          onHover(api, h => { const v = +h; if (v !== st.hx.f) { st.hx.f = v; draw(); api.refresh(); } });
          onId(api, id => { st.hx.f = fieldAt(+id.slice(1)); draw(); api.refresh(); });
          draw();
        },
        code: st => {
          const lines = ['$ sudo tcpdump -nn -XX -c 1 "tcp port 80"', 'IP 192.168.1.20.51514 > 203.0.113.80.80: Flags [P.], seq 1:38, ack 1, win 501, length 37: HTTP: GET / HTTP/1.1'];
          for (let o = 0; o < PKT.length; o += 16) {
            const ch = PKT.slice(o, o + 16); let h = '';
            for (let i = 0; i < 16; i += 2) h += (i < ch.length ? ch[i].toString(16).padStart(2, '0') + (i + 1 < ch.length ? ch[i + 1].toString(16).padStart(2, '0') : '  ') : '    ') + ' ';
            lines.push('    0x' + o.toString(16).padStart(4, '0') + ':  ' + h + ' ' + ch.map(v => v >= 32 && v < 127 ? String.fromCharCode(v) : '.').join(''));
          }
          const f = FIELDS[st.hx.f];
          return code('tcpdump\'s view of the same packet', lines, [2 + Math.floor(f[0] / 16)], 'txt');
        },
        panel: st => ({ title: 'Who wrote these 91 bytes', rows: [{ k: 'Ethernet', sub: 'link', v: '14 B', hl: FIELDS[st.hx.f][2] === 0 }, { k: 'IPv4', sub: 'network', v: '20 B', hl: FIELDS[st.hx.f][2] === 1 }, { k: 'TCP', sub: 'transport', v: '20 B', hl: FIELDS[st.hx.f][2] === 2 }, { k: 'HTTP', sub: 'application', v: HTTP.length + ' B', hl: FIELDS[st.hx.f][2] === 3 }], foot: 'MAC addresses are made up; 203.0.113.80 is a documentation address. Wireshark shows the same split as a collapsible tree.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Sharing a wire: circuits vs packets', tag: 'Play',
        body: `<p>The old phone network used <b>circuit switching</b>: each call reserved a fixed slice of the line for its whole duration, even during silences. The internet uses <b>packet switching</b>: whoever has a packet ready takes the next free slot.</p>
               <p>Three bursty users share one link. Same traffic, two rules.</p>`,
        note: ['Who invented it', 'Paul Baran (RAND, early 1960s) and Donald Davies (UK National Physical Laboratory, who coined "packet" in 1965) came up with packet switching independently. ARPANET used it from 1969.'],
        scene(api) {
          const st = api.st, sw = st.sw;
          const UC = ['c1', 'c2', 'c4'];
          let plan = trafficPlan(sw.load, 7);
          const draw = () => {
            const res = simSwitch(plan, sw.t), N = 20;
            let s = '';
            [['circ', 'Circuit switching: user 1, 2, 3 each own every third slot', 30], ['pkt', 'Packet switching: first come, first served', 228]].forEach(([m, title, y0]) => {
              const r = res[m];
              s += T(20, y0, title, 'na-b', 'start', 'style="font-size:13px"');
              for (let u = 0; u < 3; u++) {
                const y = y0 + 20 + u * 44;
                s += R(20, y, 120, 36, 's' + [1, 2, 4][u], 8) + T(32, y + 23, 'User ' + (u + 1), 'na-t', 'start');
                const qn = r.q[u];
                for (let k = 0; k < Math.min(qn, 6); k++) s += R(90 + (k % 3) * 14, y + 6 + Math.floor(k / 3) * 13, 11, 10, UC[u], 2);
                if (qn > 6) s += T(134, y + 30, '+' + (qn - 6), 'na-s', 'end');
              }
              // link pipe
              const px = 160, py = y0 + 54, pw = 500;
              s += R(px - 6, py - 8, pw + 12, 70, 'alt', 12);
              const vis = r.slots.slice(-N);
              vis.forEach(([u, owner], k) => {
                const x = px + pw - (vis.length - k) * 25;
                if (u >= 0) s += R(x, py + 8, 21, 30, UC[u], 4);
                else s += R(x, py + 8, 21, 30, 'ghost', 4);
                if (m === 'circ') s += R(x, py + 42, 21, 5, UC[owner], 2);
              });
              s += T(px + pw / 2, py + 76, `link busy ${r.busy}/${sw.t} slots (${sw.t ? Math.round(100 * r.busy / sw.t) : 0}%)  ·  avg wait ${r.sent ? (r.waits / r.sent).toFixed(1) : '0'} slots`, 'na-s');
            });
            s += T(345, 440, 'Dashed slot = the link sat idle. Thin bar under a circuit slot = its owner.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          const tick = () => { if (!sw.run) return; sw.t++; if (sw.t >= 400) sw.t = 0; draw(); if (sw.t % 4 === 0) api.refresh(); };
          every(api, tick, 260);
          const o = over(api, `<button class="sbtn" data-a="run">${sw.run ? '⏸ Pause' : '▶ Run'}</button><button class="sbtn ${sw.load < 0.1 ? 'pri' : ''}" data-l="0.06">Light, bursty</button><button class="sbtn ${sw.load >= 0.1 ? 'pri' : ''}" data-l="0.2">Busy</button><button class="sbtn" data-a="reset">Restart</button>`);
          onBtn(o, b => {
            if (b.dataset.a === 'run') { sw.run = !sw.run; b.textContent = sw.run ? '⏸ Pause' : '▶ Run'; }
            if (b.dataset.a === 'reset') { sw.t = 0; sw.run = true; o.querySelector('[data-a=run]').textContent = '⏸ Pause'; }
            if (b.dataset.l) { sw.load = +b.dataset.l; plan = trafficPlan(sw.load, 7); o.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('pri', x === b)); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('The two rules, per time slot', ['# circuit switching (TDM): the slot has an owner', 'owner = t % 3', 'if queue[owner]: send(queue[owner].pop(0))', 'else: slot wasted       # even if others wait', '', '# packet switching: one shared FIFO queue', 'if fifo: send(fifo.pop(0))   # statistical multiplexing'], [2, 6], 'py'),
        panel: st => { const r = simSwitch(trafficPlan(st.sw.load, 7), st.sw.t); const u = m => st.sw.t ? Math.round(100 * r[m].busy / st.sw.t) + '%' : '–'; const w = m => r[m].sent ? (r[m].waits / r[m].sent).toFixed(1) : '–'; return { title: 'After ' + st.sw.t + ' slots', rows: [{ k: 'Circuit: link used', v: u('circ') }, { k: 'Circuit: avg wait', v: w('circ') + ' slots' }, { k: 'Packet: link used', v: u('pkt'), hl: true }, { k: 'Packet: avg wait', v: w('pkt') + ' slots', hl: true }], foot: 'Circuits give a <b>guaranteed</b> rate and steady delay, ideal for 1960s phone calls. Bursty computer traffic wastes most reserved slots, so packets win. Traffic is simulated (seeded random).' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'The hourglass, and where it leaks', tag: 'Deep dive',
        body: `<p>Why does layering work so well? Everything meets at one thin waist: <b>IP</b>. Any app runs over any link, as long as both speak IP, so new apps and new radios arrive without changing each other. But the layers are not perfectly sealed.</p>
               <p>Click a top and a bottom item, then try a <b>leak</b>.</p>`,
        note: ['Deering\'s hourglass', 'Steve Deering\'s 2001 IETF talk "Watching the Waist of the Protocol Hourglass" warned that a narrow waist makes IP itself very hard to change, one reason IPv6 took decades.'],
        scene(api) {
          const st = api.st, hg = st.hg;
          const ROWY = [36, 116, 196, 276, 356], HALF = [300, 180, 50, 300, 180];
          const pos = {};
          HG.forEach(([k, items], r) => { const n = items.length, w = HALF[r] * 2, cw = w / n; items.forEach((it, i) => pos[it] = [345 - HALF[r] + cw * i + cw / 2, ROWY[r], Math.min(cw - 10, 104)]); });
          const draw = () => {
            const lk = hg.leak ? LEAK[hg.leak] : null;
            let s = `<path d="M 20,20 L 670,20 L 410,186 L 410,236 L 670,402 L 20,402 L 280,236 L 280,186 Z" style="fill:color-mix(in srgb,var(--accent) 6%,var(--panel));stroke:var(--line);stroke-width:1.5"/>`;
            // path for selection
            const [top, bot] = hg.sel, tr = top === 'WebRTC' || top === 'DNS' ? 'UDP' : top === 'HTTP' ? 'QUIC' : 'TCP', phy = bot === 'Wi-Fi' || bot === '4G / 5G' ? 'radio' : bot === 'Ethernet' || bot === 'DOCSIS' ? 'copper' : 'fibre';
            const chain = [top, tr, 'IP', bot, phy];
            for (let i = 0; i < 4; i++) { const a = pos[chain[i]], b = pos[chain[i + 1]]; s += L(a[0], a[1] + 30, b[0], b[1], 'on'); }
            HG.forEach(([k, items]) => items.forEach(it => {
              const [x, y, w] = pos[it], inC = chain.includes(it), hit = lk && lk.hit.includes(it);
              s += `<g data-id="h:${it}">` + R(x - w / 2, y, w, 30, hit ? 'badsoft' : inC ? 'on' : it === 'IP' ? 'acc' : '', 8) + T(x, y + 20, it, it === 'IP' ? 'na-b' : 'na-t', 'middle', 'style="font-size:12.5px"') + '</g>';
            }));
            ['apps', 'transport', 'the waist', 'links', 'media'].forEach((t, r) => s += T(18, ROWY[r] + 20, t, 'na-s', 'start'));
            if (lk) { s += R(16, 412, 658, 50, 'badsoft', 10); const words = lk.t.replace(/<[^>]+>/g, '').split(' '); let line = '', out = []; words.forEach(w => { if ((line + ' ' + w).length > 100) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); out.push(line); out.slice(0, 3).forEach((t, i) => s += T(28, 426 + i * 14, esc(t), 'na-t', 'start', 'style="font-size:11px"')); }
            else s += R(16, 412, 658, 40, 'alt', 10) + T(345, 437, esc(`${top} over ${bot}: works because both meet at IP. 5 apps × 5 links = 25 combinations, with only 5 + 5 adapters to IP.`), 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => {
            const it = id.slice(2);
            if (HG[0][1].includes(it)) hg.sel = [it, hg.sel[1]];
            else if (HG[3][1].includes(it)) hg.sel = [hg.sel[0], it];
            else return;
            hg.leak = null; o.querySelectorAll('[data-l]').forEach(x => x.classList.remove('pri'));
            draw(); api.refresh();
          });
          const o = over(api, Object.entries(LEAK).map(([k, l]) => `<button class="sbtn" data-l="${k}">Leak: ${l.n}</button>`).join(''));
          onBtn(o, b => { hg.leak = hg.leak === b.dataset.l ? null : b.dataset.l; o.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('pri', x.dataset.l === hg.leak)); draw(); api.refresh(); });
          draw();
        },
        code: st => {
          const L2 = { mtu: ['$ ping -M do -s 1472 203.0.113.80   # 1472 + 8 ICMP + 20 IP = 1500', '1480 bytes from 203.0.113.80: icmp_seq=1 ttl=56', '$ ping -M do -s 1473 203.0.113.80', 'ping: local error: message too long, mtu=1500'], nat: ['# a home router rewrites every outgoing connection', '192.168.1.20:51514  →  203.0.113.7:40001', '# an outside host cannot start a connection inward:', '# there is no table entry to map it to'], oss: ['# QUIC: only a few header bits stay readable', 'UDP 443 → [flags | connection ID | encrypted ...]', '# TCP: every field visible, so middleboxes depend on them', 'TCP 443 → [ports | seq | ack | flags | window | options]'], wl: ['# Wi-Fi retries a lost frame itself, up to a limit', 'frame 1 ✗  retry ✗  retry ✓   (+~1 ms)', '# TCP above sees no loss, just a delay spike', '# without retries TCP would halve its rate (see congestion)'] };
          return code(st.hg.leak ? 'Leak: ' + LEAK[st.hg.leak].n : 'Layering in code', st.hg.leak ? L2[st.hg.leak] : ['# a socket never asks which link it runs over', 's = socket.create_connection(("example.com", 80))', 's.sendall(b"GET / HTTP/1.1\\r\\nHost: example.com\\r\\n\\r\\n")', 'print(s.recv(4096))   # same code on Wi-Fi, 5G or fibre'], [1], st.hg.leak ? 'sh' : 'py');
        },
        panel: st => ({ title: st.hg.leak ? 'Where it leaks' : 'Why the waist works', rows: st.hg.leak ? [{ k: LEAK[st.hg.leak].n, v: 'leak', hl: true }] : [{ k: 'Above IP', sub: 'apps, transports', v: 'innovate freely' }, { k: 'IP', sub: 'best effort, one address format', v: 'tiny, fixed', hl: true }, { k: 'Below IP', sub: 'links, media', v: 'innovate freely' }], foot: st.hg.leak ? LEAK[st.hg.leak].t + (st.hg.leak === 'nat' ? ' More in ' + nl('ip', 'IP & NAT') + '.' : st.hg.leak === 'wl' ? ' More in ' + nl('congestion', 'Congestion Control') + '.' : st.hg.leak === 'oss' ? ' More in ' + nl('http', 'HTTP/3') + '.' : '') : 'IP promises only <b>best effort</b>: packets may be lost, duplicated or reordered. Reliability is added above it (TCP), at the endpoints: the <b>end-to-end principle</b>.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Data is chopped into packets and wrapped layer by layer; routers re-wrap only the link envelope; the bytes on the wire are those envelopes in order; and IP's thin waist lets everything else change. Next: the bottom layer, <b>Ethernet</b>, and how a switch finds a machine.</p>`,
        quiz: [
          { q: 'A packet crosses three routers. Which header stays the same end to end (apart from TTL and checksum)?', o: ['The Ethernet header', 'The IP header', 'Neither: everything is rewritten', 'Both'], a: 1, why: 'Each link gets a fresh Ethernet header with new MAC addresses; the IP source and destination travel unchanged (unless NAT rewrites them).' },
          { q: 'In the hex dump, which bytes would a router change?', o: ['The HTTP text', 'The TCP ports', 'The TTL, the IP checksum and the Ethernet header', 'Nothing at all'], a: 2, why: 'It decrements TTL, so it must recompute the IP header checksum, and it builds a new link header for the next hop.' },
          { q: 'Why did packet switching beat circuit switching for computer traffic?', o: ['It guarantees a fixed rate', 'Computer traffic is bursty, so reserved slots sit idle; sharing slots uses the link far better', 'Circuits cannot carry digital data', 'It needs no addresses'], a: 1, why: 'Statistical multiplexing fills the gaps one user leaves with another user\'s packets.' },
        ],
        scene(api) { recap(api, [['hg', 'HOURGLASS', 'any app over any link, via IP'], ['ps', 'PACKETS', 'share the link, slot by slot'], ['hex', 'BYTES', '14 Eth + 20 IP + 20 TCP + data'], ['osi', 'OSI vs TCP/IP', '7 textbook layers, 4 real ones'], ['enc', 'ENCAPSULATE', 'each layer adds a header'], ['nw', 'NETWORK', 'devices + links + protocols']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Protocol', sub: 'shared rules', v: 'rules' }, { k: 'Encapsulation', sub: 'header per layer', v: 'nesting' }, { k: 'Frame / packet / segment', sub: 'L2 / L3 / L4', v: 'names' }, { k: 'Packet switching', sub: 'statistical multiplexing', v: 'share' }, { k: 'IP', sub: 'the waist', v: 'best effort' }], foot: 'Next: ' + nl('ethernet', 'Ethernet, Switches & ARP') + '.' }),
      },
    ],
  });
})();
