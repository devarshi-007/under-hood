// Lesson · TCP: Reliable Delivery
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage.tcp-still svg.scene{animation:none}
    svg .box.tcp-bad .ft{fill:var(--bad)} svg .box.tcp-bad .fr{fill:color-mix(in srgb,var(--bad) 70%,#000)}
    svg .box.tcp-ok .ft{fill:var(--accent)} svg .box.tcp-ok .fr{fill:var(--accent-ink)}
    svg .box.tcp-ack .ft{fill:#7fd6c8}
    .tcp-g text{font-family:var(--mono);font-weight:700;font-size:12px;fill:var(--ink2)}
    .tcp-g .ax{stroke:var(--ink3);stroke-width:1.5} .tcp-g .grid{stroke:var(--line);stroke-width:1}
    .tcp-g .cap{stroke:var(--bad);stroke-width:2;stroke-dasharray:6 5}
    .tcp-g .cw{fill:none;stroke:var(--accent);stroke-width:3.5;stroke-linejoin:round}
    .tcp-g .area{fill:var(--accent);opacity:.12}
    .tcp-g .dot{fill:var(--on);stroke:var(--ink);stroke-width:1.5}
    .tcp-g .loss{fill:var(--bad)} .tcp-g .big{font-size:15px;fill:var(--ink)}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const put = (api, html) => { if (api.stage.dataset.drawn) api.stage.classList.add('tcp-still'); api.stage.dataset.drawn = 1; api.svg(html); };
  const dyn = (api, html) => { const g = api.stage.querySelector('.dyn'); if (g) g.innerHTML = html; };
  const along = (pts, t) => {
    const d = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const v = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(v); L += v; }
    let r = Math.max(0, Math.min(1, t)) * L;
    for (let i = 0; i < d.length; i++) { if (r <= d[i]) { const f = r / d[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } r -= d[i]; }
    return pts[pts.length - 1];
  };
  const pkt = (x, y, z, cls, a, b, s = 0.6) => Iso.box(x - s / 2, y - s / 2, z, s, s, s, { cls, extra: (a != null ? Iso.textL(x, y + s / 2, z + s / 2, a, '', 11) : '') + (b != null ? Iso.textR(x + s / 2, y, z + s / 2, b, '', 9) : '') });
  const show = c => c === ' ' ? '␣' : c;

  // ---------- steps 1-2: a messy network ----------
  const MSG = 'HELLO WORLD';
  const LANE = [0.6, 2.5, 4.4], SPD = [0.016, 0.011, 0.0075];
  const lanePath = l => [[0.1, 2.5], [1.5, LANE[l]], [9.7, LANE[l]], [11.1, 2.5]];
  function chaos(api, seq) {
    const st = api.st; let timer = null;
    const R = st.ch;
    const slotChar = k => seq ? (R.got.has(k) ? MSG[k] : null) : (R.order[k] != null ? MSG[R.order[k]] : null);
    const draw = () => {
      Iso.reset(29);
      let s = Iso.box(-2.2, -0.4, -0.35, 15.6, 7.6, 0.35, { cls: 'board' });
      [0, 1, 2].forEach(l => s += Iso.line(lanePath(l).map(p => [...p, 0]), 'wire'));
      s += Iso.box(-1.8, 1.4, 0, 1.8, 2.2, 1.3, { cls: 'plain', extra: Iso.textL(-0.9, 3.6, 0.65, 'SENDER', '', 11) });
      s += Iso.box(11.2, 1.4, 0, 1.8, 2.2, 1.3, { cls: 'plain', extra: Iso.textL(12.1, 3.6, 0.65, 'RECEIVER', '', 10) });
      for (let k = 0; k < MSG.length; k++) {
        const c = slotChar(k), x = 0.4 + k * 0.98;
        s += Iso.box(x, 6.0, 0, 0.8, 0.8, c ? 0.7 : 0.15, { cls: c ? (seq || c === MSG[k] ? 'on' : 'tcp-bad') : 'ghost', extra: c ? Iso.textL(x + 0.4, 6.8, 0.35, show(c), '', 14) : '' });
        if (seq) s += Iso.textT(x + 0.4, 7.15, 0, String(k), 'dark', 10);
      }
      s += Iso.pill(5.6, 2.5, 0.2, 'the internet', 'soft', 0);
      put(api, Iso.svg(s + '<g class="dyn"></g>', 26, 600, 380));
    };
    const frame = () => {
      R.tick++; let changed = false;
      R.pk.forEach(p => {
        if (p.done || R.tick < p.at) return;
        p.t += p.spd;
        if (p.lost && p.t >= 0.5) { p.done = true; p.puff = 12; R.lost++; changed = true; }
        else if (p.t >= 1) { p.done = true; R.order.push(p.i); R.got.add(p.i); R.last = p.i; changed = true; }
      });
      if (changed) { draw(); api.refresh(); }
      const live = R.pk.filter(p => R.tick >= p.at && (!p.done || p.puff > 0));
      dyn(api, live.map(p => { const [x, y] = along(lanePath(p.lane), p.t); if (p.done) p.puff--; return { x, y, h: p.done ? pkt(x, y, 0.4, 'tcp-bad', '✕', null, 0.5) : pkt(x, y, 0.1, 'on', show(MSG[p.i]), seq ? p.i : null) }; })
        .sort((a, b) => a.x + a.y - b.x - b.y).map(o => o.h).join(''));
      if (R.pk.every(p => p.done && !(p.puff > 0))) {
        clearInterval(timer); timer = null;
        const txt = seq ? [...MSG].map((c, k) => R.got.has(k) ? c : '_').join('') : R.order.map(i => MSG[i]).join('');
        api.toast(txt === MSG ? '✅ Arrived perfectly this time. Try again!' : `Receiver reads: <b>${txt.replace(/ /g, '␣')}</b>`);
      }
    };
    const send = () => {
      clearInterval(timer);
      Object.assign(R, { tick: 0, order: [], got: new Set(), lost: 0, last: null, sent: MSG.length,
        pk: [...MSG].map((c, i) => { const lane = Math.floor(Math.random() * 3); return { i, lane, at: i * 7, t: 0, spd: SPD[lane] * (0.85 + Math.random() * 0.3), lost: Math.random() < st.loss / 100 }; }) });
      draw(); api.refresh(); timer = setInterval(frame, 33);
    };
    const o = api.overlay(`<button class="sbtn pri" id="snd">📨 Send "${MSG}"</button><span class="slider">lost packets <input type="range" id="ls" min="0" max="40" value="${st.loss}"><b>${st.loss}%</b></span>`, 'bottom');
    o.querySelector('#snd').onclick = send;
    o.querySelector('#ls').oninput = e => { st.loss = +e.target.value; e.target.nextElementSibling.textContent = st.loss + '%'; };
    api.onLeave(() => clearInterval(timer));
    draw();
    if (!R.pk.length) setTimeout(() => { if (api.stage.querySelector('.dyn') && !timer && !R.pk.length) send(); }, 600);
  }
  const chaosPanel = seq => st => {
    const R = st.ch, txt = seq ? [...MSG].map((c, k) => R.got.has(k) ? c : '_').join('') : R.order.map(i => MSG[i]).join('');
    return { title: 'At the receiver', rows: [{ k: 'Sent', v: R.pk.length }, { k: 'Arrived', v: R.order.length }, { k: 'Lost', v: R.lost }, { k: 'Text', v: (txt || '…').replace(/ /g, '␣'), hl: true }],
      foot: seq ? 'Missing pieces show as gaps, so the receiver <b>knows exactly what to ask for again</b>.' : 'Packets took different routes, so they overtook each other. Some never arrived at all.' };
  };

  // ---------- step 3: ACKs ----------
  const AMSG = 'TCP ROCKS!', AN = AMSG.length, W = 4, TRAVEL = 0.022, RTO = 115;
  const newArq = () => ({ tick: 0, base: 0, next: 0, sent: [], acked: new Array(AN).fill(false), rcv: new Array(AN).fill(false), fly: [], timer: 0, retx: 0, lost: 0, ev: 'idle', dropNext: false, running: false, ackNo: 0 });

  // ---------- step 6: UDP vs TCP ----------
  const F = 9, LAT = 26, RTX = 55;
  const hsState = st => st.hs === 0 ? (st.hsFly ? ['SYN_SENT', 'LISTEN'] : ['CLOSED', 'LISTEN']) : st.hs === 1 ? ['SYN_SENT', 'SYN_RCVD'] : st.hs === 2 ? ['ESTABLISHED', 'SYN_RCVD'] : ['ESTABLISHED', 'ESTABLISHED'];

  Course.register({
    id: 'tcp',
    state: () => ({ loss: 15, ch: { pk: [], order: [], got: new Set(), lost: 0, tick: 0 }, arq: newArq(), aloss: 10,
      hs: 0, hsFly: false, isn: [0, 0], port: { counts: { 22: 0, 25: 0, 53: 0, 443: 0, 8080: 0 }, last: null },
      uv: null, uloss: 10, cc: { cwnd: 1, ss: 32, hist: [{ c: 1, p: 'ss' }], cap: 24, phase: 'slow start', losses: 0 } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The internet is messy', tag: 'Concept',
        body: `<p>IP makes <b>no promises</b>. Packets take different routes, so they can arrive <b>out of order</b>. Busy routers simply throw packets away, so some <b>never arrive</b>.</p>
               <p>Send a message and read what comes out the other end.</p>`,
        note: ['Best effort', 'This is on purpose. Keeping routers simple and fast is why the internet could grow to billions of devices. Fixing the mess is left to the two computers at the ends.'],
        scene(api) { chaos(api, false); },
        code: st => ({ title: 'Receiver log', lines: st.ch.order.length ? st.ch.order.map(i => `got <span class="s">'${show(MSG[i])}'</span>`).slice(-9) : ['<span class="c">// waiting for packets…</span>'], hl: [Math.min(8, st.ch.order.length - 1)] }),
        panel: chaosPanel(false),
      },
      // 2 ─────────────────────────────
      {
        title: 'Number every piece', tag: 'Concept',
        body: `<p>TCP's first trick: write a <b>sequence number</b> on every packet (the small number on each cube's side).</p>
               <p>Now the receiver can drop each piece into the <b>right slot</b>, whatever order it arrives in, and it can see exactly which pieces are <b>missing</b>.</p>`,
        note: ['Real detail', 'TCP actually numbers <b>bytes</b>, not packets. A packet saying "seq 3000" carries bytes 3000 onwards, so the receiver knows where every byte belongs.'],
        scene(api) { api.st.ch.pk = []; api.st.ch.order = []; api.st.ch.got = new Set(); api.st.ch.lost = 0; chaos(api, true); },
        code: st => ({ title: 'Receiver log', lines: st.ch.order.length ? st.ch.order.map(i => `got seq <span class="n">${i}</span> <span class="s">'${show(MSG[i])}'</span> → slot ${i}`).slice(-9) : ['<span class="c">// waiting for packets…</span>'], hl: [Math.min(8, st.ch.order.length - 1)] }),
        panel: chaosPanel(true),
      },
      // 3 ─────────────────────────────
      {
        title: 'ACKs and resending', tag: 'Play',
        body: `<p>Trick two: the receiver sends back an <b>ACK</b> (acknowledgement): "I have everything up to piece N". The sender keeps a copy of each piece and starts a <b>timer</b>.</p>
               <p>No ACK before the timer runs out? <b>Send it again.</b> Drop packets and watch TCP heal itself.</p>`,
        note: ['Shortcut', 'Real TCP doesn\'t always wait for the timer. Three duplicate ACKs (the same number again and again) mean "a piece is missing", so it resends right away (<b>fast retransmit</b>).'],
        scene(api) {
          const st = api.st; let A = st.arq, iv = null;
          const DY = 1.6, AY = 3.3;
          const draw = () => {
            Iso.reset(29);
            let s = Iso.box(-2.2, -2.7, -0.35, 15.6, 10.4, 0.35, { cls: 'board' });
            s += Iso.line([[0.1, DY, 0], [11.1, DY, 0]], 'wire' + (A.running ? ' live' : ''));
            s += Iso.line([[11.1, AY, 0], [0.1, AY, 0]], 'wire');
            s += Iso.textT(5.5, -2.4, 0, "sender's copies", 'dark', 12);
            for (let k = 0; k < AN; k++) {   // sender's copies (back row)
              const x = 1.0 + k * 0.95, cls = A.acked[k] ? 'tcp-ok' : k < A.next ? 'on' : '';
              s += Iso.box(x, -1.6, 0, 0.8, 0.8, A.acked[k] ? 0.3 : k < A.next ? 0.75 : 0.45, { cls, extra: Iso.textL(x + 0.4, -0.8, 0.2, show(AMSG[k]), '', 11) });
            }
            s += Iso.box(-1.8, 1.0, 0, 1.8, 2.8, 1.3, { cls: 'plain', extra: Iso.textL(-0.9, 3.8, 0.65, 'SENDER', '', 11) });
            s += Iso.box(11.2, 1.0, 0, 1.8, 2.8, 1.3, { cls: 'plain', extra: Iso.textL(12.1, 3.8, 0.65, 'RECEIVER', '', 10) });
            for (let k = 0; k < AN; k++) {   // receiver's buffer (front row)
              const x = 0.6 + k * 1.0;
              s += Iso.box(x, 5.6, 0, 0.8, 0.8, A.rcv[k] ? 0.7 : 0.15, { cls: A.rcv[k] ? 'on' : 'ghost', extra: A.rcv[k] ? Iso.textL(x + 0.4, 6.4, 0.35, show(AMSG[k]), '', 14) : '' });
            }
            s += Iso.textT(5.5, 6.95, 0, 'received, in order', 'dark', 12);
            if (A.base < AN && A.base < A.next) s += Iso.pill(1.0 + A.base * 0.95 + 0.4, -1.2, 0.75, '⏱ ' + Math.max(0, Math.ceil((RTO - A.timer) / 30)), A.timer > RTO * 0.7 ? 'on' : 'acc', 30);
            put(api, Iso.svg(s + '<g class="dyn"></g>', 26, 600, 380));
          };
          const launch = (n, retx) => {
            let lost = Math.random() < st.aloss / 100; if (A.dropNext) { lost = true; A.dropNext = false; }
            A.fly.push({ kind: 'd', n, t: 0, lost }); if (retx) A.retx++;
            A.ev = retx ? 'timeout' : 'send';
          };
          const frame = () => {
            A.tick++; let ch = false;
            while (A.next < AN && A.next < A.base + W) { launch(A.next, false); if (A.next === A.base) A.timer = 0; A.next++; ch = true; }
            if (A.base < A.next && ++A.timer > RTO) { launch(A.base, true); A.timer = 0; ch = true; }
            A.fly.forEach(p => {
              if (p.done) { p.puff--; return; }
              p.t += TRAVEL;
              if (p.lost && p.t > 0.5) { p.done = true; p.puff = 14; A.lost++; ch = true; return; }
              if (p.t >= 1) {
                p.done = true; p.puff = 0; ch = true;
                if (p.kind === 'd') {
                  A.rcv[p.n] = true; let a = 0; while (a < AN && A.rcv[a]) a++;
                  A.fly.push({ kind: 'a', n: a, t: 0, lost: Math.random() < st.aloss / 100 }); A.ev = 'recv';
                } else if (p.n > A.base) {
                  for (let k = 0; k < p.n; k++) A.acked[k] = true; A.base = p.n; A.timer = 0; A.ackNo = p.n; A.ev = 'ack';
                  if (A.base >= AN) { A.running = false; clearInterval(iv); iv = null; api.toast(`✅ All ${AN} pieces delivered · ${A.retx} resent`); }
                }
              }
            });
            A.fly = A.fly.filter(p => !p.done || p.puff > 0);
            if (ch) { draw(); api.refresh(); }
            else if (A.tick % 15 === 0) draw();
            dyn(api, A.fly.map(p => {
              const x = p.kind === 'd' ? 0.1 + 11 * p.t : 11.1 - 11 * p.t, y = p.kind === 'd' ? DY : AY;
              return p.done ? pkt(x, y, 0.4, 'tcp-bad', '✕', null, 0.5) : p.kind === 'd' ? pkt(x, y, 0.1, 'on', show(AMSG[p.n]), p.n) : pkt(x, y, 0.1, 'tcp-ok', 'A', p.n, 0.55);
            }).join(''));
          };
          const start = () => { if (iv) return; if (A.base >= AN) { st.arq = A = newArq(); } A.running = true; iv = setInterval(frame, 33); };
          const o = api.overlay(`<button class="sbtn pri" id="go">▶ Send</button><button class="sbtn" id="drop">💥 Drop a packet</button><button class="sbtn" id="rs">Reset</button>
            <span class="slider">lossy link <input type="range" id="al" min="0" max="40" value="${st.aloss}"><b>${st.aloss}%</b></span>`, 'bottom');
          o.querySelector('#go').onclick = start;
          o.querySelector('#drop').onclick = () => {
            const f = A.fly.filter(p => p.kind === 'd' && !p.done && !p.lost).sort((a, b) => b.t - a.t)[0];
            if (f) { f.lost = true; if (f.t < 0.5) f.t = 0.5; } else A.dropNext = true;
            start();
          };
          o.querySelector('#rs').onclick = () => { clearInterval(iv); iv = null; st.arq = A = newArq(); draw(); api.refresh(); };
          o.querySelector('#al').oninput = e => { st.aloss = +e.target.value; e.target.nextElementSibling.textContent = st.aloss + '%'; };
          api.onLeave(() => { clearInterval(iv); A.running = false; });
          draw();
        },
        code: st => ({ title: 'Sender (simplified)', lines: [
          '<span class="k">while</span> unsent <span class="k">and</span> in_flight < <span class="n">4</span>:',
          '    send(next); keep_copy(next); next += <span class="n">1</span>',
          '<span class="k">on</span> ACK(n):  <span class="c"># "I have everything before n"</span>',
          '    forget copies before n; restart_timer()',
          '<span class="k">on</span> timer_expired():',
          '    resend(oldest_unacked)   <span class="c"># retransmission</span>'], hl: { send: [0, 1], ack: [2, 3], recv: [2], timeout: [4, 5], idle: [] }[st.arq.ev] }),
        panel: st => { const A = st.arq; return { title: 'Live state', rows: [{ k: 'Delivered', v: A.rcv.filter(Boolean).length + ' / ' + AN, hl: true }, { k: 'Last ACK', sub: 'next piece wanted', v: A.ackNo }, { k: 'Packets lost', v: A.lost }, { k: 'Resent', v: A.retx, hl: A.retx > 0 }, { k: 'Window', sub: 'pieces in flight at once', v: W }] }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The three-way handshake', tag: 'Concept',
        body: `<p>Before any data flows, the two sides agree to talk and swap starting sequence numbers. It takes three messages: <b>SYN</b> ("let's talk, I start at x"), <b>SYN-ACK</b> ("OK, I start at y, got your x") and <b>ACK</b> ("got your y").</p>
               <p>Step through it.</p>`,
        note: ['Why random?', 'Starting numbers are picked at random so leftover packets from an old connection, or a forger guessing numbers, can\'t slip into a new one.'],
        scene(api) {
          const st = api.st; let iv = null;
          const MSGS = [['SYN', 'on', 1], ['SYN-ACK', 'tcp-ok', -1], ['ACK', 'on', 1]];
          const draw = () => {
            Iso.reset(32); const [cs, ss] = hsState(st), est = st.hs === 3;
            let s = Iso.box(-0.5, -0.5, -0.35, 13, 5, 0.35, { cls: 'board' });
            s += Iso.line([[2.1, 2, 0], [9.9, 2, 0]], 'wire' + (est ? ' live' : ''));
            s += Iso.box(0, 1, 0, 2, 2, 1.4, { cls: cs === 'ESTABLISHED' ? 'on' : 'plain', extra: Iso.textL(1, 3, 0.7, 'CLIENT', '', 12) });
            s += Iso.box(10, 1, 0, 2, 2, 1.8, { cls: ss === 'ESTABLISHED' ? 'on' : 'plain', extra: Iso.textL(11, 3, 0.9, 'SERVER', '', 12) });
            s += Iso.pill(1, 2, 1.4, cs, cs === 'ESTABLISHED' ? 'acc' : 'soft', 34);
            s += Iso.pill(11, 2, 1.8, ss, ss === 'ESTABLISHED' ? 'acc' : 'soft', 34);
            if (est) s += Iso.halo(6, 2, 0.3, 60);
            put(api, Iso.svg(s + '<g class="dyn"></g>', 30, 600, 360));
          };
          const fly = () => {
            const m = MSGS[st.hs]; let t = 0; st.hsFly = true; draw(); api.refresh();
            iv = setInterval(() => {
              t += 0.03; const x = m[2] > 0 ? 2.2 + 7.6 * t : 9.8 - 7.6 * t;
              dyn(api, Iso.box(x - 0.35, 1.65, 0.1, 0.7, 0.7, 0.5, { cls: m[1] }) + Iso.pill(x, 2, 0.6, m[0], m[1] === 'on' ? 'on' : 'acc', 26));
              if (t >= 1) { clearInterval(iv); iv = null; dyn(api, ''); st.hs++; st.hsFly = false; draw(); api.refresh(); if (st.hs === 3) api.toast('🤝 Connected! Data can flow both ways'); }
            }, 30);
          };
          const reset = () => { clearInterval(iv); iv = null; st.hs = 0; st.hsFly = false; dyn(api, ''); draw(); api.refresh(); };
          const o = api.overlay(`<button class="sbtn pri" id="nx2">Next message ▶</button><button class="sbtn" id="rs2">Reset</button>`, 'bottom');
          o.querySelector('#nx2').onclick = () => {
            if (iv) return;
            if (st.hs === 3) return reset();
            if (st.hs === 0) st.isn = [Math.floor(Math.random() * 4e9), Math.floor(Math.random() * 4e9)];
            fly();
          };
          o.querySelector('#rs2').onclick = reset;
          api.onLeave(() => { clearInterval(iv); if (st.hsFly) { st.hsFly = false; st.hs++; } });
          draw();
        },
        code: st => {
          const [x, y] = st.isn, L = [
            '$ sudo tcpdump -n port 443   <span class="c"># trimmed</span>',
            `52814 > 443: [S] seq <span class="n">${x}</span>`,
            `443 > 52814: [S.] seq <span class="n">${y}</span>, ack <span class="n">${x + 1}</span>`,
            `52814 > 443: [.] ack <span class="n">${y + 1}</span>`];
          const n = st.hs + (st.hsFly ? 1 : 0);
          return { title: 'Watching it with tcpdump', lines: L.slice(0, n + 1).concat(st.hs === 3 ? ['', '<span class="c"># [S] = SYN, [S.] = SYN+ACK, [.] = ACK</span>'] : []), hl: [n] };
        },
        panel: st => { const s = hsState(st);
          return { title: 'Connection state', rows: [{ k: 'Client', v: s[0], hl: s[0] === 'ESTABLISHED' }, { k: 'Server', v: s[1], hl: s[1] === 'ESTABLISHED' }, { k: 'Client starts at', v: st.hs || st.hsFly ? st.isn[0] : '–' }, { k: 'Server starts at', v: st.hs >= 1 ? st.isn[1] : '–' }],
            foot: 'Cost: one full round trip before the first byte of data. Across an ocean that\'s about 70 ms, every new connection.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Ports: many apps, one address', tag: 'Concept',
        body: `<p>Your computer has <b>one IP address</b> but dozens of programs talking at once. TCP adds a <b>port number</b> (0 to 65,535) so each packet reaches the right program.</p>
               <p>If the IP address is the building, the port is the flat number. Send packets to different ports.</p>`,
        note: ['Famous ports', '<b>443</b> is HTTPS (the web), <b>22</b> is SSH, <b>25</b> is email between servers, <b>53</b> is DNS. Nothing listening? The computer answers with a reset (<b>RST</b>).'],
        scene(api) {
          const st = api.st, P = st.port; let iv = null, flash = {}, fly = [];
          const ROWS = [[22, 'SSH'], [25, 'MAIL'], [53, 'DNS'], [443, 'WEB'], [8080, null]];
          const rowY = i => 0.2 + i * 1.35;
          const path = i => [[-1.2, 3.1], [2.4, rowY(i) + 0.45], [7.4, rowY(i) + 0.45]];
          const draw = () => {
            Iso.reset(30);
            let s = Iso.box(-2.4, -0.4, -0.35, 13.2, 7.6, 0.35, { cls: 'board' });
            s += Iso.box(2.2, -0.2, 0, 7.8, 7.0, 0.12, { cls: 'plain' });
            ROWS.forEach(([p, app], i) => s += Iso.line(path(i).map(q => [...q, 0.12]), 'wire'));
            const items = [];
            ROWS.forEach(([p, app], i) => {
              const y = rowY(i);
              items.push(Iso.box(2.6, y, 0.12, 1.2, 0.9, 0.5, { cls: app ? '' : 'ghost', extra: Iso.textL(3.2, y + 0.9, 0.37, ':' + p, app ? '' : 'dark', 11) }));
              if (app) items.push(Iso.box(7.6, y, 0.12, 1.9, 0.9, 0.9, { cls: 'click ' + (flash[p] > 0 ? 'on' : ''), id: 'p' + p, extra: Iso.textL(8.55, y + 0.9, 0.57, app, '', 12) }));
            });
            s += items.join('');
            s += Iso.box(-2.1, 2.6, 0, 0.9, 0.9, 0.9, { cls: 'plain', extra: Iso.textL(-1.65, 3.5, 0.45, 'NET', '', 10) });
            s += Iso.textT(5.6, 6.95, 0, 'one computer · 203.0.113.80', 'dark', 12);
            put(api, Iso.svg(s + '<g class="dyn"></g>', 26, 600, 380));
          };
          const tick = () => {
            let ch = false;
            Object.keys(flash).forEach(k => { if (flash[k] > 0 && --flash[k] === 0) ch = true; });
            fly.forEach(f => {
              f.t += f.back ? -0.05 : 0.035;
              const i = ROWS.findIndex(r => r[0] === f.p);
              if (!f.back && f.t >= (ROWS[i][1] ? 1 : 0.45)) { if (ROWS[i][1]) { f.done = true; flash[f.p] = 14; P.counts[f.p]++; ch = true; } else { f.back = true; P.counts[f.p]++; ch = true; } }
              if (f.back && f.t <= 0) f.done = true;
            });
            fly = fly.filter(f => !f.done);
            if (ch) { draw(); api.refresh(); }
            dyn(api, fly.map(f => { const i = ROWS.findIndex(r => r[0] === f.p), [x, y] = along(path(i), f.t); return pkt(x, y, 0.2, f.back ? 'tcp-bad' : 'on', f.back ? 'RST' : null, null, 0.5) + (f.back ? '' : Iso.pill(x, y, 0.75, ':' + f.p, 'on', 18)); }).join(''));
            if (!fly.length && !Object.values(flash).some(v => v > 0)) { clearInterval(iv); iv = null; }
          };
          const send = p => { fly.push({ p, t: 0 }); P.last = p; if (!iv) iv = setInterval(tick, 33); if (p === 8080) setTimeout(() => api.toast('🚫 Nothing listens on port 8080: connection refused'), 700); };
          onClick(api, id => send(+id.slice(1)));
          const o = api.overlay(ROWS.map(([p, a]) => `<button class="sbtn ${p === 443 ? 'pri' : ''}" data-p="${p}">→ :${p}</button>`).join('') + `<button class="sbtn" id="burst">🎲 Burst</button>`, 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => send(+b.dataset.p));
          o.querySelector('#burst').onclick = () => { for (let k = 0; k < 6; k++) setTimeout(() => send(ROWS[Math.floor(Math.random() * 4)][0]), k * 160); };
          api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: st => ({ title: 'Who is listening? (Linux)', lines: ['$ ss -tln', 'State    Local Address:Port', 'LISTEN   0.0.0.0:<span class="n">22</span>', 'LISTEN   0.0.0.0:<span class="n">25</span>', 'LISTEN   0.0.0.0:<span class="n">53</span>', 'LISTEN   0.0.0.0:<span class="n">443</span>', '<span class="c"># nothing on 8080</span>'],
          hl: [{ 22: 2, 25: 3, 53: 4, 443: 5, 8080: 6 }[st.port.last] ?? 0] }),
        panel: st => ({ title: 'Packets per program', rows: [[22, 'SSH'], [25, 'Mail'], [53, 'DNS'], [443, 'Web'], [8080, 'nobody']].map(([p, n]) => ({ k: ':' + p, sub: n, v: st.port.counts[p], hl: st.port.last === p })),
          foot: 'A connection is named by <b>four numbers</b>: source IP, source port, destination IP, destination port. That\'s how one server keeps a million conversations apart.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'UDP: when late is worse than lost', tag: 'Big idea',
        body: `<p>TCP's reliability has a cost: if one piece is lost, everything behind it <b>waits</b> for the resend. For a web page that's fine. For a <b>video call or a game</b>, a frozen picture is worse than a tiny glitch.</p>
               <p>So they use <b>UDP</b>: no ACKs, no resends, no waiting. Compare them live.</p>`,
        note: ['Who uses what', 'Web pages, email and file downloads use TCP. Video calls, online games and live streams usually use UDP and hide the odd missing frame.'],
        scene(api) {
          const st = api.st; let iv = null;
          const U = st.uv = { T: 0, fr: [] };
          const status = (f, tcp) => {
            if (tcp) { const ok = U.fr.filter(g => g.k <= f.k).every(g => g.tArr <= U.T); return ok ? 'play' : f.tArr <= U.T ? 'held' : 'fly'; }
            return f.lost ? (U.T > f.sent + LAT + 6 ? 'lost' : 'fly') : f.tArr <= U.T ? 'play' : 'fly';
          };
          const draw = () => {
            Iso.reset(30);
            const recent = U.fr.slice(-12);
            let s = '';
            [['UDP', 0, false], ['TCP', 2.6, true]].forEach(([name, y, tcp]) => {
              s += Iso.box(-2.6, y - 0.3, -0.3, 16.2, 1.6, 0.3, { cls: 'board' });
              s += Iso.box(-2.3, y, 0, 1.6, 1, 1, { cls: 'plain', extra: Iso.textL(-1.5, y + 1, 0.5, name, 'big', 15) });
              recent.forEach((f, i) => {
                const x = i * 0.95, stt = status(f, tcp);
                s += Iso.box(x, y + 0.1, 0, 0.75, 0.75, stt === 'play' ? 0.7 : stt === 'held' ? 0.5 : stt === 'lost' ? 0.12 : 0.12,
                  { cls: { play: 'tcp-ok', held: 'on', lost: 'tcp-bad', fly: 'ghost' }[stt], extra: stt === 'fly' ? '' : Iso.textL(x + 0.375, y + 0.85, 0.06 + (stt === 'play' ? 0.3 : stt === 'held' ? 0.2 : 0), String(f.k % 100), '', 9) });
              });
              // the "screen": newest playable frame
              const playable = U.fr.filter(f => status(f, tcp) === 'play'), top = playable.length ? playable[playable.length - 1].k : -1;
              const newest = U.fr.length ? U.fr[U.fr.length - 1].k : 0, frozen = newest - top > 5;
              const glitch = !tcp && U.fr.slice(-6, -2).some(f => f.lost);
              s += Iso.box(12, y - 0.1, 0, 1.4, 1.2, 1.5, { cls: frozen ? 'tcp-bad' : glitch ? 'on' : 'tcp-ok', extra: Iso.textL(12.7, y + 1.1, 0.75, frozen ? 'FROZEN' : glitch ? 'glitch' : top < 0 ? '…' : 'frame ' + (top % 100), '', 10) });
              U[name] = { frozen, glitch };
            });
            put(api, Iso.svg(s, 26, 600, 340));
          };
          const tick = () => {
            U.T++;
            if (U.T % F === 0) {
              const k = U.fr.length, sent = U.T, lost = U.dropNext || Math.random() < st.uloss / 100; U.dropNext = false;
              const j = Math.random() * 4;
              U.fr.push({ k, sent, lost, tArr: lost ? sent + LAT + RTX + j : sent + LAT + j });
              if (U.fr.length > 60) U.fr.shift();
            }
            if (U.T % 3 === 0) {
              draw();
              const del = U.fr.filter(f => U.fr.filter(g => g.k <= f.k).every(g => g.tArr <= U.T)).slice(-15);
              U.tcpDelay = del.length ? del.reduce((a, f) => a + (Math.max(...U.fr.filter(g => g.k <= f.k).map(g => g.tArr)) - f.sent), 0) / del.length * 33 : 0;
              api.refresh();
            }
          };
          const o = api.overlay(`<button class="sbtn pri" id="dr">💥 Lose a frame</button><span class="slider">lossy link <input type="range" id="ul" min="0" max="30" value="${st.uloss}"><b>${st.uloss}%</b></span>`, 'bottom');
          o.querySelector('#dr').onclick = () => { U.dropNext = true; };
          o.querySelector('#ul').oninput = e => { st.uloss = +e.target.value; e.target.nextElementSibling.textContent = st.uloss + '%'; };
          iv = setInterval(tick, 33); api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: () => ({ title: 'Two kinds of socket (Python)', lines: ['<span class="k">import</span> socket',
          '<span class="c"># TCP: a reliable, ordered stream</span>', 's = socket.socket(socket.AF_INET, socket.<span class="n">SOCK_STREAM</span>)', 's.connect((<span class="s">"site.example"</span>, <span class="n">443</span>))',
          '', '<span class="c"># UDP: fire-and-forget datagrams</span>', 'u = socket.socket(socket.AF_INET, socket.<span class="n">SOCK_DGRAM</span>)', 'u.sendto(frame, (<span class="s">"game.example"</span>, <span class="n">3478</span>))'], hl: [2, 6] }),
        panel: st => { const U = st.uv || {}; return { title: 'Live comparison', rows: [
          { k: 'UDP screen', v: U.UDP ? (U.UDP.glitch ? 'glitch' : 'smooth') : '–', hl: U.UDP && U.UDP.glitch },
          { k: 'TCP screen', v: U.TCP ? (U.TCP.frozen ? 'FROZEN' : 'smooth') : '–', hl: U.TCP && U.TCP.frozen },
          { k: 'UDP delay', sub: 'per frame', v: Math.round(LAT * 33) + ' ms' },
          { k: 'TCP delay', sub: 'average, recent', v: Math.round(U.tcpDelay || LAT * 33) + ' ms' }],
          foot: '<span style="color:var(--accent)">■</span> played · <span style="color:var(--on)">■</span> arrived but stuck waiting · <span style="color:var(--bad)">■</span> lost for good' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Congestion control', tag: 'Deep dive',
        body: `<p>If every computer blasted packets as fast as it could, router queues would overflow and almost nothing would get through. So TCP <b>probes</b>: it doubles its sending window each round trip (<b>slow start</b>), then grows by one (<b>congestion avoidance</b>). When a packet is lost it <b>halves</b>.</p>
               <p>The result is TCP's famous sawtooth.</p>`,
        note: ['Real story', 'In October 1986 the early internet suffered "congestion collapse": a link between two Berkeley sites dropped from 32 kbit/s to 40 bit/s. Van Jacobson\'s fix, in 1988, is the algorithm you\'re watching.'],
        scene(api) {
          const st = api.st, C = st.cc; let iv = null;
          const draw = () => {
            const W0 = 640, H0 = 360, x0 = 60, y0 = 300, xs = 9.4, ys = 230 / 48;
            const hs = C.hist.slice(-60);
            let pts = hs.map((h, i) => `${(x0 + i * xs).toFixed(1)},${(y0 - Math.min(h.c, 48) * ys).toFixed(1)}`).join(' ');
            let g = `<svg class="scene tcp-g" viewBox="0 0 ${W0} ${H0}">`;
            for (let v = 0; v <= 48; v += 8) g += `<line class="grid" x1="${x0}" x2="${x0 + 59 * xs}" y1="${y0 - v * ys}" y2="${y0 - v * ys}"/><text x="${x0 - 8}" y="${y0 - v * ys + 4}" text-anchor="end">${v}</text>`;
            g += `<line class="ax" x1="${x0}" x2="${x0}" y1="${y0 + 4}" y2="${y0 - 48 * ys}"/><line class="ax" x1="${x0}" x2="${x0 + 59 * xs}" y1="${y0}" y2="${y0}"/>`;
            g += `<line class="cap" x1="${x0}" x2="${x0 + 59 * xs}" y1="${y0 - C.cap * ys}" y2="${y0 - C.cap * ys}"/><text x="${x0 + 59 * xs}" y="${y0 - C.cap * ys - 8}" text-anchor="end" style="fill:var(--bad)">network capacity</text>`;
            if (hs.length > 1) g += `<polygon class="area" points="${x0},${y0} ${pts} ${(x0 + (hs.length - 1) * xs).toFixed(1)},${y0}"/><polyline class="cw" points="${pts}"/>`;
            hs.forEach((h, i) => { if (h.loss) g += `<circle class="loss" cx="${x0 + i * xs}" cy="${y0 - Math.min(h.loss, 48) * ys}" r="5"/>`; });
            const L = hs[hs.length - 1];
            g += `<circle class="dot" cx="${x0 + (hs.length - 1) * xs}" cy="${y0 - Math.min(L.c, 48) * ys}" r="7"/>`;
            g += `<text x="${x0 + 30 * xs}" y="${y0 + 32}" text-anchor="middle">time (round trips) →</text><text class="big" x="${x0}" y="34">window: ${C.cwnd} packets per round trip · ${C.phase}</text></svg>`;
            put(api, g);
          };
          const step = forced => {
            let loss = forced || C.cwnd > C.cap;
            if (loss) { const was = C.cwnd; C.ss = Math.max(2, Math.floor(C.cwnd / 2)); C.cwnd = C.ss; C.phase = 'loss! halve'; C.losses++; C.hist.push({ c: C.cwnd, loss: was }); }
            else { if (C.cwnd < C.ss) { C.cwnd = Math.min(C.cwnd * 2, C.ss); C.phase = 'slow start'; } else { C.cwnd += 1; C.phase = 'congestion avoidance'; } C.hist.push({ c: C.cwnd }); }
            if (C.hist.length > 60) C.hist.shift();
            draw(); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" id="cp">⏸ Pause</button><button class="sbtn" id="cl">💥 Lose a packet</button><button class="sbtn" id="cr">Restart</button>
            <span class="slider">capacity <input type="range" id="cc" min="8" max="44" value="${C.cap}"><b>${C.cap}</b></span>`, 'bottom');
          const play = () => { iv = setInterval(() => step(false), 420); o.querySelector('#cp').textContent = '⏸ Pause'; };
          o.querySelector('#cp').onclick = () => { if (iv) { clearInterval(iv); iv = null; o.querySelector('#cp').textContent = '▶ Play'; } else play(); };
          o.querySelector('#cl').onclick = () => step(true);
          o.querySelector('#cr').onclick = () => { Object.assign(C, { cwnd: 1, ss: 32, hist: [{ c: 1 }], phase: 'slow start', losses: 0 }); draw(); api.refresh(); };
          o.querySelector('#cc').oninput = e => { C.cap = +e.target.value; e.target.nextElementSibling.textContent = C.cap; draw(); };
          play(); api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: st => ({ title: 'TCP Reno, the classic', lines: ['<span class="k">every</span> round trip:',
          '    <span class="k">if</span> cwnd < ssthresh:',
          '        cwnd *= <span class="n">2</span>      <span class="c"># slow start</span>',
          '    <span class="k">else</span>:',
          '        cwnd += <span class="n">1</span>      <span class="c"># avoidance</span>',
          '<span class="k">on</span> packet_loss:',
          '    ssthresh = cwnd / <span class="n">2</span>',
          '    cwnd = ssthresh    <span class="c"># halve</span>'], hl: st.cc.phase === 'slow start' ? [1, 2] : st.cc.phase.startsWith('loss') ? [5, 6, 7] : [3, 4] }),
        panel: st => ({ title: 'Congestion window', rows: [{ k: 'cwnd', sub: 'packets per round trip', v: st.cc.cwnd, hl: true }, { k: 'ssthresh', sub: 'where slow start stops', v: st.cc.ss }, { k: 'Phase', v: st.cc.phase }, { k: 'Losses', v: st.cc.losses }],
          foot: 'Linux today uses <b>CUBIC</b> by default, and Google built <b>BBR</b> (2016), which watches delay instead of waiting for losses. Same goal: share the pipe fairly.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Numbers, ACKs, timers and a handshake turn a messy network into a perfect stream. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'How does the receiver put packets back in order?', o: ['By arrival time', 'Using sequence numbers', 'The router sorts them', 'It can\'t'], a: 1, why: 'Every piece carries its position, so arrival order doesn\'t matter.' },
          { q: 'What does the sender do when no ACK arrives before its timer runs out?', o: ['Gives up', 'Sends the piece again', 'Sends everything again', 'Waits forever'], a: 1, why: 'That\'s retransmission: it kept a copy for exactly this reason.' },
          { q: 'Why do video calls usually use UDP?', o: ['It is encrypted', 'A late frame is useless, so waiting for resends only causes freezes', 'It has bigger packets', 'TCP can\'t carry video'], a: 1, why: 'Skipping a lost frame beats freezing until it\'s resent.' },
        ],
        scene(api) {
          Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.35, 13, 4, 0.35, { cls: 'board' });
          s += Iso.line([[2.1, 1.5, 0], [9.9, 1.5, 0]], 'wire live');
          s += Iso.box(0, 0.5, 0, 2, 2, 1.4, { cls: 'on', extra: Iso.textL(1, 2.5, 0.7, 'CLIENT', '', 12) });
          s += Iso.box(10, 0.5, 0, 2, 2, 1.8, { cls: 'on', extra: Iso.textL(11, 2.5, 0.9, 'SERVER', '', 12) });
          [...'TCP ROCKS!'].forEach((c, i) => s += pkt(3 + i * 0.68, 1.5, 0.1, i % 2 ? 'tcp-ok' : 'on', null, null, 0.5));
          s += Iso.pill(6, 1.5, 0.6, 'ESTABLISHED', 'acc', 40);
          put(api, Iso.svg(s, 30, 600, 340));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Sequence numbers', sub: 'put pieces in order', v: 'seq' }, { k: 'ACK + timer', sub: 'resend what\'s lost', v: 'retx' }, { k: 'Handshake', sub: 'SYN, SYN-ACK, ACK', v: '1 RTT' }, { k: 'Ports', sub: 'which program', v: '0–65535' }, { k: 'UDP', sub: 'fast, no promises', v: 'games' }],
          foot: 'Next up: all of this, plus DNS and encryption, happens every time you <b>load a web page</b>.' }),
      },
    ],
  });
  // code lines live in flex rows: wrap each so leading spaces are kept
  Course.lessons['tcp'].steps.forEach(S => { if (!S.code) return; const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; });
})();
