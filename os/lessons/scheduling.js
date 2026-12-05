// Lesson · CPU Scheduling
(() => {
  // ── shared OS-course kit (guarded: identical copy in each OS lesson, load order doesn't matter) ──
  window.OSKitA = window.OSKitA || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg .osa-t{fill:var(--ink);font:600 12px var(--sans)} svg .osa-b{fill:var(--ink);font:800 14px var(--sans)} svg .osa-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .osa-s{fill:var(--ink2);font:600 11px var(--mono)} svg .osa-m{fill:var(--ink);font:700 12px var(--mono)} svg .osa-w{fill:#fff;font:700 12px var(--mono)} svg .osa-wb{fill:#fff;font:800 13px var(--sans)}
      svg .osa-dk{fill:#2a1d00;font:700 12px var(--mono)}
      svg .osa-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .osa-x.alt{fill:var(--panel2)} svg .osa-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .osa-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .osa-x.hot{fill:var(--on);stroke:var(--on)} svg .osa-x.bad{fill:var(--bad);stroke:var(--bad)}
      svg .osa-x.ink{fill:var(--ink);stroke:var(--ink)} svg .osa-x.teal{fill:var(--accent);stroke:var(--accent)} svg .osa-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .osa-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
      svg [data-id]{cursor:pointer} svg [data-id]:hover .osa-x{stroke:var(--accent);stroke-width:2.5}
      svg .osa-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .osa-l.acc{stroke:var(--accent)} svg .osa-l.on{stroke:var(--on);stroke-width:3} svg .osa-l.bad{stroke:var(--bad);stroke-width:3}
      svg .osa-l.dash{stroke-dasharray:6 5} svg .osa-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
      svg .osa-blink{animation:blink 1.1s infinite} svg .osa-pop{animation:osapop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes osapop{from{transform:scale(.5);opacity:0}}
      svg .osa-dot{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .osa-ar{fill:var(--ink3)} svg .osa-arA{fill:var(--accent)} svg .osa-arO{fill:var(--on)}
      svg .osa-tr{transition:transform .45s cubic-bezier(.3,1.2,.4,1)}`;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('osa-a', 'osa-ar')}${mk('osa-aA', 'osa-arA')}${mk('osa-aO', 'osa-arO')}</defs>${s}</svg>`;
    const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="osa-x ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, cls = 'osa-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="osa-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#osa-a${ar === 1 ? '' : ar})"` : ''}/>`;
    const KW = /^(int|char|void|return|if|else|while|for|struct|unsigned|long|const|static|pid_t|size_t|ssize_t|NULL|sizeof|break|switch|case|do|include|define|extern|bool|true|false|mov|add|sub|syscall|sysret|sysretq|call|ret|jmp|push|pop|cmp|xor|lea|hlt|cli|in|out|swapgs)$/;
    function hl(line, lang = 'c') {
      const re = lang === 'sh' ? /(#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_][\w.-]*)|(0x[0-9a-fA-F]+|\b\d+\b)/g
        : lang === 'asm' ? /(;.*$)|("(?:[^"\\]|\\.)*")|([A-Za-z_]\w*)|(0x[0-9a-fA-F]+|\b\d+\b)/g
        : /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)')|([A-Za-z_]\w*)|(0x[0-9a-fA-F]+|\b\d+\b)/g;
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
    const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
    const timers = api => { const ts = []; const o = { after(ms, f) { ts.push(setTimeout(f, ms)); }, every(ms, f) { const h = setInterval(f, ms); ts.push(h); return h; }, clear() { ts.forEach(h => { clearTimeout(h); clearInterval(h); }); ts.length = 0; } }; api.onLeave(o.clear); return o; };
    // overlay helper: buttons [{id,label,pri}] or raw html; returns node, wires onclick via data-b
    const bar = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); }); return o; };
    const btn = (id, label, pri) => `<button class="sbtn ${pri ? 'pri' : ''}" data-b="${id}">${label}</button>`;
    return { esc, SVG, R, T, L, hl, code, PAL, onClick, timers, bar, btn };
  })();
  const { SVG, R, T, L, esc, code, PAL, onClick, timers, bar, btn } = window.OSKitA;
  const JC = { A: '#16867d', B: '#c97d06', C: '#4f6fd8', D: '#c43d70', E: '#7a5af5', F: '#3a8f47', G: '#c8602c' };

  // ───────── classic simulator: FIFO / SJF / STCF / RR ─────────
  function simulate(jobs, pol, q) {
    const J = jobs.map(j => ({ ...j, rem: j.burst, start: -1, fin: -1 }));
    const segs = []; let t = 0, cur = null, slice = 0; const rq = [];
    const push = (id, s, e) => { const l = segs[segs.length - 1]; if (l && l.id === id && l.e === s) l.e = e; else segs.push({ id, s, e }); };
    const arrive = t0 => J.filter(j => j.arr === t0).forEach(j => rq.push(j));
    arrive(0);
    while (J.some(j => j.rem > 0) && t < 200) {
      if (pol === 'RR') {
        if (cur && slice >= q) { rq.push(cur); cur = null; }
        if (!cur && rq.length) { cur = rq.shift(); slice = 0; }
      } else if (pol === 'STCF') {
        if (cur) rq.push(cur);
        rq.sort((a, b) => a.rem - b.rem || a.arr - b.arr); cur = rq.shift() || null;
      } else if (!cur) {
        if (pol === 'SJF') rq.sort((a, b) => a.burst - b.burst || a.arr - b.arr);
        cur = rq.shift() || null;
      }
      if (cur) { if (cur.start < 0) cur.start = t; cur.rem--; slice++; push(cur.id, t, t + 1); }
      t++;
      arrive(t);
      if (cur && cur.rem === 0) { cur.fin = t; cur = null; }
    }
    J.forEach(j => { j.tat = j.fin - j.arr; j.resp = j.start - j.arr; });
    return { segs, J, total: t, avgT: J.reduce((a, j) => a + j.tat, 0) / J.length, avgR: J.reduce((a, j) => a + j.resp, 0) / J.length };
  }
  const SETS = {
    mixed: [{ id: 'A', arr: 0, burst: 8 }, { id: 'B', arr: 1, burst: 4 }, { id: 'C', arr: 2, burst: 2 }, { id: 'D', arr: 3, burst: 6 }],
    convoy: [{ id: 'A', arr: 0, burst: 12 }, { id: 'B', arr: 0, burst: 2 }, { id: 'C', arr: 0, burst: 2 }, { id: 'D', arr: 0, burst: 2 }],
  };
  function gantt(S, x0, y0, w, upto, lanes) {
    const U = w / Math.max(S.total, 1); let o = '';
    lanes.forEach((id, i) => o += T(x0 - 10, y0 + i * 30 + 19, id, 'osa-b', 'end') + R(x0, y0 + i * 30 + 4, w, 22, 'ghost', 4));
    S.segs.forEach(sg => { if (sg.s >= upto) return; const e = Math.min(sg.e, upto), i = lanes.indexOf(sg.id); o += `<rect x="${x0 + sg.s * U}" y="${y0 + i * 30 + 4}" width="${(e - sg.s) * U - 0.5}" height="22" rx="3" fill="${JC[sg.id]}"/>`; });
    const n = lanes.length * 30 + 8;
    for (let s = 0; s <= S.total; s += S.total > 30 ? 5 : 2) o += T(x0 + s * U, y0 + n + 10, s, 'osa-s', 'middle');
    if (upto < 1e8) o += L(x0 + Math.min(upto, S.total) * U, y0, x0 + Math.min(upto, S.total) * U, y0 + n, 'on');
    return o;
  }

  // ───────── MLFQ ─────────
  const QT = [8, 4, 2]; // quantum (and allotment) for level 0 (low) .. 2 (top)
  function mlfq(boost, strict) {
    const J = [
      { id: 'A', arr: 0, cpu: 26, burst: Infinity, kind: 'CPU-bound' },
      { id: 'B', arr: 3, cpu: 18, burst: 1, io: 1, kind: 'interactive' },
      { id: 'C', arr: 4, cpu: 18, burst: 1, io: 1, kind: 'interactive' },
    ].map(j => ({ ...j, rem: j.cpu, lvl: 2, used: 0, run: 0, ioLeft: 0, fin: -1, start: -1 }));
    const Q = [[], [], []], segs = [], lvlHist = []; let cur = null, slice = 0, t = 0; const S = 30;
    while (J.some(j => j.rem > 0) && t < 120) {
      J.forEach(j => { if (j.arr === t) Q[2].push(j); if (j.ioLeft > 0) { j.ioLeft--; if (j.ioLeft === 0 && j.rem > 0) Q[j.lvl].push(j); } });
      if (boost && t > 0 && t % S === 0) { J.forEach(j => { if (j.rem > 0) { Q.forEach(q => { const i = q.indexOf(j); if (i >= 0) q.splice(i, 1); }); j.lvl = 2; j.used = 0; if (j.ioLeft === 0 && j !== cur) Q[2].push(j); } }); if (cur) { cur.lvl = 2; cur.used = 0; } }
      const top = [2, 1, 0].find(l => Q[l].length);
      if (cur && top !== undefined && top > cur.lvl) { Q[cur.lvl].unshift(cur); cur = null; }
      if (!cur && top !== undefined) { cur = Q[top].shift(); slice = 0; }
      if (cur) {
        if (cur.start < 0) cur.start = t;
        cur.rem--; cur.used++; slice++; cur.run++;
        const l = segs[segs.length - 1]; if (l && l.id === cur.id && l.e === t && l.lvl === cur.lvl) l.e = t + 1; else segs.push({ id: cur.id, s: t, e: t + 1, lvl: cur.lvl });
        if (cur.rem === 0) { cur.fin = t + 1; cur = null; }
        else if (cur.run >= cur.burst) { cur.run = 0; cur.ioLeft = cur.io; if (!strict && cur.used < QT[cur.lvl]) cur.used = 0; else if (cur.used >= QT[cur.lvl]) { cur.lvl = Math.max(0, cur.lvl - 1); cur.used = 0; } cur = null; }
        else if (cur.used >= QT[cur.lvl]) { cur.lvl = Math.max(0, cur.lvl - 1); cur.used = 0; Q[cur.lvl].push(cur); cur = null; }
        else if (slice >= QT[cur.lvl] && Q[cur.lvl].length) { Q[cur.lvl].push(cur); cur = null; }
      }
      lvlHist.push(J.map(j => ({ id: j.id, lvl: j.lvl, done: j.rem === 0 || t < j.arr, io: j.ioLeft > 0 })));
      t++;
    }
    return { segs, J, total: t, lvlHist };
  }

  // ───────── I/O vs CPU ─────────
  function ioSim(pol) {
    // H: CPU hog, 20 units. I: I/O-bound, 5 rounds of (1 CPU, 4 disk)
    const H = { id: 'H', rem: 20 }, I = { id: 'I', rounds: 5, ph: 'cpu', left: 1 };
    const cpu = [], disk = []; let t = 0, cur = null, slice = 0, hogDone = -1, ioDone = -1;
    while ((H.rem > 0 || I.rounds > 0) && t < 100) {
      const iReady = I.rounds > 0 && I.ph === 'cpu';
      if (pol === 'prio' && iReady) cur = 'I';
      else if (pol === 'fifo') { if (!cur || (cur === 'H' && H.rem === 0) || (cur === 'I' && !iReady)) cur = H.rem > 0 ? 'H' : iReady ? 'I' : null; }
      else if (pol === 'rr') { if (cur === 'H' && slice >= 8 && iReady) { cur = 'I'; slice = 0; } if (!cur || (cur === 'H' && H.rem === 0) || (cur === 'I' && !iReady)) { cur = iReady && (cur !== 'I') ? 'I' : H.rem > 0 ? 'H' : null; slice = 0; } }
      else { if (!cur || (cur === 'H' && H.rem === 0) || (cur === 'I' && !iReady)) cur = H.rem > 0 ? 'H' : iReady ? 'I' : null; }
      if (pol === 'prio' && !iReady) cur = H.rem > 0 ? 'H' : null;
      // disk
      if (I.rounds > 0 && I.ph === 'disk') { disk.push(t); I.left--; if (I.left === 0) { I.rounds--; I.ph = 'cpu'; I.left = 1; if (I.rounds === 0) ioDone = t + 1; } }
      else if (cur === 'I' && iReady) { cpu.push({ id: 'I', t }); I.left--; slice++; if (I.left === 0) { I.ph = 'disk'; I.left = 4; cur = null; } }
      if (cur === 'H' && H.rem > 0) { cpu.push({ id: 'H', t }); H.rem--; slice++; if (H.rem === 0) { hogDone = t + 1; cur = null; } }
      t++;
    }
    return { cpu, disk, total: t, cpuUtil: Math.round(100 * cpu.length / t), diskUtil: Math.round(100 * disk.length / t), hogDone, ioDone };
  }

  // ───────── red-black tree (CLRS) for CFS ─────────
  function RBTree() {
    const NIL = { red: false, nil: true }; NIL.l = NIL.r = NIL.p = NIL; let root = NIL;
    const less = (a, b) => a.key < b.key || (a.key === b.key && a.id < b.id);
    const rotL = x => { const y = x.r; x.r = y.l; if (y.l !== NIL) y.l.p = x; y.p = x.p; if (x.p === NIL) root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; y.l = x; x.p = y; };
    const rotR = x => { const y = x.l; x.l = y.r; if (y.r !== NIL) y.r.p = x; y.p = x.p; if (x.p === NIL) root = y; else if (x === x.p.r) x.p.r = y; else x.p.l = y; y.r = x; x.p = y; };
    function insert(key, id) {
      let z = { key, id, red: true, l: NIL, r: NIL, p: NIL }, y = NIL, x = root;
      while (x !== NIL) { y = x; x = less(z, x) ? x.l : x.r; }
      z.p = y; if (y === NIL) root = z; else if (less(z, y)) y.l = z; else y.r = z;
      while (z.p.red) {
        if (z.p === z.p.p.l) { const u = z.p.p.r; if (u.red) { z.p.red = false; u.red = false; z.p.p.red = true; z = z.p.p; } else { if (z === z.p.r) { z = z.p; rotL(z); } z.p.red = false; z.p.p.red = true; rotR(z.p.p); } }
        else { const u = z.p.p.l; if (u.red) { z.p.red = false; u.red = false; z.p.p.red = true; z = z.p.p; } else { if (z === z.p.l) { z = z.p; rotR(z); } z.p.red = false; z.p.p.red = true; rotL(z.p.p); } }
      }
      root.red = false;
    }
    const transplant = (u, v) => { if (u.p === NIL) root = v; else if (u === u.p.l) u.p.l = v; else u.p.r = v; v.p = u.p; };
    const min = x => { while (x.l !== NIL) x = x.l; return x; };
    function fix(x) {
      while (x !== root && !x.red) {
        if (x === x.p.l) { let w = x.p.r; if (w.red) { w.red = false; x.p.red = true; rotL(x.p); w = x.p.r; } if (!w.l.red && !w.r.red) { w.red = true; x = x.p; } else { if (!w.r.red) { w.l.red = false; w.red = true; rotR(w); w = x.p.r; } w.red = x.p.red; x.p.red = false; w.r.red = false; rotL(x.p); x = root; } }
        else { let w = x.p.l; if (w.red) { w.red = false; x.p.red = true; rotR(x.p); w = x.p.l; } if (!w.r.red && !w.l.red) { w.red = true; x = x.p; } else { if (!w.l.red) { w.r.red = false; w.red = true; rotL(w); w = x.p.l; } w.red = x.p.red; x.p.red = false; w.l.red = false; rotR(x.p); x = root; } }
      }
      x.red = false;
    }
    function remove(z) {
      let y = z, yRed = y.red, x;
      if (z.l === NIL) { x = z.r; transplant(z, z.r); } else if (z.r === NIL) { x = z.l; transplant(z, z.l); }
      else { y = min(z.r); yRed = y.red; x = y.r; if (y.p === z) x.p = y; else { transplant(y, y.r); y.r = z.r; y.r.p = y; } transplant(z, y); y.l = z.l; y.l.p = y; y.red = z.red; }
      if (!yRed) fix(x);
      NIL.p = NIL; NIL.red = false;
    }
    const find = (id, n = root) => n === NIL ? null : n.id === id ? n : find(id, n.l) || find(id, n.r);
    const first = () => root === NIL ? null : min(root);
    function layout() { const out = []; let i = 0; const walk = (n, d, par) => { if (n === NIL) return; walk(n.l, d + 1, n); out.push({ n, i: i++, d, par }); walk(n.r, d + 1, n); }; walk(root, 0, null); return out; }
    return { insert, remove, find, first, layout, removeId: id => { const n = find(id); if (n) remove(n); }, size: () => layout().length };
  }
  const WEIGHT = [88761, 71755, 56483, 46273, 36291, 29154, 23254, 18705, 14949, 11916, 9548, 7620, 6100, 4904, 3906, 3121, 2501, 1991, 1586, 1277, 1024, 820, 655, 526, 423, 335, 272, 215, 172, 137, 110, 87, 70, 56, 45, 36, 29, 23, 18, 15];
  const wOf = nice => WEIGHT[nice + 20];
  function cfsFresh() {
    const tasks = [{ id: 'A', nice: 0 }, { id: 'B', nice: 0 }, { id: 'C', nice: 5 }, { id: 'D', nice: -5 }, { id: 'E', nice: 0 }].map((t, i) => ({ ...t, vr: i * 0.7, exec: 0 }));
    const tree = RBTree(); tasks.forEach(t => tree.insert(t.vr, t.id));
    return { tasks, tree, run: null, phase: 'idle', picks: 0, sel: 'C', clock: 0 };
  }

  // ───────── multicore ─────────
  const mcFresh = () => ({ cpus: [[], [], [], []], t: 0, mig: 0, bal: true, spawned: 0, done: 0, fin: 0, nextId: 1, moved: null });

  // ───────── priority inversion ─────────
  function pinv(inherit) {
    const tasks = { L: { base: 1, arr: 0, ops: [['cpu', 1], ['lock'], ['cpu', 3], ['unlock'], ['cpu', 1]] }, H: { base: 3, arr: 2, ops: [['lock'], ['cpu', 2], ['unlock']], dl: 9 }, M: { base: 2, arr: 3, ops: [['cpu', 9]] } };
    Object.values(tasks).forEach(k => { k.pc = 0; k.left = k.ops[0][1] || 0; k.blocked = false; k.eff = k.base; k.fin = -1; });
    let owner = null; const lanes = { H: [], M: [], L: [] }, own = [], blockedH = []; let t = 0;
    const done = k => k.pc >= k.ops.length;
    while (t < 22 && Object.values(tasks).some(k => !done(k))) {
      const ready = Object.entries(tasks).filter(([n, k]) => k.arr <= t && !done(k) && !k.blocked).sort((a, b) => b[1].eff - a[1].eff);
      let ran = null;
      for (const [n, k] of ready) {
        // process instant ops (lock/unlock) then a cpu tick
        let guard = 0;
        while (!done(k) && k.ops[k.pc][0] !== 'cpu' && guard++ < 5) {
          const op = k.ops[k.pc][0];
          if (op === 'lock') { if (owner === null) { owner = n; k.pc++; } else { k.blocked = true; if (inherit) tasks[owner].eff = Math.max(tasks[owner].eff, k.eff); break; } }
          else if (op === 'unlock') { owner = null; k.pc++; k.eff = k.base; Object.entries(tasks).forEach(([m, w]) => { if (w.blocked) { w.blocked = false; } }); }
          if (!done(k) && k.ops[k.pc][0] === 'cpu') k.left = k.ops[k.pc][1];
        }
        if (k.blocked) continue;
        if (done(k)) { k.fin = t; continue; }
        // higher-priority task may have been woken by unlock: re-check
        const better = Object.entries(tasks).find(([m, w]) => m !== n && w.arr <= t && !done(w) && !w.blocked && w.eff > k.eff);
        if (better) { const [m, w] = better; if (w.ops[w.pc][0] === 'lock' && owner === null) { owner = m; w.pc++; w.left = w.ops[w.pc][1]; } if (w.ops[w.pc] && w.ops[w.pc][0] === 'cpu') { lanes[m].push({ t, crit: owner === m }); w.left--; if (w.left === 0) { w.pc++; if (w.ops[w.pc] && w.ops[w.pc][0] === 'unlock') { owner = null; w.pc++; w.eff = w.base; } if (done(w)) w.fin = t + 1; else if (w.ops[w.pc][0] === 'cpu') w.left = w.ops[w.pc][1]; } ran = m; break; } }
        lanes[n].push({ t, crit: owner === n, boosted: k.eff > k.base });
        k.left--; if (k.left === 0) { k.pc++; if (!done(k) && k.ops[k.pc][0] === 'cpu') k.left = k.ops[k.pc][1]; if (done(k)) k.fin = t + 1; }
        ran = n; break;
      }
      own.push(owner); blockedH.push(tasks.H.blocked);
      t++;
    }
    return { lanes, own, blockedH, total: t, hFin: tasks.H.fin, dl: tasks.H.dl, miss: tasks.H.fin < 0 || tasks.H.fin > tasks.H.dl };
  }

  Course.register({
    id: 'scheduling',
    state: () => ({ order: ['A', 'B', 'C'], o1t: 1e9, set: 'mixed', pol: 'FIFO', q: 2, simT: 1e9, mb: true, ms: false, mT: 1e9, iop: 'fifo', ioT: 1e9, cfs: null, mc: null, pi: false, piT: 1e9 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Who runs next?', tag: 'Concept',
        body: `<p>When several jobs are <b>ready</b>, the <b>scheduler</b> picks which runs. Two scores judge it: <b>turnaround time</b> (finish − arrival) and <b>response time</b> (first run − arrival).</p>
               <p>Three jobs arrive together: A needs 8 ms, B and C need 2. Click a job to move it to the front and watch the averages.</p>`,
        note: ['The convoy effect', 'Short jobs stuck behind a long one is like the supermarket queue behind a full trolley. Running the shortest first is provably optimal for average turnaround.'],
        scene(api) {
          const st = api.st, tm = timers(api), B = { A: 8, B: 2, C: 2 };
          const sim = () => { let t = 0; return st.order.map(id => { const s = t; t += B[id]; return { id, s, e: t }; }); };
          const draw = () => {
            const segs = sim(), U = 46, X = v => 110 + v * U, up = st.o1t;
            let o = T(24, 30, 'ready queue (front → back) · click to move to the front', 'osa-s');
            st.order.forEach((id, i) => o += `<g data-id="${id}">${R(24 + i * 130, 40, 120, 54, '', 10, `style="fill:${JC[id]};stroke:${JC[id]}"`)}${T(84 + i * 130, 64, 'job ' + id, 'osa-wb', 'middle')}${T(84 + i * 130, 82, B[id] + ' ms', 'osa-w', 'middle')}</g>`);
            o += T(430, 64, '→ CPU', 'osa-h');
            o += T(24, 132, 'timeline', 'osa-s');
            segs.forEach(sg => { if (sg.s >= up) return; const e = Math.min(sg.e, up); o += `<rect x="${X(sg.s)}" y="142" width="${(e - sg.s) * U - 1}" height="40" rx="5" fill="${JC[sg.id]}"/>` + ((e - sg.s) * U > 30 ? T(X(sg.s) + 8, 167, sg.id, 'osa-wb') : ''); });
            for (let s = 0; s <= 12; s += 2) o += T(X(s), 200, s, 'osa-s', 'middle');
            if (up < 1e8) o += L(X(Math.min(up, 12)), 136, X(Math.min(up, 12)), 188, 'on');
            o += T(24, 166, 'CPU', 'osa-b');
            const tat = segs.reduce((a, s) => a + s.e, 0) / 3, rsp = segs.reduce((a, s) => a + s.s, 0) / 3;
            o += R(24, 230, 316, 70, 'acc', 10) + T(182, 258, 'avg turnaround', 'osa-s', 'middle') + T(182, 286, tat.toFixed(1) + ' ms', 'osa-h', 'middle');
            o += R(360, 230, 316, 70, 'on', 10) + T(518, 258, 'avg response', 'osa-s', 'middle') + T(518, 286, rsp.toFixed(1) + ' ms', 'osa-h', 'middle');
            segs.forEach((s, i) => o += T(24 + i * 220, 330, `${s.id}: turnaround ${s.e}, response ${s.s}`, 'osa-m', 'start', 'style="font-size:11px"'));
            api.svg(SVG(700, 350, o));
          };
          onClick(api, id => { st.order = [id, ...st.order.filter(x => x !== id)]; st.o1t = 1e9; draw(); api.refresh(); if (st.order[0] !== 'A' && st.order[2] === 'A') api.toast('Shortest first: <b>best</b> average turnaround'); });
          bar(api, btn('go', '▶ Run it', true), () => { tm.clear(); st.o1t = 0; tm.every(40, () => { st.o1t += 0.15; draw(); if (st.o1t >= 12) { st.o1t = 1e9; tm.clear(); draw(); } }); });
          draw();
        },
        code: st => code('The two metrics', ['T_turnaround = T_completion - T_arrival', 'T_response   = T_firstrun   - T_arrival', '', '// order: ' + st.order.join(' → '), ...(() => { let t = 0; return st.order.map(id => { const b = { A: 8, B: 2, C: 2 }[id], s = t; t += b; return `// ${id}: runs ${s}..${t}  turnaround ${t}  response ${s}`; }); })()], 'c', [0, 1]),
        panel: st => ({ title: 'Order ' + st.order.join(' '), rows: [{ k: 'Avg turnaround', v: (() => { let t = 0, s = 0; st.order.forEach(id => { t += { A: 8, B: 2, C: 2 }[id]; s += t; }); return (s / 3).toFixed(1) + ' ms'; })(), hl: true }, { k: 'Best possible', sub: 'shortest job first', v: '6.0 ms' }, { k: 'Worst', sub: 'A first', v: '10.0 ms' }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'FIFO, SJF, round robin', tag: 'Play',
        body: `<p>Real schedulers don't know the future, and jobs arrive over time. <b>FIFO</b> runs jobs in arrival order. <b>SJF</b> picks the shortest waiting job. <b>STCF</b> also <b>preempts</b> for a shorter newcomer. <b>Round robin</b> gives each job a <b>time slice</b> (quantum) in turn.</p>
               <p>Switch policies and drag the quantum. RR wins on response time, loses on turnaround.</p>`,
        note: ['Quantum trade-off', 'A tiny quantum means great response but many context switches (each costs microseconds plus cache misses). Linux slices are a few milliseconds.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const S = simulate(SETS[st.set], st.pol, st.q), ids = SETS[st.set].map(j => j.id);
            let o = T(24, 26, `${st.pol}${st.pol === 'RR' ? ' · quantum ' + st.q : ''} · jobs: ` + SETS[st.set].map(j => `${j.id}(arrives ${j.arr}, needs ${j.burst})`).join('  '), 'osa-s', 'start', 'style="font-size:10.5px"');
            o += gantt(S, 70, 40, 600, st.simT, ids);
            SETS[st.set].forEach((j, i) => o += `<polygon points="${70 + j.arr * 600 / S.total},${40 + i * 30 + 2} ${66 + j.arr * 600 / S.total},${40 + i * 30 - 6} ${74 + j.arr * 600 / S.total},${40 + i * 30 - 6}" fill="var(--ink)"/>`);
            const yb = 40 + ids.length * 30 + 40;
            o += R(70, yb, 290, 66, 'acc', 10) + T(215, yb + 24, 'avg turnaround', 'osa-s', 'middle') + T(215, yb + 52, S.avgT.toFixed(2), 'osa-h', 'middle');
            o += R(380, yb, 290, 66, 'on', 10) + T(525, yb + 24, 'avg response', 'osa-s', 'middle') + T(525, yb + 52, S.avgR.toFixed(2), 'osa-h', 'middle');
            api.svg(SVG(700, yb + 80, o));
          };
          const ov = api.overlay(['FIFO', 'SJF', 'STCF', 'RR'].map(p => `<button class="sbtn ${st.pol === p ? 'pri' : ''}" data-p="${p}">${p}</button>`).join('') + `<span class="slider">quantum <input type="range" min="1" max="6" value="${st.q}"><b>${st.q}</b></span><button class="sbtn" data-s="1">${st.set === 'mixed' ? 'Jobs: staggered' : 'Jobs: convoy'}</button><button class="sbtn" data-g="1">▶</button>`, 'bottom');
          const anim = () => { tm.clear(); st.simT = 0; const tot = simulate(SETS[st.set], st.pol, st.q).total; tm.every(40, () => { st.simT += 0.25; draw(); if (st.simT >= tot) { st.simT = 1e9; tm.clear(); draw(); } }); };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { st.pol = b.dataset.p; ov.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); anim(); }
            if (b.dataset.s) { st.set = st.set === 'mixed' ? 'convoy' : 'mixed'; b.textContent = st.set === 'mixed' ? 'Jobs: staggered' : 'Jobs: convoy'; anim(); }
            if (b.dataset.g) anim();
            api.refresh(); });
          ov.querySelector('input').oninput = e => { st.q = +e.target.value; e.target.nextElementSibling.textContent = st.q; if (st.pol !== 'RR') { st.pol = 'RR'; ov.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x.dataset.p === 'RR')); } st.simT = 1e9; tm.clear(); draw(); api.refresh(); };
          draw();
        },
        code: st => code('Picking the next job', ['job_t *pick(queue_t *ready) {', '    // FIFO: the oldest arrival', '    return front(ready);', '    // SJF / STCF: smallest (remaining) burst', '    return min_by(ready, remaining);', '    // RR: front, then requeue after q ticks', `    return front(ready);   // q = ${st.q}`, '}'], 'c', { FIFO: [1, 2], SJF: [3, 4], STCF: [3, 4], RR: [5, 6] }[st.pol]),
        panel: st => { const S = simulate(SETS[st.set], st.pol, st.q); return { title: st.pol + ' results', rows: S.J.map(j => ({ k: 'Job ' + j.id, sub: `arrives ${j.arr}, needs ${j.burst}`, v: `T ${j.tat} · R ${j.resp}` })).concat([{ k: 'Average', v: `T ${S.avgT.toFixed(1)} · R ${S.avgR.toFixed(1)}`, hl: true }]), foot: 'T = turnaround, R = response. Try the convoy set with FIFO vs SJF.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'MLFQ: learning from behaviour', tag: 'Play',
        body: `<p>The OS never knows job lengths. The <b>multi-level feedback queue</b> learns them: new jobs start at the <b>top</b> priority; a job that uses up its time allotment drops a level. Interactive jobs that run briefly then block stay high and respond fast; CPU hogs sink.</p>
               <p>A periodic <b>priority boost</b> lifts everyone back up so hogs don't starve. Run it with and without.</p>`,
        note: ['History', 'Fernando Corbató described MLFQ for CTSS in 1962, work that helped earn him the 1990 Turing Award. Windows and BSD schedulers descend from it.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const S = mlfq(st.mb, st.ms), up = Math.min(st.mT, S.total), U = 600 / S.total, X = v => 70 + v * U;
            let o = T(24, 22, 'A = CPU hog (26 units) · B, C = interactive (run 1, then block on I/O for 1)', 'osa-s');
            [2, 1, 0].forEach((lvl, r) => {
              const y = 36 + r * 34;
              o += T(60, y + 20, `Q${lvl} (q=${QT[lvl]})`, 'osa-m', 'end', 'style="font-size:11px"') + R(70, y + 4, 600, 26, 'ghost', 4);
              S.segs.forEach(sg => { if (sg.lvl !== lvl || sg.s >= up) return; const e = Math.min(sg.e, up); o += `<rect x="${X(sg.s)}" y="${y + 4}" width="${(e - sg.s) * U - 0.5}" height="26" rx="3" fill="${JC[sg.id]}"/>`; });
            });
            if (st.mb) for (let b = 30; b < S.total; b += 30) o += L(X(b), 34, X(b), 140, 'on') + T(X(b), 152, 'boost', 'osa-s', 'middle');
            for (let s = 0; s <= S.total; s += 10) o += T(X(s), 166, s, 'osa-s', 'middle');
            if (st.mT < 1e8) o += L(X(up), 34, X(up), 140, 'acc');
            // current queues snapshot
            const h = S.lvlHist[Math.max(0, Math.min(S.lvlHist.length - 1, Math.floor(up) - 1))] || [];
            o += T(24, 196, 'priority of each job right now', 'osa-s');
            ['A', 'B', 'C'].forEach((id, i) => { const j = h.find(q => q.id === id); const x = 70 + i * 200; o += R(x, 206, 180, 64, '', 10) + `<rect x="${x + 12}" y="218" width="14" height="14" rx="4" fill="${JC[id]}"/>` + T(x + 34, 230, 'job ' + id, 'osa-b') + T(x + 12, 256, !j ? '–' : j.done ? 'not running' : (j.io ? 'blocked on I/O · ' : '') + 'Q' + j.lvl, 'osa-m', 'start', 'style="font-size:11px"'); });
            const fin = S.J.map(j => `${j.id} done at ${j.fin}`).join(' · ');
            o += R(70, 290, 580, 40, 'acc', 8) + T(360, 315, fin + `  ·  B first ran ${S.J[1].start - S.J[1].arr} after arriving`, 'osa-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(700, 345, o));
          };
          const anim = () => { tm.clear(); st.mT = 0; const tot = mlfq(st.mb, st.ms).total; tm.every(40, () => { st.mT += 0.5; draw(); if (st.mT >= tot) { st.mT = 1e9; tm.clear(); draw(); } }); };
          bar(api, btn('go', '▶ Run', true) + btn('boost', st.mb ? 'Boost every 30: ON' : 'Boost: OFF', st.mb) + btn('strict', st.ms ? 'Accounting: total (anti-gaming)' : 'Accounting: per slice'), (b, el) => {
            if (b === 'boost') { st.mb = !st.mb; el.textContent = st.mb ? 'Boost every 30: ON' : 'Boost: OFF'; el.classList.toggle('pri', st.mb); }
            if (b === 'strict') { st.ms = !st.ms; el.textContent = st.ms ? 'Accounting: total (anti-gaming)' : 'Accounting: per slice'; }
            anim(); api.refresh();
          });
          draw();
        },
        code: st => code('MLFQ rules (OSTEP)', ['1. If Pri(A) > Pri(B), A runs.', '2. If Pri(A) = Pri(B), round robin.', '3. A new job enters at the top queue.', st.ms ? '4. Once a job uses its allotment at a level' : '4a. Uses a whole slice -> move down.', st.ms ? '   (however it is split up), move it down.' : '4b. Blocks before the slice ends -> stay.', st.mb ? '5. Every S = 30 ticks, move all jobs to the top.' : '5. (boost disabled: hogs may starve)'], 'sh', [3, 4, 5]),
        panel: st => { const S = mlfq(st.mb, st.ms); return { title: 'MLFQ run', rows: S.J.map(j => ({ k: 'Job ' + j.id, sub: j.kind, v: 'done at ' + j.fin })).concat([{ k: 'Total time', v: S.total, hl: true }]), foot: 'With per-slice accounting, a job could game the scheduler by blocking just before its slice ends. Total accounting closes that loophole.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'I/O-bound vs CPU-bound', tag: 'Concept',
        body: `<p>A <b>CPU-bound</b> job computes nonstop. An <b>I/O-bound</b> job computes briefly, then waits for the disk. If the scheduler lets the I/O job run the moment it's ready, the disk and CPU work <b>at the same time</b>.</p>
               <p>Compare policies and watch both devices' utilisation.</p>`,
        note: ['Why desktops feel snappy', 'Your editor and terminal are I/O-bound: they wake for a key press, run for microseconds and sleep. Favouring them barely slows the compile running alongside.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const S = ioSim(st.iop), U = 600 / Math.max(S.total, 30), X = v => 80 + v * U, up = st.ioT;
            let o = T(24, 22, 'H = CPU hog (20 units) · I = I/O job: 5 × (1 CPU, then 4 disk)', 'osa-s');
            o += T(70, 64, 'CPU', 'osa-b', 'end') + R(80, 44, 600 * S.total / Math.max(S.total, 30), 30, 'ghost', 4);
            S.cpu.forEach(c => { if (c.t < up) o += `<rect x="${X(c.t)}" y="44" width="${U - 0.5}" height="30" fill="${c.id === 'H' ? JC.D : JC.A}"/>`; });
            o += T(70, 112, 'Disk', 'osa-b', 'end') + R(80, 92, 600 * S.total / Math.max(S.total, 30), 30, 'ghost', 4);
            S.disk.forEach(t => { if (t < up) o += `<rect x="${X(t)}" y="92" width="${U - 0.5}" height="30" fill="${JC.A}" opacity=".45"/>`; });
            for (let s = 0; s <= S.total; s += 5) o += T(X(s), 140, s, 'osa-s', 'middle');
            o += `<rect x="80" y="156" width="14" height="14" fill="${JC.D}"/>` + T(100, 168, 'hog on CPU', 'osa-s') + `<rect x="200" y="156" width="14" height="14" fill="${JC.A}"/>` + T(220, 168, 'I/O job on CPU', 'osa-s') + `<rect x="350" y="156" width="14" height="14" fill="${JC.A}" opacity=".45"/>` + T(370, 168, 'I/O job using the disk', 'osa-s');
            o += R(80, 196, 190, 70, 'acc', 10) + T(175, 222, 'CPU busy', 'osa-s', 'middle') + T(175, 250, S.cpuUtil + '%', 'osa-h', 'middle');
            o += R(285, 196, 190, 70, 'on', 10) + T(380, 222, 'disk busy', 'osa-s', 'middle') + T(380, 250, S.diskUtil + '%', 'osa-h', 'middle');
            o += R(490, 196, 190, 70, '', 10) + T(585, 222, 'all done at', 'osa-s', 'middle') + T(585, 250, S.total, 'osa-h', 'middle');
            o += T(80, 296, `I/O job finished at ${S.ioDone} · hog finished at ${S.hogDone}`, 'osa-m');
            api.svg(SVG(700, 310, o));
          };
          const ov = bar(api, btn('fifo', 'FIFO: hog first', st.iop === 'fifo') + btn('rr', 'Round robin (q=8)', st.iop === 'rr') + btn('prio', 'I/O job gets priority', st.iop === 'prio'), (b, el, o) => {
            st.iop = b; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x === el)); tm.clear(); st.ioT = 0; const tot = ioSim(b).total;
            tm.every(40, () => { st.ioT += 0.6; draw(); if (st.ioT >= tot) { st.ioT = 1e9; tm.clear(); draw(); } }); api.refresh();
          });
          ov; draw();
        },
        code: st => code('Two kinds of job', ['// CPU-bound: never sleeps', 'for (;;) crunch_numbers();', '', '// I/O-bound: mostly sleeping', 'for (;;) {', '    read(fd, buf, 4096);   // blocks on disk', '    process(buf);          // tiny CPU burst', '}'], 'c', st.iop === 'prio' ? [5, 6] : [1]),
        panel: st => { const S = ioSim(st.iop); return { title: { fifo: 'FIFO', rr: 'Round robin', prio: 'I/O first' }[st.iop], rows: [{ k: 'Total time', v: S.total, hl: true }, { k: 'CPU utilisation', v: S.cpuUtil + '%' }, { k: 'Disk utilisation', v: S.diskUtil + '%' }, { k: 'I/O job done', v: S.ioDone }], foot: 'Giving the short CPU bursts priority keeps both devices busy: the overlap is free throughput.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Linux CFS: fair by vruntime', tag: 'Play',
        body: `<p>Linux's <b>Completely Fair Scheduler</b> (2007–2023) tracks each task's <b>virtual runtime</b>: CPU time scaled by its weight. Tasks sit in a <b>red-black tree</b> sorted by vruntime, and the scheduler always runs the <b>leftmost</b> one, the task that has had the least.</p>
               <p>Step it. A <code>nice</code> task's vruntime grows faster, so it gets picked less. Click a task to change its nice value.</p>`,
        note: ['EEVDF', 'Since Linux 6.6 (2023), the <b>EEVDF</b> scheduler replaced CFS’s pick rule: among tasks that are owed CPU ("eligible"), it runs the one with the earliest <i>virtual deadline</i>. Same weights, but the tree is ordered by virtual deadline, for better latency.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          if (!st.cfs) st.cfs = cfsFresh();
          const draw = () => {
            const C = st.cfs, lay = C.tree.layout(), n = lay.length, first = C.tree.first();
            let o = T(24, 22, 'red-black tree of runnable tasks, keyed by vruntime (ms)', 'osa-s');
            const pos = {}; lay.forEach(e => pos[e.n.id] = [60 + (e.i + 0.5) * (580 / Math.max(n, 1)), 60 + e.d * 58]);
            lay.forEach(e => { if (e.par) o += L(pos[e.par.id][0], pos[e.par.id][1], pos[e.n.id][0], pos[e.n.id][1]); });
            lay.forEach(e => { const [x, y] = pos[e.n.id], lm = first && e.n.id === first.id; o += `<g data-id="t${e.n.id}"><circle cx="${x}" cy="${y}" r="24" fill="${e.n.red ? '#d9534f' : '#25262b'}" stroke="${lm && C.phase === 'pick' ? 'var(--on)' : JC[e.n.id]}" stroke-width="${lm && C.phase === 'pick' ? 6 : 4}"/>${T(x, y - 2, e.n.id, 'osa-wb', 'middle')}${T(x, y + 13, e.n.key.toFixed(1), 'osa-w', 'middle', 'style="font-size:10px"')}</g>`; if (lm) o += T(x, y - 32, 'leftmost', 'osa-m', 'middle', 'style="fill:var(--on)"'); });
            // CPU
            o += R(560, 250, 120, 56, C.run ? '' : 'ghost', 10, C.run ? `style="fill:${JC[C.run]};stroke:${JC[C.run]}"` : '') + T(620, 274, 'CPU', C.run ? 'osa-wb' : 'osa-b', 'middle') + T(620, 294, C.run ? 'running ' + C.run : 'idle', C.run ? 'osa-w' : 'osa-s', 'middle');
            // table
            const tot = C.tasks.reduce((a, t) => a + t.exec, 0) || 1, wsum = C.tasks.reduce((a, t) => a + wOf(t.nice), 0);
            o += T(24, 252, 'task  nice  weight   CPU share (actual / fair)', 'osa-s', 'start', 'style="white-space:pre"');
            C.tasks.forEach((t, i) => { const y = 262 + i * 26, sel = C.sel === t.id;
              o += `<g data-id="t${t.id}">${R(24, y, 520, 22, sel ? 'on' : '', 5)}<rect x="30" y="${y + 5}" width="12" height="12" rx="3" fill="${JC[t.id]}"/>${T(48, y + 15, t.id, 'osa-m')}${T(92, y + 15, (t.nice > 0 ? '+' : '') + t.nice, 'osa-m', 'end')}${T(150, y + 15, wOf(t.nice), 'osa-m', 'end')}</g>`;
              o += R(170, y + 5, 300, 12, 'alt', 3) + `<rect x="170" y="${y + 5}" width="${300 * t.exec / tot}" height="12" rx="3" fill="${JC[t.id]}"/>` + `<line x1="${170 + 300 * wOf(t.nice) / wsum}" x2="${170 + 300 * wOf(t.nice) / wsum}" y1="${y + 2}" y2="${y + 20}" stroke="var(--ink)" stroke-width="2"/>`;
              o += T(538, y + 15, `${Math.round(100 * t.exec / tot)}% / ${Math.round(100 * wOf(t.nice) / wsum)}%`, 'osa-m', 'end', 'style="font-size:10.5px"'); });
            api.svg(SVG(700, 400, o));
          };
          const SLICE = 3;
          const step = () => {
            const C = st.cfs;
            if (C.phase === 'idle' || C.phase === 'reinsert') { C.phase = 'pick'; C.run = null; }
            else if (C.phase === 'pick') { const f = C.tree.first(); C.run = f.id; C.tree.removeId(f.id); C.phase = 'run'; C.picks++; }
            else if (C.phase === 'run') { const t = C.tasks.find(x => x.id === C.run); t.exec += SLICE; t.vr += SLICE * 1024 / wOf(t.nice); C.tree.insert(+t.vr.toFixed(2), t.id); C.phase = 'reinsert'; C.last = t.id; C.run = null; }
            draw(); api.refresh();
          };
          onClick(api, id => { st.cfs.sel = id.slice(1); draw(); api.refresh(); });
          bar(api, btn('step', 'Step', true) + btn('play', '▶ Auto') + btn('nm', 'nice −') + btn('np', 'nice +') + btn('rs', 'Reset'), b => {
            const C = st.cfs;
            if (b === 'step') { tm.clear(); step(); }
            if (b === 'play') { tm.clear(); tm.every(260, step); }
            if (b === 'nm' || b === 'np') { const t = C.tasks.find(x => x.id === C.sel); t.nice = Math.max(-20, Math.min(19, t.nice + (b === 'np' ? 5 : -5))); t.exec = 0; C.tasks.forEach(x => x.exec = 0); draw(); api.refresh(); api.toast(`Task ${t.id}: nice ${t.nice}, weight <b>${wOf(t.nice)}</b>`); }
            if (b === 'rs') { tm.clear(); st.cfs = cfsFresh(); draw(); api.refresh(); }
          });
          draw();
        },
        code: st => code('kernel/sched/fair.c (CFS, Linux 6.5 and earlier, simplified)', ['// pick: the leftmost node of the rbtree', 'se = __pick_first_entity(cfs_rq);', '//    = rb_first_cached(&cfs_rq->tasks_timeline)', '', '// run, then charge virtual time:', 'curr->vruntime += calc_delta_fair(delta_exec, curr);', '//   delta_exec * 1024 / weight', '', '// put it back in the tree', '__enqueue_entity(cfs_rq, se);'], 'c', st.cfs ? { idle: [], pick: [1, 2], run: [5, 6], reinsert: [9] }[st.cfs.phase] : []),
        panel: st => { const C = st.cfs; if (!C) return { title: 'CFS', rows: [] }; const t = C.tasks.find(x => x.id === C.sel); return { title: `Task ${t.id} (selected)`, rows: [{ k: 'nice', v: t.nice }, { k: 'weight', sub: 'sched_prio_to_weight', v: wOf(t.nice), hl: true }, { k: 'vruntime grows', sub: 'per 1 ms of CPU', v: (1024 / wOf(t.nice)).toFixed(2) + ' ms' }, { k: 'Picks so far', v: C.picks }], foot: 'Each nice step changes the weight by about 1.25×, so one level ≈ 10% more or less CPU.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Many cores: load balancing', tag: 'Concept',
        body: `<p>With several cores, Linux keeps a <b>run queue per CPU</b>: no global lock, and tasks stay near their warm caches. But queues drift out of balance, for example when a parent forks many children on one core.</p>
               <p>Spawn eight tasks on CPU 0 and toggle the <b>load balancer</b>, which periodically pulls tasks from the busiest queue to idle ones.</p>`,
        note: ['Pinning', '<code>taskset -c 2 ./prog</code> pins a process to CPU 2, and <code>ps -eo pid,psr,comm</code> shows which CPU each task last ran on. Migration isn’t free: the task arrives to cold caches.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          if (!st.mc) st.mc = mcFresh();
          const draw = () => {
            const M = st.mc; let o = '';
            M.cpus.forEach((q, c) => {
              const x = 24 + c * 166;
              o += R(x, 24, 152, 300, q.length ? '' : 'ghost', 12) + T(x + 76, 46, 'CPU ' + c, 'osa-b', 'middle') + T(x + 76, 64, `${q.length} task${q.length === 1 ? '' : 's'}`, 'osa-s', 'middle');
              q.forEach((t, i) => { const y = 296 - i * 30, run = i === 0; o += `<rect x="${x + 12}" y="${y}" width="128" height="24" rx="5" fill="${PAL[t.id % 8]}" ${run ? '' : 'opacity=".55"'} class="${M.moved === t.id ? 'osa-pop' : ''}"/>` + T(x + 22, y + 16, `T${t.id}${run ? ' ▶' : ''}`, 'osa-w') + `<rect x="${x + 82}" y="${y + 8}" width="${50 * t.rem / t.len}" height="8" rx="3" fill="#fff" opacity=".8"/>`; });
            });
            o += R(24, 340, 652, 40, 'acc', 8) + T(350, 365, `time ${M.t} · done ${M.done}/${M.spawned} · migrations ${M.mig}${M.fin ? ` · all finished at t=${M.fin}` : ''}`, 'osa-b', 'middle');
            api.svg(SVG(700, 392, o));
          };
          tm.every(260, () => {
            const M = st.mc; let any = false;
            M.cpus.forEach(q => { if (q.length) { any = true; const t = q[0]; t.rem--; t.sl = (t.sl || 0) + 1; if (t.rem <= 0) { q.shift(); M.done++; } else if (t.sl >= 2) { t.sl = 0; q.push(q.shift()); } } });
            if (any) M.t++;
            M.moved = null;
            if (M.bal && M.t % 3 === 0) { // periodic balance: busiest -> idlest while gap > 1
              for (let k = 0; k < 2; k++) { const lens = M.cpus.map(q => q.length), hi = lens.indexOf(Math.max(...lens)), lo = lens.indexOf(Math.min(...lens)); if (lens[hi] - lens[lo] > 1) { const t = M.cpus[hi].pop(); M.cpus[lo].push(t); M.mig++; M.moved = t.id; } }
            }
            if (M.spawned && M.done === M.spawned && !M.fin) { M.fin = M.t; api.toast(`All done at <b>t=${M.t}</b> ${M.bal ? 'with' : 'without'} balancing`); }
            draw(); if (any) api.refresh();
          });
          bar(api, btn('sp', 'Spawn 8 tasks on CPU 0', true) + btn('bal', st.mc.bal ? 'Balancer: ON' : 'Balancer: OFF', st.mc.bal) + btn('rs', 'Reset'), (b, el) => {
            const M = st.mc;
            if (b === 'sp') { for (let i = 0; i < 8; i++) { const len = 6 + (i % 3) * 2; M.cpus[0].push({ id: M.nextId++, rem: len, len }); } M.spawned += 8; M.fin = 0; }
            if (b === 'bal') { M.bal = !M.bal; el.textContent = M.bal ? 'Balancer: ON' : 'Balancer: OFF'; el.classList.toggle('pri', M.bal); }
            if (b === 'rs') { const bal = M.bal; st.mc = mcFresh(); st.mc.bal = bal; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Watch it on a real machine', ['$ stress-ng --cpu 8 &', '$ ps -eo pid,psr,comm | grep stress', '  9101   0 stress-ng-cpu', '  9102   3 stress-ng-cpu', '  9103   1 stress-ng-cpu', '  9104   2 stress-ng-cpu', '# psr = the CPU it is on: spread out', '$ taskset -c 0 ./prog   # opt out: pin to CPU 0'], 'sh', st.mc && st.mc.bal ? [6] : [7]),
        panel: st => { const M = st.mc || mcFresh(); return { title: 'Run queues', rows: M.cpus.map((q, c) => ({ k: 'CPU ' + c, v: q.length + ' tasks', hl: q.length === Math.max(...M.cpus.map(x => x.length)) && q.length > 0 })).concat([{ k: 'Migrations', v: M.mig }]), foot: 'Real Linux balances hierarchically: SMT siblings first, then cores sharing a cache, then NUMA nodes.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Priority inversion: Mars 1997', tag: 'Deep dive',
        body: `<p>July 1997: NASA's <b>Mars Pathfinder</b> lander kept rebooting. A <b>low</b>-priority weather task held a mutex; the <b>high</b>-priority bus task blocked on it; then a long <b>medium</b>-priority task preempted the low one. High waited on medium: <b>priority inversion</b>. A watchdog saw the bus task miss its deadline and reset the computer.</p>
               <p>Run it, then turn on <b>priority inheritance</b>: the lock holder temporarily borrows the waiter's priority.</p>`,
        note: ['The fix', 'JPL reproduced the bug on an identical lander on Earth, then uploaded a patch that switched on priority inheritance for that VxWorks mutex. The resets stopped.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const S = pinv(st.pi), U = 600 / 20, X = v => 80 + v * U, up = st.piT;
            let o = T(24, 22, st.pi ? 'priority inheritance ON' : 'plain mutex (no inheritance)', 'osa-b');
            const lanes = [['H', 'High: bus manager', JC.D], ['M', 'Med: comms', JC.C], ['L', 'Low: weather', JC.A]];
            lanes.forEach(([k, lab, col], i) => {
              const y = 40 + i * 50;
              o += T(70, y + 16, k, 'osa-b', 'end') + T(70, y + 30, lab.split(': ')[1], 'osa-s', 'end', 'style="font-size:9.5px"') + R(80, y, 600, 34, 'ghost', 4);
              S.lanes[k].forEach(c => { if (c.t >= up) return; o += `<rect x="${X(c.t)}" y="${y}" width="${U - 1}" height="34" rx="3" fill="${col}"/>`; if (c.crit) o += `<rect x="${X(c.t) + 3}" y="${y + 3}" width="${U - 7}" height="28" rx="3" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 2"/>`; if (c.boosted) o += T(X(c.t) + U / 2, y + 22, '↑', 'osa-wb', 'middle'); });
              if (k === 'H') S.blockedH.forEach((b, t) => { if (b && t < up) o += `<rect x="${X(t)}" y="${y + 13}" width="${U - 1}" height="8" fill="var(--bad)" opacity=".5"/>`; });
            });
            o += T(70, 216, 'mutex', 'osa-s', 'end');
            S.own.forEach((ow, t) => { if (ow && t < up) o += `<rect x="${X(t)}" y="202" width="${U - 1}" height="20" rx="3" fill="${ow === 'H' ? JC.D : ow === 'L' ? JC.A : JC.C}" opacity=".7"/>` + T(X(t) + U / 2, 216, ow, 'osa-w', 'middle', 'style="font-size:10px"'); });
            o += L(X(S.dl), 32, X(S.dl), 230, 'bad') + T(X(S.dl), 246, 'watchdog deadline', 'osa-s', 'middle', 'style="fill:var(--bad)"');
            for (let s = 0; s <= 20; s += 2) o += T(X(s), 262, s, 'osa-s', 'middle');
            if (up < 1e8) o += L(X(Math.min(up, 20)), 32, X(Math.min(up, 20)), 230, 'on');
            const over = up >= 1e8 || up >= S.dl;
            if (over) o += R(80, 280, 600, 56, S.miss ? 'bad' : 'teal', 10) + T(380, 304, S.miss ? 'H missed its deadline → watchdog RESET (total system reset)' : `H finished at t=${S.hFin}, before the deadline`, 'osa-wb', 'middle') + T(380, 324, S.miss ? 'M (medium) ran while H (high) waited for L’s lock' : 'L ran at H’s priority (↑), so M could not cut in', 'osa-w', 'middle', 'style="font-size:11px"');
            api.svg(SVG(700, 350, o));
          };
          const run = () => { tm.clear(); st.piT = 0; const S = pinv(st.pi); tm.every(40, () => { st.piT += 0.12; draw(); if (st.piT >= S.dl && st.piT - 0.12 < S.dl && S.miss) api.toast('<b>RESET!</b> The lander reboots'); if (st.piT >= 20) { st.piT = 1e9; tm.clear(); draw(); api.refresh(); } }); };
          bar(api, btn('go', '▶ Run', true) + btn('pi', st.pi ? 'Priority inheritance: ON' : 'Priority inheritance: OFF', st.pi), (b, el) => {
            if (b === 'pi') { st.pi = !st.pi; el.textContent = st.pi ? 'Priority inheritance: ON' : 'Priority inheritance: OFF'; el.classList.toggle('pri', st.pi); }
            run(); api.refresh();
          });
          draw();
        },
        code: st => code('The one-flag fix', ['// VxWorks (Pathfinder): mutex created with', 'semMCreate(SEM_Q_PRIORITY' + (st.pi ? ' | SEM_INVERSION_SAFE);' : ');'), '', '// the POSIX equivalent', 'pthread_mutexattr_t a;', 'pthread_mutexattr_init(&a);', 'pthread_mutexattr_setprotocol(&a,', '        PTHREAD_PRIO_INHERIT);', 'pthread_mutex_init(&bus_lock, &a);'], 'c', st.pi ? [1, 6, 7] : [1]),
        panel: st => { const S = pinv(st.pi); return { title: st.pi ? 'With inheritance' : 'Without inheritance', rows: [{ k: 'H finishes at', v: S.hFin < 0 ? 'never' : S.hFin }, { k: 'Deadline', v: S.dl }, { k: 'Outcome', v: S.miss ? 'RESET' : 'OK', hl: true }], foot: 'Linux offers the same fix: PI futexes, used by PTHREAD_PRIO_INHERIT mutexes and the real-time kernel.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Schedulers trade turnaround against response, learn job behaviour (MLFQ), share fairly by weight (CFS/EEVDF), spread work across cores and must avoid priority inversion. Next: <b>locks</b>, and why threads need them. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which policy minimises average turnaround when all jobs arrive together?', o: ['FIFO', 'Round robin', 'Shortest job first', 'Random'], a: 2, why: 'Running short jobs first gets the most jobs done early.' },
          { q: 'In CFS, which task runs next?', o: ['The one with the highest nice value', 'The leftmost node: smallest vruntime', 'The newest task', 'The one with the most memory'], a: 1, why: 'The red-black tree is sorted by vruntime; the leftmost has had the least weighted CPU time.' },
          { q: 'What fixed Mars Pathfinder’s resets?', o: ['A faster CPU', 'Turning on priority inheritance for a mutex', 'Removing the watchdog', 'Round-robin scheduling'], a: 1, why: 'The low task holding the lock inherited the high priority, so the medium task could not starve it.' },
        ],
        scene(api) {
          const draw = k => {
            Iso.reset(30); let s = Iso.box(-0.5, -0.5, -0.4, 10.4, 3, 0.4, { cls: 'board' });
            [['FIFO', 1], ['SJF', 1.4], ['RR', 1.8], ['MLFQ', 2.2], ['CFS', 2.6]].forEach(([n, h], i) => {
              s += Iso.box(i * 2.05, 0, 0, 1.6, 2, k === i ? h + 0.6 : h, { cls: 'click ' + (k === i ? 'on' : ''), id: i, extra: Iso.textL(i * 2.05 + 0.8, 2, (k === i ? h + 0.6 : h) / 2, n, '', 11) });
            });
            s += Iso.pill(5, 1, 3.2, k >= 0 ? ['in arrival order', 'shortest first', 'take turns', 'learn from behaviour', 'fair by vruntime'][k] : 'click a scheduler', 'acc', 40);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => draw(+id));
          draw(-1);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Metrics', sub: 'turnaround · response', v: 'trade-off' }, { k: 'FIFO/SJF/RR', sub: 'quantum matters', v: 'classics' }, { k: 'MLFQ', sub: 'demote hogs, boost', v: 'adaptive' }, { k: 'CFS → EEVDF', sub: 'rbtree by vruntime', v: 'Linux' }, { k: 'Priority inversion', sub: 'Pathfinder 1997', v: 'inherit' }],
          foot: 'Next up: <b>locks and synchronization</b>.' }),
      },
    ],
  });
})();
