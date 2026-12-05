// Lesson · Time, Clocks & Ordering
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, rng } = window.DSK;
  const W = 680;
  const node = (x, y, label, cls = '', id = '', r = 24) => `<g ${id ? `data-id="${id}"` : ''}>${C(x, y, r, 'dsk-n ' + cls)}${T(x, y + 5, label, cls.includes('lead') || cls.includes('bad') ? 'dsk-wb' : 'dsk-b', 'middle')}</g>`;
  const fmtClock = ms => { ms = ((ms % 86400000) + 86400000) % 86400000; const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, x = Math.floor(ms % 1000); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(x).padStart(3, '0')}`; };
  const fmtOff = ms => (ms >= 0 ? '+' : '−') + (Math.abs(ms) >= 1000 ? (Math.abs(ms) / 1000).toFixed(2) + ' s' : Math.abs(ms).toFixed(1) + ' ms');

  // ───────── space-time diagram engine (Lamport + vector clocks) ─────────
  const NP = 3, COLS = 15, LY = [100, 210, 320], X = c => 90 + c * 38;
  const newD = () => ({ ev: [], msgs: [], col: 0 });
  const lastOf = (d, p) => { for (let i = d.ev.length - 1; i >= 0; i--) if (d.ev[i].p === p) return d.ev[i]; return null; };
  const curL = (d, p) => (lastOf(d, p) || { L: 0 }).L, curV = (d, p) => (lastOf(d, p) || { V: [0, 0, 0] }).V.slice();
  function addLocal(d, p) { if (d.col >= COLS) return null; const V = curV(d, p); V[p]++; const e = { p, col: d.col++, kind: 'local', L: curL(d, p) + 1, V, rule: `local event: C${p + 1} = ${curL(d, p)} + 1 = ${curL(d, p) + 1}` }; d.ev.push(e); return e; }
  function addMsg(d, a, b) {
    if (d.col + 2 > COLS || a === b) return null;
    const Vs = curV(d, a); Vs[a]++; const s = { p: a, col: d.col, kind: 'send', L: curL(d, a) + 1, V: Vs };
    s.rule = `send: C${a + 1} = ${curL(d, a)} + 1 = ${s.L}, stamp message with ${s.L}`;
    d.ev.push(s);
    const Lb = curL(d, b), Vr = curV(d, b).map((v, i) => Math.max(v, Vs[i])); Vr[b]++;
    const r = { p: b, col: d.col + 1, kind: 'recv', L: Math.max(Lb, s.L) + 1, V: Vr, from: d.ev.length - 1 };
    r.rule = `receive: C${b + 1} = max(${Lb}, ${s.L}) + 1 = ${r.L}`;
    d.ev.push(r); d.msgs.push([d.ev.length - 2, d.ev.length - 1]); d.col += 2; return r;
  }
  const leq = (a, b) => a.every((v, i) => v <= b[i]);
  const rel = (a, b) => a === b ? '=' : leq(a.V, b.V) ? '→' : leq(b.V, a.V) ? '←' : '∥';
  const vstr = V => '[' + V.join(',') + ']';
  function randomD(seed) { const r = rng(seed), d = newD(); let guard = 0; while (d.col < COLS - 1 && guard++ < 40) { if (r() < .45) addLocal(d, Math.floor(r() * 3)); else { const a = Math.floor(r() * 3); addMsg(d, a, (a + 1 + Math.floor(r() * 2)) % 3); } } return d; }

  function diagram(api, key, o) {
    const st = api.st; if (!st[key]) st[key] = o.preset ? o.preset() : newD();
    const d = () => st[key];
    let mode = 'local', src = -1;
    const sel = st[key + 'Sel'] = st[key + 'Sel'] || [];
    const draw = () => {
      const D = d(); let s = '';
      const A = sel.length ? D.ev[sel[sel.length - 1]] : null;
      LY.forEach((y, p) => { s += `<g data-id="lane${p}"><rect x="40" y="${y - 26}" width="630" height="52" rx="10" style="fill:${src === p ? 'var(--on-soft)' : 'transparent'}"/>${L(70, y, 665, y, 'ink', 'K')}</g>` + T(30, y + 5, 'P' + (p + 1), 'dsk-b', 'middle'); });
      D.msgs.forEach(([a, b]) => { const ea = D.ev[a], eb = D.ev[b]; s += L(X(ea.col), LY[ea.p], X(eb.col) - 6, LY[eb.p] + (LY[eb.p] > LY[ea.p] ? -8 : 8), 'acc', 'A'); });
      D.ev.forEach((e, i) => {
        let cls = 'dsk-n';
        if (A && o.select) { const r = rel(e, A); cls += r === '=' ? ' cand' : r === '→' ? ' lead' : r === '←' ? ' warm' : ' down'; }
        else cls += e === D.ev[D.ev.length - 1] ? ' cand' : e.kind === 'local' ? '' : ' soft';
        const up = e.col % 2 === 0, y = LY[e.p], ly = up ? y - 16 : y + 26;
        s += `<g data-id="e${i}">${C(X(e.col), y, sel.includes(i) ? 11 : 9, cls)}</g>`;
        const lab = o.labels === 'V' ? vstr(e.V) : o.labels === 'both' ? e.L + ' ' + vstr(e.V) : String(e.L);
        s += T(X(e.col), ly, lab, o.labels === 'L' ? 'dsk-b' : 'dsk-m', 'middle', o.labels !== 'L' ? 'style="font-size:10.5px"' : '');
        if (sel.includes(i)) s += T(X(e.col), up ? y + 28 : y - 18, sel.indexOf(i) === 0 && sel.length > 1 ? 'a' : sel.length > 1 ? 'b' : 'a', 'dsk-b dsk-onf', 'middle');
      });
      const last = D.ev[D.ev.length - 1];
      let msg = o.select ? (sel.length < 2 ? 'click two events to compare them' : '') : mode === 'msg' ? (src < 0 ? 'message mode: click the SENDER lane' : `now click the RECEIVER lane (from P${src + 1})`) : 'click a lane to add a local event';
      if (o.select && sel.length === 2) { const [a, b] = sel.map(i => D.ev[i]), r = rel(a, b); msg = r === '→' ? 'a → b : a happened before b' : r === '←' ? 'b → a : b happened before a' : 'a ∥ b : concurrent, neither could have influenced the other'; }
      s += T(355, 30, msg, 'dsk-b', 'middle');
      if (!o.select && last && last.rule) s += T(355, 384, last.rule, 'dsk-m dsk-onf', 'middle');
      if (o.select && A) s += `<g transform="translate(150,384)">${C(0, -4, 6, 'dsk-n lead')}${T(10, 0, 'happened before', 'dsk-s')}${C(140, -4, 6, 'dsk-n warm')}${T(150, 0, 'happened after', 'dsk-s')}${C(270, -4, 6, 'dsk-n down')}${T(280, 0, 'concurrent', 'dsk-s')}</g>`;
      if (D.col >= COLS - 1 && !o.select) s += T(355, 404, 'diagram full: press Reset', 'dsk-s', 'middle');
      api.svg(SVG(W, 420, s));
    };
    onClick(api, id => {
      const D = d();
      if (id[0] === 'e' && o.select) { const i = +id.slice(1); const k = sel.indexOf(i); if (k >= 0) sel.splice(k, 1); else { sel.push(i); if (sel.length > 2) sel.shift(); } }
      else if (id.startsWith('lane') || (id[0] === 'e' && !o.select)) {
        if (o.select && !o.add) return;
        const p = id.startsWith('lane') ? +id.slice(4) : D.ev[+id.slice(1)].p;
        if (mode === 'local') { if (!addLocal(D, p)) api.toast('Diagram full: press Reset'); }
        else if (src < 0) src = p;
        else { if (p !== src && !addMsg(D, src, p)) api.toast('Diagram full: press Reset'); src = -1; }
      }
      draw(); api.refresh();
    });
    const ctl = (o.add ? btn('local', 'Local event', true) + btn('msg', 'Send message') : '') + btn('rnd', '🎲 Random') + btn('reset', o.select ? 'New diagram' : 'Reset');
    bar(api, ctl, (b, el, ov) => {
      if (b === 'local' || b === 'msg') { mode = b; src = -1; setPri(ov, '[data-b=local],[data-b=msg]', x => x.dataset.b === b); }
      if (b === 'rnd') { if (o.select) { st[key] = randomD(Math.floor(Math.random() * 1e6)); sel.length = 0; } else { const D = d(); if (Math.random() < .4) addLocal(D, Math.floor(Math.random() * 3)); else { const a = Math.floor(Math.random() * 3); addMsg(D, a, (a + 1 + Math.floor(Math.random() * 2)) % 3); } } }
      if (b === 'reset') { st[key] = o.select ? randomD(Math.floor(Math.random() * 1e6)) : newD(); sel.length = 0; src = -1; }
      draw(); api.refresh();
    });
    draw();
  }

  Course.register({
    id: 'clocks',
    state: () => ({ dr: null, warp: 3600, lww: null, skew: -3000, tt: null, eps: 4, wait: true, hmode: 'tt', hlc: null, hskew: -6 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Every clock drifts', tag: 'Play',
        body: `<p>Each computer keeps time with a cheap <b>quartz crystal</b>. No two tick at exactly the same rate: a typical drift of <b>tens of parts per million</b> means a few seconds per day. Speed up time and watch three servers wander apart.</p>
               <p>Press <b>NTP sync</b>: each server asks a time server and corrects itself, but only as accurately as the network delay allows.</p>`,
        note: ['NTP', 'The <b>Network Time Protocol</b> (David Mills, 1985) typically keeps servers within tens of <b>milliseconds</b> over the internet, and much better on a LAN. Never perfectly.'],
        scene(api) {
          const st = api.st;
          if (!st.dr) st.dr = { t: 8 * 3600e3, ppm: [62, -45, 18], off: [0, 0, 0], last: null, sync: [] };
          const S = st.dr, ys = [110, 210, 310];
          const draw = () => {
            let s = R(470, 20, 190, 56, 'ink', 12) + T(565, 42, '⚛ reference time', 'dsk-w', 'middle') + T(565, 64, fmtClock(S.t), 'dsk-wb', 'middle');
            ys.forEach((y, i) => {
              const local = S.t + S.off[i], off = S.off[i];
              const ang = (local / 1000 % 60) / 60 * 2 * Math.PI;
              s += C(70, y, 30, 'dsk-n') + `<line x1="70" y1="${y}" x2="${70 + 22 * Math.sin(ang)}" y2="${y - 22 * Math.cos(ang)}" style="stroke:var(--bad);stroke-width:2"/>` + C(70, y, 3, 'dsk-n ink');
              s += T(115, y - 8, 'server ' + (i + 1) + ` · drift ${S.ppm[i] > 0 ? '+' : ''}${S.ppm[i]} ppm`, 'dsk-s') + T(115, y + 14, fmtClock(local), 'dsk-h');
              // offset bar around a zero line
              const cx = 455, sc = Math.min(120, Math.abs(off) / 500 * 120) * Math.sign(off);
              s += L(cx, y - 22, cx, y + 22, 'ink') + R(Math.min(cx, cx + sc), y - 9, Math.abs(sc), 18, Math.abs(off) > 100 ? 'bad' : 'teal', 4);
              s += T(cx + (off >= 0 ? 1 : -1) * (Math.abs(sc) + 8), y + 5, fmtOff(off), 'dsk-m', off >= 0 ? 'start' : 'end');
            });
            s += T(455, 352, 'offset from true time (±500 ms scale)', 'dsk-s', 'middle');
            S.sync.forEach(m => { const y = ys[m.i]; const p = m.f < .5 ? m.f * 2 : 2 - m.f * 2; s += C(110 + p * 420, y - (p * (y - 48)), 6, 'dsk-msg ' + (m.f < .5 ? '' : 'acc')); });
            api.svg(SVG(W, 380, s));
          };
          const lp = loop(api, dt => {
            const adv = dt * st.warp; S.t += adv;
            S.off = S.off.map((o, i) => o + adv * S.ppm[i] * 1e-6);
            S.sync.forEach(m => { m.f += dt / 900; if (m.f >= 1 && !m.done) { m.done = true; S.off[m.i] = m.err; } });
            S.sync = S.sync.filter(m => !m.done);
            draw(); if ((S.k = (S.k || 0) + 1) % 10 === 0) api.refresh();
          });
          bar(api, sld('warp', 'time warp', 0, 4, [1, 60, 3600, 21600, 86400].indexOf(st.warp), 1, v => ['1×', '1 min/s', '1 h/s', '6 h/s', '1 day/s'][v]) + btn('ntp', '⏱ NTP sync', true), (b, el) => {
            if (b === 'warp') st.warp = [1, 60, 3600, 21600, 86400][+el.value];
            if (b === 'ntp') {
              const r = Math.random;
              S.last = [0, 1, 2].map(i => { const d1 = 8 + r() * 30, d2 = 8 + r() * 30, t0 = S.t + S.off[i], t1 = S.t + d1, t2 = t1 + 1, t3 = t2 + d2 + S.off[i]; const offset = ((t1 - t0) + (t2 - t3)) / 2, delay = (t3 - t0) - (t2 - t1); return { t0, t1, t2, t3, offset, delay, d1, d2 }; });
              S.last.forEach((x, i) => S.sync.push({ i, f: 0, err: S.off[i] + x.offset }));
              api.toast('Corrected, but the error is up to <b>half the delay difference</b>');
            }
            api.refresh();
          });
          lp.start();
        },
        code: st => { const x = st.dr && st.dr.last ? st.dr.last[0] : null; return code('NTP: one request, four timestamps', ['t0 = local_now()    # client sends', 't1 = server receive time', 't2 = server send time', 't3 = local_now()    # client receives', '', 'offset = ((t1 - t0) + (t2 - t3)) / 2', 'delay  = (t3 - t0) - (t2 - t1)', '', x ? `# server 1: offset ${x.offset.toFixed(1)} ms` : '# press NTP sync', x ? `# delay ${x.delay.toFixed(1)} ms, error up to` : '# assumes equal out & back trips', x ? `# |out - back| / 2 = ${(Math.abs(x.d1 - x.d2) / 2).toFixed(1)} ms` : ''], 'py', x ? [5, 8, 9, 10] : [5]); },
        panel: st => { const S = st.dr || { off: [0, 0, 0], ppm: [62, -45, 18] }; const sp = Math.max(...S.off) - Math.min(...S.off); return { title: 'Clock skew', rows: S.off.map((o, i) => ({ k: 'Server ' + (i + 1), sub: S.ppm[i] + ' ppm', v: fmtOff(o) })).concat([{ k: 'Spread (max − min)', v: fmtOff(sp).slice(1), hl: sp > 50 }, { k: '62 ppm per day', v: (62e-6 * 86400).toFixed(1) + ' s' }]), foot: 'Clocks also <b>jump</b>: an NTP correction can move a clock backwards, and leap seconds once crashed many Linux servers (2012).' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Timestamps lie', tag: 'Play',
        body: `<p>Many databases resolve conflicting writes with <b>last-write-wins</b> (LWW): keep the value with the biggest timestamp. Cassandra does this per column. But timestamps come from skewed clocks.</p>
               <p>Server B's clock runs 3 s behind. Alice writes first via A, Bob writes <b>after her</b> via B. Who wins? Drag the skew and try both orders.</p>`,
        note: ['Silent data loss', 'Nothing errors. The later write is just <b>gone</b>, and every replica agrees on the wrong answer. That\'s why Cassandra recommends keeping NTP tight.'],
        scene(api) {
          const st = api.st;
          if (!st.lww) st.lww = { t: 10000, w: [], merged: false };
          const S = st.lww, ax = 160, bx = 520;
          const winner = () => S.w.length ? S.w.reduce((m, w) => w.stamp > m.stamp ? w : m) : null;
          const draw = () => {
            let s = R(250, 18, 180, 44, 'ink', 10) + T(340, 37, 'real time', 'dsk-s', 'middle', 'style="fill:#ccc"') + T(340, 54, (S.t / 1000).toFixed(1) + ' s', 'dsk-wb', 'middle');
            [[ax, 'A', 0], [bx, 'B', st.skew]].forEach(([x, n, sk]) => {
              s += node(x, 130, n, 'lead', '', 30) + T(x, 182, `clock: ${((S.t + sk) / 1000).toFixed(1)} s`, 'dsk-m', 'middle') + T(x, 200, sk ? `(${fmtOff(sk)} skew)` : '(accurate)', 'dsk-s', 'middle');
            });
            s += L(ax + 34, 130, bx - 34, 130, 'dash');
            S.w.forEach((w, i) => { const x = w.via === 'A' ? ax : bx, y = 250 + i * 54; s += R(x - 120, y, 240, 44, 'acc', 10) + T(x - 108, y + 18, `${w.who} writes x = "${w.val}"`, 'dsk-b') + T(x - 108, y + 36, `real ${(w.real / 1000).toFixed(1)} s · stamp ${(w.stamp / 1000).toFixed(1)} s`, 'dsk-s'); s += `<circle cx="${x + 100}" cy="${y + 22}" r="11" style="fill:${w.col}"/>`; });
            if (S.w.length === 2) {
              const win = winner(), lose = S.w.find(w => w !== win), later = S.w[1];
              s += R(140, 370, 400, 64, win === later ? 'acc' : 'badsoft', 12);
              s += T(340, 394, `LWW keeps "${win.val}" (bigger stamp ${(win.stamp / 1000).toFixed(1)} s)`, 'dsk-b', 'middle');
              s += T(340, 418, win === later ? 'Correct: the later write won.' : `${lose.who}'s later write was silently LOST.`, win === later ? 'dsk-t' : 'dsk-b dsk-bad', 'middle');
            } else s += T(340, 400, S.w.length ? 'now the other person writes…' : 'press a write button', 'dsk-s', 'middle');
            api.svg(SVG(W, 450, s));
          };
          const lp = loop(api, dt => { S.t += dt; draw(); });
          const write = (who, via, val, col) => { if (S.w.length >= 2) S.w = []; if (S.w.some(w => w.who === who)) return; const sk = via === 'A' ? 0 : st.skew; S.w.push({ who, via, val, col, real: S.t, stamp: S.t + sk }); if (S.w.length === 2) { const win = winner(); if (win !== S.w[1]) api.toast('Last-write-wins kept the <b>earlier</b> write'); } api.refresh(); };
          bar(api, btn('al', 'Alice writes (A)', true) + btn('bo', 'Bob writes (B)', true) + sld('skew', 'B skew', -5000, 5000, st.skew, 250, v => (v / 1000).toFixed(1) + 's'), (b, el) => {
            if (b === 'al') write('Alice', 'A', 'blue', '#4f6fd8');
            if (b === 'bo') write('Bob', 'B', 'red', '#d9534f');
            if (b === 'skew') { st.skew = +el.value; S.w = []; }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Last-write-wins merge', ['def merge(a, b):', '    # each value has the writer\'s clock', '    if a.timestamp >= b.timestamp:', '        return a', '    return b   # the other is discarded', '', '# Cassandra: cell = (value, timestamp)', '# INSERT ... USING TIMESTAMP <micros>'], 'py', st.lww && st.lww.w.length === 2 ? [2, 3, 4] : []),
        panel: st => { const S = st.lww || { w: [] }; return { title: 'Writes', rows: S.w.map(w => ({ k: w.who + ' "' + w.val + '"', sub: 'via ' + w.via, v: 'real ' + (w.real / 1000).toFixed(1) + ' / ts ' + (w.stamp / 1000).toFixed(1) })).concat([{ k: 'B clock skew', v: fmtOff(st.skew), hl: Math.abs(st.skew) > 0 }]), foot: 'If Bob writes less than 3 s after Alice, his write loses. A skew of milliseconds loses writes that are milliseconds apart.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Lamport clocks', tag: 'Play',
        body: `<p>In <b>1978</b> Leslie Lamport realised we rarely need the real time. We need <b>order</b>. Give each process a counter: <b>tick</b> it on every event, <b>stamp</b> it on every message, and on receive jump to <b>max(mine, message) + 1</b>.</p>
               <p>This is a <b>space-time diagram</b>: time flows right. Click lanes to add events, switch to message mode to send. Counters update live.</p>`,
        note: ['The paper', '"Time, Clocks, and the Ordering of Events in a Distributed System" (Lamport, 1978) is one of the most cited papers in computer science. It also introduced <b>state machine replication</b>.'],
        scene(api) { diagram(api, 'd1', { labels: 'L', add: true }); },
        code: st => { const D = st.d1 || { ev: [] }, e = D.ev[D.ev.length - 1]; return code('Lamport clock: three rules', ['clock = 0   # per-process state (a class field in real code)', '', 'def on_local_event():', '    clock += 1', '', 'def on_send(msg):', '    clock += 1', '    msg.timestamp = clock', '', 'def on_receive(msg):', '    clock = max(clock, msg.timestamp) + 1'], 'py', !e ? [] : e.kind === 'local' ? [2, 3] : [9, 10]); },
        panel: st => { const D = st.d1 || { ev: [] }; return { title: 'Counters now', rows: [0, 1, 2].map(p => ({ k: 'P' + (p + 1), v: curL(D, p), hl: D.ev.length && D.ev[D.ev.length - 1].p === p })).concat([{ k: 'Events', v: D.ev.length }, { k: 'Messages', v: D.msgs ? D.msgs.length : 0 }]), foot: 'The guarantee: if event a could have <b>caused</b> b, then L(a) &lt; L(b). Ties are broken by process id to get a total order.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Happens-before', tag: 'Play',
        body: `<p>Event a <b>happened before</b> b (a → b) if a chain of steps on one process and messages leads from a to b. Otherwise they are <b>concurrent</b> (a ∥ b): neither could have influenced the other.</p>
               <p>Click an event to light up its causal past and future. Then compare two events: Lamport numbers can say L(a) &lt; L(b) even when a ∥ b.</p>`,
        note: ['The catch', 'Lamport clocks are consistent with causality, but you can\'t read causality <b>back</b> from them. For that you need the next idea.'],
        scene(api) { diagram(api, 'd2', { labels: 'L', select: true, preset: () => randomD(42) }); },
        code: st => code('Happens-before (→), defined', ['# a -> b if any of:', '#  1. a, b on the same process,', '#     a comes first', '#  2. a = send(m), b = receive(m)', '#  3. a -> c and c -> b   (transitive)', '', '# a || b  if neither a -> b nor b -> a', '', '# Lamport: a -> b  implies  L(a) < L(b)', '# but L(a) < L(b) does NOT imply a -> b'], 'py', [8, 9]),
        panel: st => { const D = st.d2, sel = st.d2Sel || []; if (!D || sel.length < 2) return { title: 'Compare', rows: [{ k: 'Selected', v: sel.length + ' / 2' }], foot: 'Pick two events.' }; const [a, b] = sel.map(i => D.ev[i]), r = rel(a, b); return { title: 'a vs b', rows: [{ k: 'L(a)', v: a.L }, { k: 'L(b)', v: b.L }, { k: 'Relation', v: r === '→' ? 'a → b' : r === '←' ? 'b → a' : 'a ∥ b', hl: true }, { k: 'Lamport says', v: a.L < b.L ? 'L(a) < L(b)' : a.L > b.L ? 'L(a) > L(b)' : 'equal' }], foot: r === '∥' && a.L !== b.L ? 'See? Different Lamport numbers, yet <b>concurrent</b>.' : '' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Vector clocks', tag: 'Play',
        body: `<p>A <b>vector clock</b> keeps one counter <b>per process</b>. Tick your own entry; on receive take the element-wise <b>max</b>, then tick. Now a → b exactly when V(a) ≤ V(b) in every entry. If neither is ≤, they're <b>concurrent</b>.</p>
               <p>Build a diagram and click two events to compare their vectors.</p>`,
        note: ['In databases', 'Amazon\'s <b>Dynamo</b> (2007) and Riak used vector clocks to spot concurrent writes to a shopping cart, kept both versions ("siblings") and let the app merge them.'],
        scene(api) { diagram(api, 'd3', { labels: 'V', add: true, select: true }); },
        code: st => { const D = st.d3, sel = st.d3Sel || []; const cmp = D && sel.length === 2 ? sel.map(i => D.ev[i]) : null; return code('Vector clock for process i', ['V = [0] * N   # per-process state (a class field in real code)', '', 'def on_event_or_send():', '    V[i] += 1', '', 'def on_receive(msg):', '    V = [max(a, b)'
 , '         for a, b in zip(V, msg.V)]', '    V[i] += 1', '', 'def happened_before(a, b):', '    return (all(x <= y for x, y in zip(a, b))', '            and a != b)', cmp ? `# ${vstr(cmp[0].V)} vs ${vstr(cmp[1].V)}: ${rel(cmp[0], cmp[1]) === '∥' ? 'concurrent' : 'ordered'}` : '# click two events'], 'py', cmp ? [10, 11, 12, 13] : [6, 7]); },
        panel: st => { const D = st.d3, sel = st.d3Sel || []; if (!D || sel.length < 2) return { title: 'Vectors now', rows: [0, 1, 2].map(p => ({ k: 'P' + (p + 1), v: vstr(curV(D || newD(), p)) })), foot: 'Lanes add events; clicking dots selects them for comparison.' }; const [a, b] = sel.map(i => D.ev[i]), r = rel(a, b); return { title: 'Compare', rows: [{ k: 'V(a)', v: vstr(a.V) }, { k: 'V(b)', v: vstr(b.V) }, { k: 'a ≤ b everywhere?', v: leq(a.V, b.V) ? 'yes' : 'no' }, { k: 'b ≤ a everywhere?', v: leq(b.V, a.V) ? 'yes' : 'no' }, { k: 'Verdict', v: r === '→' ? 'a → b' : r === '←' ? 'b → a' : 'concurrent', hl: true }], foot: r === '∥' ? 'Concurrent writes = a real <b>conflict</b> to resolve, not something a timestamp should silently pick.' : '' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'TrueTime & hybrid clocks', tag: 'Deep dive',
        body: `<p>Google <b>Spanner</b> (2012) went the other way: make physical time trustworthy. GPS and atomic clocks in every data centre give <b>TrueTime</b>, which returns an interval [earliest, latest] guaranteed to contain the real time. A commit picks <i>s = latest</i>, then <b>waits</b> until <i>earliest &gt; s</i>, about 2ε.</p>
               <p><b>Hybrid logical clocks</b> (HLC, 2014) mix a physical timestamp with a Lamport counter. CockroachDB uses them.</p>`,
        note: ['Commit wait', 'Spanner\'s uncertainty ε is typically <b>a few milliseconds</b>. Waiting it out guarantees that if T1 commits before T2 starts, s1 &lt; s2: <b>external consistency</b>.'],
        scene(api) {
          const st = api.st;
          const draw0 = { tt: null, hlc: null };
          // ── TrueTime ──
          const ttScene = () => {
            if (!st.tt) st.tt = { t: 0, run: false, phase: 'idle', s1: null, s2: null, t1: 0, t2: 0, c1: 0 };
            const S = st.tt, X0 = 70, sc = 14; // px per ms
            const xs = ms => X0 + ms * sc;
            const draw = () => {
              const e = st.eps, off1 = 0.9 * e, off2 = -0.9 * e;
              let s = T(X0, 26, 'real time (ms) →', 'dsk-s');
              for (let m = 0; m <= 40; m += 5) s += L(xs(m), 34, xs(m), 300, 'thin') + T(xs(m), 318, m, 'dsk-s', 'middle');
              [[100, 'Node 1 (clock +0.9ε fast)', off1], [210, 'Node 2 (clock −0.9ε slow)', off2]].forEach(([y, n, off], k) => {
                s += T(X0, y - 34, n, 'dsk-t');
                s += L(X0, y, xs(40), y, 'ink');
                const now = S.t, c = now + off;
                if (S.phase !== 'idle' && now <= 40) { s += R(xs(c - e), y - 14, 2 * e * sc, 28, 'on', 6) + L(xs(now), y - 20, xs(now), y + 20, 'bad'); }
              });
              s += T(X0, 345, 'orange band = TT.now() on that node; red tick = true time, always inside', 'dsk-s');
              if (S.s1 !== null) s += L(xs(S.s1), 70, xs(S.s1), 280, 'acc dash') + R(xs(S.s1) - 26, 258, 52, 22, 'teal', 6) + T(xs(S.s1), 274, 's1', 'dsk-w', 'middle');
              if (S.s2 !== null) s += L(xs(S.s2), 180, xs(S.s2), 280, 'on dash') + R(xs(S.s2) - 26, 284, 52, 22, 'hot', 6) + T(xs(S.s2), 300, 's2', 'dsk-dk', 'middle');
              if (S.wEnd > S.t1) s += R(xs(S.t1), 126, (Math.min(S.t, S.wEnd) - S.t1) * sc, 10, 'teal', 3) + T(xs(S.t1), 150, 'commit wait', 'dsk-s');
              const lab = { idle: 'press ▶ Run', w1: 'T1 on node 1: s1 = TT.now().latest, waiting…', w1x: 'T1 committed: client told "done"', t2: 'T2 starts on node 2 after T1 finished', done: '' }[S.phase] || '';
              s += T(355, 372, lab, 'dsk-b', 'middle');
              if (S.phase === 'done') s += T(355, 396, S.s2 > S.s1 ? `s1 = ${S.s1.toFixed(1)} < s2 = ${S.s2.toFixed(1)}  ✓  timestamps match real order` : `s2 = ${S.s2.toFixed(1)} < s1 = ${S.s1.toFixed(1)}  ✗  T2 looks OLDER than T1!`, S.s2 > S.s1 ? 'dsk-b dsk-acc' : 'dsk-b dsk-bad', 'middle');
              api.svg(SVG(W, 420, s));
            };
            const lp = loop(api, dt => {
              if (S.phase !== 'idle' && S.phase !== 'done') {
                S.t += dt / 70; const e = st.eps;
                if (S.phase === 'w1' && S.t >= S.wEnd) { S.phase = 'w1x'; S.t2 = S.t + 1; }
                if (S.phase === 'w1x' && S.t >= S.t2) { S.phase = 't2'; S.s2 = S.t2 - 0.9 * e + e; }
                if (S.phase === 't2' && S.t >= S.t2 + 2) { S.phase = 'done'; api.refresh(); if (S.s2 < S.s1) api.toast('Without commit wait, order is <b>broken</b>'); }
              }
              draw();
            });
            const run = () => { const e = st.eps; Object.assign(S, { t: 5, t1: 5, phase: 'w1', s1: 5 + 0.9 * e + e, s2: null }); S.wEnd = st.wait ? S.t1 + 2 * e + 0.2 : S.t1; api.refresh(); };
            bar(api, btn('run', '▶ Run T1 then T2', true) + sld('eps', 'ε', 1, 8, st.eps, 0.5, v => v + 'ms') + btn('wait', st.wait ? 'Commit wait: ON' : 'Commit wait: OFF', st.wait) + btn('mode', 'HLC →'), (b, el) => {
              if (b === 'run') run();
              if (b === 'eps') { st.eps = +el.value; S.phase = 'idle'; S.s1 = S.s2 = null; S.wEnd = 0; }
              if (b === 'wait') { st.wait = !st.wait; el.textContent = st.wait ? 'Commit wait: ON' : 'Commit wait: OFF'; el.classList.toggle('pri', st.wait); S.phase = 'idle'; S.s1 = S.s2 = null; S.wEnd = 0; }
              if (b === 'mode') { st.hmode = 'hlc'; lp.stop(); hlcScene(); }
              api.refresh();
            });
            lp.start();
          };
          // ── HLC ──
          const hlcScene = () => {
            if (!st.hlc) st.hlc = { t: 0, ev: [], st: [{ l: 0, c: 0 }, { l: 0, c: 0 }] };
            const S = st.hlc, ys = [120, 260];
            const pt = i => Math.floor(S.t / 120) + 100 + (i === 1 ? st.hskew : 0);
            const tick = (i, m) => { const p = pt(i), cur = S.st[i]; let l, c; if (!m) { l = Math.max(cur.l, p); c = l === cur.l ? cur.c + 1 : 0; } else { l = Math.max(cur.l, m.l, p); c = l === cur.l && l === m.l ? Math.max(cur.c, m.c) + 1 : l === cur.l ? cur.c + 1 : l === m.l ? m.c + 1 : 0; } S.st[i] = { l, c }; return { l, c, p }; };
            const xOf = t => 60 + ((t - S.t0) / 120) * 18;
            const draw = () => {
              let s = '';
              S.t0 = Math.max(0, S.t - 120 * 32);
              ys.forEach((y, i) => { s += L(50, y, 660, y, 'ink', 'K') + T(30, y + 5, 'N' + (i + 1), 'dsk-b', 'middle') + T(50, y - 50, `physical clock ${pt(i)} ms${i === 1 ? ` (${st.hskew} ms skew)` : ''} · HLC ${S.st[i].l}.${S.st[i].c}`, 'dsk-s'); });
              S.ev.forEach(e => { if (e.to !== undefined) { const a = S.ev[e.from]; s += L(xOf(a.at), ys[a.n], xOf(e.at) - 4, ys[e.n] - 8, 'acc', 'A'); } });
              S.ev.forEach((e, k) => { const x = xOf(e.at); if (x < 50) return; const y = ys[e.n], up = k % 2 === 0; s += C(x, y, 7, 'dsk-n ' + (e.bad ? 'bad' : e.to !== undefined ? 'soft' : '')) + T(x, up ? y - 14 : y + 24, `${e.l}.${e.c}`, 'dsk-m', 'middle', 'style="font-size:10.5px"') + T(x, up ? y + 24 : y - 14, 'pt ' + e.p, 'dsk-s', 'middle', 'style="font-size:9.5px"'); });
              const bad = S.ev.filter(e => e.bad).length;
              s += T(355, 340, bad ? `${bad} receive(s) stamped EARLIER than their send by raw clocks (red). HLC still orders them.` : 'send a message from N1 (fast clock) to N2 (slow clock)', 'dsk-t', 'middle');
              s += T(355, 362, 'label = HLC l.c  (l ≈ physical ms, c = counter)', 'dsk-s', 'middle');
              api.svg(SVG(W, 380, s));
            };
            const add = (n, to) => { const e = { n, at: S.t, ...tick(n) }; S.ev.push(e); if (to !== undefined) { const k = S.ev.length - 1; S.t += 240; const r = { n: to, at: S.t, from: k, to: 1 }; Object.assign(r, tick(to, e)); r.bad = r.p < e.p; S.ev.push(r); } if (S.ev.length > 40) S.ev.splice(0, 2); api.refresh(); };
            if (!S.ev.length) { S.t = 1200; add(0); add(0, 1); }
            const lp = loop(api, dt => { S.t += dt; draw(); });
            bar(api, btn('e1', 'N1 event') + btn('m12', 'N1 → N2', true) + btn('m21', 'N2 → N1', true) + btn('e2', 'N2 event') + btn('mode', '← TrueTime'), b => {
              if (b === 'e1') add(0); if (b === 'e2') add(1);
              if (b === 'm12') add(0, 1); if (b === 'm21') add(1, 0);
              if (b === 'mode') { st.hmode = 'tt'; lp.stop(); ttScene(); }
            });
            lp.start();
          };
          st.hmode === 'hlc' ? hlcScene() : ttScene();
        },
        code: st => st.hmode === 'hlc' ? code('Hybrid logical clock (Kulkarni et al. 2014)', ['def send_or_local():', '    l_old = l', '    l = max(l_old, physical_now())', '    c = c + 1 if l == l_old else 0', '', 'def receive(m):', '    l_old = l', '    l = max(l_old, m.l, physical_now())', '    if l == l_old == m.l:', '        c = max(c, m.c) + 1', '    elif l == l_old: c = c + 1', '    elif l == m.l:   c = m.c + 1', '    else:            c = 0'], 'py', [7]) : code('Spanner commit (simplified)', ['def commit(txn):', '    s = TT.now().latest  # timestamp', '    write_log(txn, s)', '    while TT.now().earliest <= s:', '        sleep()          # commit wait', '    release_locks(txn)', '    reply_to_client("ok")', '', `# epsilon = ${st.eps} ms -> wait ~ ${2 * st.eps} ms`], 'py', st.tt && st.tt.phase === 'w1' ? [3, 4] : [1]),
        panel: st => st.hmode === 'hlc' ? { title: 'HLC vs physical time', rows: [{ k: 'N2 clock skew', v: st.hskew + ' ms' }, { k: 'Events', v: st.hlc ? st.hlc.ev.length : 0 }, { k: 'Raw-time inversions', v: st.hlc ? st.hlc.ev.filter(e => e.bad).length : 0, hl: true }], foot: 'HLC fits in 64 bits, stays within the clock skew of real time, and never goes backwards.' } : { title: 'TrueTime', rows: [{ k: 'ε (uncertainty)', v: st.eps + ' ms' }, { k: 'Commit wait', v: st.wait ? '≈ ' + (2 * st.eps) + ' ms' : 'skipped', hl: !st.wait }, { k: 's1', v: st.tt && st.tt.s1 !== null ? st.tt.s1.toFixed(1) : '–' }, { k: 's2', v: st.tt && st.tt.s2 !== null ? st.tt.s2.toFixed(1) : '–' }], foot: 'Smaller ε means shorter waits. That is why Google invested in GPS receivers and atomic clocks.' },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Physical clocks <b>drift</b> and timestamps from different machines can't be trusted to order events. <b>Lamport clocks</b> give an order consistent with causality; <b>vector clocks</b> detect concurrency exactly; <b>TrueTime</b> and <b>HLC</b> bring physical time back with bounded error.</p>
               <p>Sandbox: both clocks on every event. Next: keeping <b>copies</b> of data in sync.</p>`,
        scene(api) { diagram(api, 'd4', { labels: 'both', add: true }); },
        panel: st => { const D = st.d4 || newD(); return { title: 'Clocks now', rows: [0, 1, 2].map(p => ({ k: 'P' + (p + 1), sub: 'Lamport · vector', v: curL(D, p) + ' · ' + vstr(curV(D, p)) })) }; },
        quiz: [
          { q: 'Two servers\' clocks differ by 2 s and the database uses last-write-wins. What can happen?', o: ['Nothing, NTP fixes it instantly', 'A later write can be silently discarded in favour of an earlier one', 'Both writes are kept automatically', 'The database refuses the write'], a: 1, why: 'LWW trusts timestamps; a write stamped by a slow clock looks older and loses.' },
          { q: 'Event a has Lamport time 3 and event b has Lamport time 5. What do we know?', o: ['a happened before b', 'b did not happen before a', 'a and b are concurrent', 'Nothing at all'], a: 1, why: 'If b → a then L(b) < L(a). Since 5 > 3, b → a is impossible, but a and b may still be concurrent.' },
          { q: 'Vector clocks [2,1,0] and [1,2,0] are…', o: ['ordered: the first happened before', 'ordered: the second happened before', 'concurrent', 'identical events'], a: 2, why: 'Neither is ≤ the other in every entry, so neither event could have influenced the other.' },
        ],
      },
    ],
  });
})();
