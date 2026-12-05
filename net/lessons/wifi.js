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
// Networks course · Wi-Fi & Wireless
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, nl, onHover, slider, recap } = window.NETA;
  const W = 690;

  // ---------- step 1: bands ----------
  const BANDS = {
    '2.4': { f: 2.437, ch: '3 (channels 1, 6, 11)', w: 'Wi-Fi 4 onward', wall: 'best', span: '2.400–2.4835 GHz (83.5 MHz)', range: 1 },
    '5': { f: 5.5, ch: 'about 25 (varies by country)', w: 'Wi-Fi 5 onward', wall: 'medium', span: '≈5.15–5.85 GHz, in pieces', range: 0.62 },
    '6': { f: 6.5, ch: 'up to 59 (US rules)', w: 'Wi-Fi 6E / 7 only', wall: 'weakest', span: '5.925–7.125 GHz (1200 MHz, US)', range: 0.52 },
  };
  const lam = f => 0.2998 / f; // metres, f in GHz
  const fspl1 = f => 20 * Math.log10(4 * Math.PI / lam(f));

  // ---------- step 2: 2.4 GHz channels ----------
  const cf = n => 2407 + 5 * n;
  const NEIGH = [{ n: 'Cafe', ch: 1, s: -58 }, { n: 'Flat 2B', ch: 6, s: -66 }, { n: 'Printer', ch: 3, s: -72 }, { n: 'Office', ch: 11, s: -80 }, { n: 'Flat 3A', ch: 6, s: -74 }];
  function chanReport(my) {
    const co = [], adj = []; let noiseMw = 0;
    NEIGH.forEach(nb => { const d = Math.abs(cf(nb.ch) - cf(my)); if (d === 0) co.push(nb); else if (d < 20) { const ov = 1 - d / 20; adj.push(Object.assign({ ov }, nb)); noiseMw += Math.pow(10, nb.s / 10) * ov; } });
    const noise = noiseMw ? 10 * Math.log10(noiseMw + Math.pow(10, -9.5)) : -95;
    return { co, adj, noise };
  }

  // ---------- step 3: dBm and rate adaptation ----------
  const MCS = [
    ['BPSK 1/2', 2, 5, 29.3, 6.5], ['QPSK 1/2', 4, 8, 58.5, 13], ['QPSK 3/4', 4, 11, 87.8, 19.5], ['16-QAM 1/2', 16, 14, 117, 26], ['16-QAM 3/4', 16, 18, 175.5, 39],
    ['64-QAM 2/3', 64, 22, 234, 52], ['64-QAM 3/4', 64, 24, 263.3, 58.5], ['64-QAM 5/6', 64, 26, 292.5, 65], ['256-QAM 3/4', 256, 30, 351, null], ['256-QAM 5/6', 256, 32, 390, null],
  ]; // [name, points, min SNR dB (illustrative), Mbit/s VHT80 1SS, Mbit/s HT20 1SS]
  function link(st) {
    const g = st.sig, f = g.band === '5' ? 5.5 : 2.437, wl = g.band === '5' ? 6 : 4;
    const rssi = 20 - fspl1(f) - 30 * Math.log10(Math.max(1, g.d)) - g.walls * wl;
    const snr = rssi + 95; let m = -1;
    MCS.forEach((x, i) => { if (snr >= x[2] && (g.band === '5' || x[4])) m = i; });
    return { rssi, snr, m, rate: m < 0 ? 0 : g.band === '5' ? MCS[m][3] : MCS[m][4] };
  }

  // ---------- step 4: CSMA/CA ----------
  function csmaInit(n, seed) {
    const r = rng(seed);
    return { r, t: 0, busy: 0, busyKind: null, who: [], sta: Array.from({ length: n }, () => ({ cw: 15, bo: Math.floor(r() * 16), ok: 0, col: 0 })), hist: [], ok: 0, col: 0, idle: 0 };
  }
  function csmaStep(s) {
    // one 9 µs slot
    if (s.busy > 0) { s.busy--; s.hist.push({ k: s.busyKind, who: s.who.slice(), bo: s.sta.map(x => x.bo) }); if (s.busy === 0) s.difs = 2; return; }
    if (s.difs > 0) { s.difs--; s.hist.push({ k: 'difs', who: [], bo: s.sta.map(x => x.bo) }); return; }
    const ready = s.sta.map((x, i) => x.bo === 0 ? i : -1).filter(i => i >= 0);
    if (ready.length) {
      const ok = ready.length === 1;
      s.who = ready; s.busyKind = ok ? 'tx' : 'col'; s.busy = ok ? 6 : 5;
      ready.forEach(i => { const x = s.sta[i]; if (ok) { x.ok++; s.ok++; x.cw = 15; } else { x.col++; x.cw = Math.min(1023, x.cw * 2 + 1); } x.bo = Math.floor(s.r() * (x.cw + 1)); });
      if (!ok) s.col++;
      s.hist.push({ k: s.busyKind, who: ready.slice(), bo: s.sta.map(x => x.bo), first: true }); s.busy--;
      return;
    }
    s.sta.forEach(x => x.bo--); s.idle++;
    s.hist.push({ k: 'idle', who: [], bo: s.sta.map(x => x.bo) });
  }

  // ---------- step 5: hidden node ----------
  const HN = {
    off: [
      ['A hears nothing, sends a long DATA frame to the AP.', [['A', 'data', 0]]],
      ['C can\'t hear A (out of range), senses "idle", and sends too.', [['A', 'data', 0], ['C', 'data', 0]]],
      ['Both signals hit the AP at once: collision. Neither frame survives.', [['A', 'data', 1], ['C', 'data', 1]]],
      ['No ACK comes back. Both wait a random backoff and retry: airtime wasted.', []],
    ],
    on: [
      ['A sends a tiny RTS: "I need the air for 300 µs".', [['A', 'rts', 0]]],
      ['The AP answers CTS, heard by EVERYONE in its range, including C.', [['AP', 'cts', 0]]],
      ['C sets its NAV timer: stay quiet for 300 µs. A sends DATA safely.', [['A', 'data', 0]]],
      ['The AP ACKs. C\'s NAV expires, and now it may contend for the air.', [['AP', 'ack', 0]]],
    ],
  };
  const HPOS = { A: [120, 220], AP: [345, 220], C: [570, 220] };

  // ---------- step 6: joining ----------
  const JOIN = {
    wpa2: [
      ['AP', 'Beacon: SSID "HomeNet", WPA2-PSK, CCMP', 'about 10 beacons a second announce the network'],
      ['STA', 'Probe Request', 'the laptop can also ask actively'],
      ['AP', 'Probe Response', ''],
      ['STA', 'Authentication (Open System)', 'a leftover formality: always succeeds'],
      ['AP', 'Authentication: success', ''],
      ['STA', 'Association Request', 'capabilities: rates, Wi-Fi 6, security'],
      ['AP', 'Association Response: AID 1', 'joined, but no data allowed yet'],
      ['AP', 'EAPOL 1/4: ANonce', 'random number from the AP'],
      ['STA', 'EAPOL 2/4: SNonce + MIC', 'laptop now derives the session key PTK'],
      ['AP', 'EAPOL 3/4: GTK (encrypted) + MIC', 'AP proves it knows the PMK too; sends the group key'],
      ['STA', 'EAPOL 4/4: ACK', 'keys installed: encrypted data may flow'],
    ],
  };
  JOIN.wpa3 = JOIN.wpa2.slice(0, 3).concat([
    ['STA', 'SAE Commit', 'a Diffie-Hellman-style exchange tied to the password'],
    ['AP', 'SAE Commit', ''],
    ['STA', 'SAE Confirm', 'each side proves it used the same password'],
    ['AP', 'SAE Confirm', 'PMK agreed; a recording reveals nothing to guess against'],
  ], JOIN.wpa2.slice(5));

  // ---------- step 7: OFDMA ----------
  const CL = [['Phone', 300], ['Sensor', 120], ['Laptop', 1500], ['Watch', 200]];
  const RATE = 600; // Mbit/s full 80 MHz channel (illustrative)
  const OVH = 60; // µs per transmission: contention + preamble + ACK (illustrative)
  function airtime(mode) {
    const pay = CL.map(c => c[1] * 8 / RATE); // µs on full channel
    if (mode === 'seq') { let t = 0; return { blocks: pay.map((p, i) => { const b = { i, t0: t + OVH, t1: t + OVH + p, f0: 0, f1: 1 }; t += OVH + p; return b; }), total: t, ovh: OVH * 4 }; }
    if (mode === 'ofdma') { const b = pay.map((p, i) => ({ i, t0: OVH, t1: OVH + p * 4, f0: i / 4, f1: (i + 1) / 4 })); return { blocks: b, total: OVH + Math.max(...pay) * 4, ovh: OVH }; }
    const b = pay.map((p, i) => ({ i, t0: OVH, t1: OVH + p, f0: 0, f1: 1, layer: i })); return { blocks: b, total: OVH + Math.max(...pay), ovh: OVH };
  }

  Course.register({
    id: 'wifi',
    state: () => ({
      band: '2.4',
      ch: { my: 3 },
      sig: { d: 15, walls: 2, band: '5' },
      cs: { n: 3, run: true },
      hn: { mode: 'off', i: 0 },
      jn: { sec: 'wpa2', i: 0 },
      of: { mode: 'seq' },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Radio waves and bands', tag: 'Concept',
        body: `<p>Wi-Fi is Ethernet's cousin over <b>radio</b>. It uses three <b>bands</b>: <b>2.4 GHz</b>, <b>5 GHz</b> and <b>6 GHz</b>. Higher frequency means shorter waves, more room for wide channels, but weaker reach through walls.</p>
               <p>Switch bands and watch the wave and the coverage.</p>`,
        note: ['Same frame idea', 'Wi-Fi (IEEE 802.11) frames carry the same 48-bit MAC addresses as Ethernet, so the access point can bridge them straight onto your wired network. See ' + nl('ethernet', 'Ethernet') + '.'],
        scene(api) {
          const st = api.st; let t0 = performance.now();
          const draw = now => {
            const b = BANDS[st.band], l = lam(b.f), t = (now - t0) / 1000;
            let s = '';
            s += R(20, 30, 650, 160, 'alt', 12) + T(36, 54, 'One wavelength (all three bands drawn to the same scale)', 'na-s', 'start');
            // wave: wavelength l metres → px = l*1000 (mm)
            const wl = l * 1000 * 1.6; let d = '';
            for (let x = 0; x <= 600; x += 3) { const y = 115 - 45 * Math.sin(2 * Math.PI * (x / wl) - t * 6); d += (x ? 'L' : 'M') + (40 + x) + ',' + y.toFixed(1); }
            s += P(d, 'acc fat', 'style="stroke-width:3"');
            s += L(40, 172, 40 + wl, 172, 'on') + L(40, 166, 40, 178, 'on') + L(40 + wl, 166, 40 + wl, 178, 'on') + T(40 + wl / 2, 186, (l * 100).toFixed(1) + ' cm', 'na-b', 'middle', 'style="font-size:12px"');
            // coverage map
            s += R(20, 206, 650, 200, 'alt', 12);
            s += T(36, 228, 'Coverage through the walls of a house (illustrative)', 'na-s', 'start');
            const ax = 120, ay = 312;
            ['2.4', '5', '6'].forEach((k, i) => { const r = 250 * BANDS[k].range, on = k === st.band; s += `<circle cx="${ax}" cy="${ay}" r="${r}" style="fill:${on ? 'color-mix(in srgb,var(--accent) 16%,transparent)' : 'none'};stroke:${on ? 'var(--accent)' : 'var(--ink3)'};stroke-width:${on ? 2.5 : 1};stroke-dasharray:${on ? 'none' : '4 4'}" clip-path="url(#wf-clip)"/>`; });
            s = s.replace('<circle', `<defs><clipPath id="wf-clip"><rect x="22" y="236" width="646" height="168" rx="10"/></clipPath></defs><circle`);
            [260, 400, 530].forEach(x => s += R(x, 238, 7, 164, 'grey', 2));
            s += R(ax - 26, ay - 14, 52, 28, 'full', 8) + T(ax, ay + 5, 'AP', 'na-wb', 'middle', 'style="font-size:12px"');
            const edge = ax + 250 * b.range; s += T(Math.min(edge, 640), 396, '◄ usable to here', 'na-s', 'end');
            s += T(345, 436, `${st.band} GHz: ${b.span}`, 'na-m');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, ['2.4', '5', '6'].map(k => `<button class="sbtn ${st.band === k ? 'pri' : ''}" data-b="${k}">${k} GHz</button>`).join(''));
          onBtn(o, b => { st.band = b.dataset.b; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); });
          anim(api, draw);
        },
        code: st => code('What your laptop sees (Linux)', ['$ iw dev wlan0 link', 'Connected to a4:91:b1:2c:07:e3 (on wlan0)', '        SSID: HomeNet', `        freq: ${st.band === '2.4' ? '2437 (channel 6)' : st.band === '5' ? '5500 (channel 100)' : '6115 (channel 33)'}`, `        signal: ${st.band === '2.4' ? -52 : st.band === '5' ? -58 : -61} dBm`, `        tx bitrate: ${st.band === '2.4' ? '144.4 MBit/s MCS 15' : st.band === '5' ? '866.7 MBit/s VHT-MCS 9 80MHz' : '1200.9 MBit/s 80MHz HE-MCS 11'}`], [3], 'sh'),
        panel: st => { const b = BANDS[st.band]; return { title: st.band + ' GHz band', rows: [{ k: 'Wavelength', v: (lam(b.f) * 100).toFixed(1) + ' cm', hl: true }, { k: 'Loss in the first metre', sub: 'free space', v: fspl1(b.f).toFixed(1) + ' dB' }, { k: '20 MHz channels', v: b.ch }, { k: 'Needs', v: b.w }, { k: 'Through walls', v: b.wall }], foot: 'Microwave ovens heat food at about 2.45 GHz, right in the 2.4 GHz Wi-Fi band, which is why a running microwave can disturb old Wi-Fi.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Channels and overlap', tag: 'Play',
        body: `<p>A band is cut into <b>channels</b>. In 2.4 GHz, channel centres are only 5 MHz apart but each signal is 20 MHz wide, so neighbours <b>overlap</b>. Sharing the <i>same</i> channel is polite: radios take turns. <b>Partial</b> overlap is worse: the other signal is just noise you can't decode or defer to.</p>
               <p>Pick your channel.</p>`,
        note: ['Rule of thumb', 'In 2.4 GHz, use only channels <b>1, 6 or 11</b> (in most of the world). In 5 and 6 GHz channels don\'t overlap, so the choice is about avoiding busy ones.'],
        scene(api) {
          const st = api.st;
          const X = f => 40 + (f - 2398) * 7.0, base = 318, H = s => clamp((s + 95) / 55, 0.05, 1) * 250;
          const hump = (c, sig, cls, extra = '') => { const x0 = X(c - 10), x1 = X(c + 10), h = H(sig); return `<path class="na-l ${cls}" d="M${x0},${base} C${x0 + 12},${base - h} ${x1 - 12},${base - h} ${x1},${base}" ${extra}/>`; };
          const draw = () => {
            const rep = chanReport(st.ch.my);
            let s = '';
            s += L(30, base, 660, base, 'thin') + T(30, 36, 'x = frequency (MHz) · height = signal strength · click a channel number', 'na-s', 'start');
            for (let n = 1; n <= 13; n++) { const x = X(cf(n)), sel = n === st.ch.my; s += `<g data-id="c${n}">` + R(x - 15, base + 6, 30, 26, sel ? 'full' : [1, 6, 11].includes(n) ? 'acc' : '', 6) + T(x, base + 24, n, sel ? 'na-w' : 'na-m') + '</g>'; }
            [2400, 2420, 2440, 2460, 2480].forEach(f => s += T(X(f), base + 50, f, 'na-s'));
            NEIGH.forEach(nb => {
              const co = rep.co.includes(nb), adj = rep.adj.some(a => a.n === nb.n), c = cf(nb.ch);
              s += hump(c, nb.s, adj ? 'bad' : co ? 'acc' : '', `style="fill:${adj ? 'color-mix(in srgb,var(--bad) 18%,transparent)' : 'color-mix(in srgb,var(--ink3) 12%,transparent)'}"`);
              s += T(X(c), base - H(nb.s) * 0.75 - 6, nb.n + ' ' + nb.s, 'na-s', 'middle', 'style="font-size:10px"');
            });
            s += hump(cf(st.ch.my), -50, 'on', 'style="fill:color-mix(in srgb,var(--on) 22%,transparent);stroke-width:3"') + T(X(cf(st.ch.my)), base - H(-50) * 0.75 - 8, 'YOU', 'na-b', 'middle', 'style="fill:var(--on)"');
            const good = !rep.adj.length;
            s += R(16, 384, 658, 70, good ? 'goodsoft' : 'badsoft', 10);
            s += T(30, 410, esc(rep.co.length ? `Same channel as ${rep.co.map(x => x.n).join(', ')}: you take turns (shared airtime).` : 'No network on exactly your channel.'), 'na-m', 'start', 'style="font-size:11.5px"');
            s += T(30, 434, esc(rep.adj.length ? `Partial overlap with ${rep.adj.map(x => x.n + ' (' + Math.round(x.ov * 100) + '%)').join(', ')}: noise ≈ ${rep.noise.toFixed(0)} dBm.` : 'No partial overlap: the cleanest choice here.'), 'na-m', 'start', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          onId(api, id => { st.ch.my = +id.slice(1); draw(); api.refresh(); const r = chanReport(st.ch.my); if (!r.adj.length) api.toast('Clean channel: no partial overlap'); });
          draw();
        },
        code: st => code('Scanning your neighbours', ['$ nmcli -f SSID,CHAN,SIGNAL dev wifi list', 'SSID      CHAN  SIGNAL', ...NEIGH.map(n => `${n.n.padEnd(9)} ${String(n.ch).padEnd(5)} ${Math.round(clamp(2 * (n.s + 100), 0, 100))}`), '$ # nmcli shows signal as 0–100; iw shows dBm'], [], 'sh'),
        panel: st => { const r = chanReport(st.ch.my); return { title: 'Channel ' + st.ch.my, rows: [{ k: 'Centre', v: cf(st.ch.my) + ' MHz' }, { k: 'Same-channel networks', sub: 'share airtime', v: r.co.length }, { k: 'Overlapping networks', sub: 'add noise', v: r.adj.length, hl: r.adj.length > 0 }, { k: 'Noise from overlap', v: r.noise.toFixed(0) + ' dBm' }], foot: 'Channel 14 (2484 MHz) was only ever allowed in Japan. Wider 40 MHz channels in 2.4 GHz overlap almost everything, so most routers avoid them there.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Signal strength and speed', tag: 'Play',
        body: `<p>Signal power is measured in <b>dBm</b>, a log scale: −30 is right next to the router, −67 is fine for video calls, −85 barely works. Every <b>3 dB</b> lost halves the power. With a strong signal, Wi-Fi packs more bits into each symbol (<b>256-QAM</b>); as noise wins, it steps down to sturdier ones: <b>rate adaptation</b>.</p>`,
        note: ['Illustrative', 'Path loss uses a simple indoor model (exponent 3) and a guessed loss per wall; real walls range from 3 dB (drywall) to 15+ dB (concrete). The rates are real 802.11ac numbers for one stream.'],
        scene(api) {
          const st = api.st, g = st.sig;
          const draw = () => {
            const lk = link(st);
            let s = '';
            // room strip
            const dx = 60 + clamp(g.d, 1, 40) / 40 * 380;
            s += R(20, 30, 470, 110, 'alt', 12);
            s += R(36, 66, 44, 36, 'full', 8) + T(58, 89, 'AP', 'na-wb', 'middle', 'style="font-size:12px"');
            for (let w = 0; w < g.walls; w++) { const x = 90 + (dx - 110) * (w + 1) / (g.walls + 1); s += R(x, 40, 8, 90, 'grey', 2); }
            [1, 2, 3].forEach(k => s += `<path d="M ${80 + k * 12},${84 - k * 9} A ${k * 12},${k * 12} 0 0 1 ${80 + k * 12},${84 + k * 9}" style="fill:none;stroke:var(--accent);stroke-width:2;opacity:${0.9 - k * 0.2}"/>`);
            s += R(dx, 66, 56, 36, lk.m < 0 ? 'bad' : 'acc', 8) + T(dx + 28, 89, 'laptop', lk.m < 0 ? 'na-w' : 'na-t', 'middle', 'style="font-size:11px"');
            s += T(255, 132, g.d + ' m, ' + g.walls + ' wall' + (g.walls === 1 ? '' : 's') + ', ' + g.band + ' GHz', 'na-s');
            // dBm ruler
            const RX = v => 36 + (v + 30) / -65 * 438;
            s += R(20, 152, 470, 66, 'alt', 12);
            [[-30, 'excellent'], [-50, 'great'], [-67, 'video OK'], [-80, 'poor'], [-95, 'noise']].forEach(([v, n]) => s += L(RX(v), 182, RX(v), 190, '') + T(RX(v), 204, v, 'na-s') + T(RX(v), 175, n, 'na-s', 'middle', 'style="font-size:9.5px"'));
            s += L(RX(-30), 186, RX(-95), 186, 'thin');
            const mx = RX(clamp(lk.rssi, -95, -30)); s += `<path d="M${mx - 7},${160} L${mx + 7},${160} L${mx},${170} Z" style="fill:var(--on)"/>`;
            // constellation
            const m = lk.m < 0 ? MCS[0] : MCS[lk.m], pts = m[1], side = Math.round(Math.sqrt(pts)) || 1;
            const cx = 580, cy = 120, sz = 76; s += R(500, 30, 170, 188, 'alt', 12) + T(cx, 50, m[0] + (lk.m < 0 ? ' (failing)' : ''), 'na-s');
            s += L(cx - sz, cy + 6, cx + sz, cy + 6, 'thin') + L(cx, cy + 6 - sz, cx, cy + 6 + sz - 10, 'thin');
            const r = rng(7), noise = Math.pow(10, -lk.snr / 20) * sz * 1.6;
            const grid = pts === 2 ? [[-1, 0], [1, 0]] : (() => { const a = []; for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) a.push([-1 + 2 * (i + 0.5) / side, -1 + 2 * (j + 0.5) / side]); return a; })();
            grid.forEach(([u, v]) => { const px = cx + u * (sz - 12), py = cy + 6 + v * (sz - 16); for (let k = 0; k < (pts > 64 ? 2 : 4); k++) { const gx = (r() + r() + r() - 1.5) * noise, gy = (r() + r() + r() - 1.5) * noise; s += `<circle cx="${(px + gx).toFixed(1)}" cy="${(py + gy).toFixed(1)}" r="1.6" style="fill:var(--ink3)"/>`; } s += `<circle cx="${px}" cy="${py}" r="${pts > 64 ? 1.6 : 2.6}" style="fill:var(--accent)"/>`; });
            // MCS ladder
            s += T(20, 244, 'Rate adaptation ladder (MCS)', 'na-s', 'start');
            MCS.forEach((x, i) => {
              const avail = g.band === '5' || x[4], on = i === lk.m, y = 252 + i * 17;
              s += R(20, y, 650, 15, on ? 'full' : i < lk.m || (lk.m >= 0 && i <= lk.m) ? 'acc' : 'alt', 4);
              s += T(30, y + 11.5, 'MCS ' + i, on ? 'na-w' : 'na-s', 'start', 'style="font-size:10px"') + T(100, y + 11.5, x[0], on ? 'na-w' : 'na-s', 'start', 'style="font-size:10px"') + T(260, y + 11.5, 'needs SNR ≥ ' + x[2] + ' dB', on ? 'na-w' : 'na-s', 'start', 'style="font-size:10px"') + T(660, y + 11.5, avail ? (g.band === '5' ? x[3] : x[4]) + ' Mbit/s' : 'n/a in this mode', on ? 'na-w' : 'na-s', 'end', 'style="font-size:10px"');
            });
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, slider('sg-d', 'Distance', 1, 40, g.d, 1, g.d + ' m') + slider('sg-w', 'Walls', 0, 4, g.walls, 1, g.walls) + `<button class="sbtn ${g.band === '2.4' ? 'pri' : ''}" data-b="2.4">2.4</button><button class="sbtn ${g.band === '5' ? 'pri' : ''}" data-b="5">5 GHz</button>`);
          o.querySelector('#sg-d').addEventListener('input', e => { g.d = +e.target.value; o.querySelector('#sg-d-v').textContent = g.d + ' m'; draw(); api.refresh(); });
          o.querySelector('#sg-w').addEventListener('input', e => { g.walls = +e.target.value; o.querySelector('#sg-w-v').textContent = g.walls; draw(); api.refresh(); });
          onBtn(o, b => { if (!b.dataset.b) return; g.band = b.dataset.b; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => { const lk = link(st); return code('The numbers behind it', ['# received power in dBm (log-distance model)', `rssi = 20 - ${fspl1(st.sig.band === '5' ? 5.5 : 2.437).toFixed(1)} - 30*log10(${st.sig.d}) - ${st.sig.walls}*${st.sig.band === '5' ? 6 : 4}`, `     = ${lk.rssi.toFixed(1)} dBm`, `snr  = rssi - noise_floor = ${lk.rssi.toFixed(1)} - (-95) = ${lk.snr.toFixed(1)} dB`, '# pick the fastest MCS whose SNR need is met', `mcs  = ${lk.m < 0 ? 'none: link drops' : lk.m + '  → ' + lk.rate + ' Mbit/s'}`], [5], 'py'); },
        panel: st => { const lk = link(st); return { title: 'Your link', rows: [{ k: 'Signal', v: lk.rssi.toFixed(0) + ' dBm', hl: true }, { k: 'SNR', sub: 'signal above noise', v: lk.snr.toFixed(0) + ' dB' }, { k: 'Modulation', v: lk.m < 0 ? '–' : MCS[lk.m][0] }, { k: 'PHY rate', sub: '1 stream, ' + (st.sig.band === '5' ? '80' : '20') + ' MHz', v: lk.rate ? lk.rate + ' Mbit/s' : 'disconnected' }], foot: 'Real throughput is roughly half the PHY rate after taking turns, headers and ACKs. Two or more antennas (spatial streams) multiply the rate.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Taking turns: CSMA/CA', tag: 'Play',
        body: `<p>All stations share one channel, so Wi-Fi uses <b>CSMA/CA</b>: listen first; if the air is busy, wait. When it goes quiet, each station counts down a <b>random backoff</b> (0 to CW slots). The first to reach zero transmits; the receiver replies with an <b>ACK</b>. Two hitting zero together collide, so each <b>doubles</b> its window.</p>`,
        note: ['Avoidance, not detection', 'Wired Ethernet used to <b>detect</b> collisions while sending (CSMA/CD). A radio can\'t: its own transmission drowns out everything else (see the Deep dive), so Wi-Fi only learns of a collision when the ACK never comes.'],
        scene(api) {
          const st = api.st, cs = st.cs; let sim = csmaInit(cs.n, 11);
          const COLS = ['c1', 'c2', 'c4', 'c3', 'c0'];
          const draw = () => {
            let s = '';
            const N = 46, hist = sim.hist.slice(-N), x0 = 120, sw = 11.6;
            s += T(x0, 26, 'time → (each column is one 9 µs slot)', 'na-s', 'start');
            sim.sta.forEach((x, i) => {
              const sp = Math.min(76, 300 / cs.n), y = 40 + i * sp;
              const h = Math.min(54, sp - 10);
              s += R(16, y, 92, h, 's' + [1, 2, 4, 3, 0][i], 8) + T(26, y + h / 2 - 2, 'Station ' + (i + 1), 'na-t', 'start', 'style="font-size:11px"') + T(26, y + h / 2 + 13, 'CW ' + x.cw, 'na-s', 'start', 'style="font-size:10px"');
              hist.forEach((e, k) => {
                const xx = x0 + k * sw;
                if ((e.k === 'tx' || e.k === 'col') && e.who.includes(i)) s += R(xx, y + 4, sw - 1, h - 8, e.k === 'tx' ? COLS[i] : 'bad', 2);
                else if (e.k === 'idle' && e.bo[i] < 100) s += T(xx + sw / 2, y + h / 2 + 4, e.bo[i] + 1, 'na-s', 'middle', 'style="font-size:8.5px"');
                else if (e.k === 'tx' || e.k === 'col') s += R(xx, y + h / 2 - 1, sw - 1, 2, 'grey', 0);
              });
            });
            // medium lane
            const my = 352; s += R(16, my, 92, 34, 'alt', 8) + T(26, my + 22, 'The air', 'na-b', 'start', 'style="font-size:12px"');
            hist.forEach((e, k) => { const xx = x0 + k * sw; s += R(xx, my + 4, sw - 1, 26, e.k === 'tx' ? 'full' : e.k === 'col' ? 'bad' : e.k === 'difs' ? 'grey' : 'ghost', 2); });
            s += T(345, 412, 'numbers = backoff slots left · grey = DIFS gap after busy · red = collision (no ACK)', 'na-s');
            s += R(16, 422, 658, 34, 'alt', 8) + T(345, 444, `${sim.ok} frames delivered, ${sim.col} collisions, ${sim.idle} idle slots spent counting down`, 'na-m');
            api.svg(SVG(W, 520, s));
          };
          every(api, () => { if (!cs.run) return; csmaStep(sim); if (sim.hist.length > 400) sim.hist = sim.hist.slice(-100); draw(); if (sim.t++ % 6 === 0) api.refresh(); st.csSnap = { ok: sim.ok, col: sim.col, sta: sim.sta.map(x => ({ cw: x.cw, bo: x.bo })) }; }, 160);
          const o = over(api, `<button class="sbtn" data-a="run">${cs.run ? '⏸ Pause' : '▶ Run'}</button><button class="sbtn" data-a="step">Step</button>` + [2, 3, 5].map(n => `<button class="sbtn ${cs.n === n ? 'pri' : ''}" data-n="${n}">${n} stations</button>`).join(''));
          onBtn(o, b => {
            if (b.dataset.a === 'run') { cs.run = !cs.run; b.textContent = cs.run ? '⏸ Pause' : '▶ Run'; }
            if (b.dataset.a === 'step') { cs.run = false; o.querySelector('[data-a=run]').textContent = '▶ Run'; csmaStep(sim); }
            if (b.dataset.n) { cs.n = +b.dataset.n; sim = csmaInit(cs.n, 11 + cs.n); for (let i = 0; i < 30; i++) csmaStep(sim); o.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('pri', x === b)); }
            st.csSnap = { ok: sim.ok, col: sim.col, sta: sim.sta.map(x => ({ cw: x.cw, bo: x.bo })) };
            draw(); api.refresh();
          });
          for (let i = 0; i < 30; i++) csmaStep(sim);
          draw();
        },
        code: st => code('The CSMA/CA loop (simplified 802.11 DCF)', ['cw = 15        # CWmin (OFDM Wi-Fi)', 'while frames_to_send:', '    wait for idle air, DIFS = 34 µs', '    backoff = random(0, cw)  # slots', '    while backoff > 0:', '        if air idle: backoff -= 1', '        # (busy air: freeze count)', '    send(frame); await ACK after SIFS', '    if ack: cw = 15', '    else: cw = min(2*cw+1, 1023)'], [5], 'py'),
        panel: st => { const sn = st.csSnap; return { title: 'Contention', rows: sn ? sn.sta.map((x, i) => ({ k: 'Station ' + (i + 1), sub: 'backoff ' + Math.max(0, x.bo), v: 'CW ' + x.cw, hl: x.cw > 15 })).concat([{ k: 'Collision rate', v: sn.ok + sn.col ? Math.round(100 * sn.col / (sn.ok + sn.col)) + '%' : '–' }]) : [], foot: 'More stations → more collisions → bigger windows → more idle slots. That is why a crowded conference Wi-Fi feels slow even with a great signal.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Hidden nodes and RTS/CTS', tag: 'Play',
        body: `<p>Listening first only works if you can hear everyone. Here A and C both reach the access point but <b>not each other</b>: each thinks the air is free. That is the <b>hidden node problem</b>. The fix: <b>RTS/CTS</b>. A asks "Request To Send"; the AP answers "Clear To Send" loudly enough for C to hear, and C stays quiet.</p>`,
        note: ['NAV', 'Every 802.11 frame carries a <b>Duration</b> field. Stations that overhear it set a <b>Network Allocation Vector</b> timer and treat the air as busy until it expires: "virtual carrier sensing".'],
        scene(api) {
          const st = api.st, hn = st.hn; let t0 = performance.now();
          const draw = now => {
            const seq = HN[hn.mode], ph = seq[hn.i], f = clamp((now - t0) / 900, 0, 1);
            let s = '';
            ['A', 'C'].forEach(k => { const [x, y] = HPOS[k]; s += `<circle cx="${x}" cy="${y}" r="255" style="fill:color-mix(in srgb,var(--${k === 'A' ? 'accent' : 'on'}) 7%,transparent);stroke:var(--${k === 'A' ? 'accent' : 'on'});stroke-dasharray:6 5;stroke-width:1.5" clip-path="url(#hn-clip)"/>`; });
            s = `<defs><clipPath id="hn-clip"><rect x="10" y="20" width="670" height="380"/></clipPath></defs>` + s;
            s += T(40, 52, 'A\'s range', 'na-s', 'start', 'style="fill:var(--accent)"') + T(650, 52, 'C\'s range', 'na-s', 'end', 'style="fill:var(--on)"');
            const nav = hn.mode === 'on' && hn.i === 2;
            Object.entries(HPOS).forEach(([k, [x, y]]) => {
              s += R(x - 50, y - 28, 100, 56, k === 'AP' ? 'alt' : nav && k === 'C' ? 'badsoft' : '', 10) + T(x, y - 4, k === 'AP' ? 'Access point' : 'Station ' + k, 'na-b', 'middle', 'style="font-size:13px"');
              if (nav && k === 'C') s += R(x - 40, y + 6, 80 * (1 - f * 0.6), 8, 'bad', 3) + T(x, y + 44, 'NAV: quiet', 'na-s', 'middle', 'style="fill:var(--bad)"');
            });
            s += T(345, 320, 'A and C are each inside the AP\'s range, but outside each other\'s', 'na-s');
            (ph[1] || []).forEach(([who, kind, bad]) => {
              const [x, y] = HPOS[who], r = 20 + 230 * f;
              if (who === 'AP') { s += `<circle cx="${x}" cy="${y}" r="${r}" style="fill:none;stroke:var(--on);stroke-width:${3 - f * 2};opacity:${1 - f * 0.6}"/>`; }
              else { const tx = HPOS.AP[0], k = ease(f); const px = x + (tx - x) * k; s += L(x, y, px, y, bad ? 'bad fat' : kind === 'rts' ? 'on' : 'acc fat'); }
              const lx = who === 'AP' ? x : (x + HPOS.AP[0]) / 2, ly = who === 'AP' ? y - 60 : y + (who === 'A' ? -46 : 46);
              s += R(lx - 34, ly - 11, 68, 22, bad ? 'bad' : kind === 'data' ? 'full' : 'hot', 6) + T(lx, ly + 4, kind.toUpperCase() + (bad ? ' ✗' : ''), 'na-w', 'middle', 'style="font-size:11px"');
            });
            if (hn.mode === 'off' && hn.i === 2) s += R(285, 150, 120, 30, 'bad', 15) + T(345, 170, 'COLLISION', 'na-wb', 'middle', 'style="font-size:13px"');
            s += R(16, 414, 658, 42, hn.mode === 'off' && hn.i >= 2 ? 'badsoft' : hn.mode === 'on' && hn.i === 3 ? 'goodsoft' : 'alt', 10) + T(345, 440, esc((hn.i + 1) + '/4  ' + ph[0]), 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, `<button class="sbtn ${hn.mode === 'off' ? 'pri' : ''}" data-m="off">No RTS/CTS</button><button class="sbtn ${hn.mode === 'on' ? 'pri' : ''}" data-m="on">With RTS/CTS</button><button class="sbtn pri" data-a="next">Next ▶</button>`);
          onBtn(o, b => {
            if (b.dataset.m) { hn.mode = b.dataset.m; hn.i = 0; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (b.dataset.a) { hn.i = (hn.i + 1) % 4; if (hn.mode === 'off' && hn.i === 2) api.toast('Collision at the AP. A and C never heard each other.'); }
            t0 = performance.now(); api.refresh();
          });
          anim(api, draw);
        },
        code: st => code('Frames in the exchange', st.hn.mode === 'on' ? ['RTS   A → AP   duration=300us   (20 bytes)', 'CTS   AP → *   duration=270us   (14 bytes)', '      C hears CTS → NAV = 270us, stays silent', 'DATA  A → AP   1500 bytes', 'ACK   AP → A   (14 bytes)', '# iw: rts_threshold sets the frame size that triggers RTS'] : ['DATA  A → AP   1500 bytes', 'DATA  C → AP   1500 bytes   # overlaps in time', '      AP receives garbage, sends no ACK', '      A and C double CW and retry', '# a rough sign of hidden nodes: high retry counts', '$ iw dev wlan0 station dump | grep retries'], [st.hn.mode === 'on' ? Math.min(4, st.hn.i + (st.hn.i >= 2 ? 1 : 0)) : Math.min(3, st.hn.i)], 'sh'),
        panel: st => ({ title: st.hn.mode === 'on' ? 'With RTS/CTS' : 'Hidden node', rows: [{ k: 'Can A hear C?', v: 'no', hl: true }, { k: 'Can the AP hear both?', v: 'yes' }, { k: 'Collision cost', sub: 'without RTS/CTS', v: 'a whole data frame' }, { k: 'RTS/CTS cost', v: '2 tiny frames' }], foot: 'Because RTS/CTS costs airtime on every frame, most devices only use it for large frames, or when they notice many retries.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Joining a network: association and WPA', tag: 'Play',
        body: `<p>Before any data, a laptop finds the network from its <b>beacons</b>, then <b>authenticates</b> and <b>associates</b>. With <b>WPA2/WPA3</b> both sides then prove they know the password <i>without sending it</i> and derive fresh encryption keys: the <b>4-way handshake</b>.</p>
               <p>Step through, then compare WPA3.</p>`,
        note: ['Why WPA3', 'WPA2-Personal\'s handshake can be recorded and the password guessed <b>offline</b>, billions of tries later. WPA3 (2018) adds <b>SAE</b>: every guess needs a live exchange with the AP, and old traffic stays safe even if the password leaks later (forward secrecy).'],
        scene(api) {
          const st = api.st, jn = st.jn;
          const draw = () => {
            const seq = JOIN[jn.sec]; let s = '';
            const LX = 120, RX = 570, top = 56, gap = Math.min(30, 330 / seq.length);
            s += R(LX - 60, 18, 120, 30, 'acc', 8) + T(LX, 38, 'Laptop', 'na-b') + R(RX - 60, 18, 120, 30, 'alt', 8) + T(RX, 38, 'Access point', 'na-b');
            s += L(LX, 48, LX, top + gap * seq.length + 4, 'thin') + L(RX, 48, RX, top + gap * seq.length + 4, 'thin');
            seq.forEach(([from, lab, why], i) => {
              const y = top + 12 + i * gap, done = i < jn.i, cur = i === jn.i - 1, sae = /SAE/.test(lab), key = /EAPOL/.test(lab);
              if (!done) { s += L(LX + 6, y, RX - 6, y, 'thin dash'); return; }
              const x1 = from === 'STA' ? LX : RX, x2 = from === 'STA' ? RX : LX;
              s += `<line class="na-l ${cur ? 'on' : key ? 'acc' : sae ? 'good' : ''}" x1="${x1}" y1="${y}" x2="${x2 + (x2 > x1 ? -4 : 4)}" y2="${y}" marker-end="url(#na-ar${cur ? 'o' : key ? 'a' : ''})"/>`;
              s += T(345, y - 4, esc(lab), cur ? 'na-b' : 'na-t', 'middle', 'style="font-size:11.5px"');
            });
            const cur = seq[jn.i - 1];
            const phase = jn.i === 0 ? 'Press Next to start.' : cur[2] ? cur[2] : '';
            s += R(16, 408, 658, 48, jn.i === seq.length ? 'goodsoft' : 'alt', 10) + T(345, 428, esc(jn.i ? jn.i + '/' + seq.length + '  ' + cur[1] : ''), 'na-b', 'middle', 'style="font-size:12.5px"') + T(345, 446, esc(phase), 'na-s');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, `<button class="sbtn ${jn.sec === 'wpa2' ? 'pri' : ''}" data-s="wpa2">WPA2-Personal</button><button class="sbtn ${jn.sec === 'wpa3' ? 'pri' : ''}" data-s="wpa3">WPA3-Personal</button><button class="sbtn pri" data-a="next">Next ▶</button><button class="sbtn" data-a="all">All</button>`);
          onBtn(o, b => {
            if (b.dataset.s) { jn.sec = b.dataset.s; jn.i = 0; o.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (b.dataset.a === 'next') { jn.i = jn.i >= JOIN[jn.sec].length ? 0 : jn.i + 1; if (jn.i === JOIN[jn.sec].length) api.toast('Connected: unique keys for this session, password never sent'); }
            if (b.dataset.a === 'all') jn.i = JOIN[jn.sec].length;
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const n = JOIN[st.jn.sec].length, i = st.jn.i; const lines = ['$ journalctl -u wpa_supplicant', 'wlan0: SME: Trying to authenticate with a4:91:b1:2c:07:e3 (SSID=\'HomeNet\' freq=5500 MHz)', 'wlan0: Trying to associate with a4:91:b1:2c:07:e3', 'wlan0: Associated with a4:91:b1:2c:07:e3', 'wlan0: WPA: Key negotiation completed with a4:91:b1:2c:07:e3 [PTK=CCMP GTK=CCMP]', 'wlan0: CTRL-EVENT-CONNECTED - Connection to a4:91:b1:2c:07:e3 completed']; const k = i === 0 ? 0 : i >= n ? 5 : i < (st.jn.sec === 'wpa3' ? 7 : 4) ? 1 : i < (st.jn.sec === 'wpa3' ? 9 : 6) ? 2 : i < n ? 3 : 5; return code('wpa_supplicant\'s log of the same steps', lines.slice(0, k + 1).concat(st.jn.sec === 'wpa2' ? ['# PMK = PBKDF2-HMAC-SHA1(password, SSID, 4096 rounds, 256 bits)'] : ['# key_mgmt=SAE: PMK comes from the SAE exchange']), [k], 'sh'); },
        panel: st => { const i = st.jn.i, seq = JOIN[st.jn.sec], kd = seq.findIndex(x => /2\/4/.test(x[1])), ok = i >= seq.length; return { title: st.jn.sec === 'wpa2' ? 'WPA2-Personal' : 'WPA3-Personal', rows: [{ k: 'Associated', v: i >= seq.findIndex(x => /Association Resp/.test(x[1])) + 1 ? 'yes' : 'no' }, { k: 'Session key (PTK)', v: i > kd ? 'derived' : '–' }, { k: 'Data allowed', v: ok ? 'yes, encrypted' : 'no', hl: ok }, { k: 'Offline guessing', v: st.jn.sec === 'wpa2' ? 'possible' : 'not possible' }], foot: 'Each laptop gets its own PTK, so neighbours on the same Wi-Fi can\'t read each other\'s traffic. Broadcasts use the shared group key (GTK). Offices use WPA2/3-<b>Enterprise</b>: a per-user login (802.1X) instead of a shared password.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Wi-Fi 6 and 7 tricks, and why it\'s half-duplex', tag: 'Deep dive',
        body: `<p>Every transmission pays a fixed cost (contention, preamble, ACK), and a <b>small</b> packet still takes the <b>whole</b> channel. Wi-Fi 6 adds <b>OFDMA</b>: the AP splits the channel into <b>resource units</b> and serves several clients in one go. <b>MU-MIMO</b> uses several antennas to beam different streams to different clients at the same time.</p>`,
        note: ['Half-duplex', 'A radio transmits at about +20 dBm but must hear signals near −70 dBm: 90 dB, a <b>billion</b> times weaker. Its own voice deafens it, so a Wi-Fi radio can\'t listen while it talks: <b>half-duplex</b>, and the reason for CSMA/CA. Wi-Fi 7 (2024) adds Multi-Link Operation: one device using two bands at once.'],
        scene(api) {
          const st = api.st, of = st.of;
          const COLS = ['c1', 'c2', 'c3', 'c4'];
          const draw = () => {
            const a = airtime(of.mode), maxT = airtime('seq').total;
            let s = '';
            const gx = 70, gw = 590, gy = 50, gh = 220, X = t => gx + t / maxT * gw;
            s += R(gx, gy, gw, gh, 'alt', 6) + T(gx - 8, gy + gh / 2, 'freq', 'na-s', 'end') + T(gx + gw / 2, gy + gh + 18, 'time →  (µs, illustrative)', 'na-s');
            if (of.mode === 'mimo') {
              a.blocks.forEach(b => { const off = b.layer * 12; s += R(X(b.t0) + off, gy + 8 + off, Math.max(4, X(b.t1) - X(b.t0)), gh - 16 - 36, COLS[b.i], 4, 'style="opacity:.85"'); });
              s += T(X(a.blocks[0].t0) + 60, gy + gh - 10, '4 spatial streams, same channel, same time', 'na-s', 'start');
            } else a.blocks.forEach(b => { const y0 = gy + 4 + b.f0 * (gh - 8), y1 = gy + 4 + b.f1 * (gh - 8); s += R(X(b.t0), y0, Math.max(3, X(b.t1) - X(b.t0)), y1 - y0 - 2, COLS[b.i], 4); });
            // overhead hatch
            const ovs = of.mode === 'seq' ? a.blocks.map(b => b.t0 - OVH) : [0];
            ovs.forEach(t => s += R(X(t), gy + 4, X(OVH) - X(0) - 2, gh - 8, 'ghost', 3) + T(X(t) + (X(OVH) - X(0)) / 2, gy + gh / 2, 'ovh', 'na-s', 'middle', 'style="font-size:9.5px"'));
            s += L(X(a.total), gy - 8, X(a.total), gy + gh + 4, 'on') + T(X(a.total), gy - 12, Math.round(a.total) + ' µs', 'na-b', X(a.total) > 600 ? 'end' : 'middle', 'style="font-size:12px"');
            CL.forEach(([n, b], i) => { const x = 70 + i * 150; s += R(x, 300, 16, 16, COLS[i], 4) + T(x + 22, 313, `${n}: ${b} B`, 'na-t', 'start'); });
            // half duplex bar
            s += R(16, 334, 658, 76, 'alt', 10) + T(30, 354, 'Why a radio can\'t listen while it talks:', 'na-s', 'start');
            const BX = v => 260 + (v + 90) / 110 * 390;
            s += R(BX(-90), 362, BX(20) - BX(-90), 16, 'c4', 4) + T(BX(-90) - 8, 375, 'own TX +20 dBm', 'na-s', 'end');
            s += R(BX(-90), 384, BX(-70) - BX(-90), 16, 'c1', 4) + T(BX(-90) - 8, 397, 'incoming −70 dBm', 'na-s', 'end');
            s += T(BX(-70) + 10, 397, '(log scale: 90 dB = 1,000,000,000× weaker)', 'na-s', 'start');
            const eff = CL.reduce((x, c) => x + c[1] * 8 / RATE, 0) / a.total;
            s += R(16, 420, 658, 36, 'alt', 8) + T(345, 443, `${of.mode === 'seq' ? 'One client at a time' : of.mode === 'ofdma' ? 'OFDMA: 4 resource units, one shared preamble' : 'MU-MIMO: beamformed streams'}: ${Math.round(a.total)} µs total, ${Math.round(100 * eff)}% of airtime carries data`, 'na-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 520, s));
          };
          const o = over(api, [['seq', 'One at a time'], ['ofdma', 'OFDMA (Wi-Fi 6)'], ['mimo', 'MU-MIMO']].map(([k, n]) => `<button class="sbtn ${of.mode === k ? 'pri' : ''}" data-m="${k}">${n}</button>`).join(''));
          onBtn(o, b => { of.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => { const a = airtime(st.of.mode); return code('Airtime arithmetic (illustrative numbers)', ['rate = 600   # Mbit/s, full 80 MHz', 'ovh  = 60    # µs: backoff+preamble+ACK', 'pay  = [b * 8 / rate for b in (300, 120, 1500, 200)]', '# one at a time: everyone pays ovh', 'seq   = sum(ovh + p for p in pay)', '# OFDMA: 4 quarter-width RUs, one ovh', 'ofdma = ovh + max(p * 4 for p in pay)', '# MU-MIMO: 4 streams, full width', 'mimo  = ovh + max(pay)', `# → ${Math.round(a.total)} µs`], [st.of.mode === 'seq' ? 4 : st.of.mode === 'ofdma' ? 6 : 8], 'py'); },
        panel: st => ({ title: 'Generations', rows: [{ k: 'Wi-Fi 4', sub: '802.11n, 2009', v: 'MIMO' }, { k: 'Wi-Fi 5', sub: '802.11ac, 2013', v: '256-QAM, DL MU-MIMO' }, { k: 'Wi-Fi 6 / 6E', sub: '802.11ax, 2019 / 2020', v: 'OFDMA, 1024-QAM, 6 GHz', hl: st.of.mode !== 'seq' }, { k: 'Wi-Fi 7', sub: '802.11be, 2024', v: '320 MHz, 4096-QAM, MLO' }], foot: 'OFDMA helps most with many small packets (phones, IoT, calls); a single big download gains little. MU-MIMO needs clients in different directions so beams can be separated.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Radio trades range for bandwidth across three bands; channels must not partly overlap; signal strength sets the modulation; stations take turns with random backoff; RTS/CTS tames hidden nodes; WPA2/3 builds per-session keys; and Wi-Fi 6/7 squeeze more clients into each moment. Next: the <b>IP addresses</b> on top.</p>`,
        quiz: [
          { q: 'Your 2.4 GHz neighbours are on channels 1 and 6. Which channel should you pick?', o: ['3, halfway between them', '11', '4', '9'], a: 1, why: 'Channel 11 doesn\'t overlap 1 or 6. Channels in between partly overlap both, adding noise instead of polite turn-taking.' },
          { q: 'Why does Wi-Fi use collision avoidance (CSMA/CA) rather than detection?', o: ['Radio is too slow', 'A transmitting radio is deafened by its own signal, so it can\'t hear a collision while sending', 'Collisions never happen on radio', 'Detection is patented'], a: 1, why: 'Its own transmit power is about a billion times stronger than incoming signals, so it relies on random backoff and missing ACKs.' },
          { q: 'Stations A and C can both hear the AP but not each other. What helps?', o: ['Moving to 2.4 GHz', 'RTS/CTS: the AP\'s CTS tells C to stay quiet', 'Turning off WPA', 'A bigger backoff window only'], a: 1, why: 'C can\'t hear A\'s RTS, but it can hear the AP\'s CTS and sets its NAV timer.' },
        ],
        scene(api) { recap(api, [['ax', 'WI-FI 6/7', 'OFDMA, MU-MIMO, half-duplex'], ['wpa', 'WPA2/WPA3', '4-way handshake, SAE'], ['rts', 'RTS / CTS', 'fixes hidden nodes'], ['csma', 'CSMA/CA', 'listen, random backoff, ACK'], ['dbm', 'dBm + MCS', 'signal sets the speed'], ['ch', 'CHANNELS', '1, 6, 11 in 2.4 GHz'], ['band', 'BANDS', '2.4, 5, 6 GHz']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Band / channel', sub: 'GHz / 20–320 MHz', v: 'spectrum' }, { k: 'dBm', sub: '3 dB = half the power', v: 'log' }, { k: 'MCS', sub: 'BPSK … 4096-QAM', v: 'rate' }, { k: 'CSMA/CA', sub: 'CW 15 → 1023', v: 'backoff' }, { k: 'WPA3', sub: 'SAE', v: 'keys' }], foot: 'Next: ' + nl('ip', 'IP Addresses, Subnets & NAT') + '.' }),
      },
    ],
  });
})();
