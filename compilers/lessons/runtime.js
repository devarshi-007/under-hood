// Lesson · Runtimes, GC & JITs (Compiler Craft)
(() => {
  // ---------- shared helpers for the back-end lessons (guarded: load order is not guaranteed) ----------
  window.BK = window.BK || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg.bk text{font:600 13px var(--sans);fill:var(--ink)} svg.bk .m{font:600 13px var(--mono)} svg.bk .mb{font:800 14px var(--mono)}
      svg.bk .s{font:600 11px var(--mono);fill:var(--ink2)} svg.bk .b{font:800 15px var(--sans)} svg.bk .h{font:800 12px var(--sans);letter-spacing:.08em;fill:var(--ink2)}
      svg.bk .w{fill:#fff} svg.bk .dk{fill:#17181c} svg.bk .mid{text-anchor:middle} svg.bk .end{text-anchor:end}
      svg.bk .bx{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg.bk .bx.alt{fill:var(--panel2)}
      svg.bk .bx.hi{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg.bk .bx.ac{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
      svg.bk .bx.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg.bk .bx.ink{fill:var(--ink);stroke:var(--ink)}
      svg.bk .bx.on{fill:var(--on);stroke:var(--on)} svg.bk .bx.acc{fill:var(--accent);stroke:var(--accent)} svg.bk .bx.red{fill:var(--bad);stroke:var(--bad)}
      svg.bk .bx.on+text.m,svg.bk .bx.on+text.mb{fill:#2a1d00}
      svg.bk .dead{opacity:.32} svg.bk .strike{stroke:var(--bad);stroke-width:2}
      svg.bk .ed{fill:none;stroke:var(--ink3);stroke-width:2} svg.bk .ed.hi{stroke:var(--on);stroke-width:3} svg.bk .ed.ac{stroke:var(--accent);stroke-width:3}
      svg.bk .ed.bad{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:6 4} svg.bk .ed.dash{stroke-dasharray:5 4}
      svg.bk .ed.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:9 7;animation:flow .5s linear infinite}
      svg.bk .arh{fill:var(--ink3)} svg.bk .arh.hi{fill:var(--on)} svg.bk .arh.ac{fill:var(--accent)}
      svg.bk [data-id]{cursor:pointer} svg.bk [data-id]:hover .bx,svg.bk [data-id]:hover .nd{stroke:var(--accent);stroke-width:2.5}
      svg.bk .nd{stroke:var(--ink);stroke-width:1.6}
      svg.bk .pop{animation:bkpop .4s cubic-bezier(.2,1.5,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes bkpop{from{transform:scale(.6);opacity:0}}
      svg.bk .fadein{animation:bkfade .5s ease-out} @keyframes bkfade{from{opacity:0}}
      svg.bk .flash{animation:bkflash .9s ease-out} @keyframes bkflash{0%,30%{fill:var(--on)}}
      svg.bk .slide{animation:bkslide .6s cubic-bezier(.2,.9,.3,1)} @keyframes bkslide{from{transform:translate(var(--dx,0px),var(--dy,0px))}}
      svg.bk .blink{animation:blink 1.1s infinite}
    `;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const SVG = (w, h, s) => `<svg class="scene bk" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="bkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh"/></marker>
      <marker id="bkAh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh hi"/></marker>
      <marker id="bkAa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh ac"/></marker></defs>${s}</svg>`;
    // syntax colouring for the code panel: x86 assembly (Intel syntax)
    const asm = l => {
      const i = l.indexOf(';'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      let h = esc(code).replace(/^(\s*)([.\w]+:)/, '$1<span class="s">$2</span>').replace(/^(\s*)([a-z]+)(?=\s|$)/, '$1<span class="k">$2</span>')
        .replace(/(^|[^\w>#])(-?(?:0x[0-9a-f]+|\d+))\b/g, '$1<span class="n">$2</span>');
      return h + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    // three-address code / Mini / C
    const KW = /\b(let|fn|if|else|while|return|print|true|false|goto|int|bool|void|call|param|for|function|const|await|def|while|in|not)\b/g;
    const src = l => {
      const i = l.indexOf('//'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      return esc(code).replace(KW, '<span class="k">$1</span>').replace(/(^|[^\w])(\d+)\b/g, '$1<span class="n">$2</span>') + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    const timers = api => {
      const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
      api.onLeave(clear);
      return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
    };
    // overlay with delegated clicks on [data-a]
    const ov = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    // a second, independent overlay (e.g. top + bottom rows of controls)
    const ov2 = (api, html, fn, pos = 'top') => { const o = document.createElement('div'); o.className = 'overlay ' + pos; o.innerHTML = html; api.stage.parentElement.appendChild(o); api.onLeave(() => o.remove()); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const COL = ['#4d8dff', '#f4a51c', '#3ccf6e', '#e0569b', '#a07cff', '#22b8cf', '#ff7a45', '#c0ca33'];
    return { esc, SVG, asm, src, timers, ov, ov2, onId, COL };
  })();
  const { esc, SVG, asm, src, timers, ov, ov2, onId, COL } = window.BK;

  // ---------- step 1: a first-fit malloc over a 16-block heap ----------
  const mkHeap = () => ({ blocks: [], vars: { p: null, q: null, r: null, s: null }, sel: null, next: 1, leaks: 0, msg: '' });
  function hmalloc(H, n) {
    const used = new Array(16).fill(false); H.blocks.filter(b => !b.freed || b.ghost).forEach(b => { if (!b.freed) for (let i = 0; i < b.size; i++) used[b.start + i] = true; });
    for (let s = 0; s + n <= 16; s++) if (used.slice(s, s + n).every(u => !u)) { const b = { id: H.next++, start: s, size: n, freed: false }; H.blocks = H.blocks.filter(x => !(x.freed && x.start < s + n && s < x.start + x.size && !Object.values(H.vars).includes(x.id))); H.blocks.push(b); return b; }
    return null;
  }
  const refs = (H, id) => Object.values(H.vars).filter(v => v === id).length;

  // ---------- step 2: reference counting ----------
  const RCN = { R1: [70, 80], R2: [70, 260], A: [260, 50], B: [260, 160], C: [430, 100], D: [600, 100], E: [300, 290], F: [500, 290] };
  const mkRC = () => ({ edges: [['R1', 'A'], ['R1', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['R2', 'E'], ['E', 'F']], dead: new Set(), flash: new Set() });
  const rcCount = (S, n) => S.edges.filter(e => e[1] === n).length;
  function rcDrop(S, i) { const [, to] = S.edges[i]; S.edges.splice(i, 1); S.flash = new Set([to]); const q = [to];
    while (q.length) { const n = q.shift(); if (!S.dead.has(n) && rcCount(S, n) === 0) { S.dead.add(n); S.flash.add(n); S.edges.filter(e => e[0] === n).forEach(e => q.push(e[1])); S.edges = S.edges.filter(e => e[0] !== n); } } }

  // ---------- step 3: tracing mark & sweep ----------
  const GRID = [...Array(16).keys()].map(i => [250 + (i % 4) * 115, 60 + Math.floor(i / 4) * 85]);
  const ROOTS = [['stack: p', 70, 80], ['stack: q', 70, 180], ['global g', 70, 280]];
  const mkGC = () => ({ objs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => ({ id: i, at: i })), edges: [['r0', 0], [0, 1], [1, 2], [2, 6], ['r1', 5], [5, 6], [6, 10], [3, 7], [7, 3], [9, 11], ['r2', 8], [8, 4]], mark: {}, phase: 'idle', wave: -1, freed: 0, swept: new Set() });
  function markWaves(G) { const depth = {}; let fr = G.edges.filter(e => typeof e[0] === 'string').map(e => e[1]); let d = 0; fr.forEach(o => depth[o] = 0);
    while (fr.length) { d++; const nx = []; fr.forEach(o => G.edges.filter(e => e[0] === o).forEach(e => { if (depth[e[1]] == null) { depth[e[1]] = d; nx.push(e[1]); } })); fr = nx; } return depth; }

  // ---------- step 4: generational GC simulation ----------
  const mkGen = () => ({ young: [], old: [], t: 0, alloc: 0, minor: 0, major: 0, work: 0, promoted: 0, flash: null });
  function genTick(S, pYoung) {
    S.t++; const life = Math.random() < pYoung ? 1 + Math.floor(Math.random() * 6) : 60 + Math.floor(Math.random() * 400);
    S.young.push({ born: S.t, die: S.t + life }); S.alloc++; S.flash = null;
    if (S.young.length >= 24) { // minor GC: copy survivors out of the nursery
      const live = S.young.filter(o => o.die > S.t); S.work += live.length; S.minor++; S.promoted += live.length; S.old.push(...live); S.young = []; S.flash = 'minor';
      if (S.old.length >= 60) { const before = S.old.length; S.old = S.old.filter(o => o.die > S.t); S.work += before; S.major++; S.flash = 'major'; if (S.old.length >= 60) S.old = S.old.slice(-50); }
    }
  }

  // ---------- step 5: a tiering JIT simulation ----------
  const FN = [['main', 0.02], ['parseLine', 0.16], ['add', 0.42], ['hash', 0.3], ['render', 0.1]];
  const TIERS = [['Interpreter', 10, '#8d99ae'], ['Baseline JIT', 4, '#4d8dff'], ['Optimizing JIT', 1, '#3ccf6e']], T1 = 40, T2 = 220;
  const mkJit = () => ({ f: FN.map(([n, w]) => ({ n, w, calls: 0, tier: 0, comp: 0, deopt: 0 })), t: 0, hist: [], time: 0, calls: 0, log: '' });
  function jitTick(S) {
    S.t++; let cost = 0, n = 0;
    for (let k = 0; k < 12; k++) { let r = Math.random(), i = 0; while (i < FN.length - 1 && r > FN[i][1]) { r -= FN[i][1]; i++; } const F = S.f[i]; F.calls++; cost += TIERS[F.tier][1]; n++;
      if (!F.comp && F.tier === 0 && F.calls >= T1) { F.comp = 4; F.target = 1; } if (!F.comp && F.tier === 1 && F.calls >= T2) { F.comp = 14; F.target = 2; } }
    S.f.forEach(F => { if (F.comp && --F.comp === 0) { F.tier = F.target; S.log = `${F.n} → ${TIERS[F.tier][0]}`; S.flash = F.n; } });
    S.time += cost; S.calls += n; S.hist.push(cost / n); if (S.hist.length > 120) S.hist.shift();
  }

  // ---------- step 6: AOT vs JIT vs Wasm (illustrative speeds) ----------
  const STRAT = [['AOT (C, Rust, Go)', '#4d8dff', [[0, 1]]], ['JIT (JS, Java)', '#f4a51c', [[0, 0.12], [0.3, 0.5], [2, 1.15]]], ['Wasm in a browser', '#3ccf6e', [[0, 0], [0.02, 0.65], [0.6, 0.95]]]];
  const work = (ph, t) => { let w = 0; ph.forEach(([t0, sp], i) => { const t1 = i + 1 < ph.length ? ph[i + 1][0] : Infinity; if (t > t0) w += (Math.min(t, t1) - t0) * sp; }); return w; };

  Course.register({
    id: 'runtime',
    state: () => ({ H: mkHeap(), RC: mkRC(), G: mkGC(), gen: mkGen(), py: 90, J: mkJit(), dur: 8, wasm: true }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Manual memory', tag: 'Concept',
        body: `<p>A compiled program doesn't run alone. A <b>runtime</b> runs alongside it, and its first job is <b>memory</b>. In C you call <code>malloc</code> and <code>free</code> yourself. It's fast, but easy to get wrong.</p>
               <p>Allocate some blocks, then misbehave: free one and keep using it (<b>use-after-free</b>), or drop the last pointer to one (a <b>leak</b>). Click a pointer to select it.</p>`,
        note: ['Why it matters', 'Microsoft and Google have each reported that about 70% of their serious security bugs are memory-safety bugs. That is a big reason behind GC languages and Rust.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const H = st.H, cw = 38, x0 = 30;
            let s = `<text class="h" x="${x0}" y="30">HEAP · 16 blocks of 16 bytes</text>`;
            for (let i = 0; i < 16; i++) s += `<rect class="bx alt" x="${x0 + i * cw}" y="40" width="${cw - 3}" height="50" rx="5"/>`;
            H.blocks.forEach(b => { const leaked = !b.freed && refs(H, b.id) === 0, sel = H.sel && H.vars[H.sel] === b.id;
              s += `<g class="pop"><rect x="${x0 + b.start * cw}" y="40" width="${b.size * cw - 3}" height="50" rx="6" fill="${b.freed ? 'var(--panel2)' : leaked ? '#a07cff' : 'var(--accent)'}" stroke="${b.freed ? 'var(--bad)' : sel ? 'var(--on)' : 'var(--ink)'}" stroke-width="${sel ? 3.5 : 1.5}" ${b.freed ? 'stroke-dasharray="5 4"' : ''}/><text class="s mid" x="${x0 + (b.start + b.size / 2) * cw}" y="70" style="fill:${b.freed ? 'var(--bad)' : '#fff'}">${b.freed ? 'freed' : leaked ? 'leaked' : '#' + b.id + (b.size > 1 ? ' · ' + b.size * 16 + 'B' : '')}</text></g>`; });
            s += `<text class="h" x="${x0}" y="150">STACK VARIABLES (click one)</text>`;
            Object.entries(H.vars).forEach(([v, id], i) => { const x = x0 + i * 160, b = H.blocks.find(q => q.id === id), dang = b && b.freed || id != null && !b;
              s += `<g data-id="${v}"><rect class="bx ${H.sel === v ? 'hi' : ''}" x="${x}" y="160" width="140" height="44" rx="9"/><text class="mb" x="${x + 12}" y="188">${v} = ${id == null ? 'NULL' : '#' + id}</text></g>`;
              if (b) { const tx = x0 + (b.start + b.size / 2) * cw; s += `<path class="ed ${dang ? 'bad' : 'ac'}" d="M${x + 70} 158 C${x + 70} 125 ${tx} 130 ${tx} 96" marker-end="url(#${dang ? 'bkA' : 'bkAa'})"/>`; if (dang) s += `<text class="s" x="${x + 76}" y="222" style="fill:var(--bad)">dangling!</text>`; } else if (dang) s += `<text class="s" x="${x + 8}" y="222" style="fill:var(--bad)">dangling: memory reused!</text>`; });
            s += `<text class="b" x="${x0}" y="270">${esc(H.msg || 'Press malloc to start')}</text>`;
            const leaks = H.blocks.filter(b => !b.freed && refs(H, b.id) === 0).length;
            s += `<text class="s" x="${x0}" y="300">in use: ${H.blocks.filter(b => !b.freed).reduce((a, b) => a + b.size, 0) * 16} B · leaked: ${leaks * 1 ? H.blocks.filter(b => !b.freed && refs(H, b.id) === 0).reduce((a, b) => a + b.size, 0) * 16 : 0} B</text>`;
            api.svg(SVG(680, 320, s)); api.refresh();
          };
          const act = a => { const H = st.H, v = H.sel, id = v && H.vars[v], b = H.blocks.find(q => q.id === id);
            if (a === 'm') { const slot = Object.keys(H.vars).find(k => H.vars[k] == null); if (!slot) { H.msg = 'All four pointers are in use: free one or set it to NULL'; return; }
              const nb = hmalloc(H, 1 + Math.floor(Math.random() * 3)); if (!nb) { H.msg = 'malloc returned NULL: the heap is full (or fragmented)'; api.toast('Out of memory!'); return; } H.vars[slot] = nb.id; H.sel = slot; H.msg = `${slot} = malloc(${nb.size * 16}) → block #${nb.id}`; return; }
            if (!v) { H.msg = 'Select a stack variable first'; return; }
            if (a === 'f') { if (!b && id != null) { H.msg = 'double free: undefined behaviour'; api.toast('💥 <b>Double free!</b>'); } else if (!b) H.msg = `free(NULL) does nothing`; else if (b.freed) { H.msg = `double free of #${b.id}: undefined behaviour, can corrupt the heap`; api.toast('💥 <b>Double free!</b>'); } else { b.freed = true; H.msg = `free(${v}): #${b.id} returned, but ${v} still points at it`; } }
            if (a === 'u') { if (!b && id != null) { H.msg = `use-after-free: #${id}'s memory now belongs to another allocation`; api.toast('💥 <b>Use-after-free!</b>'); } else if (!b) { H.msg = `*${v}: NULL dereference → segmentation fault`; api.toast('💥 <b>Segfault</b>'); } else if (b.freed) { H.msg = `use-after-free: reading #${b.id}, memory that may now belong to someone else`; api.toast('💥 <b>Use-after-free!</b>'); } else H.msg = `*${v} = 42: fine, #${b.id} is ours`; }
            if (a === 'n') { H.vars[v] = null; H.msg = b && !b.freed && refs(H, b.id) === 0 ? `${v} = NULL: nothing points at #${b.id} now. Leaked!` : `${v} = NULL`; if (b && !b.freed && refs(H, b.id) === 0) api.toast('<b>Leak</b>: that memory is lost until exit'); }
          };
          ov(api, `<button class="sbtn pri" data-a="m">malloc</button><button class="sbtn" data-a="f">free(sel)</button><button class="sbtn" data-a="u">use *sel</button><button class="sbtn" data-a="n">sel = NULL</button><button class="sbtn" data-a="rs">Reset</button>`, a => { if (a === 'rs') st.H = mkHeap(); else act(a); draw(); });
          onId(api, v => { st.H.sel = v; draw(); });
          draw();
        },
        code: st => { const v = st.H.sel || 'p'; return { title: 'C: you are the memory manager', lines: [`int *${v} = malloc(32);   // ask the allocator`, `*${v} = 42;               // fine`, `free(${v});               // give it back`, `*${v} = 7;                // use-after-free: UB`, `free(${v});               // double free: UB`, `${v} = NULL;              // the safe habit`].map(src), hl: [] }; },
        panel: st => { const H = st.H; return { title: 'Heap', rows: [{ k: 'Live blocks', v: H.blocks.filter(b => !b.freed).length }, { k: 'Dangling pointers', v: Object.values(H.vars).filter(id => { const b = H.blocks.find(q => q.id === id); return b && b.freed; }).length, hl: true }, { k: 'Leaked blocks', v: H.blocks.filter(b => !b.freed && refs(H, b.id) === 0).length }], foot: 'This allocator is first-fit. Real ones, like glibc malloc and jemalloc, keep free lists by size class.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Reference counting', tag: 'Play',
        body: `<p>Let the runtime keep score instead. Each object stores a <b>reference count</b>: how many pointers point at it. When the count hits 0, the object is freed at once, and its own pointers are dropped too, which can cascade.</p>
               <p>Click arrows to delete references. Then make a <b>cycle</b> and cut it loose.</p>`,
        note: ['Who uses it', 'CPython, Swift (ARC) and C++ <code>shared_ptr</code> all use reference counting. CPython adds a separate cycle detector for exactly the leak you just made.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = st.RC; let s = '';
            S.edges.forEach(([a, b], i) => { const [x1, y1] = RCN[a], [x2, y2] = RCN[b], back = a === 'F' && b === 'E', dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
              const sx = x1 + ux * 34, sy = y1 + uy * 26 + (back ? 14 : 0), ex = x2 - ux * 38, ey = y2 - uy * 28 + (back ? 14 : 0);
              s += `<g data-id="e${i}"><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="transparent" stroke-width="18"/><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" class="ed ac" marker-end="url(#bkAa)"/></g>`; });
            Object.entries(RCN).forEach(([n, [x, y]]) => { const root = n[0] === 'R', dead = S.dead.has(n), c = rcCount(S, n);
              if (root) s += `<rect class="bx ink" x="${x - 44}" y="${y - 22}" width="88" height="44" rx="9"/><text class="mb mid" x="${x}" y="${y + 5}" style="fill:var(--panel)">${n === 'R1' ? 'var a' : 'var b'}</text>`;
              else { s += `<g class="${dead ? 'dead' : ''}"><rect class="bx ${dead ? 'bad' : S.flash.has(n) ? 'hi pop' : 'ac'}" x="${x - 36}" y="${y - 26}" width="72" height="52" rx="10"/><text class="mb mid" x="${x}" y="${y + 5}">${n}</text></g>`;
                if (!dead) s += `<circle cx="${x + 34}" cy="${y - 24}" r="13" fill="${c === 0 ? 'var(--bad)' : 'var(--on)'}" stroke="var(--ink)" stroke-width="1.5"/><text class="s mid" x="${x + 34}" y="${y - 20}" style="fill:#2a1d00;font-weight:800">${c}</text>`;
                else s += `<text class="s mid" x="${x}" y="${y + 44}" style="fill:var(--bad)">freed</text>`; } });
            const leak = ['E', 'F'].every(n => !S.dead.has(n)) && !S.edges.some(e => e[0] === 'R2');
            if (leak) s += `<text class="b" x="300" y="370" style="fill:var(--bad)">E and F point at each other: count 1 each, unreachable, never freed</text>`;
            api.svg(SVG(680, 386, s)); api.refresh();
          };
          onId(api, id => { if (id[0] !== 'e') return; const S = st.RC, e = S.edges[+id.slice(1)]; rcDrop(S, +id.slice(1)); draw(); const freed = [...S.flash].filter(n => S.dead.has(n)); if (freed.length) api.toast(`Count hit 0: freed <b>${freed.join(', ')}</b>`); else if (e) api.toast(`${e[1]} still has ${rcCount(S, e[1])} reference${rcCount(S, e[1]) === 1 ? '' : 's'}`); });
          ov(api, `<button class="sbtn" data-a="cyc">Make a cycle (F → E)</button><button class="sbtn" data-a="rs">Reset</button>`, a => { const S = st.RC; if (a === 'rs') st.RC = mkRC(); else if (!S.edges.some(e => e[0] === 'F' && e[1] === 'E') && !S.dead.has('E')) { S.edges.push(['F', 'E']); S.flash = new Set(['E']); api.toast('Now cut <b>var b → E</b>'); } draw(); });
          draw();
        },
        code: () => ({ title: 'What every pointer assignment does', lines: ['def assign(slot, new):', '  if new: new.rc += 1', '  old = slot.value', '  slot.value = new', '  if old:', '    old.rc -= 1', '    if old.rc == 0:', '      for c in old.pointers: assign(c, None)', '      free(old)'].map(src), hl: [5, 6, 7, 8] }),
        panel: st => { const S = st.RC; return { title: 'Reference counts', rows: ['A', 'B', 'C', 'D', 'E', 'F'].map(n => ({ k: n, v: S.dead.has(n) ? 'freed' : rcCount(S, n), hl: S.flash.has(n) })), foot: 'Upside: memory is freed promptly and predictably. Downsides: a count update on every pointer write, and cycles leak.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Tracing GC: mark & sweep', tag: 'Play',
        body: `<p>A <b>tracing garbage collector</b> asks a different question: what can the program still <b>reach</b>? It <b>marks</b> everything reachable from the <b>roots</b> (stack, globals, registers), then <b>sweeps</b> away the rest. Unreachable cycles are no problem.</p>
               <p>Cut some pointers (click arrows), allocate, then run the collector.</p>`,
        note: ['Stop the world?', 'A simple collector pauses the program while it runs. Go, Java (ZGC) and V8 do most of the marking <b>concurrently</b>, so pauses can be under a millisecond.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const G = st.G; let s = '';
            const P = o => typeof o === 'string' ? [ROOTS[+o[1]][1] + 50, ROOTS[+o[1]][2]] : GRID[G.objs.find(q => q.id === o).at];
            ROOTS.forEach(([n, x, y]) => s += `<rect class="bx ink" x="${x - 50}" y="${y - 20}" width="100" height="40" rx="8"/><text class="m mid" x="${x}" y="${y + 5}" style="fill:var(--panel);font-size:12px">${n}</text>`);
            G.edges.forEach((e, i) => { const [a, b] = e; if (G.swept.has(a) || G.swept.has(b)) return; const [x1, y1] = P(a), [x2, y2] = P(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, off = typeof a === 'string' ? 0 : 30;
              const live = G.mark[b] != null && G.mark[b] <= G.wave;
              s += `<g data-id="e${i}"><line x1="${x1 + ux * off}" y1="${y1 + uy * 22}" x2="${x2 - ux * 32}" y2="${y2 - uy * 24}" stroke="transparent" stroke-width="16"/><line x1="${x1 + ux * off}" y1="${y1 + uy * 22}" x2="${x2 - ux * 32}" y2="${y2 - uy * 24}" class="ed ${live ? 'hi' : ''}" marker-end="url(#${live ? 'bkAh' : 'bkA'})"/></g>`; });
            G.objs.forEach(o => { if (G.swept.has(o.id)) return; const [x, y] = GRID[o.at], m = G.mark[o.id] != null && G.mark[o.id] <= G.wave, garbage = G.phase === 'sweep' && G.mark[o.id] == null;
              s += `<g class="${o.fresh ? 'pop' : ''}"><rect class="bx ${m ? 'on' : garbage ? 'bad' : 'ac'}" x="${x - 30}" y="${y - 22}" width="60" height="44" rx="9"/><text class="mb mid" x="${x}" y="${y + 5}">${o.id}</text></g>`; });
            s += `<text class="b" x="30" y="380">${{ idle: 'click arrows to cut pointers, then Collect', mark: 'MARK: wave ' + (G.wave + 1) + ' from the roots…', sweep: 'SWEEP: unmarked objects are garbage', done: `collected ${G.freed} object${G.freed === 1 ? '' : 's'} in total` }[G.phase]}</text>`;
            api.svg(SVG(680, 396, s)); api.refresh();
          };
          const collect = () => { T.clear(); const G = st.G; G.mark = markWaves(G); G.wave = -1; G.phase = 'mark'; const mx = Math.max(-1, ...Object.values(G.mark)); draw();
            T.every(520, () => { if (G.phase === 'mark') { G.wave++; if (G.wave > mx) { G.phase = 'sweep'; } draw(); return; }
              if (G.phase === 'sweep') { const dead = G.objs.filter(o => G.mark[o.id] == null); dead.forEach(o => G.swept.add(o.id)); G.freed += dead.length; G.objs = G.objs.filter(o => G.mark[o.id] != null); G.edges = G.edges.filter(e => !G.swept.has(e[0]) && !G.swept.has(e[1])); G.swept = new Set(); G.phase = 'done'; G.mark = {}; G.wave = -1; T.clear(); draw(); api.toast(dead.length ? `Swept <b>${dead.length}</b> unreachable object${dead.length > 1 ? 's' : ''}` : 'Everything was reachable'); } }); };
          ov(api, `<button class="sbtn pri" data-a="gc">▶ Collect</button><button class="sbtn" data-a="new">Allocate</button><button class="sbtn" data-a="rs">Reset</button>`, a => {
            const G = st.G;
            if (a === 'gc') return collect(); T.clear(); G.phase = 'idle'; G.mark = {}; G.wave = -1;
            if (a === 'rs') st.G = mkGC();
            if (a === 'new') { const free = [...Array(16).keys()].filter(i => !G.objs.some(o => o.at === i)); if (!free.length) { api.toast('Heap full: time to <b>collect</b>'); } else { const id = Math.max(-1, ...G.objs.map(o => o.id), G.maxId || -1) + 1; G.maxId = id; G.objs.forEach(o => o.fresh = false); G.objs.push({ id, at: free[0], fresh: true }); const reach = Object.keys(markWaves(G)).map(Number); const from = reach.length && Math.random() < 0.7 ? reach[Math.floor(Math.random() * reach.length)] : 'r' + Math.floor(Math.random() * 3); G.edges.push([from, id]); } }
            draw();
          });
          onId(api, id => { if (id[0] !== 'e' || st.G.phase === 'mark') return; st.G.edges.splice(+id.slice(1), 1); st.G.phase = 'idle'; draw(); });
          draw();
        },
        code: st => ({ title: 'Mark & sweep', lines: ['def collect():', '  worklist = list(roots)   # mark', '  while worklist:', '    obj = worklist.pop()', '    if not obj.marked:', '      obj.marked = True', '      worklist += obj.pointers', '  for obj in heap:         # sweep', '    if obj.marked: obj.marked = False', '    else: free(obj)'].map(src), hl: st.G.phase === 'mark' ? [1, 2, 3, 4, 5, 6] : st.G.phase === 'sweep' ? [7, 8, 9] : [] }),
        panel: st => { const G = st.G, reach = Object.keys(markWaves(G)).length; return { title: 'Heap', rows: [{ k: 'Objects', v: G.objs.length }, { k: 'Reachable', v: reach }, { k: 'Garbage (unreachable)', v: G.objs.length - reach, hl: true }, { k: 'Freed so far', v: G.freed }], foot: 'Objects 3 and 7 point at each other, but no root reaches them. Reference counting would leak them; tracing frees them.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Generational GC', tag: 'Play',
        body: `<p>The <b>generational hypothesis</b> says most objects die young: temporaries, iterators, short strings. So new objects go in a small <b>nursery</b>. A cheap <b>minor GC</b> copies the few survivors into the <b>old generation</b>, and only an occasional <b>major GC</b> scans everything.</p>
               <p>Run the allocator and change how many objects die young.</p>`,
        note: ['In production', 'HotSpot\'s G1, .NET and V8 are all generational. V8 calls its nursery collector the <b>Scavenger</b> and its old-generation collector <b>Mark-Compact</b>.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const S = st.gen; let s = `<text class="h" x="30" y="28">NURSERY (young) · ${S.young.length}/24</text><text class="h" x="30" y="168">OLD GENERATION · ${S.old.length}/60</text>`;
            for (let i = 0; i < 24; i++) { const o = S.young[i], x = 30 + (i % 12) * 52, y = 40 + Math.floor(i / 12) * 50; s += `<rect class="bx ${o ? '' : 'alt'}" x="${x}" y="${y}" width="44" height="42" rx="6" ${o ? `style="fill:${o.die > S.t ? 'var(--accent)' : 'var(--ink3)'};stroke:var(--ink)"` : ''} ${o && i === S.young.length - 1 ? 'class="pop"' : ''}/>`; }
            for (let i = 0; i < 60; i++) { const o = S.old[i], x = 30 + (i % 20) * 31, y = 180 + Math.floor(i / 20) * 34; s += `<rect class="bx ${o ? '' : 'alt'}" x="${x}" y="${y}" width="26" height="28" rx="4" ${o ? `style="fill:${o.die > S.t ? '#4d8dff' : 'var(--ink3)'};stroke:var(--ink)"` : ''}/>`; }
            if (S.flash) s += `<text class="b" x="30" y="${S.flash === 'major' ? 310 : 150}" style="fill:var(--on)">${S.flash === 'major' ? 'MAJOR GC: scanned the whole old generation' : 'minor GC: survivors copied to the old generation'}</text>`;
            s += `<rect x="30" y="322" width="14" height="14" rx="3" fill="var(--accent)"/><text class="s" x="50" y="333">alive</text><rect x="110" y="322" width="14" height="14" rx="3" fill="var(--ink3)"/><text class="s" x="130" y="333">dead, awaiting GC</text><rect x="250" y="322" width="14" height="14" rx="3" fill="#4d8dff"/><text class="s" x="270" y="333">alive (old)</text>`;
            s += `<text class="s" x="370" y="333">objects scanned per allocation: ${S.alloc ? (S.work / S.alloc).toFixed(2) : '–'}</text>`;
            api.svg(SVG(680, 350, s)); api.refresh();
          };
          let on = false;
          const tick = () => { genTick(st.gen, st.py / 100); draw(); if (st.gen.flash === 'major' && !st.toldMajor) { st.toldMajor = 1; api.toast('A rare <b>major GC</b>'); } };
          const o = ov(api, `<button class="sbtn pri" data-a="go">▶ Run</button><button class="sbtn" data-a="b">+100 allocations</button><button class="sbtn" data-a="rs">Reset</button><span class="slider">die young <input type="range" min="40" max="98" value="${st.py}" data-k><b>${st.py}%</b></span>`, (a, b) => {
            if (a === 'go') { on = !on; b.textContent = on ? '⏸ Pause' : '▶ Run'; T.clear(); if (on) T.every(90, tick); }
            if (a === 'b') { for (let i = 0; i < 100; i++) genTick(st.gen, st.py / 100); draw(); }
            if (a === 'rs') { st.gen = mkGen(); draw(); } });
          const inp = o.querySelector('[data-k]'); inp.oninput = () => { st.py = +inp.value; inp.nextElementSibling.textContent = st.py + '%'; api.refresh(); };
          draw();
        },
        code: () => ({ title: 'Allocation is just a pointer bump', lines: ['def allocate(size):', '  if nursery.top + size > nursery.end:', '    minor_gc()     # copy survivors out', '  obj = nursery.top', '  nursery.top += size  # that is all!', '  return obj', '', '# a write barrier records old→young', '# pointers, so minor GCs skip old space'].map(src), hl: [4] }),
        panel: st => { const S = st.gen; return { title: 'Collector stats', rows: [{ k: 'Allocated', v: S.alloc }, { k: 'Minor GCs', v: S.minor }, { k: 'Major GCs', v: S.major, hl: S.flash === 'major' }, { k: 'Promoted to old', v: S.promoted }, { k: 'Work per allocation', v: S.alloc ? (S.work / S.alloc).toFixed(2) : '–' }], foot: 'Lower the "die young" slider: more objects survive, the old generation fills faster, and major GCs (the expensive ones) become frequent.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'JIT: interpret, count, compile', tag: 'Play',
        body: `<p>JavaScript and Java start in an <b>interpreter</b>: quick to start, slow to run. The runtime <b>counts</b> calls, and when a function gets <b>hot</b> a <b>JIT</b> compiles it, first quickly (baseline), then carefully (optimising) using the types it has seen.</p>
               <p>Run the program. Then pass a string to <code>add</code> and watch it <b>deoptimise</b>.</p>`,
        note: ['Real tiers', 'V8: Ignition (interpreter) → Sparkplug → Maglev → TurboFan. HotSpot: interpreter → C1 → C2. Try <code>node --trace-opt --trace-deopt</code> to watch V8 do it.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const S = st.J; let s = `<text class="h" x="30" y="26">FUNCTION</text><text class="h" x="160" y="26">CALLS</text><text class="h" x="360" y="26">TIER</text>`;
            S.f.forEach((F, i) => { const y = 40 + i * 52;
              s += `<text class="mb" x="30" y="${y + 24}">${F.n}()</text><rect class="bx alt" x="160" y="${y + 10}" width="180" height="18" rx="5"/><rect x="160" y="${y + 10}" width="${Math.min(180, 180 * F.calls / (T2 * 1.3))}" height="18" rx="5" fill="var(--on)"/><text class="s" x="166" y="${y + 23}" style="fill:#2a1d00">${F.calls}</text>`;
              s += `<line x1="${160 + 180 * T1 / (T2 * 1.3)}" y1="${y + 6}" x2="${160 + 180 * T1 / (T2 * 1.3)}" y2="${y + 32}" stroke="var(--ink3)" stroke-dasharray="2 2"/><line x1="${160 + 180 * T2 / (T2 * 1.3)}" y1="${y + 6}" x2="${160 + 180 * T2 / (T2 * 1.3)}" y2="${y + 32}" stroke="var(--ink3)" stroke-dasharray="2 2"/>`;
              TIERS.forEach(([t, , c], k) => { const on = F.tier === k, comp = F.comp && F.target === k; s += `<rect x="${360 + k * 92}" y="${y + 6}" width="86" height="28" rx="7" fill="${on ? c : 'var(--panel2)'}" stroke="${comp ? 'var(--on)' : 'var(--line)'}" stroke-width="${comp ? 2.5 : 1}" ${comp ? 'class="blink"' : on && S.flash === F.n ? 'class="pop"' : ''}/><text class="s mid" x="${403 + k * 92}" y="${y + 24}" style="${on ? 'fill:#fff;font-weight:800' : ''}">${comp ? 'compiling…' : ['interp', 'baseline', 'optimized'][k]}</text>`; });
            });
            const gy = 312; s += `<text class="h" x="30" y="${gy - 6}">AVERAGE COST PER CALL OVER TIME (illustrative units)</text><rect class="bx alt" x="30" y="${gy}" width="620" height="60" rx="6"/>`;
            if (S.hist.length > 1) s += `<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${S.hist.map((v, i) => `${30 + i * 620 / 120},${gy + 56 - v / 10 * 52}`).join(' ')}"/>`;
            api.svg(SVG(680, 384, s)); api.refresh();
          };
          let on = false;
          const o = ov(api, `<button class="sbtn pri" data-a="go">▶ Run program</button><button class="sbtn" data-a="str">add("2", 3)</button><button class="sbtn" data-a="rs">Reset</button>`, (a, b) => {
            if (a === 'go') { on = !on; b.textContent = on ? '⏸ Pause' : '▶ Run program'; T.clear(); if (on) T.every(160, () => { const before = st.J.f.map(F => F.tier); jitTick(st.J); draw(); st.J.f.forEach((F, i) => { if (F.tier > before[i]) api.toast(`<b>${F.n}</b> is hot: ${TIERS[F.tier][0]}`); }); }); }
            if (a === 'str') { const F = st.J.f[2]; if (F.tier === 2) { F.tier = 0; F.calls = Math.floor(T1 / 2); F.comp = 0; F.deopt++; st.J.log = 'add deoptimised'; api.toast('<b>Deopt!</b> add was compiled for integers. Back to the interpreter'); } else api.toast('add isn\'t optimised yet, so nothing to undo. Run longer'); draw(); }
            if (a === 'rs') { T.clear(); on = false; o.querySelector('[data-a=go]').textContent = '▶ Run program'; st.J = mkJit(); draw(); } });
          draw();
        },
        code: st => { const F = st.J.f[2]; return { title: 'JavaScript, and what the optimiser assumes', lines: ['function add(a, b) {', '  return a + b;', '}', '', `// tier now: ${TIERS[F.tier][0]}`, '// optimised code, roughly:', '//   a, b small ints? else deopt', '//   add eax, edx', '//   jo  deopt   ; overflow? deopt'].map(src), hl: F.tier === 2 ? [6, 7, 8] : [4] }; },
        panel: st => { const S = st.J; return { title: 'Runtime', rows: [{ k: 'Calls', v: S.calls }, { k: 'Avg cost / call', v: S.calls ? (S.time / S.calls).toFixed(2) : '–', hl: true }, ...S.f.map(F => ({ k: F.n, sub: F.deopt ? F.deopt + ' deopt' : '', v: ['interp', 'baseline', 'optimized'][F.tier] }))], foot: `Thresholds here: baseline at ${T1} calls, optimised at ${T2}. Real engines use their own tuned heuristics.` }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'AOT vs JIT, and WebAssembly', tag: 'Deep dive',
        body: `<p><b>Ahead-of-time</b> (AOT) compilers like gcc and rustc finish before the program runs: full speed at once, but blind to the real workload. A <b>JIT</b> pays a warm-up cost, then specialises to what actually happens. <b>WebAssembly</b> is in between: portable bytecode that the browser compiles quickly.</p>
               <p>Change how long the program runs and see who gets the most work done.</p>`,
        note: ['Illustrative curves', 'Real numbers depend on the program. The shape is the point: JITs lose on short runs and can catch up or win on long ones. V8 compiles Wasm with Liftoff (fast baseline), then TurboFan.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const T = st.dur, W = 560, H = 230, x0 = 70, y0 = 40, S = STRAT.filter((_, i) => i < 2 || st.wasm), mx = Math.max(...S.map(([, , ph]) => work(ph, T)));
            let s = `<rect class="bx alt" x="${x0}" y="${y0}" width="${W}" height="${H}" rx="6"/><text class="s" x="${x0}" y="${y0 + H + 20}">0 s</text><text class="s end" x="${x0 + W}" y="${y0 + H + 20}">${T} s</text><text class="s" x="${x0 - 8}" y="${y0 + 10}" text-anchor="end">work</text>`;
            S.forEach(([n, c, ph], k) => { const pts = []; for (let i = 0; i <= 120; i++) { const t = T * i / 120; pts.push(`${x0 + W * i / 120},${y0 + H - work(ph, t) / mx * (H - 10)}`); }
              s += `<polyline fill="none" stroke="${c}" stroke-width="3.5" points="${pts.join(' ')}"/>`;
              const w = work(ph, T); s += `<rect x="${x0 + k * 190}" y="${y0 + H + 34}" width="14" height="14" rx="3" fill="${c}"/><text class="t" x="${x0 + k * 190 + 20}" y="${y0 + H + 46}">${n}</text><text class="s" x="${x0 + k * 190 + 20}" y="${y0 + H + 64}">${(w / mx * 100).toFixed(0)}% of the leader</text>`; });
            const lead = S.reduce((b, x) => work(x[2], T) > work(b[2], T) ? x : b, S[0]);
            s += `<text class="b" x="${x0}" y="26">after ${T} s, ${lead[0].split(' (')[0]} is ahead</text>`;
            api.svg(SVG(680, 360, s)); api.refresh();
          };
          const V = [0.2, 0.5, 1, 2, 4, 8, 15, 30, 60];
          const o = ov(api, `<span class="slider">run time <input type="range" min="0" max="8" value="${V.indexOf(st.dur)}" data-k><b>${st.dur} s</b></span><button class="sbtn ${st.wasm ? 'pri' : ''}" data-a="w">${st.wasm ? '✓ ' : ''}WebAssembly</button>`, (a, b) => { st.wasm = !st.wasm; b.textContent = (st.wasm ? '✓ ' : '') + 'WebAssembly'; b.classList.toggle('pri', st.wasm); draw(); });
          const inp = o.querySelector('[data-k]'); inp.oninput = () => { st.dur = V[+inp.value]; inp.nextElementSibling.textContent = st.dur + ' s'; draw(); };
          draw();
        },
        code: () => ({ title: 'add, as WebAssembly text (WAT)', lines: ['(module', '  (func $add (export "add")', '    (param $a i32) (param $b i32) (result i32)', '    local.get $a', '    local.get $b', '    i32.add))', '', '// in JavaScript:', 'const { instance } =', '  await WebAssembly.instantiate(bytes);', 'instance.exports.add(2, 3);   // 5'].map(l => l.startsWith('//') || l.startsWith('const') || l.startsWith('  await') || l.startsWith('instance') ? src(l) : `<span>${esc(l).replace(/\b(module|func|export|param|result|local\.get|i32\.add)\b/g, '<span class="k">$1</span>').replace(/\bi32\b/g, '<span class="n">i32</span>')}</span>`), hl: [3, 4, 5] }),
        panel: st => ({ title: 'Trade-offs', rows: [{ k: 'AOT', sub: 'gcc, rustc, Go', v: 'fast start' }, { k: 'JIT', sub: 'V8, HotSpot, .NET', v: 'adapts to data' }, { k: 'Wasm', sub: 'stack-machine bytecode', v: 'portable, near-native' }, { k: 'Hybrid', sub: 'AOT + profile (PGO)', v: 'best of both' }], foot: 'Wasm runs in a sandbox: it can only touch its own linear memory and what the host passes in.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Compiled code runs alongside a runtime: an allocator, perhaps a garbage collector (reference counting or tracing, often generational), and in dynamic languages a JIT that compiles hot code as it runs. That completes the compiler, from source text to running machine code. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Two objects point only at each other. Which scheme frees them?', o: ['Reference counting', 'Tracing mark & sweep', 'Neither', 'Both'], a: 1, why: 'Their counts stay at 1, but a tracer never reaches them from the roots.' },
          { q: 'Generational GC is efficient because…', o: ['old objects are smaller', 'most objects die young, so the nursery is mostly garbage', 'it never pauses', 'it uses reference counts'], a: 1, why: 'A minor GC only copies the few survivors, so the work is small.' },
          { q: 'A JIT deoptimises a function when…', o: ['it is called too often', 'an assumption baked into the compiled code (such as "a is an int") turns out false', 'the GC runs', 'the program exits'], a: 1, why: 'Speculative code guards its assumptions and falls back to the interpreter when they fail.' },
        ],
        scene(api) { const G = mkGC(), d = markWaves(G); let s = ''; ROOTS.forEach(([n, x, y]) => s += `<rect class="bx ink" x="${x - 50}" y="${y - 20}" width="100" height="40" rx="8"/><text class="m mid" x="${x}" y="${y + 5}" style="fill:var(--panel);font-size:12px">${n}</text>`); G.objs.forEach(o => { const [x, y] = GRID[o.at]; s += `<rect class="bx ${d[o.id] != null ? 'on' : 'bad'}" x="${x - 30}" y="${y - 22}" width="60" height="44" rx="9"/><text class="mb mid" x="${x}" y="${y + 5}">${o.id}</text>`; }); api.svg(SVG(680, 360, s)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Manual', sub: 'malloc / free', v: 'fast, risky' }, { k: 'Ref counting', sub: 'free at zero', v: 'cycles leak' }, { k: 'Mark & sweep', sub: 'reachability', v: 'cycles OK' }, { k: 'Generational', sub: 'die young', v: 'cheap minors' }, { k: 'JIT tiers', sub: 'count, compile, deopt', v: 'adaptive' }, { k: 'AOT / Wasm', sub: 'ahead of time', v: 'fast start' }], foot: 'Course complete: from characters to tokens, trees, IR, optimised code, registers, machine code and a running program.' }),
      },
    ],
  });
})();
