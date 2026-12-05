// Networks course · lesson 'tls' (NETK helper + lesson)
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
// Networks course · TLS: The HTTPS Handshake
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, slider, recap } = window.NETK;
  const W = 690;
  // toy 32-bit FNV-1a hash, shown as hex (real TLS uses SHA-256; the idea is the same)
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
  const hx = (s, n = 8) => fnv(s).toString(16).padStart(8, '0').slice(0, n);
  const hexBytes = (seed, n) => { const r = rng(fnv(seed)); return Array.from({ length: n }, () => Math.floor(r() * 256).toString(16).padStart(2, '0')); };
  const btn = (a, label, on, ex = '') => `<button class="sbtn ${on ? 'pri' : ''}" data-a="${a}" ${ex}>${label}</button>`;
  // wrap text into lines of at most n characters
  const wrap = (s, n) => { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const lines = (x, y, arr, cls = 'nk-s', a = 'start', lh = 15, ex = '') => arr.map((t, i) => T(x, y + i * lh, esc(t), cls, a, ex)).join('');

  // ---------- step 1: what an attacker on the path can do ----------
  const REQ = ['POST /transfer HTTP/1.1', 'Host: bank.example', 'Cookie: session=8f3a91c2', '', 'to=bob&amount=10'];
  const REQ_EVIL = ['POST /transfer HTTP/1.1', 'Host: bank.example', 'Cookie: session=8f3a91c2', '', 'to=mallory&amount=1000'];
  function whyOutcome(https, atk) {
    if (!https) return {
      none: ['bad', 'Delivered. But anyone on the Wi-Fi could have read or changed it.', [0, 0, 0]],
      read: ['bad', 'Delivered, and Mallory now has your session cookie.', [0, 0, 0]],
      mod: ['bad', 'The bank sends $1,000 to Mallory. It cannot tell.', [0, 0, 0]],
      pose: ['bad', 'You sent your cookie to Mallory\'s fake bank.', [0, 0, 0]],
    }[atk];
    return {
      none: ['good', 'Delivered: private, intact, and really the bank.', [1, 1, 1]],
      read: ['good', 'Mallory sees only random-looking bytes and the sizes.', [1, 1, 1]],
      mod: ['good', 'Tag check fails: alert bad_record_mac, connection closed.', [1, 1, 1]],
      pose: ['good', 'No valid certificate for bank.example: browser refuses.', [1, 1, 1]],
    }[atk];
  }

  // ---------- step 2: paint ----------
  const PAINT = [['yellow', '#f2c12e'], ['blue', '#2f6fdf'], ['red', '#d6453d'], ['teal', '#14a08f'], ['purple', '#8a4fd1'], ['orange', '#ef8a22']];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // a paint mix is the average of its ingredients, so the order of mixing never matters
  const mix = idx => { const c = [0, 0, 0]; idx.forEach(i => rgb(PAINT[i][1]).forEach((v, k) => { c[k] += v / idx.length; })); return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
  const cdist = (a, b) => { const x = rgb(a), y = rgb(b); return Math.round(Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])); };

  // ---------- step 3: real modular arithmetic ----------
  const PRIMES = [23, 467, 7919, 1000003, 2147483647];
  const modpow = (b, e, m) => { let r = 1n, x = BigInt(b) % BigInt(m), k = BigInt(e); const M = BigInt(m); while (k > 0n) { if (k & 1n) r = r * x % M; x = x * x % M; k >>= 1n; } return Number(r); };
  const GEN = {};
  function generator(p) { // smallest primitive root: g^((p-1)/q) != 1 for every prime factor q of p-1
    if (GEN[p]) return GEN[p];
    const qs = []; let n = p - 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) { qs.push(d); while (n % d === 0) n /= d; } if (n > 1) qs.push(n);
    for (let g = 2; g < p; g++) if (qs.every(q => modpow(g, (p - 1) / q, p) !== 1)) return (GEN[p] = g);
  }
  // square-and-multiply, recording each step (what pow(g, a, p) does inside)
  function sqmul(g, a, p) {
    const bits = a.toString(2), steps = []; let r = 1n; const G = BigInt(g), M = BigInt(p);
    for (const b of bits) { r = r * r % M; let s = 'square'; if (b === '1') { r = r * G % M; s = 'square, × g'; } steps.push([b, s, Number(r)]); }
    return { bits, steps };
  }

  // ---------- step 4: handshake messages ----------
  // k: plain | hs (handshake keys) | app (application keys); d: 1 = client → server
  const M13 = [
    { n: 'ClientHello', d: 1, k: 'plain', b: 517, f: ['random: 32 bytes', 'cipher_suites: TLS_AES_128_GCM_SHA256, …', 'supported_versions: TLS 1.3', 'key_share: x25519 public key (32 B)', 'server_name (SNI): example.com', 'alpn: h2, http/1.1', 'signature_algorithms: ecdsa, rsa_pss, …'], why: 'The client guesses the key-exchange group and sends its public key right away. That guess is what saves a round trip.' },
    { n: 'ServerHello', d: -1, k: 'plain', b: 122, f: ['random: 32 bytes', 'cipher_suite: TLS_AES_128_GCM_SHA256', 'key_share: x25519 public key (32 B)', 'supported_versions: TLS 1.3'], why: 'Now both sides can compute the ECDHE shared secret. Everything after this is encrypted.' },
    { n: 'EncryptedExtensions', d: -1, k: 'hs', b: 25, f: ['alpn: h2', '(things that were plaintext in TLS 1.2)'], why: 'Already under the handshake keys: an eavesdropper never sees these settings.' },
    { n: 'Certificate', d: -1, k: 'hs', b: 3883, f: ['leaf: CN = example.com', 'intermediate: R11', '(root not sent: the client has it)'], why: 'The chain that proves who the server claims to be. Often the biggest message.' },
    { n: 'CertificateVerify', d: -1, k: 'hs', b: 264, f: ['algorithm: rsa_pss_rsae_sha256', 'signature over the transcript hash (256 B)'], why: 'A signature over every handshake byte so far, made with the certificate\'s private key. Proves the server holds that key.' },
    { n: 'Finished', d: -1, k: 'hs', b: 36, f: ['verify_data: HMAC over the transcript (32 B)'], why: 'A MAC over the whole transcript: proves nobody changed any earlier message.' },
    { n: 'Finished', d: 1, k: 'hs', b: 36, f: ['verify_data: HMAC over the transcript (32 B)'], why: 'The client checks the server\'s Finished, then sends its own.' },
    { n: 'GET / (HTTP request)', d: 1, k: 'app', b: 120, f: ['application_data', 'encrypted with client application traffic key'], why: 'Sent in the same flight as the client Finished: TLS 1.3 adds just one round trip.' },
    { n: '200 OK (HTTP response)', d: -1, k: 'app', b: 1400, f: ['application_data', 'encrypted with server application traffic key'], why: 'The first byte of the page.' },
  ];
  const M12 = [
    { n: 'ClientHello', d: 1, k: 'plain', b: 230, f: ['random, cipher_suites, extensions', 'no key share yet'], why: 'TLS 1.2: the client just lists what it supports.' },
    { n: 'ServerHello', d: -1, k: 'plain', b: 90, f: ['chosen cipher suite'], why: 'The server picks a cipher suite.' },
    { n: 'Certificate', d: -1, k: 'plain', b: 3883, f: ['sent in the clear in TLS 1.2'], why: 'Visible to anyone on the path.' },
    { n: 'ServerKeyExchange', d: -1, k: 'plain', b: 300, f: ['ECDHE public key + signature'], why: 'Only now does the key exchange start.' },
    { n: 'ServerHelloDone', d: -1, k: 'plain', b: 4, f: ['empty'], why: 'The server waits for the client.' },
    { n: 'ClientKeyExchange', d: 1, k: 'plain', b: 37, f: ['client ECDHE public key'], why: 'The client\'s half of the key exchange: a whole round trip later than in 1.3.' },
    { n: 'CCS + Finished', d: 1, k: 'hs', b: 46, f: ['switch to the new keys', 'verify_data'], why: 'Client switches to encryption.' },
    { n: 'CCS + Finished', d: -1, k: 'hs', b: 46, f: ['switch to the new keys', 'verify_data'], why: 'Server switches. Two round trips spent.' },
    { n: 'GET / (HTTP request)', d: 1, k: 'app', b: 120, f: ['application_data'], why: 'Only now can the request go.' },
    { n: '200 OK (HTTP response)', d: -1, k: 'app', b: 1400, f: ['application_data'], why: 'First byte of the page.' },
  ];
  const HRR = [
    { n: 'ClientHello', d: 1, k: 'plain', b: 517, f: ['key_share: secp256r1 only'], why: 'This client guessed P-256, but the server only accepts x25519.' },
    { n: 'HelloRetryRequest', d: -1, k: 'plain', b: 88, f: ['"please resend with x25519"'], why: 'A special ServerHello asking for a different key share. Costs a full extra round trip.' },
  ];
  function hsMsgs(v, hrr) {
    const base = v === 13 ? M13 : M12;
    const ms = v === 13 && hrr ? [...HRR, ...base] : base;
    // group into flights: consecutive messages in the same direction
    let fl = -1, last = 0; return ms.map(m => { if (m.d !== last) { fl++; last = m.d; } return { ...m, fl }; });
  }

  // ---------- step 5: certificate chain ----------
  const CERTS = [
    { id: 'root', cn: 'ISRG Root X1', org: 'Internet Security Research Group', iss: 'ISRG Root X1', nb: '2015-06-04', na: '2035-06-04', key: 'RSA 4096', ca: 'CA:TRUE', san: '', sig: 'RSA-SHA256 (self-signed)' },
    { id: 'int', cn: 'R11', org: 'Let\'s Encrypt', iss: 'ISRG Root X1', nb: '2024-03-13', na: '2027-03-12', key: 'RSA 2048', ca: 'CA:TRUE, pathlen:0', san: '', sig: 'RSA-SHA256' },
    { id: 'leaf', cn: 'www.example.com', org: '', iss: 'R11', nb: '2026-11-02', na: '2027-01-31', key: 'ECDSA P-256', ca: 'CA:FALSE', san: 'www.example.com, example.com', sig: 'RSA-SHA256' },
  ];
  const BREAKS = { ok: 'Valid', exp: 'Expired', host: 'Wrong name', self: 'Self-signed', miss: 'No intermediate' };
  function chainOf(brk) {
    const c = CERTS.map(x => ({ ...x }));
    if (brk === 'exp') { c[2].nb = '2026-07-22'; c[2].na = '2026-10-20'; }
    if (brk === 'host') { c[2].cn = 'shop.example.net'; c[2].san = 'shop.example.net'; }
    if (brk === 'self') { c[2].iss = 'www.example.com'; c[2].sig = 'ECDSA-SHA256 (self-signed)'; }
    return c;
  }
  // the browser's checks, leaf first; each: [label, ok]
  function verifyChain(brk) {
    const ck = [];
    ck.push(['leaf: name matches www.example.com', brk !== 'host']);
    ck.push(['leaf: today (2026-12-05) within validity', brk !== 'exp']);
    if (brk === 'self') { ck.push(['leaf: issuer "www.example.com" in trust store?', false]); return { ck, err: [18, 'self-signed certificate', 'NET::ERR_CERT_AUTHORITY_INVALID'] }; }
    if (brk === 'miss') { ck.push(['find issuer "R11": not sent by server', false]); return { ck, err: [20, 'unable to get local issuer certificate', 'NET::ERR_CERT_AUTHORITY_INVALID'] }; }
    ck.push(['leaf signature verifies with R11\'s public key', true]);
    ck.push(['R11: CA:TRUE, valid until 2027-03-12', true]);
    ck.push(['R11 signature verifies with ISRG Root X1\'s key', true]);
    ck.push(['ISRG Root X1 is in the trust store', true]);
    if (brk === 'exp') return { ck, err: [10, 'certificate has expired', 'NET::ERR_CERT_DATE_INVALID'] };
    if (brk === 'host') return { ck, err: [62, 'hostname mismatch', 'NET::ERR_CERT_COMMON_NAME_INVALID'] };
    return { ck, err: null };
  }

  // ---------- step 6: Merkle tree for certificate transparency ----------
  function merkle(leaves) {
    const lv = [leaves.map(l => hx('leaf:' + l, 4))];
    while (lv[lv.length - 1].length > 1) { const p = lv[lv.length - 1], n = []; for (let i = 0; i < p.length; i += 2) n.push(i + 1 < p.length ? hx('node:' + p[i] + p[i + 1], 4) : p[i]); lv.push(n); }
    return lv;
  }

  Course.register({
    id: 'tls',
    state: () => ({
      why: { https: false, atk: 'read', ph: 3 },
      pt: { p: 0, a: 2, b: 1, ph: 0 },
      dh: { pi: 0, a: 6, b: 15, bf: null },
      hs: { v: 13, k: 3, sel: 0, rtt: 80, hrr: false },
      ch: { sel: 'leaf', brk: 'ok', vk: 99 },
      dd: { tab: 'fs', kx: 'rsa', stolen: false, zm: 'unsafe', bal: 500, log: [], ct: ['example.org', 'news.example', 'shop.example', 'mail.example', 'blog.example'], rogue: -1, sel: 2 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why HTTPS?', tag: 'Play',
        body: `<p>On café Wi-Fi, every router between you and the bank can read, change or answer your packets. <b>TLS</b> gives three promises: <b>confidentiality</b> (nobody reads it), <b>integrity</b> (nobody changes it) and <b>authentication</b> (it really is the bank).</p>
               <p>Pick an attack, then switch to https.</p>`,
        note: ['Recap', 'In ' + cc('web', 'How the Web Works') + ' the padlock was one step of loading a page. This lesson opens it up: how two strangers agree on a key in public, and how a browser knows whom it is talking to.'],
        scene(api) {
          const w = api.st.why;
          const draw = () => {
            const out = whyOutcome(w.https, w.atk), evil = w.atk === 'mod' && !w.https, pose = w.atk === 'pose';
            let s = '';
            // the three parties
            const node = (x, t, sub, cls) => R(x - 70, 26, 140, 56, cls, 10) + T(x, 50, t, cls === 'dark' ? 'nk-wb' : 'nk-b') + T(x, 68, sub, cls === 'dark' ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10.5px"');
            s += node(90, 'You', 'browser', 'acc') + node(345, 'Mallory', 'café Wi-Fi router', w.atk === 'none' ? 'alt' : 'badsoft') + node(600, pose && w.ph >= 2 ? 'Mallory (fake)' : 'bank.example', pose && w.ph >= 2 ? 'pretending to be the bank' : 'server', pose && w.ph >= 2 ? 'badsoft' : 'dark');
            s += L(160, 54, 275, 54, w.ph >= 1 ? 'on' : '', 'marker-end="url(#nk-aro)"') + L(415, 54, 530, 54, w.ph >= 2 ? (evil || pose ? 'bad' : 'on') : '', `marker-end="url(#${evil || pose ? 'nk-arb' : 'nk-aro'})"`);
            if (w.https) s += T(217, 44, '🔒 TLS', 'nk-s', 'middle', 'style="fill:var(--accent)"') + T(473, 44, '🔒 TLS', 'nk-s', 'middle', 'style="fill:var(--accent)"');
            // three panels: what you send, what Mallory sees, what the bank gets
            const box = (x, title, body, cls, tcls) => { let r = R(x, 100, 210, 150, cls, 9) + T(x + 10, 118, title, 'nk-s', 'start', 'style="font-weight:800"'); body.forEach((t, i) => { r += T(x + 10, 140 + i * 17, esc(t), tcls || 'nk-m', 'start', 'style="font-size:11px"'); }); return r; };
            s += box(10, 'YOU SEND', REQ, 'alt');
            const ct = hexBytes(REQ.join() + w.atk, 40), rec = ['17 03 03 00 9a  (header)', ...[0, 1, 2, 3].map(r => ct.slice(r * 8, r * 8 + 8).join(' ')), '…  + 16-byte auth tag'];
            if (w.ph >= 1) {
              if (w.atk === 'none') s += box(240, 'ON THE WIRE', w.https ? rec : REQ, 'alt', w.https ? 'nk-s' : 'nk-m');
              else if (!w.https) s += box(240, w.atk === 'read' ? 'MALLORY READS' : w.atk === 'mod' ? 'MALLORY REWRITES' : 'MALLORY ANSWERS', w.atk === 'mod' ? REQ_EVIL : w.atk === 'pose' ? ['HTTP/1.1 200 OK', 'Set-Cookie: …', '', '<form> "Log in again" …'] : REQ, 'badsoft', 'nk-m');
              else if (w.atk === 'mod') { const c2 = [...rec]; c2[2] = c2[2].replace(/^../, 'ff'); s += box(240, 'MALLORY FLIPS A BYTE', c2, 'badsoft', 'nk-s') + R(250, 140 + 17 - 12, 20, 15, 'ghost', 3, 'style="stroke:var(--bad)"'); }
              else if (w.atk === 'pose') s += box(240, 'MALLORY\'S CERTIFICATE', ['subject: CN=bank.example', 'issuer: CN=Mallory CA', '', 'not signed by any CA', 'in your trust store'], 'badsoft', 'nk-s');
              else s += box(240, 'MALLORY SEES', rec, 'badsoft', 'nk-s');
            }
            if (w.ph >= 2) {
              const got = !w.https ? (w.atk === 'mod' ? REQ_EVIL : w.atk === 'pose' ? ['(never reached', 'the real bank)'] : REQ) : w.atk === 'mod' ? ['decrypt: tag mismatch', '→ alert bad_record_mac', '→ connection closed', '', 'nothing executed'] : w.atk === 'pose' ? ['(never reached:', 'the browser stopped', 'at the certificate)'] : REQ;
              s += box(470, 'BANK RECEIVES', got, !w.https && w.atk === 'mod' ? 'badsoft' : 'alt');
            }
            // outcome + three promises
            if (w.ph >= 3) {
              s += R(10, 268, 670, 44, out[0] === 'good' ? 'goodsoft' : 'badsoft', 10) + T(345, 295, esc(out[1]), 'nk-b', 'middle', 'style="font-size:13.5px"');
              ['Confidentiality', 'Integrity', 'Authentication'].forEach((t, i) => { const ok = !!out[2][i]; const x = 10 + i * 226; s += R(x, 326, 218, 56, ok ? 'goodsoft' : 'badsoft', 10) + T(x + 109, 349, (ok ? '✓ ' : '✗ ') + t, 'nk-b') + T(x + 109, 368, ['nobody can read it', 'nobody can change it', 'it really is the bank'][i], 'nk-s'); });
            }
            api.svg(SVG(W, 470, s));
          };
          let tok = 0; const send = () => { w.ph = 0; draw(); const my = ++tok, t0 = performance.now(); anim(api, now => { if (my !== tok) return false; const p = Math.min(3, Math.floor((now - t0) / 450)); if (p !== w.ph) { w.ph = p; draw(); } return p < 3; }); };
          const mk = () => over(api, btn('tog', w.https ? '🔒 https://' : '🔓 http://', w.https) + [['none', 'No attack'], ['read', '👂 Read'], ['mod', '✏️ Modify'], ['pose', '🎭 Pretend']].map(([k, l]) => btn('atk', l, w.atk === k, `data-k="${k}"`)).join(''));
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'tog') w.https = !w.https; else if (d.a === 'atk') w.atk = d.k; mk(); send(); api.refresh(); });
          draw();
        },
        code: st => { const w = st.why; return w.https
          ? code('What the café router can capture', [['$ sudo tcpdump -X -c1 -i wlan0 host bank.example and port 443', 'sh'], ['IP 10.0.0.23.51744 > 203.0.113.9.443: Flags [P.], length 159', 'txt'], ['  0x0030:  1703 0300 9a4f 1ce2 7b09 d1a3 55f0 8e21', 'txt'], ['  0x0040:  c90b 6e77 2fd4 0a18 93be 4c61 07fa e2d9', 'txt'], ['# random-looking bytes. What still leaks:', 'sh'], ['# IP addresses, sizes, timing, and the SNI name in', 'sh'], ['# ClientHello (unless Encrypted Client Hello is used)', 'sh'], ['$ curl -v https://bank.example 2>&1 | grep SSL', 'sh'], ['* SSL connection using TLSv1.3 / TLS_AES_128_GCM_SHA256 / X25519', 'txt']], [2, 3], 'txt')
          : code('What the café router can capture', [['$ sudo tcpdump -A -c1 -i wlan0 host bank.example and port 80', 'sh'], ['IP 10.0.0.23.51740 > 203.0.113.9.80: Flags [P.], length 131', 'txt'], ...(w.atk === 'mod' ? REQ_EVIL : REQ).filter(Boolean).map(l => [l, 'txt']), ['# every byte in the clear: read it, change it, replay it', 'sh']], [5]); },
        panel: st => { const w = st.why, o = whyOutcome(w.https, w.atk); return { title: w.https ? 'With TLS' : 'Without TLS', rows: [{ k: 'Confidentiality', sub: 'encryption (AES-GCM, ChaCha20)', v: w.https ? 'yes' : 'no' }, { k: 'Integrity', sub: 'a 16-byte tag on every record', v: w.https ? 'yes' : 'no' }, { k: 'Authentication', sub: 'certificate + signature', v: w.https ? 'yes' : 'no', hl: true }, { k: 'Port', v: w.https ? '443' : '80' }], foot: 'TLS sits between TCP and HTTP. Encryption alone is not enough: without authentication you could have a perfectly private conversation with Mallory.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Mixing paint in public', tag: 'Play',
        body: `<p>How do two strangers agree on a secret while Eve hears everything? Mix paint. Both start from a <b>public</b> colour. Each adds a <b>secret</b> colour and sends the mix. Each then adds their own secret to the other's mix. Both get the <b>same</b> final colour.</p>
               <p>Pick the colours, then step through.</p>`,
        note: ['Why Eve fails', 'Eve sees the public colour and both mixes. Pouring them together gives too much of the public colour. To succeed she must <b>un-mix</b> paint to pull a secret out, and that is hard. Diffie and Hellman published this idea in 1976.'],
        scene(api) {
          const p = api.st.pt;
          const draw = () => {
            let s = '';
            const pot = (x, y, col, lab, sub, cls = '') => C(x, y, 24, cls, `style="fill:${col};stroke:var(--ink);stroke-width:1.5"`) + T(x, y + 40, lab, 'nk-t') + (sub ? T(x, y + 54, sub, 'nk-s') : '');
            s += T(110, 24, 'ALICE', 'nk-b') + T(345, 24, 'EVE (sees the wire)', 'nk-b', 'middle', 'style="fill:var(--bad)"') + T(580, 24, 'BOB', 'nk-b');
            s += R(250, 34, 190, 380, 'badsoft', 12, 'style="opacity:.55"');
            // public colour picker
            s += T(345, 56, 'public colour', 'nk-s');
            PAINT.forEach((c, i) => { const x = 345 - 75 + i * 30; s += `<g data-id="p:${i}">` + C(x, 76, i === p.p ? 13 : 10, '', `style="fill:${c[1]};stroke:${i === p.p ? 'var(--ink)' : 'none'};stroke-width:2.5"`) + '</g>'; });
            // secret pickers
            const pick = (cx, who) => { let r = T(cx, 56, 'secret colour', 'nk-s'); PAINT.forEach((c, i) => { if (i === p.p) return; const x = cx - 80 + i * 32; r += `<g data-id="${who}:${i}">` + C(x, 76, i === p[who] ? 13 : 10, '', `style="fill:${c[1]};stroke:${i === p[who] ? 'var(--ink)' : 'none'};stroke-width:2.5"`) + '</g>'; }); return r; };
            s += pick(110, 'a') + pick(580, 'b');
            const pub = PAINT[p.p][1];
            s += pot(110, 136, PAINT[p.a][1], 'Alice\'s secret', 'never sent') + pot(580, 136, PAINT[p.b][1], 'Bob\'s secret', 'never sent');
            const mA = mix([p.p, p.a]), mB = mix([p.p, p.b]), fin = mix([p.p, p.a, p.b]), eve = mix([p.p, p.a, p.p, p.b]);
            if (p.ph >= 1) { s += pot(110, 262, mA, 'Alice\'s mix', 'public + secret') + pot(580, 262, mB, 'Bob\'s mix', 'public + secret'); s += L(110, 202, 110, 232, '', 'marker-end="url(#nk-ar)"') + L(580, 202, 580, 232, '', 'marker-end="url(#nk-ar)"'); }
            if (p.ph >= 2) {
              s += P('M140,262 C250,262 440,330 552,358', 'acc', 'marker-end="url(#nk-ara)"') + P('M550,262 C440,262 250,330 138,358', 'acc', 'marker-end="url(#nk-ara)"');
              s += C(318, 280, 9, '', `style="fill:${mA};stroke:var(--ink)"`) + C(372, 280, 9, '', `style="fill:${mB};stroke:var(--ink)"`) + T(345, 256, 'Eve copies both', 'nk-s', 'middle', 'style="fill:var(--bad)"');
            }
            if (p.ph >= 3) { s += pot(110, 386, fin, 'Bob\'s mix + a', 'shared secret') + pot(580, 386, fin, 'Alice\'s mix + b', 'shared secret'); s += R(205, 452, 280, 28, 'goodsoft', 8) + T(345, 471, '✓ same colour on both sides', 'nk-b', 'middle', 'style="font-size:13px"'); }
            if (p.ph >= 4) { s += pot(345, 386, eve, 'Eve pours both', 'wrong colour (off by ' + cdist(eve, fin) + ')', 'bad'); }
            api.svg(SVG(W, 490, s));
          };
          const LABS = ['▶ Mix', '▶ Swap in public', '▶ Add own secret', '▶ Let Eve try', '↺ Start over'];
          const mk = () => over(api, `<button class="sbtn pri" data-a="n">${LABS[p.ph]}</button>`);
          const o = mk();
          onBtn(o, () => { p.ph = (p.ph + 1) % 5; mk(); draw(); api.refresh(); });
          onId(api, id => { const [k, i] = id.split(':'); if (k === 'p') { p.p = +i; if (p.a === p.p) p.a = (p.p + 1) % 6; if (p.b === p.p) p.b = (p.p + 2) % 6; } else if (+i !== p.p) p[k] = +i; draw(); api.refresh(); });
          draw();
        },
        code: st => { const p = st.pt; return code('Paint → maths (next step)', [['# paint            →  maths', 'py'], [`# public: ${PAINT[p.p][0].padEnd(7)}  →  p, g`, 'py'], [`# a: ${PAINT[p.a][0].padEnd(12)}  →  random a`, 'py'], ['# Alice\'s mix      →  A = g**a % p', 'py'], [`# b: ${PAINT[p.b][0].padEnd(12)}  →  random b`, 'py'], ['# Bob\'s mix        →  B = g**b % p', 'py'], ['# final colour     →  B**a % p', 'py'], ['#                  == A**b % p', 'py'], ['# un-mixing        →  discrete log', 'py']], [[3, 5, 6, 6, 8][p.ph]]); },
        panel: st => { const p = st.pt, fin = mix([p.p, p.a, p.b]), eve = mix([p.p, p.a, p.p, p.b]); return { title: 'Who knows what', rows: [{ k: 'Public colour', v: 'everyone' }, { k: 'The two mixes', sub: 'sent over the wire', v: 'everyone' }, { k: 'Secrets', v: 'one each' }, { k: 'Final colour', v: 'Alice + Bob', hl: true }, { k: 'Eve\'s best guess', v: p.ph >= 4 ? 'off by ' + cdist(eve, fin) : '?' }], foot: 'Mixing is easy; un-mixing is hard. Diffie–Hellman needs a mathematical operation with exactly that property.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Diffie–Hellman with real numbers', tag: 'Play',
        body: `<p>The maths version: a public prime <b>p</b> and base <b>g</b>. Alice picks secret <b>a</b> and sends <b>A = gᵃ mod p</b>; Bob sends <b>B = gᵇ mod p</b>. Then <b>Bᵃ = Aᵇ = gᵃᵇ mod p</b>. Computing a power is fast; recovering <b>a</b> from A, the <b>discrete logarithm</b>, is not.</p>
               <p>Choose the secrets, then let Eve attack.</p>`,
        note: ['How big for real?', 'Finite-field DH needs a <b>2048-bit</b> p. TLS today uses <b>X25519</b>, the same trick on an elliptic curve: 32-byte keys, about 2<sup>128</sup> work to break. Chrome and Cloudflare now add <b>ML-KEM</b> (post-quantum) in a hybrid share.'],
        scene(api) {
          const st = api.st, d = st.dh;
          const draw = () => {
            const p = PRIMES[d.pi], g = generator(p), A = modpow(g, d.a, p), B = modpow(g, d.b, p), sA = modpow(B, d.a, p), sB = modpow(A, d.b, p);
            let s = '';
            s += T(110, 24, 'ALICE', 'nk-b') + T(345, 24, 'PUBLIC (Eve sees all of this)', 'nk-b', 'middle', 'style="fill:var(--bad)"') + T(580, 24, 'BOB', 'nk-b');
            s += R(230, 34, 230, 240, 'badsoft', 12, 'style="opacity:.6"');
            s += T(345, 64, 'p = ' + fmt(p), 'nk-m', 'middle', 'style="font-size:15px"') + T(345, 88, 'g = ' + g, 'nk-m', 'middle', 'style="font-size:15px"') + T(345, 106, '(' + p.toString(2).length + '-bit prime)', 'nk-s');
            const side = (x, nm, sec, pub, other, sh) => R(x - 100, 34, 200, 240, 'alt', 12) + T(x, 62, 'secret ' + nm + ' = ' + fmt(sec), 'nk-m', 'middle', 'style="font-size:13px"') + T(x, 80, 'never leaves this box', 'nk-s')
              + T(x, 120, nm.toUpperCase() + ' = g^' + nm + ' mod p', 'nk-s') + T(x, 142, fmt(pub), 'nk-b', 'middle', 'style="font-size:17px"')
              + T(x, 214, 'shared = ' + other + '^' + nm + ' mod p', 'nk-s') + R(x - 80, 224, 160, 36, 'goodsoft', 8) + T(x, 248, fmt(sh), 'nk-b', 'middle', 'style="font-size:17px"');
            s += side(110, 'a', d.a, A, 'B', sA) + side(580, 'b', d.b, B, 'A', sB);
            s += L(212, 140, 250, 140, 'acc', 'marker-end="url(#nk-ara)"') + L(478, 170, 440, 170, 'acc', 'marker-end="url(#nk-ara)"');
            s += T(345, 144, 'A = ' + fmt(A), 'nk-m', 'middle', 'style="font-size:14px"') + T(345, 174, 'B = ' + fmt(B), 'nk-m', 'middle', 'style="font-size:14px"');
            s += T(345, 252, sA === sB ? '✓ both get ' + fmt(sA) : '✗', 'nk-t', 'middle', 'style="fill:#3fa34d"');
            // Eve's brute force
            const bf = d.bf;
            s += R(10, 290, 670, 120, bf && bf.found ? 'badsoft' : 'alt', 12);
            s += T(26, 314, 'EVE\'S ATTACK: try x = 1, 2, 3, … until g^x mod p = A', 'nk-b', 'start', 'style="font-size:13px"');
            if (!bf) s += T(26, 342, 'Press "Eve brute-forces". Each try is one multiplication; p has ' + p.toString(2).length + ' bits, so up to ' + fmt(p - 1) + ' tries.', 'nk-s', 'start');
            else {
              const frac = bf.x / (p - 1);
              s += R(26, 330, 520, 16, '', 5) + R(26, 330, Math.max(3, 520 * frac), 16, bf.found ? 'bad' : 'full', 5) + T(556, 343, (frac * 100).toFixed(frac < 0.01 ? 3 : 1) + '% of the range', 'nk-s', 'start');
              s += T(26, 370, 'tries: ' + fmt(bf.x) + '   ·   ' + fmt(bf.rate) + ' tries/s in your browser', 'nk-m', 'start');
              s += T(26, 392, bf.found ? '💥 found x = ' + fmt(bf.x) + ' → shared secret = B^x mod p = ' + fmt(modpow(B, bf.x, p)) + '. Broken.' : 'searching…', 'nk-t', 'start', bf.found ? 'style="fill:var(--bad)"' : '');
            }
            api.svg(SVG(W, 470, s));
          };
          let o;
          const mk = () => { const p = PRIMES[d.pi], mx = Math.min(p - 2, 2147483645); o = over(api, `<select class="sbtn" id="dh-p">${PRIMES.map((q, i) => `<option value="${i}" ${i === d.pi ? 'selected' : ''}>p = ${fmt(q)}</option>`).join('')}</select>` + slider('dh-a', 'a', 2, mx, d.a, 1, fmt(d.a)) + slider('dh-b', 'b', 2, mx, d.b, 1, fmt(d.b)) + btn('rnd', '🎲', false) + btn('bf', d.bf && !d.bf.found ? '■ Stop' : '🕵 Eve brute-forces', true)); return o; };
          mk();
          let run = 0;
          const stop = () => { run++; };
          const brute = () => {
            const p = PRIMES[d.pi], g = generator(p), A = modpow(g, d.a, p), my = ++run;
            d.bf = { x: 0, cur: 1, rate: 0, found: false, t0: performance.now() };
            anim(api, now => {
              if (my !== run) return false;
              const bf = d.bf, end = performance.now() + 14; let x = bf.x, cur = bf.cur;
              while (performance.now() < end) { for (let i = 0; i < 20000; i++) { x++; cur = cur * g % p; if (cur === A) { bf.found = true; break; } } if (bf.found) break; }
              bf.x = x; bf.cur = cur; bf.rate = x / Math.max(0.001, (performance.now() - bf.t0) / 1000);
              draw(); api.refresh(); if (bf.found) { mk(); return false; } return true;
            });
          };
          const wire = () => {
            o.querySelector('#dh-p').addEventListener('change', e => { stop(); d.pi = +e.target.value; const p = PRIMES[d.pi]; d.a = clamp(d.a, 2, p - 2); d.b = clamp(d.b, 2, p - 2); if (d.pi >= 2) { const r = rng(d.pi * 7 + 1); d.a = 2 + Math.floor(r() * (p - 4)); d.b = 2 + Math.floor(r() * (p - 4)); } d.bf = null; mk(); wire(); draw(); api.refresh(); });
            ['a', 'b'].forEach(k => o.querySelector('#dh-' + k).addEventListener('input', e => { stop(); d[k] = +e.target.value; d.bf = null; o.querySelector('#dh-' + k + '-v').textContent = fmt(d[k]); draw(); api.refresh(); }));
          };
          wire();
          onBtn(o, (b, dd) => {
            if (dd.a === 'rnd') { stop(); const p = PRIMES[d.pi]; d.a = 2 + Math.floor(Math.random() * (p - 4)); d.b = 2 + Math.floor(Math.random() * (p - 4)); d.bf = null; mk(); wire(); draw(); api.refresh(); }
            if (dd.a === 'bf') { if (d.bf && !d.bf.found) { stop(); d.bf.rate = d.bf.rate; mk(); wire(); draw(); } else { brute(); mk(); wire(); } }
          });
          api.onLeave(stop);
          draw();
        },
        code: st => { const d = st.dh, p = PRIMES[d.pi], g = generator(p), sq = sqmul(g, d.a, p), A = modpow(g, d.a, p), B = modpow(g, d.b, p); const show = sq.steps.slice(-7);
          return code('Python: pow(g, a, p) = square-and-multiply', [[`>>> p, g, a, b = ${p}, ${g}, ${d.a}, ${d.b}`, 'py'], [`>>> A = pow(g, a, p); B = pow(g, b, p)   # ${A}, ${B}`, 'py'], [`>>> pow(B, a, p) == pow(A, b, p) == ${modpow(B, d.a, p)}`, 'py'], ['True', 'txt'], [`# a = ${d.a} = 0b${sq.bits}: one squaring per bit, so ${sq.bits.length} steps`, 'py'], ...(sq.steps.length > 7 ? [['#   … ' + (sq.steps.length - 7) + ' earlier steps', 'py']] : []), ...show.map(([b, w, r]) => [`#   bit ${b}: ${w.padEnd(11)} → ${r}`, 'py']), ['# real keys: openssl genpkey -algorithm X25519', 'py']], [2]); },
        panel: st => { const d = st.dh, p = PRIMES[d.pi], bits = p.toString(2).length; return { title: 'Easy one way, hard the other', rows: [{ k: 'Compute A', sub: 'square-and-multiply', v: '≈ ' + Math.round(bits * 1.5) + ' mults' }, { k: 'Break A', sub: 'brute force', v: '≈ ' + fmt(p / 2) + ' tries' }, { k: 'Each extra bit', v: '×2 for Eve', hl: true }, { k: 'X25519 (real TLS)', sub: '≈ 2¹²⁸ steps at 10⁹/s', v: '10²² years' }], foot: 'Smarter attacks than brute force exist (baby-step giant-step, the number field sieve), which is why finite-field DH needs 2048+ bits while elliptic curves manage with 255.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The TLS 1.3 handshake', tag: 'Play',
        body: `<p>TLS 1.3 fits DH into <b>one round trip</b>. The <b>ClientHello</b> already carries a <b>key share</b>. The server answers with its own share, and from then on everything is encrypted: <b>EncryptedExtensions</b>, <b>Certificate</b>, <b>CertificateVerify</b> (a signature proving it owns the certificate) and <b>Finished</b>.</p>
               <p>Step through and click any message.</p>`,
        note: ['TLS 1.2 vs 1.3', 'TLS 1.2 needed <b>two</b> round trips and sent the certificate in the clear. TLS 1.3 (RFC 8446, 2018) also dropped RSA key exchange, CBC and SHA-1. If the client guesses the wrong group, a <b>HelloRetryRequest</b> costs one extra round trip.'],
        scene(api) {
          const h = api.st.hs;
          const draw = () => {
            const ms = hsMsgs(h.v, h.hrr), nfl = ms[ms.length - 1].fl + 1, cx = 215, sx = 475;
            let s = '', y = 52;
            s += T(cx, 22, 'CLIENT', 'nk-b') + T(sx, 22, 'SERVER', 'nk-b');
            // TCP handshake first (greyed)
                        const rowsH = []; for (let f = 0; f < nfl; f++) rowsH.push(Math.max(30, ms.filter(m => m.fl === f).length * 17 + 8));
            const total = 44 + rowsH.reduce((a, b) => a + b, 0);
            s += L(cx, 32, cx, 52 + total, 'thin') + L(sx, 32, sx, 52 + total, 'thin');
            s += L(cx, y, sx, y + 16, '', 'marker-end="url(#nk-ar)"') + T(345, y + 2, 'SYN', 'nk-s', 'middle', 'style="font-size:10px"');
            s += L(sx, y + 22, cx, y + 38, '', 'marker-end="url(#nk-ar)"') + T(345, y + 24, 'SYN-ACK  (TCP: 1 RTT)', 'nk-s', 'middle', 'style="font-size:10px"');
            y += 44;
            let idx = 0;
            for (let f = 0; f < nfl; f++) {
              const fm = ms.map((m, i) => ({ ...m, i })).filter(m => m.fl === f), dir = fm[0].d, rh = rowsH[f], shown = fm.some(m => m.i < h.k);
              const x1 = dir > 0 ? cx : sx, x2 = dir > 0 ? sx : cx, kind = fm[fm.length - 1].k;
              const cls = !shown ? 'thin dash' : kind === 'app' ? 'acc' : kind === 'hs' ? 'on' : '';
              s += L(x1, y + 4, x2, y + rh - 8, cls, shown ? `marker-end="url(#${kind === 'app' ? 'nk-ara' : kind === 'hs' ? 'nk-aro' : 'nk-ar'})"` : '');
              const tt = 1 + f * 0.5;
              s += T(345, y + rh / 2 - 8, (tt % 1 ? tt.toFixed(1) : tt) + ' RTT · ' + fmt(tt * h.rtt) + ' ms', 'nk-s', 'middle', 'style="font-size:9.5px;paint-order:stroke;stroke:var(--panel);stroke-width:4px"');
              fm.forEach((m, j) => {
                const yy = y + 2 + j * 17, vis = m.i < h.k, w = m.n.length * 6.7 + 26, sel = h.sel === m.i;
                const x = dir > 0 ? cx - 10 - w : sx + 10;
                const col = m.k === 'app' ? 'acc' : m.k === 'hs' ? 'on' : 'alt';
                s += `<g data-id="m:${m.i}" style="opacity:${vis ? 1 : 0.28}">` + R(x, yy, w, 15, col + (sel ? ' hot' : ''), 4, sel ? 'style="stroke-width:2.5"' : '') + T(x + 7, yy + 11.5, m.k === 'plain' ? '·' : '🔒', 'nk-s', 'start', 'style="font-size:9px"') + T(x + 19, yy + 11.5, esc(m.n), 'nk-s', 'start', `style="font-size:11px;font-weight:700${sel ? ';fill:#fff' : ';fill:var(--ink)'}"`) + '</g>';
              });
              y += rh;
            }
            // first byte marker
            const fb = 1 + nfl * 0.5;
            s += T(345, y + 6, 'first byte of the page at ' + fb + ' RTT = ' + fmt(fb * h.rtt) + ' ms', 'nk-t', 'middle', 'style="fill:var(--accent)"');
            // legend + selected message + key schedule
            const m = ms[Math.min(h.sel, ms.length - 1)];
            const by = Math.max(y + 18, 320);
            s += R(10, by, 670, 48, 'alt', 9) + T(22, by + 18, esc(m.n) + ' · ' + fmt(m.b) + ' bytes · ' + { plain: 'plaintext', hs: 'encrypted (handshake keys)', app: 'encrypted (application keys)' }[m.k], 'nk-t', 'start', 'style="font-size:12px"') + lines(22, by + 36, wrap(m.why, 100).slice(0, 1), 'nk-s');
            const ks = h.v === 13 ? ['ECDHE secret', 'HKDF-Extract', 'handshake keys', 'master secret', 'app keys'] : ['pre-master', 'PRF', 'master secret', 'key block', 'app keys'];
            const reached = ms.slice(0, h.k).reduce((a, mm) => Math.max(a, mm.k === 'app' ? 5 : mm.k === 'hs' ? 3 : mm.n === 'ServerHello' || mm.n === 'ClientKeyExchange' ? 2 : 0), 0);
            const ky = by + 58;
            ks.forEach((k, i) => { const x = 10 + i * 136, on = i < reached; s += R(x, ky, 124, 24, on ? (i >= 4 ? 'acc' : 'on') : '', 6) + T(x + 62, ky + 16, k, 'nk-s', 'middle', on ? 'style="fill:var(--ink);font-weight:800"' : ''); if (i < 4) s += L(x + 124, ky + 12, x + 135, ky + 12, '', 'marker-end="url(#nk-ar)"'); });
            api.svg(SVG(W, Math.max(470, ky + 34), s));
          };
          let o, tm = 0;
          const n = () => hsMsgs(h.v, h.hrr).length;
          const mk = () => { o = over(api, btn('next', '▶ Next', true) + btn('play', '↺ Replay', false) + btn('v', h.v === 13 ? 'Compare TLS 1.2' : 'Back to TLS 1.3', h.v === 12) + btn('hrr', 'HelloRetry', h.hrr, h.v === 12 ? 'disabled' : '') + slider('hs-r', 'RTT', 10, 300, h.rtt, 10, h.rtt + ' ms')); o.querySelector('#hs-r').addEventListener('input', e => { h.rtt = +e.target.value; o.querySelector('#hs-r-v').textContent = h.rtt + ' ms'; draw(); api.refresh(); }); };
          mk();
          const play = () => { clearInterval(tm); h.k = 0; draw(); tm = setInterval(() => { if (h.k >= n()) { clearInterval(tm); return; } h.k++; h.sel = h.k - 1; draw(); api.refresh(); }, 520); };
          api.onLeave(() => clearInterval(tm));
          onBtn(o, (b, d) => {
            if (d.a === 'next') { clearInterval(tm); h.k = h.k >= n() ? 1 : h.k + 1; h.sel = h.k - 1; }
            if (d.a === 'play') { play(); }
            if (d.a === 'v') { h.v = h.v === 13 ? 12 : 13; h.hrr = false; h.sel = 0; mk(); play(); }
            if (d.a === 'hrr') { h.hrr = !h.hrr; h.sel = 0; mk(); play(); }
            draw(); api.refresh();
          });
          onId(api, id => { const i = +id.split(':')[1]; h.sel = i; if (h.k <= i) h.k = i + 1; draw(); api.refresh(); });
          draw();
        },
        code: st => { const h = st.hs, all = hsMsgs(h.v, h.hrr), ver = h.v === 13 ? 'TLS 1.3' : 'TLS 1.2', ls = [['$ openssl s_client -connect example.com:443 ' + (h.v === 13 ? '-tls1_3' : '-tls1_2') + ' -msg', 'sh']], hl = [];
          all.forEach((m, i) => { if (/HTTP/.test(m.n)) return; const dir = m.d > 0 ? '>>>' : '<<<'; if (m.n === 'CCS + Finished') ls.push([`${dir} ${ver}, ChangeCipherSpec [length 0001]`, 'txt']); if (i === h.sel) hl.push(ls.length); ls.push([`${dir} ${ver}, Handshake [length ${Math.max(0, m.b - 4).toString(16).padStart(4, '0')}], ${m.n.replace('CCS + ', '')}`, 'txt']); });
          ls.push(['---', 'txt'], [h.v === 13 ? 'New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384' : 'New, TLSv1.2, Cipher is ECDHE-RSA-AES128-GCM-SHA256', 'txt'], ['Server Temp Key: X25519, 253 bits', 'txt']);
          return code('openssl s_client -msg (abridged)', ls, hl); },
        panel: st => { const h = st.hs, ms = hsMsgs(h.v, h.hrr), m = ms[h.sel] || ms[0], nfl = ms[ms.length - 1].fl + 1; return { title: m.n, rows: [...m.f.slice(0, 5).map(f => { const [k, ...v] = f.split(': '); return v.length ? { k, v: v.join(': ') } : { k: f, v: '' }; }), { k: 'Time to first byte', sub: 'TCP + TLS + request', v: fmt((1 + nfl * 0.5) * h.rtt) + ' ms', hl: true }], foot: '<b>{ }</b> encrypted with handshake keys, <b>[ ]</b> with application keys. Keys come from the DH secret through <b>HKDF</b>, mixed with a hash of every message so far, so tampering with any byte breaks Finished.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Certificates and the chain of trust', tag: 'Play',
        body: `<p>DH gives a key, but with whom? The server sends a <b>certificate</b>: its public key and name, <b>signed</b> by a <b>certificate authority</b>. That CA's certificate is signed by a <b>root</b> your OS or browser already trusts. The browser checks each link up to that root.</p>
               <p>Click a certificate. Break the chain, then verify.</p>`,
        note: ['Shorter lives', 'Let\'s Encrypt certificates last <b>90 days</b>, and the CA/Browser Forum is cutting the maximum for all CAs to <b>47 days</b> by 2029. Revocation lists work badly, so short lifetimes limit how long a stolen key stays useful.'],
        scene(api) {
          const c = api.st.ch;
          const draw = () => {
            const ch = chainOf(c.brk), v = verifyChain(c.brk);
            let s = '';
            const card = (cert, y, ghost, why) => {
              const sel = c.sel === cert.id, isRoot = cert.id === 'root';
              let r = `<g data-id="${cert.id}" style="opacity:${ghost ? 0.4 : 1}">` + R(14, y, 300, 92, (sel ? 'on' : isRoot ? 'acc' : 'alt') + (ghost ? ' ghost' : ''), 10);
              r += T(28, y + 22, (isRoot ? '🏛 ' : cert.id === 'int' ? '🏢 ' : '🌐 ') + esc(cert.cn), 'nk-b', 'start', 'style="font-size:13.5px"');
              r += T(28, y + 42, 'issuer: ' + esc(cert.iss), 'nk-s', 'start') + T(28, y + 58, 'valid: ' + cert.nb + ' → ' + cert.na, 'nk-s', 'start', c.brk === 'exp' && cert.id === 'leaf' ? 'style="fill:var(--bad)"' : '') + T(28, y + 74, cert.key + ' · ' + cert.ca, 'nk-s', 'start');
              if (why) r += T(300, y + 22, why, 'nk-s', 'end', 'style="fill:var(--bad);font-weight:800"');
              return r + '</g>';
            };
            s += card(ch[0], 16, false) + card(ch[1], 140, c.brk === 'self' || c.brk === 'miss', c.brk === 'miss' ? 'not sent' : c.brk === 'self' ? 'unused' : '') + card(ch[2], 264, false);
            const sig = (y1, y2, ok, lab) => L(164, y1, 164, y2, ok ? 'acc' : 'bad dash', `marker-end="url(#${ok ? 'nk-ara' : 'nk-arb'})"`) + T(176, (y1 + y2) / 2 + 4, lab, 'nk-s', 'start');
            s += sig(108, 138, c.brk !== 'self' && c.brk !== 'miss', 'signs') + sig(232, 262, c.brk !== 'self' && c.brk !== 'miss', 'signs');
            if (c.brk === 'self') s += P('M314,300 C350,300 350,330 314,330', 'bad', 'marker-end="url(#nk-arb)"') + T(330, 350, 'signs itself', 'nk-s', 'start', 'style="fill:var(--bad)"');
            // trust store
            s += R(350, 16, 326, 92, 'alt', 10) + T(364, 36, '🔐 Your trust store (≈150 roots)', 'nk-b', 'start', 'style="font-size:12.5px"');
            ['ISRG Root X1', 'DigiCert Global G2', 'GTS Root R1', 'USERTrust RSA …'].forEach((r, i) => { s += T(364 + (i % 2) * 160, 58 + Math.floor(i / 2) * 18, (i === 0 ? '✓ ' : '· ') + r, 'nk-s', 'start', i === 0 ? 'style="fill:var(--accent);font-weight:800"' : ''); });
            s += T(364, 96, 'shipped with your OS / browser', 'nk-s', 'start', 'style="font-size:10px"');
            // checks
            s += T(354, 136, 'BROWSER CHECKS (leaf first)', 'nk-s', 'start', 'style="font-weight:800"');
            v.ck.forEach(([t, ok], i) => { if (i >= c.vk) return; s += `<g class="nk-pop">` + T(356, 160 + i * 22, ok ? '✓' : '✗', 'nk-b', 'start', `style="fill:${ok ? '#3fa34d' : 'var(--bad)'}"`) + T(376, 160 + i * 22, esc(t), 'nk-s', 'start', 'style="font-size:10.5px"') + '</g>'; });
            const done = c.vk >= v.ck.length;
            if (done) s += R(14, 372, 662, 40, v.err ? 'badsoft' : 'goodsoft', 10) + T(345, 397, v.err ? '⚠ ' + v.err[2] + '   (openssl: error ' + v.err[0] + ', ' + v.err[1] + ')' : '🔒 Connection is secure: chain ends at a trusted root', 'nk-b', 'middle', 'style="font-size:12.5px"');
            api.svg(SVG(W, 470, s));
          };
          let tm = 0;
          const verify = () => { clearInterval(tm); c.vk = 0; draw(); const n = verifyChain(c.brk).ck.length; tm = setInterval(() => { c.vk++; draw(); api.refresh(); if (c.vk >= n) clearInterval(tm); }, 380); };
          api.onLeave(() => clearInterval(tm));
          const mk = () => over(api, Object.entries(BREAKS).map(([k, l]) => btn('brk', l, c.brk === k, `data-k="${k}"`)).join('') + btn('ver', '▶ Verify', true));
          const o = mk();
          onBtn(o, (b, d) => { if (d.a === 'brk') { c.brk = d.k; mk(); } verify(); api.refresh(); });
          onId(api, id => { c.sel = id; draw(); api.refresh(); });
          draw();
        },
        code: st => { const c = st.ch, ch = chainOf(c.brk), v = verifyChain(c.brk), L0 = ch[2];
          const dn = { root: 'C = US, O = Internet Security Research Group, CN = ISRG Root X1', int: 'C = US, O = Let\'s Encrypt, CN = R11' };
          const head = c.brk === 'self' ? [['depth=0 CN = www.example.com', 'txt'], ['verify error:num=18:self-signed certificate', 'txt']]
            : c.brk === 'miss' ? [['depth=0 CN = www.example.com', 'txt'], ['verify error:num=20:unable to get local issuer certificate', 'txt'], ['verify error:num=21:unable to verify the first certificate', 'txt']]
            : [['depth=2 ' + dn.root, 'txt'], ['depth=1 ' + dn.int, 'txt'], ['depth=0 CN = ' + L0.cn, 'txt'], ...(c.brk === 'exp' ? [['verify error:num=10:certificate has expired', 'txt']] : c.brk === 'host' ? [['verify error:num=62:hostname mismatch', 'txt']] : [])];
          const chain = [[' 0 s:CN = ' + L0.cn, 'txt'], ['   i:' + (c.brk === 'self' ? 'CN = www.example.com' : dn.int), 'txt'], ['   v:NotBefore: ' + L0.nb + '; NotAfter: ' + L0.na, 'txt'], ...(c.brk === 'self' || c.brk === 'miss' ? [] : [[' 1 s:' + dn.int, 'txt'], ['   i:' + dn.root, 'txt']])];
          const all = [['$ openssl s_client -connect www.example.com:443 -servername www.example.com -verify_hostname www.example.com', 'sh'], ...head, ['---', 'txt'], ['Certificate chain', 'txt'], ...chain, ['---', 'txt'], ['Verify return code: ' + (v.err ? v.err[0] + ' (' + v.err[1] + ')' : '0 (ok)'), 'txt']];
          return code('openssl s_client: the chain the server sent', all, [all.length - 1]); },
        panel: st => { const c = st.ch, cert = chainOf(c.brk).find(x => x.id === c.sel); return { title: cert.cn, rows: [{ k: 'Subject', v: 'CN=' + cert.cn }, { k: 'Issuer', v: cert.iss }, { k: 'Not after', v: cert.na }, { k: 'Public key', v: cert.key }, { k: 'Basic constraints', v: cert.ca }, ...(cert.san ? [{ k: 'SAN', sub: 'names it is valid for', v: cert.san, hl: true }] : [{ k: 'Signature', v: cert.sig, hl: true }])], foot: 'Browsers match the hostname against <b>SAN</b> (Subject Alternative Name), not CN. The root is not sent: it must already be in the trust store, or the chain is rejected.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Forward secrecy, 0-RTT and CT', tag: 'Deep dive',
        body: `<p>Three expert details. <b>Forward secrecy</b>: steal a server's key years later and you still cannot read old traffic, thanks to throwaway DH keys. <b>0-RTT</b>: resumed clients may send data in the first packet, but an attacker can <b>replay</b> it. <b>Certificate Transparency</b>: every certificate goes into public append-only logs.</p>
               <p>Pick a tab and try to break each one.</p>`,
        note: ['Harvest now, decrypt later', 'Forward secrecy does not help if the DH maths itself falls. A large quantum computer would break X25519, so traffic recorded today could be read later. That is why browsers already add the post-quantum <b>X25519MLKEM768</b> key share.'],
        scene(api) {
          const d = api.st.dd;
          const SESS = [['Mon', 'login: alice / hunter2'], ['Tue', 'payroll.csv'], ['Wed', 'lab results'], ['Thu', 'private chat'], ['Fri', 'card 4111 …']];
          const drawFS = () => {
            let s = T(345, 26, 'EVE RECORDS EVERY ENCRYPTED SESSION (2025)', 'nk-s', 'middle', 'style="font-weight:800"');
            SESS.forEach(([dy, txt], i) => { const x = 14 + i * 134, open = d.stolen && d.kx === 'rsa'; s += R(x, 38, 126, 82, open ? 'badsoft' : 'alt', 10) + T(x + 63, 60, dy, 'nk-b') + T(x + 63, 86, open ? '🔓' : '🔒', 'nk-h') + T(x + 63, 108, open ? txt : hexBytes(dy, 5).join(' '), 'nk-s', 'middle', `style="font-size:10px${open ? ';fill:var(--bad);font-weight:800' : ''}"`); });
            const rsa = d.kx === 'rsa';
            s += R(14, 138, 662, 120, 'alt', 10);
            s += T(30, 160, rsa ? 'RSA KEY TRANSPORT (TLS 1.2 only)' : 'ECDHE (always in TLS 1.3)', 'nk-b', 'start', 'style="font-size:13px"');
            s += lines(30, 182, rsa ? ['The client picks a pre-master secret and encrypts it with the', 'server\'s long-term RSA public key. Every session\'s key is', 'locked by the same server key, for as long as it is in use.'] : ['Each session makes fresh DH secrets a and b, derives keys, then', 'deletes them. The long-term key only SIGNS the handshake', '(CertificateVerify); it never encrypts a session key.'], 'nk-s', 'start', 16);
            s += T(30, 244, rsa ? 'one key opens every recording' : 'nothing left to steal for past sessions', 'nk-t', 'start', `style="fill:${rsa ? 'var(--bad)' : 'var(--accent)'}"`);
            if (d.stolen) s += R(14, 274, 662, 56, rsa ? 'badsoft' : 'goodsoft', 10) + T(345, 298, rsa ? '💥 2027: key leaks → Eve decrypts all five recorded sessions' : '💥 2027: key leaks → old sessions stay sealed', 'nk-b', 'middle', 'style="font-size:13px"') + T(345, 318, rsa ? 'This is how the NSA-style "collect it all" model pays off.' : 'Eve can now impersonate the server until the cert is revoked, but the past is safe.', 'nk-s');
            else s += T(345, 304, 'Press "Leak the key" to jump two years ahead.', 'nk-s');
            return s;
          };
          const drawZ = () => {
            let s = '';
            const node = (x, t, sub, cls) => R(x - 80, 22, 160, 54, cls, 10) + T(x, 45, t, cls === 'dark' ? 'nk-wb' : 'nk-b') + T(x, 63, sub, cls === 'dark' ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10.5px"');
            s += node(100, 'Client', 'has a resumption ticket', 'acc') + node(345, 'Eve', 'copies packets', 'badsoft') + node(590, 'bank server', 'balance $' + d.bal, 'dark');
            s += L(180, 49, 265, 49, 'on', 'marker-end="url(#nk-aro)"') + L(425, 49, 510, 49, 'on', 'marker-end="url(#nk-aro)"');
            s += R(14, 92, 662, 48, 'alt', 9) + T(30, 112, 'ClientHello + pre_shared_key (ticket) + early_data: "POST /pay?to=carol&$=100"', 'nk-m', 'start', 'style="font-size:11px"') + T(30, 130, 'encrypted with a key from the ticket: Eve cannot read it, but she can send the same bytes again', 'nk-s', 'start');
            s += T(30, 166, 'SERVER POLICY: ' + (d.zm === 'unsafe' ? 'accept any request as 0-RTT early data' : 'early data only for safe GETs; single-use tickets'), 'nk-t', 'start', `style="fill:${d.zm === 'unsafe' ? 'var(--bad)' : 'var(--accent)'}"`);
            d.log.slice(-6).forEach((l, i) => { s += R(14, 180 + i * 34, 662, 28, l[0] === 'bad' ? 'badsoft' : l[0] === 'good' ? 'goodsoft' : 'alt', 7) + T(28, 199 + i * 34, esc(l[1]), 'nk-s', 'start', 'style="font-size:11px;fill:var(--ink)"'); });
            if (!d.log.length) s += T(345, 220, 'Send the 0-RTT payment, then replay Eve\'s copy.', 'nk-s');
            return s;
          };
          const drawCT = () => {
            const lv = merkle(d.ct), n = d.ct.length, X = {};
            let s = '';
            lv[0].forEach((_, i) => { X['0:' + i] = 50 + i * (590 / 7); });
            for (let li = 1; li < lv.length; li++) for (let i = 0; i < lv[li].length; i++) { const a = X[(li - 1) + ':' + 2 * i], b = X[(li - 1) + ':' + (2 * i + 1)]; X[li + ':' + i] = b === undefined ? a : (a + b) / 2; }
            const Y = li => 290 - li * (230 / Math.max(1, lv.length - 1));
            // audit path for the selected leaf
            const path = new Set(), sib = new Set(); let k = d.sel;
            for (let li = 0; li < lv.length; li++) { path.add(li + ':' + k); const sb = k ^ 1; if (li < lv.length - 1 && sb < lv[li].length) sib.add(li + ':' + sb); k = k >> 1; }
            for (let li = 1; li < lv.length; li++) for (let i = 0; i < lv[li].length; i++) { [2 * i, 2 * i + 1].forEach(c => { if (c < lv[li - 1].length) s += L(X[li + ':' + i], Y(li) + 13, X[(li - 1) + ':' + c], Y(li - 1) - 13, path.has(li + ':' + i) && path.has((li - 1) + ':' + c) ? 'acc' : 'thin'); }); }
            lv.forEach((row, li) => row.forEach((hv, i) => { const key = li + ':' + i, x = X[key], y = Y(li); const cls = path.has(key) ? 'on' : sib.has(key) ? 'acc' : li === 0 && i === d.rogue ? 'badsoft' : 'alt'; s += `<g ${li === 0 ? `data-id="ct:${i}"` : ''}>` + R(x - 30, y - 13, 60, 26, cls, 6) + T(x, y + 4, hv, 'nk-m', 'middle', 'style="font-size:11px"') + '</g>'; }));
            s += T(X[(lv.length - 1) + ':0'] + 40, Y(lv.length - 1) + 4, '← signed tree head (root)', 'nk-s', 'start');
            d.ct.forEach((nm, i) => { s += T(X['0:' + i], 322, esc(nm.length > 13 ? nm.slice(0, 12) + '…' : nm), 'nk-s', 'middle', `style="font-size:10px${i === d.rogue ? ';fill:var(--bad);font-weight:800' : ''}"`); });
            s += T(14, 348, 'Click a certificate: orange hashes are its inclusion proof (' + (lv.length - 1) + ' hashes for ' + n + ' entries; log₂ n).', 'nk-s', 'start');
            s += R(14, 360, 662, 44, d.rogue >= 0 ? 'badsoft' : 'goodsoft', 10) + T(345, 387, d.rogue >= 0 ? '🚨 bank.example\'s monitor: unexpected certificate from "Shady CA". Revoke and distrust!' : '👀 bank.example runs a log monitor: no unexpected certificates', 'nk-b', 'middle', 'style="font-size:12.5px"');
            return s;
          };
          const draw = () => api.svg(SVG(W, 470, d.tab === 'fs' ? drawFS() : d.tab === 'z' ? drawZ() : drawCT()));
          const tabs = () => [['fs', 'Forward secrecy'], ['z', '0-RTT replay'], ['ct', 'Cert Transparency']].map(([k, l]) => btn('tab', l, d.tab === k, `data-k="${k}"`)).join('') + '<span style="flex-basis:100%;height:0"></span>';
          const acts = () => d.tab === 'fs' ? btn('kx', 'RSA key exchange', d.kx === 'rsa', 'data-k="rsa"') + btn('kx', 'ECDHE', d.kx === 'ecdhe', 'data-k="ecdhe"') + btn('steal', d.stolen ? '↺ Back to 2025' : '💥 Leak the key', false)
            : d.tab === 'z' ? btn('send', '📨 Send 0-RTT payment', false) + btn('replay', '🔁 Eve replays it', false) + btn('pol', d.zm === 'unsafe' ? 'Policy: accept all' : 'Policy: GET only', d.zm === 'safe')
            : btn('add', '＋ Issue cert', false) + btn('rogue', '⚠ Rogue cert', false) + btn('rst', '↺', false);
          const mk = () => over(api, tabs() + acts());
          const o = mk();
          const NAMES = ['api.example', 'cdn.example', 'docs.example', 'pay.example', 'mail.example', 'img.example'];
          onBtn(o, (b, x) => {
            const a = x.a;
            if (a === 'tab') d.tab = x.k;
            if (a === 'kx') { d.kx = x.k; d.stolen = false; }
            if (a === 'steal') d.stolen = !d.stolen;
            if (a === 'send') { if (d.zm === 'unsafe') { d.bal -= 100; d.log.push(['ok', 'Client: 0-RTT POST accepted immediately → paid carol $100']); } else { d.log.push(['ok', 'Server: POST is not safe in 0-RTT → rejects early data; client resends after the handshake']); d.bal -= 100; d.log.push(['good', 'Client: 1-RTT POST → paid carol $100 (once)']); } }
            if (a === 'replay') { if (d.zm === 'unsafe') { d.bal -= 100; d.log.push(['bad', 'Eve: replays the same bytes → server accepts again → carol paid $100 AGAIN']); } else d.log.push(['good', 'Eve: replay → ticket already used, early data rejected; she has no keys to go further']); }
            if (a === 'pol') { d.zm = d.zm === 'unsafe' ? 'safe' : 'unsafe'; d.log = []; d.bal = 500; }
            if (a === 'add' && d.ct.length < 8) { d.ct.push(NAMES.find(nm => !d.ct.includes(nm)) || 'x.example'); d.sel = d.ct.length - 1; }
            if (a === 'rogue' && d.ct.length < 8 && d.rogue < 0) { d.ct.push('bank.example'); d.rogue = d.ct.length - 1; d.sel = d.rogue; }
            if (a === 'rst') { d.ct = d.ct.slice(0, 5); d.rogue = -1; d.sel = 2; }
            mk(); draw(); api.refresh();
          });
          onId(api, id => { if (id.startsWith('ct:')) { d.sel = +id.slice(3); draw(); api.refresh(); } });
          draw();
        },
        code: st => { const d = st.dd;
          if (d.tab === 'fs') return code('Which key exchange did we get?', [['$ openssl s_client -connect example.com:443 -tls1_2 -cipher AES128-GCM-SHA256', 'sh'], ['New, TLSv1.2, Cipher is AES128-GCM-SHA256', 'txt'], ['# no "Server Temp Key" line: RSA key transport, no forward secrecy', 'sh'], ['$ openssl s_client -connect example.com:443 -tls1_3', 'sh'], ['New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384', 'txt'], ['Server Temp Key: X25519, 253 bits', 'txt'], ['# an ephemeral (temporary) DH key: forward secret', 'sh']], [d.kx === 'rsa' ? 2 : 5]);
          if (d.tab === 'z') return code('Testing 0-RTT with openssl', [['$ openssl s_client -connect example.com:443 -sess_out s.pem', 'sh'], ['# …later, resume and send early data:', 'sh'], ['$ openssl s_client -connect example.com:443 -sess_in s.pem -early_data req.txt', 'sh'], [d.zm === 'unsafe' ? 'Early data was accepted' : 'Early data was rejected', 'txt'], ['# servers that do accept it mark the request:', 'sh'], ['Early-Data: 1', 'http'], ['# and the app may answer 425 Too Early (RFC 8470)', 'sh']], [3]);
          return code('Search the CT logs yourself', [['$ curl -s "https://crt.sh/?q=example.com&output=json" | jq ".[0]"', 'sh'], ['{ "issuer_name": "C=US, O=DigiCert Inc, CN=…",', 'txt'], ['  "common_name": "www.example.com",', 'txt'], ['  "not_before": "2026-01-15T00:00:00", … }', 'txt'], ['$ openssl x509 -in leaf.pem -noout -text | grep -A2 "CT Precert"', 'sh'], ['    CT Precertificate SCTs:', 'txt'], ['        Signed Certificate Timestamp: Log ID: …', 'txt']], [5]); },
        panel: st => { const d = st.dd;
          if (d.tab === 'fs') return { title: 'Forward secrecy', rows: [{ k: 'Key exchange', v: d.kx === 'rsa' ? 'RSA' : 'ECDHE' }, { k: 'Session keys from', v: d.kx === 'rsa' ? 'server key' : 'fresh DH', hl: true }, { k: 'Old sessions after leak', v: d.kx === 'rsa' ? 'readable' : 'sealed' }, { k: 'TLS 1.3', v: 'ECDHE only' }], foot: 'TLS 1.3 removed RSA key transport, so every TLS 1.3 connection is forward secret. Session ticket keys must be rotated too, or they become a long-term key.' };
          if (d.tab === 'z') return { title: '0-RTT early data', rows: [{ k: 'Saves', v: '1 RTT' }, { k: 'Replayable', v: 'yes', hl: true }, { k: 'Balance', v: '$' + d.bal }, { k: 'Safe for', v: 'idempotent GET' }], foot: 'Early data has no fresh server input, so the server cannot tell an original from a copy. TLS 1.3 (RFC 8446 §8) leaves it to the application: single-use tickets, a replay cache, or GET-only.' };
          const lv = merkle(d.ct); return { title: 'Certificate Transparency', rows: [{ k: 'Entries', v: d.ct.length }, { k: 'Root (STH)', v: lv[lv.length - 1][0], hl: true }, { k: 'Proof size', sub: 'log₂ n hashes', v: lv.length - 1 }, { k: 'Chrome requires', v: '2+ SCTs' }], foot: 'A CA must log a certificate before browsers accept it, and gets back a signed timestamp (SCT) to embed. Domain owners watch the logs, so mis-issuance (like DigiNotar in 2011 or Symantec\'s test certs in 2015) gets caught.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>TLS = a <b>DH key exchange</b> (fresh keys, forward secret) + a <b>certificate</b> chain (who you are talking to) + <b>authenticated encryption</b> on every record. TLS 1.3 does it in one round trip. Click a slab. Next: making it all fast with CDNs.</p>`,
        quiz: [
          { q: 'Eve sees p, g, A = gᵃ mod p and B = gᵇ mod p. What does she still need to get the shared secret?', o: ['Nothing: she can multiply A and B', 'a or b, which means solving a discrete logarithm', 'The server\'s certificate', 'The cipher suite name'], a: 1, why: 'gᵃᵇ needs one exponent; A·B = gᵃ⁺ᵇ is useless.' },
          { q: 'Why does a TLS 1.3 handshake take one round trip instead of two?', o: ['It skips the certificate', 'The ClientHello already includes a key share', 'It uses UDP', 'It reuses the TCP handshake'], a: 1, why: 'The client guesses the group and sends its DH public key in the first message.' },
          { q: 'A server\'s private key is stolen. With ECDHE, what can the thief do?', o: ['Decrypt all recorded past sessions', 'Impersonate the server until the certificate is revoked or expires', 'Nothing at all', 'Read other sites\' traffic'], a: 1, why: 'Forward secrecy protects the past; the key still signs CertificateVerify for future fakes.' },
        ],
        scene(api) { recap(api, [['dd', 'FORWARD', 'throwaway keys protect the past'], ['cert', 'CERTS', 'signed chain up to a trusted root'], ['hs', 'TLS 1.3', 'key share in ClientHello: 1 RTT'], ['dh', 'DH', 'gᵃᵇ mod p: public mix, shared secret'], ['why', 'HTTPS', 'private, unmodified, authentic']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Three promises', sub: 'secrecy, integrity, identity', v: 'TLS' }, { k: 'Diffie–Hellman', sub: 'X25519 in practice', v: 'key' }, { k: 'Handshake', sub: 'TLS 1.3', v: '1 RTT' }, { k: 'Chain of trust', sub: 'leaf → R11 → root', v: 'certs' }, { k: 'Forward secrecy', sub: 'ECDHE', v: 'always' }, { k: '0-RTT', sub: 'resumed, replayable', v: 'GET only' }] }),
      },
    ],
  });
})();
