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
// Networks course · IPv6
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, onHover, slider, recap } = window.NETA;
  const W = 690;

  // ---------- address helpers (real RFC 4291 / RFC 5952 rules) ----------
  function parse6(s) {
    s = String(s).trim().toLowerCase().replace(/\/\d+$/, '');
    if (!/^[0-9a-f:]+$/.test(s) || (s.match(/::/g) || []).length > 1) return null;
    const [a, b] = s.includes('::') ? s.split('::') : [s, null];
    const A = a ? a.split(':') : [], B = b ? b.split(':') : [];
    if ([...A, ...B].some(x => !/^[0-9a-f]{1,4}$/.test(x))) return null;
    const fill = 8 - A.length - B.length;
    if (b === null ? A.length !== 8 : fill < 1) return null;
    return [...A, ...Array(b === null ? 0 : fill).fill('0'), ...B].map(x => parseInt(x, 16));
  }
  function zeroRun(g) { let best = [-1, 0], i = 0; while (i < 8) { if (g[i] === 0) { let j = i; while (j < 8 && g[j] === 0) j++; if (j - i > best[1]) best = [i, j - i]; i = j; } else i++; } return best[1] >= 2 ? best : [-1, 0]; }
  function compress(g) {
    const [s, n] = zeroRun(g), h = g.map(x => x.toString(16));
    if (s < 0) return h.join(':');
    return h.slice(0, s).join(':') + '::' + h.slice(s + n).join(':');
  }
  const full = g => g.map(x => x.toString(16).padStart(4, '0')).join(':');
  function kind6(g) {
    if (g.every(x => x === 0)) return ['unspecified (::)', 'not an address: "none yet"'];
    if (g.slice(0, 7).every(x => x === 0) && g[7] === 1) return ['loopback (::1)', 'this machine, like 127.0.0.1'];
    if (g[0] === 0x2001 && g[1] === 0x0db8) return ['documentation (2001:db8::/32)', 'reserved for examples, like this course'];
    if ((g[0] & 0xffc0) === 0xfe80) return ['link-local (fe80::/10)', 'valid only on this link; every interface has one'];
    if ((g[0] & 0xfe00) === 0xfc00) return ['unique local (fc00::/7)', 'private, like 10.x; routed inside an organisation'];
    if ((g[0] & 0xff00) === 0xff00) return ['multicast (ff00::/8)', 'a group; IPv6 has no broadcast at all'];
    if ((g[0] & 0xe000) === 0x2000) return ['global unicast (2000::/3)', 'public, routable anywhere on the internet'];
    return ['other / reserved', ''];
  }

  // ---------- step 3: SLAAC ----------
  const MAC = [0x3c, 0x22, 0xfb, 0x9a, 0x41, 0x0c];
  const eui64 = m => [((m[0] ^ 2) << 8) | m[1], (m[2] << 8) | 0xff, 0xfe00 | m[3], (m[4] << 8) | m[5]];
  const randIID = seed => { const r = rng(seed); return [0, 0, 0, 0].map(() => Math.floor(r() * 65536)); };
  const PREFIX = [0x2001, 0x0db8, 0xabcd, 0x0012];
  const SL = [
    ['Interface comes up. It builds a link-local address: fe80::/64 + its interface ID.', 'll'],
    ['Duplicate Address Detection: "anyone using this address?" (a Neighbour Solicitation). Silence = it\'s mine.', 'dad'],
    ['Router Solicitation to ff02::2 (all routers): "any router here?"', 'rs'],
    ['Router Advertisement: "prefix 2001:db8:abcd:12::/64, use SLAAC, I am your default gateway."', 'ra'],
    ['Global address = advertised /64 prefix + the same interface ID. DAD again, then done. No server needed.', 'gl'],
  ];

  // ---------- step 4: NDP ----------
  const NHOST = [
    { n: 'You', a: '2001:db8::10' }, { n: 'Printer', a: '2001:db8::2:20' }, { n: 'NAS', a: '2001:db8::5:31' },
    { n: 'TV', a: '2001:db8::7:42' }, { n: 'Phone', a: '2001:db8::9:53' }, { n: 'Router', a: '2001:db8::1' },
  ];
  const solicited = g => [0xff02, 0, 0, 0, 0, 1, 0xff00 | (g[6] & 0xff), g[7]];
  const smac = g => '33:33:ff:' + [(g[6] & 0xff), g[7] >> 8, g[7] & 0xff].map(x => x.toString(16).padStart(2, '0')).join(':');

  // ---------- step 5: headers ----------
  // [name, bits, fate, row, col] fate: kept | renamed | removed | new
  const H4 = [['Ver', 4, 'kept', 0, 0], ['IHL', 4, 'removed', 0, 4], ['DSCP / ECN', 8, 'renamed', 0, 8], ['Total length', 16, 'renamed', 0, 16],
    ['Identification', 16, 'removed', 1, 0], ['Flags', 3, 'removed', 1, 16], ['Fragment offset', 13, 'removed', 1, 19],
    ['TTL', 8, 'renamed', 2, 0], ['Protocol', 8, 'renamed', 2, 8], ['Header checksum', 16, 'removed', 2, 16],
    ['Source address (32)', 32, 'kept', 3, 0], ['Destination address (32)', 32, 'kept', 4, 0], ['Options (0–40 B)', 32, 'removed', 5, 0]];
  const H6 = [['Ver', 4, 'kept', 0, 0], ['Traffic class', 8, 'renamed', 0, 4], ['Flow label', 20, 'new', 0, 12],
    ['Payload length', 16, 'renamed', 1, 0], ['Next header', 8, 'renamed', 1, 16], ['Hop limit', 8, 'renamed', 1, 24],
    ['Source address (128)', 32, 'kept', 2, 0, 4], ['Destination address (128)', 32, 'kept', 6, 0, 4]];
  const FATE = {
    'Ver': 'Kept: 4 bits, now holding 6.',
    'IHL': 'Removed: the IPv6 header is always exactly 40 bytes, so no length field is needed.',
    'DSCP / ECN': 'Renamed to Traffic class: the same priority and congestion bits.',
    'Traffic class': 'Was DSCP/ECN in IPv4: priority marking and congestion signals.',
    'Total length': 'Renamed to Payload length, which no longer counts the fixed header.',
    'Payload length': 'Was Total length: now just the bytes after the 40-byte header.',
    'Identification': 'Removed: routers never fragment IPv6. Only the sender may, using a Fragment extension header.',
    'Flags': 'Removed along with fragmentation. Too-big packets are dropped with an ICMPv6 "Packet Too Big".',
    'Fragment offset': 'Removed: fragmentation moved out of the base header.',
    'TTL': 'Renamed Hop limit: honest naming, since it always counted hops, not seconds.',
    'Hop limit': 'Was TTL: each router subtracts 1, drops at 0.',
    'Protocol': 'Renamed Next header, which can also point to an extension header, forming a chain.',
    'Next header': 'Was Protocol: 6 = TCP, 17 = UDP, 58 = ICMPv6, or an extension header like 44 (Fragment).',
    'Header checksum': 'Removed: links have CRCs and TCP/UDP checksum their data, so routers skip recomputing it every hop.',
    'Source address (32)': 'Kept, but 4× longer: 128 bits.', 'Destination address (32)': 'Kept, but 4× longer: 128 bits.',
    'Source address (128)': '128 bits. Most of the header is addresses now.', 'Destination address (128)': '128 bits. Stays fixed end to end (no NAT needed).',
    'Options (0–40 B)': 'Removed: optional stuff moved into extension headers that most routers never look at.',
    'Flow label': 'New: 20 bits a sender sets per flow, so routers can keep a flow on one path when load-balancing.',
  };

  // ---------- step 6: Happy Eyeballs ----------
  function eyeballs(he) {
    const aaaa = 22, a = 20, v6s = Math.max(aaaa, a), v6d = he.broken ? Infinity : v6s + he.r6;
    const old = !he.he;
    const v4s = old ? (he.broken ? v6s + 21000 : Infinity) : (v6d <= v6s + 250 ? Infinity : v6s + 250);
    const v4d = v4s + he.r4, win = v6d <= v4d ? 'v6' : 'v4';
    return { aaaa, a, v6s, v6d, v4s, v4d, win, t: Math.min(v6d, v4d) };
  }

  // ---------- step 7: adoption (approximate, read from Google's public IPv6 statistics) ----------
  const ADOPT = [[2012, 1], [2014, 3], [2016, 12], [2018, 23], [2020, 32], [2022, 40], [2024, 44], [2025, 47]];

  Course.register({
    id: 'ipv6',
    state: () => ({
      big: { bits: 128 },
      cp: { txt: '2001:0db8:0000:0000:0000:ff00:0042:8329' },
      sl: { i: 0, mode: 'eui' },
      nd: { mode: 'ndp', tgt: 1, t0: 0 },
      hd: { f: 'Header checksum' },
      he: { r6: 40, r4: 35, broken: false, he: true, t0: 0 },
      dd: { mode: 'nonat', day: 0, allow: false, hov: 6 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why IPv6: 2¹²⁸', tag: 'Concept',
        body: `<p>IPv4's 4.3 billion addresses ran out (that's why NAT is everywhere). <b>IPv6</b>, standardised in the late 1990s, uses <b>128-bit</b> addresses: about 3.4 × 10³⁸. That is not "4 times more" but 2⁹⁶ times more. A single standard IPv6 subnet (<b>/64</b>) holds 4 billion copies of the entire IPv4 internet.</p>
               <p>Drag the bit count.</p>`,
        note: ['Not IPv5', 'Version number 5 was already taken by an experimental streaming protocol (ST-II), so the successor to IPv4 became IPv6.'],
        scene(api) {
          const st = api.st, bg = st.big;
          const draw = () => {
            let s = '';
            const n = bg.bits, v = Math.pow(2, n);
            const big = n <= 53 ? fmt(v) : v.toExponential(2).replace('e+', ' × 10^');
            s += T(345, 60, '2^' + n + ' =', 'na-b', 'middle', 'style="font-size:16px"') + T(345, 100, big, 'na-h', 'middle', 'style="font:800 30px var(--mono)"');
            // log ruler
            const X = b => 40 + (b - 0) / 128 * 610;
            s += L(X(0), 170, X(128), 170, 'fat');
            for (let b = 0; b <= 128; b += 16) s += L(X(b), 164, X(b), 176, '') + T(X(b), 194, b, 'na-s');
            s += T(345, 214, 'bits (each step right doubles the count: a log scale)', 'na-s', 'middle', 'style="font-size:10px"');
            [[32, 'IPv4 (whole internet)', -1], [48, 'MAC addresses', 1], [64, 'one IPv6 /64 subnet', -1], [128, 'all of IPv6', 1]].forEach(([b, t, up]) => { s += `<g data-id="m${b}">` + C(X(b), 170, 9, b === n ? 'on' : '') + T(X(b), up < 0 ? 146 : 240, t, 'na-t', b > 100 ? 'end' : 'middle', 'style="font-size:11.5px"') + '</g>'; });
            s += `<path d="M${X(n) - 8},${132} L${X(n) + 8},${132} L${X(n)},${152} Z" style="fill:var(--on)"/>`;
            const people = 8.1e9, earth = 5.1e14;
            const rows = [['Per person alive (≈8.1 billion)', v / people], ['Per square metre of Earth\'s surface', v / earth], ['Copies of all IPv4', v / 2 ** 32]];
            rows.forEach(([k, x], i) => s += R(40, 262 + i * 46, 610, 38, i === 2 ? 'acc' : 'alt', 8) + T(56, 286 + i * 46, k, 'na-s', 'start') + T(634, 286 + i * 46, x < 1 ? x.toPrecision(2) : x < 1e9 ? fmt(x) : x.toExponential(1).replace('e+', ' × 10^'), 'na-b', 'end', 'style="font-size:14px"'));
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => { bg.bits = +id.slice(1); sl.value = bg.bits; o.querySelector('#bg-b-v').textContent = bg.bits; draw(); api.refresh(); });
          const o = over(api, slider('bg-b', 'Address bits', 8, 128, bg.bits, 1, bg.bits));
          const sl = o.querySelector('#bg-b');
          sl.addEventListener('input', () => { bg.bits = +sl.value; o.querySelector('#bg-b-v').textContent = bg.bits; draw(); api.refresh(); });
          draw();
        },
        code: st => code('Python can count it exactly', ['>>> 2**32', '4294967296', '>>> 2**128', '340282366920938463463374607431768211456', '>>> 2**64 // 2**32      # IPv4 internets per /64', '4294967296'], [st.big.bits >= 100 ? 3 : st.big.bits >= 60 ? 5 : 1], 'py'),
        panel: st => ({ title: 'Sizes', rows: [{ k: 'IPv4', v: '2³² ≈ 4.3 × 10⁹', hl: st.big.bits === 32 }, { k: 'IPv6 /64 subnet', v: '2⁶⁴ ≈ 1.8 × 10¹⁹', hl: st.big.bits === 64 }, { k: 'IPv6', v: '2¹²⁸ ≈ 3.4 × 10³⁸', hl: st.big.bits === 128 }], foot: 'The point isn\'t to number every atom; it\'s to make addresses so plentiful that every network gets a huge, simple block and nobody needs NAT. Core spec: RFC 2460 (1998), now RFC 8200 (2017).' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Writing IPv6 addresses', tag: 'Play',
        body: `<p>128 bits are written as <b>8 groups</b> of 4 hex digits, separated by colons. Two rules shorten them: drop <b>leading zeros</b> in each group, and replace <b>one</b> run of all-zero groups with <code>::</code> (the longest run; if tied, the first). The first bits also tell you the <b>kind</b> of address.</p>
               <p>Type an address, short or long, or pick one.</p>`,
        note: ['Only once', 'Why only one <code>::</code>? With two, you couldn\'t tell how many zero groups each one stands for. In URLs, wrap addresses in brackets: <code>http://[2001:db8::1]:8080/</code>.'],
        scene(api) {
          const st = api.st, cp = st.cp;
          const draw = () => {
            const g = parse6(cp.txt);
            let s = '';
            if (!g) { s += R(80, 160, 530, 60, 'badsoft', 12) + T(345, 196, 'Not a valid IPv6 address (8 groups, ≤ 4 hex digits each, at most one ::)', 'na-m'); api.svg(SVG(W, 520, s)); return; }
            const [zs, zn] = zeroRun(g);
            s += T(30, 34, '1. Full form: 8 groups × 16 bits', 'na-s', 'start');
            g.forEach((x, i) => { const xx = 30 + i * 80, inRun = zs >= 0 && i >= zs && i < zs + zn; s += R(xx, 42, 74, 40, inRun ? 'on' : x === 0 ? 'acc' : 'alt', 8) + T(xx + 37, 68, x.toString(16).padStart(4, '0'), 'na-m', 'middle', 'style="font-size:14px"'); if (i < 7) s += T(xx + 77, 68, ':', 'na-b'); });
            s += T(30, 110, '2. Drop leading zeros in each group', 'na-s', 'start');
            g.forEach((x, i) => { const xx = 30 + i * 80, h = x.toString(16), pad = '0000'.slice(h.length); s += R(xx, 118, 74, 40, 'alt', 8) + `<text class="na-m" x="${xx + 37}" y="${144}" text-anchor="middle" style="font-size:14px"><tspan style="fill:var(--ink3);text-decoration:line-through">${pad}</tspan>${h}</text>`; });
            s += T(30, 186, zs >= 0 ? `3. Longest zero run: ${zn} groups (${zs + 1}–${zs + zn}) → "::"` : '3. No run of 2+ zero groups: no "::"', 'na-s', 'start');
            const short = compress(g);
            s += R(30, 196, 630, 54, 'full', 10) + T(345, 231, short, 'na-wb', 'middle', 'style="font:800 24px var(--mono)"');
            s += T(345, 272, full(g).length + ' characters → ' + short.length, 'na-s');
            const k = kind6(g);
            s += R(30, 290, 630, 66, k[0].startsWith('global') ? 'goodsoft' : k[0].startsWith('link') ? 'acc' : 'alt', 10) + T(46, 316, 'Kind: ' + k[0], 'na-b', 'start') + T(46, 340, k[1], 'na-s', 'start');
            s += T(30, 384, '2000::/3 global · fe80::/10 link-local · fc00::/7 unique local · ff00::/8 multicast · ::1 loopback', 'na-s', 'start', 'style="font-size:10.5px"');
            api.svg(SVG(W, 520, s));
          };
          const PR = [['2001:0db8:0000:0000:0000:ff00:0042:8329', 'long'], ['2001:db8:0:0:1:0:0:1', 'tie'], ['fe80::3e22:fbff:fe9a:410c', 'link-local'], ['ff02::1', 'multicast']];
          const o = over(api, `<input class="sinput" id="cp-in" value="${cp.txt}" spellcheck="false" style="width:300px;font-size:13px">` + PR.map(([v, n]) => `<button class="sbtn" data-v="${v}">${n}</button>`).join(''));
          const inp = o.querySelector('#cp-in');
          inp.addEventListener('input', () => { cp.txt = inp.value; inp.style.borderColor = parse6(cp.txt) ? '' : 'var(--bad)'; draw(); api.refresh(); });
          onBtn(o, b => { cp.txt = b.dataset.v; inp.value = cp.txt; inp.style.borderColor = ''; draw(); api.refresh(); });
          draw();
        },
        code: st => { const g = parse6(st.cp.txt); return code('Python normalises the same way (RFC 5952)', ['>>> import ipaddress', `>>> a = ipaddress.ip_address("${esc(st.cp.txt.trim())}")`, ...(g ? ['>>> a.compressed', `'${compress(g)}'`, '>>> a.exploded', `'${full(g)}'`, '>>> a.is_global, a.is_link_local', `(${kind6(g)[0].startsWith('global') ? 'True' : 'False'}, ${kind6(g)[0].startsWith('link') ? 'True' : 'False'})`] : ['ValueError: does not appear to be an IPv4 or IPv6 address'])], [3], 'py'); },
        panel: st => { const g = parse6(st.cp.txt); return { title: 'This address', rows: g ? [{ k: 'Compressed', v: compress(g), hl: true }, { k: 'Kind', v: kind6(g)[0].split(' (')[0] }, { k: 'First 64 bits', sub: 'network prefix', v: compress(g.slice(0, 4).concat([0, 0, 0, 0])) + '/64' }, { k: 'Last 64 bits', sub: 'interface ID', v: g.slice(4).map(x => x.toString(16)).join(':') }] : [{ k: 'Invalid', v: '–' }], foot: 'Typing tip: <code>::</code> alone is the all-zeros address, and <code>2001:db8::/32</code> is reserved for documentation, like 192.0.2.0/24 in IPv4.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'SLAAC: build your own address', tag: 'Play',
        body: `<p>IPv6 hosts can configure themselves: <b>SLAAC</b> (stateless address autoconfiguration). The router announces the network's <b>/64 prefix</b>; the host fills the other 64 bits with its own <b>interface ID</b>. Before that, every interface gives itself a <b>link-local</b> <code>fe80::</code> address, usable only on the local link.</p>
               <p>Step through, and compare the two ways to make an interface ID.</p>`,
        note: ['EUI-64', 'The classic interface ID stretches the 48-bit MAC to 64 bits: insert <code>ff:fe</code> in the middle and flip the "locally administered" bit. It works, but it broadcasts your hardware address to every website, so modern systems use random-looking IDs instead.'],
        scene(api) {
          const st = api.st, sl = st.sl; let t0 = performance.now();
          const draw = now => {
            const iid = sl.mode === 'eui' ? eui64(MAC) : randIID(42), f = clamp((now - t0) / 700, 0, 1);
            let s = '';
            // EUI-64 derivation
            s += R(16, 20, 658, 104, 'alt', 12);
            if (sl.mode === 'eui') {
              const mh = MAC.map(x => x.toString(16).padStart(2, '0'));
              s += T(30, 44, 'MAC', 'na-s', 'start') + T(130, 44, mh.slice(0, 3).join(':') + ' : ' + mh.slice(3).join(':'), 'na-m', 'start');
              s += T(30, 70, 'insert ff:fe', 'na-s', 'start') + `<text class="na-m" x="130" y="70">${mh.slice(0, 3).join(':')}:<tspan style="fill:var(--on);font-weight:800">ff:fe</tspan>:${mh.slice(3).join(':')}</text>`;
              s += T(30, 96, 'flip bit 1 (U/L)', 'na-s', 'start') + `<text class="na-m" x="130" y="96"><tspan style="fill:var(--accent);font-weight:800">${(MAC[0] ^ 2).toString(16).padStart(2, '0')}</tspan>${mh[1]}:${mh[2]}ff:fe${mh[3]}:${mh[4]}${mh[5]}  → interface ID ${iid.map(x => x.toString(16)).join(':')}</text>`;
              s += T(30, 116, '(0x3c = 0011 1100 → 0011 1110 = 0x3e)', 'na-s', 'start', 'style="font-size:10px"');
            } else {
              s += T(30, 48, 'Stable privacy (RFC 7217): interface ID = hash(prefix, interface, network, secret key)', 'na-s', 'start');
              s += T(30, 76, 'interface ID ' + iid.map(x => x.toString(16)).join(':'), 'na-m', 'start') + T(30, 102, 'Same on this network every day, different on every other network: no tracking across Wi-Fis.', 'na-s', 'start');
            }
            // 128-bit address bar
            const have = SL[Math.min(sl.i, 4)][1], ll = sl.i >= 0, gl = sl.i >= 4;
            const bar = (y, title, pre, preLbl, active) => {
              s += T(30, y - 8, title, 'na-b', 'start', 'style="font-size:13px"');
              s += R(30, y, 315, 42, pre ? 's1' : 'ghost', 8) + T(187, y + 26, pre ? preLbl : 'prefix: waiting for router…', pre ? 'na-m' : 'na-s', 'middle', 'style="font-size:12px"');
              s += R(345, y, 315, 42, 's3', 8) + T(502, y + 26, iid.map(x => x.toString(16).padStart(4, '0')).join(':'), 'na-m', 'middle', 'style="font-size:12px"');
              if (active) s += R(28, y - 2, 634, 46, 'ghost', 10, 'style="stroke:var(--on);stroke-dasharray:none;stroke-width:2"');
            };
            bar(160, 'Link-local  ' + compress([0xfe80, 0, 0, 0, ...iid]), true, 'fe80:0000:0000:0000', sl.i <= 1);
            bar(240, gl ? 'Global  ' + compress([...PREFIX, ...iid]) + '/64' : 'Global address', sl.i >= 3, '2001:0db8:abcd:0012', sl.i >= 3);
            s += T(187, 300, '◄ 64-bit prefix (from the router) ►', 'na-s') + T(502, 300, '◄ 64-bit interface ID (host made) ►', 'na-s');
            // messages
            const lab = { dad: ['NS → ff02::1:ff' + (iid[2] & 255).toString(16).padStart(2, '0') + ':' + iid[3].toString(16), 'full'], rs: ['RS → ff02::2', 'full'], ra: ['RA ← prefix /64', 'hot'], gl: ['DAD for global ✓', 'good'], ll: ['link-local ✓', 'good'] }[have];
            if (lab) { const x = 120 + 450 * ease(f), w = lab[0].length * 6.8 + 16; s += R((have === 'ra' ? 690 - x : x) - w / 2, 320, w, 22, lab[1], 6) + T(have === 'ra' ? 690 - x : x, 335, esc(lab[0]), 'na-w', 'middle', 'style="font-size:10.5px"'); }
            s += R(16, 356, 120, 40, 'acc', 8) + T(76, 381, 'Your laptop', 'na-b', 'middle', 'style="font-size:12px"') + R(554, 356, 120, 40, 'alt', 8) + T(614, 381, 'Router', 'na-b', 'middle', 'style="font-size:12px"') + L(136, 376, 554, 376, 'thin');
            s += R(16, 410, 658, 46, sl.i === 4 ? 'goodsoft' : 'alt', 10);
            const words = ((sl.i + 1) + '/5  ' + SL[sl.i][0]).split(' '); let line = '', out = []; words.forEach(wd => { if ((line + ' ' + wd).length > 96) { out.push(line); line = wd; } else line = (line + ' ' + wd).trim(); }); out.push(line);
            out.slice(0, 2).forEach((t, i) => s += T(345, 429 + i * 16, esc(t), 'na-m', 'middle', 'style="font-size:11px"'));
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, `<button class="sbtn pri" data-a="next">Next ▶</button><button class="sbtn ${sl.mode === 'eui' ? 'pri' : ''}" data-m="eui">EUI-64 (from MAC)</button><button class="sbtn ${sl.mode === 'rnd' ? 'pri' : ''}" data-m="rnd">Stable privacy</button>`);
          onBtn(o, b => {
            if (b.dataset.a) { sl.i = (sl.i + 1) % 5; if (sl.i === 4) api.toast('A global address with zero configuration and no DHCP server'); }
            if (b.dataset.m) { sl.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            t0 = performance.now(); api.refresh();
          });
          anim(api, draw);
        },
        code: st => { const iid = st.sl.mode === 'eui' ? eui64(MAC) : randIID(42), ll = compress([0xfe80, 0, 0, 0, ...iid]), gl = compress([...PREFIX, ...iid]); return code('ip -6 addr after SLAAC', ['$ ip -6 addr show dev wlan0', '3: wlan0: <BROADCAST,MULTICAST,UP> mtu 1500', ...(st.sl.i >= 4 ? [`    inet6 ${gl}/64 scope global dynamic mngtmpaddr`, '       valid_lft 86385sec preferred_lft 14385sec'] : []), `    inet6 ${ll}/64 scope link`, '       valid_lft forever preferred_lft forever', '$ sysctl net.ipv6.conf.wlan0.addr_gen_mode   # 0 = EUI-64, 2/3 = stable privacy', `net.ipv6.conf.wlan0.addr_gen_mode = ${st.sl.mode === 'eui' ? 0 : 3}`], [st.sl.i >= 4 ? 2 : 2], 'sh'); },
        panel: st => ({ title: 'Address plan', rows: [{ k: 'Prefix', sub: 'from the RA', v: st.sl.i >= 3 ? '2001:db8:abcd:12::/64' : '–', hl: st.sl.i >= 3 }, { k: 'Interface ID', sub: st.sl.mode === 'eui' ? 'EUI-64' : 'RFC 7217 hash', v: '64 bits' }, { k: 'Link-local', v: 'always' }, { k: 'DHCP server', v: 'not needed' }], foot: 'SLAAC is why IPv6 subnets are almost always /64: the interface ID needs 64 bits. ISPs typically give a home a /56 or /48, i.e. 256 or 65,536 such subnets. DHCPv6 exists too, for networks that want central control.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Neighbour Discovery replaces ARP', tag: 'Play',
        body: `<p>IPv6 has <b>no broadcast</b>. To find a neighbour's MAC it sends a <b>Neighbour Solicitation</b> (ICMPv6) to a <b>solicited-node multicast</b> address built from the last 24 bits of the target address. Network cards filter multicast in hardware, so instead of every machine waking up for ARP, essentially only the target does.</p>
               <p>Pick a target, compare with ARP.</p>`,
        note: ['One protocol, many jobs', 'Neighbour Discovery (RFC 4861) also does router discovery (RS/RA, which drove SLAAC), duplicate address detection, redirects, and checks that neighbours are still reachable.'],
        scene(api) {
          const st = api.st, nd = st.nd;
          const draw = now => {
            const tg = NHOST[nd.tgt], g = parse6(tg.a), sn = solicited(g), f = clamp((now - nd.t0) / 1800, 0, 1), ndp = nd.mode === 'ndp';
            let s = '';
            s += R(220, 30, 250, 46, 'alt', 10) + T(345, 58, 'Switch', 'na-b');
            NHOST.forEach((h, i) => {
              const x = 62 + i * 113, y = 200, me = i === 0, tgt = i === nd.tgt;
              const wakes = !me && (ndp ? tgt : true) && f > 0.5;
              s += L(x, 76, x, y - 30, '');
              s += `<g data-id="h${i}">` + R(x - 52, y - 30, 104, 78, me ? 'acc' : tgt ? 'on' : wakes ? 'badsoft' : '', 10) + T(x, y - 10, h.n, 'na-b', 'middle', 'style="font-size:12.5px"') + T(x, y + 8, compress(parse6(h.a)).replace('2001:db8', '…'), 'na-s', 'middle', 'style="font-size:10px"') + T(x, y + 32, me ? 'asking' : f > 0.5 ? (ndp ? (tgt ? 'NIC accepts ✓' : 'NIC filters it') : (tgt ? 'replies' : 'CPU woken ✗')) : '', 'na-s', 'middle', `style="font-size:9.5px;fill:${!me && f > 0.5 && !tgt && !ndp ? 'var(--bad)' : !me && f > 0.5 && tgt ? '#3fa34d' : 'var(--ink3)'}"`) + '</g>';
            });
            // packets
            if (f < 0.5) { const e = ease(f * 2); s += R(62 - 40, 170 - 110 * e - 10, 80, 20, 'full', 5) + T(62, 170 - 110 * e + 4, ndp ? 'NS' : 'ARP who-has', 'na-w', 'middle', 'style="font-size:10px"'); }
            else if (f < 1) { const e = ease((f - 0.5) * 2); NHOST.forEach((h, i) => { if (i === 0) return; const x = 62 + i * 113; s += R(x - 22, 76 + 80 * e - 10, 44, 20, ndp ? (i === nd.tgt ? 'full' : 'ghost') : 'full', 5) + (ndp && i !== nd.tgt ? '' : T(x, 76 + 80 * e + 4, ndp ? 'NS' : 'ARP', 'na-w', 'middle', 'style="font-size:10px"')); }); }
            // address derivation
            s += R(16, 290, 658, 112, 'alt', 12);
            if (ndp) {
              s += T(30, 312, 'Target            ' + full(g), 'na-m', 'start', 'style="font-size:11.5px"');
              s += T(30, 334, 'last 24 bits      ' + ((g[6] & 255).toString(16).padStart(2, '0')) + ':' + g[7].toString(16).padStart(4, '0'), 'na-m', 'start', 'style="font-size:11.5px"');
              s += T(30, 356, 'solicited-node    ' + compress(sn) + '   (ff02::1:ff00:0/104 + those 24 bits)', 'na-m', 'start', 'style="font-size:11.5px"');
              s += T(30, 378, 'Ethernet dst      ' + smac(g) + '   (33:33 + last 32 bits of the group)', 'na-m', 'start', 'style="font-size:11.5px"');
            } else {
              s += T(30, 318, 'IPv4 ARP request  dst MAC ff:ff:ff:ff:ff:ff (broadcast)', 'na-m', 'start', 'style="font-size:11.5px"');
              s += T(30, 344, 'Every NIC must pass it up; every host\'s CPU reads it and discards it.', 'na-s', 'start');
              s += T(30, 368, 'On a big flat network of thousands of hosts that is constant background noise.', 'na-s', 'start');
            }
            s += R(16, 412, 658, 40, 'alt', 8) + T(345, 437, ndp ? `Woken: 1 host. The NS also carries your MAC, so ${tg.n} can reply directly with a Neighbour Advertisement.` : 'Woken: all 5 other hosts, for a question meant for one.', 'na-m', 'middle', 'style="font-size:11px"');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => { const i = +id.slice(1); if (i === 0) return; nd.tgt = i; nd.t0 = performance.now(); api.refresh(); });
          const o = over(api, `<button class="sbtn ${nd.mode === 'ndp' ? 'pri' : ''}" data-m="ndp">IPv6: Neighbour Discovery</button><button class="sbtn ${nd.mode === 'arp' ? 'pri' : ''}" data-m="arp">IPv4: ARP</button><button class="sbtn" data-a="go">Send again</button>`);
          onBtn(o, b => { if (b.dataset.m) { nd.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); } nd.t0 = performance.now(); api.refresh(); });
          nd.t0 = performance.now();
          anim(api, draw);
        },
        code: st => { const g = parse6(NHOST[st.nd.tgt].a), a = compress(g); return code('tcpdump, then the neighbour cache', st.nd.mode === 'ndp' ? ['$ sudo tcpdump -n -i eth0 icmp6', `IP6 2001:db8::10 > ${compress(solicited(g))}: ICMP6, neighbor solicitation, who has ${a}, length 32`, `IP6 ${a} > 2001:db8::10: ICMP6, neighbor advertisement, tgt is ${a}, length 32`, '$ ip -6 neigh', `${a} dev eth0 lladdr 00:11:32:7c:5e:${(20 + st.nd.tgt).toString(16)} REACHABLE`, 'fe80::a691:b1ff:fe2c:7e3 dev eth0 lladdr a4:91:b1:2c:07:e3 router REACHABLE'] : ['$ sudo tcpdump -n -i eth0 arp', 'ARP, Request who-has 192.168.1.' + (20 + st.nd.tgt) + ' tell 192.168.1.10, length 28', 'ARP, Reply 192.168.1.' + (20 + st.nd.tgt) + ' is-at 00:11:32:7c:5e:' + (20 + st.nd.tgt).toString(16) + ', length 28'], [1], 'sh'); },
        panel: st => ({ title: 'ARP vs NDP', rows: [{ k: 'Protocol', v: st.nd.mode === 'ndp' ? 'ICMPv6 (type 135/136)' : 'ARP (EtherType 0x0806)' }, { k: 'Sent to', v: st.nd.mode === 'ndp' ? 'solicited-node multicast' : 'broadcast', hl: true }, { k: 'Hosts disturbed', v: st.nd.mode === 'ndp' ? '≈1' : 'all' }, { k: 'Rides on', v: st.nd.mode === 'ndp' ? 'IPv6' : 'Ethernet directly' }], foot: 'Same weakness as ARP: an attacker on the link can send fake Router or Neighbour Advertisements. Switches defend with <b>RA Guard</b>, like Dynamic ARP Inspection in ' + nl('ethernet', 'Ethernet') + '.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'A simpler header', tag: 'Play',
        body: `<p>Despite much longer addresses, the IPv6 header is <b>simpler</b>: a fixed 40 bytes and 8 fields, against IPv4's 13 fields and variable length. No checksum to recompute at every hop, no fragmentation in routers, options moved to <b>extension headers</b>. Routers do less work per packet.</p>
               <p>Hover or click any field to see what happened to it.</p>`,
        note: ['Colour key', '<b>Grey</b>: kept. <b>Blue</b>: renamed. <b>Red</b>: removed from the base header. <b>Green</b>: new in IPv6.'],
        scene(api) {
          const st = api.st, hd = st.hd;
          const FC = { kept: 'grey', renamed: 'c1', removed: 'bad', new: 'good' };
          const draw = () => {
            let s = '';
            const grid = (x0, title, fields, rows) => {
              const bw = 9.4, rh = 26, y0 = 50;
              s += T(x0 + 150, 26, title, 'na-b');
              for (let b = 0; b <= 32; b += 8) s += T(x0 + b * bw, 42, b, 'na-s', 'middle', 'style="font-size:9px"');
              fields.forEach(([n, bits, fate, row, col, span]) => {
                const h = (span || 1) * rh, on = hd.f === n, x = x0 + col * bw, y = y0 + row * rh;
                s += `<g data-id="f:${n}" data-h="${n}">` + R(x + 1, y + 1, bits * bw - 2, h - 2, FC[fate], 3, 'style="' + (n.startsWith('Options') ? 'stroke-dasharray:4 3;opacity:.75;' : '') + (on ? 'stroke:var(--ink);stroke-width:3' : '') + '"') + T(x + bits * bw / 2, y + h / 2 + 4, bits * bw < 50 ? n.split(' ')[0].slice(0, 5) : bits * bw < 90 ? n.replace('Traffic class', 'Traffic cl.') : n, 'na-w', 'middle', 'style="font-size:' + (bits * bw < 50 ? 9 : bits * bw < 90 ? 9 : 10.5) + 'px"') + '</g>';
              });
              s += T(x0 + 150, y0 + rows * rh + 18, rows === 6 ? '20 bytes (+ options), 13 fields' : '40 bytes, always, 8 fields', 'na-s');
            };
            grid(20, 'IPv4 header', H4, 6); grid(370, 'IPv6 header', H6, 10);
            const f = [...H4, ...H6].find(x => x[0] === hd.f);
            s += R(16, 352, 658, 100, f ? (f[2] === 'removed' ? 'badsoft' : f[2] === 'new' ? 'goodsoft' : f[2] === 'renamed' ? 's1' : 'alt') : 'alt', 12);
            if (f) {
              s += T(32, 378, f[0] + '  ·  ' + f[1] * (f[5] || 1) + ' bits  ·  ' + f[2], 'na-b', 'start', 'style="font-size:14px"');
              const words = FATE[f[0]].split(' '); let line = '', out = []; words.forEach(wd => { if ((line + ' ' + wd).length > 90) { out.push(line); line = wd; } else line = (line + ' ' + wd).trim(); }); out.push(line);
              out.forEach((t, i) => s += T(32, 404 + i * 18, esc(t), 'na-t', 'start', 'style="font-size:12.5px"'));
            }
            api.svg(SVG(W, 520, s));
          };
          const set = n => { if (n !== hd.f) { hd.f = n; draw(); api.refresh(); } };
          onHover(api, set); onId(api, id => set(id.slice(2)));
          draw();
        },
        code: st => code('The same packet header, two versions (tcpdump -v)', ['IP (tos 0x0, ttl 64, id 7238, offset 0, flags [DF], proto TCP (6), length 60)', '    192.168.1.20.51514 > 203.0.113.80.443: Flags [S] ...', 'IP6 (flowlabel 0x2e1b9, hlim 64, next-header TCP (6) payload length: 40)', '    2001:db8::10.51514 > 2001:db8:80::1.443: Flags [S] ...'], [/Flow|Hop|Next|Payload|Traffic|Ver|128/.test(st.hd.f) ? 2 : 0], 'txt'),
        panel: st => ({ title: 'Header diet', rows: [{ k: 'IPv4 fields', v: 13 }, { k: 'IPv6 fields', v: 8, hl: true }, { k: 'IPv4 size', v: '20–60 B' }, { k: 'IPv6 size', v: '40 B fixed' }, { k: 'Checksum per hop', v: 'IPv4 only' }], foot: 'Because routers can\'t fragment, IPv6 requires every link to carry at least <b>1280-byte</b> packets, and senders must do Path MTU Discovery (and not block ICMPv6!).' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Dual stack and Happy Eyeballs', tag: 'Play',
        body: `<p>IPv4 and IPv6 can't talk to each other directly, so the world runs <b>dual stack</b>: most devices have both. When a name has both an <b>A</b> and an <b>AAAA</b> record, which to use? <b>Happy Eyeballs</b> races them: try IPv6 first, and if it hasn't connected within about <b>250 ms</b>, start IPv4 in parallel. The first to finish wins.</p>`,
        note: ['Why it exists', 'Early dual-stack users with a broken IPv6 path waited for timeouts of 20+ seconds before falling back to IPv4, so some sites refused to publish AAAA records. Happy Eyeballs (RFC 6555, 2012; v2 RFC 8305, 2017) removed the penalty.'],
        scene(api) {
          const st = api.st, he = st.he;
          const draw = now => {
            const r = eyeballs(he), span = Math.max(500, Math.min(r.t, 2000) + 80), X = t => 130 + Math.min(t, span) / span * 530, el = (now - he.t0) * (span / 1600);
            let s = '';
            s += L(130, 40, 660, 40, 'thin');
            for (let t = 0; t <= span; t += span > 1000 ? 250 : 100) s += L(X(t), 36, X(t), 44, '') + T(X(t), 30, t + ' ms', 'na-s', 'middle', 'style="font-size:9.5px"');
            const lane = (y, name, t0, t1, cls, lbl) => {
              s += T(20, y + 17, name, 'na-t', 'start', 'style="font-size:12px"');
              if (!isFinite(t0)) { s += T(X(0), y + 17, lbl || 'not needed', 'na-s', 'start'); return; }
              const shown = Math.min(el, t1);
              if (el > t0) s += R(X(t0), y, Math.max(3, X(isFinite(shown) ? shown : el) - X(t0)), 26, cls, 5);
              if (el >= t1 && isFinite(t1)) s += T(X(t1) + 6, y + 17, Math.round(t1) + ' ms ✓', 'na-b', 'start', 'style="font-size:11px"');
              if (!isFinite(t1) && el > t0) s += T(Math.min(X(el), 600) + 6, y + 17, 'no answer…', 'na-s', 'start', 'style="fill:var(--bad)"');
            };
            lane(62, 'DNS A?', 0, r.a, 'grey'); lane(98, 'DNS AAAA?', 0, r.aaaa, 'grey');
            lane(150, 'TCP over IPv6', r.v6s, r.v6d, he.broken ? 'bad' : 'c1');
            lane(196, 'TCP over IPv4', r.v4s, r.v4d, 'c2', he.he ? 'not needed: IPv6 won in time' : 'waits for IPv6 to fail');
            if (he.he && isFinite(r.v4s)) s += L(X(r.v4s), 140, X(r.v4s), 230, 'dash acc') + T(X(r.v4s), 246, '250 ms: start IPv4 too', 'na-s', 'middle', 'style="fill:var(--accent)"');
            if (!he.he && he.broken) s += T(400, 246, 'IPv4 starts only after the IPv6 attempt times out (≈21 s here, illustrative)', 'na-s', 'middle', 'style="fill:var(--bad)"');
            const done = el >= r.t || (r.t > span && el >= span);
            s += R(16, 270, 658, 64, done ? (r.t > 2000 ? 'badsoft' : 'goodsoft') : 'alt', 12);
            s += T(345, 298, done ? `Connected over ${r.win === 'v6' ? 'IPv6' : 'IPv4'} after ${r.t >= 1000 ? (r.t / 1000).toFixed(1) + ' s' : Math.round(r.t) + ' ms'}` : 'racing…', 'na-h', 'middle', 'style="font-size:18px"');
            s += T(345, 320, r.win === 'v6' ? 'The losing attempt (if any) is cancelled.' : he.broken ? 'IPv6 path is black-holed: SYNs vanish without an error.' : 'IPv6 was slow to answer, so IPv4 overtook it.', 'na-s');
            s += T(345, 362, 'Sliders set each path\'s round-trip time. Toggle a broken IPv6 path, or turn the racing off.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, slider('he-6', 'IPv6 RTT', 10, 600, he.r6, 10, he.r6 + ' ms') + slider('he-4', 'IPv4 RTT', 10, 300, he.r4, 5, he.r4 + ' ms') + `<button class="sbtn ${he.broken ? 'pri' : ''}" data-a="br">IPv6 broken</button><button class="sbtn ${he.he ? 'pri' : ''}" data-a="he">Racing ${he.he ? 'on' : 'off'}</button>`);
          const restart = () => { he.t0 = performance.now(); api.refresh(); };
          o.querySelector('#he-6').addEventListener('input', e => { he.r6 = +e.target.value; o.querySelector('#he-6-v').textContent = he.r6 + ' ms'; restart(); });
          o.querySelector('#he-4').addEventListener('input', e => { he.r4 = +e.target.value; o.querySelector('#he-4-v').textContent = he.r4 + ' ms'; restart(); });
          onBtn(o, b => { if (b.dataset.a === 'br') { he.broken = !he.broken; b.classList.toggle('pri', he.broken); } if (b.dataset.a === 'he') { he.he = !he.he; b.classList.toggle('pri', he.he); b.textContent = 'Racing ' + (he.he ? 'on' : 'off'); } restart(); });
          he.t0 = performance.now();
          anim(api, draw);
        },
        code: st => { const r = eyeballs(st.he); return code('Seeing it from a shell', ['$ dig +short AAAA www.example.com', '2001:db8:80::1', '$ dig +short A www.example.com', '203.0.113.80', '$ curl -v https://www.example.com/ 2>&1 | grep Connected', `* Connected to www.example.com (${r.win === 'v6' ? '2001:db8:80::1' : '203.0.113.80'}) port 443`, '# curl does Happy Eyeballs: --happy-eyeballs-timeout-ms 200'], [5], 'sh'); },
        panel: st => { const r = eyeballs(st.he); return { title: 'This race', rows: [{ k: 'IPv6 connects at', v: isFinite(r.v6d) ? Math.round(r.v6d) + ' ms' : 'never' }, { k: 'IPv4 starts at', v: isFinite(r.v4s) ? Math.round(r.v4s) + ' ms' : '–' }, { k: 'Winner', v: r.win === 'v6' ? 'IPv6' : 'IPv4', hl: true }, { k: 'Time to connect', v: r.t >= 1000 ? (r.t / 1000).toFixed(1) + ' s' : Math.round(r.t) + ' ms' }], foot: 'RFC 8305 also waits up to 50 ms for the AAAA answer if the A answer arrives first, and remembers which family worked. Times here are illustrative.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'No NAT, privacy addresses, and adoption', tag: 'Deep dive',
        body: `<p>With IPv6 every device gets a <b>global</b> address, so <b>NAT isn't needed</b>: end-to-end reachability returns. Security comes from a <b>stateful firewall</b> that, like NAT, blocks unsolicited inbound traffic by default. To avoid being tracked by a fixed address, devices also use short-lived <b>temporary addresses</b> for outgoing connections.</p>`,
        note: ['Adoption', 'Google measures roughly <b>40–50%</b> of its users reaching it over IPv6 in the mid-2020s, with big differences by country and higher numbers on mobile networks. Many large mobile carriers run IPv6-only internally, translating to IPv4 at the edge (NAT64).'],
        scene(api) {
          const st = api.st, dd = st.dd;
          const draw = () => {
            let s = '';
            if (dd.mode === 'nonat') {
              s += R(16, 30, 330, 360, 'ghost', 14) + T(30, 52, 'home: ISP gives 2001:db8:5a00::/56', 'na-s', 'start');
              const devs = [['Laptop', '2001:db8:5a00:1::3e22'], ['Phone', '2001:db8:5a00:1::6a1f'], ['Camera', '2001:db8:5a00:1::c4a3']];
              devs.forEach(([n, a], i) => { const y = 90 + i * 100; s += R(36, y, 200, 56, i === 2 && dd.allow ? 'goodsoft' : '', 10) + T(136, y + 22, n, 'na-b') + T(136, y + 40, a, 'na-s', 'middle', 'style="font-size:10px"') + L(236, y + 28, 300, 220, ''); });
              s += R(280, 180, 120, 80, 'acc', 12) + T(340, 210, 'Router', 'na-b') + T(340, 228, 'stateful firewall', 'na-s', 'middle', 'style="font-size:10px"') + T(340, 244, 'no NAT', 'na-s', 'middle', 'style="font-size:10px"');
              s += R(500, 100, 170, 56, 'alt', 10) + T(585, 124, 'Web server', 'na-b') + T(585, 142, '2001:db8:80::1', 'na-s');
              s += R(500, 290, 170, 56, 'badsoft', 10) + T(585, 314, 'Stranger', 'na-b') + T(585, 332, 'scans the camera', 'na-s');
              s += P('M 400,205 C 450,180 470,140 500,128', 'on') + T(470, 170, 'out + reply ✓', 'na-s', 'start', 'style="fill:#3fa34d"');
              s += P('M 500,318 C 460,300 430,260 400,240', dd.allow ? 'good' : 'bad') + T(468, 262, dd.allow ? 'rule allows ✓' : 'blocked ✗', 'na-s', 'start', `style="fill:${dd.allow ? '#3fa34d' : 'var(--bad)'}"`);
              s += R(16, 404, 658, 50, 'alt', 10) + T(345, 425, 'Addresses are not rewritten: the server sees the laptop\'s real address.', 'na-m', 'middle', 'style="font-size:11.5px"') + T(345, 443, dd.allow ? 'A firewall rule (not a port-forward hack) opens the camera to inbound connections.' : 'Inbound is denied unless a rule allows it: same protection, no address tricks.', 'na-s');
            } else if (dd.mode === 'priv') {
              const iid = d => { const r = rng(100 + d); return [0, 0, 0, 0].map(() => Math.floor(r() * 65536)); };
              s += T(30, 44, 'Addresses on the laptop\'s Wi-Fi interface, day ' + (dd.day + 1), 'na-b', 'start', 'style="font-size:13px"');
              const rows = [['stable', compress([0x2001, 0xdb8, 0x5a00, 1, ...randIID(42)]), 'for inbound; same every day on this network', 'acc']];
              for (let d = dd.day; d >= Math.max(0, dd.day - 3); d--) rows.push([d === dd.day ? 'temporary' : 'deprecated', compress([0x2001, 0xdb8, 0x5a00, 1, ...iid(d)]), d === dd.day ? 'used for new outgoing connections' : 'kept only for old connections, then removed', d === dd.day ? 'goodsoft' : 'alt']);
              rows.forEach(([k, a, w, c], i) => { const y = 60 + i * 62; s += R(30, y, 630, 52, c, 10) + T(46, y + 22, k, 'na-b', 'start', 'style="font-size:12.5px"') + T(170, y + 22, a, 'na-m', 'start', 'style="font-size:12px"') + T(170, y + 40, w, 'na-s', 'start'); });
              s += T(345, 400, 'A website sees a different address each day, so it can\'t follow the device by its address.', 'na-s');
            } else {
              const X = y => 70 + (y - 2012) / 13 * 570, Y = p => 380 - p / 60 * 320;
              s += T(345, 30, 'Share of Google users on IPv6 (approximate, read from Google\'s public statistics)', 'na-s');
              [0, 10, 20, 30, 40, 50, 60].forEach(p => s += L(70, Y(p), 650, Y(p), 'thin') + T(62, Y(p) + 4, p + '%', 'na-s', 'end'));
              [2012, 2014, 2016, 2018, 2020, 2022, 2024].forEach(y => s += T(X(y), 400, y, 'na-s'));
              s += P('M' + ADOPT.map(([y, p]) => X(y) + ',' + Y(p)).join(' L'), 'acc fat');
              ADOPT.forEach(([y, p], i) => { s += `<g data-h="${i}" data-id="a${i}">` + `<circle cx="${X(y)}" cy="${Y(p)}" r="${dd.hov === i ? 9 : 6}" style="fill:${dd.hov === i ? 'var(--on)' : 'var(--accent)'};cursor:pointer"/>` + `<circle cx="${X(y)}" cy="${Y(p)}" r="16" style="fill:transparent"/>` + '</g>'; });
              const [hy, hp] = ADOPT[dd.hov]; s += R(X(hy) - 60, Y(hp) - 48, 120, 32, 'hot', 8) + T(X(hy), Y(hp) - 27, `${hy}: ≈${hp}%`, 'na-wb', 'middle', 'style="font-size:13px"');
              s += T(345, 440, 'Slow, steady growth: about a quarter of a century after the spec, roughly half the traffic.', 'na-s');
            }
            api.svg(SVG(W, 520, s));
          };
          onHover(api, h => { if (dd.mode === 'adopt' && +h !== dd.hov) { dd.hov = +h; draw(); } });
          onId(api, id => { if (id[0] === 'a') { dd.hov = +id.slice(1); draw(); } });
          const btns = () => [['nonat', 'No NAT'], ['priv', 'Privacy addresses'], ['adopt', 'Adoption']].map(([k, n]) => `<button class="sbtn ${dd.mode === k ? 'pri' : ''}" data-m="${k}">${n}</button>`).join('') + (dd.mode === 'nonat' ? `<button class="sbtn" data-a="allow">${dd.allow ? 'Remove' : 'Add'} camera rule</button>` : dd.mode === 'priv' ? '<button class="sbtn" data-a="day">A day passes</button>' : '');
          const o = over(api, btns());
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) dd.mode = b.dataset.m;
            if (b.dataset.a === 'allow') dd.allow = !dd.allow;
            if (b.dataset.a === 'day') { dd.day++; api.toast('New temporary address generated; yesterday\'s is deprecated'); }
            o.innerHTML = btns(); draw(); api.refresh();
          });
          draw();
        },
        code: st => code(st.dd.mode === 'nonat' ? 'An IPv6 home firewall (nftables)' : st.dd.mode === 'priv' ? 'Temporary addresses on Linux' : 'Are you on IPv6?', st.dd.mode === 'nonat' ? ['table inet filter {', '  chain forward {', '    type filter hook forward priority 0; policy drop;', '    ct state established,related accept', '    oifname "wan0" accept', ...(st.dd.allow ? ['    ip6 daddr 2001:db8:5a00:1::c4a3 tcp dport 443 accept'] : []), '  }', '}'] : st.dd.mode === 'priv' ? ['$ sysctl net.ipv6.conf.wlan0.use_tempaddr', 'net.ipv6.conf.wlan0.use_tempaddr = 2    # prefer temporary', '$ ip -6 addr show dev wlan0 | grep global', '    inet6 2001:db8:5a00:1:…/64 scope global temporary dynamic', '    inet6 2001:db8:5a00:1:…/64 scope global dynamic mngtmpaddr'] : ['$ curl -6 https://ifconfig.co', '2001:db8:5a00:1:9c1e:4b2:77d0:1a3', '$ ping -6 -c1 google.com', '# or visit test-ipv6.com in a browser'], [st.dd.mode === 'nonat' ? 3 : 1], 'sh'),
        panel: st => ({ title: 'IPv6 in practice', rows: [{ k: 'Home prefix', sub: 'typical', v: '/56 or /48' }, { k: 'Per LAN', v: '/64' }, { k: 'Temporary addresses', sub: 'RFC 8981', v: 'rotate daily-ish', hl: st.dd.mode === 'priv' }, { k: 'Google users on IPv6', sub: 'mid-2020s', v: '≈40–50%', hl: st.dd.mode === 'adopt' }], foot: '"No NAT" doesn\'t mean "no firewall": routers ship with inbound blocked. Translation (NAT64/DNS64) still helps IPv6-only networks reach IPv4-only sites.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>128-bit addresses written in hex with :: shortening; /64 subnets that hosts fill in themselves with SLAAC; Neighbour Discovery instead of ARP; a lean fixed header; Happy Eyeballs smoothing the dual-stack years; firewalls instead of NAT. That completes the Basics. Next unit: <b>finding each other</b>, starting with DNS.</p>`,
        quiz: [
          { q: 'What is the correct compressed form of 2001:0db8:0000:0000:0001:0000:0000:0001?', o: ['2001:db8::1::1', '2001:db8::1:0:0:1', '2001:db8:0:0:1::1', '2001:db8::0001:0:0:1'], a: 1, why: 'Two zero runs of equal length (2 groups each): RFC 5952 says compress the first one, and drop leading zeros everywhere. Using :: twice is never allowed.' },
          { q: 'How does a host get a global IPv6 address with SLAAC?', o: ['A DHCP server assigns it', 'It combines the /64 prefix from a Router Advertisement with its own 64-bit interface ID', 'It asks DNS', 'It copies the router\'s address'], a: 1, why: 'The router announces the prefix; the host makes the interface ID (from its MAC or a hash) and checks for duplicates with DAD.' },
          { q: 'Which IPv4 header field has no equivalent in the IPv6 base header?', o: ['TTL', 'Header checksum', 'Source address', 'Protocol'], a: 1, why: 'The checksum was dropped: link CRCs and TCP/UDP checksums already cover errors. TTL became Hop limit; Protocol became Next header.' },
        ],
        scene(api) { recap(api, [['dd', 'NO NAT', 'firewalls, temp addresses, ≈40–50% adoption'], ['he', 'HAPPY EYEBALLS', 'race IPv6 and IPv4'], ['hd', 'HEADER', '40 bytes fixed, 8 fields'], ['nd', 'NEIGHBOUR DISC.', 'solicited-node multicast'], ['sl', 'SLAAC', '/64 prefix + interface ID'], ['cp', 'NOTATION', '8 hex groups, one ::'], ['why', '2¹²⁸', 'addresses for everything']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Address', sub: '8 × 16-bit hex groups', v: '128 bits' }, { k: 'Link-local', sub: 'every interface', v: 'fe80::/10' }, { k: 'SLAAC', sub: 'from RA', v: '/64' }, { k: 'NDP', sub: 'ICMPv6', v: 'NS / NA' }, { k: 'Happy Eyeballs', sub: 'RFC 8305', v: '250 ms' }], foot: 'Next unit: ' + nl('dns', 'DNS: Names to Addresses') + '.' }),
      },
    ],
  });
})();
