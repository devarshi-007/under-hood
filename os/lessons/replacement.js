// Lesson · Page Replacement
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .rp-t{fill:var(--ink);font:600 12px var(--sans)} svg .rp-b{fill:var(--ink);font:800 14px var(--sans)} svg .rp-h{fill:var(--ink);font:800 24px var(--mono)}
    svg .rp-s{fill:var(--ink2);font:600 11px var(--mono)} svg .rp-m{fill:var(--ink);font:700 13px var(--mono)} svg .rp-w{fill:#fff;font:800 13px var(--mono)}
    svg .rp-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .rp-card.act{stroke:var(--accent);stroke-width:2.5} svg .rp-card.bad{stroke:var(--bad);stroke-width:3}
    svg .rp-cell{fill:var(--panel);stroke:var(--line);stroke-width:1.2} svg .rp-cell.new{fill:var(--bad);stroke:var(--bad)} svg .rp-cell.hit{fill:var(--accent);stroke:var(--accent)} svg .rp-cell.dim{fill:var(--panel2)}
    svg .rp-ln{stroke:var(--ink3);stroke-width:2;fill:none} svg [data-id]{cursor:pointer} svg [data-id]:hover .rp-card,svg [data-id]:hover .rp-cell{stroke:var(--accent);stroke-width:2.5}
    svg .rp-pulse{animation:rppulse .45s} @keyframes rppulse{from{opacity:.15}}
    #overlay .sinput.rp-in{width:190px;font-size:14px;padding:6px 8px}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`;
  const rnd = n => Math.floor(Math.random() * n);
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const ALG = { fifo: 'FIFO', lru: 'LRU', clock: 'Clock', opt: 'OPT' }, AC = { fifo: '#4f86e8', lru: '#16a394', clock: '#e08a00', opt: '#9b6ad6' };
  const CLASSIC = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];   // Silberschatz's reference string
  const BELADY = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

  // ---------- the real algorithms ----------
  function sim(alg, refs, F) {
    const fr = Array(F).fill(null), last = Array(F).fill(0), ref = Array(F).fill(0), out = [];
    let ptr = 0, hand = 0, faults = 0;
    refs.forEach((p, t) => {
      let slot = fr.indexOf(p), fault = slot < 0, victim = -1, sweep = [], evicted = null;
      if (!fault) { last[slot] = t; ref[slot] = 1; }
      else {
        faults++;
        slot = fr.indexOf(null);
        if (slot < 0) {
          if (alg === 'fifo') { slot = ptr; ptr = (ptr + 1) % F; }
          else if (alg === 'lru') slot = last.indexOf(Math.min(...last));
          else if (alg === 'opt') { let far = -1; fr.forEach((q, i) => { const nx = refs.indexOf(q, t + 1), d = nx < 0 ? 1e9 : nx; if (d > far) { far = d; slot = i; } }); }
          else { while (ref[hand]) { sweep.push(hand); ref[hand] = 0; hand = (hand + 1) % F; } slot = hand; hand = (hand + 1) % F; }
          victim = slot; evicted = fr[slot];
        } else if (alg === 'clock') hand = (slot + 1) % F;
        fr[slot] = p; last[slot] = t; ref[slot] = 1;
      }
      out.push({ p, t, fault, slot, victim, evicted, sweep, frames: fr.slice(), ref: ref.slice(), hand, last: last.slice(), faults, queue: ptr });
    });
    return out;
  }
  const faultsOf = (alg, refs, F) => { const s = sim(alg, refs, F); return s.length ? s[s.length - 1].faults : 0; };
  const parseRefs = txt => (txt.match(/\d+/g) || []).map(Number).filter(n => n < 10).slice(0, 24);

  // grid: columns = references, rows = frames
  function gridSVG(S, refs, F, k, o = {}) {
    const n = refs.length, cw = Math.min(32, 620 / n), x0 = 40, y0 = o.y0 || 46;
    let s = `<text class="rp-s" x="${x0}" y="${y0 - 26}">${o.title || ''}</text>`;
    refs.forEach((p, t) => { const x = x0 + t * cw, cur = t === k - 1; s += `<text class="rp-m" x="${x + cw / 2}" y="${y0 - 6}" text-anchor="middle" style="${cur ? 'fill:var(--on)' : t >= k ? 'fill:var(--ink3)' : ''}">${p}</text>`; });
    for (let f = 0; f < F; f++) s += `<text class="rp-s" x="${x0 - 8}" y="${y0 + f * 30 + 19}" text-anchor="end">F${f}</text>`;
    S.slice(0, k).forEach((st, t) => {
      const x = x0 + t * cw;
      for (let f = 0; f < F; f++) {
        const v = st.frames[f], isNew = st.fault && st.slot === f, isHit = !st.fault && st.slot === f;
        s += `<rect class="rp-cell ${isNew ? 'new' : isHit ? 'hit' : v == null ? 'dim' : ''} ${t === k - 1 ? 'rp-pulse' : ''}" x="${x + 1}" y="${y0 + f * 30}" width="${cw - 2}" height="28" rx="4"/>`;
        if (v != null) s += `<text class="rp-m" x="${x + cw / 2}" y="${y0 + f * 30 + 19}" text-anchor="middle" style="${isNew || isHit ? 'fill:#fff' : ''}">${v}</text>`;
        if (o.clock && st.ref[f] && v != null) s += `<circle cx="${x + cw - 6}" cy="${y0 + f * 30 + 6}" r="2.5" fill="${isNew || isHit ? '#fff' : 'var(--on)'}"/>`;
      }
      s += `<text class="rp-s" x="${x + cw / 2}" y="${y0 + F * 30 + 14}" text-anchor="middle" style="fill:${st.fault ? 'var(--bad)' : 'var(--accent)'}">${st.fault ? '✗' : '✓'}</text>`;
    });
    return s;
  }
  // step / auto-run controls shared by grid steps
  function player(api, o) {
    let timer = null;
    const html = `<button class="sbtn pri" data-c="play">▶ Run</button><button class="sbtn" data-c="step">Step</button><button class="sbtn" data-c="reset">Reset</button>${o.extra || ''}`;
    const ov = api.overlay(html, 'bottom'), pb = ov.querySelector('[data-c=play]');
    const stop = () => { clearInterval(timer); timer = null; pb.textContent = '▶ Run'; };
    const step = () => { if (o.get() >= o.len()) { stop(); return false; } o.set(o.get() + 1); o.draw(); api.refresh(); if (o.get() >= o.len()) { stop(); o.done && o.done(); } return true; };
    ov.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c === 'play') { if (timer) return stop(); if (o.get() >= o.len()) o.set(0); timer = setInterval(step, o.ms || 330); pb.textContent = '⏸ Pause'; }
      else if (b.dataset.c === 'step') { stop(); step(); }
      else if (b.dataset.c === 'reset') { stop(); o.set(0); o.draw(); api.refresh(); }
      else { stop(); o.other && o.other(b, ov); }
    });
    api.onLeave(stop);
    return { ov, stop };
  }

  // ---------- Linux active / inactive lists ----------
  const CAP = 10;
  const lx0 = () => ({ active: ['libc', 'bash', 'vim', 'sshd'].map(n => ({ n, ref: false, hot: true })), inactive: ['log1', 'cfg'].map(n => ({ n, ref: false })), log: ['start: hot pages on the active list'], next: 1, evicted: 0, hotEv: 0, last: null });
  function lxFind(L, n) { for (const k of ['active', 'inactive']) { const i = L[k].findIndex(p => p.n === n); if (i >= 0) return [k, i]; } return null; }
  function lxSay(L, t) { L.log.unshift(t); L.log.length = Math.min(L.log.length, 4); }
  function lxTouch(L, n) {
    const f = lxFind(L, n); L.last = n;
    if (!f) return lxAdd(L, { n, ref: false, hot: /^(libc|bash|vim|sshd)$/.test(n) });
    const [k, i] = f, p = L[k][i];
    if (k === 'active') { p.ref = true; lxSay(L, `${n}: on active list, referenced`); }
    else if (p.ref) { L.inactive.splice(i, 1); p.ref = false; L.active.unshift(p); lxSay(L, `${n}: second access → promoted to ACTIVE`); lxBalance(L); }
    else { p.ref = true; lxSay(L, `${n}: first access on inactive → referenced bit set`); }
  }
  function lxBalance(L) { while (L.active.length > 6) { const p = L.active.pop(); p.ref = false; L.inactive.unshift(p); lxSay(L, `active list too long: ${p.n} demoted to inactive`); } }
  function lxReclaim(L) {
    let guard = 20;
    while (L.active.length + L.inactive.length > CAP && guard--) {
      if (!L.inactive.length) { lxBalance(L); const p = L.active.pop(); if (p) { p.ref = false; L.inactive.unshift(p); } continue; }
      const p = L.inactive[L.inactive.length - 1];
      if (p.ref) { L.inactive.pop(); p.ref = false; L.active.unshift(p); lxSay(L, `reclaim: ${p.n} was referenced → activate`); lxBalance(L); }
      else { L.inactive.pop(); L.evicted++; if (p.hot) L.hotEv++; lxSay(L, `reclaim: evict ${p.n} from inactive tail`); }
    }
  }
  function lxAdd(L, p) { L.inactive.unshift(p); lxSay(L, `${p.n}: new page → head of INACTIVE`); lxReclaim(L); }
  function lxSVG(L) {
    let s = '';
    const row = (k, y, title, col) => {
      s += `<text class="rp-b" x="20" y="${y - 10}">${title}</text><text class="rp-s" x="660" y="${y - 10}" text-anchor="end">head (newest) ← … → tail (reclaim end)</text><rect class="rp-card" x="20" y="${y}" width="640" height="66" rx="12"/>`;
      L[k].forEach((p, i) => { const x = 30 + i * 62; s += `<g data-id="pg-${p.n}"><rect class="rp-cell ${L.last === p.n ? 'rp-pulse' : ''}" x="${x}" y="${y + 8}" width="56" height="50" rx="8" style="fill:${p.hot ? col : 'color-mix(in srgb,' + col + ' 30%,var(--panel))'};stroke:${L.last === p.n ? 'var(--ink)' : 'none'};stroke-width:2"/><text class="rp-w" x="${x + 28}" y="${y + 36}" text-anchor="middle" style="font-size:11px;${p.hot ? '' : 'fill:var(--ink)'}">${p.n}</text>${p.ref ? `<circle cx="${x + 48}" cy="${y + 16}" r="4" fill="var(--on)" stroke="#fff"/>` : ''}</g>`; });
    };
    row('active', 40, `Active list (${L.active.length})`, '#16a394');
    row('inactive', 150, `Inactive list (${L.inactive.length})`, '#4f86e8');
    s += `<text class="rp-s" x="20" y="240">RAM holds ${CAP} pages · dark = hot program pages, light = one-time file pages · <tspan style="fill:var(--on)">●</tspan> referenced</text>`;
    L.log.forEach((t, k) => s += `<text class="rp-t" x="20" y="${266 + k * 19}" style="opacity:${1 - k * 0.2}">${t}</text>`);
    return SVG(680, 350, s);
  }

  Course.register({
    id: 'replacement',
    state: () => ({ me: { fr: [null, null, null], k: 0, faults: 0, wait: false, log: [] }, alg: 'fifo', F: 3, k: 0, refs: CLASSIC.slice(), ck: { k: 0, anim: null }, bF: 3, bk: 12, ws: 4, nproc: 3, L: lx0() }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Memory is full. Who goes?', tag: 'Play',
        body: `<p>RAM holds only a few pages; the rest live on disk. When a program touches a page that isn't loaded and every frame is taken, the OS must <b>evict</b> one. Pick badly and you'll fault again soon.</p>
               <p>You are the OS, with 3 frames. Step through the references; on a fault, click the frame to evict.</p>`,
        note: ['Cheat sheet', 'You can see the future here (the grey numbers). The best choice is the page used <b>furthest in the future</b>. Real kernels can\'t see the future, which is the whole problem.'],
        scene(api) {
          const st = api.st, R = CLASSIC;
          const draw = () => {
            const m = st.me;
            let s = `<text class="rp-s" x="20" y="24">REFERENCE STRING (page numbers the program touches)</text>`;
            R.forEach((p, t) => { const x = 20 + t * 32, cur = t === m.k; s += `<rect x="${x}" y="34" width="28" height="30" rx="5" fill="${cur ? 'var(--on)' : t < m.k ? 'var(--panel2)' : 'var(--panel)'}" stroke="var(--line)"/><text class="rp-m" x="${x + 14}" y="54" text-anchor="middle" style="${cur ? 'fill:#2a1d00' : t < m.k ? 'fill:var(--ink3)' : ''}">${p}</text>`; });
            const need = R[m.k];
            s += `<text class="rp-s" x="20" y="100">RAM: 3 FRAMES${m.wait ? ' · page ' + need + ' needs a frame: click one to evict' : ''}</text>`;
            m.fr.forEach((p, i) => {
              const x = 20 + i * 150, nx = p == null ? -1 : R.indexOf(p, m.k), far = p == null ? '' : nx < 0 ? 'never used again' : `next use in ${nx - m.k} steps`;
              s += `<g data-id="f${i}"><rect class="rp-card ${m.wait ? 'act' : ''}" x="${x}" y="110" width="138" height="110" rx="12"/><text class="rp-s" x="${x + 12}" y="130">frame ${i}</text><text class="rp-h" x="${x + 69}" y="174" text-anchor="middle">${p ?? '–'}</text><text class="rp-s" x="${x + 69}" y="204" text-anchor="middle">${far}</text></g>`;
            });
            s += `<rect class="rp-card" x="480" y="110" width="180" height="110" rx="12"/><text class="rp-s" x="494" y="132">YOUR FAULTS</text><text class="rp-h" x="570" y="180" text-anchor="middle" style="font-size:36px;fill:var(--bad)">${m.faults}</text><text class="rp-s" x="570" y="206" text-anchor="middle">OPT would get ${faultsOf('opt', R, 3)}</text>`;
            m.log.slice(-4).forEach((t, k) => s += `<text class="rp-t" x="20" y="${250 + k * 19}">${t}</text>`);
            if (m.k >= R.length) s += `<text class="rp-b" x="340" y="340" text-anchor="middle">Done: ${m.faults} faults (FIFO ${faultsOf('fifo', R, 3)}, LRU ${faultsOf('lru', R, 3)}, OPT ${faultsOf('opt', R, 3)})</text>`;
            api.svg(SVG(680, 354, s));
          };
          const advance = () => {
            const m = st.me; if (m.wait || m.k >= R.length) return;
            const p = R[m.k];
            if (m.fr.includes(p)) { m.log.push(`page ${p}: hit`); m.k++; }
            else if (m.fr.includes(null)) { m.fr[m.fr.indexOf(null)] = p; m.faults++; m.log.push(`page ${p}: fault, loaded into a free frame`); m.k++; }
            else { m.wait = true; }
            draw(); api.refresh();
            if (m.k >= R.length) api.toast(`You: <b>${m.faults}</b> faults · OPT: ${faultsOf('opt', R, 3)}`);
          };
          onId(api, id => { const m = st.me; if (!m.wait) return; const i = +id.slice(1), p = R[m.k]; m.log.push(`page ${p}: fault, you evicted ${m.fr[i]}`); m.fr[i] = p; m.faults++; m.wait = false; m.k++; draw(); api.refresh(); if (m.k >= R.length) api.toast(`You: <b>${m.faults}</b> faults · OPT: ${faultsOf('opt', R, 3)}`); });
          const o = api.overlay(`<button class="sbtn pri" data-a="n">Next reference</button><button class="sbtn" data-a="r">Start over</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'r') st.me = { fr: [null, null, null], k: 0, faults: 0, wait: false, log: [] }; else if (st.me.wait) api.toast('Click a frame to evict first'); advance(); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'What the kernel faces', lines: ['on page_fault(page):', `    ${K('if')} free_frame_exists():`, '        frame = free_frame()', `    ${K('else')}:`, '        victim = choose_victim()   ' + C('# ← the hard part'), `        ${K('if')} victim.dirty: write_to_swap(victim)`, '        frame = victim.frame', '    read_from_disk(page, frame)    ' + C('# ~0.1 ms SSD')], hl: st.me.wait ? [3, 4] : st.me.fr.includes(null) ? [1, 2] : [] }),
        panel: st => ({ title: 'You vs the algorithms', rows: [{ k: 'You', v: st.me.faults, hl: true }, { k: 'FIFO', v: faultsOf('fifo', CLASSIC, 3) }, { k: 'LRU', v: faultsOf('lru', CLASSIC, 3) }, { k: 'OPT (sees the future)', v: faultsOf('opt', CLASSIC, 3) }], foot: 'Full-run totals for this 20-reference string with 3 frames. The string comes from Silberschatz\'s textbook.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'FIFO and LRU', tag: 'Play',
        body: `<p><b>FIFO</b> evicts the page that was loaded <b>longest ago</b>, even if it is used constantly. <b>LRU</b> evicts the page <b>least recently used</b>, betting that the recent past predicts the near future.</p>
               <p>Run both on the same string. Red cells are faults, green cells hits. Change the number of frames.</p>`,
        note: ['Why not exact LRU?', 'True LRU needs a timestamp update on <b>every</b> memory access, billions per second. No hardware does that for pages. The next step shows the cheap approximation kernels actually use.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = sim(st.alg, st.refs, st.F), k = st.k, cur = S[k - 1];
            let s = gridSVG(S, st.refs, st.F, k, { title: `${ALG[st.alg]} · ${st.F} frames · ${cur ? cur.faults : 0} faults so far` });
            const y = 46 + st.F * 30 + 34;
            if (cur) {
              let order;
              if (st.alg === 'fifo') { const n = cur.frames.filter(x => x != null).length; order = Array.from({ length: n }, (_, i) => cur.frames[(cur.queue + i) % st.F]).filter(x => x != null); }
              else order = cur.frames.map((p, i) => [p, cur.last[i]]).filter(x => x[0] != null).sort((a, b) => a[1] - b[1]).map(x => x[0]);
              s += `<text class="rp-s" x="40" y="${y}">${st.alg === 'fifo' ? 'LOAD ORDER (oldest first → evicted next)' : 'RECENCY (least recent first → evicted next)'}</text>`;
              order.forEach((p, i) => s += `<rect x="${40 + i * 46}" y="${y + 8}" width="40" height="34" rx="7" fill="${i === 0 ? 'var(--bad)' : AC[st.alg]}"/><text class="rp-w" x="${60 + i * 46}" y="${y + 30}" text-anchor="middle">${p}</text>`);
              s += `<text class="rp-t" x="40" y="${y + 66}">${cur.fault ? `page ${cur.p}: fault${cur.evicted != null ? `, evicted ${cur.evicted}` : ''}` : `page ${cur.p}: hit${st.alg === 'lru' ? ', moves to most-recent' : ' (FIFO order unchanged)'}`}</text>`;
            }
            api.svg(SVG(680, y + 84, s));
          };
          const { ov } = player(api, { get: () => st.k, set: v => st.k = v, len: () => st.refs.length, draw, done: () => api.toast(`${ALG[st.alg]}: <b>${faultsOf(st.alg, st.refs, st.F)}</b> faults`),
            extra: `<button class="sbtn ${st.alg === 'fifo' ? 'pri' : ''}" data-g="fifo">FIFO</button><button class="sbtn ${st.alg === 'lru' ? 'pri' : ''}" data-g="lru">LRU</button><span class="slider">frames <input type="range" min="1" max="6" value="${st.F}" data-f><b>${st.F}</b></span>`,
            other: (b, ov) => { if (!b.dataset.g) return; st.alg = b.dataset.g; ov.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); } });
          ov.querySelector('[data-f]').oninput = e => { st.F = +e.target.value; e.target.nextElementSibling.textContent = st.F; draw(); api.refresh(); };
          if (st.alg !== 'fifo' && st.alg !== 'lru') st.alg = 'fifo';
          if (!st.k) st.k = st.refs.length;
          draw();
        },
        code: st => st.alg === 'fifo'
          ? { title: 'FIFO', lines: [`${K('if')} page ${K('in')} frames: ${K('return')}          ${C('# hit: nothing changes')}`, 'victim = queue.popleft()        ' + C('# oldest load'), 'frames.replace(victim, page)', 'queue.append(page)'], hl: st.k && sim(st.alg, st.refs, st.F)[st.k - 1].fault ? [1, 2, 3] : [0] }
          : { title: 'LRU', lines: [`${K('if')} page ${K('in')} frames:`, '    last_used[page] = now        ' + C('# every hit updates'), `    ${K('return')}`, 'victim = min(frames, key=last_used)', 'frames.replace(victim, page)', 'last_used[page] = now'], hl: st.k && sim(st.alg, st.refs, st.F)[st.k - 1].fault ? [3, 4, 5] : [0, 1] },
        panel: st => ({ title: `${st.F} frames`, rows: ['fifo', 'lru'].map(a => ({ k: ALG[a], v: faultsOf(a, st.refs, st.F) + ' faults', hl: a === st.alg })).concat([{ k: 'References', v: st.refs.length }]), foot: 'Full-run totals for the whole string.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Clock: a second chance', tag: 'Concept',
        body: `<p>The MMU sets each page's <b>accessed bit</b> for free (remember the PTE bits?). <b>Clock</b> uses it to approximate LRU: frames sit in a circle and a <b>hand</b> sweeps round.</p>
               <p>On a fault, if the hand's page has its bit set, the bit is cleared and the page gets a <b>second chance</b>; the first page found with bit 0 is evicted. Step and watch the hand.</p>`,
        note: ['Cheap and good', 'A hit costs nothing (the hardware sets the bit). Only faults pay for the sweep. Variants of Clock were used for decades in BSD and Linux page reclaim.'],
        scene(api) {
          const st = api.st, F = 4; let T = [];
          const S = () => sim('clock', st.refs, F);
          const draw = (hand = null, cleared = []) => {
            const all = S(), k = st.ck.k, cur = all[k - 1], prev = all[k - 2];
            const show = st.ck.anim || cur;
            let s = `<text class="rp-s" x="20" y="22">REFERENCES</text>`;
            st.refs.forEach((p, t) => { const x = 20 + t * 32; s += `<rect x="${x}" y="30" width="28" height="28" rx="5" fill="${t === k - 1 ? 'var(--on)' : 'var(--panel)'}" stroke="var(--line)"/><text class="rp-m" x="${x + 14}" y="49" text-anchor="middle" style="${t >= k ? 'fill:var(--ink3)' : ''}">${p}</text>`; });
            const cx = 220, cy = 210, R = 105;
            s += `<circle cx="${cx}" cy="${cy}" r="${R + 34}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>`;
            const frames = cur ? (hand != null ? (prev ? prev.frames : Array(F).fill(null)) : cur.frames) : Array(F).fill(null);
            const refs = cur ? (hand != null ? (prev ? prev.ref : Array(F).fill(0)).map((r, i) => cleared.includes(i) ? 0 : r) : cur.ref) : Array(F).fill(0);
            const h = hand != null ? hand : cur ? cur.hand : 0;
            for (let i = 0; i < F; i++) {
              const a = -Math.PI / 2 + i * 2 * Math.PI / F, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), isNew = hand == null && cur && cur.fault && cur.slot === i, isHit = hand == null && cur && !cur.fault && cur.slot === i;
              s += `<rect x="${x - 42}" y="${y - 32}" width="84" height="64" rx="12" fill="${isNew ? 'var(--bad)' : isHit ? 'var(--accent)' : 'var(--panel)'}" stroke="var(--line)" stroke-width="1.5"/>`;
              s += `<text class="rp-h" x="${x}" y="${y + 4}" text-anchor="middle" style="${isNew || isHit ? 'fill:#fff' : ''}">${frames[i] ?? '–'}</text>`;
              s += `<text class="rp-s" x="${x}" y="${y + 24}" text-anchor="middle" style="${isNew || isHit ? 'fill:#fff' : refs[i] ? 'fill:var(--on);font-weight:800' : ''}">bit ${refs[i]}</text>`;
            }
            const ha = -Math.PI / 2 + h * 2 * Math.PI / F;
            s += `<line x1="${cx}" y1="${cy}" x2="${(cx + (R - 46) * Math.cos(ha)).toFixed(1)}" y2="${(cy + (R - 46) * Math.sin(ha)).toFixed(1)}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="var(--ink)"/>`;
            s += `<rect class="rp-card" x="400" y="80" width="260" height="170" rx="12"/><text class="rp-b" x="416" y="106">What happened</text>`;
            const lines = !cur ? ['Press Step.'] : hand != null ? ['Fault! The hand sweeps:', ...cleared.map(i => `frame ${i}: bit 1 → cleared, skip`)] : cur.fault ? [`page ${cur.p}: FAULT`, ...cur.sweep.map(i => `frame ${i}: bit 1 → second chance`), cur.evicted != null ? `frame ${cur.slot}: bit 0 → evict ${cur.evicted}` : `free frame ${cur.slot} used`, `hand moves to frame ${cur.hand}`] : [`page ${cur.p}: hit`, `accessed bit set to 1 (free)`];
            lines.slice(0, 7).forEach((t, i) => s += `<text class="rp-t" x="416" y="${130 + i * 18}" style="${i === 0 && /FAULT|Fault/.test(t) ? 'fill:var(--bad);font-weight:800' : ''}">${t}</text>`);
            s += `<text class="rp-b" x="416" y="282">${cur ? cur.faults : 0} faults · LRU would get ${faultsOf('lru', st.refs.slice(0, k), F)}</text>`;
            void show;
            api.svg(SVG(680, 360, s));
          };
          const step = () => {
            T.forEach(clearTimeout); T = [];
            if (st.ck.k >= st.refs.length) return;
            st.ck.k++; const cur = S()[st.ck.k - 1], prevHand = st.ck.k > 1 ? S()[st.ck.k - 2].hand : 0;
            if (cur.fault && cur.sweep.length) {
              cur.sweep.forEach((i, j) => T.push(setTimeout(() => draw(i, cur.sweep.slice(0, j + 1)), j * 380)));
              T.push(setTimeout(() => { draw(); api.refresh(); }, cur.sweep.length * 380 + 200));
              draw(prevHand, []);
            } else draw();
            api.refresh();
          };
          let timer = null;
          const o = api.overlay(`<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="p">▶ Run</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          const pb = o.querySelector('[data-a=p]');
          const stop = () => { clearInterval(timer); timer = null; pb.textContent = '▶ Run'; };
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 's') { stop(); step(); }
            else if (a === 'p') { if (timer) return stop(); if (st.ck.k >= st.refs.length) st.ck.k = 0; timer = setInterval(() => { if (st.ck.k >= st.refs.length) { stop(); api.toast(`Clock: <b>${faultsOf('clock', st.refs, F)}</b> faults, LRU ${faultsOf('lru', st.refs, F)}`); return; } step(); }, 1500); pb.textContent = '⏸ Pause'; step(); }
            else { stop(); T.forEach(clearTimeout); st.ck.k = 0; draw(); api.refresh(); } });
          api.onLeave(() => { stop(); T.forEach(clearTimeout); });
          draw();
        },
        code: st => { const c = st.ck.k ? sim('clock', st.refs, 4)[st.ck.k - 1] : null; return { title: 'Clock (second chance)', lines: [`${K('if')} page ${K('in')} frames:`, '    ref[page] = 1          ' + C('# done by the MMU'), `    ${K('return')}`, `${K('while')} ref[hand] == 1:`, '    ref[hand] = 0          ' + C('# second chance'), '    hand = (hand + 1) % N', 'evict frames[hand]; load page there; ref = 1', 'hand = (hand + 1) % N'], hl: !c ? [] : c.fault ? (c.sweep.length ? [3, 4, 5, 6, 7] : [6, 7]) : [0, 1] }; },
        panel: st => { const c = st.ck.k ? sim('clock', st.refs, 4)[st.ck.k - 1] : null; return { title: 'Clock · 4 frames', rows: [{ k: 'Step', v: st.ck.k + ' / ' + st.refs.length }, { k: 'Faults', v: c ? c.faults : 0, hl: true }, { k: 'Hand at', v: 'frame ' + (c ? c.hand : 0) }, { k: 'Full run', sub: 'Clock vs LRU', v: faultsOf('clock', st.refs, 4) + ' vs ' + faultsOf('lru', st.refs, 4) }] }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Scoreboard: OPT sets the bar', tag: 'Play',
        body: `<p><b>OPT</b> (Belady's optimal algorithm, 1966) evicts the page whose next use is <b>furthest away</b>. It needs the future, so no OS can run it, but it tells us the <b>best possible</b> score.</p>
               <p>Type your own reference string or generate one, change the frames, and see how close each real algorithm gets.</p>`,
        note: ['Locality matters', 'With a random string no algorithm can do much. Real programs have <b>locality</b> (loops, hot data), and that is where LRU and Clock get close to OPT.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const R = st.refs, F = st.F;
            let s = `<text class="rp-s" x="20" y="24">STRING: ${R.join(' ')}  ·  ${F} FRAMES</text>`;
            const res = Object.keys(ALG).map(a => [a, faultsOf(a, R, F)]), mx = Math.max(R.length, 1);
            res.forEach(([a, f], i) => {
              const y = 40 + i * 42, w = 520 * f / mx;
              s += `<text class="rp-b" x="20" y="${y + 20}">${ALG[a]}</text><rect class="rp-cell" x="90" y="${y}" width="520" height="30" rx="7"/><rect class="rp-pulse" x="90" y="${y}" width="${Math.max(4, w)}" height="30" rx="7" fill="${AC[a]}"/>`;
              s += `<text class="rp-m" x="${w > 60 ? 90 + w - 10 : 100 + w}" y="${y + 20}" style="${w > 60 ? 'fill:#fff' : ''}" text-anchor="${w > 60 ? 'end' : 'start'}">${f} faults</text>`;
            });
            const opt = res[3][1];
            s += `<text class="rp-s" x="20" y="${40 + 4 * 42 + 6}">bar length = faults out of ${R.length} references · OPT is the floor: nothing can beat ${opt}</text>`;
            const S = sim('opt', R, F);
            s += gridSVG(S, R, F, R.length, { y0: 40 + 4 * 42 + 56, title: 'OPT in detail' });
            api.svg(SVG(680, 40 + 4 * 42 + 56 + F * 30 + 110, s));
          };
          const o = api.overlay(`<input class="sinput rp-in" value="${st.refs.join(' ')}" spellcheck="false"><button class="sbtn pri" data-a="loc">Random with locality</button><button class="sbtn" data-a="rand">Pure random</button><button class="sbtn" data-a="cl">Classic</button><span class="slider">frames <input type="range" min="1" max="6" value="${st.F}" data-f><b>${st.F}</b></span>`, 'bottom');
          const inp = o.querySelector('.rp-in');
          const set = r => { if (r.length) { st.refs = r; st.k = r.length; st.ck.k = 0; inp.value = r.join(' '); draw(); api.refresh(); } };
          inp.onchange = () => set(parseRefs(inp.value));
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'cl') set(CLASSIC.slice());
            else if (a === 'rand') set(Array.from({ length: 20 }, () => rnd(8)));
            else { const r = []; let base = 0; for (let i = 0; i < 20; i++) { if (i % 7 === 0) base = rnd(6); r.push(base + rnd(3)); } set(r); } });
          o.querySelector('[data-f]').oninput = e => { st.F = +e.target.value; e.target.nextElementSibling.textContent = st.F; draw(); api.refresh(); };
          draw();
        },
        code: () => ({ title: 'OPT (Belady, 1966)', lines: [`${K('def')} opt_victim(frames, refs, now):`, `    ${K('def')} next_use(p):`, `        ${K('for')} t ${K('in')} range(now + ${N(1)}, len(refs)):`, `            ${K('if')} refs[t] == p: ${K('return')} t`, `        ${K('return')} float(${'"inf"'})     ${C('# never again: perfect victim')}`, `    ${K('return')} max(frames, key=next_use)`], hl: [5] }),
        panel: st => ({ title: 'Faults · ' + st.F + ' frames', rows: Object.keys(ALG).map(a => ({ k: ALG[a], v: faultsOf(a, st.refs, st.F), hl: a === 'opt' })), foot: 'OPT is used in research to measure how far a practical policy is from perfect.' }),
      },
      // 5 ─────────────────────────────
      {
        title: "Belady's anomaly", tag: 'Concept',
        body: `<p>Surely more RAM means fewer faults? Not with FIFO. On the string <b>1 2 3 4 1 2 5 1 2 3 4 5</b>, FIFO makes <b>9</b> faults with 3 frames but <b>10</b> with 4.</p>
               <p>LRU and OPT are <b>stack algorithms</b>: the pages kept with N frames are always a subset of those kept with N+1, so adding frames can never hurt them. Slide the frames and compare.</p>`,
        note: ['History', 'László Bélády, Robert Nelson and Gerald Shedler described this in 1969 at IBM. It was a surprise, and part of why FIFO is not used on its own.'],
        scene(api) {
          const st = api.st, R = BELADY;
          const draw = () => {
            let s = '';
            const X = f => 60 + (f - 1) * 48, Y = n => 200 - n * 14;
            s += `<text class="rp-s" x="20" y="22">FAULTS vs FRAMES on 1 2 3 4 1 2 5 1 2 3 4 5</text>`;
            for (let n = 0; n <= 12; n += 2) s += `<line class="rp-ln" x1="60" x2="350" y1="${Y(n)}" y2="${Y(n)}" style="stroke:var(--line);stroke-width:1"/><text class="rp-s" x="50" y="${Y(n) + 4}" text-anchor="end">${n}</text>`;
            for (let f = 1; f <= 7; f++) s += `<text class="rp-s" x="${X(f)}" y="220" text-anchor="middle" style="${f === st.bF ? 'fill:var(--on);font-weight:800' : ''}">${f}</text>`;
            s += `<text class="rp-s" x="200" y="238" text-anchor="middle">frames</text>`;
            ['lru', 'fifo'].forEach(a => { const pts = [1, 2, 3, 4, 5, 6, 7].map(f => [X(f), Y(faultsOf(a, R, f))]); s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${AC[a]}" stroke-width="3"/>` + pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i + 1 === st.bF ? 7 : 4.5}" fill="${AC[a]}"/>`).join(''); });
            s += `<rect x="${X(3) - 6}" y="${Y(10) - 12}" width="${X(4) - X(3) + 12}" height="${Y(9) - Y(10) + 24}" rx="8" fill="none" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 4"/><text class="rp-s" x="${X(4) + 14}" y="${Y(10) - 2}" style="fill:var(--bad)">more frames, MORE faults</text>`;
            s += `<rect x="420" y="150" width="14" height="14" rx="3" fill="${AC.fifo}"/><text class="rp-t" x="440" y="162">FIFO</text><rect x="490" y="150" width="14" height="14" rx="3" fill="${AC.lru}"/><text class="rp-t" x="510" y="162">LRU</text>`;
            s += `<text class="rp-b" x="420" y="88">FIFO, ${st.bF} frames: ${faultsOf('fifo', R, st.bF)} faults</text><text class="rp-b" x="420" y="110" style="fill:${AC.lru}">LRU,  ${st.bF} frames: ${faultsOf('lru', R, st.bF)} faults</text>`;
            const S = sim('fifo', R, st.bF);
            s += gridSVG(S, R, st.bF, st.bk, { y0: 290, title: `FIFO with ${st.bF} frames` });
            api.svg(SVG(680, 290 + st.bF * 30 + 24, s));
          };
          const { ov } = player(api, { get: () => st.bk, set: v => st.bk = v, len: () => R.length, draw, ms: 300,
            extra: `<span class="slider">frames <input type="range" min="1" max="6" value="${st.bF}" data-f><b>${st.bF}</b></span>`,
            done: () => api.toast(`FIFO, ${st.bF} frames: <b>${faultsOf('fifo', R, st.bF)}</b> faults`) });
          ov.querySelector('[data-f]').oninput = e => { st.bF = +e.target.value; e.target.nextElementSibling.textContent = st.bF; st.bk = R.length; draw(); api.refresh(); if (st.bF === 4) api.toast('4 frames: <b>10</b> faults, worse than 3!'); };
          draw();
        },
        code: st => ({ title: 'Try it yourself', lines: ['refs = [1,2,3,4,1,2,5,1,2,3,4,5]', `${K('for')} f ${K('in')} range(${N(1)}, ${N(7)}):`, `    print(f, fifo_faults(refs, f), lru_faults(refs, f))`, '', ...[1, 2, 3, 4, 5, 6].map(f => `${C('#')} ${f}  fifo=${faultsOf('fifo', BELADY, f)}  lru=${faultsOf('lru', BELADY, f)}${f === 4 ? '   ' + C('← anomaly') : ''}`)], hl: [3 + st.bF] }),
        panel: st => ({ title: `${st.bF} frames`, rows: [{ k: 'FIFO', v: faultsOf('fifo', BELADY, st.bF), hl: st.bF === 4 }, { k: 'LRU', v: faultsOf('lru', BELADY, st.bF) }, { k: 'OPT', v: faultsOf('opt', BELADY, st.bF) }], foot: 'FIFO 3 frames: 9 faults. FIFO 4 frames: 10 faults.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Thrashing and the working set', tag: 'Concept',
        body: `<p>A process's <b>working set</b> is the set of pages it used in the last Δ references: what it needs in RAM right now. Slide Δ to see it change as the program moves between phases.</p>
               <p>Run too many processes and their working sets no longer fit. Every process faults constantly, the disk is saturated and CPU use <b>collapses</b>: <b>thrashing</b>.</p>`,
        note: ['On Linux', 'When memory runs out the kernel reclaims harder, then the <b>OOM killer</b> kills a process. Since 4.20, <code>/proc/pressure/memory</code> (PSI) shows how much time tasks stall waiting for memory.'],
        scene(api) {
          const st = api.st;
          const REF = [1, 2, 1, 3, 2, 1, 3, 2, 1, 2, 5, 6, 7, 5, 6, 7, 8, 5, 6, 7, 5, 8, 2, 9, 2, 9, 2, 9, 3, 9, 2, 3, 9, 2];
          const draw = () => {
            const D = st.ws, ws = REF.map((_, t) => new Set(REF.slice(Math.max(0, t - D + 1), t + 1)).size), avg = ws.reduce((a, b) => a + b, 0) / ws.length;
            let s = `<text class="rp-s" x="20" y="20">ONE PROCESS'S REFERENCES · working set size with window Δ = ${D}</text>`;
            const cw = 640 / REF.length;
            REF.forEach((p, t) => s += `<text class="rp-m" x="${20 + t * cw + cw / 2}" y="40" text-anchor="middle" style="font-size:11px">${p}</text>`);
            ws.forEach((w, t) => s += `<rect x="${20 + t * cw + 1}" y="${130 - w * 10}" width="${cw - 2}" height="${w * 10}" rx="2" fill="var(--accent)" opacity=".8"/>`);
            s += `<line class="rp-ln" x1="20" x2="660" y1="130" y2="130"/><text class="rp-s" x="660" y="146" text-anchor="end">average working set ≈ ${avg.toFixed(1)} pages · phases: {1,2,3} → {5,6,7,8} → {2,3,9}</text>`;
            // CPU utilisation model
            const F = 24, gx = n => 60 + (n - 1) * 52, gy = u => 330 - u * 140;
            const util = n => { const base = 1 - Math.pow(0.5, n), need = n * avg; return need <= F ? base : base * Math.pow(F / need, 3); };
            s += `<text class="rp-s" x="20" y="176">CPU UTILIZATION vs NUMBER OF PROCESSES (model: ${F} frames, 50% I/O wait each)</text>`;
            [0, 0.5, 1].forEach(u => s += `<line class="rp-ln" x1="60" x2="580" y1="${gy(u)}" y2="${gy(u)}" style="stroke:var(--line);stroke-width:1"/><text class="rp-s" x="52" y="${gy(u) + 4}" text-anchor="end">${u * 100}%</text>`);
            const pts = []; for (let n = 1; n <= 10; n++) pts.push([gx(n), gy(util(n))]);
            s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
            for (let n = 1; n <= 10; n++) s += `<text class="rp-s" x="${gx(n)}" y="348" text-anchor="middle">${n}</text>`;
            const u = util(st.nproc), thr = st.nproc * avg > F;
            s += `<circle class="rp-pulse" cx="${gx(st.nproc)}" cy="${gy(u)}" r="9" fill="${thr ? 'var(--bad)' : 'var(--accent)'}" stroke="#fff" stroke-width="2"/>`;
            s += `<text class="rp-b" x="600" y="230" style="fill:${thr ? 'var(--bad)' : 'var(--accent)'}">${thr ? 'THRASHING' : 'OK'}</text><text class="rp-s" x="600" y="250">need ${(st.nproc * avg).toFixed(0)}</text><text class="rp-s" x="600" y="266">have ${F}</text><text class="rp-s" x="600" y="282">CPU ${(u * 100).toFixed(0)}%</text>`;
            api.svg(SVG(680, 360, s));
          };
          const o = api.overlay(`<span class="slider">window Δ <input type="range" min="1" max="10" value="${st.ws}" data-w><b>${st.ws}</b></span><span class="slider">processes <input type="range" min="1" max="10" value="${st.nproc}" data-n><b>${st.nproc}</b></span>`, 'bottom');
          o.querySelector('[data-w]').oninput = e => { st.ws = +e.target.value; e.target.nextElementSibling.textContent = st.ws; draw(); api.refresh(); };
          o.querySelector('[data-n]').oninput = e => { const was = st.nproc; st.nproc = +e.target.value; e.target.nextElementSibling.textContent = st.nproc; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Watching it happen', lines: ['$ vmstat 1', C('  r  b   swpd   free   si    so   us sy id wa'), st.nproc * 4 > 24 ? `  ${N(2)}  ${N(9)} 812344   9120 ${N(5210)} ${N(6031)}   3  6  1 ${N(90)}` : `  ${N(3)}  ${N(0)}      0 412880    ${N(0)}    ${N(0)}  71  9 20  ${N(0)}`, '', C('# si/so = pages swapped in/out per second'), C('# wa    = CPU idle, waiting for I/O'), '$ cat /proc/pressure/memory', st.nproc * 4 > 24 ? `some avg10=${N('63.12')} …` : `some avg10=${N('0.00')} …`], hl: [2, 7] }),
        panel: st => ({ title: 'Working set', rows: [{ k: 'Window Δ', v: st.ws }, { k: 'Processes', v: st.nproc }, { k: 'State', v: st.nproc * 4 > 24 ? 'likely thrashing' : 'fits', hl: st.nproc * 4 > 24 }], foot: 'Peter Denning defined the working set in 1968. The cure for thrashing is fewer processes or more RAM, not a smarter algorithm.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Linux: active and inactive lists', tag: 'Deep dive',
        body: `<p>Linux keeps pages on two LRU lists. New pages start on the <b>inactive</b> list; only a <b>second access</b> promotes a page to <b>active</b>. Reclaim takes pages from the inactive tail, giving referenced ones another chance.</p>
               <p>Stream a big file through memory: one-time pages churn through inactive while your hot programs stay safe on active.</p>`,
        note: ['Newer still', 'Since Linux 6.1 many distributions enable <b>MGLRU</b> (multi-generational LRU), which sorts pages into several age generations instead of two lists. Check <code>/sys/kernel/mm/lru_gen/enabled</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(lxSVG(st.L));
          onId(api, id => { lxTouch(st.L, id.slice(3)); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="file">Stream a big file (8 pages)</button><button class="sbtn" data-a="hot">Use hot programs</button><button class="sbtn" data-a="new">New page</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, L = st.L;
            if (a === 'r') st.L = lx0();
            else if (a === 'file') { for (let i = 0; i < 8; i++) lxTouch(L, 'f' + L.next++); api.toast(L.hotEv ? `${L.hotEv} hot page(s) were evicted` : 'Hot pages <b>survived</b> the file stream'); }
            else if (a === 'hot') ['libc', 'bash', 'vim', 'sshd'].forEach(n => lxTouch(L, n));
            else lxTouch(L, 'n' + L.next++);
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'mm/swap.c + mm/vmscan.c (idea)', lines: ['mark_page_accessed(page):', `    ${K('if')} (inactive &amp;&amp; referenced)`, '        activate_page(page);   ' + C('// 2nd touch'), `    ${K('else')}`, '        SetPageReferenced(page);', '', 'shrink_inactive_list():', '    page = tail(inactive)', `    ${K('if')} (referenced) activate_page(page);`, `    ${K('else')} reclaim(page);`, '', '$ grep -i active /proc/meminfo', `Active(file):    ${N('2846120')} kB`, `Inactive(file):  ${N('3102444')} kB`], hl: /promoted|activate/.test(st.L.log[0] || '') ? [1, 2, 8] : /evict/.test(st.L.log[0] || '') ? [6, 7, 9] : /referenced bit/.test(st.L.log[0] || '') ? [3, 4] : [] }),
        panel: st => ({ title: 'Lists', rows: [{ k: 'Active', v: st.L.active.length }, { k: 'Inactive', v: st.L.inactive.length }, { k: 'Evicted', v: st.L.evicted }, { k: 'Hot pages evicted', v: st.L.hotEv, hl: st.L.hotEv > 0 }], foot: 'Click any page to access it. Real Linux keeps separate lists for file pages and anonymous pages.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>When RAM is full the kernel must pick a victim. OPT is ideal but impossible; LRU is good but costly; Clock approximates it with the hardware accessed bit; Linux uses active/inactive lists. Too little memory for the working sets means thrashing. Next: <b>memory allocators</b>. Optional quiz:</p>`,
        quiz: [
          { q: 'Which policy can get MORE faults when you add frames?', o: ['LRU', 'OPT', 'FIFO', 'None of them'], a: 2, why: "Belady's anomaly: FIFO is not a stack algorithm." },
          { q: 'What does the Clock algorithm use to approximate LRU?', o: ['A timestamp on every access', 'The accessed bit the MMU sets in each PTE', 'The page size', 'The dirty bit only'], a: 1, why: 'Hardware sets it for free; the hand clears it and gives a second chance.' },
          { q: 'Thrashing happens when…', o: ['The CPU is too fast', 'The working sets of running processes don\'t fit in RAM', 'Pages are too big', 'The TLB is flushed'], a: 1, why: 'Everyone faults constantly and waits for the disk.' },
        ],
        scene(api) { const S = sim('lru', CLASSIC, 3); api.svg(SVG(680, 200, gridSVG(S, CLASSIC, 3, CLASSIC.length, { title: 'LRU · 3 frames · ' + S[S.length - 1].faults + ' faults' }))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'FIFO', sub: 'oldest load', v: 'simple' }, { k: 'LRU', sub: 'least recent use', v: 'good, costly' }, { k: 'Clock', sub: 'accessed bit', v: 'cheap LRU' }, { k: 'OPT', sub: 'furthest future use', v: 'the floor' }, { k: "Belady's anomaly", sub: 'FIFO only', v: '9 → 10' }, { k: 'Working set', sub: 'too big → thrash', v: 'Δ window' }], foot: 'Next up: <b>memory allocators</b>.' }),
      },
    ],
  });
})();
