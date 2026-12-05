// Networks course · lesson 'congestion' (NETK helper + lesson)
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
// Networks course · TCP Congestion Control
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, slider, recap } = window.NETK;
  const W = 690;
  const poly = (pts, color, w = 2.5, ex = '') => `<polyline points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" style="fill:none;stroke:${color};stroke-width:${w}${ex}"/>`;
  const axes = (x, y, w, h, ymax, ticks, lab) => { let s = R(x, y, w, h, '', 6); ticks.forEach(v => s += L(x, y + h - v / ymax * h, x + w, y + h - v / ymax * h, 'thin') + T(x - 6, y + h - v / ymax * h + 4, v, 'nk-s', 'end')); if (lab) s += T(x, y - 8, lab, 'nk-s', 'start'); return s; };

  // ---------- step 1: congestion collapse (packet-level simulation) ----------
  // bottleneck serves 1 packet per tick; 10 ticks to the receiver, 10 ticks for the ACK back (base RTT 21 ticks)
  const CB = { PROP: 10, BUF: 100, W: 8 };
  function collapseSim(N, fixed, ticks = 2600) {
    const q = [], flows = [], wire = [], acks = [];
    for (let f = 0; f < N; f++) flows.push({ next: 0, out: new Map(), got: new Set(), w: CB.W, ca: 0, srtt: 0, rv: 0, rto: 30 });
    let useful = 0, dup = 0, drops = 0, sent = 0, t0 = 600; const snaps = [];
    const enq = (f, seq, t) => { sent++; if (q.length >= CB.BUF) { drops++; return; } q.push({ f, seq, t }); };
    const st = { q, flows, stats: () => ({ useful, dup, drops }) };
    for (let t = 0; t < ticks; t++) {
      // ACKs arriving at senders
      while (acks.length && acks[0].at <= t) {
        const a = acks.shift(), fl = flows[a.f], sentAt = fl.out.get(a.seq);
        if (sentAt === undefined) continue;
        fl.out.delete(a.seq);
        if (!fixed) { const r = t - sentAt; if (!fl.srtt) { fl.srtt = r; fl.rv = r / 2; } else { fl.rv = 0.75 * fl.rv + 0.25 * Math.abs(fl.srtt - r); fl.srtt = 0.875 * fl.srtt + 0.125 * r; } fl.rto = fl.srtt + 4 * fl.rv; fl.ca += 1 / fl.w; if (fl.ca >= 1) { fl.ca = 0; fl.w = Math.min(64, fl.w + 1); } }
      }
      // timeouts and new sends
      flows.forEach((fl, f) => {
        for (const [seq, at] of fl.out) if (t - at > (fixed ? 30 : Math.max(25, fl.rto))) { fl.out.set(seq, t); enq(f, seq, t); if (!fixed) fl.w = Math.max(1, fl.w / 2); }
        while (fl.out.size < Math.floor(fl.w)) { const seq = fl.next++; fl.out.set(seq, t); enq(f, seq, t); }
      });
      if (t >= t0 && t % 30 === 0 && snaps.length < 60) { const seen = new Set(); snaps.push(q.map(p => { const k = p.f + ':' + p.seq, d = flows[p.f].got.has(p.seq) || seen.has(k); seen.add(k); return d; })); }
      // the bottleneck forwards one packet
      if (q.length) { const p = q.shift(); wire.push({ ...p, at: t + CB.PROP }); }
      while (wire.length && wire[0].at <= t) {
        const p = wire.shift(), fl = flows[p.f];
        if (t >= t0) { if (fl.got.has(p.seq)) dup++; else useful++; }
        fl.got.add(p.seq); acks.push({ f: p.f, seq: p.seq, at: t + CB.PROP });
      }
    }
    const span = ticks - t0;
    return { good: useful / span, util: (useful + dup) / span, dupFrac: dup / Math.max(1, useful + dup), drops, snaps };
  }
  let CURVE = null;
  const curve = () => CURVE || (CURVE = { fixed: Array.from({ length: 12 }, (_, i) => collapseSim(i + 1, true)), jac: Array.from({ length: 12 }, (_, i) => collapseSim(i + 1, false)) });

  // ---------- step 2: AIMD with a pipe and a queue ----------
  const BDP = 30, QB = 15;
  const renoInit = () => ({ cwnd: 10, ss: 999, hist: [{ c: 10, s: 999 }], rtt: 0, ev: 'start: initial window 10 (RFC 6928)', loss: 0, on: true, auto: true, sum: 0, n: 0 });
  function renoTick(r, ev) {
    const was = r.cwnd;
    if (!ev && r.auto && r.cwnd > BDP + QB) ev = 'dup';
    if (ev === 'dup') { r.ss = Math.max(2, Math.floor(r.cwnd / 2)); r.cwnd = r.ss; r.loss++; r.ev = `loss (3 dup ACKs): ssthresh = ${was}/2 = ${r.ss}, cwnd = ${r.cwnd}`; }
    else if (ev === 'rto') { r.ss = Math.max(2, Math.floor(r.cwnd / 2)); r.cwnd = 1; r.loss++; r.ev = `timeout: ssthresh = ${r.ss}, cwnd = 1, slow start again`; }
    else if (r.cwnd < r.ss) { r.cwnd = Math.min(r.cwnd * 2, Math.max(r.ss, 2)); r.ev = `slow start: cwnd doubles ${was} → ${r.cwnd}`; }
    else { r.cwnd += 1; r.ev = `congestion avoidance: cwnd + 1 = ${r.cwnd}`; }
    r.rtt++; r.hist.push({ c: r.cwnd, s: r.ss, l: !!ev }); if (r.hist.length > 60) r.hist.shift();
    r.sum += Math.min(r.cwnd, BDP); r.n++;
  }

  // ---------- step 3: fast retransmit (event simulation of one connection) ----------
  const D = 20, GAP = 2.5, RTO = 200, NSEG = 14;
  function frSim(lost, fast) {
    const ev = []; // {k:'d'|'a', t0, t1, seq/ack, lost, retx, dup}
    let cwnd = 6, ss = 64, una = 1, next = 1, dupN = 0, inRec = false, recover = 0, t = 0, lastSend = -GAP, rtoAt = Infinity;
    const gotOnce = new Set(), rcv = new Set(); let rnext = 1;
    const pend = []; // ack arrivals {at, ack}
    const sendSeg = (seq, retx) => {
      const ts = Math.max(t, lastSend + GAP); lastSend = ts;
      const drop = !retx && lost.has(seq) && !gotOnce.has('x' + seq); gotOnce.add('x' + seq);
      ev.push({ k: 'd', t0: ts, t1: ts + D, seq, lost: drop, retx });
      if (!drop) {
        const arr = ts + D;
        // receiver: cumulative ACK
        rcv.add(seq); while (rcv.has(rnext)) rnext++;
        pend.push({ at: arr + D, ack: rnext, t0: arr, sack: !rcv.has(rnext) && [...rcv].some(x => x > rnext) });
        pend.sort((a, b) => a.at - b.at);
      }
      if (rtoAt === Infinity) rtoAt = ts + RTO;
    };
    // NB: receiver state above assumes in-order processing by send time, fine for this toy
    let guard = 0, lastAck = 1;
    const canSend = () => next <= NSEG && next - una < Math.floor(cwnd);
    while (canSend()) sendSeg(next++, false);
    while ((pend.length || next <= NSEG) && guard++ < 400) {
      const nextEv = Math.min(pend.length ? pend[0].at : Infinity, rtoAt);
      if (nextEv === Infinity) break;
      t = nextEv;
      if (rtoAt <= t && (!pend.length || rtoAt < pend[0].at)) {
        ss = Math.max(2, Math.floor((next - una) / 2)); cwnd = 1; dupN = 0; inRec = false;
        ev.push({ k: 'rto', t0: t, seq: una });
        sendSeg(una, true); rtoAt = t + RTO * 2; next = Math.max(next, una + 1);
        continue;
      }
      const a = pend.shift();
      const dup = a.ack === lastAck && a.ack < next;
      ev.push({ k: 'a', t0: a.t0, t1: a.at, ack: a.ack, dup: dup && a.ack > 1 && dupN >= 0 });
      if (a.ack > una) {
        una = a.ack; lastAck = a.ack; rtoAt = una < next ? t + RTO : Infinity;
        if (inRec) { if (una > recover) { inRec = false; cwnd = ss; dupN = 0; } else { sendSeg(una, true); } }
        else { dupN = 0; cwnd += cwnd < ss ? 1 : 1 / cwnd; }
      } else if (dup) {
        dupN++;
        if (fast && !inRec && dupN === 3) { ss = Math.max(2, Math.floor((next - una) / 2)); cwnd = ss + 3; inRec = true; recover = next - 1; ev.push({ k: 'fr', t0: t, seq: una }); sendSeg(una, true); }
        else if (inRec) cwnd += 1;
      }
      if (una > NSEG) break;
      while (canSend()) sendSeg(next++, false);
    }
    const end = Math.max(...ev.map(e => e.t1 || e.t0));
    return { ev, end, cwnd, ss };
  }

  // ---------- step 4: fairness (Chiu & Jain) ----------
  const CAP = 100;
  const fairInit = () => ({ x: [70, 10], hist: [[70, 10]], alg: 'aimd', rtt2: false, on: true, t: 0 });
  function fairTick(f) {
    const [a, b] = f.x, inc2 = f.rtt2 ? 0.5 : 1; let x1 = a, x2 = b;
    if (a + b > CAP) { // shared bottleneck overflows: both see a loss
      if (f.alg === 'aimd') { x1 = a * 0.5; x2 = b * 0.5; }
      if (f.alg === 'aiad') { x1 = Math.max(1, a - 12); x2 = Math.max(1, b - 12); }
      if (f.alg === 'mimd') { x1 = a * 0.5; x2 = b * 0.5; }
    } else {
      if (f.alg === 'mimd') { x1 = a * 1.12; x2 = b * (1 + 0.12 * inc2); }
      else { x1 = a + 3; x2 = b + 3 * inc2; }
    }
    f.x = [x1, x2]; f.hist.push([x1, x2]); if (f.hist.length > 160) f.hist.shift(); f.t++;
  }
  const jain = xs => { const s = xs.reduce((a, b) => a + b, 0), q = xs.reduce((a, b) => a + b * b, 0); return s * s / (xs.length * q); };

  // ---------- step 5: bufferbloat ----------
  // 10 Mbit/s, 1500-byte packets → 1.2 ms each; base RTT 20 ms → BDP ≈ 17 packets
  const PKT_MS = 1.2, BASE = 20, BBDP = BASE / PKT_MS;
  const bloatInit = buf => ({ buf, cw: 10, ss: 999, t: 0, hist: [], codel: false, above: 0, drops: 0, on: true });
  function bloatTick(b) {
    const q = Math.max(0, b.cw - BBDP), rtt = BASE + Math.min(q, b.buf) * PKT_MS;
    let loss = q > b.buf;
    if (b.codel && !loss) { const soj = Math.min(q, b.buf) * PKT_MS; b.above = soj > 5 ? b.above + rtt : 0; if (b.above >= 100) { loss = true; b.above = 0; } }
    if (loss) { b.ss = Math.max(2, b.cw / 2); b.cw = b.ss; b.drops++; } else if (b.cw < b.ss) b.cw *= 2; else b.cw += 1;
    b.t += rtt; b.hist.push({ t: b.t, rtt, q: Math.min(q, b.buf), loss, rate: Math.min(1, b.cw / BBDP) * 10 }); while (b.hist.length && b.hist[0].t < b.t - 20000) b.hist.shift();
    return rtt;
  }

  // ---------- step 6: CUBIC vs BBR on the same link ----------
  // link: 1.25 packets/ms (15 Mbit/s), base RTT 40 ms → BDP = 50 packets
  const LC = 1.25, LR = 40, LB = LC * LR;
  const ccInit = (bufX, loss) => ({
    bufX, loss, rng: rng(42), t: 0, hist: [], on: true,
    cu: { w: 10, wmax: 0, k: 0, tl: 0, ss: true, tput: 0, rtt: 0, n: 0, lossN: 0 },
    bb: { w: 10, mode: 'startup', bw: [], rtmin: LR, rtAt: 0, gi: 0, full: 0, lastBw: 0, prtUntil: -1, tput: 0, rtt: 0, n: 0 },
  });
  function linkRound(w, buf) { const q = Math.max(0, w - LB), over = q > buf, qq = Math.min(q, buf); return { rtt: LR + qq / LC, rate: Math.min(LC, w / LR), over }; }
  function ccTick(s) {
    const buf = s.bufX * LB;
    // CUBIC (RFC 9438: C = 0.4, beta = 0.7)
    const c = s.cu; let r = linkRound(c.w, buf);
    let lost = r.over || (s.rng() < 1 - Math.pow(1 - s.loss / 100, c.w));
    c.tl += r.rtt / 1000;
    if (lost) { c.wmax = c.w; c.w = Math.max(2, c.w * 0.7); c.k = Math.cbrt(c.wmax * 0.3 / 0.4); c.tl = 0; c.ss = false; c.lossN++; }
    else if (c.ss) c.w *= 2;
    else { const cub = 0.4 * Math.pow(c.tl - c.k, 3) + c.wmax, est = c.wmax * 0.7 + (3 * 0.3 / 1.7) * (c.tl / (r.rtt / 1000)); c.w = Math.max(2, Math.min(c.w * 1.5, Math.max(cub, est))); }
    c.tput += r.rate * (1 - s.loss / 100); c.rtt += r.rtt; c.n++; c.last = r;
    // BBR v1 (simplified): pace at gain × max bandwidth, cap inflight at 2 × BDP estimate, ignore loss
    const b = s.bb, now = b.clock || 0, btl = Math.max(0.05, ...b.bw.slice(-10), 0.05), bdp = btl * b.rtmin;
    let gain = 1;
    if (b.mode === 'startup') gain = 2.89;
    else if (b.mode === 'drain') gain = 0.35;
    else if (b.mode === 'probebw') gain = [1.25, 0.75, 1, 1, 1, 1, 1, 1][b.gi % 8];
    b.w = b.mode === 'probertt' ? 4 : Math.max(4, Math.min(gain * bdp, 2 * bdp + (b.mode === 'startup' ? 0 : 0)));
    const rb = linkRound(b.w, buf);
    const delivered = rb.rate * (rb.over ? (LB + buf) / b.w : 1);
    b.bw.push(Math.min(LC, delivered)); if (b.bw.length > 10) b.bw.shift();
    if (rb.rtt <= b.rtmin || now - b.rtAt > 10000) { b.rtmin = rb.rtt; b.rtAt = now; }
    if (b.mode === 'startup') { if (b.bw[b.bw.length - 1] < b.lastBw * 1.25) b.full++; else b.full = 0; b.lastBw = Math.max(b.lastBw, b.bw[b.bw.length - 1]); if (b.full >= 3) b.mode = 'drain'; }
    else if (b.mode === 'drain') { if (rb.rtt < b.rtmin * 1.1) b.mode = 'probebw'; }
    else if (b.mode === 'probebw') { b.gi++; if (now - b.rtAt > 10000) { b.mode = 'probertt'; b.prtUntil = now + 200; } }
    else if (b.mode === 'probertt' && now >= b.prtUntil) { b.mode = 'probebw'; b.rtmin = rb.rtt; b.rtAt = now; }
    b.tput += Math.min(LC, delivered) * (1 - s.loss / 100); b.rtt += rb.rtt; b.n++; b.last = rb;
    b.clock = now + rb.rtt; s.t++;
    s.hist.push({ cw: c.w, cr: r.rtt, bw: b.w, br: rb.rtt, cl: lost }); if (s.hist.length > 120) s.hist.shift();
  }

  Course.register({
    id: 'congestion',
    state: () => ({
      co: { n: 4, fixed: true },
      re: renoInit(),
      fr: { lost: new Set([4]), fast: true, sel: null },
      fa: fairInit(),
      bl: bloatInit(200),
      cc: ccInit(1, 0),
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Congestion collapse', tag: 'Story',
        body: `<p>In October 1986 the link between Lawrence Berkeley Lab and UC Berkeley, about 400 yards (roughly 370 metres) apart, fell from 32 kbit/s to <b>40 bit/s</b>. Nothing was broken. Senders retransmitted whenever a reply was late; late replies meant full queues; retransmissions filled them further. The link stayed busy, but carried mostly <b>duplicates</b>.</p>
               <p>Add senders and watch useful throughput.</p>`,
        note: ['The fix', 'Van Jacobson and Mike Karels\' 1988 paper added <b>RTT-aware timeouts</b>, <b>slow start</b> and <b>additive increase, multiplicative decrease</b> to TCP. Every TCP since descends from it. Recap of TCP basics: ' + cc('tcp', 'TCP: reliable delivery') + '.'],
        scene(api) {
          const st = api.st, co = st.co, CV = curve();
          let live = null, t0 = performance.now();
          const draw = now => {
            const cur = CV[co.fixed ? 'fixed' : 'jac'], pt = cur[co.n - 1];
            let s = '';
            // chart
            const gx = 70, gy = 34, gw = 360, gh = 220, X = n => gx + (n - 1) / 11 * gw, Y = v => gy + gh - v * gh;
            s += axes(gx, gy, gw, gh, 1, [0, 0.25, 0.5, 0.75, 1].map(v => v), '');
            s += T(gx, gy - 12, 'useful share of the link (dashed: how busy it is)', 'nk-s', 'start');
            ['fixed', 'jac'].forEach(k => { const cv = CV[k]; s += poly(cv.map((p, i) => [X(i + 1), Y(p.good)]), k === 'fixed' ? 'var(--bad)' : 'var(--accent)', k === (co.fixed ? 'fixed' : 'jac') ? 3.5 : 1.5, k === (co.fixed ? 'fixed' : 'jac') ? '' : ';opacity:.45'); });
            s += poly(cur.map((p, i) => [X(i + 1), Y(p.util)]), 'var(--ink3)', 1.5, ';stroke-dasharray:4 4');
            s += `<circle cx="${X(co.n)}" cy="${Y(pt.good)}" r="7" style="fill:var(--on)"/>`;
            for (let n = 1; n <= 12; n += 1) s += T(X(n), gy + gh + 16, n, 'nk-s');
            s += T(gx + gw / 2, gy + gh + 32, 'number of senders (each wants 8 packets in flight)', 'nk-s');
            s += T(gx + gw + 10, Y(CV.fixed[11].good) + 4, 'naive', 'nk-b', 'start', 'style="fill:var(--bad);font-size:12px"') + T(gx + gw + 10, Y(CV.jac[11].good) + 4, '1988 TCP', 'nk-b', 'start', 'style="fill:var(--accent);font-size:12px"');
            // live queue picture
            const qx = 508, qy = 40;
            s += T(qx, qy - 14, 'router queue right now', 'nk-s', 'start');
            if (live) {
              const snap = pt.snaps[(((now - t0) / 400) | 0) % pt.snaps.length] || [];
              for (let i = 0; i < 100; i++) { const x = qx + (i % 10) * 16, y = qy + Math.floor(i / 10) * 16, has = i < snap.length; s += R(x, y, 13, 13, has ? (snap[i] ? 'bad' : 'full') : 'alt', 2); }
              s += T(qx, qy + 174, `${snap.length} packets queued`, 'nk-s', 'start', 'style="font-size:10px"') + T(qx, qy + 188, 'teal new · red duplicate', 'nk-s', 'start', 'style="font-size:10px"');
            }
            const y2 = 290;
            s += R(16, y2, 658, 96, pt.good < 0.5 ? 'badsoft' : 'alt', 10);
            s += T(30, y2 + 26, `${co.n} sender${co.n > 1 ? 's' : ''} · ${co.fixed ? 'naive: fixed 30-tick timer, fixed window' : '1988 TCP: adaptive timer + AIMD window'}`, 'nk-b', 'start', 'style="font-size:13px"');
            s += T(30, y2 + 50, `link busy: ${Math.round(pt.util * 100)}%   ·   useful (goodput): ${Math.round(pt.good * 100)}%   ·   duplicates: ${Math.round(pt.dupFrac * 100)}% of traffic`, 'nk-m', 'start');
            s += T(30, y2 + 74, pt.good < 0.5 ? 'Collapse: queue delay outgrew the timer, so every packet is sent two, three times.' : co.n * 8 < 21 ? 'Under capacity: no queue, no waste.' : 'Queue forming, but timers adapt and windows shrink: the link stays useful.', 'nk-s', 'start', 'style="fill:var(--ink)"');
            api.svg(SVG(W, 400, s));
          };
          live = true; anim(api, now => draw(now));
          const o = over(api, slider('co-n', 'senders', 1, 12, co.n) + `<button class="sbtn ${co.fixed ? 'pri' : ''}" data-m="1">Naive senders</button><button class="sbtn ${co.fixed ? '' : 'pri'}" data-m="0">Jacobson's TCP</button>`);
          const sl = o.querySelector('#co-n');
          sl.addEventListener('input', () => { co.n = +sl.value; o.querySelector('#co-n-v').textContent = co.n; api.refresh(); if (co.fixed && curve().fixed[co.n - 1].good < 0.4) api.toast('Busy link, almost no useful data: collapse'); });
          onBtn(o, b => { co.fixed = b.dataset.m === '1'; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); });
        },
        code: st => code(st.co.fixed ? 'The naive sender' : 'The 1988 fix (RFC 6298 timer)', st.co.fixed ? ['def on_tick(now):', '    for seq, sent_at in outstanding.items():', '        if now - sent_at > 30:      # fixed timer', '            resend(seq)            # maybe still queued!', '    while len(outstanding) < 8:     # fixed window', '        send(next_seq())'] : ['def on_ack(seq, now):', '    r = now - sent_at[seq]', '    rttvar = 0.75*rttvar + 0.25*abs(srtt - r)', '    srtt   = 0.875*srtt + 0.125*r', '    rto    = srtt + 4*rttvar      # timer tracks the queue', '    cwnd  += 1/cwnd                # additive increase', 'def on_timeout(seq):', '    cwnd = max(1, cwnd/2)          # multiplicative decrease', '    resend(seq)'], st.co.fixed ? [2, 3] : [4, 7], 'py'),
        panel: st => { const pt = curve()[st.co.fixed ? 'fixed' : 'jac'][st.co.n - 1]; return { title: 'Bottleneck link', rows: [{ k: 'Senders', v: st.co.n }, { k: 'Link utilisation', v: Math.round(pt.util * 100) + '%' }, { k: 'Goodput', sub: 'new data delivered', v: Math.round(pt.good * 100) + '%', hl: true }, { k: 'Drops', sub: 'queue overflow', v: fmt(pt.drops) }], foot: 'A real packet-level simulation: 1 packet per tick, 100-packet queue, 21-tick base round trip. John Nagle predicted this failure in RFC 896 (1984) and called it <b>congestion collapse</b>.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Slow start and AIMD', tag: 'Play',
        body: `<p>TCP can't see the network, so it <b>probes</b>. It may have <b>cwnd</b> (congestion window) packets unacknowledged. ACKs act as a clock: each returning ACK lets a new packet out. It starts at 10 and <b>doubles</b> each round trip (<b>slow start</b>), then adds <b>one</b> per round trip. A loss means a queue overflowed: <b>halve</b>.</p>
               <p>Watch the pipe and the queue. Drop packets yourself.</p>`,
        note: ['Why halve?', 'Additive increase, multiplicative decrease is the only simple rule that makes competing flows converge to a fair share (step 4). Throughput ≈ cwnd × packet size ÷ RTT.'],
        scene(api) {
          const st = api.st, r = st.re; let t0 = performance.now(), last = 0;
          const draw = now => {
            const ph = ((now - t0) % 900) / 900;
            let s = T(20, 22, `the path: ${BDP} packets fill the wire (bandwidth × delay), the router can queue ${QB} more`, 'nk-s', 'start');
            // pipe
            s += R(20, 34, 78, 52, 'dark', 9) + T(59, 58, 'sender', 'nk-wb', 'middle', 'style="font-size:12px"') + T(59, 74, 'cwnd ' + r.cwnd, 'nk-w', 'middle', 'style="font-size:11px"');
            s += R(592, 34, 78, 52, 'dark', 9) + T(631, 64, 'receiver', 'nk-wb', 'middle', 'style="font-size:12px"');
            s += R(108, 38, 150, 44, 'alt', 6) + T(183, 100, 'router queue', 'nk-s');
            s += R(270, 44, 312, 32, 'alt', 16) + T(426, 100, 'the wire (one round trip holds 30)', 'nk-s');
            const inQ = Math.max(0, Math.min(QB, r.cwnd - BDP)), onWire = Math.min(BDP, r.cwnd), over = r.cwnd - BDP - QB;
            for (let i = 0; i < inQ; i++) s += R(246 - i * 9.4, 44, 7, 32, 'hot', 2);
            for (let i = 0; i < onWire; i++) { const x = 276 + ((i / BDP + ph) % 1) * 296; s += R(x, 52, 6, 16, 'full', 2); }
            if (over > 0) s += T(183, 30, `${over} overflow → dropped!`, 'nk-b', 'middle', 'style="fill:var(--bad);font-size:12px"');
            // graph
            const gx = 50, gy = 128, gw = 610, gh = 220, ymax = 64, X = i => gx + i * gw / 59, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh;
            s += axes(gx, gy, gw, gh, ymax, [0, 16, 32, 48, 64], '');
            s += L(gx, Y(BDP), gx + gw, Y(BDP), 'dash') + T(gx + gw - 4, Y(BDP) - 5, 'pipe full (BDP 30)', 'nk-s', 'end');
            s += L(gx, Y(BDP + QB), gx + gw, Y(BDP + QB), 'bad dash') + T(gx + gw - 4, Y(BDP + QB) - 5, 'queue full (45)', 'nk-s', 'end', 'style="fill:var(--bad)"');
            s += poly(r.hist.map((h, i) => [X(i), Y(h.s > 900 ? 999 : h.s)]).filter(p => p[1] > gy), 'var(--bad)', 1.5, ';stroke-dasharray:4 4');
            s += poly(r.hist.map((h, i) => [X(i), Y(h.c)]), 'var(--accent)', 3);
            r.hist.forEach((h, i) => { if (h.l) s += `<circle cx="${X(i)}" cy="${Y(r.hist[i - 1] ? r.hist[i - 1].c : h.c)}" r="4.5" style="fill:var(--bad)"/>`; });
            s += T(gx, gy + gh + 18, 'round trips →', 'nk-s', 'start') + T(gx + gw, gy + gh + 18, 'teal = cwnd · red dashed = ssthresh', 'nk-s', 'end');
            s += R(gx, gy + gh + 28, gw, 32, 'dark', 8) + T(gx + 12, gy + gh + 49, `RTT ${r.rtt}`, 'nk-wb', 'start') + T(gx + gw - 12, gy + gh + 49, esc(r.ev), 'nk-w', 'end');
            api.svg(SVG(W, 470, s));
            if (r.on && now - last > 650) { last = now; renoTick(r); api.refresh(); }
          };
          anim(api, now => draw(now));
          const o = over(api, `<button class="sbtn pri" data-a="p">${r.on ? '❚❚ Pause' : '▶ Run'}</button><button class="sbtn" data-a="d">Drop a packet</button><button class="sbtn" data-a="t">Timeout</button><button class="sbtn ${r.auto ? 'pri' : ''}" data-a="auto">Overflow = loss</button><button class="sbtn" data-a="x">Restart</button>`);
          onBtn(o, (b, d) => {
            if (d.a === 'p') { r.on = !r.on; b.textContent = r.on ? '❚❚ Pause' : '▶ Run'; }
            if (d.a === 'd') renoTick(r, 'dup'); if (d.a === 't') renoTick(r, 'rto');
            if (d.a === 'auto') { r.auto = !r.auto; b.classList.toggle('pri', r.auto); }
            if (d.a === 'x') { const on = r.on, au = r.auto; Object.assign(r, renoInit(), { on, auto: au }); }
            api.refresh();
          });
        },
        code: st => { const r = st.re; return code('Watch it live: ss -ti', [['$ ss -ti dst 198.51.100.7', 'sh'], ['ESTAB 0 0 192.168.1.20:50412 198.51.100.7:443', 'txt'], [`  reno wscale:7,7 rto:204 rtt:40/3 mss:1448`, 'txt'], [`  cwnd:${r.cwnd}${r.ss < 900 ? ' ssthresh:' + r.ss : ''} delivery_rate ${(Math.min(r.cwnd, BDP) * 1448 * 8 / 0.04 / 1e6).toFixed(1)}Mbps`, 'txt'], '', '// per round trip of ACKs:', 'if (cwnd < ssthresh) cwnd *= 2;  // slow start', 'else                cwnd += 1;  // congestion avoidance', '// 3 duplicate ACKs (one packet lost):', 'ssthresh = cwnd / 2; cwnd = ssthresh;', '// retransmission timeout (ACK clock lost):', 'ssthresh = cwnd / 2; cwnd = 1;'], r.ev.startsWith('slow') ? [6] : r.ev.startsWith('cong') ? [7] : r.ev.startsWith('timeout') ? [11] : r.ev.startsWith('loss') ? [9] : [3]); },
        panel: st => { const r = st.re; return { title: 'Connection', rows: [{ k: 'cwnd', sub: 'packets in flight', v: r.cwnd, hl: true }, { k: 'ssthresh', v: r.ss > 900 ? '∞' : r.ss }, { k: 'Packets queued', v: Math.max(0, Math.min(QB, r.cwnd - BDP)) }, { k: 'Average use of the wire', v: r.n ? Math.round(100 * r.sum / r.n / BDP) + '%' : '–' }, { k: 'Losses', v: r.loss }], foot: 'cwnd below 30 leaves the wire partly idle; above 30 the extra packets just wait in the queue, adding delay. That queue is the buffer that lets the sawtooth keep the link busy.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Fast retransmit and recovery', tag: 'Play',
        body: `<p>The receiver ACKs <b>cumulatively</b>: "I have everything before N". When segment 4 is lost, every later arrival triggers the same "ACK 4": a <b>duplicate ACK</b>. Three of them mean "4 is gone, but data still flows", so the sender resends 4 at once (<b>fast retransmit</b>) and only halves cwnd (<b>fast recovery</b>), instead of waiting for a long <b>timeout</b>.</p>
               <p>Click segments to lose them; compare with fast retransmit off.</p>`,
        note: ['SACK', 'Modern TCPs also send <b>selective ACKs</b> ("I have 5–9 too"), so several holes can be repaired in one round trip. Linux also uses RACK, which detects loss by time rather than by counting duplicates.'],
        scene(api) {
          const st = api.st, fr = st.fr;
          const draw = () => {
            const sim = frSim(fr.lost, fr.fast), sx = 210, rx = 540, y0 = 76;
            // time axis with idle gaps squeezed out (a broken axis)
            const ts = [...new Set(sim.ev.flatMap(e => [e.t0, e.t1 ?? e.t0]))].sort((a, b) => a - b), GAPMAX = 14;
            const segs = []; let acc = 0; for (let k = 1; k < ts.length; k++) { const d = ts[k] - ts[k - 1]; segs.push([ts[k - 1], ts[k], d > GAPMAX ? GAPMAX : d, d > GAPMAX]); acc += d > GAPMAX ? GAPMAX : d; }
            const sc = Math.min(3.2, 330 / Math.max(acc, 1));
            const Y = t => { let y = y0; for (const [a, b, len] of segs) { if (t >= b) y += len * sc; else { if (t > a) y += (t - a) / (b - a) * len * sc; break; } } return y; };
            let s = T(20, 22, 'click to lose a segment (first transmission):', 'nk-s', 'start');
            for (let i = 1; i <= NSEG; i++) s += `<g data-id="s${i}">` + R(310 + (i - 1) * 26, 10, 22, 22, fr.lost.has(i) ? 'bad' : 'alt', 5) + T(321 + (i - 1) * 26, 25, i, fr.lost.has(i) ? 'nk-w' : 'nk-m', 'middle', 'style="font-size:11px"') + '</g>';
            s += T(sx, y0 - 14, 'sender', 'nk-b', 'middle') + T(rx, y0 - 14, 'receiver', 'nk-b', 'middle');
            const yEnd = Y(sim.end);
            s += L(sx, y0 - 4, sx, yEnd + 6, 'fat', 'style="stroke:var(--ink3)"') + L(rx, y0 - 4, rx, yEnd + 6, 'fat', 'style="stroke:var(--ink3)"');
            segs.forEach(([a, b, len, cut]) => { if (cut && b - a > 30) { const ym = Y(a) + len * sc / 2; s += T((sx + rx) / 2, ym + 4, `⋯ ${Math.round(b - a)} ms idle ⋯`, 'nk-s', 'middle', 'style="font-size:10px"'); } });
            let lastS = -99, lastA = -99;
            sim.ev.forEach(e => {
              if (e.k === 'd') {
                const x2 = e.lost ? sx + (rx - sx) * 0.55 : rx, y2 = e.lost ? Y(e.t0) + (Y(e.t1) - Y(e.t0)) * 0.55 : Y(e.t1);
                s += L(sx, Y(e.t0), x2, y2, e.retx ? 'on' : e.lost ? 'bad' : 'acc', 'style="stroke-width:' + (e.retx ? 2.5 : 1.6) + '"');
                if (e.lost) s += T(x2 + 6, y2 + 4, '✗', 'nk-b', 'start', 'style="fill:var(--bad)"');
                if (e.retx || Y(e.t0) - lastS >= 10) { s += T(sx - 8, Y(e.t0) + 3.5, (e.retx ? 'resend ' : 'seg ') + e.seq, 'nk-s', 'end', 'style="font-size:9.5px' + (e.retx ? ';fill:var(--on);font-weight:800' : '') + '"'); lastS = Y(e.t0); }
              } else if (e.k === 'a') {
                s += L(rx, Y(e.t0), sx, Y(e.t1), e.dup ? 'on' : 'thin', 'style="stroke-width:' + (e.dup ? 1.4 : 1) + ';' + (e.dup ? '' : 'stroke:var(--ink3)') + '"');
                if (Y(e.t0) - lastA >= 10) { s += T(rx + 8, Y(e.t0) + 3.5, 'ACK ' + e.ack + (e.dup ? ' (dup)' : ''), 'nk-s', 'start', 'style="font-size:9.5px' + (e.dup ? ';fill:var(--on)' : '') + '"'); lastA = Y(e.t0); }
              } else if (e.k === 'fr') s += R(18, Y(e.t0) - 9, 112, 18, 'hot', 9) + T(74, Y(e.t0) + 4, '3rd dup ACK!', 'nk-w', 'middle', 'style="font-size:10px"');
              else if (e.k === 'rto') s += R(18, Y(e.t0) - 9, 112, 18, 'bad', 9) + T(74, Y(e.t0) + 4, `TIMEOUT (${RTO} ms)`, 'nk-w', 'middle', 'style="font-size:10px"');
            });
            s += T(670, yEnd + 4, 'done at ' + Math.round(sim.end) + ' ms', 'nk-b', 'end', 'style="font-size:13px"');
            api.svg(SVG(W, Math.max(440, yEnd + 30), s));
          };
          onId(api, id => { const i = +id.slice(1); fr.lost.has(i) ? fr.lost.delete(i) : fr.lost.add(i); draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn ${fr.fast ? 'pri' : ''}" data-a="fast">Fast retransmit: ${fr.fast ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="none">No losses</button><button class="sbtn" data-a="two">Lose 4 and 9</button>`);
          onBtn(o, (b, d) => {
            if (d.a === 'fast') { fr.fast = !fr.fast; b.classList.toggle('pri', fr.fast); b.textContent = 'Fast retransmit: ' + (fr.fast ? 'ON' : 'OFF'); }
            if (d.a === 'none') fr.lost = new Set(); if (d.a === 'two') fr.lost = new Set([4, 9]);
            draw(); api.refresh();
            const sim = frSim(fr.lost, fr.fast); if (sim.ev.some(e => e.k === 'rto')) api.toast(`A timeout costs ${RTO} ms of silence`);
          });
          draw();
        },
        code: st => { const sim = frSim(st.fr.lost, st.fr.fast); let base = 1000; const lines = ['$ sudo tcpdump -ni wlan0 host 198.51.100.7   (abridged)']; sim.ev.filter(e => e.k === 'd' || e.k === 'a').sort((a, b) => a.t0 - b.t0).slice(0, 22).forEach(e => { const tt = (e.k === 'd' ? e.t0 : e.t0 + D).toFixed(1).padStart(6); if (e.k === 'd') lines.push(`${tt} > seq ${(e.seq - 1) * 1448 + 1}:${e.seq * 1448 + 1}${e.retx ? '  retransmission' : ''}`); else lines.push(`${tt} < ack ${(e.ack - 1) * 1448 + 1}${e.dup ? '  dup ack' : ''}`); }); return code('Packet capture (times in ms)', lines.map(l => [l, l.startsWith('$') ? 'sh' : 'txt']), lines.map((l, i) => /retrans/.test(l) ? i : -1).filter(i => i >= 0)); },
        panel: st => { const sim = frSim(st.fr.lost, st.fr.fast); return { title: 'This transfer (14 segments)', rows: [{ k: 'Finished after', v: Math.round(sim.end) + ' ms', hl: true }, { k: 'Fast retransmits', v: sim.ev.filter(e => e.k === 'fr').length }, { k: 'Timeouts', v: sim.ev.filter(e => e.k === 'rto').length }, { k: 'Duplicate ACKs', v: sim.ev.filter(e => e.k === 'a' && e.dup).length }], foot: `Round trip 40 ms; minimum retransmission timeout ${RTO} ms (Linux's floor). Why wait for <b>three</b> duplicates? One or two can just mean packets were reordered.` }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Sharing a bottleneck fairly', tag: 'Play',
        body: `<p>Two flows share a 100-unit link. Each adds a little when things are fine and backs off when the link overflows. Plot one flow's rate against the other's: the <b>diagonal</b> is fairness, the <b>anti-diagonal</b> is a full link. <b>Additive increase</b> moves parallel to the diagonal; <b>multiplicative decrease</b> moves toward the origin, shrinking the gap every time.</p>
               <p>Run it, then try the other rules.</p>`,
        note: ['Chiu & Jain, 1989', 'They proved AIMD is the only one of these four simple rules that converges to both efficient and fair. Fairness is per <b>flow</b>, though: an app that opens 10 connections gets 10 shares.'],
        scene(api) {
          const st = api.st, f = st.fa; let last = 0;
          const draw = now => {
            if (f.on && now - last > 140) { last = now; fairTick(f); if (f.t % 6 === 0) api.refresh(); }
            let s = '';
            const px = 50, py = 26, ps = 300, X = v => px + v / 120 * ps, Y = v => py + ps - v / 120 * ps;
            s += R(px, py, ps, ps, '', 6);
            s += L(X(0), Y(0), X(120), Y(120), 'acc dash') + T(X(104), Y(110), 'fair', 'nk-s', 'middle', 'style="fill:var(--accent)"');
            s += L(X(0), Y(100), X(100), Y(0), 'bad dash') + T(X(14), Y(94), 'link full', 'nk-s', 'start', 'style="fill:var(--bad)"');
            s += `<circle cx="${X(50)}" cy="${Y(50)}" r="6" style="fill:none;stroke:#3fa34d;stroke-width:2.5"/>`;
            s += poly(f.hist.slice(-80).map(([a, b]) => [X(Math.min(a, 120)), Y(Math.min(b, 120))]), 'var(--on)', 1.6);
            s += `<circle cx="${X(Math.min(f.x[0], 120))}" cy="${Y(Math.min(f.x[1], 120))}" r="7" style="fill:var(--on)"/>`;
            s += T(px + ps / 2, py + ps + 20, 'flow 1 rate →', 'nk-s') + `<text class="nk-s" transform="translate(${px - 14},${py + ps / 2}) rotate(-90)" text-anchor="middle">flow 2 rate →</text>`;
            // time series
            const gx = 400, gy = 26, gw = 270, gh = 140, Xt = i => gx + i / 159 * gw, Yt = v => gy + gh - Math.min(v, 120) / 120 * gh;
            s += R(gx, gy, gw, gh, '', 6) + L(gx, Yt(50), gx + gw, Yt(50), 'thin') + T(gx + gw - 4, Yt(50) - 4, 'fair share 50', 'nk-s', 'end', 'style="font-size:9.5px"');
            s += poly(f.hist.map((h, i) => [Xt(i), Yt(h[0])]), 'var(--accent)', 2) + poly(f.hist.map((h, i) => [Xt(i), Yt(h[1])]), 'var(--on)', 2);
            s += T(gx, gy + gh + 16, 'teal: flow 1 · orange: flow 2 · over time', 'nk-s', 'start');
            const J = jain(f.x);
            s += R(gx, 200, gw, 126, 'alt', 10);
            s += T(gx + 14, 224, 'flow 1: ' + f.x[0].toFixed(0) + '   flow 2: ' + f.x[1].toFixed(0), 'nk-m', 'start');
            s += T(gx + 14, 248, 'Jain fairness index: ' + J.toFixed(2), 'nk-b', 'start', 'style="font-size:13px"');
            s += R(gx + 14, 258, gw - 28, 12, '', 6) + R(gx + 14, 258, (gw - 28) * (J - 0.5) / 0.5, 12, J > 0.95 ? 'good' : 'hot', 6);
            s += T(gx + 14, 290, { aimd: 'AIMD: +3, then ×0.5', aiad: 'AIAD: +3, then −12 (gap never closes)', mimd: 'MIMD: ×1.12, then ×0.5 (ratio never changes)' }[f.alg], 'nk-s', 'start', 'style="fill:var(--ink)"');
            s += T(gx + 14, 310, f.rtt2 ? 'flow 2 has twice the RTT: it grows half as fast' : 'both flows have the same RTT', 'nk-s', 'start');
            api.svg(SVG(W, 360, s));
          };
          anim(api, now => draw(now));
          const o = over(api, `<button class="sbtn" data-a="p">${f.on ? '❚❚' : '▶'}</button>` + [['aimd', 'AIMD'], ['aiad', 'AIAD'], ['mimd', 'MIMD']].map(([k, n]) => `<button class="sbtn ${f.alg === k ? 'pri' : ''}" data-alg="${k}">${n}</button>`).join('') + `<button class="sbtn ${f.rtt2 ? 'pri' : ''}" data-a="rtt">Flow 2: 2× RTT</button><button class="sbtn" data-a="r">Restart unfair</button>`);
          onBtn(o, (b, d) => {
            if (d.alg) { f.alg = d.alg; o.querySelectorAll('[data-alg]').forEach(x => x.classList.toggle('pri', x === b)); f.x = [70, 10]; f.hist = [[70, 10]]; }
            if (d.a === 'p') { f.on = !f.on; b.textContent = f.on ? '❚❚' : '▶'; }
            if (d.a === 'rtt') { f.rtt2 = !f.rtt2; b.classList.toggle('pri', f.rtt2); }
            if (d.a === 'r') { f.x = [70, 10]; f.hist = [[70, 10]]; }
            api.refresh();
          });
        },
        code: st => code('The four candidate rules', ['# every RTT, if the link did not overflow:', 'AI:  x = x + a        # same step for everyone', 'MI:  x = x * (1 + a)  # bigger flows grow faster', '# when the shared link overflows (loss):', 'AD:  x = x - b        # same cut for everyone', 'MD:  x = x * beta     # bigger flows cut more', '', '# fairness index (Jain): 1.0 = perfectly equal', 'J = sum(x)**2 / (n * sum(v*v for v in x))', '$ sysctl net.ipv4.tcp_congestion_control', 'net.ipv4.tcp_congestion_control = cubic'].map((l, i) => i >= 9 ? [l, i === 9 ? 'sh' : 'txt'] : l), st.fa.alg === 'aimd' ? [1, 5] : st.fa.alg === 'aiad' ? [1, 4] : [2, 5], 'py'),
        panel: st => ({ title: 'Shared link (capacity 100)', rows: [{ k: 'Flow 1', v: st.fa.x[0].toFixed(0) }, { k: 'Flow 2', v: st.fa.x[1].toFixed(0) }, { k: 'Total', v: (st.fa.x[0] + st.fa.x[1]).toFixed(0) }, { k: 'Fairness (Jain)', v: jain(st.fa.x).toFixed(2), hl: true }], foot: 'Real TCP flows see losses at slightly different times, which only helps convergence. RTT unfairness is real: a flow to a far-away server gets less of a shared link.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Bufferbloat', tag: 'Play',
        body: `<p>Bigger router buffers sound kind: fewer drops. But loss-based TCP keeps growing until the buffer is <b>full</b>, so a big buffer just becomes a big <b>queue</b>. One upload can add a second of delay to everything else on the link: your video call, your game. This is <b>bufferbloat</b>.</p>
               <p>Drag the buffer size and watch ping times during an upload.</p>`,
        note: ['The cure', '<b>Active queue management</b>: <b>CoDel</b> drops packets once they have waited more than 5 ms for 100 ms, signalling TCP early. Linux\'s <code>fq_codel</code> adds a queue per flow, so small flows skip past bulk ones.'],
        scene(api) {
          const st = api.st, b = st.bl; let last = 0;
          const draw = now => {
            if (b.on && now - last > 110) { last = now; bloatTick(b); api.refresh(); }
            let s = T(20, 22, `10 Mbit/s uplink · base RTT 20 ms · buffer ${b.buf} packets = ${fmt(b.buf * PKT_MS)} ms of queue`, 'nk-s', 'start');
            const h = b.hist[b.hist.length - 1] || { rtt: BASE, q: 0 };
            // queue bar
            s += R(20, 34, 650, 34, 'alt', 8);
            const qf = h.q / Math.max(b.buf, 1);
            s += R(20, 34, 650 * clamp(qf, 0, 1), 34, qf > 0.8 ? 'bad' : 'hot', 8);
            s += T(30, 56, `queue: ${Math.round(h.q)} packets waiting (${fmt(h.q * PKT_MS)} ms)`, 'nk-m', 'start', qf > 0.25 ? 'style="fill:#fff"' : '');
            // latency chart
            const gx = 60, gy = 100, gw = 600, gh = 210, ymax = Math.max(200, Math.min(1300, BASE + b.buf * PKT_MS + 40));
            const t1 = b.t, t0 = t1 - 20000, X = t => gx + (t - t0) / 20000 * gw, Y = v => gy + gh - Math.min(v, ymax) / ymax * gh;
            const ticks = ymax > 800 ? [0, 300, 600, 900, 1200] : ymax > 400 ? [0, 150, 300, 450] : [0, 50, 100, 150, 200];
            s += axes(gx, gy, gw, gh, ymax, ticks.filter(v => v <= ymax), 'ping time while uploading (ms), last 20 s');
            if (150 < ymax) s += L(gx, Y(150), gx + gw, Y(150), 'good dash') + T(gx + 6, Y(150) - 5, 'video calls get bad above ~150 ms', 'nk-s', 'start', 'style="fill:#3fa34d"');
            s += poly(b.hist.filter(p => p.t >= t0).map(p => [X(p.t), Y(p.rtt)]), 'var(--on)', 2.5);
            b.hist.forEach(p => { if (p.loss && p.t >= t0) s += `<circle cx="${X(p.t)}" cy="${Y(p.rtt)}" r="3.5" style="fill:var(--bad)"/>`; });
            const avg = b.hist.length ? b.hist.reduce((a, p) => a + p.rtt, 0) / b.hist.length : BASE;
            s += R(gx, gy + gh + 16, gw, 40, avg > 150 ? 'badsoft' : 'goodsoft', 9) + T(gx + gw / 2, gy + gh + 41, `average ping ${Math.round(avg)} ms · ${b.codel ? 'fq_codel on: queue held near 5 ms' : avg > 150 ? 'bloated: the buffer is a waiting room' : 'healthy'}`, 'nk-b', 'middle', 'style="font-size:13px"');
            api.svg(SVG(W, 380, s));
          };
          anim(api, now => draw(now));
          const BUFS = [10, 20, 50, 100, 200, 500, 1000];
          const o = over(api, slider('bl-b', 'buffer', 0, BUFS.length - 1, BUFS.indexOf(b.buf), 1, b.buf + ' pkts') + `<button class="sbtn ${b.codel ? 'pri' : ''}" data-a="codel">fq_codel</button><button class="sbtn" data-a="p">${b.on ? '❚❚ Pause' : '▶ Run'}</button>`);
          const sl = o.querySelector('#bl-b');
          sl.addEventListener('input', () => { b.buf = BUFS[+sl.value]; o.querySelector('#bl-b-v').textContent = b.buf + ' pkts'; b.hist = []; b.cw = 10; b.ss = 999; api.refresh(); });
          onBtn(o, (bt, d) => {
            if (d.a === 'codel') { b.codel = !b.codel; bt.classList.toggle('pri', b.codel); b.hist = []; if (b.codel) api.toast('CoDel: drop early, keep the queue short'); }
            if (d.a === 'p') { b.on = !b.on; bt.textContent = b.on ? '❚❚ Pause' : '▶ Run'; }
            api.refresh();
          });
        },
        code: st => { const b = st.bl, h = b.hist.slice(-4); return code('Measuring it, then fixing it', [['$ ping 1.1.1.1      # while a big upload runs', 'sh'], ...h.map((p, i) => [`64 bytes from 1.1.1.1: icmp_seq=${Math.round(p.t / 1000)} ttl=57 time=${p.rtt.toFixed(0)} ms`, 'txt']), '', ['$ tc qdisc replace dev eth0 root fq_codel', 'sh'], ['$ tc -s qdisc show dev eth0', 'sh'], [`qdisc ${b.codel ? 'fq_codel 8001: root limit 10240p target 5ms interval 100ms' : 'pfifo 8001: root limit ' + b.buf + 'p'}`, 'txt'], [` dropped ${b.drops}, backlog ${Math.round((h[h.length - 1] || { q: 0 }).q)}p`, 'txt']], [h.length - 1 + 1 > 0 ? h.length : 0]); },
        panel: st => { const b = st.bl, h = b.hist[b.hist.length - 1] || { rtt: BASE, q: 0 }; return { title: 'Upload + ping', rows: [{ k: 'Buffer', v: b.buf + ' packets' }, { k: 'Queue now', v: Math.round(h.q) + ' packets' }, { k: 'Ping now', v: Math.round(h.rtt) + ' ms', hl: true }, { k: 'Upload throughput', v: b.hist.length ? (b.hist.reduce((a, p) => a + p.rate * p.rtt, 0) / b.hist.reduce((a, p) => a + p.rtt, 0)).toFixed(1) + ' Mbit/s' : '–' }], foot: 'Compare throughput at 50 packets and at 1000: almost the same, because the link stays busy either way. The extra buffer buys nothing but delay. (Below one BDP, about 17 packets here, throughput does drop.) Jim Gettys named the problem in 2010.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'CUBIC vs BBR', tag: 'Deep dive',
        body: `<p>Linux's default, <b>CUBIC</b>, is still loss-based: after a loss it regrows along a cubic curve, flat near the last peak <i>W</i><sub>max</sub>, then probing fast. Google's <b>BBR</b> (2016) is <b>model-based</b>: it measures the bottleneck <b>bandwidth</b> and the minimum <b>RTT</b>, and paces at that rate with about one BDP in flight, so it doesn't need a full queue or a loss to find the limit.</p>
               <p>Same link for both: change the buffer and add random loss.</p>`,
        note: ['Trade-offs', 'BBR v1 shrugs off random loss (great on lossy Wi-Fi and long paths) but can be unfair to CUBIC and cause loss in shallow buffers. BBRv2/v3 add loss and ECN signals back. YouTube and google.com traffic run on BBR.'],
        scene(api) {
          const st = api.st, s0 = st.cc; let last = 0;
          const draw = now => {
            if (s0.on && now - last > 90) { last = now; ccTick(s0); if (s0.hist.length % 5 === 0) api.refresh(); }
            const H = s0.hist, buf = s0.bufX * LB;
            let s = '';
            const gx = 60, gw = 610, X = i => gx + i / 119 * gw;
            // inflight chart
            const g1 = 30, h1 = 160, ymax = Math.max(120, LB + buf + 20), Y1 = v => g1 + h1 - Math.min(v, ymax) / ymax * h1;
            s += axes(gx, g1, gw, h1, ymax, [0, 50, 100, 150, 200, 250].filter(v => v <= ymax), 'packets in flight');
            s += L(gx, Y1(LB), gx + gw, Y1(LB), 'dash') + T(gx + gw - 4, Y1(LB) - 4, 'BDP 50', 'nk-s', 'end');
            s += L(gx, Y1(LB + buf), gx + gw, Y1(LB + buf), 'bad dash') + T(gx + gw - 4, Y1(LB + buf) - 4, 'BDP + buffer', 'nk-s', 'end', 'style="fill:var(--bad)"');
            s += poly(H.map((h, i) => [X(i), Y1(h.cw)]), 'var(--on)', 2.2) + poly(H.map((h, i) => [X(i), Y1(h.bw)]), 'var(--accent)', 2.2);
            // rtt chart
            const g2 = 226, h2 = 120, rmax = Math.max(80, LR + buf / LC + 10), Y2 = v => g2 + h2 - Math.min(v, rmax) / rmax * h2;
            s += axes(gx, g2, gw, h2, rmax, [0, 40, 80, 120, 160, 200].filter(v => v <= rmax), 'round-trip time (ms)');
            s += poly(H.map((h, i) => [X(i), Y2(h.cr)]), 'var(--on)', 2.2) + poly(H.map((h, i) => [X(i), Y2(h.br)]), 'var(--accent)', 2.2);
            const c = s0.cu, b = s0.bb, ct = c.n ? c.tput / c.n / LC : 0, bt = b.n ? b.tput / b.n / LC : 0, cr = c.n ? c.rtt / c.n : 0, br = b.n ? b.rtt / b.n : 0;
            const y3 = 366;
            s += R(gx, y3, 296, 50, 'alt', 9) + R(gx + 314, y3, 296, 50, 'alt', 9);
            s += T(gx + 12, y3 + 20, 'CUBIC', 'nk-b', 'start', 'style="fill:var(--on)"') + T(gx + 12, y3 + 39, `throughput ${Math.round(ct * 100)}% · avg RTT ${Math.round(cr)} ms`, 'nk-m', 'start', 'style="font-size:11.5px"');
            s += T(gx + 326, y3 + 20, 'BBR · ' + b.mode, 'nk-b', 'start', 'style="fill:var(--accent)"') + T(gx + 326, y3 + 39, `throughput ${Math.round(bt * 100)}% · avg RTT ${Math.round(br)} ms`, 'nk-m', 'start', 'style="font-size:11.5px"');
            api.svg(SVG(W, 428, s));
          };
          anim(api, now => draw(now));
          const BX = [0.25, 0.5, 1, 2, 4], LS = [0, 0.1, 0.5, 1, 2, 5];
          const o = over(api, slider('cc-b', 'buffer', 0, BX.length - 1, BX.indexOf(s0.bufX), 1, s0.bufX + '× BDP') + slider('cc-l', 'random loss', 0, LS.length - 1, LS.indexOf(s0.loss), 1, s0.loss + '%') + `<button class="sbtn" data-a="r">Restart</button>`);
          const reset = () => { const bx = st.cc.bufX, ls = st.cc.loss; st.cc = ccInit(bx, ls); Object.assign(s0, st.cc); st.cc = s0; api.refresh(); };
          o.querySelector('#cc-b').addEventListener('input', e => { s0.bufX = BX[+e.target.value]; o.querySelector('#cc-b-v').textContent = s0.bufX + '× BDP'; reset(); });
          o.querySelector('#cc-l').addEventListener('input', e => { s0.loss = LS[+e.target.value]; o.querySelector('#cc-l-v').textContent = s0.loss + '%'; reset(); });
          onBtn(o, (b, d) => { if (d.a === 'r') reset(); });
        },
        code: st => { const b = st.cc.bb, btl = Math.max(0.05, ...b.bw.slice(-10)); return code('Switching and inspecting (Linux)', [['$ sysctl -w net.ipv4.tcp_congestion_control=bbr', 'sh'], ['$ ss -ti dst 198.51.100.7', 'sh'], [`  bbr wscale:7,7 rtt:${b.last ? b.last.rtt.toFixed(1) : 40}/1.2 mss:1448 cwnd:${Math.round(b.w)}`, 'txt'], [`  bbr:(bw:${(btl * 1500 * 8 / 1000).toFixed(1)}Mbps,mrtt:${b.rtmin.toFixed(1)},pacing_gain:${b.mode === 'startup' ? 2.89 : b.mode === 'probebw' ? [1.25, 0.75, 1, 1, 1, 1, 1, 1][(b.gi + 7) % 8] : 1},cwnd_gain:${b.mode === 'startup' ? 2.89 : 2})`, 'txt'], '', '# CUBIC window, t = seconds since the last loss', 'W(t) = C*(t - K)**3 + W_max     # C = 0.4', 'K = (W_max * (1 - beta) / C) ** (1/3)   # beta = 0.7', '# BBR: model the pipe, then pace to it', 'btl_bw  = max(delivery_rate over last 10 RTTs)', 'rt_prop = min(rtt over last 10 s)', 'pacing_rate = pacing_gain * btl_bw    # 1.25, 0.75, 1 ×6', 'inflight_cap = 2 * btl_bw * rt_prop'], [3, 11], 'py'); },
        panel: st => { const c = st.cc.cu, b = st.cc.bb; return { title: `Buffer ${st.cc.bufX}× BDP · loss ${st.cc.loss}%`, rows: [{ k: 'CUBIC throughput', v: c.n ? Math.round(c.tput / c.n / LC * 100) + '%' : '–' }, { k: 'CUBIC avg RTT', v: c.n ? Math.round(c.rtt / c.n) + ' ms' : '–' }, { k: 'BBR throughput', v: b.n ? Math.round(b.tput / b.n / LC * 100) + '%' : '–', hl: true }, { k: 'BBR avg RTT', v: b.n ? Math.round(b.rtt / b.n) + ' ms' : '–', hl: true }], foot: 'Each algorithm runs alone on a 15 Mbit/s, 40 ms path, simulated one round trip at a time. Both models are simplified (no CUBIC fast convergence, BBR v1 state machine only), but the shapes are the real ones.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>TCP shares the network by probing: slow start, additive increase, halve on loss, and repair single losses fast. AIMD makes flows fair; big dumb buffers make them slow; CUBIC and BBR are today's refinements. Click a slab. Next: what the web actually sends over these connections.</p>`,
        quiz: [
          { q: 'Why did the 1986 links collapse even though they were 100% busy?', o: ['Cables were cut', 'They carried mostly duplicate retransmissions', 'Routers ran out of memory', 'DNS failed'], a: 1, why: 'Fixed timers fired while packets were still queued, so each packet was sent several times.' },
          { q: 'A sender gets three duplicate ACKs for segment 20. Reno does what?', o: ['Waits for the timeout', 'Resends 20 now and halves cwnd', 'Resets cwnd to 1', 'Closes the connection'], a: 1, why: 'Fast retransmit + fast recovery: data is still flowing, so only halve.' },
          { q: 'Making a router buffer 10× bigger mostly…', o: ['Doubles upload speed', 'Adds queueing delay for everyone', 'Prevents all congestion', 'Makes TCP fairer'], a: 1, why: 'Loss-based TCP fills whatever buffer exists: bufferbloat.' },
        ],
        scene(api) { recap(api, [['bbr', 'BBR', 'model bandwidth + min RTT, pace to it'], ['bloat', 'BUFFERS', 'big queues = big delay; CoDel fixes'], ['fair', 'AIMD', 'converges to equal shares'], ['fr', 'FAST RTX', '3 dup ACKs → resend, halve'], ['ss', 'SLOW START', 'double per RTT, then +1'], ['coll', 'COLLAPSE', '1986: busy links, no goodput']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'cwnd', sub: 'packets in flight', v: 'window' }, { k: 'Slow start', sub: 'exponential probe', v: '×2' }, { k: 'AIMD', sub: '+1 / ×½', v: 'fair' }, { k: 'Fast retransmit', sub: '3 dup ACKs', v: '1 RTT' }, { k: 'Bufferbloat', sub: 'full queues', v: 'fq_codel' }, { k: 'BBR', sub: 'model-based', v: 'pacing' }] }),
      },
    ],
  });
})();
