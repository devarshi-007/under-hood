// Lesson · Packets & IP
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage.network-still svg.scene{animation:none}
    svg polyline.network-cut{fill:none;stroke:var(--bad);stroke-width:4;stroke-dasharray:3 8;stroke-linecap:round}
    svg polyline.network-path{fill:none;stroke:var(--accent);stroke-width:9;stroke-linecap:round;stroke-linejoin:round;opacity:.35}
    svg .box.network-h .ft{fill:#d6e4ff} svg .box.network-h.on .ft{fill:#4d8dff} svg .box.network-h.on .fr{fill:var(--face-l)}
    :root[data-theme=dark] svg .box.network-h .ft{fill:#26324a}
    svg .box.network-dead .ft{fill:var(--bad)} svg .box.network-ack .ft{fill:var(--accent)}
    svg .box.network-sel .ft{fill:var(--accent-soft)}
    .network-w text{font-family:var(--mono);font-weight:700}
    .network-w .lab{fill:var(--ink2);font-size:13px} .network-w .big{fill:var(--ink);font-size:15px}
    .network-w .dev{fill:var(--panel);stroke:var(--ink);stroke-width:2}
    .network-w .led{fill:var(--line);stroke:var(--ink);stroke-width:1.5} .network-w .led.lit{fill:var(--on)}
    .network-w .bitl{fill:var(--ink2);font-size:13px}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const put = (api, html) => { if (api.stage.dataset.drawn) api.stage.classList.add('network-still'); api.stage.dataset.drawn = 1; api.svg(html); };
  const dyn = (api, html) => { const g = api.stage.querySelector('.dyn'); if (g) g.innerHTML = html; };
  const bitsOf = (n, w = 8) => n.toString(2).padStart(w, '0').split('').map(Number);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // ---------- the router map ----------
  const N = { PC: [0.4, 3.2], R1: [2.6, 3.2], R2: [4.8, 1.0], R3: [4.8, 5.4], R4: [7.0, 3.2], R5: [9.2, 1.0], R6: [9.2, 5.4], SV: [11.4, 3.2] };
  const IP = { PC: '192.168.1.23', R1: '192.168.1.1', R2: '100.64.0.1', R3: '100.64.8.1', R4: '203.0.113.9', R5: '198.51.100.4', R6: '198.51.100.8', SV: '203.0.113.80' };
  const MS = { R1: 1.2, R2: 8.6, R3: 9.3, R4: 15.1, R5: 22.7, R6: 24.0, SV: 27.4 };
  const NAME = k => k === 'PC' ? 'you' : k === 'SV' ? 'server' : k;
  const LINKS = [['PC', 'R1'], ['R1', 'R2'], ['R1', 'R3'], ['R2', 'R4'], ['R3', 'R4'], ['R2', 'R5'], ['R3', 'R6'], ['R4', 'R5'], ['R4', 'R6'], ['R5', 'SV'], ['R6', 'SV']];
  const C = k => [N[k][0] + 0.45, N[k][1] + 0.45];
  function route(from, to, cut) {
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const a = q.shift(); if (a === to) break;
      LINKS.forEach(([x, y], i) => {
        if (cut.has(i)) return; const b = x === a ? y : y === a ? x : null;
        if (b && !(b in prev)) { prev[b] = a; q.push(b); }
      });
    }
    if (!(to in prev)) return null;
    const p = []; for (let k = to; k; k = prev[k]) p.unshift(k); return p;
  }
  function mapStatic(st, o = {}) {
    Iso.reset(31);
    let s = Iso.box(-0.7, -0.6, -0.35, 13.5, 7.9, 0.35, { cls: 'board' });
    LINKS.forEach(([a, b], i) => s += Iso.line([[...C(a), 0], [...C(b), 0]], st.cut.has(i) ? 'network-cut' : 'wire'));
    if (o.path && o.path.length > 1) s += Iso.line(o.path.map(k => [...C(k), 0.02]), 'network-path');
    const items = [];
    Object.entries(N).forEach(([k, [x, y]]) => {
      const h = k === 'SV' ? 1.1 : k === 'PC' ? 0.4 : 0.55, dest = st.dest === k;
      const cls = (k === 'PC' ? 'plain' : 'click') + (dest ? ' on' : (o.seen && o.seen.has(k) ? ' network-sel' : ''));
      items.push({ d: x + y + 0.9, s: Iso.box(x, y, 0, 0.9, 0.9, h, { cls, id: k === 'PC' ? null : k, extra: Iso.textL(x + 0.45, y + 0.9, h / 2, k === 'PC' ? 'PC' : k === 'SV' ? 'SRV' : k, '', 10) }) });
    });
    if (o.cables !== false) LINKS.forEach(([a, b], i) => {
      const mx = (C(a)[0] + C(b)[0]) / 2, my = (C(a)[1] + C(b)[1]) / 2;
      items.push({ d: mx + my, s: Iso.box(mx - 0.2, my - 0.2, 0, 0.4, 0.4, 0.2, { cls: 'click ' + (st.cut.has(i) ? 'network-dead' : 'plain'), id: 'L' + i }) });
    });
    items.sort((a, b) => a.d - b.d).forEach(it => s += it.s);
    s += Iso.pill(N.PC[0] + 0.45, N.PC[1] + 0.45, 0.4, 'you', 'acc', 34);
    return Iso.svg(s + '<g class="dyn"></g>', 30, 600, 380);
  }
  // a little cube travelling between two nodes
  const mover = (a, b, t, cls, label) => {
    const [x0, y0] = C(a), [x1, y1] = C(b), x = x0 + (x1 - x0) * t - 0.18, y = y0 + (y1 - y0) * t - 0.18;
    const z = 0.15 + Math.sin(Math.PI * t) * 0.5;
    return Iso.box(x, y, z, 0.36, 0.36, 0.36, { cls }) + (label ? Iso.pill(x + 0.18, y + 0.18, z + 0.36, label, cls.includes('ack') ? 'acc' : 'on', 22) : '');
  };

  // Shared play logic for the "hop by hop" and "cut a cable" steps
  function mapPlay(api, extra) {
    const st = api.st; let timer = null;
    const draw = () => put(api, mapStatic(st, { path: st.pk ? st.pk.path : route('PC', st.dest, st.cut), seen: st.pk ? st.pk.seen : null }));
    const stop = () => { clearInterval(timer); timer = null; };
    const frame = () => {
      const p = st.pk; p.t += 0.07;
      if (p.t >= 1) {
        p.at++; p.t = 0; p.ttl--; const here = p.path[p.at]; p.seen.add(here);
        if (here === st.dest) { stop(); api.toast(`📦 Delivered in <b>${p.at}</b> hops · TTL left ${p.ttl}`); st.pk.done = true; draw(); api.refresh(); return; }
        const np = route(here, st.dest, st.cut);           // routers re-check their table at every hop
        if (!np) { stop(); api.toast(`💥 ${NAME(here)}: no route to ${NAME(st.dest)}. Packet dropped`); st.pk.done = true; st.pk.dropped = true; draw(); api.refresh(); return; }
        const old = p.path.slice(p.at + 1).join();
        p.path = p.path.slice(0, p.at).concat(np);
        if (np.slice(1).join() !== old) { st.reroutes++; api.toast(`↪ ${NAME(here)} found another way round`); }
        draw(); api.refresh();
      }
      if (!p.done) dyn(api, mover(p.path[p.at], p.path[p.at + 1], p.t, 'on', 'TTL ' + p.ttl));
    };
    const send = () => {
      const path = route('PC', st.dest, st.cut); stop();
      if (!path) { api.toast('💥 No route at all: every way is cut'); return; }
      st.pk = { path, at: 0, t: 0, ttl: 64, seen: new Set(['PC']) }; st.sent++;
      draw(); api.refresh(); timer = setInterval(frame, 33);
    };
    onClick(api, id => {
      if (id[0] === 'L') { const i = +id.slice(1); st.cut.has(i) ? st.cut.delete(i) : st.cut.add(i); }
      else { st.dest = id; if (st.pk && !st.pk.done) stop(); st.pk = null; }
      if (st.pk && st.pk.done) st.pk = null;
      draw(); api.refresh(); if (st.pk && !timer) timer = setInterval(frame, 33);
    });
    api.onLeave(() => { stop(); st.pk = null; });
    const o = api.overlay(`<button class="sbtn pri" id="snd">📦 Send packet</button>` + (extra || ''), 'bottom');
    o.querySelector('#snd').onclick = send;
    draw();
    return { o, draw, send };
  }
  const mapPanel = st => {
    const p = st.pk && !st.pk.done ? st.pk.path : route('PC', st.dest, st.cut);
    return {
      title: 'Live state', rows: [
        { k: 'Destination', sub: NAME(st.dest), v: IP[st.dest], hl: true },
        { k: 'Route', v: p ? p.map(NAME).join(' → ') : 'none!' },
        { k: 'Hops', v: p ? p.length - 1 : '–' },
        { k: 'TTL', sub: 'hops left before the packet is thrown away', v: st.pk ? st.pk.ttl : 64 },
        { k: 'Cables cut', v: st.cut.size }, { k: 'Reroutes', v: st.reroutes }],
    };
  };
  const fwdCode = st => ({
    title: 'Every router runs this loop', lines: [
      '<span class="k">for each</span> packet <span class="k">arriving</span>:',
      '    <span class="k">if</span> packet.dst == my_address: deliver(); <span class="k">continue</span>',
      '    packet.ttl -= <span class="n">1</span>',
      '    <span class="k">if</span> packet.ttl == <span class="n">0</span>: drop()  <span class="c"># + "time exceeded" note</span>',
      '    next = table.lookup(packet.dst)  <span class="c"># longest prefix match</span>',
      '    <span class="k">if</span> next <span class="k">is</span> None: drop()     <span class="c"># no route</span>',
      '    send(next, packet)',
    ], hl: !st.pk ? [0] : st.pk.dropped ? [5] : st.pk.done ? [1] : st.pk.t < 0.15 ? [2, 4] : [6],
  });

  // ---------- step 1 helpers: signals ----------
  const MED = {
    copper: { n: 'Copper', what: 'voltage on a twisted pair of wires', sp: '~200,000 km/s', rate: '1 Gbit/s at home', foot: 'Simplified. Gigabit Ethernet actually uses 5 voltage levels (PAM-5) on 4 wire pairs at once.' },
    fibre: { n: 'Fibre', what: 'pulses of laser light in glass', sp: '~200,000 km/s', rate: '100 Gbit/s and up', foot: 'Almost all traffic between continents travels through undersea fibre cables.' },
    radio: { n: 'Wi-Fi', what: 'radio waves at 2.4, 5 or 6 GHz', sp: '~300,000 km/s', rate: 'hundreds of Mbit/s', foot: 'Simplified. Real Wi-Fi changes the wave\'s height and timing (phase) together to pack many bits into each wiggle.' },
  };
  function signalSVG(st) {
    const chars = [...(st.word || ' ')].slice(0, 4), bits = chars.flatMap(c => bitsOf(c.charCodeAt(0) & 255));
    const bw = 26, L = bits.length * bw, y0 = 230, m = st.med;
    let sig = '', labs = '';
    for (let rep = 0; rep < 2; rep++) bits.forEach((b, k) => {
      const x = rep * L + k * bw;
      labs += `<text class="bitl" x="${x + bw / 2}" y="${y0 - 70}" text-anchor="middle">${b}</text>`;
      if (m === 'fibre') sig += b ? `<rect x="${x + 3}" y="${y0 - 14}" width="${bw - 6}" height="28" rx="8" fill="var(--on)" opacity=".35"/><rect x="${x + 6}" y="${y0 - 8}" width="${bw - 12}" height="16" rx="5" fill="var(--on)"/>` : '';
    });
    if (m === 'copper') {
      let d = ''; for (let rep = 0; rep < 2; rep++) bits.forEach((b, k) => { const x = rep * L + k * bw, y = b ? y0 - 40 : y0 + 10; d += (d ? 'L' : 'M') + x + ',' + y + 'L' + (x + bw) + ',' + y; });
      sig = `<path d="${d}" fill="none" stroke="var(--on)" stroke-width="4" stroke-linejoin="round"/>`;
    }
    if (m === 'radio') {
      let d = ''; for (let rep = 0; rep < 2; rep++) bits.forEach((b, k) => { for (let j = 0; j <= 16; j++) { const x = rep * L + k * bw + j * bw / 16, a = b ? 34 : 9; d += (d ? 'L' : 'M') + x.toFixed(1) + ',' + (y0 - 15 - a * Math.sin(j / 16 * 4 * Math.PI)).toFixed(1); } });
      sig = `<path d="${d}" fill="none" stroke="var(--on)" stroke-width="3"/>`;
    }
    const chan = m === 'copper' ? `<rect x="130" y="${y0 + 22}" width="440" height="10" rx="5" fill="#c87533"/><rect x="130" y="${y0 + 36}" width="440" height="10" rx="5" fill="#a85f26"/>`
      : m === 'fibre' ? `<rect x="130" y="${y0 - 22}" width="440" height="44" rx="22" fill="var(--face-l)" stroke="var(--ink)" stroke-width="2"/>`
        : `<path d="M120,150 l0,-40 m-12,0 l24,0" stroke="var(--ink)" stroke-width="3" fill="none"/><path d="M580,150 l0,-40 m-12,0 l24,0" stroke="var(--ink)" stroke-width="3" fill="none"/>`;
    const axis = m === 'copper' ? `<text class="lab" x="128" y="${y0 - 36}" text-anchor="end">1 V</text><text class="lab" x="128" y="${y0 + 14}" text-anchor="end">0 V</text>` : '';
    return { bits, L, html: `<svg class="scene network-w" viewBox="0 0 700 400"><defs><clipPath id="netclip"><rect x="135" y="80" width="430" height="260"/></clipPath></defs>
      <text class="big" x="350" y="60" text-anchor="middle">${MED[m].n}: ${MED[m].what}</text>
      ${chan}${axis}
      <g clip-path="url(#netclip)"><g id="netmove">${labs}${sig}</g></g>
      <rect class="dev" x="20" y="${y0 - 60}" width="100" height="120" rx="12"/><text class="lab" x="70" y="${y0 + 85}" text-anchor="middle">sender</text>
      <rect class="dev" x="580" y="${y0 - 60}" width="100" height="120" rx="12"/><text class="lab" x="630" y="${y0 + 85}" text-anchor="middle">receiver</text>
      <circle id="ledS" class="led" cx="70" cy="${y0 - 20}" r="16"/><text id="bitS" class="big" x="70" y="${y0 + 32}" text-anchor="middle"></text>
      <circle id="ledR" class="led" cx="630" cy="${y0 - 20}" r="16"/><text id="bitR" class="big" x="630" y="${y0 + 32}" text-anchor="middle"></text>
      <text class="lab" x="350" y="372" text-anchor="middle">bits flow left → right · the receiver just watches the signal and writes down 0 or 1</text></svg>` };
  }

  // ---------- layer cake ----------
  const LAY = [
    { n: 'Application', ex: 'HTTP', add: 'the actual message', seg: ['GET /', 1.7, 'on'], code: ['GET /index.html HTTP/1.1', 'Host: site.example'] },
    { n: 'Transport', ex: 'TCP', add: 'ports + sequence numbers', seg: ['TCP', 1.0, 'plain'], code: ['src port 52814  dst port 443', 'seq 1001  ack 1  window 64240'] },
    { n: 'Internet', ex: 'IP', add: 'source + destination address', seg: ['IP', 1.0, 'plain'], code: ['src 192.168.1.23  dst 203.0.113.80', 'ttl 64  protocol 6 (TCP)'] },
    { n: 'Link', ex: 'Ethernet / Wi-Fi', add: 'next-hop hardware address', seg: ['ETH', 1.0, 'plain'], code: ['dst MAC a4:2b:b0:1c:9e:01 (router)', 'type 0x0800 (IPv4) + 4-byte checksum'] },
  ];

  Course.register({
    id: 'network',
    state: () => ({ med: 'copper', word: 'Hi!', msg: 'Meet me at the old oak tree at noon!', size: 8, sel: 0, ip: [192, 168, 1, 23], prefix: 24,
      dest: 'SV', cut: new Set(), pk: null, sent: 0, reroutes: 0, tr: { ttl: 0, lines: [], busy: false }, lay: 0, layDir: 'send' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Bits on the move', tag: 'Concept',
        body: `<p>To send bits to another computer you need something that can be <b>on or off</b> far away. Wires carry <b>voltages</b>, fibre carries <b>flashes of light</b>, Wi-Fi carries <b>radio waves</b>.</p>
               <p>Same bits, three costumes. Switch the medium and type a word.</p>`,
        note: ['Speed limit', 'Signals in copper and glass travel about <b>200,000 km per second</b>, two thirds of light speed. London to New York still takes about 28 ms each way.'],
        scene(api) {
          const st = api.st; let raf, sig, t0 = performance.now();
          const draw = () => { sig = signalSVG(st); put(api, sig.html); };
          const tick = now => {
            const off = ((now - t0) * 0.06) % sig.L, g = api.stage.querySelector('#netmove');
            if (g) {
              g.setAttribute('transform', `translate(${(off - sig.L + 135).toFixed(1)},0)`);
              const at = x => sig.bits[Math.floor(((x - 135 - off + sig.L) % sig.L + sig.L) % sig.L / 26) % sig.bits.length];
              const bs = at(140), br = at(560);
              api.stage.querySelector('#ledS').classList.toggle('lit', !!bs); api.stage.querySelector('#bitS').textContent = bs;
              api.stage.querySelector('#ledR').classList.toggle('lit', !!br); api.stage.querySelector('#bitR').textContent = br;
            }
            raf = requestAnimationFrame(tick);
          };
          const o = api.overlay(Object.keys(MED).map(k => `<button class="sbtn ${k === st.med ? 'pri' : ''}" data-m="${k}">${{ copper: '🔌', fibre: '💡', radio: '📡' }[k]} ${MED[k].n}</button>`).join('') +
            `<input class="sinput" id="nw" maxlength="4" value="${esc(st.word)}" style="width:110px" autocomplete="off">`, 'bottom');
          o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.med = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          o.querySelector('#nw').oninput = e => { st.word = e.target.value || ' '; draw(); api.refresh(); };
          draw(); raf = requestAnimationFrame(tick); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => ({ title: 'The bits being sent', lines: [...(st.word || ' ')].slice(0, 4).map(c => `<span class="s">'${esc(c)}'</span> → <span class="n">${bitsOf(c.charCodeAt(0) & 255).join('')}</span>`).concat(['', '<span class="c">// sender: bit 1 → high, bit 0 → low</span>', '<span class="c">// receiver: sample the signal, write it down</span>']) }),
        panel: st => ({ title: MED[st.med].n, rows: [{ k: 'Carrier', v: st.med === 'copper' ? 'voltage' : st.med === 'fibre' ? 'light' : 'radio', hl: true }, { k: 'Signal speed', v: MED[st.med].sp }, { k: 'Typical rate', v: MED[st.med].rate }], foot: MED[st.med].foot }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Chop it into packets', tag: 'Concept',
        body: `<p>A long message is never sent in one piece. It is <b>chopped into packets</b>, and each packet gets a <b>header</b>: a label with where it's from, where it's going and which piece it is.</p>
               <p>Like posting a book as a pile of numbered postcards. Drag the slider, click a packet.</p>`,
        note: ['Why chop?', 'Many conversations can share one cable by taking turns, packet by packet. And if one packet gets lost, only that small piece needs resending.'],
        scene(api) {
          const st = api.st;
          const chunks = () => { const a = []; for (let i = 0; i < st.msg.length; i += st.size) a.push(st.msg.slice(i, i + st.size)); return a.length ? a : ['']; };
          const draw = () => {
            const cs = chunks(); if (st.sel >= cs.length) st.sel = 0;
            Iso.reset(cs.length > 6 ? 25 : 30); let s = '';
            cs.forEach((c, i) => {
              const y = i * 1.25, w = st.size * 0.4 + 0.3, sel = i === st.sel;
              s += Iso.box(-0.3, y - 0.2, -0.3, w + 2.3, 1.2, 0.3, { cls: 'board' + (sel ? ' network-sel' : '') });
              s += Iso.box(0, y, 0, 1.4, 0.8, sel ? 0.9 : 0.6, { cls: 'click plain', id: 'p' + i, extra: Iso.textL(0.7, y + 0.8, sel ? 0.45 : 0.3, 'HDR #' + (i + 1), '', 10) });
              s += Iso.box(1.6, y, 0, w, 0.8, sel ? 0.9 : 0.6, { cls: 'click on', id: 'q' + i, extra: Iso.textL(1.6 + w / 2, y + 0.8, sel ? 0.45 : 0.3, c.replace(/ /g, '·'), '', 11) });
            });
            s += Iso.pill(1.6, -0.2, 0.9, `${cs.length} packet${cs.length > 1 ? 's' : ''}`, 'acc', 40);
            put(api, Iso.svg(s, 30, 560, 360));
          };
          onClick(api, id => { st.sel = +id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(`<input class="sinput" id="msg" maxlength="40" value="${esc(st.msg)}" style="width:330px;font-size:15px">
            <span class="slider">bytes per packet <input type="range" id="sz" min="5" max="14" value="${st.size}"><b>${st.size}</b></span>`, 'bottom');
          o.querySelector('#msg').oninput = e => { st.msg = e.target.value; draw(); api.refresh(); };
          o.querySelector('#sz').oninput = e => { st.size = +e.target.value; e.target.nextElementSibling.textContent = st.size; draw(); api.refresh(); };
          draw();
        },
        code: st => {
          const c = st.msg.slice(st.sel * st.size, st.sel * st.size + st.size);
          return { title: `IPv4 header of packet #${st.sel + 1}`, lines: [
            'Version: <span class="n">4</span>     Header length: <span class="n">20</span> bytes',
            `Total length: <span class="n">${20 + c.length}</span> bytes`,
            `Identification: <span class="n">0x1c46</span>`,
            'Time to live (TTL): <span class="n">64</span>',
            'Protocol: <span class="n">6</span> (TCP)',
            'Source:      <span class="s">192.168.1.23</span>',
            'Destination: <span class="s">203.0.113.80</span>',
            `Payload:     <span class="s">"${esc(c)}"</span>`], hl: [5, 6] };
        },
        panel: st => {
          const n = Math.max(1, Math.ceil(st.msg.length / st.size));
          return { title: 'The pile of postcards', rows: [{ k: 'Message', v: st.msg.length + ' bytes' }, { k: 'Packets', v: n, hl: true }, { k: 'Header bytes', sub: '20 IP + 20 TCP each', v: n * 40 }, { k: 'Overhead', v: Math.round(n * 40 / (n * 40 + st.msg.length) * 100) + '%' }],
            foot: 'Real packets carry up to about <b>1,500 bytes</b> (Ethernet\'s limit), so headers are a small cost. Loading one web page takes hundreds of packets.' };
        },
      },
      // 3 ─────────────────────────────
      {
        title: 'Every computer has an address', tag: 'Concept',
        body: `<p>Each header names its destination with an <b>IP address</b>: 32 bits, written as four bytes like <code>192.168.1.23</code>.</p>
               <p>The first part names the <b>network</b> (the street), the rest names the <b>host</b> on it (the house). Click bits and slide the split.</p>`,
        note: ['Running out', '32 bits give only <b>4.3 billion</b> addresses, fewer than there are people. The newer <b>IPv6</b> uses 128 bits: enough for every grain of sand on Earth, many times over.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(35); let s = '';
            st.ip.forEach((byte, r) => {
              const y = r * 1.45;
              s += Iso.box(-0.3, y - 0.25, -0.3, 8.6, 1.3, 0.3, { cls: 'board' });
              bitsOf(byte).forEach((b, k) => {
                const idx = r * 8 + k, net = idx < st.prefix;
                s += Iso.box(k * 1.0, y, 0, 0.78, 0.78, b ? 0.75 : 0.25, { cls: 'click ' + (net ? '' : 'network-h ') + (b ? 'on' : ''), id: 'b' + idx });
              });
              s += Iso.pill(9.1, y + 0.4, 0.2, String(byte), Math.floor(st.prefix / 8) > r ? 'acc' : (st.prefix > r * 8 ? 'on' : ''));
            });
            s += Iso.pill(3.9, -0.3, 0.8, st.ip.join('.') + ' / ' + st.prefix, 'acc', 46);
            put(api, Iso.svg(s, 34, 560, 360));
          };
          onClick(api, id => { const i = +id.slice(1); st.ip[i >> 3] ^= 1 << (7 - (i & 7)); draw(); api.refresh(); });
          const P = { 'My laptop': [192, 168, 1, 23], 'Google DNS': [8, 8, 8, 8], 'localhost': [127, 0, 0, 1] };
          const o = api.overlay(Object.keys(P).map(k => `<button class="sbtn" data-p="${k}">${k}</button>`).join('') + `<span class="slider">network bits <input type="range" id="pf" min="8" max="30" value="${st.prefix}"><b>/${st.prefix}</b></span>`, 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.ip = P[b.dataset.p].slice(); draw(); api.refresh(); });
          o.querySelector('#pf').oninput = e => { st.prefix = +e.target.value; e.target.nextElementSibling.textContent = '/' + st.prefix; draw(); api.refresh(); };
          draw();
        },
        code: st => {
          const v = st.ip.reduce((a, b) => a * 256 + b, 0), mask = st.prefix ? (2 ** 32 - 2 ** (32 - st.prefix)) : 0, net = [3, 2, 1, 0].map(k => Math.floor((v - v % 2 ** (32 - st.prefix)) / 256 ** k) % 256);
          return { title: 'Asking Linux for your address', lines: ['$ ip addr show wlan0', `    inet <span class="n">${st.ip.join('.')}/${st.prefix}</span> scope global wlan0`, '', `<span class="c"># mask    ${[3, 2, 1, 0].map(k => Math.floor(mask / 256 ** k) % 256).join('.')}</span>`, `<span class="c"># network ${net.join('.')}</span>`], hl: [1] };
        },
        panel: st => ({ title: 'This address', rows: [{ k: 'Address', v: st.ip.join('.'), hl: true }, { k: 'Network part', sub: 'the street', v: st.prefix + ' bits' }, { k: 'Host part', sub: 'the house', v: (32 - st.prefix) + ' bits' }, { k: 'Houses on this street', v: (2 ** (32 - st.prefix) - 2).toLocaleString('en-US') }],
          foot: st.ip[0] === 127 ? '<b>127.x.x.x</b> always means "this very computer". Packets sent there never leave the machine.' : st.ip[0] === 192 && st.ip[1] === 168 ? '<b>192.168.x.x</b> is a private home address. Your router swaps it for its one public address on the way out (that trick is called <b>NAT</b>).' : 'Routers only look at the network part to decide where to send a packet, like a sorting office reading only the city.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Routers pass it along', tag: 'Play',
        body: `<p>No single machine knows the whole internet. A packet is handed between <b>routers</b>, one hop at a time. Each router reads the destination, looks it up in its <b>forwarding table</b>, and sends it one step closer.</p>
               <p>Press send. Click a router to make it the destination.</p>`,
        note: ['TTL', 'Every router subtracts 1 from the packet\'s <b>time to live</b>. If it hits 0 the packet is thrown away, so a packet caught in a loop can\'t circle forever.'],
        scene(api) { mapPlay(api); },
        code: fwdCode, panel: mapPanel,
      },
      // 5 ─────────────────────────────
      {
        title: 'Cut a cable', tag: 'Story',
        body: `<p>In the early 1960s <b>Paul Baran</b> designed a network with no centre, so it could survive losing parts of itself. That idea became the internet.</p>
               <p>Click the small cubes on the cables to <b>cut them</b>, even while a packet is flying. Routers quietly find another way.</p>`,
        note: ['Real story', 'The first message on the ARPANET, the internet\'s ancestor, was sent on 29 October 1969. It was meant to be "LOGIN". The system crashed after "LO".'],
        scene(api) {
          const st = api.st;
          const { o, draw } = mapPlay(api, `<button class="sbtn" id="cr">✂ Cut a random cable</button><button class="sbtn" id="fx">Repair all</button>`);
          o.querySelector('#cr').onclick = () => { const free = LINKS.map((_, i) => i).filter(i => !st.cut.has(i)); if (free.length) st.cut.add(free[Math.floor(Math.random() * free.length)]); draw(); api.refresh(); };
          o.querySelector('#fx').onclick = () => { st.cut.clear(); draw(); api.refresh(); };
        },
        code: st => ({ title: 'When a link goes down', lines: ['<span class="c"># routers tell their neighbours what they can reach</span>', '<span class="k">on</span> link_down(neighbour):', '    remove routes that went via neighbour', '    ask other neighbours: "who can reach X?"', '    table[X] = shortest answer', '', `<span class="c"># cables cut right now: ${st.cut.size}</span>`], hl: st.cut.size ? [2, 3, 4] : [0] }),
        panel: mapPanel,
      },
      // 6 ─────────────────────────────
      {
        title: 'Spy on the route', tag: 'Play',
        body: `<p>You can see the routers yourself with <b>traceroute</b>. It sends a packet with TTL 1: the first router drops it and sends back a "time exceeded" note, revealing itself. Then TTL 2, then 3…</p>
               <p>Send probes one at a time and watch the code panel fill in.</p>`,
        note: ['Try it', 'On Mac or Linux type <code>traceroute google.com</code> in a terminal; on Windows it\'s <code>tracert</code>. You\'ll usually see 8 to 20 hops.'],
        scene(api) {
          const st = api.st, tr = st.tr; let timer = null;
          st.dest = 'SV'; st.pk = null;
          const path = () => route('PC', 'SV', st.cut);
          const draw = () => put(api, mapStatic(st, { path: path(), cables: false, seen: new Set(tr.lines.map(l => l.k)) }));
          const stop = () => { clearInterval(timer); timer = null; tr.busy = false; };
          const probe = then => {
            const p = path(); if (!p || tr.busy) return; if (tr.ttl >= p.length - 1) { api.toast('Trace complete. Press reset to run it again'); return; }
            tr.busy = true; tr.ttl++; const k = tr.ttl; let leg = 0, t = 0, back = false;
            timer = setInterval(() => {
              t += 0.09;
              if (t >= 1) { t = 0; if (!back) { leg++; if (leg === k) back = true; } else leg--; }
              if (back && leg === 0) {
                stop(); const node = p[k]; tr.lines.push({ k: node, ms: (MS[node] + Math.random() * 1.5).toFixed(1) });
                draw(); api.refresh(); if (node === 'SV') api.toast('🎯 Reached the server in <b>' + k + '</b> hops'); if (then) then(); return;
              }
              dyn(api, back ? mover(p[leg], p[leg - 1], t, 'network-ack', 'time exceeded') : mover(p[leg], p[leg + 1], t, 'on', 'TTL ' + (k - leg)));
            }, 33);
          };
          const all = () => probe(() => setTimeout(() => { if (tr.ttl < path().length - 1) all(); }, 250));
          const o = api.overlay(`<button class="sbtn pri" id="pb">🔎 Send next probe</button><button class="sbtn" id="pa">Run whole trace</button><button class="sbtn" id="pr">Reset</button>`, 'bottom');
          o.querySelector('#pb').onclick = () => probe();
          o.querySelector('#pa').onclick = all;
          o.querySelector('#pr').onclick = () => { stop(); tr.ttl = 0; tr.lines = []; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Terminal', lines: ['$ traceroute site.example', `traceroute to site.example (${IP.SV}), 30 hops max`]
          .concat(st.tr.lines.map((l, i) => ` ${i + 1}  ${IP[l.k].padEnd(14)} <span class="n">${l.ms} ms</span>`)), hl: st.tr.lines.length ? [st.tr.lines.length + 1] : [0] }),
        panel: st => ({ title: 'Probes', rows: [{ k: 'Next probe TTL', v: st.tr.ttl + 1, hl: true }, { k: 'Routers revealed', v: st.tr.lines.length }],
          foot: 'The times grow with distance: each line is a round trip to that router and back.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'The layer cake', tag: 'Deep dive',
        body: `<p>Networking is split into <b>layers</b>. Each one does one job and wraps the data from the layer above in its own header, like an envelope inside an envelope.</p>
               <p>Step the message down to the wire, then back up on the other side. Click a layer for details.</p>`,
        note: ['Why layers?', 'Your browser doesn\'t care if you\'re on Wi-Fi or fibre, and routers don\'t care if it\'s a web page or a video call. Each layer can change without the others noticing.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            Iso.reset(30); let s = '';
            [3, 2, 1, 0].forEach(i => {   // Link at the bottom
              const z = (3 - i) * 1.6, act = st.lay === i;
              s += Iso.box(0, 0, z, 6, 1.4, 0.55, { cls: 'click ' + (act ? 'on' : ''), id: 'y' + i, extra: Iso.textL(3, 1.4, z + 0.28, `${LAY[i].n} · ${LAY[i].ex}`, '', 12) });
            });
            // the packet, built from the top layer down to the current one, riding beside its layer
            const z = (3 - st.lay) * 1.6 + 0.05, segs = [];
            for (let i = st.lay; i >= 0; i--) segs.push(LAY[i].seg);
            if (st.lay === 3) segs.push(['✓', 0.6, 'plain']);
            let x = 7.2;
            s += Iso.line([[6.1, 0.7, z + 0.25], [7.1, 0.7, z + 0.25]], 'wire live');
            segs.forEach(([t, w, cls]) => { s += Iso.box(x, 0.3, z, w - 0.08, 0.8, 0.5, { cls, extra: Iso.textL(x + w / 2 - 0.04, 1.1, z + 0.25, t, '', 11) }); x += w; });
            s += Iso.pill((x + 7.2) / 2, 0.7, z + 0.5, st.layDir === 'send' ? '▼ wrapping' : '▲ unwrapping', 'acc', 34);
            put(api, Iso.svg(s, 34, 560, 380));
          };
          const stepLay = () => {
            if (st.layDir === 'send') { if (st.lay < 3) st.lay++; else st.layDir = 'recv'; }
            else { if (st.lay > 0) st.lay--; else { st.layDir = 'send'; api.toast('📬 Unwrapped: the app reads "GET /"'); } }
            draw(); api.refresh();
          };
          onClick(api, id => { st.lay = +id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" id="ls">Step ▼▲</button><button class="sbtn" id="la">▶ Auto</button>`, 'bottom');
          o.querySelector('#ls').onclick = stepLay;
          o.querySelector('#la').onclick = e => { if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶ Auto'; } else { timer = setInterval(stepLay, 900); e.target.textContent = '⏸ Pause'; } };
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => ({ title: `${LAY[st.lay].n} layer adds`, lines: LAY.flatMap((l, i) => i <= st.lay ? [`<span class="c"># ${l.n} (${l.ex})</span>`, ...l.code] : []), hl: [st.lay * 3 + 1, st.lay * 3 + 2] }),
        panel: st => ({ title: 'The four layers', rows: LAY.map((l, i) => ({ k: l.n, sub: l.add, v: l.ex.split(' ')[0], hl: i === st.lay })),
          foot: `Direction: <b>${st.layDir === 'send' ? 'sending (wrapping)' : 'receiving (unwrapping)'}</b>. Sizes are not to scale. Next lesson: how the Transport layer makes delivery reliable.` }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Bits become signals, messages become packets, and routers pass them along hop by hop. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does a router do with a packet?', o: ['Reads the whole message', 'Looks at the destination address and sends it one hop closer', 'Copies it to every computer', 'Keeps it until the server asks'], a: 1, why: 'Routers only read the header and forward the packet using their table.' },
          { q: 'How many bits are in an IPv4 address?', o: ['8', '16', '32', '128'], a: 2, why: '4 bytes × 8 bits = 32 bits, about 4.3 billion addresses. IPv6 uses 128.' },
          { q: 'How does traceroute find the routers on a path?', o: ['It asks the server for a map', 'It sends packets with TTL 1, 2, 3… and listens for "time exceeded" replies', 'It pings every address', 'It reads your Wi-Fi settings'], a: 1, why: 'Each router that drops an expired packet reveals itself.' },
        ],
        scene(api) { api.st.pk = null; put(api, mapStatic(api.st, { path: route('PC', 'SV', api.st.cut), cables: false })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Signal', sub: 'voltage, light or radio', v: '0/1' }, { k: 'Packet', sub: 'header + payload', v: '≤1500 B' }, { k: 'IP address', sub: 'network + host', v: '32 bits' }, { k: 'Router', sub: 'forwards hop by hop', v: 'TTL−1' }],
          foot: 'Next up: packets get lost and shuffled. <b>TCP</b> turns that chaos into a reliable stream.' }),
      },
    ],
  });
  // code lines live in flex rows: wrap each so leading spaces are kept
  Course.lessons['network'].steps.forEach(S => { if (!S.code) return; const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; });
})();
