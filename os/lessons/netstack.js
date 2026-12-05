// OS course · The Network Stack
(() => {
  // Shared helpers for the "Kernel Internals" unit. Every lesson in the unit carries this guarded copy,
  // because load order is not guaranteed.
  window.OSKI = window.OSKI || (() => {
    if (!document.getElementById('ki-css')) {
      const css = document.createElement('style'); css.id = 'ki-css';
      css.textContent = `svg .ki-t{fill:var(--ink);font:600 12px var(--sans)} svg .ki-b{fill:var(--ink);font:800 14px var(--sans)} svg .ki-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .ki-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ki-m{fill:var(--ink);font:700 12px var(--mono)} svg .ki-w{fill:#fff;font:700 12px var(--mono)} svg .ki-wb{fill:#fff;font:800 14px var(--sans)}
        svg .ki-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ki-r.alt{fill:var(--panel2)} svg .ki-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .ki-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .ki-r.full{fill:var(--accent);stroke:var(--accent)} svg .ki-r.hot{fill:var(--on);stroke:var(--on)}
        svg .ki-r.bad{fill:var(--bad);stroke:var(--bad)} svg .ki-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .ki-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .ki-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .ki-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .ki-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .ki-r.term{fill:#1b1d22;stroke:#30333a}
        svg .ki-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .ki-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .ki-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .ki-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .ki-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .ki-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .ki-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:ki-flow .5s linear infinite}
        svg .ki-l.acc{stroke:var(--accent);stroke-width:2.5} svg .ki-l.bad{stroke:var(--bad);stroke-width:2.5} svg .ki-l.thin{stroke-width:1;stroke:var(--line)} svg .ki-l.dash{stroke-dasharray:5 4}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .ki-r{stroke:var(--accent);stroke-width:2.5}
        a.ki-a{color:var(--accent);font-weight:700}
        svg .ki-pop{animation:ki-pop .35s ease-out} @keyframes ki-pop{from{opacity:0}}
        @keyframes ki-flow{to{stroke-dashoffset:-14}} @keyframes ki-blink{50%{opacity:.2}} svg .ki-blink{animation:ki-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="ki-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="ki-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="ki-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="ki-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'ki-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="ki-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="ki-l ${c}" d="${d}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : 'ki-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'ki-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="ki-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="ki-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned signed short return if else while for do break continue sizeof size_t ssize_t loff_t ' +
      'u8 u16 u32 u64 bool true false NULL __init __exit __user __rcu goto switch case default typedef enum union extern inline volatile _Atomic SEC').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      const re = lang === 'sh'
        ? /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g
        : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|([A-Za-z_]\w*)|([\s\S])/g;
      while ((m = re.exec(line))) {
        if (lang === 'sh') {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        } else {
          if (m[1]) out += /^\s*#/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="n">${m[3]}</span>`;
          else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
          else out += esc(m[5]);
        }
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = t => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    return { SVG, R, T, L, P, esc, fmt, term, code, hlLine, over, every, anim, onId, ease };
  })();
})();
(() => {
  const { SVG, R, T, L, P, esc, fmt, term, code, over, every, anim, onId, ease } = window.OSKI;
  const W = 690;

  // ---------- step 1: send() down the stack ----------
  const LAY = [
    { k: 'sock', n: 'socket', f: 'tcp_sendmsg', add: 'copies your 4000 bytes into sk_buffs', hl: [0, 1, 2] },
    { k: 'tcp', n: 'TCP', f: '__tcp_transmit_skb', add: 'cuts MSS-sized segments, adds a 32-byte TCP header', hl: [3, 4] },
    { k: 'ip', n: 'IP', f: 'ip_queue_xmit', add: 'routing-table lookup, adds a 20-byte IP header', hl: [5, 6] },
    { k: 'neigh', n: 'neighbour', f: 'neigh_output', add: 'next hop\'s MAC address (ARP), adds 14-byte Ethernet header', hl: [7] },
    { k: 'qdisc', n: 'qdisc', f: 'dev_queue_xmit', add: 'waits in the queueing discipline (fq_codel)', hl: [8, 9] },
    { k: 'drv', n: 'driver', f: 'ndo_start_xmit', add: 'puts buffer addresses into the TX ring', hl: [10] },
    { k: 'nic', n: 'NIC', f: 'DMA + wire', add: 'reads the bytes from RAM by DMA, adds the checksum, transmits', hl: [11] },
  ];
  const CHAIN = ['send(fd, buf, 4000, 0)', ' __sys_sendto -> sock_sendmsg', '  tcp_sendmsg          // copy into skbs', '   tcp_push -> tcp_write_xmit', '    __tcp_transmit_skb  // TCP header',
    '     ip_queue_xmit      // route + IP hdr', '      ip_finish_output2', '       neigh_output       // MAC address', '        dev_queue_xmit   // into qdisc', '         sch_direct_xmit', '          ndo_start_xmit  // driver', '           (NIC: DMA, then the wire)'];
  const SEGS = [1448, 1448, 1104];

  // ---------- step 2: TCP Reno ----------
  const CAP = 40, QUEUE = 12;
  function renoTick(t, ev) {
    if (ev === 'dup') { t.ssth = Math.max(2, Math.floor(t.cwnd / 2)); t.cwnd = t.ssth; t.lastEv = 'loss (3 dup ACKs): halve'; }
    else if (ev === 'rto') { t.ssth = Math.max(2, Math.floor(t.cwnd / 2)); t.cwnd = 1; t.lastEv = 'timeout: back to 1'; }
    else {
      if (t.cwnd > CAP + QUEUE) { t.ssth = Math.max(2, Math.floor(t.cwnd / 2)); t.cwnd = t.ssth; t.lastEv = 'router queue overflowed: loss'; t.losses++; }
      else if (t.cwnd < t.ssth) { t.cwnd = Math.min(t.cwnd * 2, t.ssth > 999 ? t.cwnd * 2 : Math.max(t.ssth, t.cwnd + 1)); t.lastEv = 'slow start: double'; }
      else { t.cwnd += 1; t.lastEv = 'congestion avoidance: +1'; }
    }
    t.hist.push({ c: t.cwnd, s: Math.min(t.ssth, 99) }); if (t.hist.length > 48) t.hist.shift(); t.rtt++;
  }

  // ---------- step 3: routing ----------
  const ROUTES = [
    { p: '0.0.0.0/0', via: '192.168.1.1', dev: 'wlan0', txt: 'default via 192.168.1.1 dev wlan0 proto dhcp metric 600' },
    { p: '10.8.0.0/24', dev: 'tun0', txt: '10.8.0.0/24 dev tun0 proto kernel scope link src 10.8.0.2' },
    { p: '172.17.0.0/16', dev: 'docker0', txt: '172.17.0.0/16 dev docker0 proto kernel scope link src 172.17.0.1' },
    { p: '192.168.1.0/24', dev: 'wlan0', txt: '192.168.1.0/24 dev wlan0 proto kernel scope link src 192.168.1.20 metric 600' },
  ];
  const ip2n = s => s.split('.').reduce((a, b) => (a * 256) + +b, 0);
  const DESTS = [['140.82.112.3', 'github.com'], ['192.168.1.7', 'printer'], ['10.8.0.5', 'VPN server'], ['172.17.0.2', 'container']];
  const MACS = { '192.168.1.1': '3c:84:6a:12:9e:01', '192.168.1.7': '00:1b:a9:44:c2:7e', '172.17.0.2': '02:42:ac:11:00:02' };
  function lpm(dst) {
    const d = ip2n(dst);
    const rows = ROUTES.map(r => { const [net, len] = r.p.split('/'); const l = +len, m = l ? (0xFFFFFFFF << (32 - l)) >>> 0 : 0; return { ...r, len: l, ok: ((d & m) >>> 0) === (ip2n(net) & m) >>> 0 }; });
    const best = rows.filter(r => r.ok).sort((a, b) => b.len - a.len)[0];
    return { rows, best, hop: best.via || dst };
  }

  // ---------- step 4: qdisc ----------
  function qTick(q) {
    q.t++;
    // bulk flow offers 1.5 packets per tick, ssh a keystroke now and then
    q.acc += 1.5; while (q.acc >= 1) { q.acc--; const p = { f: 'bulk', t: q.t }; if (q.mode === 'fifo') { if (q.fifo.length < 48) q.fifo.push(p); else q.drops++; } else { if (q.bulk.length < 48) q.bulk.push(p); else q.drops++; } }
    if (q.key || (q.auto && q.t % 9 === 0)) { q.key = false; const p = { f: 'ssh', t: q.t }; q.mode === 'fifo' ? q.fifo.push(p) : q.ssh.push(p); }
    // CoDel-ish: drop bulk packets that have waited longer than the target
    if (q.mode === 'fq') while (q.bulk.length && q.t - q.bulk[0].t > 6) { q.bulk.shift(); q.drops++; }
    // driver fills the TX ring (8 slots); fq_codel serves flows round-robin
    while (q.ring.length < 8) {
      let p = null;
      if (q.mode === 'fifo') p = q.fifo.shift();
      else { const order = q.rr ? [q.ssh, q.bulk] : [q.bulk, q.ssh]; q.rr = !q.rr; p = order[0].shift() || order[1].shift(); }
      if (!p) break; q.ring.push(p);
    }
    // NIC sends one packet per tick
    const out = q.ring.shift();
    if (out) { q.sent++; if (out.f === 'ssh') { q.lat.push(q.t - out.t); if (q.lat.length > 6) q.lat.shift(); q.wire.push({ f: 'ssh', x: 0 }); } else q.wire.push({ f: 'bulk', x: 0 }); }
  }

  // ---------- step 5: interrupts vs NAPI (illustrative costs, µs) ----------
  const NP = { p: 1.0, i: 3.0, a: 1.0, r0: 20000 };
  function rx(mode, r) {
    if (mode === 'irq') {
      const kern = r * (NP.i + NP.p) / 1e6, left = Math.max(0, 1 - kern), del = Math.min(r, left * 1e6 / NP.a);
      return { del, irq: r, cpuK: Math.min(1, kern), cpuA: Math.min(left, del * NP.a / 1e6), drop: r - del };
    }
    const irq = Math.min(r, NP.r0), want = r * (NP.p + NP.a) + irq * NP.i, sc = Math.min(1, 1e6 / want), del = r * sc;
    return { del, irq: irq * sc, cpuK: (del * NP.p + irq * sc * NP.i) / 1e6, cpuA: del * NP.a / 1e6, drop: r - del };
  }
  const RATES = [5e3, 1e4, 2e4, 5e4, 1e5, 1.5e5, 2e5, 3e5, 5e5, 7e5, 1e6, 1.5e6, 2e6];

  // ---------- step 6: netfilter ----------
  const NF = {
    pre: [130, 80, 'PREROUTING'], rt1: [270, 80, 'routing'], inp: [270, 190, 'INPUT'], fwd: [430, 80, 'FORWARD'], post: [580, 190, 'POSTROUTING'], out: [430, 300, 'OUTPUT'], rt2: [580, 300, 'routing'],
  };
  const PKTS = {
    ssh: { n: 'SSH to me :22', from: [20, 80], path: ['pre', 'rt1', 'inp'], to: [270, 300], end: 'sshd' },
    web: { n: 'web → :8080', from: [20, 80], path: ['pre', 'rt1'], end: 'container' },
    ct: { n: 'container → internet', from: [20, 80], path: ['pre', 'rt1', 'fwd', 'post'], to: [670, 190], end: 'wlan0' },
    curl: { n: 'my curl → out', from: [270, 400], path: ['out', 'rt2', 'post'], to: [670, 190], end: 'wlan0' },
  };
  function nfPath(kind, rules) {
    const P = PKTS[kind]; const pts = [P.from]; const notes = [];
    let verdict = '', src = kind === 'ct' ? '172.17.0.2' : kind === 'curl' ? '192.168.1.20' : '203.0.113.9', dst = kind === 'ssh' ? '192.168.1.20:22' : kind === 'web' ? '192.168.1.20:8080' : '140.82.112.3:443';
    const hooks = kind === 'web' ? (rules.dnat ? ['pre', 'rt1', 'fwd', 'post'] : ['pre', 'rt1', 'inp']) : P.path;
    for (const h of hooks) {
      pts.push(NF[h].slice(0, 2));
      if (h === 'pre' && kind === 'web' && rules.dnat) { dst = '172.17.0.2:80'; notes.push(['pre', 'DNAT → 172.17.0.2:80']); }
      if (h === 'inp' && kind === 'ssh' && rules.drop) { verdict = 'dropped at INPUT'; notes.push(['inp', 'tcp dport 22 drop']); break; }
      if (h === 'post' && kind === 'ct' && rules.masq) { src = '192.168.1.20'; notes.push(['post', 'masquerade: src → 192.168.1.20']); }
      if (h === 'post' && kind === 'ct' && !rules.masq) notes.push(['post', 'no NAT: private source leaks out']);
    }
    if (!verdict) {
      if (kind === 'ssh') { pts.push([270, 300]); verdict = 'delivered to sshd'; }
      else if (kind === 'web') { if (rules.dnat) { pts.push([670, 80]); verdict = 'forwarded to the container (docker0)'; } else { pts.push([270, 300]); verdict = 'nothing listens on :8080 → TCP RST'; } }
      else { pts.push([670, 190]); verdict = kind === 'ct' && !rules.masq ? 'sent, but with a private source address' : 'out via wlan0'; }
    }
    return { pts, notes, verdict, src, dst, hooks };
  }

  // ---------- step 7: offloads ----------
  function offl(o) {
    const GBps = 1.25e9, mss = 1448, pk = GBps / mss;      // 10 Gbit/s
    if (o.mode === 'dpdk') return { copy: 0, stack: pk * 0.15 / 1e6, sys: 0, poll: 1, units: pk, note: 'one core spins at 100% polling the NIC, always' };
    const units = o.tso ? GBps / 65536 : pk;
    const copy = o.zc ? 0.01 : GBps / 10e9;                  // memcpy at ~10 GB/s
    const stack = units * (o.tso ? 1.5 : 1.0) / 1e6;
    const sys = (o.mode === 'uring' ? GBps / 65536 / 16 : GBps / 65536) * 0.5 / 1e6;
    return { copy, stack, sys, poll: 0, units };
  }

  Course.register({
    id: 'netstack',
    state: () => ({
      sd: { ph: -1, run: false },
      tc: { cwnd: 10, ssth: 1000, hist: [{ c: 10, s: 99 }], rtt: 0, lastEv: 'start: initial window = 10 segments', losses: 0, on: true },
      rt: { dst: '140.82.112.3', neigh: { '192.168.1.1': 'REACHABLE' }, arp: null },
      q: { mode: 'fifo', fifo: [], bulk: [], ssh: [], ring: [], wire: [], t: 0, acc: 0, rr: false, drops: 0, sent: 0, lat: [], auto: true, key: false },
      np: { mode: 'irq', ri: 4 },
      nf: { kind: 'ssh', rules: { drop: true, dnat: true, masq: true }, cnt: {}, run: 0 },
      of: { tso: false, zc: false, mode: 'kernel' },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'send(), traced down the stack', tag: 'Play',
        body: `<p>Recap: a <b>socket</b> is a file descriptor for a network connection. Calling <code>send()</code> on it starts a trip through layers. Each one does one job and wraps the data in another header: <b>TCP</b> splits it into segments, <b>IP</b> picks a route, the <b>neighbour</b> layer finds a MAC address, then a queue, the driver and the NIC.</p>
               <p>Send 4000 bytes and step down.</p>`,
        note: ['sk_buff', 'Inside the kernel each packet is a <code>struct sk_buff</code>. Layers don\'t copy the data to add headers; they move a pointer back into reserved headroom.'],
        scene(api) {
          const st = api.st, sd = st.sd; let t0 = performance.now(), tm = null;
          const draw = now => {
            const ph = sd.ph, f = Math.min(1, (now - t0) / 500);
            let s = '';
            LAY.forEach((l, i) => {
              const y = 20 + i * 56, cur = i === ph, done = i < ph;
              s += R(16, y, 196, 46, cur ? 'hot' : done ? 'acc' : '', 9) + T(30, y + 20, l.n, 'ki-b', 'start') + T(30, y + 37, l.f, 'ki-s', 'start', 'style="font-size:10px"');
              if (i < LAY.length - 1) s += L(114, y + 46, 114, y + 56, done || cur ? 'acc' : 'thin');
            });
            if (ph >= 0) s += `<circle cx="200" cy="${20 + (ph > 0 ? ph - 1 + ease(f) : 0) * 56 + 23}" r="8" style="fill:var(--accent)"/>`;
            // packet anatomy on the right
            const x0 = 236, wmax = 438;
            s += T(x0, 30, ph < 0 ? 'your buffer' : 'what the packet looks like at: ' + LAY[ph].n, 'ki-s', 'start');
            if (ph <= 0) {
              s += R(x0, 46, wmax, 40, ph === 0 ? 'soft' : 'alt', 6) + T(x0 + wmax / 2, 71, '4000 bytes of data' + (ph === 0 ? ' (now in kernel sk_buffs)' : ''), 'ki-m');
            } else {
              SEGS.forEach((len, si) => {
                const y = 46 + si * 58, hdr = [];
                if (ph >= 3) hdr.push(['Eth 14', 'dark']);
                if (ph >= 2) hdr.push(['IP 20', 'grey']);
                hdr.push(['TCP 32', 'full']);
                const totalPx = wmax, hdrW = 62, dataW = Math.round((totalPx - hdr.length * hdrW) * len / 1448);
                let x = x0; hdr.forEach(([n, c]) => { s += R(x, y, hdrW - 2, 40, c, 5) + T(x + hdrW / 2 - 1, y + 25, n, 'ki-w', 'middle', 'style="font-size:11px"'); x += hdrW; });
                s += R(x, y, dataW, 40, 'soft', 5) + T(x + dataW / 2, y + 25, len + ' B', 'ki-m');
                if (ph >= 6 && si === 0) s += R(x + dataW + 2, y, 30, 40, 'hot', 5) + T(x + dataW + 17, y + 25, 'FCS', 'ki-m', 'middle', 'style="font-size:9.5px"');
              });
            }
            const by = 46 + 3 * 58 + 6;
            const facts = ph < 0 ? ['MTU 1500 → MSS 1448 (with TCP timestamps)', '4000 = 1448 + 1448 + 1104'] :
              [LAY[ph].add, ...{ sock: ['send() returns as soon as the data is copied', 'the socket send buffer holds it until ACKed'], tcp: ['segment = 32 B header + up to 1448 B data', 'how many may be in flight? the congestion window'], ip: ['dst 140.82.112.3: longest-prefix match', '→ default via 192.168.1.1 dev wlan0'], neigh: ['next hop 192.168.1.1 → 3c:84:6a:12:9e:01', 'from the ARP cache (ip neigh)'], qdisc: ['default: fq_codel, fair per flow', 'tc -s qdisc show dev wlan0'], drv: ['ring = circular array of descriptors', 'driver writes a "doorbell" register'], nic: ['frame = 14 + 20 + 32 + 1448 + 4 FCS = 1518 B', 'TX-complete interrupt frees the buffers'] }[LAY[ph].k]];
            s += R(x0, by, wmax, 22 + facts.length * 22, 'alt', 10);
            facts.forEach((t, i) => s += T(x0 + 14, by + 26 + i * 22, esc(t), i === 0 ? 'ki-b' : 'ki-m', 'start', i === 0 ? 'style="font-size:12.5px"' : 'style="font-size:11.5px"'));
            api.svg(SVG(W, 420, s));
          };
          anim(api, now => draw(now));
          const go = d => { sd.ph = Math.max(-1, Math.min(LAY.length - 1, sd.ph + d)); t0 = performance.now(); api.refresh(); if (sd.ph === LAY.length - 1) api.toast('3 frames on the wire. The 4000 bytes left your machine.'); };
          const o = over(api, `<button class="sbtn pri" data-a="send">send(4000) ▶</button><button class="sbtn" data-a="b">◀ Up</button><button class="sbtn" data-a="n">Down ▶</button>`);
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; clearInterval(tm);
            if (a === 'send') { sd.ph = -1; go(1); tm = setInterval(() => { if (sd.ph >= LAY.length - 1) return clearInterval(tm); go(1); }, 1200); }
            if (a === 'b') go(-1); if (a === 'n') go(1);
          });
          api.onLeave(() => clearInterval(tm));
        },
        code: st => code('Kernel call chain (Linux 6.x)', CHAIN, st.sd.ph >= 0 ? LAY[st.sd.ph].hl : [0]),
        panel: st => { const l = LAY[st.sd.ph]; return { title: 'Layer', rows: [{ k: 'Now in', v: l ? l.n : 'user space', hl: true }, { k: 'Function', v: l ? l.f : 'send()' }, { k: 'Segments', v: st.sd.ph >= 1 ? '3' : '—' }, { k: 'Header bytes', sub: 'per frame', v: st.sd.ph >= 3 ? '66 + 4' : st.sd.ph >= 2 ? '52' : st.sd.ph >= 1 ? '32' : '0' }], foot: 'Run <code>sudo perf trace -e \'net:*\' curl -s example.com</code> to watch real packets pass these points.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'TCP: the congestion window', tag: 'Play',
        body: `<p>TCP may only have <b>cwnd</b> (congestion window) segments in flight before ACKs return. It starts at 10, <b>doubles</b> every round trip in <b>slow start</b>, then grows by one per round trip. When a router queue overflows and a packet is lost, it <b>halves</b>. The result is the famous sawtooth.</p>`,
        note: ['Real kernels', 'This is classic Reno. Linux defaults to <b>CUBIC</b>, which regrows faster after a loss; Google\'s <b>BBR</b> measures bandwidth and RTT instead of waiting for loss. <code>sysctl net.ipv4.tcp_congestion_control</code> shows yours.'],
        scene(api) {
          const st = api.st, t = st.tc;
          const draw = () => {
            let s = '';
            // the pipe
            s += T(20, 24, 'segments in flight this round trip', 'ki-s', 'start');
            s += R(20, 34, 650, 46, 'alt', 23);
            const n = Math.min(t.cwnd, 60);
            for (let i = 0; i < n; i++) { const x = 30 + i * 10.6; s += R(x, 44, 8, 26, i >= CAP ? 'bad' : 'full', 2); }
            s += L(30 + CAP * 10.6 - 1, 30, 30 + CAP * 10.6 - 1, 84, 'dash') + T(30 + CAP * 10.6, 98, 'link full (40)', 'ki-s');
            s += L(30 + (CAP + QUEUE) * 10.6, 30, 30 + (CAP + QUEUE) * 10.6, 84, 'bad dash') + T(30 + (CAP + QUEUE) * 10.6, 112, 'router queue full (52)', 'ki-s', 'middle', 'style="fill:var(--bad)"');
            // graph
            const gx = 50, gy = 130, gw = 610, gh = 250, ymax = 64, X = i => gx + i * gw / 47, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh;
            s += R(gx, gy, gw, gh, '', 6);
            [0, 16, 32, 48, 64].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v, 'ki-s', 'end'));
            s += L(gx, Y(CAP), gx + gw, Y(CAP), 'dash') + T(gx + gw - 4, Y(CAP) - 5, 'capacity', 'ki-s', 'end');
            const H = t.hist;
            s += `<polyline points="${H.map((h, i) => `${X(i)},${Y(h.s)}`).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:1.5;stroke-dasharray:4 4"/>`;
            s += `<polyline points="${H.map((h, i) => `${X(i)},${Y(h.c)}`).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:3"/>`;
            const last = H[H.length - 1]; s += `<circle cx="${X(H.length - 1)}" cy="${Y(last.c)}" r="5" style="fill:var(--on)"/>`;
            s += T(gx, gy + gh + 18, 'round trips →', 'ki-s', 'start') + T(gx + gw, gy + gh + 18, 'teal = cwnd · red dashed = ssthresh', 'ki-s', 'end');
            s += R(gx, gy + gh + 28, gw, 32, 'dark', 8) + T(gx + 12, gy + gh + 49, `RTT ${t.rtt}: cwnd ${t.cwnd}`, 'ki-wb', 'start') + T(gx + gw - 12, gy + gh + 49, t.lastEv, 'ki-w', 'end');
            api.svg(SVG(W, 450, s));
          };
          const tick = ev => { renoTick(t, ev); draw(); api.refresh(); };
          every(api, () => { if (t.on) tick(); }, 650);
          const o = over(api, `<button class="sbtn pri" data-a="p">${t.on ? '❚❚ Pause' : '▶ Run'}</button><button class="sbtn" data-a="d">Lose a packet</button><button class="sbtn" data-a="r">Timeout</button><button class="sbtn" data-a="x">New connection</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 'p') { t.on = !t.on; b.textContent = t.on ? '❚❚ Pause' : '▶ Run'; }
            if (a === 'd') tick('dup'); if (a === 'r') tick('rto');
            if (a === 'x') { Object.assign(t, { cwnd: 10, ssth: 1000, hist: [{ c: 10, s: 99 }], rtt: 0, lastEv: 'start: initial window = 10 segments' }); draw(); api.refresh(); }
          });
          draw();
        },
        code: st => { const t = st.tc; return code('Live socket (ss -ti) + Reno rules', ['$ ss -ti dst 140.82.112.3', 'ESTAB 0 0 192.168.1.20:50412', '          140.82.112.3:443', `  reno wscale:7,7 rto:204 rtt:20/2`, `  mss:1448 cwnd:${t.cwnd}` + (t.ssth < 999 ? ` ssthresh:${t.ssth}` : ''), '', '// every round trip of ACKs:', 'if (cwnd < ssthresh)', '    cwnd *= 2;      // slow start', 'else', '    cwnd += 1;      // avoidance', '// 3 duplicate ACKs (one loss):', 'ssthresh = cwnd / 2; cwnd = ssthresh;', '// timeout (everything lost):', 'ssthresh = cwnd / 2; cwnd = 1;'].map((l, i) => i < 5 ? [l, 'sh'] : l), t.lastEv.startsWith('slow') ? [8] : t.lastEv.startsWith('cong') ? [10] : t.lastEv.startsWith('timeout') ? [14] : t.lastEv.includes('loss') ? [12] : [4]); },
        panel: st => ({ title: 'Connection', rows: [{ k: 'cwnd', sub: 'segments', v: st.tc.cwnd, hl: true }, { k: 'ssthresh', v: st.tc.ssth > 999 ? '∞' : st.tc.ssth }, { k: 'Sending rate', sub: 'at 20 ms RTT', v: (st.tc.cwnd * 1448 * 8 / 0.02 / 1e6).toFixed(1) + ' Mbit/s' }, { k: 'Queue overflows', v: st.tc.losses }], foot: 'Throughput ≈ cwnd × MSS / RTT. The link here fits 40 segments per round trip.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'IP routing and ARP', tag: 'Play',
        body: `<p>For each packet, IP looks up the <b>routing table</b> and picks the <b>longest prefix</b> that matches the destination: a /24 beats the /0 default. That gives an interface and a next hop. Then the <b>neighbour</b> layer needs the next hop's MAC address; if it isn't cached, it broadcasts an <b>ARP</b> request.</p>
               <p>Pick a destination.</p>`,
        note: ['Commands', '<code>ip route get 140.82.112.3</code> asks the kernel this exact question. <code>ip neigh</code> shows the ARP cache with states like REACHABLE and STALE.'],
        scene(api) {
          const st = api.st, rt = st.rt; let arpT = 0;
          const draw = now => {
            const r = lpm(rt.dst), hop = r.hop, dev = r.best.dev;
            let s = T(20, 22, `destination ${rt.dst}  →  check each route: (dst AND mask) == network?`, 'ki-s', 'start');
            r.rows.forEach((row, i) => {
              const y = 32 + i * 38, best = row === r.best;
              s += R(16, y, 658, 32, best ? 'hot' : row.ok ? 'acc' : 'alt', 7) + T(30, y + 21, row.p, 'ki-m', 'start') + T(170, y + 21, (row.via ? 'via ' + row.via + ' ' : '') + 'dev ' + row.dev, 'ki-s', 'start', 'style="fill:var(--ink)"');
              s += T(560, y + 21, row.ok ? `✓ matches, /${row.len}` : '✗', 'ki-m', 'end') + T(660, y + 21, best ? 'LONGEST' : '', 'ki-b', 'end', 'style="font-size:12px"');
            });
            const y1 = 32 + 4 * 38 + 6;
            s += T(20, y1 + 14, `→ out via ${dev}, next hop ${hop}${r.best.via ? ' (the gateway)' : ' (on-link)'}`, 'ki-b', 'start');
            // LAN diagram
            const ly = y1 + 32;
            s += R(16, ly, 658, 236, 'alt', 12);
            s += R(270, ly + 84, 150, 52, 'dark', 10) + T(345, ly + 106, 'this machine', 'ki-wb') + T(345, ly + 124, '192.168.1.20', 'ki-w');
            const nodes = [['192.168.1.1', 'router', 70, ly + 30, 'wlan0'], ['192.168.1.7', 'printer', 70, ly + 150, 'wlan0'], ['172.17.0.2', 'container', 530, ly + 30, 'docker0'], ['10.8.0.5', 'VPN (tun0)', 530, ly + 150, 'tun0']];
            nodes.forEach(([ip, n, x, y, d]) => {
              const isHop = ip === hop || (d === 'tun0' && dev === 'tun0');
              s += L(x + (x < 300 ? 130 : 0), y + 22, x < 300 ? 270 : 420, ly + 110, isHop ? 'live' : 'thin');
              s += R(x, y, 130, 44, isHop ? 'on' : '', 9) + T(x + 65, y + 19, n, 'ki-b', 'middle', 'style="font-size:12.5px"') + T(x + 65, y + 35, ip, 'ki-s');
            });
            s += T(236, ly + 114, 'wlan0', 'ki-s') + T(510, ly + 92, 'docker0', 'ki-s') + T(510, ly + 140, 'tun0', 'ki-s');
            if (r.best.via) s += T(135, ly + 92, 'internet is beyond the router', 'ki-s');
            // ARP animation
            if (rt.arp) {
              const f = (now - rt.arp.t) / 1600;
              if (f < 0.5) { const rr = 20 + f * 2 * 200; s += `<circle cx="345" cy="${ly + 110}" r="${rr}" style="fill:none;stroke:var(--on);stroke-width:3;opacity:${1 - f * 2}"/>`; s += T(345, ly + 22, `ARP: who has ${rt.arp.ip}? tell 192.168.1.20`, 'ki-m'); }
              else if (f < 1) s += T(345, ly + 22, `ARP reply: ${rt.arp.ip} is at ${MACS[rt.arp.ip]}`, 'ki-m');
              else { rt.neigh[rt.arp.ip] = 'REACHABLE'; rt.arp = null; api.refresh(); }
            }
            const mac = dev === 'tun0' ? 'none: tun0 is a layer-3 device (NOARP)' : rt.neigh[hop] ? `${MACS[hop]} (${rt.neigh[hop]})` : rt.arp ? 'resolving…' : '?';
            s += T(345, ly + 222, 'next-hop MAC: ' + mac, 'ki-m');
            api.svg(SVG(W, ly + 244, s));
          };
          anim(api, now => draw(now));
          const pick = d => {
            rt.dst = d; const r = lpm(d);
            if (r.best.dev !== 'tun0' && !rt.neigh[r.hop] && !rt.arp) rt.arp = { ip: r.hop, t: performance.now() };
            api.refresh();
          };
          const o = over(api, DESTS.map(([ip, n]) => `<button class="sbtn ${rt.dst === ip ? 'pri' : ''}" data-d="${ip}">${n}</button>`).join('') + `<button class="sbtn" data-d="flush">ip neigh flush</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.d === 'flush') { rt.neigh = {}; rt.arp = null; api.refresh(); return api.toast('ARP cache emptied: the next packet must ask again'); }
            o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); pick(b.dataset.d);
          });
        },
        code: st => { const r = lpm(st.rt.dst); const i = ROUTES.indexOf(ROUTES.find(x => x.p === r.best.p)); const ns = Object.entries(st.rt.neigh); return code('ip route  /  ip neigh', ['$ ip route', ...ROUTES.map(x => x.txt), '', `$ ip route get ${st.rt.dst}`, `${st.rt.dst} ${r.best.via ? 'via ' + r.best.via + ' ' : ''}dev ${r.best.dev}`, '', '$ ip neigh', ...(ns.length ? ns.map(([ip, s]) => `${ip} dev ${ip.startsWith('172') ? 'docker0' : 'wlan0'} lladdr ${MACS[ip]} ${s}`) : ['(empty)'])], [1 + i, 7], 'sh'); },
        panel: st => { const r = lpm(st.rt.dst); return { title: 'Lookup', rows: [{ k: 'Destination', v: st.rt.dst }, { k: 'Matching routes', v: r.rows.filter(x => x.ok).length }, { k: 'Winner', v: r.best.p, hl: true }, { k: 'Next hop', v: r.hop }], foot: 'Real kernels store routes in a compressed trie (the FIB trie), so lookup stays fast with a million internet routes.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Queues: qdisc and the TX ring', tag: 'Play',
        body: `<p>Packets wait twice before the wire: in the <b>qdisc</b> (queueing discipline) and in the driver's <b>TX ring</b>. With one plain FIFO, a bulk upload fills the queue and your SSH keystroke waits behind it: <b>bufferbloat</b>. <b>fq_codel</b> gives each flow its own queue, serves them in turn, and drops packets that wait too long.</p>`,
        note: ['Default', 'Most distros (via systemd) set <code>net.core.default_qdisc = fq_codel</code>. Drivers also use <b>BQL</b> (byte queue limits) to keep the ring itself short.'],
        scene(api) {
          const st = api.st, q = st.q;
          const draw = () => {
            let s = '';
            const box = (x, y, p) => R(x, y, 14, 26, p.f === 'ssh' ? 'hot' : 'full', 3);
            s += R(16, 20, 120, 50, '', 10) + T(76, 42, 'scp (bulk)', 'ki-b', 'middle', 'style="font-size:12px"') + T(76, 60, '1.5 pkts/ms', 'ki-s');
            s += R(16, 90, 120, 50, '', 10) + T(76, 112, 'ssh (keys)', 'ki-b', 'middle', 'style="font-size:12px"') + T(76, 130, 'tiny packets', 'ki-s');
            if (q.mode === 'fifo') {
              s += T(160, 16, 'pfifo_fast: one queue, first come first served', 'ki-s', 'start');
              s += R(160, 52, 340, 46, 'alt', 8);
              q.fifo.slice(0, 22).forEach((p, i) => s += box(484 - i * 15, 62, p));
              if (q.fifo.length > 22) s += T(170, 112, `+${q.fifo.length - 22} more waiting`, 'ki-s', 'start');
              s += L(136, 45, 160, 70, 'thin') + L(136, 115, 160, 80, 'thin');
            } else {
              s += T(160, 16, 'fq_codel: a queue per flow, served round-robin', 'ki-s', 'start');
              s += R(160, 26, 340, 44, 'alt', 8) + R(160, 90, 340, 44, 'alt', 8);
              q.bulk.slice(0, 22).forEach((p, i) => s += box(484 - i * 15, 35, p));
              q.ssh.slice(0, 22).forEach((p, i) => s += box(484 - i * 15, 99, p));
              s += L(136, 45, 160, 48, 'thin') + L(136, 115, 160, 112, 'thin');
              s += T(330, 152, 'CoDel drops bulk packets that waited > 6 ms', 'ki-s');
            }
            // ring
            s += T(585, 16, 'TX ring (8)', 'ki-s');
            for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, x = 585 + 46 * Math.cos(a), y = 82 + 46 * Math.sin(a); const p = q.ring[i]; s += R(x - 12, y - 10, 24, 20, p ? (p.f === 'ssh' ? 'hot' : 'full') : '', 4); }
            s += T(585, 86, 'NIC', 'ki-b');
            s += L(500, 80, 528, 80, 'acc', 'marker-end="url(#ki-ara)"');
            // wire
            s += T(20, 196, 'wire: 1 packet per ms →', 'ki-s', 'start');
            s += R(16, 204, 658, 30, 'alt', 15);
            q.wire.forEach(w => { s += R(24 + w.x, 208, 14, 22, w.f === 'ssh' ? 'hot' : 'full', 3); });
            // latency plot
            const avg = q.lat.length ? q.lat.reduce((a, b) => a + b, 0) / q.lat.length : 0;
            s += T(20, 268, 'ssh keystroke delay (ms in queues)', 'ki-s', 'start');
            q.lat.forEach((v, i) => { const h = Math.min(130, v * 2.4); s += R(30 + i * 60, 410 - h, 44, h, v > 20 ? 'bad' : 'hot', 4) + T(52 + i * 60, 404 - h, v, 'ki-m'); });
            s += L(20, 410, 400, 410, 'thin');
            s += R(420, 280, 254, 130, avg > 20 ? 'badsoft' : 'acc', 12) + T(547, 320, 'average key delay', 'ki-s') + T(547, 360, q.lat.length ? avg.toFixed(0) + ' ms' : '…', 'ki-h', 'middle', 'style="font-size:30px"') + T(547, 392, avg > 20 ? 'typing feels laggy' : 'feels instant', 'ki-t');
            api.svg(SVG(W, 424, s));
          };
          every(api, () => { qTick(q); q.wire.forEach(w => w.x += 22); q.wire = q.wire.filter(w => w.x < 640); draw(); if (q.t % 4 === 0) api.refresh(); }, 90);
          const o = over(api, `<button class="sbtn ${q.mode === 'fifo' ? 'pri' : ''}" data-m="fifo">pfifo_fast</button><button class="sbtn ${q.mode === 'fq' ? 'pri' : ''}" data-m="fq">fq_codel</button><button class="sbtn" data-a="k">⌨ Type a key</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m && b.dataset.m !== q.mode) {
              const all = q.mode === 'fifo' ? q.fifo.splice(0) : q.bulk.splice(0).concat(q.ssh.splice(0));
              q.mode = b.dataset.m; q.lat = []; all.forEach(p => q.mode === 'fifo' ? q.fifo.push(p) : (p.f === 'ssh' ? q.ssh : q.bulk).push(p));
              o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b));
            }
            if (b.dataset.a === 'k') q.key = true;
            api.refresh();
          });
          draw();
        },
        code: st => { const q = st.q; return code('tc', [q.mode === 'fq' ? '$ sudo tc qdisc replace dev eth0 root fq_codel' : '$ sudo tc qdisc replace dev eth0 root pfifo_fast', '$ tc -s qdisc show dev eth0', q.mode === 'fq' ? 'qdisc fq_codel 0: root refcnt 2 limit 10240p' : 'qdisc pfifo_fast 0: root refcnt 2 bands 3', q.mode === 'fq' ? '  flows 1024 quantum 1514 target 5ms' : '  priomap 1 2 2 2 1 2 0 0 1 1 1 1 1 1 1 1', q.mode === 'fq' ? '  interval 100ms ecn drop_batch 64' : '', ` Sent ${fmt(q.sent * 1514)} bytes ${fmt(q.sent)} pkt`, ` (dropped ${q.drops}, overlimits 0 requeues 0)`, ` backlog ${q.mode === 'fifo' ? q.fifo.length : q.bulk.length + q.ssh.length}p`], [0], 'sh'); },
        panel: st => { const q = st.q, avg = q.lat.length ? q.lat.reduce((a, b) => a + b, 0) / q.lat.length : 0; return { title: q.mode === 'fq' ? 'fq_codel' : 'pfifo_fast', rows: [{ k: 'Queued packets', v: q.mode === 'fifo' ? q.fifo.length : q.bulk.length + q.ssh.length }, { k: 'In TX ring', v: q.ring.length }, { k: 'Dropped', v: q.drops }, { k: 'ssh delay', sub: 'average', v: q.lat.length ? avg.toFixed(0) + ' ms' : '…', hl: true }], foot: 'Times are simulated: 1 ms per packet on the wire.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Receive: interrupt storm vs NAPI', tag: 'Play',
        body: `<p>On receive, the NIC DMAs frames into an RX ring and raises an <b>interrupt</b>. One interrupt per packet is fine at low rates; at hundreds of thousands per second the CPU does nothing but take interrupts, and programs starve: <b>receive livelock</b>. <b>NAPI</b> takes one interrupt, switches it off, and <b>polls</b> the ring in batches.</p>
               <p>Drag the packet rate.</p>`,
        note: ['History', 'Mogul and Ramakrishnan described receive livelock in 1997. Linux\'s answer, NAPI, arrived in the 2.5/2.6 era; the poll budget is 64 packets per round (<code>napi_poll</code> weight).'],
        scene(api) {
          const st = api.st, np = st.np; let flashes = [], last = 0, acc = 0;
          const draw = now => {
            const r = RATES[np.ri], m = rx(np.mode, r), dt = Math.min(60, now - (last || now)); last = now;
            acc += dt * Math.min(m.irq, 40000) / 40000 * 0.25;
            while (acc > 1) { acc--; flashes.push({ t: now, x: 40 + Math.random() * 150 }); }
            flashes = flashes.filter(f => now - f.t < 300);
            let s = '';
            // NIC + interrupt bolts
            s += R(16, 20, 200, 120, 'dark', 12) + T(116, 46, 'NIC → RX ring', 'ki-wb');
            for (let i = 0; i < 12; i++) { const fill = Math.min(1, m.drop / Math.max(r, 1) * 1.6 + 0.15 + (np.mode === 'napi' ? 0.25 : 0)); s += R(30 + i * 15, 62, 12, 22, i / 12 < fill ? 'hot' : '', 2); }
            s += T(116, 106, `${fmt(r)} packets/s`, 'ki-w');
            s += T(116, 126, np.mode === 'napi' ? (r > NP.r0 ? 'polling: IRQ stays off' : 'IRQ, then a short poll') : 'one IRQ per packet', 'ki-w', 'middle', 'style="font-size:11px"');
            flashes.forEach(f => { const a = 1 - (now - f.t) / 300; s += `<text x="${f.x}" y="${16 + 20 * a}" style="font:800 16px var(--sans);fill:var(--on);opacity:${a}">⚡</text>`; });
            // CPU bar
            s += T(240, 34, 'one CPU core, per second', 'ki-s', 'start');
            const bx = 240, bw = 430, k = Math.min(1, m.cpuK), a = Math.min(1 - k, m.cpuA);
            s += R(bx, 44, bw, 34, 'alt', 6) + R(bx, 44, bw * k, 34, 'bad', 6) + R(bx + bw * k, 44, bw * a, 34, 'full', 0);
            s += T(bx + 8, 66, k > 0.12 ? `kernel ${Math.round(k * 100)}%` : '', 'ki-w', 'start') + T(bx + bw * k + 8, 66, a > 0.12 ? `app ${Math.round(a * 100)}%` : '', 'ki-w', 'start');
            s += T(240, 100, `interrupts: ${fmt(m.irq)}/s`, 'ki-m', 'start') + T(240, 120, `delivered to the app: ${fmt(m.del)}/s`, 'ki-b', 'start') + T(670, 120, `dropped: ${fmt(m.drop)}/s`, 'ki-m', 'end');
            // graph
            const gx = 70, gy = 160, gw = 590, gh = 210, lx = v => gx + (Math.log10(v) - Math.log10(5e3)) / (Math.log10(2e6) - Math.log10(5e3)) * gw, ymax = 6e5, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh;
            s += R(gx, gy, gw, gh, '', 6);
            [0, 2e5, 4e5, 6e5].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, v / 1e3 + 'k', 'ki-s', 'end'));
            [1e4, 1e5, 1e6].forEach(v => s += T(lx(v), gy + gh + 16, v >= 1e6 ? '1M' : v / 1e3 + 'k', 'ki-s'));
            s += T(gx + gw / 2, gy + gh + 34, 'offered packets/s (log scale) → y: delivered to the app', 'ki-s');
            const pts = mode => { const out = []; for (let i = 0; i <= 60; i++) { const v = 5e3 * Math.pow(2e6 / 5e3, i / 60); out.push(`${lx(v)},${Y(rx(mode, v).del)}`); } return out.join(' '); };
            s += `<polyline points="${pts('irq')}" style="fill:none;stroke:var(--bad);stroke-width:${np.mode === 'irq' ? 3.5 : 2};opacity:${np.mode === 'irq' ? 1 : .45}"/>`;
            s += `<polyline points="${pts('napi')}" style="fill:none;stroke:var(--accent);stroke-width:${np.mode === 'napi' ? 3.5 : 2};opacity:${np.mode === 'napi' ? 1 : .45}"/>`;
            s += T(lx(1.5e6), Y(rx('napi', 1.5e6).del) - 10, 'NAPI', 'ki-b', 'middle', 'style="fill:var(--accent)"') + T(lx(3.3e5), Y(rx('irq', 3.3e5).del) + 4, 'IRQ per packet', 'ki-b', 'start', 'style="fill:var(--bad)"');
            s += L(lx(r), gy, lx(r), gy + gh, 'acc') + `<circle cx="${lx(r)}" cy="${Y(m.del)}" r="7" style="fill:var(--on);stroke:var(--panel);stroke-width:2"/>`;
            if (np.mode === 'irq' && m.del < r * 0.3 && r > 1e5) s += T(gx + gw - 10, gy + 22, 'LIVELOCK: busy, but delivering nothing', 'ki-b', 'end', 'style="fill:var(--bad)"');
            api.svg(SVG(W, 420, s));
          };
          anim(api, now => draw(now));
          const o = over(api, `<button class="sbtn ${np.mode === 'irq' ? 'pri' : ''}" data-m="irq">IRQ per packet</button><button class="sbtn ${np.mode === 'napi' ? 'pri' : ''}" data-m="napi">NAPI</button><span class="slider">rate <input type="range" min="0" max="${RATES.length - 1}" value="${np.ri}" id="ns-r"> <b id="ns-rv">${fmt(RATES[np.ri])}</b></span>`);
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; np.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); });
          o.querySelector('#ns-r').oninput = e => { np.ri = +e.target.value; o.querySelector('#ns-rv').textContent = fmt(RATES[np.ri]); api.refresh(); if (np.mode === 'irq' && RATES[np.ri] >= 3e5) api.toast('Interrupt storm: the app gets almost no CPU'); };
        },
        code: st => code('NAPI in a driver (simplified)', ['static irqreturn_t nic_irq(int irq, void *d)', '{', '    nic_disable_rx_irq(priv);', '    napi_schedule(&priv->napi);  // softirq', '    return IRQ_HANDLED;', '}', '', 'static int nic_poll(struct napi_struct *n,', '                    int budget)    // 64', '{', '    int done = nic_clean_rx(priv, budget);', '    if (done < budget) {          // ring empty', '        napi_complete_done(n, done);', '        nic_enable_rx_irq(priv);', '    }', '    return done;  // == budget: poll again', '}'], st.np.mode === 'napi' ? (RATES[st.np.ri] > NP.r0 ? [10, 15] : [2, 3, 11, 12, 13]) : []),
        panel: st => { const r = RATES[st.np.ri], m = rx(st.np.mode, r); return { title: st.np.mode === 'napi' ? 'NAPI' : 'IRQ per packet', rows: [{ k: 'Offered', v: fmt(r) + '/s' }, { k: 'Interrupts', v: fmt(m.irq) + '/s' }, { k: 'Delivered', v: fmt(m.del) + '/s', hl: true }, { k: 'App CPU', v: Math.round(m.cpuA * 100) + '%' }], foot: 'Costs are illustrative: 3 µs per interrupt, 1 µs of kernel and 1 µs of app work per packet. See <code>/proc/interrupts</code> and <code>/proc/net/softnet_stat</code>.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Netfilter: where firewalls hook in', tag: 'Play',
        body: `<p><b>Netfilter</b> puts five hooks on the packet path: <b>PREROUTING</b> (just arrived), <b>INPUT</b> (for this machine), <b>FORWARD</b> (passing through), <b>OUTPUT</b> (locally generated) and <b>POSTROUTING</b> (about to leave). iptables and nftables rules attach to these hooks. Docker's port publishing is just a DNAT rule.</p>
               <p>Send packets; toggle rules.</p>`,
        note: ['Under the hood', 'Each packet is matched against the rules on each hook in priority order. <code>conntrack -L</code> lists the connections the NAT rules are tracking.'],
        scene(api) {
          const st = api.st, nf = st.nf; let t0 = performance.now();
          const draw = now => {
            const path = nfPath(nf.kind, nf.rules), pts = path.pts, f = Math.min(1, (now - t0) / (pts.length * 520));
            let s = T(20, 26, 'rules:', 'ki-s', 'start');
            [['drop', 'tcp dport 22 drop'], ['dnat', 'DNAT 8080 → container'], ['masq', 'masquerade 172.17/16']].forEach(([k, n], i) => s += `<g data-id="r-${k}">` + R(70 + i * 205, 8, 195, 28, nf.rules[k] ? 'full' : 'ghost', 14) + T(167 + i * 205, 27, (nf.rules[k] ? '☑ ' : '☐ ') + n, nf.rules[k] ? 'ki-w' : 'ki-m', 'middle', 'style="font-size:11.5px"') + '</g>');
            s += '<g transform="translate(0,40)">';
            // static diagram
            const E = [['pre', 'rt1'], ['rt1', 'inp'], ['rt1', 'fwd'], ['fwd', 'post'], ['out', 'rt2'], ['rt2', 'post']];
            s += L(20, 80, 80, 80, '', 'marker-end="url(#ki-ar)"') + T(20, 66, 'in: wlan0', 'ki-s', 'start');
            E.forEach(([a, b]) => { const A = NF[a], B = NF[b]; s += L(A[0], A[1], B[0], B[1], '', ''); });
            s += L(580, 190, 660, 190, '', 'marker-end="url(#ki-ar)"') + T(670, 176, 'out', 'ki-s', 'end');
            s += L(490, 80, 660, 80, 'dash', 'marker-end="url(#ki-ar)"') + T(670, 66, 'docker0 → container', 'ki-s', 'end');
            s += R(200, 280, 140, 44, 'alt', 10) + T(270, 300, 'local processes', 'ki-t') + T(270, 316, 'sshd · curl', 'ki-s');
            s += L(270, 212, 270, 280, '', 'marker-end="url(#ki-ar)"') + L(340, 302, 380, 302, '', 'marker-end="url(#ki-ar)"');
            Object.entries(NF).forEach(([k, [x, y, n]]) => {
              const hook = !k.startsWith('rt'), hit = path.hooks.includes(k), rule = path.notes.find(z => z[0] === k);
              if (hook) s += R(x - 56, y - 20, 112, 40, rule ? 'hot' : hit ? 'on' : '', 20) + T(x, y + 5, n, 'ki-b', 'middle', 'style="font-size:11.5px"');
              else s += `<polygon points="${x},${y - 22} ${x + 30},${y} ${x},${y + 22} ${x - 30},${y}" class="ki-r ${hit ? 'acc' : 'alt'}"/>` + T(x, y + 4, 'route', 'ki-s');
              if (rule) s += T(k === 'post' ? 676 : x, y + 36, rule[1], 'ki-s', k === 'post' ? 'end' : 'middle', 'style="fill:var(--ink);font-weight:800"');
            });
            // moving packet
            const seg = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), g = seg - i, A = pts[i], B = pts[i + 1];
            const px = A[0] + (B[0] - A[0]) * g, py = A[1] + (B[1] - A[1]) * g, dead = f >= 1 && path.verdict.startsWith('dropped');
            s += R(px - 14, py - 10, 28, 20, dead ? 'bad' : 'full', 5) + '</g>';
            // info
            s += R(16, 400, 658, 60, f >= 1 ? (path.verdict.startsWith('dropped') || path.verdict.includes('RST') || path.verdict.includes('private') ? 'badsoft' : 'acc') : 'alt', 10);
            s += T(30, 423, `src ${path.src}   dst ${path.dst}`, 'ki-m', 'start') + T(30, 446, f >= 1 ? '→ ' + path.verdict : 'travelling…', 'ki-b', 'start');
            api.svg(SVG(W, 470, s));
          };
          anim(api, now => draw(now));
          const send = k => { nf.kind = k; t0 = performance.now(); const p = nfPath(k, nf.rules); p.notes.forEach(n => nf.cnt[n[0]] = (nf.cnt[n[0]] || 0) + 1); api.refresh(); };
          const o = over(api, Object.entries(PKTS).map(([k, p]) => `<button class="sbtn ${nf.kind === k ? 'pri' : ''}" data-k="${k}">${p.n}</button>`).join(''));
          onId(api, id => { const k = id.slice(2); nf.rules[k] = !nf.rules[k]; send(nf.kind); });
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k) { o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); send(b.dataset.k); }
          });
        },
        code: st => { const r = st.nf.rules; const lines = ['table inet filter {', '  chain input {', '    type filter hook input priority 0;', (r.drop ? '' : '# ') + '    tcp dport 22 drop', '  }', '}', 'table ip nat {', '  chain prerouting {', '    type nat hook prerouting priority -100;', (r.dnat ? '' : '# ') + '    tcp dport 8080 dnat to 172.17.0.2:80', '  }', '  chain postrouting {', '    type nat hook postrouting priority 100;', (r.masq ? '' : '# ') + '    ip saddr 172.17.0.0/16 masquerade', '  }', '}']; const p = nfPath(st.nf.kind, r); const hl = p.notes.map(n => ({ inp: 3, pre: 9, post: 13 }[n[0]])).filter(x => x != null && !(x === 13 && !r.masq)); return code('$ sudo nft list ruleset', lines, hl, 'sh'); },
        panel: st => ({ title: 'Rule hits', rows: [{ k: 'drop :22', sub: 'INPUT', v: st.nf.cnt.inp || 0 }, { k: 'DNAT 8080', sub: 'PREROUTING', v: st.nf.cnt.pre || 0 }, { k: 'masquerade', sub: 'POSTROUTING', v: st.nf.cnt.post || 0 }], foot: 'iptables and nftables are two front ends for the same netfilter hooks. Remember <a class="ki-a" href="#/ebpf">XDP</a>: it runs even before PREROUTING.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Deep dive: copies, offloads and bypass', tag: 'Deep dive',
        body: `<p>At 10 Gbit/s, 1448-byte segments mean 860,000 packets a second. The fixes: <b>TSO/GSO</b> hands the NIC 64 KB "super-packets" to cut up; <b>GRO</b> merges on receive; <b>zero-copy</b> (<code>sendfile</code>, <code>MSG_ZEROCOPY</code>) skips the user→kernel copy; and <b>kernel bypass</b> (DPDK, AF_XDP) moves the whole stack into user space.</p>
               <p>Toggle them and watch the CPU bill.</p>`,
        note: ['Trade-off', 'DPDK is fastest per packet but dedicates whole cores to polling and gives up the kernel\'s tools (ss, tc, iptables). <a class="ki-a" href="#/ebpf">XDP / AF_XDP</a> is the middle ground: fast paths that stay inside Linux.'],
        scene(api) {
          const st = api.st, o = st.of; let t = 0;
          const draw = () => {
            t++;
            const m = offl(o), tot = m.copy + m.stack + m.sys + m.poll;
            let s = '';
            // flow picture: app -> kernel -> NIC
            s += R(16, 20, 130, 60, '', 10) + T(81, 46, 'app', 'ki-b') + T(81, 64, o.mode === 'dpdk' ? 'DPDK stack' : 'write(64 KB)', 'ki-s');
            s += R(196, 20, 260, 60, o.mode === 'dpdk' ? 'ghost' : 'alt', 10) + T(326, 46, o.mode === 'dpdk' ? 'kernel (bypassed)' : 'kernel TCP/IP', 'ki-b') + T(326, 64, o.mode === 'dpdk' ? 'not involved' : o.tso ? 'one 64 KB GSO skb' : '45 × 1448 B skbs', 'ki-s');
            s += R(506, 20, 168, 60, 'dark', 10) + T(590, 46, 'NIC', 'ki-wb') + T(590, 64, o.tso && o.mode !== 'dpdk' ? 'cuts into 1448 B (TSO)' : 'sends as given', 'ki-w', 'middle', 'style="font-size:10.5px"');
            s += L(146, 50, 196, 50, '', 'marker-end="url(#ki-ar)"') + L(456, 50, 506, 50, '', 'marker-end="url(#ki-ar)"');
            s += T(171, 98, o.zc || o.mode === 'dpdk' ? 'no copy' : 'memcpy', 'ki-s', 'middle', o.zc || o.mode === 'dpdk' ? 'style="fill:var(--accent)"' : 'style="fill:var(--bad)"');
            // moving packets
            const nPk = o.tso && o.mode !== 'dpdk' ? 1 : 6;
            for (let i = 0; i < nPk; i++) { const x = 206 + ((t * 6 + i * 40) % 240); s += R(x, 88, o.tso && o.mode !== 'dpdk' ? 48 : 10, 14, 'full', 3); }
            for (let i = 0; i < 8; i++) { const x = 520 + ((t * 9 + i * 20) % 150); s += R(x, 88, 8, 14, 'full', 2); }
            // CPU bars
            const by = 140, bw = 600, sc = bw / 1.2;
            s += T(20, by, 'CPU cores needed to send 10 Gbit/s', 'ki-s', 'start');
            const parts = [['copy', 'copy user→kernel', 'hot'], ['stack', 'per-packet stack work', 'full'], ['sys', 'system calls', 'grey'], ['poll', 'busy polling', 'bad']];
            let x = 20; s += R(20, by + 10, bw, 40, 'alt', 6);
            parts.forEach(([k, n, c]) => { const w = m[k] * sc; if (w > 0.5) { s += R(x, by + 10, w, 40, c, 0); x += w; } });
            s += T(20 + Math.min(bw - 10, tot * sc) + 8, by + 36, tot.toFixed(2) + ' cores', 'ki-b', tot * sc > bw - 90 ? 'end' : 'start', tot * sc > bw - 90 ? `x="${20 + bw - 8}" style="fill:#fff"` : '');
            [0, 0.25, 0.5, 0.75, 1].forEach(v => s += L(20 + v * sc, by + 52, 20 + v * sc, by + 58, 'thin') + T(20 + v * sc, by + 72, v, 'ki-s'));
            parts.forEach(([k, n, c], i) => { const yy = by + 104 + i * 30; s += R(20, yy - 14, 18, 18, c, 4) + T(48, yy, n, 'ki-t', 'start') + T(330, yy, (m[k] * 100).toFixed(1) + '% of a core', 'ki-m', 'end'); });
            s += R(360, by + 88, 314, 118, 'alt', 10);
            const facts = [`packets the stack handles: ${fmt(m.units)}/s`, o.tso ? '64 KB ÷ 1448 B ≈ 45 frames per skb' : '1 skb per 1448-byte frame', o.zc ? 'pages are pinned and DMAed directly' : 'every byte copied once', o.mode === 'dpdk' ? m.note : o.mode === 'uring' ? 'io_uring: 16 sends per syscall' : 'one write() per 64 KB'];
            facts.forEach((f, i) => s += T(374, by + 112 + i * 24, esc(f), i ? 'ki-s' : 'ki-m', 'start', i ? 'style="fill:var(--ink)"' : ''));
            s += T(345, by + 240, 'illustrative: ~1 µs per packet in the stack, memcpy at ~10 GB/s, 0.5 µs per syscall', 'ki-s');
            api.svg(SVG(W, by + 252, s));
          };
          every(api, draw, 80);
          const ov = over(api, `<button class="sbtn" data-t="tso">${o.tso ? '☑' : '☐'} TSO/GSO</button><button class="sbtn" data-t="zc">${o.zc ? '☑' : '☐'} zero-copy</button>` + [['kernel', 'kernel'], ['uring', 'io_uring'], ['dpdk', 'DPDK bypass']].map(([k, n]) => `<button class="sbtn ${o.mode === k ? 'pri' : ''}" data-m="${k}">${n}</button>`).join(''));
          ov.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.t) { const k = b.dataset.t; o[k] = !o[k]; b.textContent = (o[k] ? '☑ ' : '☐ ') + b.textContent.slice(2); if (k === 'tso' && o.tso) api.toast('45× fewer packets for the kernel to process'); }
            if (b.dataset.m) { o.mode = b.dataset.m; ov.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            api.refresh();
          });
          draw();
        },
        code: st => code('Offloads and zero-copy', ['$ ethtool -k eth0 | grep -E "segm|receive-off"', `tcp-segmentation-offload: ${st.of.tso ? 'on' : 'off'}`, `generic-segmentation-offload: ${st.of.tso ? 'on' : 'off'}`, 'generic-receive-offload: on', ['', 'txt'], ['// zero-copy send of a file', 'c'], ['sendfile(sock, file_fd, &off, len);', 'c'], ['', 'c'], ['// zero-copy send of user memory', 'c'], ['setsockopt(fd, SOL_SOCKET, SO_ZEROCOPY,', 'c'], ['           &one, sizeof(one));', 'c'], ['send(fd, buf, len, MSG_ZEROCOPY);', 'c'], ['// completion arrives on the error queue', 'c']], st.of.zc ? [6, 11] : st.of.tso ? [1, 2] : [], 'sh'),
        panel: st => { const m = offl(st.of); return { title: '10 Gbit/s send', rows: [{ k: 'Copy', v: (m.copy * 100).toFixed(1) + '%' }, { k: 'Stack', v: (m.stack * 100).toFixed(1) + '%' }, { k: 'Syscalls', v: (m.sys * 100).toFixed(1) + '%' }, { k: 'Total', v: (m.copy + m.stack + m.sys + m.poll).toFixed(2) + ' cores', hl: true }], foot: 'Zero-copy only pays off for big sends: pinning pages and the completion notification have their own cost.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Socket → TCP → IP → neighbour → qdisc → driver → NIC, and back up through interrupts and NAPI, with netfilter hooks on the way. Click a layer to recall its job. Next: how the kernel shares data like routing tables between CPUs <b>without locks</b>.</p>`,
        quiz: [
          { q: 'A packet to 192.168.1.7 matches both <code>default</code> (/0) and <code>192.168.1.0/24</code>. Which route wins?', o: ['default, because it is first', '192.168.1.0/24: the longest prefix', 'Both, the packet is duplicated', 'Whichever has the lower interface number'], a: 1, why: 'IP routing picks the most specific (longest-prefix) match.' },
          { q: 'What does NAPI do under heavy receive load?', o: ['Adds more interrupts', 'Disables the NIC', 'Turns the interrupt off and polls the RX ring in batches', 'Moves the stack to user space'], a: 2, why: 'Polling with a budget avoids receive livelock from interrupt storms.' },
          { q: 'Docker publishes port 8080 → container port 80. Which netfilter hook does that DNAT rule use?', o: ['PREROUTING', 'INPUT', 'OUTPUT', 'POSTROUTING'], a: 0, why: 'The destination must be rewritten before the routing decision, so the packet is forwarded to the container.' },
        ],
        scene(api) {
          const st = api.st;
          const parts = { sock: 'socket: send buffer, copies data in', tcp: 'TCP: segments, cwnd, retransmits', ip: 'IP: longest-prefix route lookup', nb: 'neighbour: ARP → MAC address', q: 'qdisc: fq_codel keeps queues short', nic: 'driver + NIC: rings, DMA, NAPI' };
          const draw = () => {
            Iso.reset(28); let s = '';
            const B = [['nic', 'NIC'], ['q', 'QDISC'], ['nb', 'ARP'], ['ip', 'IP'], ['tcp', 'TCP'], ['sock', 'SOCK']];
            s += Iso.box(-0.6, -0.6, -0.4, 6.2, 6.2, 0.4, { cls: 'board' });
            B.forEach(([id, lab], i) => { const sel = st.rc === id; s += Iso.box(sel ? -0.4 : 0, sel ? -0.4 : 0, i * 0.9, 5, 5, 0.7, { cls: 'click' + (sel ? ' on' : ''), id, extra: Iso.textL(2.5 - (sel ? 0.4 : 0), 5 - (sel ? 0.4 : 0), i * 0.9 + 0.35, lab, 'big', 11) }); });
            if (st.rc) { const i = B.findIndex(b => b[0] === st.rc); s += Iso.pill(2.5, 2.5, i * 0.9 + 0.7, parts[st.rc], 'acc', 70 + (5 - i) * 10); }
            api.svg(Iso.svg(s, 40, 560, 400));
          };
          onId(api, id => { st.rc = id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'sk_buff', sub: 'headers via headroom', v: 'TX path' }, { k: 'cwnd', sub: 'slow start, halve on loss', v: 'TCP' }, { k: 'Routing', sub: 'longest prefix + ARP', v: 'ip route' }, { k: 'NAPI', sub: 'poll instead of IRQ storms', v: 'RX path' }, { k: 'Netfilter', sub: '5 hooks, NAT', v: 'nft' }, { k: 'TSO / GRO', sub: 'fewer, bigger packets', v: 'ethtool' }] }),
      },
    ],
  });
})();
