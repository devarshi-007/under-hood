// Lesson · Consensus with Raft
// ── shared Distributed-Systems kit (guarded: identical copy in each dist lesson, load order doesn't matter) ──
window.DSK = window.DSK || (() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .dsk-t{fill:var(--ink);font:600 12px var(--sans)} svg .dsk-b{fill:var(--ink);font:800 14px var(--sans)} svg .dsk-h{fill:var(--ink);font:800 17px var(--sans)}
    svg .dsk-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dsk-m{fill:var(--ink);font:700 12px var(--mono)} svg .dsk-w{fill:#fff;font:700 12px var(--mono)} svg .dsk-wb{fill:#fff;font:800 13px var(--sans)}
    svg .dsk-dk{fill:#2a1d00;font:700 12px var(--mono)} svg .dsk-bad{fill:var(--bad)} svg .dsk-acc{fill:var(--accent)} svg .dsk-onf{fill:#b87700}
    :root[data-theme=dark] svg .dsk-onf{fill:var(--on)}
    svg .dsk-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dsk-x.alt{fill:var(--panel2)} svg .dsk-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsk-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .dsk-x.hot{fill:var(--on);stroke:var(--on)} svg .dsk-x.bad{fill:var(--bad);stroke:var(--bad)}
    svg .dsk-x.badsoft{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad)}
    svg .dsk-x.ink{fill:#2a2c33;stroke:#2a2c33} :root[data-theme=dark] svg .dsk-x.ink{fill:#3b3f4b;stroke:#4a4f5c} svg .dsk-x.teal{fill:var(--accent);stroke:var(--accent)} svg .dsk-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
    svg .dsk-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3} svg .dsk-x.none{fill:transparent;stroke:none}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .dsk-x,svg [data-id]:hover .dsk-n{stroke:var(--accent);stroke-width:3}
    svg .dsk-n{fill:var(--panel);stroke:var(--ink);stroke-width:2.2} svg .dsk-n.lead{fill:var(--accent);stroke:var(--accent-ink)} svg .dsk-n.cand{fill:var(--on);stroke:#9a6200}
    svg .dsk-n.down{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:5 4} svg .dsk-n.bad{fill:var(--bad);stroke:var(--bad)} svg .dsk-n.soft{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsk-n.warm{fill:var(--on-soft);stroke:var(--on)}
    svg .dsk-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dsk-l.acc{stroke:var(--accent)} svg .dsk-l.on{stroke:var(--on);stroke-width:3} svg .dsk-l.bad{stroke:var(--bad);stroke-width:2.5}
    svg .dsk-l.dash{stroke-dasharray:6 5} svg .dsk-l.thin{stroke-width:1;stroke:var(--line)} svg .dsk-l.ink{stroke:var(--ink)} svg .dsk-l.fat{stroke-width:7;stroke-linecap:round}
    svg .dsk-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
    svg .dsk-l.cut{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:3 6}
    svg .dsk-hit{stroke:transparent;stroke-width:16;fill:none;cursor:pointer} svg [data-id]:hover .dsk-l{stroke:var(--accent)}
    svg .dsk-msg{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .dsk-msg.acc{fill:var(--accent)} svg .dsk-msg.bad{fill:var(--bad)} svg .dsk-msg.ink{fill:var(--ink);stroke:var(--panel)}
    svg .dsk-msg.soft{fill:var(--panel);stroke:var(--ink)} svg .dsk-msg.blue{fill:#4f6fd8} svg .dsk-msg.pink{fill:#c43d70}
    svg .dsk-blink{animation:blink 1.1s infinite} svg .dsk-pop{animation:dskpop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
    @keyframes dskpop{from{transform:scale(.4);opacity:0}}
    svg .dsk-ar{fill:var(--ink3)} svg .dsk-arA{fill:var(--accent)} svg .dsk-arO{fill:var(--on)} svg .dsk-arB{fill:var(--bad)} svg .dsk-arK{fill:var(--ink)}
    .dsk-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .dsk-sl input{width:110px} .dsk-sl.sm{padding:6px 9px;gap:5px} .dsk-sl.sm input{width:58px} .dsk-sl.sm b{min-width:18px} .dsk-sl b{min-width:34px;text-align:right}
    .dsk-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;pointer-events:none} .dsk-row>*{pointer-events:auto}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('dsk-a', 'dsk-ar')}${mk('dsk-aA', 'dsk-arA')}${mk('dsk-aO', 'dsk-arO')}${mk('dsk-aB', 'dsk-arB')}${mk('dsk-aK', 'dsk-arK')}</defs>${s}</svg>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="dsk-x ${cls}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, cls = 'dsk-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="dsk-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#dsk-a${ar === 1 ? '' : ar})"` : ''}/>`;
  const C = (x, y, r, cls = 'dsk-n', ex = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
  const KW = /^(def|return|if|elif|else|while|for|in|not|and|or|import|from|class|try|except|finally|with|as|None|True|False|func|go|select|case|switch|var|const|type|struct|range|nil|break|continue|int|long|void|new|null|true|false|function|let|await|async|BEGIN|COMMIT|INSERT|INTO|VALUES|UPDATE|SET|WHERE|SELECT|FROM|ON|CONFLICT|DO|NOTHING|ROLLBACK)$/;
  function hl(line, lang = 'py') {
    const re = lang === 'sh' || lang === 'py' ? /(#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_][\w]*)|(\b\d+(?:\.\d+)?\b)/g
      : lang === 'sql' ? /(--.*$)|('[^']*')|([A-Za-z_]\w*)|(\b\d+\b)/g
      : /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
      else if (m[3]) out += lang !== 'sh' && KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : esc(m[3]);
      else out += `<span class="n">${m[4]}</span>`;
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  }
  const code = (title, src, lang, hlI = []) => ({ title, lines: src.map(l => hl(l, lang)), hl: hlI });
  const PAL = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0'];
  // pointerdown, not click: animated scenes redraw every frame, which would swallow a click
  const onClick = (api, fn) => api.stage.addEventListener('pointerdown', e => { if (e.button) return; const g = e.target.closest('[data-id]'); if (g) { e.preventDefault(); fn(g.dataset.id, g, e); } });
  const timers = api => { const ts = []; const o = { after(ms, f) { ts.push(setTimeout(f, ms)); }, every(ms, f) { const h = setInterval(f, ms); ts.push(h); return h; }, clear() { ts.forEach(h => { clearTimeout(h); clearInterval(h); }); ts.length = 0; } }; api.onLeave(o.clear); return o; };
  // overlay: buttons carry data-b, sliders carry data-s; fn(id, el, overlay)
  const bar = (api, html, fn, pos = 'bottom') => {
    const o = api.overlay(html, pos);
    if (o._dskC) { o.removeEventListener('click', o._dskC); o.removeEventListener('input', o._dskI); }   // re-used overlay: drop old handlers
    o._dskC = e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); };
    o._dskI = e => { const s = e.target.closest('[data-s]'); if (s) { const lb = s.parentElement.querySelector('b'); fn(s.dataset.s, s, o); if (lb && s._fmt) lb.innerHTML = s._fmt(+s.value); } };
    o.addEventListener('click', o._dskC); o.addEventListener('input', o._dskI);
    o.querySelectorAll('[data-s]').forEach(s => { const f = FMT[s.dataset.s]; if (f) s._fmt = f; });
    return o;
  };
  const FMT = {};
  const btn = (id, label, pri, cls = '') => `<button class="sbtn ${pri ? 'pri' : ''} ${cls}" data-b="${id}">${label}</button>`;
  const sld = (id, label, min, max, val, step = 1, fmt = v => v, cls = '') => { FMT[id] = fmt; return `<label class="dsk-sl ${cls}">${label} <input type="range" data-s="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b>${fmt(+val)}</b></label>`; };
  const row = h => `<div class="dsk-row">${h}</div>`;
  const setPri = (o, sel, on) => o.querySelectorAll(sel).forEach(b => b.classList.toggle('pri', on(b)));
  // animation loop: f(dt ms), auto-stopped when the step changes
  const loop = (api, f) => {
    let raf = 0, last = 0, on = false;
    const fr = t => { const dt = last ? Math.min(50, t - last) : 16; last = t; f(dt); if (on) raf = requestAnimationFrame(fr); };
    const o = { start() { if (on) return; on = true; last = 0; raf = requestAnimationFrame(fr); }, stop() { on = false; cancelAnimationFrame(raf); }, get on() { return on; } };
    api.onLeave(o.stop); return o;
  };
  // ── tiny message network: crashed nodes, cut links, per-message delay ──
  const lk = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  function Net() {
    return {
      t: 0, msgs: [], down: new Set(), cut: new Set(), seq: 0,
      ok(a, b) { return !this.down.has(a) && !this.down.has(b) && !this.cut.has(lk(a, b)); },
      send(a, b, kind, data = {}, delay = 40) { if (this.down.has(a)) return null; const m = { id: ++this.seq, a, b, kind, data, t0: this.t, t1: this.t + delay, dead: false }; this.msgs.push(m); return m; },
      // advance time; deliver(m) for arrivals. Messages over a cut link or to a crashed node die (shown briefly in red)
      step(dt, deliver) {
        this.t += dt; const now = this.t, keep = [];
        for (const m of this.msgs) {
          if (m.dead) { if (now - m.deadAt < 260) keep.push(m); continue; }
          if (this.cut.has(lk(m.a, m.b)) || m.drop) { m.dead = true; m.deadAt = now; m.dieF = Math.min(1, (now - m.t0) / (m.t1 - m.t0)); keep.push(m); continue; }
          if (now >= m.t1) { if (!this.down.has(m.b)) deliver(m); else { m.dead = true; m.deadAt = now; m.dieF = 1; keep.push(m); } continue; }
          keep.push(m);
        }
        this.msgs = keep;
      },
      clear() { this.msgs = []; },
      // draw in-flight messages between node positions P[i] = [x,y]
      draw(P, cls = () => '', r = 6) {
        return this.msgs.map(m => {
          const f = m.dead ? m.dieF : Math.min(1, Math.max(0, (this.t - m.t0) / (m.t1 - m.t0)));
          const [x1, y1] = P[m.a], [x2, y2] = P[m.b];
          const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
          if (m.dead) return `<g opacity="${Math.max(0, 1 - (this.t - m.deadAt) / 260)}"><circle class="dsk-msg bad" cx="${x}" cy="${y}" r="${r + 1}"/><text class="dsk-w" x="${x}" y="${y + 4}" text-anchor="middle" style="font-size:10px">✕</text></g>`;
          return `<circle class="dsk-msg ${cls(m)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
        }).join('');
      },
    };
  }
  const ring = (n, cx, cy, r, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i * 2 * Math.PI / n), cy + r * Math.sin(a0 + i * 2 * Math.PI / n)]);
  // 32-bit hash (FNV-1a + murmur3 finaliser) for sharding demos
  const hash32 = s => { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { esc, SVG, R, T, L, C, hl, code, PAL, onClick, timers, bar, btn, sld, row, setPri, loop, Net, lk, ring, hash32, rng };
})();
(() => {
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, Net, lk, ring } = window.DSK;
  const W = 680;
  const TC = ['#8a8f99', '#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0']; // colour per term
  const tcol = t => TC[t % TC.length];

  // ═════════ a real Raft simulation (5 nodes) ═════════
  // timings in simulated ms; the animation runs ~12x slower than a real cluster
  const HB = 600, ET = [1500, 5000], DLY = [280, 400];
  function newRaft(n = 5, opt = {}) {
    const r = {
      n, now: 0, net: Net(), nodes: [], fixed: false, elections: 0, log: [], cmdN: 0, last: '', lastKind: '',
      rnd(a, b) { return this.fixed ? (a + b) / 2 : a + Math.random() * (b - a); },
    };
    for (let i = 0; i < n; i++) r.nodes.push({ id: i, state: 'F', term: 0, votedFor: null, log: [], commit: 0, applied: 0, kv: {}, votes: new Set(), deadline: 0, tout: 0, next: [], match: [], hbAt: 0, down: false });
    r.nodes.forEach(nd => resetTimer(r, nd, opt.first === nd.id ? 0.35 : 1));
    return r;
  }
  const lastIdx = nd => nd.log.length, lastTerm = nd => nd.log.length ? nd.log[nd.log.length - 1].term : 0;
  function resetTimer(r, nd, scale = 1) { nd.tout = r.rnd(ET[0], ET[1]) * scale; nd.deadline = r.now + nd.tout; }
  const say = (r, kind, s) => { r.lastKind = kind; r.last = s; r.log.push(s); if (r.log.length > 60) r.log.shift(); };
  const send = (r, a, b, kind, data) => r.net.send(a, b, kind, data, r.rnd(DLY[0], DLY[1]));
  function stepDown(r, nd, term) { if (term > nd.term) { nd.term = term; nd.votedFor = null; } if (nd.state !== 'F') { nd.state = 'F'; resetTimer(r, nd); } }
  function startElection(r, nd) {
    nd.state = 'C'; nd.term++; nd.votedFor = nd.id; nd.votes = new Set([nd.id]); resetTimer(r, nd); r.elections++;
    say(r, 'elect', `S${nd.id + 1} timed out → candidate for term ${nd.term}, asks for votes`);
    r.nodes.forEach(p => p !== nd && send(r, nd.id, p.id, 'RV', { term: nd.term, li: lastIdx(nd), lt: lastTerm(nd) }));
  }
  function becomeLeader(r, nd) {
    nd.state = 'L'; nd.next = r.nodes.map(() => lastIdx(nd) + 1); nd.match = r.nodes.map(() => 0); nd.match[nd.id] = lastIdx(nd);
    say(r, 'leader', `S${nd.id + 1} won ${nd.votes.size} of ${r.n} votes → LEADER for term ${nd.term}`);
    heartbeat(r, nd);
  }
  function heartbeat(r, nd) {
    nd.hbAt = r.now + HB;
    r.nodes.forEach(p => { if (p === nd) return; const pi = nd.next[p.id] - 1; send(r, nd.id, p.id, 'AE', { term: nd.term, pi, pt: pi > 0 ? nd.log[pi - 1].term : 0, ent: nd.log.slice(pi, pi + 4).map(e => ({ ...e })), lc: nd.commit }); });
  }
  function advanceCommit(r, nd) {
    for (let N = lastIdx(nd); N > nd.commit; N--) {
      if (nd.log[N - 1].term !== nd.term) break;
      const cnt = r.nodes.filter(p => (p === nd ? lastIdx(nd) : nd.match[p.id]) >= N).length;
      if (cnt > r.n / 2) { nd.commit = N; say(r, 'commit', `entry ${N} stored on ${cnt} of ${r.n} → COMMITTED`); break; }
    }
  }
  function apply(nd) { while (nd.applied < nd.commit) { const e = nd.log[nd.applied++]; const [k, v] = e.cmd.split('='); nd.kv[k] = v; } }
  function deliver(r, m) {
    const nd = r.nodes[m.b], d = m.data; if (nd.down) return;
    if (d.term > nd.term) stepDown(r, nd, d.term);
    if (m.kind === 'RV') {
      const upToDate = d.lt > lastTerm(nd) || (d.lt === lastTerm(nd) && d.li >= lastIdx(nd));
      const grant = d.term === nd.term && (nd.votedFor === null || nd.votedFor === m.a) && upToDate;
      if (grant) { nd.votedFor = m.a; resetTimer(r, nd); }
      else if (!upToDate && d.term === nd.term) say(r, 'deny', `S${nd.id + 1} refuses S${m.a + 1}: its log is less up-to-date`);
      send(r, nd.id, m.a, 'RVR', { term: nd.term, ok: grant });
    } else if (m.kind === 'RVR') {
      if (nd.state === 'C' && d.term === nd.term && d.ok) { nd.votes.add(m.a); if (nd.votes.size > r.n / 2) becomeLeader(r, nd); }
    } else if (m.kind === 'AE') {
      if (d.term < nd.term) { send(r, nd.id, m.a, 'AER', { term: nd.term, ok: false, mi: 0 }); return; }
      if (nd.state !== 'F') { nd.state = 'F'; } resetTimer(r, nd); nd.leader = m.a;
      if (d.pi > lastIdx(nd) || (d.pi > 0 && nd.log[d.pi - 1].term !== d.pt)) { send(r, nd.id, m.a, 'AER', { term: nd.term, ok: false, mi: Math.min(lastIdx(nd), d.pi - 1) }); return; }
      d.ent.forEach((e, k) => { const idx = d.pi + 1 + k; if (nd.log[idx - 1] && nd.log[idx - 1].term !== e.term) { if (idx <= nd.commit) return; nd.log.length = idx - 1; say(r, 'trunc', `S${nd.id + 1} drops conflicting entries from ${idx} on`); } if (!nd.log[idx - 1]) nd.log.push(e); });
      const mi = d.pi + d.ent.length;
      if (d.lc > nd.commit) nd.commit = Math.min(d.lc, mi);
      apply(nd);
      send(r, nd.id, m.a, 'AER', { term: nd.term, ok: true, mi });
    } else if (m.kind === 'AER') {
      if (nd.state !== 'L' || d.term !== nd.term) return;
      if (d.ok) { nd.match[m.a] = Math.max(nd.match[m.a], d.mi); nd.next[m.a] = nd.match[m.a] + 1; advanceCommit(r, nd); apply(nd); }
      else nd.next[m.a] = Math.max(1, Math.min(nd.next[m.a] - 1, d.mi + 1));
    }
  }
  function tick(r, dt) {
    r.now += dt; r.net.t = r.now - dt; r.net.step(dt, m => deliver(r, m));
    r.nodes.forEach(nd => {
      if (nd.down) return;
      if (nd.state === 'L') { if (r.now >= nd.hbAt) heartbeat(r, nd); }
      else if (r.now >= nd.deadline) startElection(r, nd);
    });
  }
  const leaders = r => r.nodes.filter(nd => nd.state === 'L' && !nd.down).sort((a, b) => b.term - a.term);
  function clientWrite(r, which = 'newest') {
    const ls = leaders(r); if (!ls.length) { say(r, 'nolead', 'no leader right now: the client must retry'); return null; }
    const nd = which === 'oldest' ? ls[ls.length - 1] : ls[0];
    const keys = ['x', 'y', 'z']; r.cmdN++; const cmd = keys[(r.cmdN - 1) % 3] + '=' + r.cmdN;
    nd.log.push({ term: nd.term, cmd }); nd.match[nd.id] = lastIdx(nd);
    say(r, 'append', `client → S${nd.id + 1}: "${cmd}" appended at index ${lastIdx(nd)} (uncommitted)`);
    heartbeat(r, nd); return nd;
  }
  function crash(r, i) {
    const nd = r.nodes[i];
    if (nd.down) { nd.down = false; r.net.down.delete(i); nd.state = 'F'; nd.commit = 0; nd.applied = 0; nd.kv = {}; resetTimer(r, nd); say(r, 'restart', `S${i + 1} restarts as follower (term ${nd.term}, log kept on disk)`); }
    else { nd.down = true; r.net.down.add(i); say(r, 'crash', `S${i + 1} crashed`); }
  }
  const partition = (r, A) => { r.net.cut.clear(); for (let a = 0; a < r.n; a++) for (let b = a + 1; b < r.n; b++) if (A.includes(a) !== A.includes(b)) r.net.cut.add(lk(a, b)); };

  // ── drawing ──
  const PR = ring(5, 190, 215, 140);
  function drawRaft(r, o = {}) {
    let s = '';
    for (let a = 0; a < r.n; a++) for (let b = a + 1; b < r.n; b++) { const [x1, y1] = PR[a], [x2, y2] = PR[b], cut = r.net.cut.has(lk(a, b)); s += `<g data-id="l${a}-${b}"><line class="dsk-hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${L(x1, y1, x2, y2, cut ? 'cut' : 'thin')}</g>`; }
    s += r.net.draw(PR, m => m.kind === 'RV' ? '' : m.kind === 'RVR' ? (m.data.ok ? 'acc' : 'bad') : m.kind === 'AE' ? (m.data.ent.length ? 'blue' : 'acc') : 'soft', 6);
    r.nodes.forEach((nd, i) => {
      const [x, y] = PR[i];
      if (!nd.down && nd.state !== 'L') { const f = Math.max(0, (nd.deadline - r.now) / nd.tout), c = 2 * Math.PI * 37; s += `<circle cx="${x}" cy="${y}" r="37" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="${x}" cy="${y}" r="37" fill="none" stroke="${nd.state === 'C' ? 'var(--on)' : 'var(--accent)'}" stroke-width="5" stroke-dasharray="${(f * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>`; }
      if (nd.state === 'L' && !nd.down) s += `<circle cx="${x}" cy="${y}" r="38" fill="none" stroke="var(--accent)" stroke-width="3" class="dsk-blink"/>`;
      s += `<g data-id="n${i}">${C(x, y, 30, 'dsk-n ' + (nd.down ? 'down' : nd.state === 'L' ? 'lead' : nd.state === 'C' ? 'cand' : ''))}${T(x, y - 2, 'S' + (i + 1), nd.state === 'L' && !nd.down ? 'dsk-wb' : 'dsk-b', 'middle')}${T(x, y + 14, nd.down ? '💀' : 'T' + nd.term, nd.state === 'L' && !nd.down ? 'dsk-w' : 'dsk-s', 'middle', 'style="font-size:10px"')}</g>`;
      if (nd.state === 'C' && !nd.down) s += T(x, y + (y > 215 ? 56 : -46), `votes ${nd.votes.size}/${r.n}`, 'dsk-m dsk-onf', 'middle');
    });
    // logs
    const lx = 372, ly = 40, cw = 27, maxE = 10;
    s += T(lx, ly - 12, 'logs  (number = term · solid = committed)', 'dsk-s');
    r.nodes.forEach((nd, i) => {
      const y = ly + i * 40;
      s += T(lx + 2, y + 21, 'S' + (i + 1), 'dsk-b');
      const off = Math.max(0, Math.max(...r.nodes.map(n => n.log.length)) - maxE);
      for (let k = 0; k < maxE; k++) {
        const e = nd.log[k + off], x = lx + 30 + k * cw;
        if (!e) { s += R(x, y + 4, cw - 4, 26, 'ghost', 5); continue; }
        const com = k + off < nd.commit;
        s += `<rect x="${x}" y="${y + 4}" width="${cw - 4}" height="26" rx="5" style="fill:${com ? tcol(e.term) : 'var(--panel)'};stroke:${tcol(e.term)};stroke-width:2;${nd.down ? 'opacity:.45' : ''}"/>` + T(x + (cw - 4) / 2, y + 22, e.term, com ? 'dsk-w' : 'dsk-m', 'middle', 'style="font-size:11px"');
      }
      if (off) s += T(lx + 26, y + 22, '…', 'dsk-s', 'end');
    });
    const ld = r.nodes.find(nd => nd.state === 'L' && !nd.down);
    if (ld) { s += T(lx, ly + 214, `state machine on S${ld.id + 1}: ` + (Object.entries(ld.kv).map(([k, v]) => k + '=' + v).join('  ') || '(empty)'), 'dsk-m'); }
    s += T(340, 410, r.last, 'dsk-b', 'middle');
    if (o.extra) s += o.extra;
    return SVG(W, 425, s);
  }
  // a Raft scene: sim + loop + clicks. ctl = overlay html; fn = handler(extra)
  function raftScene(api, key, mk, ctl, fn) {
    const st = api.st; if (!st[key]) st[key] = mk(); st.paused = false;
    const lp = loop(api, dt => { const r = st[key]; if (!st.paused) tick(r, dt * st.spd); api.svg(drawRaft(r)); if ((r.fr = (r.fr || 0) + 1) % 12 === 0) api.refresh(); });
    onClick(api, id => { const r = st[key]; if (id[0] === 'n') crash(r, +id.slice(1)); else { const [a, b] = id.slice(1).split('-').map(Number), k = lk(a, b); r.net.cut.has(k) ? r.net.cut.delete(k) : r.net.cut.add(k); } api.refresh(); });
    bar(api, btn('pause', st.paused ? '▶ Play' : '⏸ Pause') + ctl, (b, el, o) => {
      const r = st[key];
      if (b === 'pause') { st.paused = !st.paused; el.textContent = st.paused ? '▶ Play' : '⏸ Pause'; }
      else if (b === 'spd') st.spd = +el.value;
      else if (b === 'write') clientWrite(r);
      else if (b === 'wold') clientWrite(r, 'oldest');
      else if (b === 'crashL') { const l = leaders(r)[0]; if (l) crash(r, l.id); else say(r, 'nolead', 'no leader to crash yet'); }
      else if (b === 'split') { const l = leaders(r)[0]; const a = l ? l.id : 0; partition(r, [a, (a + 1) % 5]); say(r, 'part', `partition: {S${a + 1}, S${(a + 1) % 5 + 1}} | the other three`); }
      else if (b === 'heal') { r.net.cut.clear(); r.nodes.forEach(nd => { if (nd.down) crash(r, nd.id); }); say(r, 'heal', 'network healed, everyone back up'); }
      else if (b === 'reset') { st[key] = mk(); }
      else fn && fn(b, el, o, r);
      api.refresh();
    });
    lp.start();
  }
  const raftPanel = key => st => { const r = st[key]; if (!r) return { title: 'Cluster', rows: [] }; const ls = leaders(r); return { title: 'Cluster state', rows: r.nodes.map(nd => ({ k: 'S' + (nd.id + 1), sub: nd.down ? 'crashed' : { F: 'follower', C: 'candidate', L: 'LEADER' }[nd.state], v: `T${nd.term} · log ${nd.log.length} · commit ${nd.commit}`, hl: nd.state === 'L' && !nd.down })).concat([{ k: 'Elections held', v: r.elections }]), foot: ls.length > 1 ? `Two leaders! S${ls[1].id + 1} is a stale leader from term ${ls[1].term}; it can't commit anything.` : 'Click a node to crash/restart it, a link to cut it.' }; };
  const RCODE = {
    elect: [2, 3, 4, 5], leader: [8, 9], append: [12, 13], commit: [15, 16], deny: [6], trunc: [13], crash: [], restart: [],
  };
  const raftCode = key => st => { const r = st[key]; const k = r ? r.lastKind : ''; return code('Raft core (Go-flavoured pseudocode)', [
    'on electionTimeout():',
    '  // follower heard nothing: run!',
    '  term++; state = Candidate',
    '  votedFor = me; votes = 1',
    '  broadcast(RequestVote{term, lastLog})',
    'on RequestVote(c): grant if term ok &&',
    '  not voted && c.log at least as new',
    'on vote(): if ++votes > N/2 {',
    '  state = Leader',
    '  every HB: broadcast(AppendEntries) }',
    'on AppendEntries(l): reset timer;',
    '  if prev entry matches {',
    '    append entries, drop conflicts',
    '    commit = min(l.commit, last) }',
    'leader: when an entry of my term is',
    '  on a majority -> commit, apply',
  ], 'go', { elect: [0, 2, 3, 4], leader: [7, 8, 9], append: [10, 11, 12], commit: [14, 15], deny: [5, 6], trunc: [12] }[k] || []); };

  // ═════════ step 1: why consensus ═════════
  // ═════════ step 6: single-decree Paxos ═════════
  function newPaxos() { return { net: Net(), acc: [0, 1, 2].map(() => ({ promised: 0, an: 0, av: null })), prop: [{ n: 0, v: 'red', ph: 'idle', prom: [], accd: 0 }, { n: 0, v: 'blue', ph: 'idle', prom: [], accd: 0 }], chosen: null, log: [] }; }

  Course.register({
    id: 'raft',
    state: () => ({ why: null, cons: false, paused: false, spd: 1, rfA: null, rfB: null, rfC: null, rfD: null, rfE: null, px: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why consensus?', tag: 'Concept',
        body: `<p>Replicas stay identical if they start equal and apply the <b>same commands in the same order</b>: a <b>replicated state machine</b>. But messages arrive in different orders at different replicas.</p>
               <p>Send two commands, <code>x = x + 1</code> and <code>x = x × 2</code>, and watch replicas diverge. Then turn on <b>consensus</b>: first agree on one log, then apply it.</p>`,
        note: ['Consensus', 'Getting a group of nodes to <b>agree on one value</b> (here: what is entry #k of the log) even if some crash. Everything else in this lesson is how.'],
        scene(api) {
          const st = api.st; const net = Net();
          const P = [[170, 300], [340, 300], [510, 300], [130, 70], [550, 70], [340, 160]]; // replicas 0-2, clients 3-4, sequencer 5
          if (!st.why) st.why = { x: [1, 1, 1], ap: [[], [], []], seq: 0 };
          const S = st.why;
          const draw = () => {
            let s = '';
            if (st.cons) s += node(340, 160, '📜', 'soft', 28) + T(340, 205, 'agreed log', 'dsk-s', 'middle');
            s += `<text x="130" y="80" text-anchor="middle" style="font-size:28px">🧑</text>` + T(130, 106, 'sends x = x + 1', 'dsk-s', 'middle') + `<text x="550" y="80" text-anchor="middle" style="font-size:28px">👩</text>` + T(550, 106, 'sends x = x × 2', 'dsk-s', 'middle');
            s += net.draw(P, m => m.data.op === '+1' ? 'blue' : 'pink', 7);
            const same = S.x.every(v => v === S.x[0]);
            P.slice(0, 3).forEach(([x, y], i) => { s += node(x, y, 'x=' + S.x[i], same ? 'lead' : 'cand', 32) + T(x, y + 52, 'replica ' + (i + 1), 'dsk-s', 'middle'); S.ap[i].forEach((op, k) => s += R(x - 40, y + 60 + k * 22, 80, 18, op === '+1' ? 'acc' : 'on', 5) + T(x, y + 73 + k * 22, op === '+1' ? 'x = x + 1' : 'x = x × 2', 'dsk-m', 'middle', 'style="font-size:10.5px"')); });
            if (S.ap.every(a => a.length === 2)) s += T(340, 30, same ? `all replicas agree: x = ${S.x[0]}` : `replicas DIVERGED: ${S.x.join(', ')}`, same ? 'dsk-b dsk-acc' : 'dsk-b dsk-bad', 'middle');
            api.svg(SVG(W, 410, s));
          };
          function node(x, y, l, cls, r) { return `${C(x, y, r, 'dsk-n ' + cls)}${T(x, y + 5, l, cls === 'lead' ? 'dsk-wb' : 'dsk-b', 'middle')}`; }
          const lp = loop(api, dt => {
            net.step(dt, m => {
              if (m.b === 5) { S.seq++; [0, 1, 2].forEach(i => net.send(5, i, 'ord', m.data, 600 + i * 120)); return; }
              S.ap[m.b].push(m.data.op); S.x[m.b] = m.data.op === '+1' ? S.x[m.b] + 1 : S.x[m.b] * 2; api.refresh();
              if (S.ap.every(a => a.length === 2) && !S.x.every(v => v === S.x[0])) api.toast('Same commands, different order, <b>different state</b>');
            });
            draw();
          });
          bar(api, btn('go', '▶ Send both commands', true) + btn('cons', st.cons ? 'Consensus: ON' : 'Consensus: OFF', st.cons), (b, el) => {
            if (b === 'go') { S.x = [1, 1, 1]; S.ap = [[], [], []]; net.clear();
              if (st.cons) { net.send(3, 5, 'c', { op: '+1' }, 500 + Math.random() * 300); net.send(4, 5, 'c', { op: 'x2' }, 500 + Math.random() * 300); }
              else [0, 1, 2].forEach(i => { net.send(3, i, 'c', { op: '+1' }, 500 + Math.random() * 1200); net.send(4, i, 'c', { op: 'x2' }, 500 + Math.random() * 1200); }); }
            if (b === 'cons') { st.cons = !st.cons; el.textContent = st.cons ? 'Consensus: ON' : 'Consensus: OFF'; el.classList.toggle('pri', st.cons); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('A replicated state machine', ['state = initial', 'for entry in log:        # same log...', '    state = apply(state, entry)', '# ...same order => same state everywhere', '', '# x=1: (+1 then x2) = 4', '#      (x2 then +1) = 3', '', '# consensus decides log[k] for every k'], 'py', st.cons ? [1, 8] : [5, 6]),
        panel: st => { const S = st.why || { x: [1, 1, 1], ap: [[], [], []] }; return { title: 'Replicas', rows: S.x.map((v, i) => ({ k: 'Replica ' + (i + 1), sub: S.ap[i].join(' then ') || 'nothing yet', v: 'x = ' + v })).concat([{ k: 'Agree?', v: S.x.every(v => v === S.x[0]) ? 'yes' : 'NO', hl: true }]), foot: 'The "agreed log" box is cheating: it\'s one machine. Raft builds that log out of several machines, so it survives crashes.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Leader election', tag: 'Play',
        body: `<p><b>Raft</b> (Ongaro &amp; Ousterhout, <b>2014</b>) first elects a <b>leader</b>. Every node starts as a <b>follower</b> with a random <b>election timeout</b> (the ring). If it hears nothing from a leader before it runs out, it becomes a <b>candidate</b>, bumps the <b>term</b> and asks for votes. A majority makes it leader; its <b>heartbeats</b> keep everyone else waiting.</p>
               <p>Watch an election, then crash the leader.</p>`,
        note: ['Terms', 'A <b>term</b> is Raft\'s logical clock: each election starts a new one, and at most one leader can win per term, because each node votes <b>once</b> per term.'],
        scene(api) { raftScene(api, 'rfA', () => newRaft(), btn('crashL', '💀 Crash the leader', true) + btn('heal', 'Revive all') + btn('reset', 'Restart cluster')); },
        code: raftCode('rfA'), panel: raftPanel('rfA'),
      },
      // 3 ─────────────────────────────
      {
        title: 'Split votes & randomness', tag: 'Play',
        body: `<p>If two followers time out together, both become candidates, both vote for themselves and the votes split: nobody gets a majority. Then they time out and try again in a higher term.</p>
               <p>Switch to <b>identical timeouts</b> and start an election storm: the tie repeats forever. Switch back to <b>random</b> timeouts and one node gets a head start and wins.</p>`,
        note: ['Why random works', 'Raft picks each timeout at random from a range (the paper suggests <b>150–300 ms</b>). One node almost always times out first and collects votes before anyone else wakes up.'],
        scene(api) {
          const st = api.st;
          const storm = r => { r.net.clear(); r.nodes.forEach(nd => { nd.state = 'F'; nd.votedFor = null; nd.down = false; r.net.down.clear(); nd.tout = r.fixed ? 3250 : r.rnd(ET[0], ET[1]); nd.deadline = r.now + nd.tout; }); say(r, 'storm', r.fixed ? 'storm: every node times out at the same instant…' : 'storm: random timeouts'); };
          raftScene(api, 'rfB', () => { const r = newRaft(); r.fixed = !!st.fixedB; storm(r); return r; },
            btn('fix', st.fixedB ? 'Timeouts: IDENTICAL' : 'Timeouts: random', st.fixedB) + btn('storm', '🌩 Election storm', true),
            (b, el, o, r) => {
              if (b === 'fix') { st.fixedB = !st.fixedB; r.fixed = st.fixedB; el.textContent = st.fixedB ? 'Timeouts: IDENTICAL' : 'Timeouts: random'; el.classList.toggle('pri', st.fixedB); storm(r); }
              if (b === 'storm') storm(r);
            });
        },
        code: raftCode('rfB'),
        panel: st => { const r = st.rfB; if (!r) return { title: '', rows: [] }; return { title: st.fixedB ? 'Identical timeouts' : 'Random timeouts', rows: [{ k: 'Elections so far', v: r.elections, hl: true }, { k: 'Highest term', v: Math.max(...r.nodes.map(n => n.term)) }, { k: 'Leader', v: leaders(r)[0] ? 'S' + (leaders(r)[0].id + 1) : 'none' }], foot: st.fixedB ? 'Each round: 5 candidates, 5 self-votes, 0 winners. Forever.' : 'Usually settles in the first round.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Log replication', tag: 'Play',
        body: `<p>Clients send commands to the leader. It appends each to its log and ships it in <b>AppendEntries</b> messages (blue). Once a majority stores an entry, the leader marks it <b>committed</b> (solid) and applies it; followers learn the <b>commit index</b> on the next heartbeat.</p>
               <p>Send writes. Crash two followers: writes still commit. Crash a third: they pile up uncommitted.</p>`,
        note: ['Log matching', 'Every AppendEntries includes the index and term of the entry just before the new ones. A follower that doesn\'t match refuses, and the leader backs up until they agree. That keeps all logs identical up to the commit point.'],
        scene(api) { raftScene(api, 'rfC', () => newRaft(5, { first: 0 }), btn('write', '✍ Client write', true) + btn('crashL', 'Crash leader') + btn('heal', 'Revive all') + sld('spd', 'speed', 0.25, 2, api.st.spd, 0.25, v => v + '×', 'sm')); },
        code: raftCode('rfC'), panel: raftPanel('rfC'),
      },
      // 5 ─────────────────────────────
      {
        title: 'Safety: a minority can\'t commit', tag: 'Play',
        body: `<p>Cut the cluster 2 | 3 with the leader on the small side. The old leader keeps accepting writes, but can never reach a <b>majority</b>, so nothing commits. The big side elects a new leader in a <b>higher term</b> and carries on.</p>
               <p>Write to both leaders, then heal. The old leader sees the higher term, steps down, and its uncommitted entries are <b>overwritten</b>.</p>`,
        note: ['Election restriction', 'A node only votes for a candidate whose log is <b>at least as up-to-date</b> as its own. Since every committed entry is on a majority, any new leader already has all of them.'],
        scene(api) {
          const st = api.st;
          raftScene(api, 'rfD', () => { const r = newRaft(5, { first: 0 }); for (let i = 0; i < 300; i++) tick(r, 40); const l = leaders(r)[0]; if (l) { clientWrite(r); for (let i = 0; i < 120; i++) tick(r, 40); } return r; },
            btn('split', '✂ Split 2 | 3', true) + btn('wold', '✍ old leader') + btn('write', '✍ new leader') + btn('heal', 'Heal'));
        },
        code: raftCode('rfD'), panel: raftPanel('rfD'),
      },
      // 6 ─────────────────────────────
      {
        title: 'Paxos, Raft & the real world', tag: 'Deep dive',
        body: `<p><b>Paxos</b> (Lamport, 1989; published 1998) was the original: a proposer picks a ballot number, gets <b>promises</b> from a majority (learning any value already accepted), then asks them to <b>accept</b>. Raft solves the same problem but was designed to be <b>understandable</b>, with a strong leader and one log.</p>
               <p>Run single-decree Paxos: propose red, then blue. Once a value is chosen, later proposers adopt it.</p>`,
        note: ['Where consensus runs', '<b>etcd</b> (Raft) stores all Kubernetes cluster state. <b>ZooKeeper</b> uses Zab, a Paxos cousin. <b>CockroachDB</b> and TiKV run one Raft group per data range; Spanner uses Paxos per split.'],
        scene(api) {
          const st = api.st; if (!st.px) st.px = newPaxos(); const X = st.px;
          const P = [[90, 200], [590, 200], [340, 80], [340, 200], [340, 320]]; // proposers 0,1; acceptors 2,3,4
          const lg = s => { X.log.push(s); if (X.log.length > 30) X.log.shift(); };
          const draw = () => {
            let s = '';
            [0, 1].forEach(p => [2, 3, 4].forEach(a => s += L(...P[p], ...P[a], X.net.cut.has(lk(p, a)) ? 'cut' : 'thin')));
            s += X.net.draw(P, m => ({ prep: '', prom: 'acc', acc: 'blue', accd: 'acc', nack: 'bad' }[m.kind]), 6);
            X.prop.forEach((pr, i) => { const [x, y] = P[i]; s += C(x, y, 34, 'dsk-n ' + (pr.ph === 'chosen' ? 'lead' : pr.ph === 'idle' ? '' : 'cand')) + T(x, y - 4, 'P' + (i + 1), pr.ph === 'chosen' ? 'dsk-wb' : 'dsk-b', 'middle') + T(x, y + 13, pr.n ? 'n=' + pr.n : 'idle', pr.ph === 'chosen' ? 'dsk-w' : 'dsk-s', 'middle'); s += `<circle cx="${x}" cy="${y + 60}" r="12" style="fill:${pr.v === 'red' ? '#d9534f' : '#4f6fd8'}"/>` + T(x, y + 92, { idle: 'wants ' + pr.v, p1: 'phase 1: prepare', p2: 'phase 2: accept ' + pr.v, chosen: 'chosen: ' + pr.v, nack: 'preempted' }[pr.ph], 'dsk-s', 'middle'); });
            X.acc.forEach((a, i) => { const [x, y] = P[2 + i], dn = X.net.down.has(2 + i); s += `<g data-id="a${i}">${R(x - 62, y - 30, 124, 60, dn ? 'ghost' : a.av ? 'acc' : '', 10)}${T(x, y - 12, 'acceptor ' + (i + 1), 'dsk-s', 'middle')}${T(x, y + 5, dn ? 'crashed' : 'promised ' + a.promised, 'dsk-m', 'middle', 'style="font-size:10.5px"')}${T(x, y + 21, a.av ? `accepted (${a.an}, ${a.av})` : 'accepted –', 'dsk-m', 'middle', 'style="font-size:10.5px"')}</g>`; if (a.av) s += `<circle cx="${x + 74}" cy="${y}" r="7" style="fill:${a.av === 'red' ? '#d9534f' : '#4f6fd8'}"/>`; });
            s += T(340, 400, X.log[X.log.length - 1] || 'press a propose button', 'dsk-t', 'middle'); if (X.chosen) s += T(340, 30, `value CHOSEN: ${X.chosen} (accepted by a majority). It can never change.`, 'dsk-b dsk-acc', 'middle');
            api.svg(SVG(W, 420, s));
          };
          const propose = i => { const pr = X.prop[i]; const top = Math.max(pr.n, ...X.acc.map(a => a.promised)); pr.n = (Math.floor(top / 2) + 1) * 2 - (i === 0 ? 1 : 0); if (pr.n <= top) pr.n += 2; pr.ph = 'p1'; pr.prom = []; pr.accd = 0; pr.v = pr.own || (pr.own = pr.v); lg(`P${i + 1} sends prepare(${pr.n})`); [2, 3, 4].forEach(a => X.net.send(i, a, 'prep', { n: pr.n }, 500 + Math.random() * 300)); };
          const lp = loop(api, dt => {
            X.net.step(dt, m => {
              const d = m.data;
              if (m.kind === 'prep') { const a = X.acc[m.b - 2]; if (d.n > a.promised) { a.promised = d.n; X.net.send(m.b, m.a, 'prom', { n: d.n, an: a.an, av: a.av }, 500); } else X.net.send(m.b, m.a, 'nack', { n: a.promised }, 500); }
              else if (m.kind === 'prom') { const pr = X.prop[m.b]; if (pr.ph !== 'p1' || d.n !== pr.n) return; pr.prom.push(d); if (pr.prom.length === 2) { const best = pr.prom.filter(p => p.av).sort((a, b) => b.an - a.an)[0]; if (best) { pr.v = best.av; lg(`P${m.b + 1} learned "${best.av}" was accepted before, so it proposes "${best.av}", not its own`); } else lg(`P${m.b + 1} got a majority of promises; proposes "${pr.v}"`); pr.ph = 'p2'; [2, 3, 4].forEach(a => X.net.send(m.b, a, 'acc', { n: pr.n, v: pr.v }, 500 + Math.random() * 300)); } }
              else if (m.kind === 'acc') { const a = X.acc[m.b - 2]; if (d.n >= a.promised) { a.promised = d.n; a.an = d.n; a.av = d.v; X.net.send(m.b, m.a, 'accd', d, 500); const cnt = {}; X.acc.forEach(x => { if (x.av) cnt[x.an + x.av] = (cnt[x.an + x.av] || 0) + 1; }); if (!X.chosen && Object.values(cnt).some(c => c >= 2)) { X.chosen = d.v; api.toast(`"${d.v}" is <b>chosen</b>`); } } else X.net.send(m.b, m.a, 'nack', { n: a.promised }, 500); }
              else if (m.kind === 'accd') { const pr = X.prop[m.b]; if (pr.ph === 'p2' && d.n === pr.n && ++pr.accd === 2) { pr.ph = 'chosen'; lg(`P${m.b + 1} learns "${pr.v}" is chosen`); } }
              else if (m.kind === 'nack') { const pr = X.prop[m.b]; if (pr.ph === 'p1' || pr.ph === 'p2') { pr.ph = 'nack'; lg(`P${m.b + 1} was preempted by a higher ballot (${d.n})`); } }
              api.refresh();
            });
            draw();
          });
          onClick(api, id => { const k = 2 + +id.slice(1); X.net.down.has(k) ? X.net.down.delete(k) : X.net.down.add(k); });
          bar(api, btn('p1', '🔴 P1 proposes red', true) + btn('p2', '🔵 P2 proposes blue', true) + btn('reset', 'Reset'), b => {
            if (b === 'p1') propose(0); if (b === 'p2') propose(1);
            if (b === 'reset') { st.px = newPaxos(); Object.assign(X, st.px); st.px = X; }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Single-decree Paxos', ['# phase 1 (proposer, ballot n)', 'send prepare(n) to all acceptors', '# acceptor: if n > promised:', '#   promised = n; reply (accepted_n, v)', '# phase 2, after a majority promised:', 'v = value of highest accepted_n', '    or my own value if none', 'send accept(n, v) to all', '# acceptor: if n >= promised: accept', '# chosen = accepted by a majority'], 'py', st.px && st.px.prop.some(p => p.ph === 'p2') ? [4, 5, 6, 7] : [0, 1, 2, 3]),
        panel: st => ({ title: 'Paxos vs Raft', rows: [{ k: 'Paxos decides', v: 'one value' }, { k: 'Raft decides', v: 'a whole log' }, { k: 'Leader', sub: 'Multi-Paxos adds one', v: 'Raft: required' }, { k: 'Fault tolerance', sub: 'both, with 2f+1 nodes', v: 'f crashes' }, { k: 'Chosen here', v: st.px && st.px.chosen ? st.px.chosen : '–', hl: true }], foot: 'Click an acceptor to crash it. With 2 of 3 alive, Paxos still decides; with 1 it waits forever (but never decides wrongly).' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Consensus lets a cluster act like one reliable machine. Raft does it with <b>terms</b>, randomized <b>elections</b>, a single <b>leader</b> replicating a <b>log</b>, and <b>majority</b> commits. 5 nodes survive 2 failures; 3 nodes survive 1.</p>
               <p>Full sandbox: crash nodes, cut links, write, change speed. Next: splitting data across many such groups with <b>sharding</b>.</p>`,
        scene(api) { raftScene(api, 'rfE', () => newRaft(5, { first: 2 }), btn('write', '✍ Write', true) + btn('crashL', 'Crash leader') + btn('split', 'Partition') + btn('heal', 'Heal') + sld('spd', 'speed', 0.25, 2, api.st.spd, 0.25, v => v + '×', 'sm')); },
        panel: raftPanel('rfE'),
        quiz: [
          { q: 'A 5-node Raft cluster is split 2 | 3 with the leader on the 2-node side. What happens to new writes sent to that old leader?', o: ['They commit normally', 'They are appended but never commit; later overwritten', 'They are forwarded to the other side', 'The old leader crashes'], a: 1, why: 'Committing needs a majority (3 of 5). The old leader can only reach 2.' },
          { q: 'Why does Raft randomize election timeouts?', o: ['To save network bandwidth', 'To make split votes unlikely, so one candidate usually wins quickly', 'To encrypt elections', 'Because clocks are unsynchronized'], a: 1, why: 'Identical timeouts make every node a candidate at once, splitting the vote forever.' },
          { q: 'How many node failures can a 5-node Raft cluster tolerate while still committing writes?', o: ['1', '2', '3', '4'], a: 1, why: 'A majority of 5 is 3, so 2 may fail. An even 6th node would not add tolerance.' },
        ],
      },
    ],
  });
})();
