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
// Networks course · Ethernet, Switches & ARP
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, onHover, slider, recap } = window.NETA;
  const W = 690;
  const hex2 = v => v.toString(16).padStart(2, '0');
  const macStr = a => a.map(hex2).join(':');

  // ---------- step 1: MAC addresses ----------
  const OUI = { '00:00:0c': 'Cisco Systems', '00:50:56': 'VMware', '08:00:27': 'VirtualBox (Oracle)', 'ff:ff:ff': 'broadcast', '01:00:5e': 'IPv4 multicast block', '33:33:00': 'IPv6 multicast block' };
  const PRESET = [
    ['Cisco router', [0x00, 0x00, 0x0c, 0x9f, 0xf0, 0x01]],
    ['VMware VM', [0x00, 0x50, 0x56, 0xa1, 0x3b, 0x7e]],
    ['Phone, private MAC', [0x6a, 0x1f, 0x93, 0x0c, 0x55, 0xd2]],
    ['Broadcast', [0xff, 0xff, 0xff, 0xff, 0xff, 0xff]],
    ['Multicast', [0x01, 0x00, 0x5e, 0x00, 0x00, 0xfb]],
  ];
  const macKind = m => {
    const all = m.every(v => v === 255);
    return { bc: all, mc: !!(m[0] & 1), local: !!(m[0] & 2) };
  };

  // ---------- step 2: frame + CRC-32 ----------
  const CRC_T = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = bytes => { let c = 0xFFFFFFFF; for (const b of bytes) c = CRC_T[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const DSTM = [0xa4, 0x91, 0xb1, 0x2c, 0x07, 0xe3], SRCM = [0x3c, 0x22, 0xfb, 0x9a, 0x41, 0x0c];
  function frameBytes(n) {
    const pay = []; for (let i = 0; i < n; i++) pay.push((i * 37 + 11) & 255);
    while (pay.length < 46) pay.push(0);
    return [...DSTM, ...SRCM, 0x08, 0x00, ...pay];
  }

  // ---------- step 3: hub vs switch ----------
  const HOSTS = ['A', 'B', 'C', 'D', 'E'];
  const HMAC = { A: '3c:22:fb:9a:41:0c', B: 'a4:91:b1:2c:07:e3', C: '00:50:56:a1:3b:7e', D: 'f0:18:98:6e:22:91', E: '08:00:27:5d:c4:10' };
  const HPOS = (() => { const o = {}; HOSTS.forEach((h, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; o[h] = [215 + Math.cos(a) * 165, 225 + Math.sin(a) * 160]; }); return o; })();

  // ---------- step 4: ARP ----------
  const LAN = [
    { k: 'me', n: 'You (laptop)', ip: '192.168.1.10', mac: '3c:22:fb:9a:41:0c', x: 100 },
    { k: 'gw', n: 'Router', ip: '192.168.1.1', mac: 'a4:91:b1:2c:07:e3', x: 260 },
    { k: 'nas', n: 'File server', ip: '192.168.1.20', mac: '00:11:32:7c:5e:08', x: 430 },
    { k: 'tv', n: 'Smart TV', ip: '192.168.1.30', mac: 'f0:18:98:6e:22:91', x: 590 },
  ];
  const lan = k => LAN.find(h => h.k === k);

  // ---------- step 5: VLANs ----------
  const VH = [
    { k: 'h1', sw: 0, x: 80 }, { k: 'h2', sw: 0, x: 180 }, { k: 'h3', sw: 0, x: 280 },
    { k: 'h4', sw: 1, x: 410 }, { k: 'h5', sw: 1, x: 510 }, { k: 'h6', sw: 1, x: 610 },
  ];
  const VCOL = { 10: 1, 20: 4 };

  // ---------- step 6: STP ----------
  const SWS = { S1: [190, 70], S2: [500, 70], S3: [190, 300], S4: [500, 300] };
  const SMAC = { S1: '00:00:0c:00:00:31', S2: '00:00:0c:00:00:12', S3: '00:00:0c:00:00:44', S4: '00:00:0c:00:00:27' };
  const SLINKS = [['S1', 'S2'], ['S1', 'S3'], ['S2', 'S4'], ['S3', 'S4'], ['S1', 'S4']];
  const bid = (st, s) => st.stp.prio[s] * 1e6 + parseInt(SMAC[s].slice(-5).replace(':', ''), 16); // (priority, MAC); these MACs differ only in the last bytes
  function spanningTree(st) {
    // real 802.1D logic on a tiny graph: elect root, pick root ports, designated ports, block the rest
    const sw = Object.keys(SWS), root = sw.reduce((a, b) => bid(st, a) < bid(st, b) ? a : b);
    const cost = { [root]: 0 }, rp = {}, done = new Set();
    while (done.size < sw.length) {
      const u = sw.filter(s => !done.has(s) && s in cost).sort((a, b) => cost[a] - cost[b] || bid(st, a) - bid(st, b))[0]; done.add(u);
      SLINKS.forEach(([a, b]) => { const v = a === u ? b : b === u ? a : null; if (!v || done.has(v)) return; const c = cost[u] + 4; if (!(v in cost) || c < cost[v] || (c === cost[v] && bid(st, u) < bid(st, rp[v]))) { cost[v] = c; rp[v] = u; } });
    }
    const role = {}; // role[`${sw}>${nbr}`] = R | D | B
    SLINKS.forEach(([a, b]) => {
      if (rp[a] === b) { role[a + '>' + b] = 'R'; role[b + '>' + a] = 'D'; return; }
      if (rp[b] === a) { role[b + '>' + a] = 'R'; role[a + '>' + b] = 'D'; return; }
      const aw = cost[a] < cost[b] || (cost[a] === cost[b] && bid(st, a) < bid(st, b));
      role[a + '>' + b] = aw ? 'D' : 'B'; role[b + '>' + a] = aw ? 'B' : 'D';
    });
    return { root, cost, rp, role };
  }

  Course.register({
    id: 'ethernet',
    state: () => ({
      mac: { m: PRESET[0][1].slice(), p: 0 },
      fr: { n: 120, flip: null },
      sw: { mode: 'switch', table: {}, pick: null, a: null, frames: 0, floods: 0, waste: 0 },
      arp: { cache: {}, theirs: {}, tgt: null, ph: 0, log: [] },
      vl: { v: { h1: 10, h2: 20, h3: 10, h4: 20, h5: 10, h6: 20 }, src: null, t0: 0 },
      stp: { on: false, prio: { S1: 32768, S2: 32768, S3: 32768, S4: 32768 }, tick: -1, copies: 0, total: 0 },
      sp: { poisoned: false, dai: false, blocked: 0 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'MAC addresses', tag: 'Concept',
        body: `<p>Every network card has a <b>MAC address</b>: 48 bits, written as six hex bytes like <code>00:00:0c:9f:f0:01</code>. The first three bytes are the maker's <b>OUI</b>; two special bits in the first byte say <b>multicast</b> or <b>locally assigned</b>. All ones means <b>broadcast</b>: everyone.</p>
               <p>Pick a preset or click bits to flip them.</p>`,
        note: ['Privacy', 'Phones now invent a random, <b>locally administered</b> MAC for each Wi-Fi network, so shops can\'t track you by it. Look for a 2, 6, a or e as the second hex digit.'],
        scene(api) {
          const st = api.st, m = st.mac;
          const draw = () => {
            let s = '';
            const k = macKind(m.m);
            s += T(345, 56, macStr(m.m), 'na-h', 'middle', 'style="font:800 34px var(--mono)"');
            m.m.forEach((byte, bi) => {
              const x0 = 26 + bi * 108;
              s += T(x0 + 48, 96, 'byte ' + (bi + 1) + ' = ' + hex2(byte), 'na-s');
              for (let b = 7; b >= 0; b--) {
                const on = (byte >> b) & 1, x = x0 + (7 - b) * 12.5, special = bi === 0 && b < 2;
                s += `<g data-id="b${bi}_${b}">` + R(x, 106, 11, 34, on ? (special ? 'hot' : 'full') : (special ? 'acc' : ''), 3) + T(x + 5.5, 128, on, on ? 'na-w' : 'na-s', 'middle', 'style="font-size:10px"') + '</g>';
              }
            });
            s += R(26, 152, 318, 6, 'c1', 3) + T(185, 176, 'OUI: who made the card', 'na-s') + R(350, 152, 316, 6, 'c3', 3) + T(508, 176, 'serial number chosen by the maker', 'na-s');
            s += P('M 119.5,142 C 119.5,190 130,212 150,215', 'acc') + P('M 107,142 C 100,230 120,258 150,262', 'acc');
            s += T(158, 220, 'bit 0 (I/G): ' + (k.mc ? '1 = multicast / group' : '0 = unicast, one card'), 'na-m', 'start') + T(158, 266, 'bit 1 (U/L): ' + (k.local ? '1 = locally administered (made up)' : '0 = globally unique (from the maker)'), 'na-m', 'start');
            const oui = macStr(m.m.slice(0, 3)), ven = k.bc ? 'everyone on the network' : OUI[oui] || (k.local ? 'nobody: locally assigned' : 'some maker (IEEE registry)');
            s += R(26, 296, 640, 74, k.bc ? 'badsoft' : k.mc ? 'acc' : k.local ? 'alt' : 'goodsoft', 12);
            s += T(46, 324, k.bc ? 'Broadcast: every card on this network reads this frame' : k.mc ? 'Multicast: cards that joined this group read it' : 'Unicast: exactly one card should read it', 'na-b', 'start');
            s += T(46, 350, 'Prefix ' + oui + ' → ' + ven, 'na-m', 'start');
            s += T(345, 400, 'Ethernet sends each byte lowest bit first, so the multicast bit is the very first bit on the wire.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => { const [bi, b] = id.slice(1).split('_').map(Number); m.m[bi] ^= 1 << b; m.p = -1; o.querySelectorAll('[data-p]').forEach(x => x.classList.remove('pri')); draw(); api.refresh(); });
          const o = over(api, PRESET.map((p, i) => `<button class="sbtn ${m.p === i ? 'pri' : ''}" data-p="${i}">${p[0]}</button>`).join(''));
          onBtn(o, b => { m.p = +b.dataset.p; m.m = PRESET[m.p][1].slice(); o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => code('Your own MAC addresses (Linux)', ['$ ip link show', '2: enp3s0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP', '    link/ether 3c:22:fb:9a:41:0c brd ff:ff:ff:ff:ff:ff', '3: wlan0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP', `    link/ether ${macStr(st.mac.m)} brd ff:ff:ff:ff:ff:ff`, '# brd = the broadcast address on this link'], [4], 'sh'),
        panel: st => { const k = macKind(st.mac.m); return { title: 'This address', rows: [{ k: 'Bits', v: 48 }, { k: 'Possible values', v: '2⁴⁸ ≈ 281 trillion' }, { k: 'Kind', v: k.bc ? 'broadcast' : k.mc ? 'multicast' : 'unicast', hl: true }, { k: 'Assigned by', v: k.local ? 'locally' : 'maker (OUI)' }], foot: 'A MAC address only matters on the <b>local link</b>. It never crosses a router; IP addresses do that job (see ' + nl('ip', 'IP Addresses') + ').' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Inside an Ethernet frame', tag: 'Play',
        body: `<p>Ethernet wraps each packet in a <b>frame</b>: destination MAC, source MAC, an <b>EtherType</b> saying what is inside, the payload (46 to 1500 bytes), and a 4-byte <b>FCS</b> checksum (CRC-32). Tiny payloads are <b>padded</b> to 46 so every frame is at least 64 bytes.</p>
               <p>Resize the payload, then corrupt a bit on the wire.</p>`,
        note: ['Why 64 bytes?', 'Old shared-cable Ethernet needed a frame to last long enough for a collision to be heard from the far end of the cable. The minimum stuck even though modern switched links can\'t collide.'],
        scene(api) {
          const st = api.st, fr = st.fr;
          const draw = () => {
            const fb = frameBytes(fr.n), fcs = crc32(fb), pad = Math.max(0, 46 - fr.n), flen = fb.length + 4;
            let s = '';
            const pw = 70 + Math.log2(Math.max(1, fr.n)) * 26;
            const F = [['Preamble', 8, 'grey', 92], ['Dst MAC', 6, 'c0', 70], ['Src MAC', 6, 'c0', 70], ['Type', 2, 'c0', 46], ['Payload', fr.n, 'c1', pw], ...(pad ? [['Pad', pad, 'grey', 40]] : []), ['FCS', 4, 'c4', 50]];
            const tw = F.reduce((a, f) => a + f[3], 0); let x = 345 - tw / 2;
            F.forEach(([n, b, c, w]) => { s += R(x, 40, w - 3, 52, c, 6) + T(x + w / 2 - 1.5, 62, n, 'na-w', 'middle', 'style="font-size:11px"') + T(x + w / 2 - 1.5, 80, b + ' B', 'na-w', 'middle', 'style="font-size:10.5px;opacity:.85"'); x += w; });
            s += T(345 - tw / 2 + 92, 112, '◄ the frame proper: ' + flen + ' bytes ►', 'na-s', 'start');
            // sender → wire → receiver
            s += R(30, 150, 160, 70, 'acc', 10) + T(110, 178, 'Sender NIC', 'na-b') + T(110, 200, 'FCS = ' + fcs.toString(16).padStart(8, '0'), 'na-m');
            s += R(500, 150, 160, 70, fr.flip == null ? 'goodsoft' : 'badsoft', 10) + T(580, 178, 'Receiver NIC', 'na-b');
            let rx = fb.slice(); if (fr.flip != null) rx[fr.flip >> 3] ^= 1 << (fr.flip & 7);
            const rc = crc32(rx);
            s += T(580, 200, 'computes ' + rc.toString(16).padStart(8, '0'), 'na-m');
            s += L(190, 185, 500, 185, fr.flip == null ? 'live' : 'bad');
            if (fr.flip != null) s += T(345, 172, '⚡ bit ' + fr.flip + ' flipped by noise', 'na-b', 'middle', 'style="fill:var(--bad);font-size:13px"');
            s += R(500, 230, 160, 34, fr.flip == null ? 'good' : 'bad', 8) + T(580, 252, fr.flip == null ? 'match: accept' : 'mismatch: drop', 'na-wb', 'middle', 'style="font-size:13px"');
            // numbers
            const wire = flen + 8 + 12, ns = wire * 8;
            const rows = [['On the wire', `${flen} B frame + 8 B preamble + 12 B gap = ${wire} B`], ['Time at 1 Gbit/s', `${ns} ns (${fmt(ns)} bits, 1 ns each)`], ['Useful payload', `${fr.n} of ${wire} bytes = ${(100 * fr.n / wire).toFixed(1)}%`], ['Max frames/s at 1 Gbit/s', fmt(1e9 / ns)]];
            rows.forEach(([k, v], i) => { s += T(40, 300 + i * 30, k, 'na-s', 'start') + T(230, 300 + i * 30, v, 'na-m', 'start'); });
            s += T(345, 430, 'CRC-32 catches every single-bit error and any burst up to 32 bits.', 'na-s') + T(345, 446, 'It is not security: an attacker can simply recompute it.', 'na-s');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, slider('fr-n', 'Payload', 1, 1500, fr.n, 1, fr.n + ' B') + `<button class="sbtn pri" data-a="flip">⚡ Flip a bit</button><button class="sbtn" data-a="fix">Clean wire</button>`);
          o.querySelector('#fr-n').addEventListener('input', e => { fr.n = +e.target.value; fr.flip = null; o.querySelector('#fr-n-v').textContent = fr.n + ' B'; draw(); api.refresh(); });
          onBtn(o, b => { if (b.dataset.a === 'flip') { fr.flip = Math.floor(Math.random() * frameBytes(fr.n).length * 8); api.toast('The receiver\'s CRC no longer matches: frame silently dropped'); } else fr.flip = null; draw(); api.refresh(); });
          draw();
        },
        code: st => code('CRC-32, as every Ethernet chip computes it', ['uint32_t crc32(const uint8_t *p, size_t n) {', '    uint32_t c = 0xFFFFFFFF;', '    while (n--) {', '        c ^= *p++;', '        for (int k = 0; k < 8; k++)', '            c = (c & 1) ? 0xEDB88320 ^ (c >> 1) : c >> 1;', '    }', '    return c ^ 0xFFFFFFFF;    // appended as the FCS', '}'], [5]),
        panel: st => { const n = st.fr.n; return { title: 'This frame', rows: [{ k: 'Payload', v: n + ' B' }, { k: 'Padding', v: Math.max(0, 46 - n) + ' B' }, { k: 'Frame size', sub: 'dst … FCS', v: (Math.max(46, n) + 18) + ' B', hl: true }, { k: 'EtherType', v: '0x0800 IPv4' }], foot: '1500 bytes is Ethernet\'s classic <b>MTU</b>. Data centers often enable <b>jumbo frames</b> (9000 B) to cut per-frame overhead.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Hubs repeat, switches learn', tag: 'Play',
        body: `<p>A <b>hub</b> blindly copies every frame to every port. A <b>switch</b> learns: it notes each frame's <b>source</b> MAC and the port it came in on, building a <b>MAC table</b>. Known destination: one port. Unknown: it <b>floods</b> to all ports, just once.</p>
               <p>Click a computer, then another, to send a frame.</p>`,
        note: ['Aging', 'Entries expire after about <b>300 seconds</b> of silence (the common default), so a laptop moved to another port is found again by flooding.'],
        scene(api) {
          const st = api.st, sw = st.sw;
          const draw = now => {
            let s = '';
            const a = sw.a, f = a ? clamp((now - a.t0) / 1100, 0, 1) : 1;
            HOSTS.forEach((h, i) => {
              const [x, y] = HPOS[h], hit = a && f > 0.5 && a.outs.includes(h), want = a && h === a.dst;
              s += L(215, 225, x, y, a && (h === a.src || (hit && f > 0.5)) ? 'on' : '');
              const px = 215 + (x - 215) * 0.5, py = 225 + (y - 225) * 0.5;
              s += C(px, py, 9, 'ink') + T(px, py + 4, i + 1, 'na-w', 'middle', 'style="font-size:10px"');
              s += `<g data-id="${h}">` + R(x - 46, y - 24, 92, 48, sw.pick === h ? 'on' : hit && f >= 1 ? (want ? 'goodsoft' : 'badsoft') : '', 10) + T(x, y - 4, 'PC ' + h, 'na-b') + T(x, y + 13, HMAC[h].slice(9), 'na-s') + '</g>';
              if (hit && f >= 1 && !want) s += T(x, y + 38, 'not mine: ignore', 'na-s', 'middle', 'style="fill:var(--bad)"');
            });
            s += R(160, 200, 110, 50, sw.mode === 'hub' ? 'alt' : 'acc', 12) + T(215, 222, sw.mode === 'hub' ? 'HUB' : 'SWITCH', 'na-b') + T(215, 240, sw.mode === 'hub' ? 'repeats everything' : 'learns MACs', 'na-s');
            if (a && f < 1) {
              const pos = [];
              if (f < 0.5) { const [x, y] = HPOS[a.src], t = ease(f * 2); pos.push([x + (215 - x) * t, y + (225 - y) * t]); }
              else a.outs.forEach(h => { const [x, y] = HPOS[h], t = ease((f - 0.5) * 2); pos.push([215 + (x - 215) * t, 225 + (y - 225) * t]); });
              pos.forEach(([x, y]) => s += R(x - 18, y - 9, 36, 18, 'hot', 4) + T(x, y + 4, '→' + a.dst, 'na-w', 'middle', 'style="font-size:10px"'));
            }
            // MAC table
            s += R(440, 30, 230, 280, 'alt', 12) + T(555, 56, sw.mode === 'hub' ? 'Hubs keep no table' : 'MAC address table', 'na-b');
            s += T(462, 82, 'MAC', 'na-s', 'start') + T(640, 82, 'port', 'na-s', 'end');
            const rows = Object.entries(sw.table);
            if (sw.mode === 'switch') {
              if (!rows.length) s += T(555, 120, 'empty: it knows nothing yet', 'na-s');
              rows.forEach(([h, p], i) => { const fresh = a && a.learned === h; s += R(452, 92 + i * 30, 206, 26, fresh ? 'on' : '', 6) + T(462, 110 + i * 30, HMAC[h], 'na-m', 'start', 'style="font-size:11px"') + T(640, 110 + i * 30, p, 'na-b', 'end'); });
            } else { s += T(555, 130, 'every frame goes to every port,', 'na-s') + T(555, 148, 'and only one PC may talk at a time', 'na-s');
            }
            const msg = sw.pick ? `PC ${sw.pick} is sending. Click the destination.` : !a ? 'Click a PC to start.' : a.kind === 'hub' ? `Hub copied the frame to all ${a.outs.length} other ports.` : a.kind === 'flood' ? `${a.dst}'s MAC unknown: flooded to ${a.outs.length} ports. Learned ${a.src} is on port ${HOSTS.indexOf(a.src) + 1}.` : `Known: ${a.dst} is on port ${HOSTS.indexOf(a.dst) + 1}. Sent there only.`;
            s += R(16, 410, 658, 40, a && a.kind === 'known' ? 'goodsoft' : 'alt', 10) + T(345, 435, esc(msg), 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          const send = (src, dst) => {
            const others = HOSTS.filter(h => h !== src);
            let kind, outs, learned = null;
            if (sw.mode === 'hub') { kind = 'hub'; outs = others; }
            else {
              if (sw.table[src] !== HOSTS.indexOf(src) + 1) { sw.table[src] = HOSTS.indexOf(src) + 1; learned = src; }
              if (sw.table[dst]) { kind = 'known'; outs = [dst]; } else { kind = 'flood'; outs = others; sw.floods++; }
            }
            sw.frames++; sw.waste += outs.filter(h => h !== dst).length;
            sw.a = { src, dst, outs, kind, learned, t0: performance.now() };
            api.refresh();
          };
          onId(api, id => { if (!sw.pick) sw.pick = id; else if (id === sw.pick) sw.pick = null; else { const s0 = sw.pick; sw.pick = null; send(s0, id); } });
          let tm = null;
          const o = over(api, `<button class="sbtn ${sw.mode === 'switch' ? 'pri' : ''}" data-m="switch">Switch</button><button class="sbtn ${sw.mode === 'hub' ? 'pri' : ''}" data-m="hub">Hub</button><button class="sbtn" data-a="auto">▶ Random traffic</button><button class="sbtn" data-a="clr">Clear table</button>`);
          onBtn(o, b => {
            if (b.dataset.m) { sw.mode = b.dataset.m; sw.a = null; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (b.dataset.a === 'clr') { sw.table = {}; sw.a = null; sw.frames = sw.floods = sw.waste = 0; }
            if (b.dataset.a === 'auto') {
              if (tm) { clearInterval(tm); tm = null; b.textContent = '▶ Random traffic'; }
              else { const r = rng(sw.frames + 3); const go = () => { const s0 = HOSTS[Math.floor(r() * 5)]; let d = HOSTS[Math.floor(r() * 5)]; if (d === s0) d = HOSTS[(HOSTS.indexOf(s0) + 2) % 5]; send(s0, d); }; go(); tm = setInterval(go, 1400); b.textContent = '⏸ Stop'; }
            }
            api.refresh();
          });
          api.onLeave(() => clearInterval(tm));
          anim(api, draw);
        },
        code: st => code('What the switch does with each frame', ['def on_frame(frame, in_port):', '    table[frame.src] = in_port    # learn', '    out = table.get(frame.dst)', '    if frame.dst == BROADCAST or out is None:', '        flood(frame, skip=in_port)  # unknown', '    elif out != in_port:', '        send(frame, out)    # known'], st.sw.a ? (st.sw.a.kind === 'flood' ? [4] : st.sw.a.kind === 'known' ? [6] : []) : [1], 'py'),
        panel: st => ({ title: st.sw.mode === 'hub' ? 'Hub' : 'Switch', rows: [{ k: 'Frames sent', v: st.sw.frames }, { k: 'Floods', v: st.sw.mode === 'hub' ? 'every frame' : st.sw.floods }, { k: 'Unwanted deliveries', sub: 'frames a PC had to ignore', v: st.sw.waste, hl: true }, { k: 'Table entries', v: Object.keys(st.sw.table).length }], foot: 'A hub makes one shared wire, so only one PC can talk at a time (a <b>collision domain</b>). A switch gives every port its own full-duplex link. Real switches do this lookup in hardware (CAM tables) at full line rate.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'ARP: who has this IP?', tag: 'Play',
        body: `<p>You want to reach <code>192.168.1.20</code>, but Ethernet needs a <b>MAC</b>. <b>ARP</b> asks the whole link with a <b>broadcast</b>: "who has 192.168.1.20? tell 192.168.1.10". Only the owner replies, straight back. Both sides keep the answer in an <b>ARP cache</b>.</p>
               <p>Click a device to send it a packet.</p>`,
        note: ['Remember the frame', 'The ARP request goes to <code>ff:ff:ff:ff:ff:ff</code> with EtherType <b>0x0806</b>. Every card reads it; only one answers. A cached answer avoids repeating this for every packet.'],
        scene(api) {
          const st = api.st, ar = st.arp; let t0 = 0, tm = null;
          const draw = now => {
            let s = '';
            const f = clamp((now - t0) / 900, 0, 1);
            s += R(195, 40, 300, 50, 'alt', 12) + T(345, 70, 'Switch', 'na-b');
            LAN.forEach(h => {
              const tgt = ar.tgt === h.k, me = h.k === 'me';
              s += L(h.x, 90, h.x, 200, '');
              s += `<g data-id="${h.k}">` + R(h.x - 72, 200, 144, 70, me ? 'acc' : tgt ? 'on' : '', 10) + T(h.x, 222, h.n, 'na-b', 'middle', 'style="font-size:13px"') + T(h.x, 241, h.ip, 'na-m') + T(h.x, 258, h.mac, 'na-s', 'middle', 'style="font-size:10px"') + '</g>';
            });
            // message animation
            const ph = ar.ph, t = ar.tgt ? lan(ar.tgt) : null, me = lan('me');
            const dot = (x, y, lab, cls) => { const w = lab.length * 6.6 + 14; s += R(x - w / 2, y - 10, w, 20, cls, 5) + T(x, y + 4, esc(lab), 'na-w', 'middle', 'style="font-size:10.5px"'); };
            const along = (from, to, fr) => { // from host up to switch, then down to host
              const e = ease(fr); if (e < 0.5) { const k = e * 2; return [from.x + (345 - from.x) * k * 0, 200 - 110 * k, from.x]; } const k = (e - 0.5) * 2; return [to.x, 90 + 110 * k, to.x];
            };
            if (t && f < 1) {
              if (ph === 1) { // broadcast request
                if (f < 0.5) dot(me.x, 200 - 220 * f, 'who has ' + t.ip.split('.').pop() + '?', 'full');
                else LAN.filter(h => h.k !== 'me').forEach(h => dot(h.x, 90 + 220 * (f - 0.5), 'who has?', 'full'));
              }
              if (ph === 2) { if (f < 0.5) dot(t.x, 200 - 220 * f, 'is-at ' + t.mac.slice(12), 'hot'); else dot(me.x, 90 + 220 * (f - 0.5), 'is-at ' + t.mac.slice(12), 'hot'); }
              if (ph === 3) { if (f < 0.5) dot(me.x, 200 - 220 * f, 'IP packet', 'good'); else dot(t.x, 90 + 220 * (f - 0.5), 'IP packet', 'good'); }
            }
            if (t && ph === 1 && f >= 1) LAN.filter(h => h.k !== 'me' && h.k !== t.k).forEach(h => s += T(h.x, 286, 'not my IP: ignore', 'na-s', 'middle', 'style="fill:var(--ink3)"'));
            // caches
            const cache = (x, title, c) => {
              s += R(x, 300, 320, 120, 'alt', 10) + T(x + 14, 322, title, 'na-b', 'start', 'style="font-size:13px"');
              const ent = Object.entries(c);
              if (!ent.length) s += T(x + 160, 360, '(empty)', 'na-s');
              ent.slice(0, 4).forEach(([ip, m], i) => s += T(x + 14, 344 + i * 19, ip, 'na-m', 'start', 'style="font-size:11px"') + T(x + 130, 344 + i * 19, m, 'na-m', 'start', 'style="font-size:11px"') + T(x + 306, 344 + i * 19, 'REACHABLE', 'na-s', 'end', 'style="font-size:9.5px;fill:#3fa34d"'));
            };
            cache(16, 'Your ARP cache', ar.cache);
            cache(354, t ? t.n + '\'s ARP cache' : 'Their ARP cache', t ? (ar.theirs[t.k] || {}) : {});
            const msg = !t ? 'Click the router, file server or TV.' : ph === 1 ? `Broadcast: "Who has ${t.ip}? Tell 192.168.1.10"` : ph === 2 ? `${t.n} replies, unicast: "${t.ip} is at ${t.mac}". It also caches you.` : ph === 3 ? (ar.hit ? `Cache hit: no ARP needed, the packet goes straight to ${t.mac}.` : `Now the real packet can be framed and sent to ${t.mac}.`) : '';
            s += R(16, 428, 658, 32, 'alt', 8) + T(345, 449, esc(msg), 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          const run = k => {
            clearTimeout(tm); ar.tgt = k; const t = lan(k);
            const step = (ph, log) => { ar.ph = ph; t0 = performance.now(); if (log) ar.log.push(log); ar.log = ar.log.slice(-6); api.refresh(); };
            if (ar.cache[t.ip]) { ar.hit = true; step(3, `IP 192.168.1.10 > ${t.ip}: ICMP echo request   # dst MAC ${t.mac}`); return; }
            ar.hit = false;
            step(1, `ARP, Request who-has ${t.ip} tell 192.168.1.10, length 28`);
            tm = setTimeout(() => { ar.cache[t.ip] = t.mac; ar.theirs[k] = { '192.168.1.10': lan('me').mac }; step(2, `ARP, Reply ${t.ip} is-at ${t.mac}, length 28`);
              tm = setTimeout(() => step(3, `IP 192.168.1.10 > ${t.ip}: ICMP echo request`), 1000); }, 1000);
          };
          onId(api, id => { if (id === 'me') { api.toast('That\'s you. Pick another device.'); return; } run(id); });
          const o = over(api, `<button class="sbtn" data-a="flush">Flush my cache</button>`);
          onBtn(o, () => { ar.cache = {}; ar.theirs = {}; ar.tgt = null; ar.ph = 0; api.refresh(); });
          api.onLeave(() => clearTimeout(tm));
          anim(api, draw);
        },
        code: st => { const c = Object.entries(st.arp.cache); return code('tcpdump -n arp, then ip neigh', ['$ sudo tcpdump -n -i eth0 arp or icmp', ...(st.arp.log.length ? st.arp.log : ['# (nothing yet)']), '$ ip neigh', ...(c.length ? c.map(([ip, m]) => `${ip} dev eth0 lladdr ${m} REACHABLE`) : ['# (empty)'])], [st.arp.log.length], 'sh'); },
        panel: st => ({ title: 'ARP', rows: [{ k: 'Request', sub: 'to ff:ff:ff:ff:ff:ff', v: 'broadcast' }, { k: 'Reply', sub: 'to the asker only', v: 'unicast' }, { k: 'Message size', v: '28 bytes' }, { k: 'Entries cached', v: Object.keys(st.arp.cache).length, hl: true }], foot: 'Linux marks an entry <b>STALE</b> after tens of seconds unused and re-checks it before trusting it again. For a host on another network, you ARP for the <b>router</b> instead (see ' + nl('ip', 'IP & Subnets') + ').' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Broadcast domains and VLANs', tag: 'Play',
        body: `<p>A broadcast reaches every port of every connected switch: one <b>broadcast domain</b>. Big domains drown in ARP chatter. A <b>VLAN</b> splits one physical switch into several virtual ones. Between switches, a <b>trunk</b> link carries all VLANs, with a 4-byte <b>802.1Q tag</b> naming each frame's VLAN.</p>
               <p>Click a coloured port tag to change its VLAN. Click a PC to broadcast.</p>`,
        note: ['Real use', 'Offices put phones, guests and staff on separate VLANs; a router or firewall decides what may cross between them. 12 bits of VLAN ID give 4094 usable VLANs.'],
        scene(api) {
          const st = api.st, vl = st.vl;
          const draw = now => {
            let s = '';
            const f = vl.src ? clamp((now - vl.t0) / 1600, 0, 1) : 1, src = vl.src ? VH.find(h => h.k === vl.src) : null, vid = src ? vl.v[src.k] : 0;
            const SWX = [180, 510];
            SWX.forEach((x, i) => s += R(x - 120, 60, 240, 60, 'alt', 12) + T(x, 88, 'Switch ' + (i + 1), 'na-b') + T(x, 106, 'access ports + 1 trunk', 'na-s'));
            s += L(300, 90, 390, 90, src && f > 0.3 && f < 0.7 ? 'live' : 'fat') + T(345, 76, 'trunk', 'na-s');
            if (src && f > 0.3 && f < 0.7) { const x = 300 + 90 * (f - 0.3) / 0.4; s += R(x - 30, 128, 60, 22, 'c' + VCOL[vid], 5) + T(x, 143, 'tag ' + vid, 'na-w', 'middle', 'style="font-size:10.5px"'); }
            VH.forEach((h, i) => {
              const v = vl.v[h.k], swx = SWX[h.sw], reach = src && h.k !== src.k && v === vid, otherSw = src && h.sw !== src.sw;
              const arrive = src ? (otherSw ? (f - 0.7) / 0.3 : (f - 0.3) / 0.3) : 0;
              s += L(swx + (h.x - swx) * 0.3, 120, h.x, 270, src && (h.k === src.k || (reach && arrive > 0)) ? 'on' : '');
              s += `<g data-id="t:${h.k}">` + R(h.x - 28, 180, 56, 24, 'c' + VCOL[v], 6) + T(h.x, 196, 'VLAN ' + v, 'na-w', 'middle', 'style="font-size:10px"') + '</g>';
              const got = reach && arrive >= 1, miss = src && h.k !== src.k && v !== vid && f >= 1;
              s += `<g data-id="h:${h.k}">` + R(h.x - 42, 270, 84, 54, h.k === vl.src ? 'on' : got ? 'goodsoft' : '', 10) + T(h.x, 293, 'PC ' + (i + 1), 'na-b') + T(h.x, 311, got ? 'got it' : miss ? 'never sees it' : '', 'na-s', 'middle', miss ? 'style="fill:var(--ink3)"' : 'style="fill:#3fa34d"') + '</g>';
              if (src && reach && arrive > 0 && arrive < 1) { const y = 120 + 150 * ease(arrive), x = swx + (h.x - swx) * (0.3 + 0.7 * ease(arrive)); s += R(x - 12, y - 8, 24, 16, 'hot', 4); }
            });
            if (src && f < 0.3) { const y = 270 - 150 * ease(f / 0.3); s += R(src.x - 12, y - 8, 24, 16, 'hot', 4); }
            // tag anatomy
            s += R(16, 346, 658, 62, 'alt', 10) + T(30, 366, 'Frame on the trunk:', 'na-s', 'start');
            const TF = [['Dst MAC', 90, 'c0'], ['Src MAC', 90, 'c0'], ['802.1Q: 0x8100 | PCP | DEI | VID ' + (vid || 10), 250, 'c' + VCOL[vid || 10]], ['Type', 60, 'c0'], ['Payload …', 110, 'c1']];
            let x = 30; TF.forEach(([n, w, c]) => { s += R(x, 374, w - 3, 26, c, 5) + T(x + w / 2, 391, n, 'na-w', 'middle', 'style="font-size:10.5px"'); x += w; });
            const n10 = VH.filter(h => vl.v[h.k] === 10).length;
            s += R(16, 418, 658, 36, 'alt', 8) + T(345, 441, src ? `Broadcast in VLAN ${vid}: reached ${VH.filter(h => h.k !== src.k && vl.v[h.k] === vid).length} of 5 other PCs. Tags are removed before access ports.` : `VLAN 10 has ${n10} PCs, VLAN 20 has ${6 - n10}. Two broadcast domains on the same cables.`, 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => {
            const [kind, k] = id.split(':');
            if (kind === 't') { vl.v[k] = vl.v[k] === 10 ? 20 : 10; vl.src = null; }
            else { vl.src = k; vl.t0 = performance.now(); }
            api.refresh();
          });
          anim(api, draw);
        },
        code: st => { const p = VH.findIndex(h => h.k === (st.vl.src || 'h1')); return code('Configuring it (Cisco IOS style, then Linux)', ['interface GigabitEthernet0/' + (p + 1), ' switchport mode access', ' switchport access vlan ' + st.vl.v[VH[p].k], 'interface GigabitEthernet0/24', ' switchport mode trunk   # tagged', '$ sudo ip link add link eth0 name eth0.10 type vlan id 10'], [2], 'sh'); },
        panel: st => ({ title: '802.1Q tag (4 bytes)', rows: [{ k: 'TPID', sub: 'says "tagged"', v: '0x8100' }, { k: 'PCP', sub: 'priority, 3 bits', v: '0–7' }, { k: 'DEI', sub: 'drop eligible, 1 bit', v: '0/1' }, { k: 'VID', sub: '12 bits', v: '1–4094', hl: true }], foot: 'PCs on different VLANs can still talk, but only through a <b>router</b> (layer 3), where traffic can be filtered.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Loops, storms and spanning tree', tag: 'Deep dive',
        body: `<p>Engineers add spare links for redundancy, but Ethernet frames have <b>no TTL</b>. One broadcast in a loop is flooded around forever and multiplies: a <b>broadcast storm</b> that can freeze a network in seconds. The <b>Spanning Tree Protocol</b> elects a <b>root</b> switch and <b>blocks</b> just enough ports to leave a loop-free tree.</p>
               <p>Send a broadcast with STP off, then on. Click a switch to make it the root.</p>`,
        note: ['History', 'Radia Perlman invented spanning tree at DEC in 1985 (and wrote a poem, "Algorhyme", about it). Today\'s networks run the faster Rapid STP (802.1w), which reconverges in about a second instead of 30–50.'],
        scene(api) {
          const st = api.st, sp = st.stp; let tm = null, frames = [];
          const draw = () => {
            const tree = spanningTree(st);
            let s = '';
            SLINKS.forEach(([a, b]) => {
              const [x1, y1] = SWS[a], [x2, y2] = SWS[b], blocked = sp.on && (tree.role[a + '>' + b] === 'B' || tree.role[b + '>' + a] === 'B');
              const load = frames.filter(fm => (fm[0] === a && fm[1] === b) || (fm[0] === b && fm[1] === a)).length;
              s += L(x1, y1, x2, y2, blocked ? 'dash' : load > 3 ? 'bad fat' : load ? 'on' : '');
              if (load) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; s += R(mx - 24, my - 11, 48, 22, load > 3 ? 'bad' : 'hot', 11) + T(mx, my + 4, load > 999 ? '999+' : load, 'na-w', 'middle', 'style="font-size:11px"'); }
              if (sp.on) [[a, b], [b, a]].forEach(([u, v]) => {
                const r = tree.role[u + '>' + v], [ux, uy] = SWS[u], [vx, vy] = SWS[v], d = Math.hypot(vx - ux, vy - uy), px = ux + (vx - ux) * 66 / d, py = uy + (vy - uy) * 66 / d;
                s += R(px - 11, py - 10, 22, 20, r === 'B' ? 'bad' : r === 'R' ? 'full' : 'good', 5) + T(px, py + 4, r, 'na-w', 'middle', 'style="font-size:11px"');
              });
            });
            Object.entries(SWS).forEach(([k, [x, y]]) => {
              const root = sp.on && tree.root === k;
              s += `<g data-id="${k}">` + R(x - 58, y - 30, 116, 60, root ? 'on' : 'alt', 10) + T(x, y - 8, k + (root ? ' (root)' : ''), 'na-b', 'middle', 'style="font-size:13px"') + T(x, y + 8, 'prio ' + sp.prio[k], 'na-s') + T(x, y + 22, 'MAC …' + SMAC[k].slice(12), 'na-s', 'middle', 'style="font-size:10px"') + '</g>';
            });
            s += R(80, 372, 90, 34, 'acc', 8) + T(125, 394, 'host', 'na-b') + L(150, 330, 125, 372, '');
            const storm = sp.copies > 200;
            s += R(16, 418, 658, 40, storm ? 'badsoft' : sp.tick >= 0 && !frames.length ? 'goodsoft' : 'alt', 10);
            s += T(345, 443, esc(sp.tick < 0 ? (sp.on ? `STP on: root ${tree.root}. R = root port, D = designated, B = blocked. Now send a broadcast.` : 'STP off. Five links, two loops. Send a broadcast from the host.') : frames.length ? `Tick ${sp.tick}: ${frames.length} copies in flight, ${fmt(sp.total)} frames forwarded so far${storm ? ' — STORM: links saturated' : ''}` : `Done in ${sp.tick} ticks: every switch got the broadcast exactly once (${sp.total} forwards).`), 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          const tickF = () => {
            const tree = spanningTree(st), next = [];
            const fwd = (sw, from) => SLINKS.forEach(([a, b]) => { const v = a === sw ? b : b === sw ? a : null; if (!v || v === from) return; if (sp.on && (tree.role[sw + '>' + v] === 'B' || tree.role[v + '>' + sw] === 'B')) return; next.push([sw, v]); });
            if (sp.tick === 0) fwd('S3', null);
            else frames.forEach(([u, v]) => fwd(v, u));
            sp.total += next.length;
            frames = next.length > 5000 ? next.slice(0, 5000) : next; sp.tick++; sp.copies = frames.length;
            if (!frames.length || sp.tick > 14) { clearInterval(tm); if (sp.copies > 200) api.toast('Broadcast storm: copies doubled every hop and never die'); }
            draw(); api.refresh();
          };
          const start = () => { clearInterval(tm); frames = []; sp.tick = 0; sp.total = 0; sp.copies = 0; tickF(); tm = setInterval(tickF, 700); };
          onId(api, id => { Object.keys(sp.prio).forEach(k => sp.prio[k] = 32768); sp.prio[id] = 4096; if (!sp.on) { sp.on = true; o.querySelector('[data-a=stp]').textContent = 'STP: on'; o.querySelector('[data-a=stp]').classList.add('pri'); } clearInterval(tm); frames = []; sp.tick = -1; draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn ${sp.on ? 'pri' : ''}" data-a="stp">STP: ${sp.on ? 'on' : 'off'}</button><button class="sbtn pri" data-a="go">Send broadcast ▶</button><button class="sbtn" data-a="reset">Reset priorities</button>`);
          onBtn(o, b => {
            if (b.dataset.a === 'stp') { sp.on = !sp.on; b.textContent = 'STP: ' + (sp.on ? 'on' : 'off'); b.classList.toggle('pri', sp.on); clearInterval(tm); frames = []; sp.tick = -1; }
            if (b.dataset.a === 'go') start();
            if (b.dataset.a === 'reset') { Object.keys(sp.prio).forEach(k => sp.prio[k] = 32768); clearInterval(tm); frames = []; sp.tick = -1; }
            draw(); api.refresh();
          });
          api.onLeave(() => clearInterval(tm));
          draw();
        },
        code: st => { const t = spanningTree(st); return code('Spanning tree, as the switches compute it', ['# 1. lowest (priority, MAC) wins', `root = min(sw, key=lambda s: (s.prio, s.mac))  # ${t.root}`, '# 2. each switch: cheapest port toward root', '#    (cost 4 per 1G link; tie: lower ID)', '# 3. per link: end nearer root = designated', '# 4. neither root nor designated: BLOCKED', ...Object.keys(SWS).filter(s => s !== t.root).map(s => `#    ${s}: root port toward ${t.rp[s]}, path cost ${t.cost[s]}`)], [1], 'py'); },
        panel: st => { const t = spanningTree(st), nb = Object.values(t.role).filter(r => r === 'B').length; return { title: st.stp.on ? 'Spanning tree' : 'No loop protection', rows: [{ k: 'Root bridge', v: st.stp.on ? t.root : '–', hl: st.stp.on }, { k: 'Blocked ports', v: st.stp.on ? nb : 0 }, { k: 'Copies in flight', v: st.stp.copies, hl: !st.stp.on }, { k: 'Frames forwarded', v: fmt(st.stp.total) }], foot: 'Real networks pin the root with a low priority (often 4096 on a core switch) instead of leaving it to whichever MAC is lowest. If a link fails, a blocked port wakes up.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'ARP spoofing, and the defences', tag: 'Deep dive',
        body: `<p>ARP has <b>no authentication</b>: hosts believe any reply, even one they never asked for. An attacker on the same link can claim "192.168.1.1 is at <i>my</i> MAC", so the victim's traffic to the internet flows through the attacker: a <b>man in the middle</b>. Knowing how it works is how networks defend against it.</p>`,
        note: ['Layered defence', 'Switches with <b>Dynamic ARP Inspection</b> check ARP against the DHCP lease table and drop lies. And <b>TLS</b> means an attacker in the middle still sees only encrypted HTTPS traffic.'],
        scene(api) {
          const st = api.st, sp = st.sp; let t0 = performance.now(), tm = null, flash = null;
          const POS = { v: [110, 270], g: [580, 270], a: [345, 370], s: [345, 150] };
          const draw = now => {
            let s = '';
            const f = ((now - t0) / 1600) % 1;
            s += R(255, 120, 180, 60, sp.dai ? 'acc' : 'alt', 12) + T(345, 146, 'Switch', 'na-b') + T(345, 164, sp.dai ? 'ARP inspection ON' : 'no ARP checks', 'na-s');
            [['v', 'Victim', '192.168.1.20', '3c:22:fb:9a:41:0c'], ['g', 'Router', '192.168.1.1', 'a4:91:b1:2c:07:e3'], ['a', 'Attacker', '192.168.1.66', 'de:ad:be:ef:66:01']].forEach(([k, n, ip, m]) => {
              const [x, y] = POS[k];
              s += L(x, y, 345, 150, '');
              s += R(x - 80, y - 32, 160, 64, k === 'a' ? 'badsoft' : k === 'v' && sp.poisoned ? 'on' : '', 10) + T(x, y - 10, n, 'na-b') + T(x, y + 8, ip, 'na-m') + T(x, y + 24, m, 'na-s', 'middle', 'style="font-size:10px"');
            });
            // traffic path
            const path = sp.poisoned ? [POS.v, POS.s, POS.a, POS.s, POS.g] : [POS.v, POS.s, POS.g];
            const segs = path.length - 1, k = Math.min(segs - 1, Math.floor(f * segs)), e = f * segs - k;
            const [x1, y1] = path[k], [x2, y2] = path[k + 1];
            s += R(x1 + (x2 - x1) * e - 24, y1 + (y2 - y1) * e - 9, 48, 18, sp.poisoned ? 'bad' : 'good', 4) + T(x1 + (x2 - x1) * e, y1 + (y2 - y1) * e + 4, 'HTTPS', 'na-w', 'middle', 'style="font-size:9.5px"');
            if (flash && now - flash.t < 1400) { const q = (now - flash.t) / 1400, [ax, ay] = POS.a; const yy = ay - (ay - 150) * Math.min(1, q * 1.6); s += R(ax - 70, yy - 11, 140, 22, flash.ok ? 'hot' : 'bad', 5) + T(ax, yy + 4, flash.ok ? '.1 is-at de:ad:…' : 'DROPPED by switch', 'na-w', 'middle', 'style="font-size:10.5px"'); }
            // victim cache
            s += R(16, 26, 228, 76, 'alt', 10) + T(28, 46, 'Victim\'s ARP cache', 'na-b', 'start', 'style="font-size:12.5px"') + T(28, 68, '192.168.1.1', 'na-m', 'start', 'style="font-size:11px"') + T(28, 88, sp.poisoned ? 'de:ad:be:ef:66:01  ✗ poisoned' : 'a4:91:b1:2c:07:e3  ✓', 'na-m', 'start', 'style="font-size:11px;fill:' + (sp.poisoned ? 'var(--bad)' : '#3fa34d') + '"');
            if (sp.dai) s += R(446, 26, 228, 76, 'goodsoft', 10) + T(458, 46, 'DHCP snooping table', 'na-b', 'start', 'style="font-size:12.5px"') + T(458, 68, '.1  → a4:91:…  port 1', 'na-m', 'start', 'style="font-size:11px"') + T(458, 88, '.20 → 3c:22:…  port 2', 'na-m', 'start', 'style="font-size:11px"');
            const msg = sp.poisoned ? 'Poisoned: the victim frames its internet traffic to the attacker, who forwards it on. It still works, so nobody notices.' : sp.dai ? 'The switch compares every ARP reply with its DHCP bindings and drops lies.' : 'Normal: the victim sends internet traffic straight to the router\'s MAC.';
            s += R(16, 426, 658, 34, sp.poisoned ? 'badsoft' : sp.dai ? 'goodsoft' : 'alt', 8) + T(345, 448, esc(msg), 'na-m', 'middle', 'style="font-size:11px"');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, `<button class="sbtn pri" data-a="atk">Attacker: forge ARP replies</button><button class="sbtn ${sp.dai ? 'pri' : ''}" data-a="dai">ARP inspection: ${sp.dai ? 'on' : 'off'}</button><button class="sbtn" data-a="heal">Clear cache</button>`);
          onBtn(o, b => {
            if (b.dataset.a === 'atk') { flash = { t: performance.now(), ok: !sp.dai }; if (sp.dai) { sp.blocked++; api.toast('Switch: ARP claims 192.168.1.1 but the binding says port 1. Dropped and logged.'); } else { setTimeout(() => { sp.poisoned = true; api.refresh(); }, 900); } }
            if (b.dataset.a === 'dai') { sp.dai = !sp.dai; b.textContent = 'ARP inspection: ' + (sp.dai ? 'on' : 'off'); b.classList.toggle('pri', sp.dai); }
            if (b.dataset.a === 'heal') sp.poisoned = false;
            api.refresh();
          });
          anim(api, draw);
        },
        code: st => code(st.sp.dai ? 'The switch-side defence (Cisco IOS)' : 'Spotting it from a host', st.sp.dai ? ['ip dhcp snooping', 'ip dhcp snooping vlan 10', 'ip arp inspection vlan 10', 'interface GigabitEthernet0/1', ' ip dhcp snooping trust        # uplink to the real router', `%SW_DAI-4-DHCP_SNOOPING_DENY: ${st.sp.blocked} Invalid ARPs (Res) on Gi0/3`] : ['$ ip neigh', `192.168.1.1 dev eth0 lladdr ${st.sp.poisoned ? 'de:ad:be:ef:66:01' : 'a4:91:b1:2c:07:e3'} REACHABLE`, '192.168.1.66 dev eth0 lladdr de:ad:be:ef:66:01 STALE', st.sp.poisoned ? '# two IPs, one MAC: a classic warning sign' : '# all normal', '$ journalctl -u arpwatch', st.sp.poisoned ? 'arpwatch: changed ethernet address 192.168.1.1 de:ad:be:ef:66:01 (a4:91:b1:2c:07:e3)' : '# quiet'], st.sp.dai ? [2] : [1], 'sh'),
        panel: st => ({ title: 'Status', rows: [{ k: 'Victim\'s gateway entry', v: st.sp.poisoned ? 'attacker' : 'real router', hl: st.sp.poisoned }, { k: 'ARP inspection', v: st.sp.dai ? 'on' : 'off' }, { k: 'Forged replies dropped', v: st.sp.blocked }], foot: 'Other defences: static ARP entries for critical hosts, port security limiting MACs per port, and keeping untrusted devices on their own VLAN. IPv6 has the same weakness in Neighbor Discovery; its answer is RA Guard and SEND (rarely deployed).' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Frames carry MAC addresses and a CRC; switches learn where MACs live and flood the unknown; ARP turns an IP into a MAC; VLANs carve up broadcast domains; spanning tree keeps loops from melting the network. Next: the same ideas, over <b>radio</b>.</p>`,
        quiz: [
          { q: 'A switch has just been powered on. PC A sends a frame to PC B. What happens?', o: ['It drops the frame', 'It floods the frame to all other ports and learns A\'s port', 'It sends an ARP request', 'It sends it only to B'], a: 1, why: 'The table is empty, so B is unknown: flood. It learns from the source address, so it now knows where A is.' },
          { q: 'Why is a loop so much worse at layer 2 than at layer 3?', o: ['Switches are slower than routers', 'Ethernet frames have no TTL, so looping broadcasts are never discarded and multiply', 'MAC addresses are longer', 'VLAN tags get lost'], a: 1, why: 'IP has a TTL that kills looping packets; Ethernet frames don\'t, which is why spanning tree exists.' },
          { q: 'Your laptop wants to send to 192.168.1.20 on its own subnet but has no ARP entry. What goes on the wire first?', o: ['A DNS query', 'An ARP request broadcast to ff:ff:ff:ff:ff:ff', 'A TCP SYN to the router', 'A frame to the router\'s MAC'], a: 1, why: 'It needs 192.168.1.20\'s MAC before it can build the frame, so it broadcasts "who has 192.168.1.20?".' },
        ],
        scene(api) { recap(api, [['spoof', 'ARP SPOOFING', 'unauthenticated; DAI + TLS defend'], ['stp', 'SPANNING TREE', 'root, root ports, block the loop'], ['vlan', 'VLANs', '802.1Q tag, separate broadcast domains'], ['arp', 'ARP', 'who-has IP? → is-at MAC'], ['sw', 'SWITCH', 'learn source, forward or flood'], ['fr', 'FRAME', 'dst, src, type, payload, CRC-32'], ['mac', 'MAC', '48 bits, OUI + serial']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'MAC address', sub: '48 bits, local link only', v: 'L2' }, { k: 'Frame', sub: '64–1518 bytes', v: 'CRC-32' }, { k: 'Switch', sub: 'MAC table', v: 'learn' }, { k: 'ARP', sub: 'IP → MAC', v: '0x0806' }, { k: 'STP', sub: 'loop-free tree', v: 'block' }], foot: 'Next: ' + nl('wifi', 'Wi-Fi & Wireless') + '.' }),
      },
    ],
  });
})();
