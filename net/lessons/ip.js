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
// Networks course · IP Addresses, Subnets & NAT
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, onHover, slider, recap } = window.NETA;
  const W = 690;
  const toInt = a => ((a[0] << 24) >>> 0) + (a[1] << 16) + (a[2] << 8) + a[3];
  const toArr = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const dot = n => toArr(n >>> 0).join('.');
  const parseIP = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const a = m.slice(1).map(Number); return a.every(v => v <= 255) ? a : null; };
  const maskOf = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
  const bits32 = n => (n >>> 0).toString(2).padStart(32, '0');
  function subnet(ipN, p) {
    const m = maskOf(p), net = (ipN & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, size = 2 ** (32 - p);
    const first = p >= 31 ? net : net + 1, last = p >= 31 ? bc : bc - 1, hosts = p === 32 ? 1 : p === 31 ? 2 : size - 2;
    return { m, net, bc, size, first, last, hosts };
  }
  const classOf = a => a[0] < 128 ? ['A', '0', 8] : a[0] < 192 ? ['B', '10', 16] : a[0] < 224 ? ['C', '110', 24] : a[0] < 240 ? ['D (multicast)', '1110', 0] : ['E (reserved)', '1111', 0];
  const special = a => a[0] === 10 || (a[0] === 172 && a[1] >= 16 && a[1] < 32) || (a[0] === 192 && a[1] === 168) ? 'private (RFC 1918)' : a[0] === 127 ? 'loopback (this machine)' : a[0] === 100 && a[1] >= 64 && a[1] < 128 ? 'carrier-grade NAT space' : a[0] === 169 && a[1] === 254 ? 'link-local (no DHCP answer)' : a.every(v => v === 255) ? 'limited broadcast' : a.every(v => v === 0) ? 'unspecified ("this host")' : a[0] >= 224 && a[0] < 240 ? 'multicast group' : (a[0] === 192 && a[1] === 0 && a[2] === 2) || (a[0] === 198 && a[1] === 51 && a[2] === 100) || (a[0] === 203 && a[1] === 0 && a[2] === 113) ? 'documentation example' : 'public';

  // ---------- step 3 ----------
  const DESTS = [['192.168.1.50', 'printer'], ['192.168.1.200', 'NAS'], ['192.168.2.7', 'next-door subnet'], ['8.8.8.8', 'a DNS server'], ['10.0.0.5', 'office VPN host']];
  const LMAC = { '192.168.1.50': '00:1b:a9:44:10:7c', '192.168.1.200': '00:11:32:7c:5e:08', gw: 'a4:91:b1:2c:07:e3' };

  // ---------- step 4: DHCP ----------
  const DEVN = ['Phone', 'Laptop', 'TV', 'Tablet', 'Console', 'Watch', 'Speaker', 'Camera'];
  const POOL0 = 100, POOLN = 6;

  // ---------- step 5: NAT ----------
  const HOME = [{ k: 'lap', n: 'Laptop', ip: '192.168.1.20', y: 90 }, { k: 'ph', n: 'Phone', ip: '192.168.1.31', y: 200 }, { k: 'tv', n: 'TV', ip: '192.168.1.40', y: 310 }];
  const SRV = [{ k: 'web', n: 'Web server', ip: '198.51.100.10', port: 443, y: 120 }, { k: 'game', n: 'Game server', ip: '198.51.100.77', port: 3074, y: 280 }];
  const PUB = '203.0.113.7';

  // ---------- step 6: traversal ----------
  const NPOS = { A: [56, 215], NA: [162, 215], CG: [262, 215], ST: [400, 62], SG: [290, 62], TU: [400, 380], NB: [535, 215], B: [635, 215] };
  const TRAV = {
    direct: [
      [['A', 'NA', 'CG', 'NB'], 'hello?', 'drop', 'Alice sends straight to Bob\'s public address. Bob\'s NAT has no mapping for it: dropped. Inbound connections can\'t start.'],
    ],
    punch: [
      [['A', 'NA', 'CG', 'ST'], 'who am I?', 'ok', 'Alice asks a STUN server: "what address do you see me as?"'],
      [['ST', 'CG', 'NA', 'A'], 'you are …:40001', 'ok', 'STUN replies with Alice\'s public IP:port, as her NAT(s) rewrote it.'],
      [['B', 'NB', 'ST'], 'who am I?', 'ok', 'Bob does the same.'],
      [['ST', 'NB', 'B'], 'you are …:50002', 'ok', 'Now each knows its own public address.'],
      [['A', 'NA', 'CG', 'SG', 'NB', 'B'], 'swap addresses', 'ok', 'They swap these addresses through the app\'s signalling server (the call setup).'],
      [['A', 'NA', 'CG', 'NB'], 'punch', 'drop', 'Alice fires a packet at Bob\'s public port. Bob\'s NAT drops it, but Alice\'s NAT now expects replies from Bob.'],
      [['B', 'NB', 'CG', 'NA', 'A'], 'punch', 'ok', 'Bob fires at Alice. Alice\'s NAT has a matching mapping: it lets it in! Bob\'s NAT now has one too.'],
      [['A', 'NA', 'CG', 'NB', 'B'], 'media', 'ok', 'A direct peer-to-peer path through both NATs. This is how most video calls connect (ICE, used by WebRTC).'],
    ],
    sym: [
      [['A', 'NA', 'CG', 'ST'], 'who am I?', 'ok', 'Same start: STUN tells Alice her public port.'],
      [['B', 'NB', 'ST'], 'who am I?', 'ok', 'Bob\'s NAT is "symmetric": STUN sees port 50002, but it picks a NEW port for every new destination.'],
      [['A', 'NA', 'CG', 'SG', 'NB', 'B'], 'swap addresses', 'ok', 'They swap addresses via signalling.'],
      [['B', 'NB', 'CG', 'NA', 'A'], 'punch from :50733', 'drop', 'Bob\'s punch leaves from port 50733, not the 50002 Alice expects. Each side waits on the wrong port.'],
      [['A', 'NA', 'CG', 'NB'], 'punch to :50002', 'drop', 'Alice\'s packets hit a closed port. Hole punching fails.'],
    ],
    turn: [
      [['A', 'NA', 'CG', 'TU'], 'media', 'ok', 'Fallback: both connect OUT to a TURN relay server, which NATs always allow.'],
      [['B', 'NB', 'TU'], 'media', 'ok', 'Bob connects out to the same relay.'],
      [['TU', 'NB', 'B'], 'relayed', 'ok', 'The relay forwards everything. Always works, but adds delay and costs the provider bandwidth.'],
    ],
  };

  Course.register({
    id: 'ip',
    state: () => ({
      ad: { a: [192, 168, 1, 20] },
      sn: { ip: [192, 168, 10, 0], p: 26, txt: '192.168.10.0/26' },
      gw: { p: 24, d: 2, t0: 0 },
      dh: { devs: [], cur: null, ph: 0 },
      nat: { tab: [], next: 40001, a: null, drops: 0 },
      tv: { mode: 'punch', i: 0, cg: false },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'An address is 32 bits', tag: 'Play',
        body: `<p>An <b>IPv4 address</b> is just a 32-bit number. We write it as four bytes in decimal, <b>dotted quad</b>: <code>192.168.1.20</code>. Unlike a MAC address, an IP address says <b>where</b> a machine is in the network, so routers can find it.</p>
               <p>Click bits, or type an address.</p>`,
        note: ['Classes, retired', 'Until 1993 the first bits fixed the network size: class A (/8), B (/16), C (/24). It wasted addresses, so <b>CIDR</b> replaced it with any prefix length. People still say "a class C" for a /24.'],
        scene(api) {
          const st = api.st, ad = st.ad;
          const draw = () => {
            let s = '';
            const a = ad.a, cl = classOf(a);
            s += T(345, 60, a.join('.'), 'na-h', 'middle', 'style="font:800 36px var(--mono)"');
            a.forEach((byte, bi) => {
              const x0 = 30 + bi * 160;
              s += T(x0 + 70, 98, byte, 'na-b', 'middle', 'style="font-size:16px"');
              for (let b = 7; b >= 0; b--) {
                const on = (byte >> b) & 1, x = x0 + (7 - b) * 18, gi = bi * 8 + (7 - b), lead = gi < cl[1].length;
                s += `<g data-id="b${bi}_${b}">` + R(x, 108, 16, 34, on ? 'full' : lead ? 'acc' : '', 4) + T(x + 8, 130, on, on ? 'na-w' : 'na-s', 'middle', 'style="font-size:11px"') + '</g>';
                if (bi === 0) s += T(x + 8, 156, 2 ** b, 'na-s', 'middle', 'style="font-size:9px"');
              }
            });
            s += T(30, 176, 'place values of each byte: 128 64 32 16 8 4 2 1', 'na-s', 'start');
            const n = toInt(a);
            const rows = [['As one number', fmt(n)], ['In hex', '0x' + n.toString(16).toUpperCase().padStart(8, '0')], ['Old class', 'class ' + cl[0] + ' (starts with ' + cl[1] + ')'], ['Kind', special(a)]];
            rows.forEach(([k, v], i) => s += R(30, 196 + i * 46, 630, 38, i === 3 ? (special(a) === 'public' ? 'goodsoft' : 'acc') : 'alt', 8) + T(46, 220 + i * 46, k, 'na-s', 'start') + T(220, 220 + i * 46, esc(v), 'na-b', 'start', 'style="font-size:14px"'));
            s += T(345, 400, '2³² = 4,294,967,296 possible addresses: fewer than one per person alive.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => { const [bi, b] = id.slice(1).split('_').map(Number); ad.a[bi] ^= 1 << b; inp.value = ad.a.join('.'); draw(); api.refresh(); });
          const o = over(api, `<input class="sinput" id="ad-in" value="${ad.a.join('.')}" spellcheck="false">` + [['192.168.1.20', 'home'], ['8.8.8.8', 'Google DNS'], ['127.0.0.1', 'loopback'], ['10.20.30.40', '10.x']].map(([v, n]) => `<button class="sbtn" data-v="${v}">${n}</button>`).join(''));
          const inp = o.querySelector('#ad-in');
          inp.addEventListener('input', () => { const a = parseIP(inp.value); inp.style.borderColor = a ? '' : 'var(--bad)'; if (a) { ad.a = a; draw(); api.refresh(); } });
          onBtn(o, b => { ad.a = parseIP(b.dataset.v); inp.value = b.dataset.v; inp.style.borderColor = ''; draw(); api.refresh(); });
          draw();
        },
        code: st => { const a = st.ad.a; return code('Converting by hand (Python)', ['>>> import ipaddress', `>>> int(ipaddress.ip_address("${a.join('.')}"))`, String(toInt(a)), `>>> ${a[0]}*256**3 + ${a[1]}*256**2 + ${a[2]}*256 + ${a[3]}`, String(toInt(a)), `>>> ipaddress.ip_address("${a.join('.')}").is_private`, String(/private|loopback|link-local|CGNAT|documentation/.test(special(a)) ? 'True' : 'False')], [2], 'py'); },
        panel: st => ({ title: 'Address ranges to know', rows: [{ k: '10.0.0.0/8', sub: 'private', v: '16.7 M', hl: st.ad.a[0] === 10 }, { k: '172.16.0.0/12', sub: 'private', v: '1 M', hl: st.ad.a[0] === 172 }, { k: '192.168.0.0/16', sub: 'private', v: '65,536', hl: st.ad.a[0] === 192 && st.ad.a[1] === 168 }, { k: '127.0.0.0/8', sub: 'loopback', v: 'this host', hl: st.ad.a[0] === 127 }, { k: '169.254.0.0/16', sub: 'link-local', v: 'self-assigned' }], foot: 'The ' + cc('network', 'Networks') + ' lesson introduced the address; here we take it apart.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Subnets and CIDR', tag: 'Play',
        body: `<p>An address has two parts: the <b>network</b> (which street) and the <b>host</b> (which house). The <b>prefix length</b> after the slash says how many leading bits are network: <code>/26</code> means 26 network bits, 6 host bits, 64 addresses. The first is the <b>network address</b>, the last the <b>broadcast</b>; the rest are usable hosts.</p>`,
        note: ['Mask = prefix', 'A <b>subnet mask</b> is the same idea written as an address: /26 = 26 ones = <code>255.255.255.192</code>. AND any address with it and you get its network.'],
        scene(api) {
          const st = api.st, sn = st.sn;
          const draw = () => {
            const ipN = toInt(sn.ip), r = subnet(ipN, sn.p);
            let s = '';
            const bx = i => 106 + i * 13.5 + Math.floor(Math.min(i, 32) / 8) * 8 - (i === 32 ? 8 : 0);
            const rowB = (y, n, label, mode) => {
              s += T(20, y + 17, label, 'na-s', 'start');
              const b = bits32(n);
              for (let i = 0; i < 32; i++) { const x = bx(i), net = i < sn.p; s += R(x, y, 12, 24, mode === 'mask' ? (b[i] === '1' ? 'c1' : '') : net ? 's1' : 's2', 3) + T(x + 6, y + 16, b[i], mode === 'mask' && b[i] === '1' ? 'na-w' : 'na-m', 'middle', 'style="font-size:10px"'); }
              s += T(676, y + 17, dot(n), 'na-m', 'end', 'style="font-size:11px"');
            };
            s += T(bx(sn.p) - 2, 24, '▼ /' + sn.p, 'na-b', 'middle', 'style="font-size:12px;fill:var(--accent)"');
            rowB(34, ipN, 'address', 'a'); rowB(64, r.m, 'mask', 'mask'); rowB(94, r.net, 'AND → network', 'a'); rowB(124, r.bc, 'host bits = 1', 'a');
            s += L(bx(0), 158, bx(sn.p - 1) + 12, 158, 'acc fat') + (sn.p < 32 ? L(bx(sn.p), 158, bx(31) + 12, 158, 'on fat') : '');
            s += T(bx(0), 176, 'network bits: ' + sn.p, 'na-s', 'start', 'style="fill:var(--accent)"') + T(bx(31) + 12, 176, 'host bits: ' + (32 - sn.p), 'na-s', 'end', 'style="fill:var(--on)"');
            const rows = [['Network', dot(r.net) + '/' + sn.p], ['Mask', dot(r.m)], ['First host', dot(r.first)], ['Last host', dot(r.last)], ['Broadcast', sn.p >= 31 ? 'none (' + (sn.p === 31 ? 'point-to-point /31' : 'single host') + ')' : dot(r.bc)], ['Usable hosts', fmt(r.hosts) + ' of ' + fmt(r.size)]];
            rows.forEach(([k, v], i) => { const x = 20 + (i % 2) * 330, y = 196 + Math.floor(i / 2) * 46; s += R(x, y, 320, 38, i === 5 ? 'acc' : 'alt', 8) + T(x + 14, y + 24, k, 'na-s', 'start') + T(x + 306, y + 24, esc(v), 'na-b', 'end', 'style="font-size:13.5px"'); });
            // where it sits in its /24 (or /16)
            const outer = sn.p >= 24 ? 24 : sn.p >= 16 ? 16 : 8, cnt = Math.min(64, 2 ** (sn.p - outer)), oNet = (ipN & maskOf(outer)) >>> 0, idx = Math.floor(((ipN - oNet) >>> 0) / r.size);
            s += T(20, 352, `${dot(oNet)}/${outer} split into ${fmt(2 ** (sn.p - outer))} subnets of /${sn.p}:`, 'na-s', 'start');
            const bw = 650 / cnt; for (let i = 0; i < cnt; i++) s += R(20 + i * bw, 360, Math.max(1, bw - 2), 30, i === idx % cnt ? 'full' : 'alt', 3);
            if (2 ** (sn.p - outer) > 64) s += T(670, 404, '(first 64 shown)', 'na-s', 'end');
            s += T(345, 418, 'yours is the highlighted block', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, `<input class="sinput" id="sn-in" value="${sn.txt}" spellcheck="false" style="width:230px">` + slider('sn-p', 'Prefix', 8, 32, sn.p, 1, '/' + sn.p));
          const inp = o.querySelector('#sn-in'), sl = o.querySelector('#sn-p');
          inp.addEventListener('input', () => { const m = inp.value.trim().match(/^([\d.]+)\/(\d{1,2})$/), a = m && parseIP(m[1]); if (a && +m[2] <= 32 && +m[2] >= 0) { sn.ip = a; sn.p = clamp(+m[2], 8, 32); sn.txt = inp.value.trim(); sl.value = sn.p; o.querySelector('#sn-p-v').textContent = '/' + sn.p; inp.style.borderColor = ''; draw(); api.refresh(); } else inp.style.borderColor = 'var(--bad)'; });
          sl.addEventListener('input', () => { sn.p = +sl.value; sn.txt = sn.ip.join('.') + '/' + sn.p; inp.value = sn.txt; inp.style.borderColor = ''; o.querySelector('#sn-p-v').textContent = '/' + sn.p; draw(); api.refresh(); });
          draw();
        },
        code: st => { const r = subnet(toInt(st.sn.ip), st.sn.p), x = st.sn.ip.join('.') + '/' + st.sn.p; return code('Python\'s ipaddress module agrees', ['>>> import ipaddress', `>>> n = ipaddress.ip_interface("${x}").network`, `>>> n`, `IPv4Network('${dot(r.net)}/${st.sn.p}')`, '>>> n.netmask, n.broadcast_address', `(IPv4Address('${dot(r.m)}'), IPv4Address('${dot(r.bc)}'))`, '>>> n.num_addresses', String(r.size)], [3], 'py'); },
        panel: st => ({ title: 'Common sizes', rows: [{ k: '/24', sub: '255.255.255.0', v: '254 hosts', hl: st.sn.p === 24 }, { k: '/26', sub: '255.255.255.192', v: '62 hosts', hl: st.sn.p === 26 }, { k: '/30', sub: 'old point-to-point', v: '2 hosts', hl: st.sn.p === 30 }, { k: '/31', sub: 'RFC 3021 links', v: '2 hosts', hl: st.sn.p === 31 }, { k: '/16', sub: '255.255.0.0', v: '65,534 hosts', hl: st.sn.p === 16 }], foot: 'Each extra prefix bit halves the subnet. Try <code>10.1.2.77/20</code>: the host bits get cleared to find the network.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Local, or via the gateway?', tag: 'Play',
        body: `<p>Before sending, your computer asks one question: is the destination <b>on my subnet</b>? It ANDs both addresses with its mask. Same network: ARP for the destination and deliver directly. Different: send the frame to the <b>default gateway</b> (your router) instead, with the IP destination unchanged.</p>
               <p>Pick a destination, and try changing your prefix.</p>`,
        note: ['Two addresses, two jobs', 'The <b>destination IP</b> is the final target and stays the same. The <b>destination MAC</b> is just the next hop: the printer itself, or the router. Remember ' + nl('ethernet', 'ARP') + '?'],
        scene(api) {
          const st = api.st, gw = st.gw;
          const draw = now => {
            const me = [192, 168, 1, 20], m = maskOf(gw.p), dIP = DESTS[gw.d][0], d = parseIP(dIP), myNet = (toInt(me) & m) >>> 0, dNet = (toInt(d) & m) >>> 0, local = myNet === dNet;
            let s = '';
            // computation
            s += R(16, 20, 658, 118, 'alt', 12);
            s += T(30, 44, 'my address   192.168.1.20 / ' + gw.p, 'na-m', 'start') + T(30, 64, 'AND mask     ' + dot(m), 'na-m', 'start') + T(30, 84, '= my net     ' + dot(myNet), 'na-b', 'start', 'style="font:800 12px var(--mono)"');
            s += T(360, 44, 'destination  ' + dIP, 'na-m', 'start') + T(360, 64, 'AND mask     ' + dot(m), 'na-m', 'start') + T(360, 84, '= its net    ' + dot(dNet), 'na-b', 'start', 'style="font:800 12px var(--mono)"');
            s += R(30, 98, 630, 30, local ? 'good' : 'hot', 8) + T(345, 118, local ? 'SAME network → deliver directly (ARP for ' + dIP + ')' : 'DIFFERENT network → send to the default gateway 192.168.1.1', 'na-wb', 'middle', 'style="font-size:13px"');
            // diagram
            const P0 = [80, 250], PR = [80, 380], GW = [330, 300], DST = local ? [330, 190] : [580, 300];
            s += R(16, 150, 440, 262, 'ghost', 14) + T(28, 170, 'your LAN 192.168.1.0/' + gw.p, 'na-s', 'start');
            s += L(P0[0], P0[1], GW[0], GW[1], '') + L(P0[0], P0[1], 330, 190, '') + L(GW[0], GW[1], 580, 300, '');
            const box = ([x, y], t1, t2, cls) => s += R(x - 62, y - 26, 124, 52, cls, 10) + T(x, y - 4, t1, 'na-b', 'middle', 'style="font-size:12.5px"') + T(x, y + 14, t2, 'na-s', 'middle', 'style="font-size:10px"');
            box(P0, 'You', '192.168.1.20', 'acc');
            box([330, 190], local ? DESTS[gw.d][1] : 'other LAN hosts', local ? dIP : '', local ? 'goodsoft' : 'alt');
            box(GW, 'Router', '192.168.1.1', local ? 'alt' : 'on');
            box([580, 300], local ? 'the internet' : DESTS[gw.d][1], local ? '' : dIP, local ? 'alt' : 'goodsoft');
            const path = local ? [P0, DST] : [P0, GW, DST], f = ((now - gw.t0) / 1800) % 1, seg = f < 0.5 || path.length === 2 ? 0 : 1, e = path.length === 2 ? ease(f) : ease(seg ? (f - 0.5) * 2 : f * 2);
            const A = path[seg], B = path[seg + 1], x = A[0] + (B[0] - A[0]) * e, y = A[1] + (B[1] - A[1]) * e;
            s += R(x - 18, y - 9, 36, 18, 'hot', 4) + T(x, y + 4, 'pkt', 'na-w', 'middle', 'style="font-size:10px"');
            s += R(470, 342, 204, 70, 'alt', 10) + T(482, 360, local ? 'Frame goes to the host itself:' : 'Frame goes to the router:', 'na-s', 'start') + T(482, 380, 'dst IP  ' + dIP, 'na-m', 'start', 'style="font-size:11px"') + T(482, 398, 'dst MAC ' + (local ? (LMAC[dIP] || 'via ARP') : LMAC.gw), 'na-m', 'start', 'style="font-size:11px"');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, DESTS.map(([ip], i) => `<button class="sbtn ${gw.d === i ? 'pri' : ''}" data-d="${i}">${ip}</button>`).join('') + `<button class="sbtn" data-p="1">/${gw.p === 24 ? 16 : 24}</button>`);
          onBtn(o, b => {
            if (b.dataset.d) { gw.d = +b.dataset.d; o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (b.dataset.p) { gw.p = gw.p === 24 ? 16 : 24; b.textContent = '/' + (gw.p === 24 ? 16 : 24); api.toast('Your prefix is now /' + gw.p + (gw.p === 16 ? ': 192.168.2.7 counts as local' : '')); }
            gw.t0 = performance.now(); api.refresh();
          });
          anim(api, draw);
        },
        code: st => { const d = DESTS[st.gw.d][0], m = maskOf(st.gw.p), local = ((toInt([192, 168, 1, 20]) & m) >>> 0) === ((toInt(parseIP(d)) & m) >>> 0); return code('The routing table decides (Linux)', ['$ ip route', 'default via 192.168.1.1 dev wlan0 proto dhcp metric 600', `192.168.${st.gw.p === 24 ? '1.0/24' : '0.0/16'} dev wlan0 proto kernel scope link src 192.168.1.20`, `$ ip route get ${d}`, local ? `${d} dev wlan0 src 192.168.1.20 uid 1000` : `${d} via 192.168.1.1 dev wlan0 src 192.168.1.20 uid 1000`], [local ? 2 : 1, 4], 'sh'); },
        panel: st => ({ title: 'Your settings', rows: [{ k: 'Address', v: '192.168.1.20' }, { k: 'Prefix', v: '/' + st.gw.p, hl: true }, { k: 'Default gateway', v: '192.168.1.1' }, { k: 'Destination', v: DESTS[st.gw.d][0] }], foot: 'The routing table is really a list of prefixes; the most specific match wins, and <code>default</code> (0.0.0.0/0) matches everything. Routers do the same at internet scale: ' + nl('routing', 'Routing & BGP') + '.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'DHCP: getting an address', tag: 'Play',
        body: `<p>A new device has no address, so it can't even say who it is. <b>DHCP</b> solves this with four messages, <b>DORA</b>: <b>Discover</b> (a broadcast: "any DHCP server?"), <b>Offer</b>, <b>Request</b>, <b>Ack</b>. The server <b>leases</b> an address for a while, plus the mask, gateway and DNS servers.</p>
               <p>Plug devices in and watch the pool.</p>`,
        note: ['Leases', 'A client renews at half its lease time. If no server ever answers, it picks a <b>169.254.x.x</b> link-local address: if you see one, DHCP failed.'],
        scene(api) {
          const st = api.st, dh = st.dh; let t0 = performance.now(), tm = null;
          const MSG = [['Discover', 'C', '0.0.0.0:68 → 255.255.255.255:67'], ['Offer', 'S', 'server → "how about .{ip}?"'], ['Request', 'C', 'broadcast: "I\'ll take .{ip}"'], ['Ack', 'S', 'lease 24 h, gw .1, DNS .1']];
          const draw = now => {
            let s = '';
            const cur = dh.cur, LX = 110, RX = 580;
            s += R(LX - 70, 18, 140, 36, cur ? 'acc' : 'alt', 8) + T(LX, 41, cur ? cur.n : 'new device', 'na-b') + R(RX - 70, 18, 140, 36, 'alt', 8) + T(RX, 41, 'DHCP server (router)', 'na-b', 'middle', 'style="font-size:12px"');
            s += L(LX, 54, LX, 214, 'thin') + L(RX, 54, RX, 214, 'thin');
            MSG.forEach(([n, from, det], i) => {
              const y = 78 + i * 36, done = cur && i < dh.ph, act = cur && i === dh.ph - 1, ipS = cur && cur.ip ? String(cur.ip) : '?';
              if (!done) { s += L(LX + 4, y, RX - 4, y, 'thin dash'); s += T(345, y - 5, n, 'na-s'); return; }
              const f = act ? clamp((now - t0) / 500, 0, 1) : 1, x1 = from === 'C' ? LX : RX, x2 = from === 'C' ? RX : LX;
              s += `<line class="na-l ${act ? 'on' : 'acc'}" x1="${x1}" y1="${y}" x2="${x1 + (x2 - x1) * f}" y2="${y}" marker-end="url(#na-ar${act ? 'o' : 'a'})"/>`;
              s += T(345, y - 6, n + ': ' + det.replace('{ip}', ipS), act ? 'na-b' : 'na-t', 'middle', 'style="font-size:11.5px"');
            });
            if (cur && cur.fail) s += R(160, 120, 370, 40, 'badsoft', 10) + T(345, 145, 'No Offer: the pool is empty. Device self-assigns 169.254.x.x', 'na-m');
            // pool
            s += T(20, 244, `Address pool 192.168.1.${POOL0}–${POOL0 + POOLN - 1}`, 'na-b', 'start', 'style="font-size:13px"');
            for (let i = 0; i < POOLN; i++) {
              const ip = POOL0 + i, d = dh.devs.find(x => x.ip === ip), x = 20 + i * 109;
              s += R(x, 254, 101, 66, d ? (d === cur ? 'on' : 'acc') : 'alt', 10) + T(x + 50, 276, '.' + ip, 'na-b') + T(x + 50, 294, d ? d.n : 'free', 'na-s') + T(x + 50, 310, d ? 'lease ' + d.left + ' h' : '', 'na-s', 'middle', 'style="font-size:10px"');
            }
            const stuck = dh.devs.filter(x => x.fail);
            if (stuck.length) s += T(20, 342, 'Without an address: ' + stuck.map(x => x.n + ' (169.254.' + x.ll + ')').join(', '), 'na-s', 'start', 'style="fill:var(--bad)"');
            const msg = !cur ? 'Click "Plug in a device".' : cur.fail ? `${cur.n}: Discover went unanswered.` : dh.ph < 4 ? `${cur.n}: ${MSG[dh.ph - 1][0]}…` : `${cur.n} is now 192.168.1.${cur.ip}/24, gateway 192.168.1.1.`;
            s += R(16, 410, 658, 40, cur && dh.ph === 4 && !cur.fail ? 'goodsoft' : 'alt', 10) + T(345, 435, esc(msg), 'na-m');
            api.svg(SVG(W, 520, s));
          };
          const join = () => {
            clearTimeout(tm);
            const n = DEVN[dh.devs.length % DEVN.length] + (dh.devs.length >= DEVN.length ? ' 2' : '');
            const used = new Set(dh.devs.map(x => x.ip)); let ip = null; for (let i = 0; i < POOLN; i++) if (!used.has(POOL0 + i)) { ip = POOL0 + i; break; }
            const d = { n, ip: null, left: 24, fail: false, ll: (37 + dh.devs.length * 11) + '.' + (200 - dh.devs.length * 7) };
            dh.devs.push(d); dh.cur = d; dh.ph = 1; t0 = performance.now(); api.refresh();
            if (ip == null) { tm = setTimeout(() => { d.fail = true; api.refresh(); api.toast(n + ' got no address: the pool is exhausted'); }, 900); return; }
            const nx = () => { dh.ph++; if (dh.ph === 2) d.ip = ip; t0 = performance.now(); api.refresh(); if (dh.ph < 4) tm = setTimeout(nx, 800); };
            tm = setTimeout(nx, 800);
          };
          const o = over(api, `<button class="sbtn pri" data-a="join">Plug in a device</button><button class="sbtn" data-a="time">12 hours pass</button><button class="sbtn" data-a="reset">Unplug all</button>`);
          onBtn(o, b => {
            if (b.dataset.a === 'join') join();
            if (b.dataset.a === 'time') { dh.devs.forEach(d => { if (d.ip) d.left = d.left - 12 <= 0 ? 24 : d.left - 12 === 12 ? 24 : d.left - 12; }); api.toast('At half the lease (12 h) each client renews with a unicast Request → Ack: back to 24 h'); }
            if (b.dataset.a === 'reset') { clearTimeout(tm); dh.devs = []; dh.cur = null; dh.ph = 0; }
            api.refresh();
          });
          api.onLeave(() => clearTimeout(tm));
          anim(api, draw);
        },
        code: st => { const c = st.dh.cur, ip = c && c.ip ? '192.168.1.' + c.ip : '192.168.1.?'; const L2 = ['$ sudo dhclient -v wlan0', 'DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 3', `DHCPOFFER of ${ip} from 192.168.1.1`, `DHCPREQUEST for ${ip} on wlan0 to 255.255.255.255 port 67`, `DHCPACK of ${ip} from 192.168.1.1`, `bound to ${ip} -- renewal in 43200 seconds.`]; const k = !c ? 0 : c.fail ? 1 : Math.min(5, st.dh.ph + (st.dh.ph === 4 ? 1 : 0)); return code('dhclient shows DORA', L2.slice(0, k + 1).concat(c && c.fail ? ['DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 7', 'No DHCPOFFERS received.'] : []), [k], 'sh'); },
        panel: st => ({ title: 'Pool', rows: [{ k: 'Addresses', v: POOLN }, { k: 'Leased', v: st.dh.devs.filter(d => d.ip).length, hl: true }, { k: 'Free', v: POOLN - st.dh.devs.filter(d => d.ip).length }, { k: 'Devices left without', v: st.dh.devs.filter(d => d.fail).length }], foot: 'DHCP runs over UDP ports 67 (server) and 68 (client). Routers in other subnets forward these broadcasts with a <b>DHCP relay</b>. A tiny 6-address pool here; home routers typically hand out about 100–250.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Private addresses and NAT', tag: 'Play',
        body: `<p>Your home devices use <b>private</b> addresses (like 192.168.x.x) that are meaningless on the internet; millions of homes reuse the same ones. Your router does <b>NAT</b>: it rewrites each outgoing packet's source to its <b>one public address</b> and a unique port, remembers the pair in a table, and reverses it for replies.</p>
               <p>Click a device to open a connection.</p>`,
        note: ['Side effect', 'NAT only knows where a packet goes if an inside device spoke first. An unsolicited packet from outside matches nothing and is dropped, so NAT acts like a crude firewall (but it isn\'t one).'],
        scene(api) {
          const st = api.st, nt = st.nat;
          const draw = now => {
            let s = '';
            s += R(16, 30, 210, 340, 'ghost', 14) + T(28, 50, 'home: 192.168.1.0/24', 'na-s', 'start');
            HOME.forEach(h => { s += L(170, h.y, 300, 200, '') + `<g data-id="${h.k}">` + R(40, h.y - 26, 130, 52, nt.a && nt.a.dev === h.k ? 'on' : '', 10) + T(105, h.y - 4, h.n, 'na-b') + T(105, h.y + 14, h.ip, 'na-s') + '</g>'; });
            s += R(280, 160, 130, 80, 'acc', 12) + T(345, 186, 'Router (NAT)', 'na-b', 'middle', 'style="font-size:13px"') + T(345, 204, 'in: 192.168.1.1', 'na-s', 'middle', 'style="font-size:10px"') + T(345, 220, 'out: ' + PUB, 'na-s', 'middle', 'style="font-size:10px"');
            SRV.forEach(v => s += L(410, 200, 530, v.y, '') + R(530, v.y - 26, 144, 52, 'alt', 10) + T(602, v.y - 4, v.n, 'na-b', 'middle', 'style="font-size:12.5px"') + T(602, v.y + 14, v.ip, 'na-s'));
            const a = nt.a;
            if (a) {
              const f = clamp((now - a.t0) / 2600, 0, 1), h = HOME.find(x => x.k === a.dev), v = SRV.find(x => x.k === a.srv);
              let x, y, lab, cls = 'hot';
              if (a.kind === 'out') {
                if (f < 0.25) { const e = ease(f / 0.25); x = 170 + 130 * e; y = h.y + (200 - h.y) * e; lab = `${h.ip}:${a.sp}`; }
                else if (f < 0.5) { x = 345; y = 200; lab = `rewrite → ${PUB}:${a.pp}`; cls = 'full'; }
                else if (f < 0.75) { const e = ease((f - 0.5) / 0.25); x = 410 + 120 * e; y = 200 + (v.y - 200) * e; lab = `${PUB}:${a.pp}`; }
                else { const e = ease((f - 0.75) / 0.25); x = 530 - 120 * e; y = v.y + (200 - v.y) * e; lab = 'reply → :' + a.pp; cls = 'good'; }
                if (f >= 0.98) { x = 170; y = h.y; lab = `→ ${h.ip}:${a.sp} ✓`; cls = 'good'; }
              } else {
                if (f < 0.4) { const e = ease(f / 0.4); x = 530 - 120 * e; y = 280 + (200 - 280) * e; lab = `→ ${PUB}:8080 ?`; cls = 'bad'; }
                else { x = 345; y = 268; lab = 'no entry: DROPPED'; cls = 'bad'; }
              }
              const w = lab.length * 6.4 + 14; s += R(x - w / 2, y - 11, w, 22, cls, 6) + T(x, y + 4, esc(lab), 'na-w', 'middle', 'style="font-size:10.5px"');
            }
            // NAT table
            s += R(16, 384, 658, 76, 'alt', 10) + T(28, 402, 'NAT table:  inside ip:port  ⇄  outside port  ·  remote', 'na-s', 'start');
            if (!nt.tab.length) s += T(345, 432, '(empty: nothing inside has spoken yet)', 'na-s');
            nt.tab.slice(-4).forEach((e, i) => { const x = 28 + (i % 2) * 324, y = 422 + Math.floor(i / 2) * 20; s += T(x, y, `${e.ip}:${e.sp} ⇄ :${e.pp} · ${e.dst}`, 'na-m', 'start', `style="font-size:10.5px;${nt.a && nt.a.pp === e.pp ? 'fill:var(--accent)' : ''}"`); });
            if (nt.tab.length > 4) s += T(664, 402, '+' + (nt.tab.length - 4) + ' older', 'na-s', 'end');
            api.svg(SVG(W, 520, s));
          };
          const open = (dev, srv) => {
            const h = HOME.find(x => x.k === dev), v = SRV.find(x => x.k === srv);
            const sp = [51514, 51514, 49822, 60110, 53001, 44987][nt.tab.length % 6]; // OS-chosen ephemeral ports; the first two collide on purpose
            const pp = nt.next++;
            nt.tab.push({ ip: h.ip, sp, pp, dst: v.ip + ':' + v.port });
            nt.a = { kind: 'out', dev, srv, sp, pp, t0: performance.now() };
            if (nt.tab.length === 2 && nt.tab[0].sp === sp && nt.tab[0].ip !== h.ip) api.toast('Two devices used source port ' + sp + ': the router gave them different outside ports');
            api.refresh();
          };
          let si = 0;
          onId(api, id => open(id, SRV[si++ % 2].k));
          const o = over(api, `<button class="sbtn" data-a="in">Unsolicited packet from outside</button><button class="sbtn" data-a="clr">Clear table</button>`);
          onBtn(o, b => { if (b.dataset.a === 'in') { nt.a = { kind: 'in', t0: performance.now() }; nt.drops++; } else { nt.tab = []; nt.next = 40001; nt.a = null; } api.refresh(); });
          anim(api, draw);
        },
        code: st => { const t = st.nat.tab; return code('The kernel\'s NAT state (conntrack)', ['$ sudo iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE', '$ sudo conntrack -L -p tcp', ...(t.length ? t.slice(-3).map(e => { const [dip, dp] = e.dst.split(':'); return `tcp 6 431999 ESTABLISHED src=${e.ip} dst=${dip} sport=${e.sp} dport=${dp} src=${dip} dst=${PUB} sport=${dp} dport=${e.pp} [ASSURED]`; }) : ['# (no connections yet)'])], [t.length ? 1 + Math.min(3, t.length) : 0], 'sh'); },
        panel: st => ({ title: 'NAT', rows: [{ k: 'Public addresses', v: 1 }, { k: 'Inside devices', v: 3 }, { k: 'Table entries', v: st.nat.tab.length, hl: true }, { k: 'Inbound drops', v: st.nat.drops }], foot: 'One public address can carry roughly 64,000 connections per protocol and remote address, since the outside port is 16 bits. To host a server at home you add a <b>port forward</b>: a permanent table entry.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'NAT traversal, CGNAT and running out', tag: 'Deep dive',
        body: `<p>NAT breaks the internet's original promise that any host can reach any other. Two people behind NATs who want a direct video call must <b>punch holes</b>: learn their public address from a <b>STUN</b> server, then both send at once. Some NATs defeat that, so calls fall back to a <b>TURN</b> relay. With IPv4 exhausted, many ISPs add another layer: <b>carrier-grade NAT</b>.</p>`,
        note: ['Running out', 'IANA handed the last five /8 blocks to the five regional registries on <b>3 February 2011</b>. APNIC ran dry in April 2011, RIPE NCC in September 2012, ARIN in September 2015. Addresses now trade on a market, and the long-term fix is ' + nl('ipv6', 'IPv6') + '.'],
        scene(api) {
          const st = api.st, tv = st.tv; let t0 = performance.now(), tm = null;
          const draw = now => {
            const seq = TRAV[tv.mode], ph = seq[Math.min(tv.i, seq.length - 1)], f = clamp((now - t0) / 1500, 0, 1);
            let s = '';
            s += `<ellipse cx="400" cy="215" rx="95" ry="70" style="fill:color-mix(in srgb,var(--accent) 8%,var(--panel));stroke:var(--line)"/>` + T(400, 220, 'internet', 'na-s');
            const node = (k, t1, t2, cls) => { const [x, y] = NPOS[k], w = k === 'A' || k === 'B' ? 84 : 92; s += R(x - w / 2, y - 24, w, 48, cls, 9) + T(x, y - 4, t1, 'na-b', 'middle', 'style="font-size:12px"') + T(x, y + 13, t2, 'na-s', 'middle', 'style="font-size:9.5px"'); };
            const links = [['A', 'NA'], tv.cg ? ['NA', 'CG'] : null, [tv.cg ? 'CG' : 'NA', 'ST'], [tv.cg ? 'CG' : 'NA', 'NB'], ['NB', 'B'], ['NB', 'ST'], [tv.cg ? 'CG' : 'NA', 'TU'], ['NB', 'TU'], [tv.cg ? 'CG' : 'NA', 'SG'], ['SG', 'NB']].filter(Boolean);
            links.forEach(([a, b]) => s += L(NPOS[a][0], NPOS[a][1], NPOS[b][0], NPOS[b][1], 'thin'));
            // the moving message
            const path = ph[0].filter(k => tv.cg || k !== 'CG'), segs = path.length - 1, pos = ease(f) * segs, k = Math.min(segs - 1, Math.floor(pos)), e = pos - k;
            const [x1, y1] = NPOS[path[k]], [x2, y2] = NPOS[path[k + 1]];
            const drop = ph[2] === 'drop' && f >= 1;
            for (let i = 0; i < k; i++) s += L(NPOS[path[i]][0], NPOS[path[i]][1], NPOS[path[i + 1]][0], NPOS[path[i + 1]][1], ph[2] === 'drop' ? 'acc' : 'on');
            s += L(x1, y1, x1 + (x2 - x1) * e, y1 + (y2 - y1) * e, ph[2] === 'drop' ? 'acc' : 'on');
            node('A', 'Alice', '192.168.1.20', 'acc'); node('NA', 'Home NAT', tv.cg ? 'out 100.64.7.9' : 'out 203.0.113.7', '');
            if (tv.cg) node('CG', 'ISP CGNAT', 'out 203.0.113.7', 'badsoft');
            node('ST', 'STUN', 'what\'s my IP?', 'alt'); node('SG', 'App server', 'signalling', 'alt'); node('TU', 'TURN relay', 'last resort', tv.mode === 'turn' ? 'goodsoft' : 'alt');
            node('NB', 'Bob\'s NAT', tv.mode === 'sym' ? 'symmetric!' : 'out 198.51.100.9', tv.mode === 'sym' ? 'badsoft' : ''); node('B', 'Bob', '10.0.0.8', 'acc');
            const mx = x1 + (x2 - x1) * e, my = y1 + (y2 - y1) * e - 26, w = ph[1].length * 6.6 + 14;
            s += R(mx - w / 2, my - 10, w, 20, drop ? 'bad' : 'hot', 5) + T(mx, my + 4, esc(drop ? ph[1] + ' ✗' : ph[1]), 'na-w', 'middle', 'style="font-size:10.5px"');
            const last = tv.i >= seq.length - 1 && f >= 1, okEnd = last && ph[2] === 'ok';
            const words = ((tv.i + 1) + '/' + seq.length + '  ' + ph[3]).split(' '); let line = '', out = []; words.forEach(wd => { if ((line + ' ' + wd).length > 92) { out.push(line); line = wd; } else line = (line + ' ' + wd).trim(); }); out.push(line);
            s += R(16, 412, 658, 46, okEnd ? 'goodsoft' : drop && last ? 'badsoft' : 'alt', 10);
            out.slice(0, 2).forEach((t, i) => s += T(345, 430 + i * 17, esc(t), 'na-m', 'middle', 'style="font-size:11px"'));
            api.svg(SVG(W, 520, s));
          };
          const go = () => { const n = TRAV[tv.mode].length; if (tv.i < n - 1) { tv.i++; t0 = performance.now(); api.refresh(); tm = setTimeout(go, 1900); } else if (tv.mode === 'punch') api.toast('Connected peer to peer through two NATs'); };
          const startMode = m => { clearTimeout(tm); tv.mode = m; tv.i = 0; t0 = performance.now(); api.refresh(); tm = setTimeout(go, 1900); };
          const o = over(api, [['direct', 'Direct'], ['punch', 'Hole punch'], ['sym', 'Symmetric NAT'], ['turn', 'TURN']].map(([k, n]) => `<button class="sbtn ${tv.mode === k ? 'pri' : ''}" data-m="${k}">${n}</button>`).join('') + `<button class="sbtn ${tv.cg ? 'pri' : ''}" data-a="cg">CGNAT</button>`);
          onBtn(o, b => {
            if (b.dataset.m) { o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); startMode(b.dataset.m); }
            if (b.dataset.a) { tv.cg = !tv.cg; b.classList.toggle('pri', tv.cg); if (tv.cg) api.toast('Double NAT: your home router\'s "public" address is now 100.64.x.x, shared space from RFC 6598'); startMode(tv.mode); }
          });
          api.onLeave(() => clearTimeout(tm));
          tm = setTimeout(go, 1900);
          anim(api, draw);
        },
        code: st => code('What a WebRTC app configures', ['const pc = new RTCPeerConnection({ iceServers: [', '  { urls: "stun:stun.example.org:3478" },', '  { urls: "turn:turn.example.org:3478",', '    username: "alice", credential: "…" },', ']});', '// ICE gathers candidates: host, server-reflexive (STUN),', '// relayed (TURN); then tries pairs and keeps the best that works'], [st.tv.mode === 'turn' ? 2 : st.tv.mode === 'direct' ? 6 : 1], 'c'),
        panel: st => ({ title: 'IPv4 exhaustion', rows: [{ k: 'IANA', sub: 'last five /8s', v: 'Feb 2011', hl: true }, { k: 'APNIC', sub: 'Asia-Pacific', v: 'Apr 2011' }, { k: 'RIPE NCC', sub: 'Europe, Middle East', v: 'Sep 2012' }, { k: 'LACNIC', sub: 'Latin America', v: '2014' }, { k: 'ARIN', sub: 'North America', v: 'Sep 2015' }], foot: 'CGNAT space is <code>100.64.0.0/10</code>. Behind it, port forwarding on your router can\'t work, games may report "strict NAT", and one public IP is shared by many customers, which complicates abuse tracking.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>An address is 32 bits split by a prefix into network and host; the mask decides local versus gateway; DHCP leases addresses with DORA; NAT lets a whole home share one public address, at the cost of inbound reachability. Next: <b>IPv6</b>, which fixes the shortage for good.</p>`,
        quiz: [
          { q: 'What is the broadcast address of 10.1.2.77/20?', o: ['10.1.2.255', '10.1.15.255', '10.1.0.255', '10.1.255.255'], a: 1, why: '/20 leaves 12 host bits. The network is 10.1.0.0 (third byte 2 AND 240 = 0), so the last address is 10.1.15.255.' },
          { q: 'Your laptop (192.168.1.20/24) sends to 8.8.8.8. Whose MAC address goes in the frame?', o: ['8.8.8.8\'s', 'The default gateway\'s (router\'s)', 'ff:ff:ff:ff:ff:ff', 'Your own'], a: 1, why: '8.8.8.8 is off-subnet, so the frame goes to the router\'s MAC; the IP destination stays 8.8.8.8.' },
          { q: 'Why can\'t an outside host start a connection to your laptop behind a home NAT?', o: ['Private addresses are encrypted', 'The router has no table entry telling it which inside device should get the packet', 'TCP forbids it', 'DHCP blocks it'], a: 1, why: 'Entries are created by outgoing traffic. Without one (or a port forward), the router can\'t know where to send it.' },
        ],
        scene(api) { recap(api, [['trav', 'TRAVERSAL', 'STUN, hole punching, TURN, CGNAT'], ['nat', 'NAT', 'private ip:port ⇄ public port'], ['dhcp', 'DHCP', 'Discover, Offer, Request, Ack'], ['gw', 'GATEWAY', 'off-subnet → router\'s MAC'], ['cidr', 'CIDR', '/p network bits, mask, broadcast'], ['addr', 'ADDRESS', '32 bits, dotted quad']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'IPv4', sub: '2³² addresses', v: '32 bits' }, { k: 'CIDR', sub: '/prefix', v: 'net | host' }, { k: 'Gateway', sub: 'default route', v: '0.0.0.0/0' }, { k: 'DHCP', sub: 'UDP 67/68', v: 'DORA' }, { k: 'NAT', sub: 'RFC 1918 inside', v: 'rewrite' }], foot: 'Next: ' + nl('ipv6', 'IPv6') + '.' }),
      },
    ],
  });
})();
