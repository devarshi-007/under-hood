// Lesson · Loading a Web Page
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage.web-still svg.scene{animation:none}
    svg .box.web-ok .ft{fill:var(--accent)} svg .box.web-ok .fr{fill:var(--accent-ink)}
    svg .box.web-bad .ft{fill:var(--bad)} svg .box.web-blue .ft{fill:#4d8dff} svg .box.web-pink .ft{fill:#e46aa7}
    svg .box.web-sel .ft{fill:var(--on)}
    .web-f text{font-family:var(--mono);font-weight:700;font-size:13px;fill:var(--ink)}
    .web-f .sub{fill:var(--ink2);font-size:12px;font-weight:600} .web-f .wh{fill:#fff}
    .web-f .node{fill:var(--panel);stroke:var(--ink);stroke-width:2} .web-f .node.on{fill:var(--on-soft);stroke:var(--on)}
    .web-f .edge{stroke:var(--ink3);stroke-width:2;fill:none}
    .web-f .pane{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    .web-f .wire{fill:none;stroke:var(--accent);stroke-width:1.5;stroke-dasharray:5 4}
    .web-f .bar{rx:5} .web-f .grid{stroke:var(--line)} .web-f .head{stroke:var(--ink);stroke-width:2.5}
    .web-f .blob{stroke:var(--ink);stroke-width:2}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const put = (api, html) => { if (api.stage.dataset.drawn) api.stage.classList.add('web-still'); api.stage.dataset.drawn = 1; api.svg(html); };
  const dyn = (api, html) => { const g = api.stage.querySelector('.dyn'); if (g) g.innerHTML = html; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const IPV = '203.0.113.80';

  // a packet flying between two iso points (centre of top faces)
  const flyer = (a, b, t, cls, label, lift = 24) => {
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t + Math.sin(Math.PI * t) * 0.8;
    return Iso.box(x - 0.25, y - 0.25, z, 0.5, 0.5, 0.4, { cls }) + (label ? Iso.pill(x, y, z + 0.4, label, cls === 'on' ? 'on' : 'acc', lift) : '');
  };
  // run a list of hops [from, to, label, cls] with a tween; calls back after each hop
  function runHops(api, hops, pos, onHop, speed = 0.045) {
    let i = 0, t = 0;
    const iv = setInterval(() => {
      const h = hops[i]; t += speed;
      if (t >= 1) { t = 0; i++; onHop(i); if (i >= hops.length) { clearInterval(iv); dyn(api, ''); return; } }
      const g = hops[i]; dyn(api, flyer(pos[g[0]], pos[g[1]], t, g[3] || 'on', g[2]));
      void h;
    }, 30);
    return () => clearInterval(iv);
  }

  // ---------- DNS ----------
  const DN = { PC: [0, 4.6, 'YOU', 0.8], RES: [4.6, 4.6, 'RESOLVER', 1.1], ROOT: [0.6, 0.3, 'ROOT', 1.3], COM: [4.6, 0.3, '.COM', 1.3], AUTH: [8.6, 0.3, 'AUTH', 1.3] };
  const DPOS = Object.fromEntries(Object.entries(DN).map(([k, [x, y, , h]]) => [k, [x + 0.8, y + 0.8, h]]));
  const DHOPS = [['PC', 'RES', 'www.example.com?'], ['RES', 'ROOT', 'www.example.com?'], ['ROOT', 'RES', 'ask .com', 'web-ok'], ['RES', 'COM', 'www.example.com?'],
    ['COM', 'RES', "ask example.com's servers", 'web-ok'], ['RES', 'AUTH', 'www.example.com?'], ['AUTH', 'RES', IPV, 'web-ok'], ['RES', 'PC', IPV, 'web-ok']];
  const DMS = [5, 12, 12, 14, 14, 18, 18, 5];

  // ---------- handshake ----------
  const HS = [['SYN', 1, 'tcp'], ['SYN-ACK', -1, 'tcp'], ['ACK + ClientHello 🔑', 1, 'tls'], ['ServerHello 🔑 + certificate', -1, 'tls'], ['Finished + GET / 🔒', 1, 'http']];

  // ---------- HTTP ----------
  const ROUTES = {
    '/': { code: 200, txt: 'OK', type: 'text/html; charset=utf-8', body: ['<!doctype html>', '<html><head><title>News</title>', '...'], len: 5120 },
    '/old-page': { code: 301, txt: 'Moved Permanently', type: 'text/html', loc: 'https://www.example.com/new-page', body: [], len: 0 },
    '/nope': { code: 404, txt: 'Not Found', type: 'text/html', body: ['<h1>Page not found</h1>'], len: 23 },
    '/api/time': { code: 200, txt: 'OK', type: 'application/json', body: ['{"now": "2026-12-05T10:00:00Z"}'], len: 31 },
  };

  // ---------- paint mixing ----------
  const hsl = (h, s = 75, l = 50) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
  const mix = (...cs) => cs[0].map((_, i) => cs.reduce((a, c) => a + c[i], 0) / cs.length);
  const rgb = c => `rgb(${c.map(Math.round).join(',')})`;
  const PUB = [245, 205, 60];

  // ---------- render pipeline ----------
  const PIPE = ['Parse HTML → DOM', 'Apply CSS', 'Layout', 'Paint pixels'];

  // ---------- latency ----------
  const phases = st => {
    const R = st.rtt, P = [];
    P.push(['DNS lookup', st.dnsC ? 0 : 30 + R, 'var(--ink3)']);
    if (!st.reuse) { if (st.h3) P.push(['QUIC + TLS handshake', R, '#4d8dff']); else { P.push(['TCP handshake', R, '#4d8dff']); P.push(['TLS handshake', R, '#7c6cf0']); } }
    P.push(['Request → first byte', R + 20, 'var(--accent)']);
    P.push(['Download HTML', 15, 'var(--on)']);
    P.push(['Parse, layout, paint', 40, '#e46aa7']);
    return P;
  };

  Course.register({
    id: 'web',
    state: () => ({ url: 'https://www.example.com/news/today?lang=en', part: 'host', dns: { i: 0, cached: false, ms: 0, busy: false }, hs: 0,
      my: 200, sv: 330, mixed: false, path: '/', resp: null, hText: 'Hello, web!', pipe: 0, rtt: 70, dnsC: false, reuse: false, h3: false, playT: -1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Type a URL', tag: 'Concept',
        body: `<p>Everything starts with a <b>URL</b>. The browser splits it into parts: the <b>scheme</b> (how to talk), the <b>host</b> (which computer), the <b>path</b> (which page) and an optional <b>query</b>.</p>
               <p>Edit the address and click a part.</p>`,
        note: ['First problem', 'Routers only understand IP addresses, not names. So before anything else the browser must turn <code>www.example.com</code> into numbers. That\'s the next step.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let u; try { u = new URL(st.url); } catch { u = null; }
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.35, 15, 3.4, 0.35, { cls: 'board' });
            if (!u) { s += Iso.pill(7, 1.2, 0.2, 'not a valid URL yet…', 'soft blink', 30); put(api, Iso.svg(s, 30, 600, 340)); return; }
            const parts = [['scheme', u.protocol.replace(':', ''), 'web-pink'], ['host', u.hostname, 'web-blue'], ['port', u.port || (u.protocol === 'http:' ? '80' : '443'), 'ghost'], ['path', u.pathname, 'on'], ['query', u.search ? u.search.slice(1) : '', 'web-ok']].filter(p => p[1] !== '');
            let x = 0;
            parts.forEach(([k, v, cls]) => {
              const w = Math.max(1.6, Math.min(6, v.length * 0.27 + 0.6)), sel = st.part === k;
              s += Iso.box(x, 0.4, 0, w, 1.2, sel ? 1.2 : 0.7, { cls: 'click ' + cls, id: k, extra: Iso.textL(x + w / 2, 1.6, sel ? 0.6 : 0.35, v.length > 22 ? v.slice(0, 21) + '…' : v, cls === 'ghost' ? 'dark' : '', 11) });
              s += Iso.pill(x + w / 2, 1.0, sel ? 1.2 : 0.7, k + (k === 'port' && !u.port ? ' (default)' : ''), sel ? 'acc' : 'soft', sel ? 34 : 22);
              x += w + 0.25;
            });
            put(api, Iso.svg(s, 30, 600, 340));
          };
          onClick(api, id => { st.part = id; draw(); api.refresh(); });
          const o = api.overlay(`<input class="sinput" id="u" value="${esc(st.url)}" style="width:560px;font-size:14px" autocomplete="off" spellcheck="false">`, 'bottom');
          o.querySelector('#u').oninput = e => { st.url = e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => { let u; try { u = new URL(st.url); } catch { return { title: 'Parsing (JavaScript)', lines: ['<span class="k">new</span> URL(<span class="s">"' + esc(st.url) + '"</span>)', '<span class="c">// TypeError: Invalid URL</span>'] }; }
          const L = [['protocol', u.protocol, 'scheme'], ['hostname', u.hostname, 'host'], ['port', u.port || '(default)', 'port'], ['pathname', u.pathname, 'path'], ['search', u.search || '""', 'query']];
          return { title: 'Parsing (JavaScript)', lines: ['u = <span class="k">new</span> URL(location)'].concat(L.map(([k, v]) => `u.${k.padEnd(9)} <span class="c">// </span><span class="s">${esc(v)}</span>`)), hl: [1 + L.findIndex(l => l[2] === st.part)] }; },
        panel: st => ({ title: 'What each part means', rows: [['scheme', 'https = HTTP + encryption'], ['host', 'the computer to talk to'], ['port', '443 for https, 80 for http'], ['path', 'which page on that computer'], ['query', 'extra options for the page']].map(([k, sub]) => ({ k, sub, v: '', hl: st.part === k })).map(r => ({ ...r, v: r.hl ? '◀' : '·' })) }),
      },
      // 2 ─────────────────────────────
      {
        title: 'DNS: the phone book', tag: 'Play',
        body: `<p><b>DNS</b> turns names into IP addresses. Your computer asks a <b>resolver</b>, which walks the tree: the <b>root</b> servers point to the <b>.com</b> servers, which point to <b>example.com's own</b> server, which knows the answer.</p>
               <p>Step through a lookup, then look it up again.</p>`,
        note: ['13 names, 1,000+ machines', 'There are 13 root server names (a to m), but each is copied to hundreds of machines worldwide, and your query goes to the nearest one.'],
        scene(api) {
          const st = api.st, D = st.dns; let stop = () => { };
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.6, -0.4, -0.35, 11.4, 7.2, 0.35, { cls: 'board' });
            const path = D.cached ? [] : DHOPS.slice(0, D.i);
            path.forEach(([a, b]) => s += Iso.line([[DPOS[a][0], DPOS[a][1], 0], [DPOS[b][0], DPOS[b][1], 0]], 'wire'));
            const order = Object.entries(DN).sort((a, b) => (a[1][0] + a[1][1]) - (b[1][0] + b[1][1]));
            order.forEach(([k, [x, y, lab, h]]) => {
              const act = D.busy && DHOPS[Math.min(D.i, 7)] && (DHOPS[Math.min(D.i, 7)][0] === k);
              s += Iso.box(x, y, 0, 1.6, 1.6, h, { cls: (k === 'PC' && D.i >= 8 ? 'web-ok' : act ? 'on' : k === 'PC' ? 'plain' : ''), extra: Iso.textL(x + 0.8, y + 1.6, h / 2, lab, '', k === 'RES' ? 9 : 11) });
            });
            if (D.i >= 8 || D.cached) s += Iso.pill(DPOS.PC[0], DPOS.PC[1], 0.8, 'www.example.com = ' + IPV, 'acc', 50);
            if (D.cache) s += Iso.pill(DPOS.RES[0], DPOS.RES[1], 1.1, '🗂 cached ' + D.cache + ' s', 'soft', 40);
            put(api, Iso.svg(s + '<g class="dyn"></g>', 30, 600, 380));
          };
          const go = () => {
            if (D.busy) return; stop();
            const cachedRun = !!D.cache;
            Object.assign(D, { i: 0, ms: 0, busy: true, cached: cachedRun }); draw(); api.refresh();
            const hops = cachedRun ? [DHOPS[0], [...DHOPS[7]]] : DHOPS;
            stop = runHops(api, hops, DPOS, i => {
              D.ms += cachedRun ? 5 : DMS[i - 1]; D.i = cachedRun ? (i === 1 ? 1 : 8) : i;
              if (i >= hops.length) { D.busy = false; D.i = 8; D.cache = 300; api.toast(cachedRun ? `⚡ From the cache: <b>${D.ms} ms</b>` : `📖 Found it in <b>${D.ms} ms</b> after 4 servers`); }
              draw(); api.refresh();
            }, 0.05);
          };
          const o = api.overlay(`<button class="sbtn pri" id="dl">🔎 Look up www.example.com</button><button class="sbtn" id="dc">Forget cache</button>`, 'bottom');
          o.querySelector('#dl').onclick = go;
          o.querySelector('#dc').onclick = () => { stop(); Object.assign(D, { i: 0, ms: 0, busy: false, cached: false, cache: 0 }); dyn(api, ''); draw(); api.refresh(); };
          api.onLeave(() => { stop(); D.busy = false; });
          draw();
        },
        code: st => { const D = st.dns, n = D.cached ? (D.i >= 8 ? 4 : 0) : Math.floor(D.i / 2);
          const L = ['$ dig +trace www.example.com', '.             IN NS  a.root-servers.net.', 'com.          IN NS  a.gtld-servers.net.', 'example.com.  IN NS  ns1.example.com.', `www.example.com. 300 IN A <span class="n">${IPV}</span>`];
          return { title: 'Following the trail', lines: D.cached ? [L[0].replace(' +trace', ''), L[4], '<span class="c">;; Query time: 5 msec (cached)</span>'] : L.slice(0, 1 + n), hl: [D.cached ? 1 : n] }; },
        panel: st => { const D = st.dns; return { title: 'This lookup', rows: [{ k: 'Messages', v: D.cached ? Math.min(D.i, 2) : Math.min(D.i, 8) }, { k: 'Time so far', v: D.ms + ' ms', hl: true }, { k: 'Answer', v: D.i >= 8 ? IPV : '…' }, { k: 'Cache', sub: 'TTL: how long to remember', v: D.cache ? '300 s' : 'empty' }],
          foot: 'Answers are <b>cached</b> at every level, so most lookups never reach the root at all.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Shake hands, twice', tag: 'Concept',
        body: `<p>Now the browser knows the address. It opens a <b>TCP</b> connection (remember the three-way handshake?) and then a <b>TLS</b> handshake on top, to agree on <b>encryption keys</b>.</p>
               <p>With TLS 1.3 that's <b>two round trips</b> before the first byte of the page is even asked for.</p>`,
        note: ['The padlock', 'The server also sends a <b>certificate</b>: a document signed by a trusted authority saying "this key really belongs to www.example.com". That\'s what the padlock in your address bar checks.'],
        scene(api) {
          const st = api.st; let stop = () => { };
          const P = { C: [1.0, 2.0, 1.4], S: [11.0, 2.0, 1.8] };
          const draw = () => {
            Iso.reset(32); const lock = st.hs >= 4, done = st.hs >= 5;
            let s = Iso.box(-0.5, -0.5, -0.35, 13, 5, 0.35, { cls: 'board' });
            s += Iso.line([[2.1, 2, 0], [9.9, 2, 0]], 'wire' + (done ? ' live' : ''));
            s += Iso.box(0, 1, 0, 2, 2, 1.4, { cls: lock ? 'web-ok' : 'plain', extra: Iso.textL(1, 3, 0.7, 'BROWSER', '', 11) });
            s += Iso.box(10, 1, 0, 2, 2, 1.8, { cls: lock ? 'web-ok' : 'plain', extra: Iso.textL(11, 3, 0.9, 'SERVER', '', 12) });
            s += Iso.pill(6, 2, 0.2, `round trips: ${Math.floor(st.hs / 2)}`, 'soft', 0);
            if (lock) s += Iso.pill(1, 2, 1.4, '🔒 keys agreed', 'acc', 36) + Iso.pill(11, 2, 1.8, '🔒 keys agreed', 'acc', 36);
            put(api, Iso.svg(s + '<g class="dyn"></g>', 30, 600, 360));
          };
          const next = () => {
            if (st.hsBusy) return; if (st.hs >= 5) { st.hs = 0; draw(); api.refresh(); return; }
            const [lab, dir, kind] = HS[st.hs]; st.hsBusy = true;
            stop = runHops(api, [[dir > 0 ? 'C' : 'S', dir > 0 ? 'S' : 'C', lab, kind === 'tcp' ? 'on' : 'web-ok']], P, () => {
              st.hs++; st.hsBusy = false; draw(); api.refresh(); if (st.hs === 5) api.toast('🔒 Encrypted, and the request is on its way');
            }, 0.035);
          };
          const o = api.overlay(`<button class="sbtn pri" id="hn">Next message ▶</button><button class="sbtn" id="ha">Play all</button>`, 'bottom');
          o.querySelector('#hn').onclick = next;
          o.querySelector('#ha').onclick = () => { st.hs = 0; draw(); const loop = () => { if (st.hs < 5) { next(); const w = setInterval(() => { if (!st.hsBusy) { clearInterval(w); loop(); } }, 100); api.onLeave(() => clearInterval(w)); } }; loop(); };
          api.onLeave(() => { stop(); st.hsBusy = false; });
          draw();
        },
        code: st => ({ title: 'The conversation', lines: ['<span class="c"># TCP</span>', '→ SYN', '← SYN-ACK', '<span class="c"># TLS 1.3</span>', '→ ACK, ClientHello  + my key share', '← ServerHello + key share, certificate, Finished', '<span class="c"># HTTP, now encrypted</span>', '→ Finished, GET / HTTP/1.1'],
          hl: [[1], [1], [2], [4], [5], [7]][Math.min(st.hs + (st.hsBusy ? 1 : 0), 5)] }),
        panel: st => ({ title: 'Connection', rows: [{ k: 'Messages', v: st.hs + ' / 5' }, { k: 'Round trips', v: Math.floor(st.hs / 2), hl: true }, { k: 'Encrypted', v: st.hs >= 4 ? 'yes 🔒' : 'not yet' }],
          foot: 'The ACK and the ClientHello travel together, which is how TLS 1.3 squeezes everything into 2 round trips.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Secret keys in public', tag: 'Deep dive',
        body: `<p>How do two strangers agree on a secret key while everyone can read their messages? With a one-way trick, shown here as <b>mixing paint</b>: easy to mix, practically impossible to un-mix.</p>
               <p>Each side mixes its <b>secret</b> into a public colour and swaps the mixes. Adding your secret to theirs gives you <b>both the same colour</b>. The eavesdropper can't make it.</p>`,
        note: ['The real thing', 'This is <b>Diffie–Hellman key exchange</b> (1976). Real TLS does it with maths on an elliptic curve (X25519) instead of paint: one direction takes microseconds, reversing it would take longer than the age of the universe.'],
        scene(api) {
          const st = api.st; let raf;
          const draw = (t = st.mixed ? 1 : 0) => {
            const Y = hsl(st.my), S = hsl(st.sv), mY = mix(PUB, Y), mS = mix(PUB, S), key = mix(PUB, Y, S), eve = mix(mY, mS);
            const blob = (x, y, c, lab, r = 30) => `<circle class="blob" cx="${x}" cy="${y}" r="${r}" fill="${rgb(c)}"/><text class="sub" x="${x}" y="${y + r + 18}" text-anchor="middle">${lab}</text>`;
            const k = Math.min(1, t), xa = 120 + 400 * k, xb = 520 - 400 * k;
            let g = `<svg class="scene web-f" viewBox="0 0 640 400">
              <rect class="pane" x="20" y="20" width="200" height="360" rx="14"/><rect class="pane" x="420" y="20" width="200" height="360" rx="14"/>
              <text x="120" y="48" text-anchor="middle">YOU</text><text x="520" y="48" text-anchor="middle">SERVER</text>
              <text x="320" y="48" text-anchor="middle">🕵 EAVESDROPPER</text>
              ${blob(320, 105, PUB, 'public colour')}
              ${blob(120, 105, Y, 'your secret', 26)}${blob(520, 105, S, 'its secret', 26)}
              ${blob(120, 200, mY, 'public + yours', 26)}${blob(520, 200, mS, 'public + its', 26)}`;
            if (t > 0 && t < 1) g += `<circle class="blob" cx="${xa}" cy="200" r="18" fill="${rgb(mY)}"/><circle class="blob" cx="${xb}" cy="200" r="18" fill="${rgb(mS)}"/>`;
            if (t >= 1) g += blob(120, 305, key, 'its mix + yours ✓', 32) + blob(520, 305, key, 'your mix + its ✓', 32) + blob(320, 305, eve, "Eve's best guess ✗", 32)
              + `<text class="sub" x="320" y="200" text-anchor="middle">sees both mixes</text>`;
            else g += `<text class="sub" x="320" y="305" text-anchor="middle">press "Swap mixes"</text>`;
            put(api, g + '</svg>');
          };
          const swap = () => { cancelAnimationFrame(raf); const t0 = performance.now(); st.mixed = false; const f = now => { const t = (now - t0) / 1200; draw(Math.min(1, t)); if (t < 1) raf = requestAnimationFrame(f); else { st.mixed = true; api.refresh(); api.toast('🔑 Same colour on both sides, never sent over the wire'); } }; raf = requestAnimationFrame(f); };
          const o = api.overlay(`<span class="slider">you <input type="range" id="my" min="0" max="359" value="${st.my}"></span><button class="sbtn pri" id="sw">⇄ Swap mixes</button><span class="slider">server <input type="range" id="sv" min="0" max="359" value="${st.sv}"></span>`, 'bottom');
          o.querySelector('#my').oninput = e => { st.my = +e.target.value; draw(); api.refresh(); };
          o.querySelector('#sv').oninput = e => { st.sv = +e.target.value; draw(); api.refresh(); };
          o.querySelector('#sw').onclick = swap;
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'The same idea, with numbers', lines: ['<span class="c"># public: g = 5, p = 23   (tiny, for show)</span>', 'a = <span class="n">6</span>                  <span class="c"># your secret</span>', 'b = <span class="n">15</span>                 <span class="c"># server secret</span>', 'A = <span class="n">5</span>**a % <span class="n">23</span>  <span class="c"># = 8, sent openly</span>', 'B = <span class="n">5</span>**b % <span class="n">23</span>  <span class="c"># = 19, sent openly</span>', 'B**a % <span class="n">23</span>  <span class="c"># = 2  (you)</span>', 'A**b % <span class="n">23</span>  <span class="c"># = 2  (server) same!</span>'], hl: st.mixed ? [5, 6] : [3, 4] }),
        panel: st => ({ title: 'Who knows what', rows: [{ k: 'Public colour', sub: 'everyone', v: '👀' }, { k: 'The two mixes', sub: 'everyone', v: '👀' }, { k: 'Your secret', sub: 'only you', v: '🤫' }, { k: 'Shared key', sub: 'you + server', v: st.mixed ? '🔑' : '…', hl: st.mixed }],
          foot: 'From then on every byte is scrambled with that shared key, using fast ciphers like <b>AES</b>.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'HTTP: ask and answer', tag: 'Play',
        body: `<p>Finally the browser asks for the page. <b>HTTP</b> is surprisingly readable: a <b>request</b> line like <code>GET /news</code> plus some headers, and a <b>response</b> with a <b>status code</b> and the page itself.</p>
               <p>Request different paths and read the real text in the code panel.</p>`,
        note: ['Status codes', '<b>2xx</b> means success, <b>3xx</b> "look elsewhere", <b>4xx</b> "your mistake" (404: no such page) and <b>5xx</b> "the server broke".'],
        scene(api) {
          const st = api.st; let stop = () => { };
          const P = { C: [1.0, 2.0, 1.4], S: [11.0, 2.0, 1.8] };
          const draw = () => {
            Iso.reset(32); const r = st.resp ? ROUTES[st.resp] : null;
            let s = Iso.box(-0.5, -0.5, -0.35, 13, 5, 0.35, { cls: 'board' });
            s += Iso.line([[2.1, 2, 0], [9.9, 2, 0]], 'wire');
            s += Iso.box(0, 1, 0, 2, 2, 1.4, { cls: 'plain', extra: Iso.textL(1, 3, 0.7, 'BROWSER', '', 11) });
            s += Iso.box(10, 1, 0, 2, 2, 1.8, { cls: 'plain', extra: Iso.textL(11, 3, 0.9, 'SERVER', '', 12) });
            if (r) s += Iso.pill(1, 2, 1.4, r.code + ' ' + r.txt, r.code < 300 ? 'acc' : r.code < 400 ? 'on' : '', 40);
            put(api, Iso.svg(s + '<g class="dyn"></g>', 30, 600, 340));
          };
          const req = p => {
            stop(); st.path = p; st.resp = null; draw(); api.refresh();
            stop = runHops(api, [['C', 'S', 'GET ' + p], ['S', 'C', ROUTES[p].code + ' ' + ROUTES[p].txt, ROUTES[p].code < 300 ? 'web-ok' : ROUTES[p].code < 400 ? 'on' : 'web-bad']], P, i => {
              if (i === 2) { st.resp = p; draw(); api.refresh(); if (p === '/old-page') api.toast('↪ 301: the browser will now ask for /new-page automatically'); }
            }, 0.04);
          };
          const o = api.overlay(Object.keys(ROUTES).map(p => `<button class="sbtn ${p === '/' ? 'pri' : ''}" data-p="${p}">GET ${p}</button>`).join(''), 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => req(b.dataset.p));
          api.onLeave(() => stop());
          draw();
        },
        code: st => {
          const r = ROUTES[st.path], L = [`<span class="k">GET</span> ${st.path} HTTP/1.1`, 'Host: www.example.com', 'User-Agent: Mozilla/5.0 …', 'Accept: text/html', ''];
          if (st.resp) { L.push(`HTTP/1.1 <span class="n">${r.code} ${r.txt}</span>`, `Content-Type: ${r.type}`); if (r.loc) L.push('Location: ' + r.loc); L.push(`Content-Length: ${r.len}`, ''); r.body.forEach(b => L.push(`<span class="s">${esc(b)}</span>`)); }
          else L.push('<span class="c"># waiting for the response…</span>');
          return { title: 'Request, then response', lines: L, hl: st.resp ? [5] : [0] };
        },
        panel: st => ({ title: 'Last exchange', rows: [{ k: 'Method', v: 'GET' }, { k: 'Path', v: st.path }, { k: 'Status', v: st.resp ? ROUTES[st.resp].code : '…', hl: !!st.resp }, { k: 'Type', v: st.resp ? ROUTES[st.resp].type.split(';')[0] : '…' }],
          foot: 'A real page then triggers dozens more requests: CSS, scripts, images, fonts, each its own GET.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'From HTML to pixels', tag: 'Play',
        body: `<p>The HTML is just text. The browser <b>parses</b> it into a tree (the <b>DOM</b>), <b>applies CSS</b> rules to each node, does <b>layout</b> (where does every box go, how big?) and finally <b>paints</b> pixels.</p>
               <p>Step through the pipeline. Edit the heading and watch it flow through.</p>`,
        note: ['60 times a second', 'When a page changes, the browser reruns parts of this pipeline. To feel smooth it must finish in about 16 ms, one screen refresh.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = st.pipe, h = esc(st.hText || ' ');
            const N = [['html', 120, 96], ['head', 60, 160], ['body', 180, 160], ['title', 60, 226], ['h1', 130, 226], ['p', 190, 226], ['img', 250, 226]];
            const E = [[0, 1], [0, 2], [1, 3], [2, 4], [2, 5], [2, 6]];
            let g = `<svg class="scene web-f" viewBox="0 0 640 400"><rect class="pane" x="16" y="30" width="276" height="330" rx="14"/><rect class="pane" x="312" y="30" width="312" height="330" rx="14"/>
              <text x="154" y="56" text-anchor="middle">DOM tree</text><text x="468" y="56" text-anchor="middle">${['(nothing on screen yet)', 'styles attached', 'layout boxes', 'painted page'][p]}</text>`;
            E.forEach(([a, b]) => g += `<line class="edge" x1="${N[a][1]}" y1="${N[a][2] + 14}" x2="${N[b][1]}" y2="${N[b][2] - 14}"/>`);
            const sty = { h1: 'color: teal', p: 'font: 16px', img: 'width: 100%', body: 'margin: 16px' };
            N.forEach(([n, x, y]) => {
              g += `<rect class="node ${n === 'h1' ? 'on' : ''}" x="${x - 26}" y="${y - 14}" width="52" height="28" rx="8"/><text x="${x}" y="${y + 5}" text-anchor="middle">${n}</text>`;
              if (p >= 1 && sty[n]) g += `<text class="sub" x="${x + (n === 'body' ? 50 : 0)}" y="${y + (n === 'body' ? 5 : 32)}" text-anchor="middle" style="fill:var(--accent)">${sty[n].split(':')[0]}</text>`;
            });
            g += `<text class="sub" x="130" y="316" text-anchor="middle">"${h.slice(0, 18)}"</text><line class="edge" x1="130" y1="266" x2="130" y2="302" stroke-dasharray="3 4"/>`;
            // right pane
            const X = 332, Y = 76, Wd = 272;
            if (p === 1) [['h1', 'color: teal; font-size: 28px'], ['p', 'font-size: 16px; color: #333'], ['img', 'width: 100%; border-radius: 8px'], ['body', 'margin: 16px; background: white']].forEach(([n, r], i) => g += `<text x="${X}" y="${Y + 30 + i * 46}">${n} {</text><text class="sub" x="${X + 14}" y="${Y + 50 + i * 46}">${r} }</text>`);
            if (p === 2) g += `<rect class="wire" x="${X}" y="${Y}" width="${Wd}" height="270"/><text class="sub" x="${X + 4}" y="${Y + 14}">body 272×270</text>
              <rect class="wire" x="${X + 12}" y="${Y + 24}" width="${Wd - 24}" height="40"/><text class="sub" x="${X + 18}" y="${Y + 48}">h1 248×40 @ (12,24)</text>
              <rect class="wire" x="${X + 12}" y="${Y + 74}" width="${Wd - 24}" height="44"/><text class="sub" x="${X + 18}" y="${Y + 100}">p 248×44 @ (12,74)</text>
              <rect class="wire" x="${X + 12}" y="${Y + 128}" width="${Wd - 24}" height="128"/><text class="sub" x="${X + 18}" y="${Y + 196}">img 248×128 @ (12,128)</text>`;
            if (p === 3) g += `<rect x="${X}" y="${Y}" width="${Wd}" height="270" fill="#fff" stroke="var(--line)"/><text x="${X + 12}" y="${Y + 52}" style="fill:#16867d;font:800 26px var(--sans)">${h.slice(0, 18)}</text>
              <text x="${X + 12}" y="${Y + 90}" style="fill:#333;font:500 14px var(--sans)">Welcome to my tiny page.</text><text x="${X + 12}" y="${Y + 110}" style="fill:#333;font:500 14px var(--sans)">It was just text a moment ago.</text>
              <rect x="${X + 12}" y="${Y + 128}" width="${Wd - 24}" height="128" rx="8" fill="#f4a51c"/><circle cx="${X + 210}" cy="${Y + 160}" r="16" fill="#fff6d8"/><path d="M${X + 12},${Y + 236} l70,-60 l50,40 l40,-30 l86,60 v10 h-246z" fill="#16867d"/>`;
            if (p === 0) g += `<text class="sub" x="468" y="210" text-anchor="middle">the browser has only built the tree</text>`;
            put(api, g + '</svg>');
          };
          const o = api.overlay(`<input class="sinput" id="ht" value="${esc(st.hText)}" maxlength="18" style="width:220px;font-size:15px">` + PIPE.map((n, i) => `<button class="sbtn ${i === st.pipe ? 'pri' : ''}" data-i="${i}">${i + 1}. ${n.split(' ')[0]}</button>`).join(''), 'bottom');
          const sync = () => o.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('pri', +b.dataset.i === st.pipe));
          o.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { st.pipe = +b.dataset.i; sync(); draw(); api.refresh(); if (st.pipe === 3) api.toast('🎨 Pixels! Text became a picture'); });
          o.querySelector('#ht').oninput = e => { st.hText = e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'What the server sent', lines: ['<span class="k">&lt;html&gt;</span>', '  <span class="k">&lt;head&gt;</span>&lt;title&gt;Tiny&lt;/title&gt;<span class="k">&lt;/head&gt;</span>', '  <span class="k">&lt;body&gt;</span>', `    &lt;h1&gt;<span class="s">${esc(st.hText)}</span>&lt;/h1&gt;`, '    &lt;p&gt;Welcome to my tiny page…&lt;/p&gt;', '    &lt;img src="hills.png"&gt;', '  <span class="k">&lt;/body&gt;</span>', '<span class="c">/* style.css */</span>', 'h1 { color: teal; font-size: 28px }'],
          hl: [[0, 2, 3, 4, 5], [8], [3, 4, 5], [3]][st.pipe] }),
        panel: st => ({ title: 'The rendering pipeline', rows: PIPE.map((n, i) => ({ k: (i + 1) + '. ' + n, v: i < st.pipe ? '✓' : i === st.pipe ? '▶' : '', hl: i === st.pipe })),
          foot: 'Last of all, the <b>GPU</b> composites the painted layers into the final image on screen. More on GPUs soon.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Where the milliseconds go', tag: 'Big idea',
        body: `<p>Add it all up. Most of the waiting isn't computing at all: it's <b>round trips</b>, bounded by the speed of light in fibre.</p>
               <p>Drag the round trip from "same city" (10 ms) to "other side of the world" (250 ms). Then see what caching, reusing connections and <b>HTTP/3</b> save.</p>`,
        note: ['Physics wins', 'London to Sydney is about 17,000 km. Even in perfect fibre a round trip takes at least 170 ms. That\'s why big sites copy themselves to servers near you (a <b>CDN</b>).'],
        scene(api) {
          const st = api.st; let raf;
          const draw = () => {
            const P = phases(st), tot = P.reduce((a, p) => a + p[1], 0), top = Math.max(tot, 400), scale = 390 / top, step = top > 800 ? 200 : 100;
            let g = `<svg class="scene web-f" viewBox="0 0 640 400"><text x="20" y="30" style="font-size:17px">Total: ${tot} ms</text><text class="sub" x="620" y="30" text-anchor="end">round trip: ${st.rtt} ms</text>`, x = 170;
            for (let ms = 0; ms <= top; ms += step) { const gx = 170 + ms * scale; g += `<line class="grid" x1="${gx}" x2="${gx}" y1="56" y2="${66 + P.length * 40}"/><text class="sub" x="${gx}" y="52" text-anchor="middle">${ms}</text>`; }
            P.forEach(([n, d, c], i) => {
              const y = 66 + i * 40, w = Math.max(d * scale, d ? 3 : 0), lit = st.playT >= 0 && st.playT >= (x - 170) / scale;
              g += `<text x="160" y="${y + 18}" text-anchor="end" style="font-size:12.5px">${n}</text>`;
              g += d ? `<rect class="bar" x="${x}" y="${y}" width="${w}" height="26" fill="${c}" opacity="${st.playT < 0 || lit ? 1 : 0.25}"/><text class="sub" x="${x + w + 6}" y="${y + 18}">${d} ms</text>` : `<text class="sub" x="${x + 4}" y="${y + 18}">0 ms (skipped)</text>`;
              x += w;
            });
            const yb = 66 + P.length * 40;
            if (st.playT >= 0) { const hx = 170 + Math.min(st.playT, tot) * scale; g += `<line class="head" x1="${hx}" x2="${hx}" y1="56" y2="${yb}"/>`; }
            put(api, g + '</svg>');
          };
          const o = api.overlay(`<span class="slider">round trip <input type="range" id="rt" min="10" max="250" step="10" value="${st.rtt}"><b>${st.rtt} ms</b></span>` +
            ['dnsC', 'reuse', 'h3'].map(k => `<button class="sbtn ${st[k] ? 'pri' : ''}" data-t="${k}">${{ dnsC: 'DNS cached', reuse: 'Reuse connection', h3: 'HTTP/3' }[k]}</button>`).join('') + `<button class="sbtn pri" id="ld">▶ Load</button>`, 'bottom');
          o.querySelector('#rt').oninput = e => { st.rtt = +e.target.value; e.target.nextElementSibling.textContent = st.rtt + ' ms'; st.playT = -1; draw(); api.refresh(); };
          o.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; st[k] = !st[k]; b.classList.toggle('pri', st[k]); st.playT = -1; draw(); api.refresh(); });
          o.querySelector('#ld').onclick = () => {
            cancelAnimationFrame(raf); const tot = phases(st).reduce((a, p) => a + p[1], 0), t0 = performance.now();
            const f = now => { st.playT = (now - t0) * 0.5; draw(); if (st.playT < tot) raf = requestAnimationFrame(f); else { api.toast(`📄 Page on screen after <b>${tot} ms</b>`); } }; raf = requestAnimationFrame(f);
          };
          api.onLeave(() => { cancelAnimationFrame(raf); st.playT = -1; });
          draw();
        },
        code: st => { const P = phases(st); return { title: 'The waterfall', lines: P.map(([n, d]) => `${n.padEnd(22)} <span class="n">${String(d).padStart(4)} ms</span>`).concat(['', `<span class="k">total</span>                  <span class="n">${String(P.reduce((a, p) => a + p[1], 0)).padStart(4)} ms</span>`]), hl: [P.length + 1] }; },
        panel: st => { const P = phases(st), tot = P.reduce((a, p) => a + p[1], 0), net = tot - 55; return { title: 'Where the time went', rows: [{ k: 'Total', v: tot + ' ms', hl: true }, { k: 'Waiting on the network', v: Math.round(net / tot * 100) + '%' }, { k: 'Server + browser work', v: Math.round(55 / tot * 100) + '%' }],
          foot: 'Browser DevTools (F12 → Network) draws this exact waterfall for every request on a real page.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Name → address → handshakes → request → response → pixels, usually in well under a second. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does DNS do?', o: ['Encrypts the page', 'Turns a name like www.example.com into an IP address', 'Draws the page', 'Speeds up Wi-Fi'], a: 1, why: 'It\'s the internet\'s phone book.' },
          { q: 'What does HTTP status 404 mean?', o: ['Success', 'Moved elsewhere', 'No such page', 'The server crashed'], a: 2, why: '4xx codes mean the request asked for something that isn\'t there (or isn\'t allowed).' },
          { q: 'For a far-away server, what usually costs the most time?', o: ['Parsing HTML', 'Round trips across the network', 'Painting pixels', 'Typing the URL'], a: 1, why: 'Each handshake and request waits a full round trip, limited by the speed of light.' },
        ],
        scene(api) {
          Iso.reset(30); let s = Iso.box(-0.5, -0.5, -0.35, 15, 3.6, 0.35, { cls: 'board' });
          ['URL', 'DNS', 'TCP', 'TLS', 'HTTP', 'PAINT'].forEach((n, i) => {
            s += Iso.box(i * 2.4, 0.6, 0, 1.8, 1.8, 0.6 + i * 0.25, { cls: i === 5 ? 'on' : i % 2 ? 'web-ok' : '', extra: Iso.textL(i * 2.4 + 0.9, 2.4, (0.6 + i * 0.25) / 2, n, '', 11) });
            if (i < 5) s += Iso.line([[i * 2.4 + 1.8, 1.5, 0.1], [i * 2.4 + 2.4, 1.5, 0.1]], 'wire live');
          });
          put(api, Iso.svg(s, 30, 600, 340));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'URL', sub: 'scheme, host, path', v: 'https://' }, { k: 'DNS', sub: 'name → IP', v: 'resolver' }, { k: 'TLS', sub: 'keys + certificate', v: '🔒' }, { k: 'HTTP', sub: 'request / response', v: '200 OK' }, { k: 'Rendering', sub: 'DOM → layout → paint', v: 'pixels' }],
          foot: 'Next up: the chip that paints those pixels, thousands of tiny cores at once: the <b>GPU</b>.' }),
      },
    ],
  });
  Course.lessons.web.steps.forEach(S => { if (!S.code) return; const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; });
})();
