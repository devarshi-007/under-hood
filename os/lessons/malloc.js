// Lesson · Memory Allocators
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .ma-t{fill:var(--ink);font:600 12px var(--sans)} svg .ma-b{fill:var(--ink);font:800 14px var(--sans)} svg .ma-h{fill:var(--ink);font:800 24px var(--mono)}
    svg .ma-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ma-m{fill:var(--ink);font:700 12px var(--mono)} svg .ma-w{fill:#fff;font:800 11px var(--mono)}
    svg .ma-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ma-card.act{stroke:var(--accent);stroke-width:2.5} svg .ma-card.bad{stroke:var(--bad);stroke-width:3}
    svg .ma-free{fill:var(--panel);stroke:var(--ink3);stroke-width:1.2;stroke-dasharray:4 3} svg .ma-ln{stroke:var(--ink3);stroke-width:2;fill:none}
    svg .ma-fl{stroke:var(--accent);stroke-width:2;fill:none} svg [data-id]{cursor:pointer} svg [data-id]:hover rect{filter:brightness(1.1)}
    svg .ma-pulse{animation:mapulse .45s} @keyframes mapulse{from{opacity:.2}}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs><marker id="ma-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const hx = n => n.toString(16);
  const rnd = n => Math.floor(Math.random() * n);
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const BASE = 0x55555555a000;
  const COLS = ['#4f86e8', '#d1497a', '#16a394', '#9b6ad6', '#e08a00', '#3fa34d', '#c0563b', '#5a6fd1'];

  // ---------- a real (toy-sized) heap: first/best/next fit, split, coalesce ----------
  const blk = req => Math.max(32, Math.ceil((req + 8) / 16) * 16);   // 8-byte header, 16-byte alignment, 32-byte minimum (like glibc)
  const heap0 = (size = 1024, o = {}) => ({ size, b: [{ a: 0, n: size, free: true }], next: 1, rover: 0, policy: o.policy || 'first', coal: o.coal !== false, log: [], last: null, fail: null, searched: [] });
  function hAlloc(H, req, name) {
    const need = blk(req), F = H.b.map((x, i) => [x, i]).filter(([x]) => x.free);
    let pick = null; H.searched = [];
    if (H.policy === 'first') { for (const [x, i] of F) { H.searched.push(i); if (x.n >= need) { pick = i; break; } } }
    else if (H.policy === 'best') { let bn = 1e9; F.forEach(([x, i]) => { H.searched.push(i); if (x.n >= need && x.n < bn) { bn = x.n; pick = i; } }); }
    else { const ord = F.filter(([x]) => x.a >= H.rover).concat(F.filter(([x]) => x.a < H.rover)); for (const [x, i] of ord) { H.searched.push(i); if (x.n >= need) { pick = i; break; } } }
    const id = name || 'p' + H.next++;
    if (pick == null) { H.fail = { req, need }; H.last = null; H.log.push(`${id} = malloc(${req});  ${C('// NULL: no free block ≥ ' + need)}`); return null; }
    const x = H.b[pick];
    if (x.n - need >= 32) { H.b.splice(pick + 1, 0, { a: x.a + need, n: x.n - need, free: true }); x.n = need; }
    Object.assign(x, { free: false, req, id, col: COLS[([...id].reduce((a, c) => a + c.charCodeAt(0), 0) * 5) % COLS.length] });
    H.rover = x.a + x.n; H.fail = null; H.last = { id, a: x.a, split: H.b[pick + 1] && H.b[pick + 1].free && H.b[pick + 1].a === x.a + x.n };
    H.log.push(`${id} = malloc(${req});  ${C('// 0x' + hx(BASE + x.a + 8) + ', block ' + x.n)}`);
    return id;
  }
  function hFree(H, id) {
    const i = H.b.findIndex(x => !x.free && x.id === id); if (i < 0) return false;
    const x = H.b[i]; x.free = true; delete x.id; delete x.req;
    let merged = 0;
    if (H.coal) {
      if (H.b[i + 1] && H.b[i + 1].free) { x.n += H.b[i + 1].n; H.b.splice(i + 1, 1); merged++; }
      if (i > 0 && H.b[i - 1].free) { H.b[i - 1].n += x.n; H.b.splice(i, 1); merged++; }
    }
    H.last = { freed: true, merged }; H.searched = [];
    H.log.push(`free(${id});  ${C(merged ? '// merged with ' + merged + ' free neighbour' + (merged > 1 ? 's' : '') : '// block back on the free list')}`);
    return true;
  }
  const hStats = H => { const fr = H.b.filter(x => x.free), tot = fr.reduce((a, x) => a + x.n, 0), big = Math.max(0, ...fr.map(x => x.n)), used = H.b.filter(x => !x.free), waste = used.reduce((a, x) => a + x.n - 8 - x.req, 0), hdr = used.length * 8; return { tot, big, waste, hdr, nfree: fr.length, ext: tot ? 1 - big / tot : 0, used: used.reduce((a, x) => a + x.req, 0) }; };
  function heapSVG(H, y0, o = {}) {
    const x0 = o.x0 || 20, W = o.w || 640, k = W / H.size, h = o.h || 46;
    let s = '';
    H.b.forEach((x, i) => {
      const X = x0 + x.a * k, w = x.n * k;
      if (x.free) {
        s += `<rect class="ma-free ${H.searched.includes(i) ? '' : ''}" x="${X + 0.5}" y="${y0}" width="${w - 1}" height="${h}" rx="4" ${H.searched.includes(i) && !o.noSearch ? 'style="stroke:var(--on);stroke-width:2;stroke-dasharray:none"' : ''}/>`;
        if (w > 34) s += `<text class="ma-s" x="${X + w / 2}" y="${y0 + h / 2 + 4}" text-anchor="middle">${x.n}</text>`;
        if (o.tags) s += `<rect x="${X + 0.5}" y="${y0}" width="${8 * k}" height="${h}" fill="var(--ink3)" opacity=".5"/><rect x="${X + w - 8 * k - 0.5}" y="${y0}" width="${8 * k}" height="${h}" fill="var(--ink3)" opacity=".5"/>`;
      } else {
        const hw = 8 * k, pw = x.req * k, last = H.last && H.last.id === x.id;
        s += `<g data-id="h-${x.id}"><rect class="${last ? 'ma-pulse' : ''}" x="${X + 0.5}" y="${y0}" width="${w - 1}" height="${h}" rx="4" fill="${x.col}" opacity=".35"/>`;
        s += `<rect x="${X + 0.5}" y="${y0}" width="${hw}" height="${h}" fill="var(--ink)" opacity=".75"/><rect class="${last ? 'ma-pulse' : ''}" x="${X + hw + 0.5}" y="${y0}" width="${Math.max(1, pw)}" height="${h}" fill="${x.col}"/>`;
        if (w > 26) s += `<text class="ma-w" x="${X + hw + Math.max(pw, 18) / 2 + 2}" y="${y0 + h / 2 + 4}" text-anchor="middle">${x.id}</text>`;
        s += `</g>`;
        if (o.labels !== false && w > 30) s += `<text class="ma-s" x="${X + w / 2}" y="${y0 + h + 13}" text-anchor="middle" style="font-size:9.5px">${x.req}/${x.n}</text>`;
      }
    });
    if (o.freelist !== false) {   // address-ordered free list drawn above the bar
      const fr = H.b.filter(x => x.free); let px = x0 - 4, py = y0 - 22;
      s += `<text class="ma-s" x="${x0}" y="${y0 - 28}" style="fill:var(--accent)">free list →</text>`;
      fr.forEach((x, j) => { const cx = x0 + (x.a + Math.min(x.n / 2, 24)) * k; if (j) s += `<path class="ma-fl" d="M${px} ${y0 - 4} C${px} ${py - 6} ${cx} ${py - 6} ${cx} ${y0 - 4}" marker-end="url(#ma-a)"/>`; px = cx; });
    }
    if (H.policy === 'next' && o.rover !== false) { const rx = x0 + H.rover % H.size * k; s += `<path d="M${rx} ${y0 + h + 4} l-6 10 h12z" fill="var(--on)"/><text class="ma-s" x="${rx + 8}" y="${y0 + h + 14}" style="fill:var(--on)">rover</text>`; }
    return s;
  }

  // ---------- fit-policy race ----------
  const SCRIPT = [['m', 'A', 100], ['m', 'B', 40], ['m', 'C', 200], ['m', 'D', 24], ['m', 'E', 120], ['m', 'F', 60], ['m', 'G', 400], ['f', 'A'], ['f', 'C'], ['f', 'E'], ['m', 'H', 120], ['m', 'I', 100], ['m', 'J', 200]];
  const race0 = () => ({ k: 0, H: ['first', 'best', 'next'].map(p => heap0(1024, { policy: p })), res: [[], [], []] });
  function raceStep(R) {
    const op = SCRIPT[R.k++]; if (!op) return;
    R.H.forEach((H, i) => { if (op[0] === 'm') { const ok = hAlloc(H, op[2], op[1]); R.res[i].push(ok ? '✓' : '✗'); } else { hFree(H, op[1]); R.res[i].push('·'); } });
  }

  // ---------- slab ----------
  const CACHES = [32, 64, 128, 256, 512];
  const slab0 = () => ({ c: CACHES.map(sz => ({ sz, pages: [[]] })), last: null, n: 0, waste: 0, req: 0 });
  function kmalloc(L, req) {
    const ci = CACHES.findIndex(s => s >= req), c = L.c[ci], per = 4096 / c.sz;
    let p = c.pages.findIndex(pg => pg.length < Math.min(per, 32));
    if (p < 0) { c.pages.push([]); p = c.pages.length - 1; }
    const used = c.pages[p], slot = [...Array(Math.min(per, 32)).keys()].find(i => !used.some(o => o.i === i));
    used.push({ i: slot, req }); L.n++; L.req += req; L.waste += c.sz - req;
    L.last = { ci, p, i: slot, req };
    return L.last;
  }
  function kfreeRandom(L) {
    const all = []; L.c.forEach((c, ci) => c.pages.forEach((pg, p) => pg.forEach(o => all.push([ci, p, o]))));
    if (!all.length) return null;
    const [ci, p, o] = all[rnd(all.length)], c = L.c[ci]; c.pages[p] = c.pages[p].filter(x => x !== o); L.n--; L.req -= o.req; L.waste -= c.sz - o.req; L.last = { ci, p, i: o.i, freed: true };
    return L.last;
  }

  // ---------- buddy allocator (64 pages, orders 0..6) ----------
  const MAXO = 6, NP = 64;
  const bud0 = () => ({ free: [[], [], [], [], [], [], [0]], used: [], msg: 'One free block of 64 pages (order 6).', ev: [], hl: null, n: 0 });
  function budAlloc(B, order) {
    const ev = []; let k = order; while (k <= MAXO && !B.free[k].length) k++;
    if (k > MAXO) { B.msg = `No free block of order ≥ ${order}`; return null; }
    let a = B.free[k].sort((x, y) => x - y).shift();
    ev.push(`take order-${k} block at page ${a}`);
    while (k > order) { k--; const buddy = a + (1 << k); B.free[k].push(buddy); ev.push(`split → two order-${k} halves; page ${buddy} goes on the order-${k} list`); }
    const id = 'b' + ++B.n; B.used.push({ id, a, o: order }); B.hl = { a, o: order, kind: 'alloc' }; B.ev = ev; B.msg = `alloc ${1 << order} page${order ? 's' : ''} (order ${order}) at page ${a}`;
    return id;
  }
  function budFree(B, id) {
    const i = B.used.findIndex(u => u.id === id); if (i < 0) return; let { a, o } = B.used[i]; B.used.splice(i, 1);
    const ev = [`free order-${o} block at page ${a}`];
    while (o < MAXO) {
      const buddy = a ^ (1 << o), j = B.free[o].indexOf(buddy);
      if (j < 0) { ev.push(`buddy at page ${buddy} is busy: stop`); break; }
      B.free[o].splice(j, 1); ev.push(`buddy at page ${buddy} is free → merge into order ${o + 1}`); a = Math.min(a, buddy); o++;
    }
    B.free[o].push(a); B.hl = { a, o, kind: 'free' }; B.ev = ev; B.msg = `freed: ended as an order-${o} block at page ${a}`;
  }

  Course.register({
    id: 'malloc',
    state: () => ({ H1: heap0(1024), R: race0(), H3: heap0(1024), H4: null, coal4: true, L: slab0(), B: bud0(), uaf: { mode: 'uaf', k: 0, check: true } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'malloc carves up the heap', tag: 'Play',
        body: `<p>The kernel hands a process big runs of pages (<code>brk</code>, <code>mmap</code>). <b>malloc</b> is a user-space library that cuts them into small pieces. Every block gets a hidden 8-byte <b>header</b> (dark strip) recording its size, so <code>free(p)</code> knows how much to give back.</p>
               <p>Allocate a few sizes, then click blocks to free them. Watch the <b>free list</b>.</p>`,
        note: ['Rounding', 'Like glibc, this heap rounds each block up to a multiple of 16 bytes (for alignment) with a 32-byte minimum. Labels show <b>requested/actual</b> bytes.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const H = st.H1, t = hStats(H);
            let s = `<text class="ma-s" x="20" y="22">HEAP · 1 KB at 0x${hx(BASE)} · click a block to free it</text>` + heapSVG(H, 70, { h: 60 });
            s += `<rect class="ma-card" x="20" y="170" width="200" height="66" rx="10"/><text class="ma-s" x="34" y="192">in use (payload)</text><text class="ma-h" x="34" y="222" style="font-size:20px">${t.used} B</text>`;
            s += `<rect class="ma-card" x="240" y="170" width="200" height="66" rx="10"/><text class="ma-s" x="254" y="192">free blocks</text><text class="ma-h" x="254" y="222" style="font-size:20px">${t.nfree} · ${t.tot} B</text>`;
            s += `<rect class="ma-card" x="460" y="170" width="200" height="66" rx="10"/><text class="ma-s" x="474" y="192">headers + rounding</text><text class="ma-h" x="474" y="222" style="font-size:20px">${t.hdr + t.waste} B</text>`;
            if (H.fail) s += `<text class="ma-b" x="340" y="268" text-anchor="middle" style="fill:var(--bad)">malloc(${H.fail.req}) returned NULL: no free block of ${H.fail.need} bytes</text>`;
            else if (H.last && H.last.id) s += `<text class="ma-t" x="340" y="268" text-anchor="middle">${H.last.id} = 0x${hx(BASE + H.last.a + 8)} (the address just after its header)${H.last.split ? ', the free block was split' : ''}</text>`;
            api.svg(SVG(680, 290, s));
          };
          onId(api, id => { hFree(st.H1, id.slice(2)); draw(); api.refresh(); });
          const o = api.overlay([16, 40, 100, 200].map(n => `<button class="sbtn pri" data-n="${n}">malloc(${n})</button>`).join('') + `<button class="sbtn" data-n="0">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n; if (!n) st.H1 = heap0(1024); else if (!hAlloc(st.H1, n)) api.toast('<b>NULL</b>: out of heap. Free something'); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Your program', lines: st.H1.log.length ? st.H1.log.slice(-10) : [C('// press a malloc button…')], hl: st.H1.log.length ? [Math.min(st.H1.log.length, 10) - 1] : [] }),
        panel: st => { const t = hStats(st.H1); return { title: 'Heap', rows: [{ k: 'Blocks in use', v: st.H1.b.filter(x => !x.free).length }, { k: 'Free blocks', v: t.nfree }, { k: 'Largest free', v: t.big + ' B', hl: true }], foot: '<code>malloc_usable_size(p)</code> on Linux tells you how big your block really is.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'First fit, best fit, next fit', tag: 'Play',
        body: `<p>Which free block should a request take? <b>First fit</b> scans from the start and takes the first big-enough hole. <b>Best fit</b> takes the smallest hole that fits. <b>Next fit</b> resumes from where the last search stopped.</p>
               <p>Step one script through three heaps side by side. Watch the last request: only one policy still has a big enough hole.</p>`,
        note: ['No universal winner', 'Best fit keeps big holes intact but leaves tiny useless slivers and must scan the whole list. First fit is fast and surprisingly good. Real allocators use size-segregated bins so the "search" is nearly instant.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const R = st.R, op = SCRIPT[R.k - 1];
            let s = `<text class="ma-s" x="20" y="20">SCRIPT · step ${R.k}/${SCRIPT.length}: ${op ? (op[0] === 'm' ? `${op[1]} = malloc(${op[2]})` : `free(${op[1]})`) : 'press Step'}</text>`;
            SCRIPT.forEach((o, i) => { const x = 20 + i * 49; s += `<rect x="${x}" y="30" width="45" height="22" rx="5" fill="${i === R.k - 1 ? 'var(--on)' : i < R.k ? 'var(--panel2)' : 'var(--panel)'}" stroke="var(--line)"/><text class="ma-s" x="${x + 22}" y="45" text-anchor="middle" style="${i === R.k - 1 ? 'fill:#2a1d00;font-weight:800' : ''}">${o[0] === 'm' ? o[1] + ' ' + o[2] : 'free ' + o[1]}</text>`; });
            R.H.forEach((H, i) => {
              const y = 104 + i * 96, r = R.res[i][R.k - 1];
              s += `<text class="ma-b" x="20" y="${y - 30}">${['First fit', 'Best fit', 'Next fit'][i]}</text>`;
              if (r && r !== '·') s += `<text class="ma-b" x="660" y="${y - 30}" text-anchor="end" style="fill:${r === '✓' ? 'var(--accent)' : 'var(--bad)'}">${r === '✓' ? '✓ placed' : '✗ NULL'}</text>`;
              s += heapSVG(H, y - 18, { h: 40, freelist: false, labels: false });
              const t = hStats(H); s += `<text class="ma-s" x="660" y="${y + 38}" text-anchor="end">free ${t.tot} B in ${t.nfree} hole${t.nfree === 1 ? "" : "s"} · largest ${t.big} B</text>`;
            });
            api.svg(SVG(680, 392, s));
          };
          let timer = null;
          const o = api.overlay(`<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="p">▶ Run</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          const pb = o.querySelector('[data-a=p]');
          const stop = () => { clearInterval(timer); timer = null; pb.textContent = '▶ Run'; };
          const step = () => { if (st.R.k >= SCRIPT.length) { stop(); return; } raceStep(st.R); draw(); api.refresh(); if (st.R.k === SCRIPT.length) api.toast('Only <b>best fit</b> kept a 208-byte hole for J'); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 's') { stop(); step(); } else if (a === 'p') { if (timer) return stop(); if (st.R.k >= SCRIPT.length) st.R = race0(); timer = setInterval(step, 600); pb.textContent = '⏸ Pause'; } else { stop(); st.R = race0(); draw(); api.refresh(); } });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The three searches', lines: [C('# first fit'), `${K('for')} b ${K('in')} free_list:  ${K('if')} b.size >= need: ${K('return')} b`, C('# best fit'), `${K('return')} min((b ${K('for')} b ${K('in')} free_list ${K('if')} b.size >= need), key=size)`, C('# next fit'), `${K('for')} b ${K('in')} free_list_from(rover):  ${K('if')} b.size >= need: rover = b; ${K('return')} b`], hl: [1, 3, 5] }),
        panel: st => ({ title: 'Results', rows: ['First fit', 'Best fit', 'Next fit'].map((n, i) => ({ k: n, sub: 'largest hole', v: hStats(st.R.H[i]).big + ' B', hl: st.R.res[i][st.R.k - 1] === '✗' })), foot: 'Block sizes: request + 8-byte header, rounded up to 16.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Fragmentation', tag: 'Concept',
        body: `<p><b>Internal fragmentation</b> is waste <i>inside</i> blocks: headers and rounding (the lighter part of each block). <b>External fragmentation</b> is free memory chopped into holes too small to use.</p>
               <p>Churn the heap with random mallocs and frees, then ask for 300 bytes. It can fail even with plenty of memory free.</p>`,
        note: ['Measure', 'External fragmentation here = 1 − largest hole ÷ total free. Long-running servers fight this; that is why jemalloc and tcmalloc exist, and why Linux can compact physical memory (<code>/proc/sys/vm/compact_memory</code>).'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const H = st.H3, t = hStats(H);
            let s = `<text class="ma-s" x="20" y="22">HEAP · 1 KB · first fit · coalescing on · click blocks to free</text>` + heapSVG(H, 64, { h: 54 });
            const bar = (y, label, v, col, txt) => { s += `<text class="ma-b" x="20" y="${y}">${label}</text><rect x="20" y="${y + 8}" width="640" height="22" rx="6" fill="var(--panel2)" stroke="var(--line)"/><rect class="ma-pulse" x="20" y="${y + 8}" width="${640 * v}" height="22" rx="6" fill="${col}"/><text class="ma-s" x="660" y="${y}" text-anchor="end">${txt}</text>`; };
            const usedBlocks = H.b.filter(x => !x.free).reduce((a, x) => a + x.n, 0);
            bar(160, 'Internal', usedBlocks ? (t.waste + t.hdr) / usedBlocks : 0, 'var(--on)', `${t.waste + t.hdr} of ${usedBlocks} allocated bytes are headers/rounding`);
            bar(222, 'External', t.ext, 'var(--bad)', `${t.tot} B free, but the largest hole is ${t.big} B (${Math.round(t.ext * 100)}%)`);
            if (H.fail) s += `<text class="ma-b" x="340" y="294" text-anchor="middle" style="fill:var(--bad)">malloc(${H.fail.req}) failed${t.tot >= H.fail.need ? `, although ${t.tot} bytes are free!` : ''}</text>`;
            api.svg(SVG(680, 310, s));
          };
          onId(api, id => { hFree(st.H3, id.slice(2)); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="ch">Churn ×20</button><button class="sbtn" data-a="big">malloc(300)</button><button class="sbtn" data-a="sm">malloc(1)</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, H = st.H3;
            if (a === 'r') st.H3 = heap0(1024);
            else if (a === 'sm') hAlloc(H, 1);
            else if (a === 'big') { if (!hAlloc(H, 300)) { const t = hStats(H); api.toast(t.tot >= 312 ? '<b>External fragmentation</b>: enough bytes, no big hole' : 'Simply out of memory'); } }
            else for (let i = 0; i < 20; i++) { const used = H.b.filter(x => !x.free); if (used.length && (Math.random() < 0.45 || hStats(H).big < 64)) hFree(H, used[rnd(used.length)].id); else hAlloc(H, [8, 24, 40, 60, 90, 130][rnd(6)]); }
            draw(); api.refresh(); });
          if (st.H3.b.length === 1) { for (let i = 0; i < 14; i++) hAlloc(st.H3, [24, 40, 60][i % 3]); st.H3.b.filter(x => !x.free).forEach((x, i) => { if (i % 2) hFree(st.H3, x.id); }); }
          draw();
        },
        code: st => { const t = hStats(st.H3); return { title: 'Measuring it', lines: [`internal = headers + rounding = ${N(t.hdr + t.waste)} B`, `external = ${N(1)} - largest_free / total_free`, `         = ${N(1)} - ${N(t.big)} / ${N(t.tot)} = ${N(t.ext.toFixed(2))}`, '', C('// glibc: print the heap\'s state'), 'malloc_stats();', C('// or: malloc_info(0, stdout);  (XML)')], hl: [0, 1, 2] }; },
        panel: st => { const t = hStats(st.H3); return { title: 'Fragmentation', rows: [{ k: 'Free total', v: t.tot + ' B' }, { k: 'Largest hole', v: t.big + ' B', hl: true }, { k: 'Holes', v: t.nfree }, { k: 'Internal waste', v: t.hdr + t.waste + ' B' }] }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Splitting, coalescing, boundary tags', tag: 'Concept',
        body: `<p><b>Splitting</b> carves a request out of a bigger hole. <b>Coalescing</b> is the reverse: when a block is freed, merge it with free neighbours so small holes become big ones again.</p>
               <p>Finding the next block is easy (add the size). Finding the previous one uses a <b>boundary tag</b>: a copy of the size at the end of each free block. Free <b>C</b>, then try malloc(150) with coalescing on and off.</p>`,
        note: ['In glibc', 'A chunk header holds its size plus a <b>PREV_INUSE</b> bit; free chunks also store their size at the end (the next chunk\'s <code>prev_size</code>). That is exactly Knuth\'s boundary-tag method from 1973.'],
        scene(api) {
          const st = api.st;
          const mk = () => { const H = heap0(512, { coal: st.coal4 }); ['A', 'B', 'C', 'D', 'E'].forEach((n, i) => hAlloc(H, [56, 56, 56, 88, 56][i], n)); hAlloc(H, 144, 'F'); hFree(H, 'B'); hFree(H, 'D'); H.log = []; H.last = null; H.fail = null; return H; };
          if (!st.H4) st.H4 = mk();
          const draw = () => {
            const H = st.H4, k = 640 / 512;
            let s = `<text class="ma-s" x="20" y="22">512-BYTE HEAP, ZOOMED · grey bars on free blocks = header and footer (boundary tags)</text>` + heapSVG(H, 70, { h: 70, tags: true });
            s += `<text class="ma-s" x="20" y="174">HEADER WORDS (size | in-use bit)</text>`;
            H.b.forEach(x => { const X = 20 + x.a * k, w = x.n * k; if (w < 40) return; s += `<rect x="${X + 2}" y="182" width="${Math.min(w - 4, 92)}" height="24" rx="4" fill="${x.free ? 'var(--panel)' : 'var(--ink)'}" stroke="var(--line)"/><text class="ma-s" x="${X + 8}" y="198" style="${x.free ? '' : 'fill:#fff'}">0x${hx(x.n | (x.free ? 0 : 1)).padStart(3, '0')}</text>`; if (x.free) s += `<rect x="${X + w - Math.min(w - 4, 92) - 2}" y="210" width="${Math.min(w - 4, 92)}" height="24" rx="4" fill="var(--panel)" stroke="var(--ink3)" stroke-dasharray="3 2"/><text class="ma-s" x="${X + w - Math.min(w - 4, 92) + 4}" y="226">tag 0x${hx(x.n)}</text>`; });
            const m = H.last && H.last.freed ? (H.last.merged ? `Coalesced with ${H.last.merged} neighbour${H.last.merged > 1 ? 's' : ''}: one bigger free block` : `Freed, but not merged: ${H.coal ? 'no free neighbours' : 'coalescing is OFF'}`) : H.fail ? `malloc(${H.fail.req}) failed: no single hole of ${H.fail.need} bytes` : H.last && H.last.id ? `malloc placed ${H.last.id}${H.last.split ? ' and split the rest off' : ''}` : 'Click C to free it.';
            s += `<text class="ma-b" x="340" y="272" text-anchor="middle" style="fill:${H.fail ? 'var(--bad)' : 'var(--ink)'}">${m}</text>`;
            api.svg(SVG(680, 290, s));
          };
          onId(api, id => { hFree(st.H4, id.slice(2)); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="m">malloc(150)</button><button class="sbtn ${st.coal4 ? 'pri' : ''}" data-a="c">Coalescing: ${st.coal4 ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'm') { if (!hAlloc(st.H4, 150, 'X')) api.toast(st.coal4 ? 'No room' : 'Three small holes side by side, <b>none big enough</b>'); else api.toast(st.coal4 ? 'Fits in the <b>coalesced</b> hole' : 'Placed'); }
            else if (a === 'c') { st.coal4 = !st.coal4; b.textContent = 'Coalescing: ' + (st.coal4 ? 'ON' : 'OFF'); b.classList.toggle('pri', st.coal4); st.H4 = mk(); }
            else st.H4 = mk();
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'free() with boundary tags', lines: [`${K('void')} free(${K('void')} *p) {`, '    hdr = p - 8;  size = *hdr &amp; ~1;', '    *hdr = size;                     ' + C('// clear in-use bit'), '    footer(hdr) = size;              ' + C('// boundary tag'), `    next = hdr + size;               ${C('// O(1)')}`, `    ${K('if')} (is_free(next)) merge(hdr, next);`, `    prev = hdr - *(hdr - 8);         ${C("// prev's footer: O(1)")}`, `    ${K('if')} (is_free(prev)) merge(prev, hdr);`, '}'], hl: st.H4 && st.H4.last && st.H4.last.freed ? (st.coal4 ? [4, 5, 6, 7] : [1, 2, 3]) : [] }),
        panel: st => { const t = st.H4 ? hStats(st.H4) : { nfree: 0, big: 0 }; return { title: 'Coalescing ' + (st.coal4 ? 'on' : 'off'), rows: [{ k: 'Free blocks', v: t.nfree }, { k: 'Largest hole', v: t.big + ' B', hl: true }, { k: 'malloc(150) needs', v: blk(150) + ' B' }] }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Size classes and the slab allocator', tag: 'Concept',
        body: `<p>Searching lists is slow. Fast allocators sort requests into <b>size classes</b>: every request is rounded up to a class, and each class has pages pre-cut into equal <b>slots</b>. Allocation is just "take the next free slot".</p>
               <p>The Linux kernel does this with its <b>slab allocator</b> (SLUB): <code>kmalloc(40)</code> comes from the <code>kmalloc-64</code> cache. Allocate some objects.</p>`,
        note: ['Same idea in user space', 'glibc keeps per-size <b>bins</b> and per-thread <b>tcache</b> lists; jemalloc and tcmalloc are built around size classes. The kernel also has dedicated caches per object type, like <code>task_struct</code> or <code>dentry</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const L = st.L;
            let s = `<text class="ma-s" x="20" y="20">SOME KMALLOC CACHES · each slab = one 4 KB page cut into equal objects (first 32 slots shown)</text>`;
            L.c.forEach((c, ci) => {
              const x = 20 + ci * 130, per = Math.min(4096 / c.sz, 32), cols = 4;
              s += `<text class="ma-b" x="${x}" y="46" style="font-size:12.5px">kmalloc-${c.sz}</text><text class="ma-s" x="${x}" y="62">${4096 / c.sz} per page</text>`;
              c.pages.slice(0, 2).forEach((pg, p) => {
                const y0 = 72 + p * 150;
                s += `<rect class="ma-card" x="${x}" y="${y0}" width="120" height="140" rx="8"/>`;
                for (let i = 0; i < per; i++) {
                  const o = pg.find(q => q.i === i), r = Math.floor(i / cols), cc = i % cols, rows = Math.ceil(per / cols), ch = Math.min(15, 128 / rows) ;
                  const ox = x + 6 + cc * 27, oy = y0 + 6 + r * (ch + 1.5), hot = L.last && L.last.ci === ci && L.last.p === p && L.last.i === i;
                  s += `<rect class="${hot ? 'ma-pulse' : ''}" x="${ox}" y="${oy}" width="25" height="${ch}" rx="2" fill="${o ? COLS[ci] : 'var(--panel2)'}" stroke="${hot ? 'var(--ink)' : 'var(--line)'}" stroke-width="${hot ? 2 : 1}"/>`;
                  if (o && ch > 10) s += `<rect x="${ox}" y="${oy}" width="${25 * o.req / c.sz}" height="${ch}" rx="2" fill="#fff" opacity=".35"/>`;
                }
              });
              if (c.pages.length > 2) s += `<text class="ma-s" x="${x}" y="384">+${c.pages.length - 2} more slab pages</text>`;
            });
            api.svg(SVG(680, 392, s));
          };
          const o = api.overlay([8, 40, 100, 200, 300].map(n => `<button class="sbtn pri" data-n="${n}">kmalloc(${n})</button>`).join('') + `<button class="sbtn" data-n="-1">kfree random</button><button class="sbtn" data-n="0">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n;
            if (!n) st.L = slab0(); else if (n < 0) kfreeRandom(st.L); else { kmalloc(st.L, n); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: '$ sudo cat /proc/slabinfo (excerpt)', lines: [C('# name          active  total objsize objperslab'), ...CACHES.map(sz => { const c = st.L.c[CACHES.indexOf(sz)], a = c.pages.reduce((x, p) => x + p.length, 0); return `kmalloc-${String(sz).padEnd(5, ' ')}   ${N(String(a).padStart(5, ' '))}  ${String(c.pages.length * 4096 / sz).padStart(5, ' ')}   ${String(sz).padStart(5, ' ')}   ${String(4096 / sz).padStart(5, ' ')}`; }), '', C('// in a driver:'), `buf = kmalloc(${N(40)}, GFP_KERNEL);  ${C('// → kmalloc-64')}`, 'kfree(buf);'], hl: st.L.last && !st.L.last.freed ? [1 + st.L.last.ci] : [] }),
        panel: st => ({ title: 'Slab stats', rows: [{ k: 'Objects', v: st.L.n }, { k: 'Bytes requested', v: st.L.req }, { k: 'Rounding waste', v: st.L.waste + ' B', hl: true }, { k: 'Slab pages', v: st.L.c.reduce((a, c) => a + c.pages.length, 0) }], foot: '<code>slabtop</code> shows live slab usage. No external fragmentation inside a slab: every slot is the same size.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The buddy allocator', tag: 'Play',
        body: `<p>Underneath the slabs, the kernel hands out <b>physical pages</b> with the <b>buddy allocator</b>. Blocks are powers of two pages (order 0 = 1 page, order 3 = 8 pages). A request splits a bigger block in half, again and again.</p>
               <p>On free, a block checks its <b>buddy</b> (address XOR size): if the buddy is also free, they merge back. Allocate, then click blocks to free them.</p>`,
        note: ['On your machine', '<code>cat /proc/buddyinfo</code> lists free blocks per order (0 to 10, so up to 4 MB) per memory zone. Few high-order blocks means memory is fragmented.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const B = st.B, k = 640 / NP;
            let s = `<text class="ma-s" x="20" y="20">PHYSICAL MEMORY · 64 pages (4 KB each) · click a used block to free it</text>`;
            for (let o = MAXO; o >= 0; o--) { const n = 1 << o; for (let a = 0; a < NP; a += n) s += `<rect x="${20 + a * k}" y="30" width="${n * k}" height="${10 + o * 2}" fill="none" stroke="var(--line)" stroke-width=".6"/>`; }
            B.free.forEach((L, o) => L.forEach(a => { const hot = B.hl && B.hl.a === a && B.hl.o === o; s += `<rect class="ma-free ${hot ? 'ma-pulse' : ''}" x="${20 + a * k + 1}" y="56" width="${(1 << o) * k - 2}" height="56" rx="5" ${hot ? 'style="stroke:var(--accent);stroke-width:2.5;stroke-dasharray:none"' : ''}/>` + ((1 << o) * k > 30 ? `<text class="ma-s" x="${20 + (a + (1 << o) / 2) * k}" y="88" text-anchor="middle">o${o}</text>` : ''); }));
            B.used.forEach((u, i) => { const hot = B.hl && B.hl.a === u.a && B.hl.kind === 'alloc'; s += `<g data-id="u-${u.id}"><rect class="${hot ? 'ma-pulse' : ''}" x="${20 + u.a * k + 1}" y="56" width="${(1 << u.o) * k - 2}" height="56" rx="5" fill="${COLS[+u.id.slice(1) % COLS.length]}"/>${(1 << u.o) * k > 26 ? `<text class="ma-w" x="${20 + (u.a + (1 << u.o) / 2) * k}" y="88" text-anchor="middle">${1 << u.o}p</text>` : ''}</g>`; });
            for (let a = 0; a <= NP; a += 8) s += `<text class="ma-s" x="${20 + a * k}" y="128" text-anchor="middle" style="font-size:9px">${a}</text>`;
            s += `<text class="ma-s" x="20" y="154">FREE LISTS</text>`;
            for (let o = 0; o <= MAXO; o++) { const y = 162 + o * 22; s += `<text class="ma-m" x="20" y="${y + 13}" style="font-size:11px">order ${o} (${(1 << o) * 4} KB)</text>`; B.free[o].slice().sort((a, b) => a - b).forEach((a, j) => s += `<rect x="${160 + j * 54}" y="${y}" width="48" height="18" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/><text class="ma-s" x="${184 + j * 54}" y="${y + 13}" text-anchor="middle">pg ${a}</text>`); }
            s += `<rect class="ma-card" x="420" y="150" width="240" height="${Math.max(80, 30 + B.ev.length * 17)}" rx="10"/><text class="ma-b" x="432" y="170" style="font-size:12.5px">${B.msg.length > 34 ? 'What happened' : B.msg}</text>`;
            B.ev.forEach((t, i) => s += `<text class="ma-s" x="432" y="${190 + i * 17}" style="font-size:10px">${t.length > 40 ? t.slice(0, 40) + '…' : t}</text>`);
            api.svg(SVG(680, 330, s));
          };
          onId(api, id => { budFree(st.B, id.slice(2)); draw(); api.refresh(); if (st.B.ev.length > 2) api.toast('Buddies <b>merged</b>'); });
          const o = api.overlay([0, 1, 2, 3].map(n => `<button class="sbtn pri" data-o="${n}">${1 << n} page${n ? 's' : ''}</button>`).join('') + `<button class="sbtn" data-o="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; if (b.dataset.o === 'r') st.B = bud0(); else if (!budAlloc(st.B, +b.dataset.o)) api.toast('<b>Out of memory</b> at that order'); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: '$ cat /proc/buddyinfo  (toy: orders 0–6)', lines: [`Node 0, zone Normal ${st.B.free.map(l => N(String(l.length).padStart(3, ' '))).join('')}`, '', C('// kernel API'), `page = alloc_pages(GFP_KERNEL, ${N(2)});  ${C('// 4 contiguous pages')}`, `__free_pages(page, ${N(2)});`, '', C('// the buddy of a block:'), `buddy_pfn = pfn ^ (${N(1)} &lt;&lt; order);  ${C('// pfn = page frame number')}`], hl: st.B.hl ? (st.B.hl.kind === 'free' ? [7] : [3]) : [0] }),
        panel: st => ({ title: 'Buddy allocator', rows: [{ k: 'Used blocks', v: st.B.used.length }, { k: 'Free pages', v: st.B.free.reduce((a, l, o) => a + l.length * (1 << o), 0) + ' / 64', hl: true }, { k: 'Largest free', v: (() => { for (let o = MAXO; o >= 0; o--) if (st.B.free[o].length) return (1 << o) + ' pages'; return 'none'; })() }], foot: 'Merging is cheap because a block\'s buddy is found with one XOR. The price: a 5-page request gets 8 pages.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Use-after-free and double free', tag: 'Deep dive',
        body: `<p>malloc reuses freed memory immediately, often handing the <b>same address</b> to the next request of that size. If old code still holds the stale pointer, two objects now share bytes: a <b>use-after-free</b>. Freeing twice puts one chunk on the free list twice: a <b>double free</b>.</p>
               <p>Step through each bug and watch the tcache free list.</p>`,
        note: ['Defences', 'Modern glibc aborts with "free(): double free detected in tcache 2". <b>AddressSanitizer</b> (<code>gcc -fsanitize=address</code>) catches both bugs at the faulting line. Set pointers to NULL after free.'],
        scene(api) {
          const st = api.st;
          const SC = {
            uaf: [['struct user *u = malloc(32);', 'u'], ['u->admin = 0;', 'u0'], ['free(u);', 'fu'], ['char *msg = malloc(32);', 'msg'], ['strcpy(msg, attacker_input);', 'w'], ['if (u->admin) grant_root();', 'chk']],
            df: [['char *p = malloc(32);', 'p'], ['free(p);', 'f1'], ['free(p);  /* again! */', 'f2'], ['char *a = malloc(32);', 'a'], ['char *b = malloc(32);', 'b'], ['strcpy(a, "x"); /* b changes too */', 'ab']],
          };
          const state = () => {
            const U = st.uaf, ops = SC[U.mode].slice(0, U.k).map(x => x[1]);
            const S = { bin: [], vars: {}, data: { c0: '', c1: '' }, msg: '', bad: false, abort: false };
            ops.forEach(op => {
              if (op === 'u') { S.vars.u = 'c0'; S.data.c0 = 'user{admin=?}'; }
              if (op === 'u0') { S.data.c0 = 'user{admin=0}'; }
              if (op === 'fu') { S.bin.unshift('c0'); S.data.c0 = '(free)'; S.msg = 'chunk goes on the tcache list; u still points at it'; }
              if (op === 'msg') { S.bin.shift(); S.vars.msg = 'c0'; S.msg = 'malloc returns the SAME chunk: msg == u'; S.bad = true; }
              if (op === 'w') { S.data.c0 = '"AAAAAAAA\\x01…"'; S.msg = 'attacker bytes overwrite where u->admin lived'; }
              if (op === 'chk') { S.msg = 'u->admin reads 1 → grant_root() runs. Exploited.'; S.bad = true; }
              if (op === 'p') { S.vars.p = 'c0'; S.data.c0 = 'data'; }
              if (op === 'f1') { S.bin.unshift('c0'); S.data.c0 = '(free)'; S.msg = 'p is on the free list'; }
              if (op === 'f2') { if (U.check) { S.abort = true; S.msg = 'free(): double free detected in tcache 2 · Aborted (core dumped)'; } else { S.bin.unshift('c0'); S.msg = 'old glibc: c0 is now on the list TWICE'; S.bad = true; } }
              if (op === 'a' && !S.abort) { S.bin.shift(); S.vars.a = 'c0'; S.msg = 'a = c0'; }
              if (op === 'b' && !S.abort) { S.bin.shift(); S.vars.b = 'c0'; S.msg = 'b = c0 too: two live objects, one chunk'; S.bad = true; }
              if (op === 'ab' && !S.abort) { S.data.c0 = '"x"'; S.msg = 'writing through a silently changes b'; }
            });
            return S;
          };
          const draw = () => {
            const U = st.uaf, P = SC[U.mode], S = state();
            let s = `<text class="ma-s" x="20" y="20">${U.mode === 'uaf' ? 'USE-AFTER-FREE' : 'DOUBLE FREE'} · step ${U.k}/${P.length}</text>`;
            P.forEach(([l], i) => { const y = 30 + i * 24, done = i < U.k, cur = i === U.k - 1; if (cur) s += `<rect x="16" y="${y}" width="300" height="22" rx="5" fill="var(--accent-soft)"/>`; s += `<text class="ma-m" x="24" y="${y + 16}" style="font-size:11.5px;${done ? '' : 'fill:var(--ink3)'}">${cur ? '▶ ' : done ? '✓ ' : '  '}${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`; });
            ['c0', 'c1'].forEach((c, i) => {
              const x = 360 + i * 155, onBin = S.bin.includes(c);
              s += `<rect class="ma-card ${S.bad && c === 'c0' ? 'bad' : ''}" x="${x}" y="40" width="140" height="96" rx="10"/><rect x="${x}" y="40" width="140" height="18" rx="6" fill="var(--ink)" opacity=".8"/><text class="ma-w" x="${x + 8}" y="53" style="font-size:9.5px">hdr 0x31 · 0x…${hx(0x2a0 + i * 0x30)}</text>`;
              s += `<text class="ma-m" x="${x + 70}" y="96" text-anchor="middle" style="font-size:11px">${S.data[c] || (i ? 'unused' : '')}</text>`;
              const vs = Object.entries(S.vars).filter(([, v]) => v === c).map(([k]) => k);
              vs.forEach((v, j) => s += `<rect x="${x + 8 + j * 44}" y="146" width="40" height="22" rx="6" fill="${COLS[j + 1]}"/><text class="ma-w" x="${x + 28 + j * 44}" y="161" text-anchor="middle">${v}</text><line x1="${x + 28 + j * 44}" y1="146" x2="${x + 28 + j * 44}" y2="138" stroke="${COLS[j + 1]}" stroke-width="2"/>`);
              if (onBin) s += `<text class="ma-s" x="${x + 70}" y="120" text-anchor="middle" style="fill:var(--accent)">on free list</text>`;
            });
            s += `<text class="ma-s" x="360" y="198">TCACHE BIN (32-byte chunks), LIFO:</text><text class="ma-m" x="360" y="220">head → ${S.bin.length ? S.bin.map(c => 'chunk ' + c).join(' → ') + ' → …' : 'empty'}</text>`;
            if (S.msg) s += `<text class="ma-b" x="340" y="272" text-anchor="middle" style="fill:${S.bad || S.abort ? 'var(--bad)' : 'var(--ink)'}">${S.msg}</text>`;
            api.svg(SVG(680, 290, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="r">Restart</button><button class="sbtn ${st.uaf.mode === 'uaf' ? 'pri' : ''}" data-m="uaf">Use-after-free</button><button class="sbtn ${st.uaf.mode === 'df' ? 'pri' : ''}" data-m="df">Double free</button><button class="sbtn ${st.uaf.check ? 'pri' : ''}" data-a="c">glibc check: ${st.uaf.check ? 'ON' : 'OFF'}</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const U = st.uaf;
            if (b.dataset.m) { U.mode = b.dataset.m; U.k = 0; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 's') { if (U.k < SC[U.mode].length) U.k++; const S = state(); if (S.abort && SC[U.mode][U.k - 1][1] === 'f2') api.toast('glibc <b>aborted</b> the program'); else if (U.k === SC[U.mode].length) api.toast(U.mode === 'uaf' ? '<b>Hijacked</b> through a dangling pointer' : S.abort ? 'Crash, but no corruption' : '<b>a == b</b>: heap corrupted'); }
            else if (b.dataset.a === 'r') U.k = 0;
            else { U.check = !U.check; b.textContent = 'glibc check: ' + (U.check ? 'ON' : 'OFF'); b.classList.toggle('pri', U.check); U.k = Math.min(U.k, 2); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => st.uaf.mode === 'uaf'
          ? { title: 'AddressSanitizer report', lines: ['$ gcc -g -fsanitize=address uaf.c && ./a.out', S('==4242==ERROR: AddressSanitizer: heap-use-after-free'), S('READ of size 4 at 0x602000000010 thread T0'), '    #0 main uaf.c:9', S('freed by thread T0 here:'), '    #1 main uaf.c:6', '', C('// fix: free(u); u = NULL;')], hl: st.uaf.k >= 6 ? [1, 2, 3] : st.uaf.k >= 3 ? [7] : [] }
          : { title: st.uaf.check ? 'glibc ≥ 2.29' : 'old glibc (no tcache check)', lines: st.uaf.check ? ['$ ./a.out', S('free(): double free detected in tcache 2'), S('Aborted (core dumped)'), '', C('// tcache entries carry a "key" field;'), C('// free() checks it before inserting')] : ['tcache list after two frees:', '  head → c0 → c0 → c0 → …   ' + C('// a cycle'), 'a = malloc(32);  ' + C('// c0'), 'b = malloc(32);  ' + C('// c0 again!')], hl: st.uaf.k >= 3 ? [1, 2] : [] },
        panel: st => ({ title: st.uaf.mode === 'uaf' ? 'Use-after-free' : 'Double free', rows: [{ k: 'Step', v: st.uaf.k + ' / 6' }, { k: 'glibc check', v: st.uaf.check ? 'on' : 'off' }, { k: 'Danger', v: st.uaf.mode === 'uaf' ? 'type confusion' : 'aliasing', hl: true }], foot: 'Use-after-free bugs are among the most exploited bug classes in browsers and kernels. Chunk addresses here are illustrative.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>malloc carves the heap with headers, free lists, splitting and coalescing; policies trade speed for fragmentation; the kernel uses slabs on top of a buddy allocator. Freed memory is reused fast, which is why dangling pointers are so dangerous. Next unit: <b>devices and storage</b>. Optional quiz:</p>`,
        quiz: [
          { q: 'How does free(p) know how big the block is?', o: ['The compiler passes the size', 'It reads the header just before p', 'It asks the kernel', 'It scans for a zero byte'], a: 1, why: 'Each block has a hidden size header in front of the returned pointer.' },
          { q: '600 bytes are free but malloc(300) fails. This is…', o: ['Internal fragmentation', 'External fragmentation', 'A memory leak', 'Thrashing'], a: 1, why: 'Free memory is split into holes smaller than the request.' },
          { q: 'In the buddy allocator, how is a block\'s buddy found?', o: ['By searching all blocks', 'address XOR block size', 'From a hash table', 'It is always the next block'], a: 1, why: 'Flipping the bit for the block size gives the buddy\'s address.' },
        ],
        scene(api) { const H = heap0(1024); [40, 100, 24, 200, 60, 16].forEach(n => hAlloc(H, n)); hFree(H, 'p2'); hFree(H, 'p4'); api.svg(SVG(680, 140, heapSVG(H, 50, { h: 54 }))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Headers', sub: 'size + in-use bit', v: '8 B' }, { k: 'Fit policies', sub: 'first / best / next', v: 'trade-offs' }, { k: 'Fragmentation', sub: 'internal / external', v: 'waste' }, { k: 'Coalescing', sub: 'boundary tags', v: 'O(1) merge' }, { k: 'Kernel', sub: 'slab on buddy', v: 'kmalloc' }, { k: 'Heap bugs', sub: 'UAF, double free', v: 'ASan' }], foot: 'Next up: <b>devices, drivers & interrupts</b>.' }),
      },
    ],
  });
})();
