// Lesson · Locks & Synchronization
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .sy-t{fill:var(--ink);font:600 12px var(--sans)} svg .sy-b{fill:var(--ink);font:800 14px var(--sans)} svg .sy-h{fill:var(--ink);font:800 34px var(--mono)}
    svg .sy-s{fill:var(--ink2);font:600 11px var(--mono)} svg .sy-m{fill:var(--ink);font:700 12px var(--mono)} svg .sy-w{fill:#fff;font:800 12px var(--mono)}
    svg .sy-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .sy-card.act{stroke:var(--accent);stroke-width:2.5} svg .sy-card.bad{stroke:var(--bad);stroke-width:3;fill:color-mix(in srgb,var(--bad) 12%,var(--panel))}
    svg .sy-row{fill:var(--accent-soft)} svg .sy-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .sy-ln{stroke:var(--ink3);stroke-width:2;fill:none}
    svg .sy-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite} svg [data-id]{cursor:pointer}
    svg .sy-pulse{animation:sypulse .5s} @keyframes sypulse{from{transform:scale(1.25)}}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const TC = ['#4f86e8', '#d1497a', '#16a394', '#9b6ad6'];
  const rnd = n => Math.floor(Math.random() * n);
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });

  // ---------- 1. hand-scheduled race ----------
  const INS = ['mov eax, [counter]', 'add eax, 1', 'mov [counter], eax'], OPN = ['load', 'add', 'store'];
  const race0 = () => ({ pc: [0, 0], reg: [null, null], mem: 0, log: [], last: null });
  function raceStep(r, t) {
    if (r.pc[t] > 2) return false;
    const op = r.pc[t];
    if (op === 0) r.reg[t] = r.mem; else if (op === 1) r.reg[t]++; else r.mem = r.reg[t];
    r.pc[t]++; r.log.push({ t, op, v: op === 2 ? r.mem : r.reg[t] }); r.last = { t, op };
    return true;
  }
  function raceSVG(r) {
    let s = '';
    [0, 1].forEach(t => {
      const x = t ? 450 : 20, act = r.last && r.last.t === t;
      s += `<g data-id="t${t}"><rect class="sy-card ${act ? 'act' : ''}" x="${x}" y="30" width="210" height="190" rx="12"/>
        <circle cx="${x + 22}" cy="54" r="8" fill="${TC[t]}"/><text class="sy-b" x="${x + 38}" y="59">Thread ${t + 1}</text><text class="sy-s" x="${x + 196}" y="59" text-anchor="end">${r.pc[t] > 2 ? 'done ✓' : 'click to step'}</text>`;
      INS.forEach((l, k) => {
        const y = 76 + k * 34, nx = r.pc[t] === k, dn = r.pc[t] > k;
        if (nx) s += `<rect class="sy-row" x="${x + 8}" y="${y}" width="194" height="28" rx="6"/>`;
        s += `<text class="sy-m" x="${x + 16}" y="${y + 19}" ${dn ? 'opacity=".45"' : ''}>${nx ? '▶ ' : dn ? '✓ ' : '  '}${l}</text>`;
      });
      s += `<rect class="sy-slot" x="${x + 16}" y="${180}" width="178" height="30" rx="7"/><text class="sy-m" x="${x + 28}" y="200">eax (private) = <tspan style="fill:${TC[t]}">${r.reg[t] ?? '?'}</tspan></text></g>`;
    });
    const done = r.pc[0] > 2 && r.pc[1] > 2;
    s += `<rect class="sy-card ${done && r.mem < 2 ? 'bad' : ''}" x="270" y="70" width="140" height="110" rx="14"/><text class="sy-s" x="340" y="94" text-anchor="middle">shared RAM</text>
      <text class="sy-h ${r.last && r.last.op === 2 ? 'sy-pulse' : ''}" x="340" y="140" text-anchor="middle" style="transform-origin:340px 128px">${r.mem}</text><text class="sy-m" x="340" y="166" text-anchor="middle">counter</text>`;
    if (r.last && r.last.op !== 1) {
      const tx = r.last.t ? 450 : 230, mx = r.last.t ? 410 : 270;
      s += r.last.op === 0 ? `<path class="sy-ar" d="M${mx} 115 L${tx} 115"/>` : `<path class="sy-ar" d="M${tx} 135 L${mx} 135"/>`;
    }
    s += `<text class="sy-s" x="20" y="262">SCHEDULE SO FAR (you are the scheduler)</text>`;
    r.log.forEach((e, i) => {
      const x = 20 + i * 108;
      s += `<rect x="${x}" y="272" width="100" height="34" rx="8" fill="${TC[e.t]}"/><text class="sy-w" x="${x + 50}" y="294" text-anchor="middle">T${e.t + 1} ${OPN[e.op]}${e.op === 1 ? '' : ' ' + e.v}</text>`;
    });
    if (!r.log.length) s += `<text class="sy-t" x="20" y="294">Nothing yet: click a thread, or use the buttons below.</text>`;
    if (done) s += `<text class="sy-b" x="340" y="345" text-anchor="middle" style="fill:${r.mem < 2 ? 'var(--bad)' : 'var(--accent)'}">${r.mem < 2 ? 'Lost update! Two increments, counter = 1' : 'counter = 2. Correct, this time.'}</text>`;
    return SVG(680, 370, s);
  }

  // ---------- 2. the million-increment run (2 cores) ----------
  function bigRun(n, lock) {
    const T = [{ pc: 0, reg: 0, left: n }, { pc: 0, reg: 0, left: n }]; let mem = 0, owner = -1, ticks = 0;
    return { T, get mem() { return mem; }, get ticks() { return ticks; }, done: () => !T[0].left && !T[1].left,
      run(k) {
        for (let i = 0; i < k && (T[0].left || T[1].left); i++) {
          ticks++;
          for (let t = 0; t < 2; t++) {
            const th = T[t]; if (!th.left || Math.random() < 0.3) continue;   // cores stall now and then (cache misses)
            if (th.pc === 0) { if (lock) { if (owner !== -1) continue; owner = t; } th.reg = mem; th.pc = 1; }
            else if (th.pc === 1) { th.reg++; th.pc = 2; }
            else { mem = th.reg; th.pc = 0; th.left--; if (lock) owner = -1; }
          }
        }
      } };
  }

  // ---------- 3. spinlock ----------
  const SPIN = {
    naive: ['while (lock == 1) ;', 'lock = 1;', 'critical section', 'lock = 0;', 'other work'],
    tas: ['while (xchg(&lock, 1)) ;', 'critical section', 'lock = 0;', 'other work'],
  };
  const sp0 = mode => ({ mode, lock: 0, viol: 0, th: [0, 1, 2].map(() => ({ pc: 0, c: 0, spins: 0 })), last: -1, bad: false });
  const inCS = (sp, th) => th.pc === (sp.mode === 'naive' ? 2 : 1);
  function spStep(sp, t) {
    const th = sp.th[t], nv = sp.mode === 'naive'; sp.last = t;
    if (nv) {
      if (th.pc === 0) { if (sp.lock) th.spins++; else th.pc = 1; }
      else if (th.pc === 1) { sp.lock = 1; th.pc = 2; th.c = 3; }
      else if (th.pc === 2) { if (--th.c <= 0) th.pc = 3; }
      else if (th.pc === 3) { sp.lock = 0; th.pc = 4; th.c = 2 + rnd(4); }
      else if (--th.c <= 0) th.pc = 0;
    } else {
      if (th.pc === 0) { const old = sp.lock; sp.lock = 1; if (old) th.spins++; else { th.pc = 1; th.c = 3; } }
      else if (th.pc === 1) { if (--th.c <= 0) th.pc = 2; }
      else if (th.pc === 2) { sp.lock = 0; th.pc = 3; th.c = 2 + rnd(4); }
      else if (--th.c <= 0) th.pc = 0;
    }
    const n = sp.th.filter(x => inCS(sp, x)).length, was = sp.bad; sp.bad = n > 1;
    if (sp.bad && !was) sp.viol++;
    return sp.bad && !was;
  }
  function spSVG(sp) {
    let s = '';
    const inside = sp.th.map((x, i) => inCS(sp, x) ? i : -1).filter(i => i >= 0);
    s += `<rect class="sy-card" x="40" y="24" width="150" height="86" rx="12"/><text class="sy-s" x="115" y="46" text-anchor="middle">int lock</text><text class="sy-h" x="115" y="94" text-anchor="middle" style="fill:${sp.lock ? 'var(--on)' : 'var(--ink)'}">${sp.lock}</text>`;
    s += `<rect class="sy-card ${sp.bad ? 'bad' : ''}" x="240" y="16" width="400" height="104" rx="14"/><text class="sy-s" x="256" y="38">CRITICAL SECTION · at most one thread allowed</text>`;
    inside.forEach((i, k) => s += `<circle class="sy-pulse" style="transform-origin:${320 + k * 90}px 82px" cx="${320 + k * 90}" cy="82" r="24" fill="${TC[i]}"/><text class="sy-w" x="${320 + k * 90}" y="87" text-anchor="middle">T${i + 1}</text>`);
    if (!inside.length) s += `<text class="sy-t" x="440" y="86" text-anchor="middle">empty</text>`;
    if (sp.bad) s += `<text class="sy-b" x="630" y="108" text-anchor="end" style="fill:var(--bad)">${inside.length} threads inside!</text>`;
    const code = SPIN[sp.mode];
    sp.th.forEach((th, t) => {
      const x = 20 + t * 218;
      s += `<g data-id="s${t}"><rect class="sy-card ${sp.last === t ? 'act' : ''}" x="${x}" y="140" width="206" height="${36 + code.length * 28 + 30}" rx="12"/>
        <circle cx="${x + 20}" cy="162" r="8" fill="${TC[t]}"/><text class="sy-b" x="${x + 34}" y="167">T${t + 1}</text><text class="sy-s" x="${x + 194}" y="167" text-anchor="end">spins: ${th.spins}</text>`;
      code.forEach((l, k) => {
        const y = 178 + k * 28;
        if (th.pc === k) s += `<rect class="sy-row" x="${x + 6}" y="${y}" width="194" height="24" rx="5" ${th.pc === 0 && th.spins && sp.lock ? 'style="fill:color-mix(in srgb,var(--bad) 22%,transparent)"' : ''}/>`;
        s += `<text class="sy-m" x="${x + 12}" y="${y + 17}" style="font-size:11px">${th.pc === k ? '▶ ' : '  '}${l.replace(/&/g, '&amp;')}</text>`;
      });
      s += `<text class="sy-s" x="${x + 12}" y="${178 + code.length * 28 + 18}">click to run one step</text></g>`;
    });
    return SVG(680, 178 + 5 * 28 + 40, s);
  }

  // ---------- 4. spin vs sleep ----------
  const MXC = { work: 'var(--accent)', crit: 'var(--on)', spin: 'var(--bad)', sleep: 'var(--line)', wake: '#9b6ad6', want: 'var(--accent)' };
  const mx0 = (mode, H) => ({ mode, H, owner: -1, q: [], t: 0, spin: 0, sleep: 0, done: 0, th: [0, 1, 2, 3].map(() => ({ s: 'work', c: 2 + rnd(8), hist: [] })) });
  function mxTick(m) {
    m.t++;
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    for (const i of order) {
      const th = m.th[i];
      if (th.s === 'work') { if (--th.c <= 0) th.s = 'want'; }
      else if (th.s === 'wake') { if (--th.c <= 0) th.s = 'want'; }
      else if (th.s === 'crit') {
        if (--th.c <= 0) { m.owner = -1; m.done++; th.s = 'work'; th.c = 3 + rnd(8);
          if (m.mode === 'sleep' && m.q.length) { const w = m.q.shift(); m.th[w].s = 'wake'; m.th[w].c = 2; } }
      }
      if (th.s === 'want' || th.s === 'spin') {
        if (m.owner === -1) { m.owner = i; th.s = 'crit'; th.c = m.H; }
        else if (m.mode === 'spin') th.s = 'spin';
        else { th.s = 'sleep'; if (!m.q.includes(i)) m.q.push(i); }
      }
    }
    m.th.forEach(th => { th.hist.push(th.s); if (th.hist.length > 60) th.hist.shift(); if (th.s === 'spin') m.spin++; if (th.s === 'sleep') m.sleep++; });
  }
  function mxSVG(m) {
    let s = `<text class="sy-s" x="20" y="24">4 THREADS · 4 CPUs · ONE LOCK · time →</text>`;
    m.th.forEach((th, i) => {
      const y = 40 + i * 54;
      s += `<circle cx="34" cy="${y + 18}" r="10" fill="${TC[i]}"/><text class="sy-w" x="34" y="${y + 22}" text-anchor="middle" style="font-size:10px">T${i + 1}</text>`;
      s += `<rect class="sy-slot" x="54" y="${y}" width="${60 * 9 + 4}" height="36" rx="6"/>`;
      th.hist.forEach((h, k) => s += `<rect x="${56 + k * 9}" y="${y + 3}" width="8" height="30" rx="2" fill="${MXC[h]}"/>`);
      s += `<text class="sy-m" x="610" y="${y + 23}">${{ work: 'working', want: 'working', crit: 'HOLDS LOCK', spin: 'spinning', sleep: 'asleep', wake: 'waking…' }[th.s]}</text>`;
    });
    const L = [['work', 'work'], ['crit', 'critical section'], ['spin', 'spinning (burns CPU)'], ['sleep', 'asleep (CPU free)'], ['wake', 'waking']];
    let lx = 20; L.forEach(([k, t]) => { s += `<rect x="${lx}" y="262" width="14" height="14" rx="3" fill="${MXC[k]}" ${k === 'sleep' ? 'stroke="var(--ink3)"' : ''}/><text class="sy-s" x="${lx + 19}" y="274">${t}</text>`; lx += 34 + t.length * 6.6; });
    s += `<rect class="sy-card" x="20" y="292" width="640" height="46" rx="10"/><text class="sy-s" x="34" y="320">futex wait queue:</text>`;
    if (m.mode === 'spin') s += `<text class="sy-t" x="160" y="320">(not used: spinners never sleep)</text>`;
    else if (!m.q.length) s += `<text class="sy-t" x="160" y="320">empty</text>`;
    m.q.forEach((w, k) => s += `<rect x="${160 + k * 60}" y="302" width="50" height="26" rx="7" fill="${TC[w]}"/><text class="sy-w" x="${185 + k * 60}" y="320" text-anchor="middle">T${w + 1}</text>`);
    return SVG(680, 350, s);
  }

  // ---------- 5. bounded buffer ----------
  const BN = 5;
  const bb0 = () => ({ buf: [], next: 1, P: { s: 'make', p: 0 }, Q: { s: 'eat', p: 0, item: null }, pr: 2, cr: 1, ev: 'start', log: [] });
  function bbTick(b) {
    const say = (ev, t) => { b.ev = ev; b.log.unshift(t); b.log.length = Math.min(b.log.length, 4); };
    if (b.P.s === 'make') { b.P.p = Math.min(1, b.P.p + b.pr * 0.1); if (b.P.p >= 1) b.P.s = 'put'; }
    if (b.P.s === 'put') {
      if (b.buf.length < BN) { b.buf.push(b.next++); b.P = { s: 'make', p: 0 }; say('put', `producer put item ${b.next - 1}${b.Q.s === 'wait' ? ', signal(not_empty) wakes consumer' : ''}`); if (b.Q.s === 'wait') b.Q.s = 'get'; }
      else { b.P.s = 'wait'; say('fullwait', 'buffer FULL: producer waits on not_full'); }
    }
    if (b.Q.s === 'eat') { b.Q.p = Math.min(1, b.Q.p + b.cr * 0.1); if (b.Q.p >= 1) b.Q.s = 'get'; }
    if (b.Q.s === 'get') {
      if (b.buf.length) { b.Q = { s: 'eat', p: 0, item: b.buf.shift() }; say('get', `consumer took item ${b.Q.item}${b.P.s === 'wait' ? ', signal(not_full) wakes producer' : ''}`); if (b.P.s === 'wait') b.P.s = 'put'; }
      else { b.Q.s = 'wait'; say('emptywait', 'buffer EMPTY: consumer waits on not_empty'); }
    }
  }
  const itemCol = n => `hsl(${(n * 67) % 360} 65% 55%)`;
  function bbSVG(b) {
    let s = '';
    const actor = (x, name, A, verb) => {
      const w = A.s === 'wait';
      s += `<rect class="sy-card ${w ? '' : 'act'}" x="${x}" y="70" width="130" height="150" rx="14" ${w ? 'style="opacity:.75"' : ''}/><text class="sy-b" x="${x + 65}" y="96" text-anchor="middle">${name}</text>`;
      s += `<circle cx="${x + 65}" cy="145" r="30" fill="none" stroke="var(--line)" stroke-width="8"/>`;
      const p = w ? 1 : A.p, a = p * 2 * Math.PI - 0.0001, ex = x + 65 + 30 * Math.sin(a), ey = 145 - 30 * Math.cos(a);
      if (p > 0) s += `<path d="M${x + 65} 115 A30 30 0 ${p > 0.5 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${w ? 'var(--ink3)' : 'var(--accent)'}" stroke-width="8"/>`;
      s += `<text class="sy-m" x="${x + 65}" y="150" text-anchor="middle">${w ? 'zzz' : Math.round(p * 100) + '%'}</text>`;
      s += `<text class="sy-s" x="${x + 65}" y="196" text-anchor="middle">${w ? 'waiting on' : verb}</text><text class="sy-s" x="${x + 65}" y="210" text-anchor="middle" style="fill:${w ? 'var(--bad)' : 'var(--ink2)'}">${w ? (name === 'Producer' ? 'not_full' : 'not_empty') : (name === 'Producer' ? 'item ' + b.next : b.Q.item ? 'item ' + b.Q.item : '…')}</text>`;
    };
    actor(20, 'Producer', b.P, 'making');
    actor(530, 'Consumer', b.Q, 'using');
    s += `<text class="sy-s" x="340" y="98" text-anchor="middle">buf[${BN}] · count = ${b.buf.length}${b.buf.length === BN ? ' (FULL)' : b.buf.length ? '' : ' (EMPTY)'}</text>`;
    for (let k = 0; k < BN; k++) {
      const x = 180 + k * 66, it = b.buf[k];
      s += `<rect class="sy-slot" x="${x}" y="112" width="58" height="66" rx="9"/>`;
      if (it) s += `<rect x="${x + 6}" y="118" width="46" height="54" rx="7" fill="${itemCol(it)}"/><text class="sy-w" x="${x + 29}" y="150" text-anchor="middle" style="font-size:15px">${it}</text>`;
    }
    s += `<path class="sy-ln" d="M150 145 L176 145"/><path class="sy-ln" d="M512 145 L528 145"/><text class="sy-s" x="184" y="196">oldest → out</text><text class="sy-s" x="510" y="196" text-anchor="end">← newest</text>`;
    b.log.forEach((t, k) => s += `<text class="sy-t" x="340" y="${252 + k * 20}" text-anchor="middle" style="opacity:${1 - k * 0.22}${/wait/.test(t) && k === 0 ? ';fill:var(--bad)' : ''}">${t}</text>`);
    return SVG(680, 340, s);
  }

  // ---------- 6. semaphore ----------
  const se0 = k => ({ k, val: k, slots: Array(k).fill(null), q: [], next: 1, auto: true, ev: '' });
  function seWait(e) {
    const id = e.next++;
    if (e.val > 0) { e.val--; const i = e.slots.indexOf(null); e.slots[i] = { id, t: 25 + rnd(30) }; e.ev = 'wait'; return `car ${id}: sem_wait → value was >0, parks`; }
    e.q.push(id); e.ev = 'block'; return `car ${id}: sem_wait → value 0, sleeps in queue`;
  }
  function sePost(e, i) {
    const id = e.slots[i].id; e.slots[i] = null; e.ev = 'post';
    if (e.q.length) { const w = e.q.shift(); e.slots[i] = { id: w, t: 25 + rnd(30) }; return `car ${id} leaves: sem_post wakes car ${w}`; }
    e.val++; return `car ${id} leaves: sem_post → value ${e.val}`;
  }
  function seSVG(e, msg) {
    let s = `<rect class="sy-card" x="20" y="24" width="150" height="110" rx="14"/><text class="sy-s" x="95" y="46" text-anchor="middle">sem value</text><text class="sy-h" x="95" y="104" text-anchor="middle" style="fill:${e.val ? 'var(--accent)' : 'var(--bad)'}">${e.val}</text>`;
    s += `<text class="sy-s" x="200" y="40">PARKING SPOTS (permits = ${e.k}) · click a car to make it leave</text>`;
    e.slots.forEach((c, i) => {
      const x = 200 + i * 116;
      s += `<rect class="sy-slot" x="${x}" y="52" width="104" height="82" rx="10" style="stroke-dasharray:6 4"/>`;
      if (c) s += `<g data-id="p${i}"><rect class="sy-pulse" style="transform-origin:${x + 52}px 93px" x="${x + 10}" y="64" width="84" height="58" rx="14" fill="${itemCol(c.id)}"/><text class="sy-w" x="${x + 52}" y="98" text-anchor="middle" style="font-size:15px">car ${c.id}</text></g>`;
      else s += `<text class="sy-s" x="${x + 52}" y="98" text-anchor="middle">free</text>`;
    });
    s += `<text class="sy-s" x="20" y="176">WAIT QUEUE (blocked in sem_wait, using no CPU)</text><rect class="sy-card" x="20" y="186" width="640" height="70" rx="12"/>`;
    if (!e.q.length) s += `<text class="sy-t" x="40" y="226">nobody waiting</text>`;
    e.q.slice(0, 9).forEach((id, k) => s += `<rect x="${32 + k * 70}" y="198" width="62" height="46" rx="10" fill="${itemCol(id)}" opacity=".8"/><text class="sy-w" x="${63 + k * 70}" y="226" text-anchor="middle">${id}</text>`);
    if (e.q.length > 9) s += `<text class="sy-m" x="650" y="226" text-anchor="end">+${e.q.length - 9}</text>`;
    if (msg) s += `<text class="sy-b" x="340" y="292" text-anchor="middle">${msg}</text>`;
    return SVG(680, 310, s);
  }

  // ---------- 7. memory ordering (x86-TSO store buffers) ----------
  const PROG = f => [[['st', 'x'], ...(f ? [['mf']] : []), ['ld', 'y', 'r1']], [['st', 'y'], ...(f ? [['mf']] : []), ['ld', 'x', 'r2']]];
  const mo0 = (f, tally) => ({ f, P: PROG(f), pc: [0, 0], sb: [[], []], mem: { x: 0, y: 0 }, r: { r1: null, r2: null }, msg: '', tally: tally || { '00': 0, '01': 0, '10': 0, '11': 0 } });
  const insTxt = i => i[0] === 'st' ? `${i[1]} = 1` : i[0] === 'mf' ? 'mfence' : `${i[2]} = ${i[1]}`;
  function moDrain(m, c) { if (!m.sb[c].length) return false; const v = m.sb[c].shift(); m.mem[v] = 1; m.msg = `CPU${c} store buffer drains: ${v} = 1 reaches RAM`; return true; }
  function moStep(m, c) {
    const i = m.P[c][m.pc[c]]; if (!i) return moDrain(m, c);
    if (i[0] === 'st') { m.sb[c].push(i[1]); m.msg = `CPU${c}: ${i[1]} = 1 parked in its store buffer (RAM still says 0)`; }
    else if (i[0] === 'mf') { if (m.sb[c].length) { moDrain(m, c); m.msg = `CPU${c}: mfence stalls until its buffer is drained`; return true; } m.msg = `CPU${c}: mfence passes, buffer empty`; }
    else { const own = m.sb[c].includes(i[1]); m.r[i[2]] = own ? 1 : m.mem[i[1]]; m.msg = `CPU${c}: ${i[2]} = ${i[1]} reads ${m.r[i[2]]} from ${own ? 'its own buffer' : 'RAM'}`; }
    m.pc[c]++; return true;
  }
  const moDone = m => m.pc[0] >= m.P[0].length && m.pc[1] >= m.P[1].length;
  function moRandom(m) {
    let g = 0;
    while (!moDone(m) && g++ < 50) { const ch = []; [0, 1].forEach(c => { if (m.pc[c] < m.P[c].length) ch.push(['s', c]); if (m.sb[c].length) ch.push(['d', c]); }); const [k, c] = ch[rnd(ch.length)]; k === 's' ? moStep(m, c) : moDrain(m, c); }
    while (moDrain(m, 0) || moDrain(m, 1));
  }
  function moSVG(m) {
    let s = '';
    [0, 1].forEach(c => {
      const x = c ? 360 : 20;
      s += `<g data-id="c${c}"><rect class="sy-card" x="${x}" y="16" width="300" height="168" rx="12"/><text class="sy-b" x="${x + 16}" y="40">CPU${c} · Thread ${c}</text><text class="sy-s" x="${x + 284}" y="40" text-anchor="end">click to step</text>`;
      m.P[c].forEach((i, k) => { const y = 52 + k * 26; if (m.pc[c] === k) s += `<rect class="sy-row" x="${x + 10}" y="${y}" width="140" height="22" rx="5"/>`; s += `<text class="sy-m" x="${x + 18}" y="${y + 16}" ${m.pc[c] > k ? 'opacity=".45"' : ''}>${m.pc[c] === k ? '▶ ' : m.pc[c] > k ? '✓ ' : '  '}${insTxt(i)}</text>`; });
      const rn = c ? 'r2' : 'r1';
      s += `<text class="sy-m" x="${x + 170}" y="68">${rn} = <tspan style="fill:var(--accent)">${m.r[rn] ?? '?'}</tspan></text>`;
      s += `<text class="sy-s" x="${x + 16}" y="146">store buffer:</text><rect class="sy-slot" x="${x + 110}" y="130" width="174" height="34" rx="7"/>`;
      m.sb[c].forEach((v, k) => s += `<rect x="${x + 116 + k * 60}" y="135" width="54" height="24" rx="5" fill="var(--on)"/><text class="sy-m" x="${x + 143 + k * 60}" y="152" text-anchor="middle" style="fill:#2a1d00">${v}=1</text>`);
      s += `</g>`;
    });
    s += `<rect class="sy-card" x="220" y="210" width="240" height="64" rx="12"/><text class="sy-s" x="236" y="232">shared RAM</text><text class="sy-m" x="290" y="260" style="font-size:18px">x = ${m.mem.x}</text><text class="sy-m" x="390" y="260" style="font-size:18px">y = ${m.mem.y}</text>`;
    s += `<path class="sy-ln" d="M170 184 L240 210"/><path class="sy-ln" d="M510 184 L440 210"/>`;
    if (m.msg) s += `<text class="sy-t" x="340" y="300" text-anchor="middle">${m.msg}</text>`;
    const tot = Object.values(m.tally).reduce((a, b) => a + b, 0);
    if (tot) { s += `<text class="sy-s" x="20" y="330">OUTCOMES OVER ${tot} RUNS (r1 r2)</text>`; Object.entries(m.tally).forEach(([k, v], j) => { const x = 20 + j * 162, w = tot ? 150 * v / tot : 0; s += `<rect class="sy-slot" x="${x}" y="338" width="150" height="22" rx="5"/><rect x="${x}" y="338" width="${w}" height="22" rx="5" fill="${k === '00' ? 'var(--bad)' : 'var(--accent)'}"/><text class="sy-m" x="${x + 6}" y="354" style="fill:${w > 60 ? '#fff' : 'var(--ink)'}">${k[0]} ${k[1]}: ${v}</text>`; }); }
    return SVG(680, 370, s);
  }

  Course.register({
    id: 'sync',
    state: () => ({ r: race0(), n: 100000, lock: false, runs: [], big: null, sp: sp0('naive'), mx: mx0('spin', 6), bb: bb0(), se: se0(3), seMsg: '', mo: mo0(false) }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'counter++ is three steps', tag: 'Play',
        body: `<p>Two <b>threads</b> share one variable and both run <code>counter++</code>. It looks like one action, but the CPU does three: <b>load</b> into a register, <b>add</b>, <b>store</b> back.</p>
               <p>You are the scheduler. Click the threads in any order. Can you make two increments add up to just 1?</p>`,
        note: ['Try', 'T1 load, T2 load, then let both finish. Each copied 0 into its own register, so both store 1. That is a <b>race condition</b>: the result depends on timing.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(raceSVG(st.r));
          const go = t => { if (!raceStep(st.r, t)) return; draw(); api.refresh(); if (st.r.pc[0] > 2 && st.r.pc[1] > 2 && st.r.mem < 2) api.toast('Lost update: <b>1 + 1 = 1</b>'); };
          onId(api, id => go(+id[1]));
          const o = api.overlay(`<button class="sbtn pri" data-a="0">Step T1</button><button class="sbtn pri" data-a="1">Step T2</button><button class="sbtn" data-a="rand">Random schedule</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'reset') { st.r = race0(); draw(); api.refresh(); }
            else if (a === 'rand') { st.r = race0(); while (st.r.pc[0] < 3 || st.r.pc[1] < 3) { const t = st.r.pc[0] > 2 ? 1 : st.r.pc[1] > 2 ? 0 : rnd(2); raceStep(st.r, t); } draw(); api.refresh(); api.toast(st.r.mem < 2 ? 'This schedule <b>lost an update</b>' : 'This schedule was fine: <b>2</b>'); }
            else go(+a); });
          draw();
        },
        code: st => ({ title: 'gcc -O0, x86-64', lines: [C('// both threads run this line'), 'counter++;', '', C('// …which the compiler turns into'), `${K('mov')} eax, DWORD PTR counter[rip]  ${C('; load')}`, `${K('add')} eax, ${N(1)}                        ${C('; add')}`, `${K('mov')} DWORD PTR counter[rip], eax  ${C('; store')}`], hl: st.r.last ? [4 + st.r.last.op] : [1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'counter', sub: 'in RAM', v: st.r.mem, hl: true }, { k: 'T1 eax', v: st.r.reg[0] ?? '?' }, { k: 'T2 eax', v: st.r.reg[1] ?? '?' }, { k: 'Expected', v: 2 }], foot: 'Each thread has its <b>own registers</b> but shares RAM. Threads were the previous lesson.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Two cores, a million times', tag: 'Play',
        body: `<p>On a real multicore machine both threads run <b>at the same time</b>, so the bad interleaving happens constantly. Run the classic test: each thread adds 1 to <code>counter</code> N times.</p>
               <p>Run it a few times. The answer is wrong, and <b>different every run</b>. Then wrap the increment in a <b>mutex</b>.</p>`,
        note: ['Real life', 'Compile this with <code>gcc -O0 -pthread</code> and run it: on a multicore PC you will typically see far less than 2,000,000. Bugs like this hide for months because they depend on timing.'],
        scene(api) {
          const st = api.st; let raf = null;
          const draw = () => {
            const R = st.big, n = st.n, exp = 2 * n;
            let s = `<text class="sy-s" x="20" y="28">2 THREADS × ${n.toLocaleString('en-US')} INCREMENTS ${st.lock ? '· WITH MUTEX' : '· NO LOCK'}</text>`;
            [0, 1].forEach(t => { const d = R ? n - R.T[t].left : 0, y = 44 + t * 40; s += `<circle cx="32" cy="${y + 14}" r="9" fill="${TC[t]}"/><rect class="sy-slot" x="52" y="${y}" width="480" height="28" rx="6"/><rect x="52" y="${y}" width="${480 * d / n}" height="28" rx="6" fill="${TC[t]}"/><text class="sy-m" x="544" y="${y + 19}">${d.toLocaleString('en-US')}</text>`; });
            const v = R ? R.mem : 0;
            s += `<rect class="sy-card" x="20" y="136" width="300" height="100" rx="14"/><text class="sy-s" x="36" y="158">counter</text><text class="sy-h" x="36" y="208" style="font-size:36px;fill:${R && R.done() && v < exp ? 'var(--bad)' : 'var(--ink)'}">${v.toLocaleString('en-US')}</text><text class="sy-s" x="36" y="228">expected ${exp.toLocaleString('en-US')}</text>`;
            const lost = R && R.done() ? exp - v : null;
            s += `<rect class="sy-card" x="340" y="136" width="320" height="100" rx="14"/><text class="sy-s" x="356" y="158">lost updates</text><text class="sy-h" x="356" y="208" style="font-size:36px;fill:${lost ? 'var(--bad)' : 'var(--accent)'}">${lost == null ? '…' : lost.toLocaleString('en-US')}</text><text class="sy-s" x="356" y="228">${lost == null ? 'press Run' : Math.round(100 * lost / exp) + '% of increments vanished'}</text>`;
            s += `<text class="sy-s" x="20" y="272">PAST RUNS (each dot = one run, scale ${n.toLocaleString('en-US')} → ${exp.toLocaleString('en-US')})</text><line class="sy-ln" x1="30" x2="650" y1="300" y2="300"/>`;
            [[n, n], [exp, exp]].forEach(([a]) => { const x = 30 + 620 * (a - n) / n; s += `<line class="sy-ln" x1="${x}" x2="${x}" y1="292" y2="308"/>`; });
            st.runs.forEach((r, k) => { const x = 30 + 620 * Math.max(0, r.v - r.n) / r.n; s += `<circle cx="${x}" cy="300" r="8" fill="${r.lock ? 'var(--accent)' : 'var(--bad)'}" opacity="${0.4 + 0.6 * (k + 1) / st.runs.length}"/>`; });
            s += `<text class="sy-s" x="30" y="326">${n.toLocaleString('en-US')}</text><text class="sy-s" x="650" y="326" text-anchor="end">${exp.toLocaleString('en-US')} (correct)</text>`;
            api.svg(SVG(680, 340, s));
          };
          const run = () => {
            cancelAnimationFrame(raf); st.big = bigRun(st.n, st.lock); const per = Math.ceil(st.n * 1.6 / 70);
            const R0 = st.big; const fr = () => { if (st.big !== R0) return; st.big.run(per); draw(); api.refresh(); if (!st.big.done()) raf = requestAnimationFrame(fr); else { st.runs.push({ v: st.big.mem, n: st.n, lock: st.lock }); if (st.runs.length > 12) st.runs.shift(); draw(); api.toast(st.big.mem === 2 * st.n ? 'Exactly right: <b>' + st.big.mem.toLocaleString('en-US') + '</b>' : 'Got <b>' + st.big.mem.toLocaleString('en-US') + '</b> instead of ' + (2 * st.n).toLocaleString('en-US')); } };
            fr();
          };
          const NS = [1000, 10000, 100000, 1000000];
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run</button><span class="slider">N <input type="range" min="0" max="3" value="${NS.indexOf(st.n)}" data-n><b>${st.n.toLocaleString('en-US')}</b></span><button class="sbtn ${st.lock ? 'pri' : ''}" data-a="lock">${st.lock ? 'Mutex: ON' : 'Mutex: OFF'}</button>`, 'bottom');
          const inp = o.querySelector('[data-n]');
          inp.oninput = () => { cancelAnimationFrame(raf); st.n = NS[+inp.value]; inp.nextElementSibling.textContent = st.n.toLocaleString('en-US'); st.big = null; st.runs = []; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'run') run();
            else { cancelAnimationFrame(raf); st.lock = !st.lock; b.textContent = st.lock ? 'Mutex: ON' : 'Mutex: OFF'; b.classList.toggle('pri', st.lock); st.big = null; draw(); api.refresh(); } });
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'race.c', lines: [`${K('#include')} &lt;pthread.h&gt;`, `${K('long')} counter = ${N(0)};`, st.lock ? `pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;` : C('// no lock'), `${K('void')} *work(${K('void')} *arg) {`, `    ${K('for')} (${K('long')} i = ${N(0)}; i &lt; N; i++) {`, st.lock ? '        pthread_mutex_lock(&amp;m);' : '', '        counter++;', st.lock ? '        pthread_mutex_unlock(&amp;m);' : '', '    }', `    ${K('return')} NULL;`, '}', `${C('// main: pthread_create ×2, pthread_join ×2,')}`, `${C('//       printf("%ld\\n", counter);')}`], hl: st.lock ? [5, 6, 7] : [6], dim: st.lock ? [] : [2] }),
        panel: st => ({ title: 'This run', rows: [{ k: 'Per thread', v: st.n.toLocaleString('en-US') }, { k: 'Expected', v: (2 * st.n).toLocaleString('en-US') }, { k: 'Got', v: st.big ? st.big.mem.toLocaleString('en-US') : '–', hl: true }, { k: 'Mutex', v: st.lock ? 'yes' : 'no' }], foot: 'Simulated: two cores step through load/add/store, each stalling at random like real cores waiting on cache.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'A spinlock from one atomic instruction', tag: 'Concept',
        body: `<p>The code between lock and unlock is the <b>critical section</b>. A first try at a lock: wait until <code>lock</code> is 0, then set it to 1. But checking and setting are <b>two steps</b>, the same bug as before.</p>
               <p>The fix is hardware: <code>xchg</code> is an <b>atomic test-and-set</b>. It writes 1 and returns the old value as one indivisible step.</p>`,
        note: ['Break it', 'In <b>Naive</b> mode click T1 once (it sees 0), then T2 once (it also sees 0). Now step both: two threads inside. In <b>Atomic</b> mode no schedule can do that.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(spSVG(st.sp));
          const step = t => { if (spStep(st.sp, t)) api.toast(`Mutual exclusion <b>broken</b>: ${st.sp.mode === 'naive' ? 'check-then-set raced' : '??'}`); draw(); api.refresh(); };
          onId(api, id => { stop(); step(+id[1]); });
          const o = api.overlay(`<button class="sbtn pri" data-a="auto">▶ Auto-run</button><button class="sbtn ${st.sp.mode === 'naive' ? 'pri' : ''}" data-m="naive">Naive flag</button><button class="sbtn ${st.sp.mode === 'tas' ? 'pri' : ''}" data-m="tas">Atomic xchg</button>`, 'bottom');
          const ab = o.querySelector('[data-a]');
          const stop = () => { clearInterval(timer); timer = null; ab.textContent = '▶ Auto-run'; };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a) { if (timer) return stop(); timer = setInterval(() => step(rnd(3)), 220); ab.textContent = '⏸ Pause'; }
            else { stop(); st.sp = sp0(b.dataset.m); o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); } });
          api.onLeave(stop);
          draw();
        },
        code: st => st.sp.mode === 'naive'
          ? { title: 'Broken lock', lines: [`${K('int')} lock = ${N(0)};`, `${K('void')} lock_acquire(${K('void')}) {`, `    ${K('while')} (lock == ${N(1)}) ;   ${C('// step 1: check')}`, `    lock = ${N(1)};             ${C('// step 2: set')}`, '}', C('// a switch between step 1 and 2'), C('// lets two threads through'), `${K('void')} lock_release(${K('void')}) { lock = ${N(0)}; }`], hl: [2, 3] }
          : { title: 'spinlock.c (C11 atomics)', lines: [`${K('#include')} &lt;stdatomic.h&gt;`, 'atomic_flag lock = ATOMIC_FLAG_INIT;', `${K('void')} spin_lock(${K('void')}) {`, `    ${K('while')} (atomic_flag_test_and_set(&amp;lock))`, `        ;            ${C('// spin: burns CPU')}`, '}', `${K('void')} spin_unlock(${K('void')}) { atomic_flag_clear(&amp;lock); }`, '', C('// same idea with compare-and-swap:'), `${K('int')} zero = ${N(0)};`, `${K('while')} (!atomic_compare_exchange_weak(&amp;l, &amp;zero, ${N(1)}))`, `    zero = ${N(0)};   ${C('// x86: lock cmpxchg')}`], hl: [3] },
        panel: st => ({ title: st.sp.mode === 'naive' ? 'Naive flag' : 'Atomic test-and-set', rows: [{ k: 'lock', v: st.sp.lock }, { k: 'Inside now', v: st.sp.th.filter(x => inCS(st.sp, x)).length, hl: st.sp.bad }, { k: 'Violations', v: st.sp.viol, hl: st.sp.viol > 0 }, { k: 'Total spins', sub: 'wasted loops', v: st.sp.th.reduce((a, x) => a + x.spins, 0) }], foot: 'The Linux kernel uses spinlocks (<code>spin_lock()</code>) for short sections where sleeping is not allowed.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Mutexes sleep instead of spin', tag: 'Concept',
        body: `<p>A spinning thread burns its CPU doing nothing. A <b>mutex</b> lets a waiting thread <b>sleep</b>: the kernel parks it on a wait queue and wakes it when the lock is released.</p>
               <p>Sleeping costs a system call and a wake-up, so it pays off when the lock is held for a while. Drag the hold time and compare red with grey.</p>`,
        note: ['futex', 'Linux <code>pthread_mutex_lock</code> first tries one atomic compare-and-swap in user space. Only if the lock is taken does it call <code>futex(FUTEX_WAIT)</code> to sleep. Uncontended locking never enters the kernel.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(mxSVG(st.mx));
          const timer = setInterval(() => { mxTick(st.mx); draw(); if (st.mx.t % 5 === 0) api.refresh(); }, 110);
          api.onLeave(() => clearInterval(timer));
          const o = api.overlay(`<button class="sbtn ${st.mx.mode === 'spin' ? 'pri' : ''}" data-m="spin">Spinlock</button><button class="sbtn ${st.mx.mode === 'sleep' ? 'pri' : ''}" data-m="sleep">Mutex (sleep)</button><span class="slider">hold time <input type="range" min="1" max="20" value="${st.mx.H}" data-h><b>${st.mx.H}</b></span>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.mx = mx0(b.dataset.m, st.mx.H); o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          const h = o.querySelector('[data-h]'); h.oninput = () => { st.mx = mx0(st.mx.mode, +h.value); h.nextElementSibling.textContent = h.value; api.refresh(); };
          draw();
        },
        code: st => ({ title: 'What pthread_mutex does', lines: ['pthread_mutex_lock(&amp;m);', C('//  fast path: CAS 0→1 in user space'), C('//  taken? futex(&m, FUTEX_WAIT, …): sleep'), 'counter++;', 'pthread_mutex_unlock(&amp;m);', C('//  waiters? futex(&m, FUTEX_WAKE, 1)'), '', C('// spinlock instead:'), `${K('while')} (atomic_flag_test_and_set(&amp;l)) ;`], hl: st.mx.mode === 'spin' ? [8] : [0, 2, 4, 5] }),
        panel: st => { const m = st.mx, tot = Math.max(1, m.t * 4); return { title: m.mode === 'spin' ? 'Spinlock' : 'Sleeping mutex', rows: [{ k: 'Ticks', v: m.t }, { k: 'CPU burned spinning', v: Math.round(100 * m.spin / tot) + '%', hl: m.mode === 'spin' }, { k: 'CPU freed by sleeping', v: Math.round(100 * m.sleep / tot) + '%', hl: m.mode === 'sleep' }, { k: 'Sections done', sub: 'per 100 ticks', v: (100 * m.done / Math.max(1, m.t)).toFixed(1) }], foot: 'Short holds: spinning avoids the wake-up cost. Long holds: sleeping frees CPUs for other work.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Condition variables: producer & consumer', tag: 'Play',
        body: `<p>Sometimes a thread must wait for a <b>condition</b>, not just a lock: "the buffer has an item" or "the buffer has room". A <b>condition variable</b> lets it sleep until another thread <b>signals</b>.</p>
               <p>Change the speeds. A fast producer fills the buffer and sleeps on <code>not_full</code>; a fast consumer drains it and sleeps on <code>not_empty</code>.</p>`,
        note: ['Why while, not if?', '<code>pthread_cond_wait</code> may return without a signal (a <b>spurious wakeup</b>), and another thread may grab the item first. Always re-check the condition in a loop.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(bbSVG(st.bb));
          const timer = setInterval(() => { const e = st.bb.ev; bbTick(st.bb); draw(); if (st.bb.ev !== e) api.refresh(); }, 100);
          api.onLeave(() => clearInterval(timer));
          const o = api.overlay(`<span class="slider">producer <input type="range" min="1" max="10" value="${st.bb.pr * 2}" data-p><b>${st.bb.pr}/s</b></span><span class="slider">consumer <input type="range" min="1" max="10" value="${st.bb.cr * 2}" data-c><b>${st.bb.cr}/s</b></span><button class="sbtn" data-r>Reset</button>`, 'bottom');
          o.querySelector('[data-p]').oninput = e => { st.bb.pr = e.target.value / 2; e.target.nextElementSibling.textContent = st.bb.pr + '/s'; };
          o.querySelector('[data-c]').oninput = e => { st.bb.cr = e.target.value / 2; e.target.nextElementSibling.textContent = st.bb.cr + '/s'; };
          o.querySelector('[data-r]').onclick = () => { const { pr, cr } = st.bb; st.bb = bb0(); st.bb.pr = pr; st.bb.cr = cr; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Bounded buffer (pthreads)', lines: [`${K('void')} put(${K('int')} item) {`, '    pthread_mutex_lock(&amp;m);', `    ${K('while')} (count == N)`, '        pthread_cond_wait(&amp;not_full, &amp;m);', '    buf[tail] = item; tail = (tail+1) % N; count++;', '    pthread_cond_signal(&amp;not_empty);', '    pthread_mutex_unlock(&amp;m);', '}', `${K('int')} get(${K('void')}) {`, '    pthread_mutex_lock(&amp;m);', `    ${K('while')} (count == ${N(0)})`, '        pthread_cond_wait(&amp;not_empty, &amp;m);', '    item = buf[head]; head = (head+1) % N; count--;', '    pthread_cond_signal(&amp;not_full);', '    pthread_mutex_unlock(&amp;m);', '}'],
          hl: { put: [4, 5], fullwait: [2, 3], get: [12, 13], emptywait: [10, 11], start: [] }[st.bb.ev] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'count', v: st.bb.buf.length + ' / ' + BN, hl: st.bb.buf.length === BN || !st.bb.buf.length }, { k: 'Producer', v: st.bb.P.s === 'wait' ? 'asleep' : 'running' }, { k: 'Consumer', v: st.bb.Q.s === 'wait' ? 'asleep' : 'running' }, { k: 'Items made', v: st.bb.next - 1 }], foot: '<code>pthread_cond_wait</code> releases the mutex while asleep and re-takes it before returning. A shell pipe <code>a | b</code> is exactly this, inside the kernel.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Semaphores: counting permits', tag: 'Concept',
        body: `<p>A <b>semaphore</b> is a counter with two operations. <code>sem_wait</code> takes a permit, or sleeps if there are none. <code>sem_post</code> gives one back and wakes a sleeper.</p>
               <p>Think of a car park with N spaces. Send cars in, click parked cars to leave, and watch the value and the queue.</p>`,
        note: ['One tool, many uses', 'A semaphore that starts at <b>1</b> works as a lock. Two semaphores (<code>empty = N</code>, <code>full = 0</code>) build the bounded buffer from the last step. Dijkstra invented them around 1965.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(seSVG(st.se, st.seMsg));
          const say = m => { st.seMsg = m; draw(); api.refresh(); };
          const timer = setInterval(() => {
            const e = st.se; let m = null;
            e.slots.forEach((c, i) => { if (c && --c.t <= 0) m = sePost(e, i); });
            if (e.auto && Math.random() < 0.09 && e.q.length < 12) m = seWait(e);
            if (m) say(m);
          }, 150);
          api.onLeave(() => clearInterval(timer));
          onId(api, id => say(sePost(st.se, +id.slice(1))));
          const o = api.overlay(`<button class="sbtn pri" data-a="car">Car arrives (sem_wait)</button><button class="sbtn ${st.se.auto ? 'pri' : ''}" data-a="auto">Auto traffic</button><span class="slider">permits <input type="range" min="1" max="4" value="${st.se.k}" data-k><b>${st.se.k}</b></span>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'car') say(seWait(st.se));
            else { st.se.auto = !st.se.auto; b.classList.toggle('pri', st.se.auto); } });
          const k = o.querySelector('[data-k]'); k.oninput = () => { const a = st.se.auto; st.se = se0(+k.value); st.se.auto = a; k.nextElementSibling.textContent = k.value; say(''); };
          draw();
        },
        code: st => ({ title: 'POSIX semaphores', lines: [`${K('#include')} &lt;semaphore.h&gt;`, 'sem_t spots;', `sem_init(&amp;spots, ${N(0)}, ${N(st.se.k)});   ${C('// value = ' + st.se.k)}`, '', C('// each car (a thread):'), `sem_wait(&amp;spots);   ${C('// value>0 ? value-- : sleep')}`, 'park();', `sem_post(&amp;spots);   ${C('// value++, wake one sleeper')}`], hl: st.se.ev === 'post' ? [7] : st.se.ev ? [5] : [2] }),
        panel: st => ({ title: 'Semaphore', rows: [{ k: 'Value', v: st.se.val, hl: true }, { k: 'Parked', v: st.se.slots.filter(Boolean).length + ' / ' + st.se.k }, { k: 'Sleeping in queue', v: st.se.q.length }], foot: 'Value never goes below 0. When it is 0, <code>sem_wait</code> blocks the calling thread in the kernel.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Memory ordering & why volatile is not a lock', tag: 'Deep dive',
        body: `<p>Each core has a <b>store buffer</b>: writes wait there before reaching RAM, so a core's later read can overtake its earlier write. On x86, both threads below can read <b>0</b>, an outcome no interleaving explains.</p>
               <p><code>volatile</code> only stops the <b>compiler</b> caching a variable. It emits no fence and makes nothing atomic. Add <code>mfence</code> and (0, 0) disappears.</p>`,
        note: ['In practice', 'Use C11 <code>atomic_*</code> or a mutex; both include the right fences. The Linux kernel uses <code>READ_ONCE</code>, <code>WRITE_ONCE</code> and <code>smp_mb()</code>. ARM reorders even more than x86.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(moSVG(st.mo));
          const fin = () => { if (moDone(st.mo) && !st.mo.sb[0].length && !st.mo.sb[1].length && !st.mo.counted) { st.mo.counted = 1; const k = '' + st.mo.r.r1 + st.mo.r.r2; st.mo.tally[k]++; if (k === '00') api.toast('r1 = 0 and r2 = 0: <b>both reads overtook both writes</b>'); } };
          onId(api, id => { moStep(st.mo, +id[1]); fin(); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" data-a="d0">Drain CPU0</button><button class="sbtn" data-a="d1">Drain CPU1</button><button class="sbtn" data-a="new">New run</button><button class="sbtn pri" data-a="k">Run 1,000 random</button><button class="sbtn ${st.mo.f ? 'pri' : ''}" data-a="f">mfence: ${st.mo.f ? 'ON' : 'OFF'}</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, T = st.mo.tally;
            if (a === 'd0' || a === 'd1') { moDrain(st.mo, +a[1]); fin(); }
            else if (a === 'new') st.mo = mo0(st.mo.f, T);
            else if (a === 'k') { for (let i = 0; i < 1000; i++) { const m = mo0(st.mo.f, T); moRandom(m); T['' + m.r.r1 + m.r.r2]++; } st.mo = mo0(st.mo.f, T); api.toast(`(0,0) happened <b>${T['00']}</b> times`); }
            else { const f = !st.mo.f; st.mo = mo0(f); b.textContent = 'mfence: ' + (f ? 'ON' : 'OFF'); b.classList.toggle('pri', f); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Store buffering litmus test', lines: [C('// x = y = 0 at start'), C('// Thread 0          Thread 1'), `x = ${N(1)};             y = ${N(1)};`, st.mo.f ? `${K('mfence')}             ${K('mfence')}` : C('// (no fence)'), 'r1 = y;            r2 = x;', '', C('// can r1 == 0 && r2 == 0 ?'), `${K('volatile int')} x, y;   ${C('// still YES')}`, `atomic_store(&amp;x, ${N(1)});  ${C('// seq_cst: NO')}`, C('// gcc emits xchg (or mov + mfence)')], hl: st.mo.f ? [3, 8] : [2, 4, 7] }),
        panel: st => ({ title: st.mo.f ? 'With mfence' : 'Plain stores', rows: [['00', 'r1=0 r2=0'], ['01', 'r1=0 r2=1'], ['10', 'r1=1 r2=0'], ['11', 'r1=1 r2=1']].map(([k, t]) => ({ k: t, v: st.mo.tally[k], hl: k === '00' && st.mo.tally[k] > 0 })), foot: 'Model of x86-TSO: each store sits in a FIFO buffer until drained; loads check their own buffer first.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Shared data plus threads means races. Atomic instructions build spinlocks; mutexes sleep; condition variables and semaphores let threads wait for each other. Next: what happens when threads wait for each other <b>forever</b>. Optional quiz:</p>`,
        quiz: [
          { q: 'Why can two threads running counter++ lose an update?', o: ['The CPU adds wrongly', 'counter++ is a load, an add and a store, and they can interleave', 'RAM forgets values', 'Threads cannot share memory'], a: 1, why: 'Both can load the old value before either stores.' },
          { q: 'What makes a test-and-set spinlock correct?', o: ['It checks the flag twice', 'The read and the write happen as one atomic instruction', 'It uses volatile', 'It sleeps in the kernel'], a: 1, why: 'xchg / cmpxchg do read-modify-write indivisibly.' },
          { q: 'A consumer finds the buffer empty. With a condition variable it…', o: ['Spins until an item appears', 'Calls pthread_cond_wait, which sleeps and releases the mutex', 'Exits the program', 'Reads a stale item'], a: 1, why: 'It sleeps until a producer signals not_empty, then re-checks in a while loop.' },
        ],
        scene(api) { const r = race0(); [0, 1, 0, 0, 1, 1].forEach(t => raceStep(r, t)); api.svg(raceSVG(r)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Race condition', sub: 'load/add/store', v: 'lost update' }, { k: 'Spinlock', sub: 'atomic xchg', v: 'busy-wait' }, { k: 'Mutex', sub: 'futex', v: 'sleep' }, { k: 'Condition variable', sub: 'wait/signal', v: 'not_full' }, { k: 'Semaphore', sub: 'wait/post', v: 'permits' }, { k: 'Memory order', sub: 'store buffers', v: 'fences' }], foot: 'Next up: <b>deadlock</b>.' }),
      },
    ],
  });
})();
