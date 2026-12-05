// Networks course · lesson 'firewalls' (NETB helper + lesson)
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
// Networks course · Firewalls, VPNs & Tunnels
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, recap, layer, along, tabs } = window.NETB;
  const later = (api, fn, ms) => { const h = setTimeout(fn, ms); api.onLeave(() => clearTimeout(h)); };
  const W = 690;
  const arrow = (x1, y1, x2, y2, cls, mk = 'nb-ar') => `<line class="nb-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${mk})"/>`;
  const ip2n = s => s.split('.').reduce((a, b) => a * 256 + +b, 0);
  const inCidr = (ip, cidr) => { if (cidr === 'any') return true; const [n, l] = cidr.split('/'), d = 2 ** (32 - +l); return Math.floor(ip2n(ip) / d) === Math.floor(ip2n(n) / d); };

  // ---------- step 1: packet filter, first match wins ----------
  const RULES0 = [
    { id: 'r1', act: 'ACCEPT', proto: 'tcp', src: '198.51.100.0/24', dport: 22, note: 'SSH from the office' },
    { id: 'r2', act: 'DROP', proto: 'tcp', src: 'any', dport: 22, note: 'SSH from anyone else' },
    { id: 'r3', act: 'ACCEPT', proto: 'tcp', src: 'any', dport: 443, note: 'HTTPS for everyone' },
    { id: 'r4', act: 'ACCEPT', proto: 'tcp', src: 'any', dport: 80, note: 'HTTP for everyone' },
    { id: 'r5', act: 'ACCEPT', proto: 'udp', src: '10.0.0.0/8', dport: 53, note: 'DNS, internal only' },
  ];
  const PKTS = [
    { n: 'SSH from office', proto: 'tcp', src: '198.51.100.7', dport: 22 },
    { n: 'SSH from internet', proto: 'tcp', src: '203.0.113.9', dport: 22 },
    { n: 'HTTPS', proto: 'tcp', src: '203.0.113.9', dport: 443 },
    { n: 'DNS from inside', proto: 'udp', src: '10.1.2.3', dport: 53 },
    { n: 'DNS from outside', proto: 'udp', src: '203.0.113.9', dport: 53 },
    { n: 'Telnet', proto: 'tcp', src: '203.0.113.9', dport: 23 },
  ];
  const ruleMatch = (r, p) => (r.proto === 'all' || r.proto === p.proto) && inCidr(p.src, r.src) && (r.dport == null || r.dport === p.dport);
  const ipt = r => `iptables -A INPUT -p ${r.proto}${r.src !== 'any' ? ' -s ' + r.src : ''} --dport ${r.dport} -j ${r.act}`;

  // ---------- step 2: stateful firewall ----------
  const ME = '192.168.1.20', WEB = '203.0.113.80', DNS = '192.0.2.53', ATK = '198.51.100.66';
  const SACT = {
    out: { n: 'Laptop → HTTPS', dir: 'out', proto: 'tcp', src: ME, sport: 50412, dst: WEB, dport: 443, from: 'me', to: 'web' },
    rep: { n: 'Web server replies', dir: 'in', proto: 'tcp', src: WEB, sport: 443, dst: ME, dport: 50412, from: 'web', to: 'me' },
    atk: { n: 'Attacker, from :443', dir: 'in', proto: 'tcp', src: ATK, sport: 443, dst: ME, dport: 3389, from: 'atk', to: 'me' },
    dq: { n: 'DNS query (UDP)', dir: 'out', proto: 'udp', src: ME, sport: 41000, dst: DNS, dport: 53, from: 'me', to: 'dns' },
    dr: { n: 'DNS reply', dir: 'in', proto: 'udp', src: DNS, sport: 53, dst: ME, dport: 41000, from: 'dns', to: 'me' },
  };
  function sfDecide(st, p) {
    if (p.dir === 'out') return { ok: true, why: 'outbound allowed' };
    if (st.mode === 'stateful') { const e = st.ct.find(c => c.proto === p.proto && c.src === p.dst && c.dst === p.src && c.sport === p.dport && c.dport === p.sport); return e ? { ok: true, why: 'matches a tracked connection: ESTABLISHED', e } : { ok: false, why: 'no tracked connection: NEW inbound, dropped' }; }
    if (st.mode === 'hole' && p.proto === 'tcp' && p.sport === 443) return { ok: true, why: 'rule "accept tcp sport 443" (anyone can pick that port!)' };
    return { ok: false, why: 'stateless: inbound dropped, even replies' };
  }

  // ---------- step 3: NAT ----------
  const PUB = '203.0.113.5';
  const LAN = { laptop: { ip: '192.168.1.20', y: 58 }, phone: { ip: '192.168.1.21', y: 140 }, nas: { ip: '192.168.1.50', y: 222 } };

  // ---------- step 4: tunnels ----------
  const WRAP = {
    wg: [
      { n: 'inner IP', sub: '10.8.0.2 → 10.0.3.7', b: 20, cls: 'acc' }, { n: 'TCP :22', sub: 'ssh', b: 20, cls: 'acc' }, { n: 'data', sub: '"ls -la"', b: 60, cls: 'alt' },
    ],
    wgx: [{ n: 'WireGuard', sub: 'type 4, receiver, counter', b: 16, cls: 'on' }, { n: 'UDP', sub: ':51820', b: 8, cls: 'full' }, { n: 'outer IP', sub: '198.51.100.7 → 203.0.113.1', b: 20, cls: 'dark' }],
    ipx: [{ n: 'ESP', sub: 'SPI, seq + IV', b: 16, cls: 'on' }, { n: 'outer IP', sub: '198.51.100.7 → 203.0.113.1 · proto 50', b: 20, cls: 'dark' }],
  };
  const STAGES = ['the original packet', 'encrypt it (ChaCha20-Poly1305) and add a 16-byte tag', 'add the VPN header', 'wrap in UDP', 'wrap in a new outer IP header: ready to send'];
  const STAGES_IP = ['the original packet', 'encrypt it (AES-GCM), add ESP trailer + 16-byte ICV', 'add the ESP header (SPI, sequence, IV)', 'add the outer IP header (protocol 50)', 'ready to send'];

  // ---------- step 6: split tunnelling ----------
  const DEST = [
    { id: 'wiki', n: 'office wiki', ip: '10.0.3.7' }, { id: 'db', n: 'office database', ip: '10.0.9.20' }, { id: 'gh', n: 'github.com', ip: '140.82.112.3' },
    { id: 'vid', n: 'video stream', ip: '198.51.100.200' }, { id: 'prn', n: 'home printer', ip: '192.168.1.9' },
  ];
  const routes = full => [
    { p: '192.168.1.0/24', dev: 'wlan0', via: 'local LAN' },
    { p: '10.0.0.0/16', dev: 'wg0', via: 'tunnel' },
    ...(full ? [{ p: '0.0.0.0/1', dev: 'wg0', via: 'tunnel' }, { p: '128.0.0.0/1', dev: 'wg0', via: 'tunnel' }] : []),
    { p: '0.0.0.0/0', dev: 'wlan0', via: 'café Wi-Fi' },
  ];
  const lookup = (full, ip) => routes(full).filter(r => inCidr(ip, r.p)).sort((a, b) => +b.p.split('/')[1] - +a.p.split('/')[1])[0];

  // ---------- step 7: zero trust ----------
  const USERS = [
    { id: 'alice', n: 'Alice', sub: 'engineer · company laptop', grp: 'eng', mfa: true, dev: 'managed' },
    { id: 'bob', n: 'Bob', sub: 'contractor · own laptop', grp: 'contractor', mfa: true, dev: 'unmanaged' },
    { id: 'eve', n: 'Alice\'s stolen password', sub: 'unknown laptop, no MFA', grp: 'eng', mfa: false, dev: 'unknown' },
    { id: 'mal', n: 'Malware', sub: 'on a printer inside', grp: null, mfa: false, dev: 'printer' },
  ];
  const RES = [
    { id: 'wiki', n: 'Wiki', need: { grp: ['eng', 'contractor'], dev: ['managed', 'unmanaged'] } },
    { id: 'git', n: 'Git', need: { grp: ['eng', 'contractor'], dev: ['managed'] } },
    { id: 'prod', n: 'Prod SSH', need: { grp: ['eng'], dev: ['managed'] } },
    { id: 'pay', n: 'Payroll', need: { grp: ['hr'], dev: ['managed'] } },
  ];
  function ztDecide(mode, u, r) {
    if (mode === 'perim') {
      const inside = u.id === 'mal' || true; // VPN with a password, or already on the LAN
      return { ok: inside, why: [u.id === 'mal' ? '✓ already inside the network' : '✓ logged in to the VPN with a password', '✓ inside = trusted', '→ every internal server is reachable'] };
    }
    const why = [];
    const idOk = u.grp !== null && u.mfa; why.push(idOk ? '✓ identity: password + MFA' : u.grp === null ? '✗ identity: no user at all' : '✗ identity: MFA failed');
    const devOk = r.need.dev.includes(u.dev); why.push(devOk ? `✓ device: ${u.dev}` : `✗ device: ${u.dev} not allowed here`);
    const grpOk = r.need.grp.includes(u.grp); why.push(grpOk ? `✓ group "${u.grp}" may use ${r.n}` : `✗ group ${u.grp ? '"' + u.grp + '"' : '–'} may not use ${r.n}`);
    return { ok: idOk && devOk && grpOk, why };
  }

  Course.register({
    id: 'firewalls',
    state: () => ({
      fw: { rules: RULES0.map(r => ({ ...r })), policy: 'DROP', pk: null, t0: 0, res: null },
      sf: { mode: 'stateful', ct: [], fl: null, log: [] },
      nat: { fwd: false, tab: [], fl: null, last: null },
      tn: { k: 0, vpn: 'wg', send: 0 },
      hs: { t0: 0, roam: false },
      sp: { full: false, sel: 'gh', t0: 0 },
      zt: { mode: 'perim', u: 'eve', r: 'pay' },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Rules, top to bottom', tag: 'Play',
        body: `<p>A <b>packet filter</b> checks each packet against an ordered list of rules: protocol, source address, destination port. The <b>first rule that matches</b> decides: ACCEPT or DROP. If none match, the chain's <b>default policy</b> applies. So order matters: a broad rule placed early <b>shadows</b> everything below it.</p>
               <p>Send test packets. Reorder rules with ▲, click a verdict to flip it.</p>`,
        note: ['On Linux', 'All of these tools drive <b>netfilter</b> in the kernel: iptables (1998), its successor nftables (2014), and front ends like ufw and firewalld. Cloud "security groups" are the same idea, though most are allow-only and unordered.'],
        scene(api) {
          const st = api.st, fw = st.fw, ly = layer(api, W, 400);
          const rowY = i => 60 + i * 46;
          const stat = () => {
            let s = T(20, 22, 'test packets', 'nb-s', 'start') + T(220, 22, 'INPUT chain', 'nb-b', 'start', 'style="font-size:12.5px"');
            PKTS.forEach((p, i) => { const y = 34 + i * 56; s += `<g data-id="p${i}">` + R(16, y, 180, 46, fw.pk === i ? 'acc' : 'alt', 9) + T(28, y + 19, p.n, 'nb-b', 'start', 'style="font-size:11.5px"') + T(28, y + 36, `${p.proto} ${p.src} → :${p.dport}`, 'nb-s', 'start', 'style="font-size:9.5px"') + '</g>'; });
            fw.rules.forEach((r, i) => {
              const y = rowY(i);
              s += R(220, y - 18, 450, 38, 'alt', 8);
              s += T(234, y + 5, i + 1, 'nb-b', 'start', 'style="font-size:12px;fill:var(--ink3)"');
              s += T(256, y - 1, `${r.proto} ${r.src === 'any' ? 'anywhere' : r.src} → :${r.dport}`, 'nb-m', 'start', 'style="font-size:11px"') + T(256, y + 13, r.note, 'nb-s', 'start', 'style="font-size:9.5px"');
              s += `<g data-id="a${i}">` + R(546, y - 11, 70, 24, r.act === 'ACCEPT' ? 'good' : 'bad', 12) + T(581, y + 5, r.act, 'nb-w', 'middle', 'style="font-size:10.5px"') + '</g>';
              if (i > 0) s += `<g data-id="u${i}">` + R(626, y - 11, 32, 24, '', 12) + T(642, y + 5, '▲', 'nb-b', 'middle', 'style="font-size:11px"') + '</g>';
            });
            const py = rowY(fw.rules.length);
            s += `<g data-id="pol">` + R(220, py - 18, 450, 38, 'dark', 8) + T(234, py + 5, 'default policy (no rule matched)', 'nb-w', 'start', 'style="font-size:11px"') + R(546, py - 11, 70, 24, fw.policy === 'ACCEPT' ? 'good' : 'bad', 12) + T(581, py + 5, fw.policy, 'nb-w', 'middle', 'style="font-size:10.5px"') + '</g>';
            return s;
          };
          const dyn = now => {
            if (fw.pk === null) return T(445, 380, 'click a test packet on the left', 'nb-s', 'middle', 'style="font-style:italic"');
            const p = PKTS[fw.pk], k = Math.floor((now - fw.t0) / 380), n = fw.rules.length;
            const hit = fw.rules.findIndex(r => ruleMatch(r, p)), stop = hit < 0 ? n : hit;
            let d = '';
            for (let i = 0; i <= Math.min(k, stop); i++) {
              const y = rowY(i), isHit = i === stop;
              d += `<rect x="220" y="${y - 18}" width="450" height="38" rx="8" style="fill:none;stroke:${isHit ? (i === n ? (fw.policy === 'ACCEPT' ? '#3fa34d' : 'var(--bad)') : fw.rules[i].act === 'ACCEPT' ? '#3fa34d' : 'var(--bad)') : 'var(--ink3)'};stroke-width:${isHit ? 3 : 1.5};${isHit ? '' : 'stroke-dasharray:4 3'}"/>`;
              if (!isHit || k < stop) d += T(530, y + 5, 'no match', 'nb-s', 'end', 'style="font-size:9.5px"');
            }
            const cur = Math.min(k, stop), yy = rowY(cur);
            d += R(196, yy - 9, 20, 18, 'hot', 5);
            if (k >= stop) { const verdict = stop === n ? fw.policy : fw.rules[stop].act; d += T(530, yy + 5, (stop === n ? 'policy: ' : 'match → ') + verdict, 'nb-b', 'end', `style="font-size:11px;fill:${verdict === 'ACCEPT' ? '#3fa34d' : 'var(--bad)'}"`); if (fw.res !== verdict + stop) { fw.res = verdict + stop; api.refresh(); } }
            return d;
          };
          const redraw = () => ly.full(stat(), '');
          redraw(); anim(api, now => ly.dyn(dyn(now)));
          onId(api, id => {
            if (id[0] === 'p') { fw.pk = +id.slice(1); fw.t0 = performance.now(); fw.res = null; }
            else if (id[0] === 'a') { const r = fw.rules[+id.slice(1)]; r.act = r.act === 'ACCEPT' ? 'DROP' : 'ACCEPT'; fw.t0 = performance.now(); fw.res = null; }
            else if (id[0] === 'u') { const i = +id.slice(1); [fw.rules[i - 1], fw.rules[i]] = [fw.rules[i], fw.rules[i - 1]]; fw.t0 = performance.now(); fw.res = null; if (fw.rules[0].id === 'r2') api.toast('"Drop all SSH" is now first: it shadows the office rule'); }
            else if (id === 'pol') { fw.policy = fw.policy === 'DROP' ? 'ACCEPT' : 'DROP'; fw.t0 = performance.now(); fw.res = null; if (fw.policy === 'ACCEPT') api.toast('Default ACCEPT: anything you forgot is open (Telnet!)'); }
            redraw(); api.refresh();
          });
          const o = over(api, `<button class="sbtn" data-a="reset">Reset rules</button>`);
          onBtn(o, () => { fw.rules = RULES0.map(r => ({ ...r })); fw.policy = 'DROP'; fw.t0 = performance.now(); redraw(); api.refresh(); });
        },
        code: st => { const fw = st.fw, p = fw.pk === null ? null : PKTS[fw.pk], hit = p ? fw.rules.findIndex(r => ruleMatch(r, p)) : -2; return code('The same chain as commands', [`iptables -P INPUT ${fw.policy}`, ...fw.rules.map(ipt), '', '# list it with packet counters:', ['$ sudo iptables -L INPUT -n -v --line-numbers', 'sh'], '', '# nftables equivalent of rule 1:', 'nft add rule inet filter input ip saddr 198.51.100.0/24 tcp dport 22 accept'], hit === -2 ? [] : hit < 0 ? [0] : [hit + 1], 'sh'); },
        panel: st => { const fw = st.fw; if (fw.pk === null) return { title: 'Verdict', rows: [{ k: 'Packet', v: '–' }], foot: 'Pick a test packet.' }; const p = PKTS[fw.pk], hit = fw.rules.findIndex(r => ruleMatch(r, p)); return { title: p.n, rows: [{ k: 'Packet', v: `${p.proto} ${p.src} → :${p.dport}` }, { k: 'Rules checked', v: hit < 0 ? fw.rules.length : hit + 1 }, { k: 'Decided by', v: hit < 0 ? 'default policy' : 'rule ' + (hit + 1) }, { k: 'Verdict', v: hit < 0 ? fw.policy : fw.rules[hit].act, hl: true }], foot: 'DROP silently discards; REJECT would answer with a TCP RST or ICMP error, which is friendlier to legitimate clients but tells scanners the host exists.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Stateful: letting replies back in', tag: 'Play',
        body: `<p>You want to block everything inbound, yet replies to your own requests are inbound too. A <b>stateless</b> filter can only punch holes ("allow source port 443"), which attackers can fake. A <b>stateful</b> firewall remembers each outgoing flow in a <b>connection-tracking table</b> and lets in only packets that belong to one: <b>ESTABLISHED</b>.</p>
               <p>Try each mode with the same five packets.</p>`,
        note: ['conntrack', 'Linux\'s conntrack tracks UDP too, even though UDP has no connection: a reply from the same address and ports within 30 s counts. Established TCP entries live for 5 days (432,000 s) by default.'],
        scene(api) {
          const st = api.st, sf = st.sf;
          const POS = { me: [80, 100], web: [600, 60], dns: [600, 140], atk: [600, 220] };
          const draw = now => {
            let s = '';
            s += R(20, 70, 120, 60, 'dark', 10) + T(80, 96, 'laptop', 'nb-wb', 'middle', 'style="font-size:12px"') + T(80, 114, ME, 'nb-w', 'middle', 'style="font-size:10px"');
            s += R(262, 40, 166, 200, sf.mode === 'stateful' ? 'acc' : 'alt', 12) + T(345, 64, 'firewall', 'nb-b', 'middle', 'style="font-size:13px"') + T(345, 82, { strict: 'stateless, strict', hole: 'stateless + hole', stateful: 'stateful' }[sf.mode], 'nb-s', 'middle');
            [['web', 'web server', WEB], ['dns', 'DNS resolver', DNS], ['atk', 'attacker', ATK]].forEach(([k, n, ip]) => { const [x, y] = POS[k]; s += R(x - 70, y - 26, 140, 52, k === 'atk' ? 'badsoft' : 'alt', 10) + T(x, y - 4, n, 'nb-b', 'middle', 'style="font-size:11.5px"') + T(x, y + 14, ip, 'nb-s', 'middle', 'style="font-size:9.5px"'); });
            s += L(140, 100, 262, 100, 'thin') + L(428, 100, 530, 60, 'thin') + L(428, 140, 530, 140, 'thin') + L(428, 180, 530, 220, 'thin');
            if (sf.fl) {
              const f = sf.fl, p = SACT[f.k], tt = (now - f.t0) / 1300, [ax, ay] = POS[p.from], [bx, by] = POS[p.to];
              const fwx = p.dir === 'out' ? 262 : 428, mid = [fwx, 100 + (p.from === 'atk' || p.to === 'atk' ? 40 : p.from === 'dns' || p.to === 'dns' ? 20 : 0)];
              const pts = [[ax + (p.dir === 'out' ? 60 : -70), ay], mid, ...(f.d.ok ? [[p.dir === 'out' ? 428 : 262, mid[1]], [bx + (p.dir === 'out' ? -70 : 60), by]] : [])];
              const [x, y] = along(pts, ease(clamp(tt, 0, 1)));
              s += R(x - 34, y - 10, 68, 20, p.proto === 'udp' ? 'hot' : 'full', 6) + T(x, y + 4, `${p.proto} :${p.sport}→:${p.dport}`, 'nb-w', 'middle', 'style="font-size:8.5px"');
              if (tt > (f.d.ok ? 0.45 : 0.9)) s += T(345, 120 + 2, f.d.ok ? '✓ pass' : '✗ DROP', 'nb-b', 'middle', `style="font-size:15px;fill:${f.d.ok ? '#3fa34d' : 'var(--bad)'}"`) ;
              s += T(345, 200, esc(f.d.why).slice(0, 30), 'nb-s', 'middle', 'style="font-size:9px"') + T(345, 213, esc(f.d.why).slice(30, 60), 'nb-s', 'middle', 'style="font-size:9px"');
            }
            // conntrack table
            const ty = 262; s += T(20, ty, sf.mode === 'stateful' ? 'connection tracking table (conntrack -L)' : 'stateless: the firewall remembers nothing', 'nb-b', 'start', 'style="font-size:12px"');
            s += R(16, ty + 8, 658, 104, 'term', 8);
            if (sf.mode === 'stateful') {
              if (!sf.ct.length) s += T(30, ty + 34, '(empty: no outgoing flows yet)', 'nb-tc', 'start');
              sf.ct.slice(-4).forEach((c, i) => { const age = (now - c.born) / 1000, left = Math.max(0, (c.proto === 'udp' ? 30 : 432000) - age * 6); s += T(30, ty + 30 + i * 20, `${c.proto.padEnd(4)} ${c.proto === 'tcp' ? '6' : '17'} ${String(Math.round(left)).padStart(6)} ${c.state.padEnd(12)}src=${c.src} dst=${c.dst} sport=${c.sport} dport=${c.dport}`, c.state === 'ESTABLISHED' ? 'nb-tg' : 'nb-tt', 'start', 'xml:space="preserve" style="font-size:10.5px"'); });
            } else s += T(30, ty + 34, sf.mode === 'hole' ? 'rule: -A INPUT -p tcp --sport 443 -j ACCEPT   (trusts a field the sender chooses)' : 'rule: -P INPUT DROP   (replies are inbound too, so the web breaks)', 'nb-ty', 'start', 'style="font-size:10.5px"');
            api.svg(SVG(W, 380, s));
          };
          anim(api, draw);
          const o = over(api, tabs([['strict', 'Stateless'], ['hole', 'Stateless + port hole'], ['stateful', 'Stateful']], sf.mode, 'm') + Object.entries(SACT).map(([k, p]) => `<button class="sbtn" data-k="${k}">${p.n}</button>`).join(''));
          onBtn(o, (b, d) => {
            if (d.m) { sf.mode = d.m; sf.ct = []; sf.fl = null; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (d.k) {
              const p = SACT[d.k], dec = sfDecide(sf, p);
              if (p.dir === 'out' && sf.mode === 'stateful' && !sf.ct.some(c => c.sport === p.sport)) sf.ct.push({ proto: p.proto, src: p.src, dst: p.dst, sport: p.sport, dport: p.dport, state: p.proto === 'udp' ? 'UNREPLIED' : 'SYN_SENT', born: performance.now() });
              if (dec.e) { dec.e.state = 'ESTABLISHED'; dec.e.born = performance.now(); }
              sf.fl = { k: d.k, d: dec, t0: performance.now() }; sf.log.push(d.k);
              if (d.k === 'atk' && dec.ok) later(api, () => api.toast('The attacker just chose source port 443 and walked in'), 700);
              if (d.k === 'rep' && !dec.ok) later(api, () => api.toast('Your own reply was dropped: the web is broken'), 1100);
            }
            api.refresh();
          });
        },
        code: st => code(st.sf.mode === 'stateful' ? 'Stateful rules (iptables)' : 'Stateless rules', st.sf.mode === 'stateful' ? ['iptables -P INPUT DROP', 'iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT', 'iptables -A INPUT -m conntrack --ctstate INVALID -j DROP', 'iptables -A INPUT -i lo -j ACCEPT', '', '# watch the table', ['$ sudo conntrack -L', 'sh'], ['$ cat /proc/sys/net/netfilter/nf_conntrack_max', 'sh']] : st.sf.mode === 'hole' ? ['iptables -P INPUT DROP', 'iptables -A INPUT -p tcp --sport 443 -j ACCEPT   # "replies from web servers"', 'iptables -A INPUT -p udp --sport 53  -j ACCEPT   # "DNS replies"', '', '# but the source port is written by the SENDER:', '# an attacker can use sport 443 to reach any port'] : ['iptables -P INPUT DROP', '# no exceptions: replies to our own requests', '# are inbound packets too, so nothing works'], st.sf.mode === 'stateful' ? [1] : [1], 'sh'),
        panel: st => { const sf = st.sf, f = sf.fl; return { title: f ? SACT[f.k].n : 'Firewall', rows: [{ k: 'Mode', v: { strict: 'stateless', hole: 'stateless + hole', stateful: 'stateful' }[sf.mode] }, { k: 'Last verdict', v: f ? (f.d.ok ? 'pass' : 'DROP') : '–', hl: true }, { k: 'Tracked flows', v: sf.mode === 'stateful' ? sf.ct.length : 'n/a' }], foot: 'Try: Laptop → HTTPS, then the reply, then the attacker, in each mode. Only stateful lets the reply in and keeps the attacker out. Timeouts here run 6× fast.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'NAT and port forwarding', tag: 'Play',
        body: `<p>Your home router shares one public address among every device (<b>NAT</b>, from ` + nl('ip', 'IP Addresses') + `). Outbound, it rewrites the source to its own address and a free port, and records the mapping. Unsolicited inbound packets match no mapping and are dropped, unless you add a <b>port forward</b>: a fixed rule that rewrites the destination.</p>
               <p>Send from both devices, then reach the NAS from outside.</p>`,
        note: ['Not a firewall', 'NAT blocks unsolicited inbound traffic as a side effect, but that is not a security policy: UPnP lets apps open forwards by themselves, and IPv6 usually has no NAT at all, so a real stateful firewall still matters.'],
        scene(api) {
          const st = api.st, nat = st.nat;
          const draw = now => {
            let s = '';
            Object.entries(LAN).forEach(([k, d]) => { s += R(16, d.y - 26, 132, 52, 'dark', 10) + T(82, d.y - 4, k === 'nas' ? 'NAS (web :8080)' : k, 'nb-wb', 'middle', 'style="font-size:11.5px"') + T(82, d.y + 14, d.ip, 'nb-w', 'middle', 'style="font-size:9.5px"') + L(148, d.y, 270, 160, 'thin'); });
            s += R(270, 110, 150, 100, 'acc', 12) + T(345, 140, 'home router', 'nb-b', 'middle', 'style="font-size:12.5px"') + T(345, 158, 'LAN 192.168.1.1', 'nb-s', 'middle', 'style="font-size:9.5px"') + T(345, 174, 'WAN ' + PUB, 'nb-s', 'middle', 'style="font-size:9.5px"') + T(345, 194, nat.fwd ? 'forward :443 → NAS:8080' : 'no port forwards', 'nb-s', 'middle', `style="font-size:9.5px;fill:${nat.fwd ? 'var(--accent)' : 'var(--ink3)'}"`);
            s += L(420, 160, 530, 100, 'thin') + L(420, 160, 530, 220, 'thin');
            s += R(530, 74, 144, 52, 'alt', 10) + T(602, 96, 'web server', 'nb-b', 'middle', 'style="font-size:11.5px"') + T(602, 114, '203.0.113.80:443', 'nb-s', 'middle', 'style="font-size:9.5px"');
            s += R(530, 194, 144, 52, 'alt', 10) + T(602, 216, 'friend outside', 'nb-b', 'middle', 'style="font-size:11.5px"') + T(602, 234, '198.51.100.9', 'nb-s', 'middle', 'style="font-size:9.5px"');
            if (nat.fl) {
              const f = nat.fl, tt = clamp((now - f.t0) / 1400, 0, 1), [x, y] = along(f.pts, ease(tt)), h = tt < 0.5 ? f.h0 : f.h1;
              s += R(x - 8, y - 8, 16, 16, f.drop && tt > 0.45 ? 'bad' : 'hot', 4);
              if (f.drop && tt > 0.5) s += T(345, 100, '✗ no mapping: dropped', 'nb-b', 'middle', 'style="font-size:12px;fill:var(--bad)"');
              // header cards
              const card = (x0, lab, hd, other) => R(x0, 270, 320, 74, 'alt', 10) + T(x0 + 12, 290, lab, 'nb-s', 'start', 'style="font-size:9.5px"') + T(x0 + 12, 312, 'src ' + hd.src, 'nb-m', 'start', `style="font-size:11.5px;${other && other.src !== hd.src ? 'fill:var(--on)' : ''}"`) + T(x0 + 12, 332, 'dst ' + hd.dst, 'nb-m', 'start', `style="font-size:11.5px;${other && other.dst !== hd.dst ? 'fill:var(--on)' : ''}"`);
              s += card(16, f.out ? 'LAN side (before)' : 'LAN side (after)', f.out ? f.h0 : (f.drop ? { src: '–', dst: '–' } : f.h1), f.out ? null : f.h0) + card(354, f.out ? 'WAN side (after)' : 'WAN side (before)', f.out ? f.h1 : f.h0, f.out ? f.h0 : null);
              s += T(345, 312, f.out ? '→' : '←', 'nb-b', 'middle', 'style="font-size:16px"');
            } else s += T(345, 300, 'send a packet: the header is rewritten as it crosses the router', 'nb-s', 'middle', 'style="font-style:italic"');
            s += T(20, 372, 'orange = fields the router rewrote', 'nb-s', 'start', 'style="font-size:9.5px"');
            api.svg(SVG(W, 384, s));
          };
          anim(api, draw);
          const go = k => {
            const out = k !== 'in' && k !== 'rep';
            if (k === 'laptop' || k === 'phone') {
              let m = nat.tab.find(e => e.dev === k); if (!m) { const used = nat.tab.map(e => e.pub); let p = 50000; while (used.includes(p)) p++; m = { dev: k, ip: LAN[k].ip, port: 50000, pub: p }; nat.tab.push(m); if (p !== 50000) later(api, () => api.toast('Port 50000 was taken, so the router picked ' + p), 900); }
              nat.fl = { out: true, t0: performance.now(), pts: [[148, LAN[k].y], [270, 160], [420, 160], [530, 100]], h0: { src: `${LAN[k].ip}:50000`, dst: '203.0.113.80:443' }, h1: { src: `${PUB}:${m.pub}`, dst: '203.0.113.80:443' } };
              nat.last = k;
            } else if (k === 'rep') {
              const m = nat.tab[nat.tab.length - 1]; if (!m) { api.toast('Send something from the laptop or phone first'); return; }
              nat.fl = { out: false, t0: performance.now(), pts: [[530, 100], [420, 160], [270, 160], [148, LAN[m.dev].y]], h0: { src: '203.0.113.80:443', dst: `${PUB}:${m.pub}` }, h1: { src: '203.0.113.80:443', dst: `${m.ip}:${m.port}` } };
            } else {
              nat.fl = { out: false, drop: !nat.fwd, t0: performance.now(), pts: nat.fwd ? [[530, 220], [420, 160], [270, 160], [148, LAN.nas.y]] : [[530, 220], [420, 160]], h0: { src: '198.51.100.9:61000', dst: `${PUB}:443` }, h1: { src: '198.51.100.9:61000', dst: `${LAN.nas.ip}:8080` } };
            }
            api.refresh();
          };
          const o = over(api, `<button class="sbtn" data-k="laptop">Laptop → web</button><button class="sbtn" data-k="phone">Phone → web</button><button class="sbtn" data-k="rep">Reply comes back</button><button class="sbtn" data-k="in">Friend → :443</button><button class="sbtn ${nat.fwd ? 'pri' : ''}" data-a="fwd">Port forward</button>`);
          onBtn(o, (b, d) => { if (d.k) go(d.k); if (d.a === 'fwd') { nat.fwd = !nat.fwd; b.classList.toggle('pri', nat.fwd); api.refresh(); } });
        },
        code: st => code('NAT rules on a Linux router', ['# outbound: rewrite the source (masquerade)', 'iptables -t nat -A POSTROUTING -o wan0 -j MASQUERADE', '', '# inbound: port forward 443 → NAS:8080', (st.nat.fwd ? '' : '# ') + 'iptables -t nat -A PREROUTING -i wan0 -p tcp --dport 443 \\', (st.nat.fwd ? '' : '# ') + '         -j DNAT --to-destination 192.168.1.50:8080', '', '# the mappings live in conntrack:', ['$ sudo conntrack -L -p tcp --dport 443', 'sh'], ...st.nat.tab.map(m => [`tcp 6 ESTABLISHED src=${m.ip} dst=203.0.113.80 sport=50000 dport=443 src=203.0.113.80 dst=${PUB} sport=443 dport=${m.pub}`, 'txt'])], st.nat.fl && !st.nat.fl.out && st.nat.fwd && st.nat.fl.h0.src.startsWith('198') ? [4, 5] : [1], 'sh'),
        panel: st => ({ title: 'NAT table', rows: st.nat.tab.length ? st.nat.tab.map(m => ({ k: m.dev, sub: m.ip + ':' + m.port, v: PUB + ':' + m.pub })).concat(st.nat.fwd ? [{ k: 'forward', sub: 'static rule', v: ':443 → .50:8080', hl: true }] : []) : [{ k: 'Mappings', v: 'none yet' }], foot: 'Both devices used source port 50000. The router had to pick a different public port for the second one; that port is the only thing telling their replies apart.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Tunnels: packets inside packets', tag: 'Play',
        body: `<p>A <b>tunnel</b> puts a whole packet, headers and all, inside the payload of another. A <b>VPN</b> encrypts the inner packet first. On café Wi-Fi, an eavesdropper sees only the <b>outer</b> header: your laptop talking UDP to a VPN server. The server unwraps it and forwards the original into the office network.</p>
               <p>Wrap the packet layer by layer, then send it.</p>`,
        note: ['The cost: overhead', 'Every layer adds bytes, so less fits in a 1500-byte Ethernet frame. WireGuard adds 60 bytes over IPv4 (80 over IPv6), which is why its default interface MTU is 1420. Too-big packets that can\'t be fragmented cause the classic "VPN connects but some sites hang".'],
        scene(api) {
          const st = api.st, tn = st.tn;
          const draw = now => {
            const wg = tn.vpn === 'wg', layers = [...WRAP.wg], k = tn.k, extra = wg ? WRAP.wgx : WRAP.ipx;
            const stages = wg ? STAGES : STAGES_IP;
            let s = T(20, 22, `step ${k + 1}/5 · ${stages[k]}`, 'nb-b', 'start', 'style="font-size:12.5px"');
            // build the stack: outermost on the left
            const blocks = [];
            const nOuter = wg ? Math.min(3, Math.max(0, k - 1)) : Math.min(2, Math.max(0, k - 1));
            for (let i = nOuter - 1; i >= 0; i--) blocks.push({ ...extra[i] });
            if (k >= 1) blocks.push({ n: 'encrypted inner packet', sub: '100 bytes of noise', b: 100, cls: 'grey', enc: true }); else layers.forEach(l => blocks.push(l));
            if (k >= 1) blocks.push({ n: wg ? 'tag' : 'trailer+ICV', sub: wg ? 'Poly1305' : 'pad, ICV', b: wg ? 16 : 18, cls: 'hot' });
            const tot = blocks.reduce((a, b) => a + b.b, 0), sc = 640 / Math.max(tot, 200);
            let x = 24;
            blocks.forEach(b => {
              const w = Math.max(54, b.b * sc);
              s += R(x, 44, w - 3, 64, b.cls, 6);
              const white = ['grey', 'dark', 'full', 'hot', 'on'].includes(b.cls);
              s += T(x + (w - 3) / 2, 70, b.n, white ? 'nb-wb' : 'nb-b', 'middle', 'style="font-size:11px"') + T(x + (w - 3) / 2, 88, b.sub, white ? 'nb-w' : 'nb-s', 'middle', 'style="font-size:9px"') + T(x + (w - 3) / 2, 102, b.b + ' B', white ? 'nb-w' : 'nb-s', 'middle', 'style="font-size:9px"');
              if (b.enc) { const r = rng(7); let hexs = ''; for (let i = 0; i < 14; i++) hexs += ((r() * 256) | 0).toString(16).padStart(2, '0') + ' '; s += T(x + (w - 3) / 2, 124, hexs.trim(), 'nb-s', 'middle', 'style="font-size:8.5px"'); }
              x += w;
            });
            // the journey
            const jy = 200, nodes = [['laptop', 70], ['café Wi-Fi', 208], ['internet', 345], ['VPN server', 482], ['office server', 620]];
            nodes.forEach(([n, nx], i) => s += R(nx - 50, jy - 22, 100, 44, i === 1 ? 'badsoft' : i === 3 ? 'acc' : 'alt', 10) + T(nx, jy + 4, n, 'nb-b', 'middle', 'style="font-size:11px"') + (i ? L(nodes[i - 1][1] + 50, jy, nx - 50, jy, 'thin') : ''));
            s += T(208, jy + 40, '👁 eavesdropper sees:', 'nb-s', 'middle', 'style="font-size:9.5px"') + T(200, jy + 56, k >= 4 ? (wg ? 'UDP 198.51.100.7 → 203.0.113.1:51820' : 'ESP 198.51.100.7 → 203.0.113.1') : 'ssh 10.8.0.2 → 10.0.3.7 (in the clear!)', 'nb-m', 'middle', `style="font-size:9.5px;fill:${k >= 4 ? 'var(--ink)' : 'var(--bad)'}"`) + T(200, jy + 70, k >= 4 ? 'and random-looking bytes' : '', 'nb-s', 'middle', 'style="font-size:9.5px"');
            s += T(560, jy + 40, 'decrypted, inner packet forwarded:', 'nb-s', 'middle', 'style="font-size:9.5px"') + T(560, jy + 56, '10.8.0.2 → 10.0.3.7 :22', 'nb-m', 'middle', 'style="font-size:9.5px"');
            if (tn.send) {
              const tt = clamp((now - tn.send) / 3000, 0, 1), px = 70 + 550 * ease(tt), wrapped = px > 110 && px < 470;
              s += R(px - (wrapped ? 22 : 12), jy - 44, wrapped ? 44 : 24, 16, wrapped ? 'dark' : 'acc', 4) + T(px, jy - 32, wrapped ? 'outer' : 'inner', wrapped ? 'nb-w' : 'nb-m', 'middle', 'style="font-size:8.5px"');
            }
            const ov = wg ? 60 : 56;
            s += R(20, 300, 650, 52, 'alt', 10) + T(34, 322, `${wg ? 'WireGuard' : 'IPsec ESP (tunnel mode, AES-GCM)'} overhead: ${wg ? '20 IP + 8 UDP + 16 header + 16 tag = 60 bytes' : '≈ 20 IP + 8 ESP + 8 IV + 2–5 trailer + 16 ICV ≈ 56 bytes'}`, 'nb-m', 'start', 'style="font-size:11px"') + T(34, 340, `inner packet must be ≤ ${1500 - ov} bytes to fit a 1500-byte link MTU`, 'nb-s', 'start');
            api.svg(SVG(W, 364, s));
          };
          anim(api, draw);
          const o = over(api, `<button class="sbtn" data-a="b">◀ Unwrap</button><button class="sbtn pri" data-a="n">Wrap ▶</button><button class="sbtn" data-a="send">✈ Send it</button>` + tabs([['wg', 'WireGuard'], ['ipsec', 'IPsec']], tn.vpn, 'v'));
          onBtn(o, (b, d) => {
            if (d.a === 'n') tn.k = Math.min(4, tn.k + 1); if (d.a === 'b') tn.k = Math.max(0, tn.k - 1);
            if (d.a === 'send') { tn.send = performance.now(); if (tn.k < 4) api.toast('Not wrapped yet: the café can read it all'); }
            if (d.v) { tn.vpn = d.v; o.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('pri', x === b)); }
            api.refresh();
          });
        },
        code: st => code('Watch both layers', [['$ sudo tcpdump -ni wlan0 udp port 51820     # outer: opaque', 'sh'], ['IP 198.51.100.7.43122 > 203.0.113.1.51820: UDP, length 128', 'txt'], ['$ sudo tcpdump -ni wg0                      # inner: plain', 'sh'], ['IP 10.8.0.2.51234 > 10.0.3.7.22: Flags [P.], length 60', 'txt'], '', ['$ ip link show wg0', 'sh'], ['4: wg0: <POINTOPOINT,NOARP,UP> mtu 1420 qdisc noqueue', 'txt']], [st.tn.k >= 4 ? 1 : 3], 'sh'),
        panel: st => ({ title: st.tn.vpn === 'wg' ? 'WireGuard packet' : 'IPsec ESP packet', rows: [{ k: 'Layers wrapped', v: st.tn.k + ' / 4' }, { k: 'Overhead (IPv4)', v: st.tn.vpn === 'wg' ? '60 B' : '≈ 56 B', hl: true }, { k: 'Outer protocol', v: st.tn.vpn === 'wg' ? 'UDP 51820' : 'IP proto 50 (ESP)' }, { k: 'Through NAT?', v: st.tn.vpn === 'wg' ? 'yes (UDP)' : 'needs NAT-T (UDP 4500)' }], foot: 'Other tunnels skip the encryption: GRE, IP-in-IP and VXLAN (see ' + nl('datacenter', 'Data Center Networks') + ') just wrap.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'IPsec vs WireGuard', tag: 'Play',
        body: `<p><b>IPsec</b> (1990s) is a family of standards: IKEv2 negotiates which ciphers and keys to use, then ESP carries data. <b>WireGuard</b> (in Linux since 5.6, 2020) has no negotiation: one fixed modern cipher suite, public keys like SSH, and a <b>1-round-trip</b> handshake. Its whole config fits on a screen.</p>
               <p>Race the handshakes. Then roam to a new network.</p>`,
        note: ['Cryptokey routing', 'In WireGuard, each peer\'s <b>AllowedIPs</b> is both a routing table (send 10.0.0.0/16 to this peer) and an access list (accept only those source addresses from it). A packet that decrypts with Alice\'s key but claims Bob\'s address is dropped.'],
        scene(api) {
          const st = api.st, hs = st.hs;
          const draw = now => {
            const t = (now - hs.t0) / 1000, RT = 0.9;
            let s = '';
            const ladder = (x0, title, msgs, color) => {
              let g = T(x0 + 150, 22, title, 'nb-b', 'middle', 'style="font-size:13px"');
              g += T(x0 + 40, 44, 'client', 'nb-s', 'middle') + T(x0 + 260, 44, 'server', 'nb-s', 'middle');
              g += L(x0 + 40, 52, x0 + 40, 300, 'fat', 'style="stroke:var(--line)"') + L(x0 + 260, 52, x0 + 260, 300, 'fat', 'style="stroke:var(--line)"');
              msgs.forEach(([lab, d], i) => {
                const ts = i * RT / 2, te = ts + RT / 2, y0 = 60 + ts * 90, y1 = 60 + te * 90;
                if (t < ts) return;
                const f = clamp((t - ts) / (RT / 2), 0, 1), r = d === 'r', xa = x0 + (r ? 44 : 256), xb = x0 + (r ? 252 : 48);
                g += arrow(xa, y0, xa + (xb - xa) * f, y0 + (y1 - y0) * f, lab === 'data' ? 'good' : color, lab === 'data' ? 'nb-ara' : 'nb-aro');
                if (f > 0.5) g += T(x0 + 150, (y0 + y1) / 2 - 6, lab, 'nb-s', 'middle', 'style="font-size:9.5px;fill:var(--ink)"');
              });
              const nHs = msgs.filter(m => m[0] !== 'data').length;
              g += T(x0 + 150, 322, t > nHs * RT / 2 ? `data after ${nHs / 2} round trip${nHs > 2 ? 's' : ''}` : '…', 'nb-b', 'middle', `style="font-size:12px;fill:${nHs > 2 ? 'var(--on)' : 'var(--accent)'}"`);
              return g;
            };
            s += ladder(20, 'IPsec (IKEv2)', [['IKE_SA_INIT: ciphers? + DH', 'r'], ['IKE_SA_INIT: chosen + DH', 'l'], ['IKE_AUTH: identity, cert', 'r'], ['IKE_AUTH: identity, cert', 'l'], ['data', 'r']], 'on');
            s += ladder(360, 'WireGuard (Noise IK)', [['handshake initiation', 'r'], ['handshake response', 'l'], ['data', 'r']], 'acc');
            s += R(20, 340, 650, hs.roam ? 64 : 48, hs.roam ? 'goodsoft' : 'alt', 10);
            s += T(34, 360, hs.roam ? 'Laptop moved from Wi-Fi 198.51.100.7 to 4G 192.0.2.77.' : 'Roaming: what happens when the laptop changes networks?', 'nb-t', 'start', 'style="font-size:12px"');
            s += T(34, 378, hs.roam ? 'WireGuard: the next authenticated packet updates the peer\'s endpoint; no new handshake.' : 'Press Roam.', 'nb-s', 'start', 'style="font-size:10px"');
            if (hs.roam) s += T(34, 394, 'IPsec needs the MOBIKE extension (RFC 4555), or it reconnects.', 'nb-s', 'start', 'style="font-size:10px"');
            api.svg(SVG(W, 410, s));
          };
          hs.t0 = performance.now(); anim(api, draw);
          const o = over(api, `<button class="sbtn pri" data-a="race">▶ Race again</button><button class="sbtn ${hs.roam ? 'pri' : ''}" data-a="roam">📶 Roam</button>`);
          onBtn(o, (b, d) => { if (d.a === 'race') hs.t0 = performance.now(); if (d.a === 'roam') { hs.roam = !hs.roam; b.classList.toggle('pri', hs.roam); } api.refresh(); });
        },
        code: st => code('/etc/wireguard/wg0.conf (client)', ['[Interface]', 'PrivateKey = yAnz5TF+lXXJte14tji3zlMNq+hd2rYUIgJBgB3fBmk=', 'Address    = 10.8.0.2/32', 'DNS        = 10.0.0.53', '', '[Peer]', 'PublicKey  = xTIBA5rboUvnH4htodjb6e697QjLERt1NAB4mZqp8Dg=', `Endpoint   = vpn.example.com:51820`, 'AllowedIPs = 10.0.0.0/16, 10.8.0.0/24', 'PersistentKeepalive = 25', '', ['$ sudo wg-quick up wg0 && sudo wg show', 'sh'], [`peer: xTIBA5rb…  endpoint: 203.0.113.1:51820`, 'txt'], [`  latest handshake: 4 seconds ago   transfer: 1.2 MiB received`, 'txt']], [8], 'sh'),
        panel: st => ({ title: 'Side by side', rows: [{ k: 'Handshake', v: 'IKEv2 2 RTT · WG 1 RTT', hl: true }, { k: 'Cipher choice', v: 'negotiated · fixed' }, { k: 'Identity', v: 'certs/PSK · public keys' }, { k: 'Transport', v: 'ESP or UDP 4500 · UDP' }, { k: 'Roaming', v: 'MOBIKE · built in' }], foot: 'WireGuard\'s cipher suite: Curve25519, ChaCha20-Poly1305, BLAKE2s. Example keys are the ones from WireGuard\'s own documentation; never reuse published keys.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Split tunnelling', tag: 'Play',
        body: `<p>Which traffic goes into the tunnel? <b>Full tunnel</b>: everything (AllowedIPs = 0.0.0.0/0), so the café sees nothing and the company can filter it all, but video calls detour through the office. <b>Split tunnel</b>: only office ranges use the VPN; the rest goes direct. The kernel decides per packet by <b>longest-prefix match</b> in the routing table.</p>
               <p>Click a destination in each mode.</p>`,
        note: ['The trick in wg-quick', 'To send "everything" through wg0 without replacing the default route, tools add 0.0.0.0/1 and 128.0.0.0/1: two halves that are each more specific than /0. (wg-quick itself uses a policy-routing rule; OpenVPN uses this pair.)'],
        scene(api) {
          const st = api.st, sp = st.sp;
          const draw = now => {
            let s = '';
            s += R(16, 150, 120, 56, 'dark', 10) + T(76, 174, 'laptop', 'nb-wb', 'middle', 'style="font-size:12px"') + T(76, 192, 'wg0 + wlan0', 'nb-w', 'middle', 'style="font-size:9.5px"');
            s += R(196, 60, 130, 48, 'acc', 10) + T(261, 82, 'VPN tunnel', 'nb-b', 'middle', 'style="font-size:11.5px"') + T(261, 98, 'to office gateway', 'nb-s', 'middle', 'style="font-size:9px"');
            s += R(196, 250, 130, 48, 'alt', 10) + T(261, 272, 'café Wi-Fi', 'nb-b', 'middle', 'style="font-size:11.5px"') + T(261, 288, 'direct', 'nb-s', 'middle', 'style="font-size:9px"');
            s += L(136, 170, 196, 84, 'thin') + L(136, 186, 196, 274, 'thin');
            DEST.forEach((d, i) => { const y = 40 + i * 64, r = lookup(sp.full, d.ip), sel = sp.sel === d.id; s += `<g data-id="${d.id}">` + R(470, y, 204, 48, sel ? 'on' : 'alt', 10) + T(482, y + 20, d.n, 'nb-b', 'start', 'style="font-size:11.5px"') + T(482, y + 37, d.ip, 'nb-s', 'start', 'style="font-size:9.5px"') + R(616, y + 12, 50, 22, r.dev === 'wg0' ? 'full' : 'grey', 11) + T(641, y + 27, r.dev, 'nb-w', 'middle', 'style="font-size:9.5px"') + '</g>'; s += L(r.dev === 'wg0' ? 326 : 326, r.dev === 'wg0' ? 84 : 274, 470, y + 24, 'thin', 'style="opacity:.4"'); });
            const d = DEST.find(x => x.id === sp.sel), r = lookup(sp.full, d.ip), y = 40 + DEST.indexOf(d) * 64 + 24;
            const pts = r.dev === 'wg0' ? [[136, 172], [196, 84], [326, 84], [470, y]] : r.via === 'local LAN' ? [[136, 186], [196, 274], [470, y]] : [[136, 186], [196, 274], [326, 274], [470, y]];
            s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" style="fill:none;stroke:var(--on);stroke-width:3"/>`;
            const tt = ((now - sp.t0) % 1600) / 1600, [px, py] = along(pts, tt); s += C(px, py, 6, 'on');
            s += R(16, 330, 440, 56, 'alt', 10) + T(28, 352, `${d.n}: matched ${r.p} → ${r.dev} (${r.via})`, 'nb-m', 'start', 'style="font-size:11px"') + T(28, 372, r.dev === 'wg0' ? (sp.full && !d.ip.startsWith('10.') ? 'encrypted to the office, then out to the internet from there' : 'encrypted into the office network') : r.via === 'local LAN' ? 'more specific than any tunnel route: stays on the LAN' : 'goes straight out the café connection', 'nb-s', 'start', 'style="font-size:10px"');
            api.svg(SVG(W, 396, s));
          };
          anim(api, draw);
          onId(api, id => { sp.sel = id; sp.t0 = performance.now(); api.refresh(); });
          const o = over(api, tabs([['0', 'Split tunnel'], ['1', 'Full tunnel']], sp.full ? '1' : '0', 'f'));
          onBtn(o, (b, d) => { sp.full = d.f === '1'; o.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('pri', x === b)); sp.t0 = performance.now(); api.refresh(); });
        },
        code: st => { const sp = st.sp, d = DEST.find(x => x.id === sp.sel), r = lookup(sp.full, d.ip), rs = routes(sp.full); return code('The routing table decides', [['$ ip route', 'sh'], ...rs.map(x => [`${x.p === '0.0.0.0/0' ? 'default via 192.168.1.1' : x.p} dev ${x.dev}${x.dev === 'wg0' ? ' scope link' : ''}`, 'txt']), '', [`$ ip route get ${d.ip}`, 'sh'], [`${d.ip}${r.p === '0.0.0.0/0' && r.dev !== 'wg0' ? ' via 192.168.1.1' : ''} dev ${r.dev} src ${r.dev === 'wg0' ? '10.8.0.2' : '192.168.1.37'}`, 'txt'], '', `# wg0.conf: AllowedIPs = ${sp.full ? '0.0.0.0/0, ::/0' : '10.0.0.0/16'}`], [rs.findIndex(x => x.p === r.p) + 1, rs.length + 3], 'sh'); },
        panel: st => ({ title: st.sp.full ? 'Full tunnel' : 'Split tunnel', rows: st.sp.full ? [{ k: 'Café sees', v: 'only VPN traffic', hl: true }, { k: 'Company can filter', v: 'everything' }, { k: 'Video calls', v: 'detour via office' }, { k: 'VPN load', v: 'all traffic' }] : [{ k: 'Café sees', v: 'your non-office traffic', hl: true }, { k: 'Company can filter', v: 'office traffic only' }, { k: 'Video calls', v: 'direct, fast' }, { k: 'VPN load', v: 'office traffic only' }], foot: 'Either way, the DNS server choice matters too: a split tunnel that still sends every DNS query to the office leaks less, but adds latency to every lookup.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Zero trust: no trusted inside', tag: 'Deep dive',
        body: `<p>The <b>perimeter</b> model is a castle: a firewall and VPN at the edge, and anything inside is trusted. One stolen password or one infected printer, and the attacker can move <b>laterally</b> to everything. <b>Zero trust</b> drops the idea of "inside": every request is checked for <b>who</b> (strong identity), <b>which device</b>, and <b>may they use this</b>.</p>
               <p>Switch models and click cells.</p>`,
        note: ['Origins', 'Google described its BeyondCorp model in 2014, after the 2009 "Operation Aurora" intrusion, and moved employees off the VPN entirely. NIST published SP 800-207 "Zero Trust Architecture" in 2020. In practice: an identity-aware proxy in front of every app, plus device certificates.'],
        scene(api) {
          const st = api.st, zt = st.zt, ly = layer(api, W, 400);
          const draw = () => {
            let s = T(20, 22, zt.mode === 'perim' ? 'Perimeter: VPN or LAN = trusted' : 'Zero trust: every request checked by an access proxy', 'nb-b', 'start', 'style="font-size:12.5px"');
            const cx0 = 230, cw = 108, ry0 = 70, rh = 52;
            RES.forEach((r, j) => s += T(cx0 + j * cw + cw / 2, 56, r.n, 'nb-b', 'middle', 'style="font-size:12px"'));
            USERS.forEach((u, i) => {
              const y = ry0 + i * rh;
              s += T(20, y + 20, u.n, 'nb-b', 'start', 'style="font-size:11.5px"') + T(20, y + 36, u.sub, 'nb-s', 'start', 'style="font-size:9px"');
              RES.forEach((r, j) => { const d = ztDecide(zt.mode, u, r), ideal = ztDecide('zt', u, r).ok, bad = d.ok && !ideal, sel = zt.u === u.id && zt.r === r.id; s += `<g data-id="${u.id}:${r.id}">` + R(cx0 + j * cw + 4, y + 4, cw - 8, rh - 8, bad ? 'bad' : d.ok ? 'goodsoft' : 'alt', 8, sel ? 'style="stroke:var(--on);stroke-width:3"' : '') + T(cx0 + j * cw + cw / 2, y + 32, bad ? (u.id === 'eve' || u.id === 'mal' ? '✓ breach' : '✓ too much') : d.ok ? '✓ allow' : '✗ deny', bad ? 'nb-wb' : 'nb-b', 'middle', `style="font-size:12px;${d.ok ? '' : 'fill:var(--ink3)'}"`) + '</g>'; });
            });
            const u = USERS.find(x => x.id === zt.u), r = RES.find(x => x.id === zt.r), d = ztDecide(zt.mode, u, r), by = ry0 + 4 * rh + 14;
            s += R(20, by, 650, 96, d.ok && !ztDecide('zt', u, r).ok ? 'badsoft' : d.ok ? 'goodsoft' : 'alt', 10);
            s += T(34, by + 22, `${u.n} → ${r.n}: ${d.ok ? 'ALLOWED' : 'DENIED'}`, 'nb-b', 'start', 'style="font-size:12.5px"');
            d.why.forEach((w, i) => s += T(34, by + 44 + i * 17, w, 'nb-m', 'start', `style="font-size:11px;fill:${w[0] === '✗' ? 'var(--bad)' : 'var(--ink)'}"`));
            ly.full(s, '');
          };
          draw();
          onId(api, id => { const [u, r] = id.split(':'); zt.u = u; zt.r = r; draw(); api.refresh(); });
          const o = over(api, tabs([['perim', '🏰 Perimeter'], ['zt', '🔐 Zero trust']], zt.mode, 'm'));
          onBtn(o, (b, d) => { zt.mode = d.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); if (d.m === 'zt') api.toast('Same users, same password leak: the red cells are gone'); });
        },
        code: st => code(st.zt.mode === 'zt' ? 'An access policy (illustrative, proxy-style)' : 'The perimeter model', st.zt.mode === 'zt' ? ['resource "prod-ssh" {', '  allow if user.groups contains "eng"', '       and user.mfa == true', '       and device.managed == true', '       and device.os_patched_within_days <= 14', '}', 'resource "payroll" {', '  allow if user.groups contains "hr" and device.managed', '}', '# checked on EVERY request, not once at the VPN'] : ['# edge firewall', 'allow vpn from internet', 'deny  all from internet', '', '# inside', 'allow all from 10.0.0.0/8   # "internal = trusted"', '', '# one phished VPN password →', '#   a 10.x address → reach every server'], st.zt.mode === 'zt' ? [1, 2, 3] : [5], st.zt.mode === 'zt' ? 'txt' : 'sh'),
        panel: st => { const u = USERS.find(x => x.id === st.zt.u); return { title: u.n, rows: [{ k: 'Group', v: u.grp || 'none' }, { k: 'MFA passed', v: u.mfa ? 'yes' : 'no' }, { k: 'Device', v: u.dev, hl: true }], foot: 'Zero trust does not mean "no firewalls": network rules still limit blast radius. It means a network location alone never grants access.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Filters match rules top to bottom; stateful ones track connections so replies get in; NAT rewrites addresses and ports. Tunnels wrap packets in packets, and VPNs encrypt the inner one. Zero trust checks identity and device on every request instead of trusting a network. Click a slab. Next: spreading load with ` + nl('cdn', 'CDNs and load balancers') + `.</p>`,
        quiz: [
          { q: 'Rule 1: DROP tcp port 22 from anywhere. Rule 2: ACCEPT tcp port 22 from the office. An office SSH packet arrives. Result?', o: ['Accepted by rule 2', 'Dropped by rule 1', 'The most specific rule wins', 'Default policy decides'], a: 1, why: 'First match wins. Rule 1 matches and shadows rule 2.' },
          { q: 'Why is "allow inbound TCP with source port 443" a bad way to let web replies in?', o: ['It is too slow', 'The sender chooses its source port, so attackers can use 443 too', 'Port 443 is UDP', 'It breaks TLS'], a: 1, why: 'A stateful firewall instead admits only packets matching a connection you started.' },
          { q: 'What does an eavesdropper on café Wi-Fi see of your WireGuard traffic?', o: ['Every website you visit', 'Only the outer header: your laptop and the VPN server, UDP', 'Nothing at all, not even packets', 'Your passwords'], a: 1, why: 'The inner packet is encrypted inside UDP; the outer IP and UDP header stay visible.' },
        ],
        scene(api) { recap(api, [['zt', 'ZERO TRUST', 'identity + device, every request'], ['split', 'SPLIT TUNNEL', 'longest prefix picks wg0 or Wi-Fi'], ['wg', 'WIREGUARD', '1-RTT, fixed crypto, AllowedIPs'], ['tun', 'TUNNEL', 'packet in a packet, +60 B'], ['nat', 'NAT', 'rewrite src out, DNAT in'], ['ct', 'STATEFUL', 'conntrack lets replies in'], ['rule', 'RULES', 'first match wins']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Packet filter', sub: 'netfilter', v: 'first match' }, { k: 'conntrack', sub: 'ESTABLISHED', v: 'stateful' }, { k: 'Port forward', sub: 'DNAT', v: 'inbound' }, { k: 'WireGuard', sub: 'UDP 51820', v: 'MTU 1420' }, { k: 'Split tunnel', sub: 'AllowedIPs', v: 'routes' }, { k: 'Zero trust', sub: 'NIST SP 800-207', v: 'per request' }] }),
      },
    ],
  });
})();
