// Lesson · Loop Optimizations & Vectorization (Compiler Craft · Advanced Topics)
(() => {
  // ---------- shared helpers for the Advanced Topics lessons (guarded: load order is not guaranteed) ----------
  window.ADV = window.ADV || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg.adv text{font:600 13px var(--sans);fill:var(--ink)} svg.adv .m{font:600 13px var(--mono)} svg.adv .mb{font:800 14px var(--mono)}
      svg.adv .s{font:600 11px var(--mono);fill:var(--ink2)} svg.adv .b{font:800 15px var(--sans)} svg.adv .h{font:800 12px var(--sans);letter-spacing:.08em;fill:var(--ink2)}
      svg.adv .w{fill:#fff} svg.adv .dk{fill:#17181c} svg.adv .mid{text-anchor:middle} svg.adv .end{text-anchor:end}
      svg.adv .bx{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg.adv .bx.alt{fill:var(--panel2)}
      svg.adv .bx.hi{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg.adv .bx.ac{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
      svg.adv .bx.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2}
      svg.adv .bx.on{fill:var(--on);stroke:var(--on)} svg.adv .bx.acc{fill:var(--accent);stroke:var(--accent)} svg.adv .bx.red{fill:var(--bad);stroke:var(--bad)}
      svg.adv .bx.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg.adv .ok{fill:var(--accent)} svg.adv .no{fill:var(--bad)} svg.adv .onc{fill:var(--on)}
      svg.adv .dim{opacity:.32}
      svg.adv .ed{fill:none;stroke:var(--ink3);stroke-width:2} svg.adv .ed.hi{stroke:var(--on);stroke-width:3} svg.adv .ed.ac{stroke:var(--accent);stroke-width:2.5}
      svg.adv .ed.bad{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:6 4} svg.adv .ed.dash{stroke-dasharray:5 4}
      svg.adv .ed.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:9 7;animation:flow .5s linear infinite}
      svg.adv .arh{fill:var(--ink3)} svg.adv .arh.hi{fill:var(--on)} svg.adv .arh.ac{fill:var(--accent)} svg.adv .arh.bad{fill:var(--bad)}
      svg.adv [data-id]{cursor:pointer} svg.adv [data-id]:hover>.bx{stroke:var(--accent);stroke-width:2.5}
      svg.adv .pop{animation:advpop .4s cubic-bezier(.2,1.5,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes advpop{from{transform:scale(.6);opacity:0}}
      svg.adv .fadein{animation:advfade .5s ease-out} @keyframes advfade{from{opacity:0}}
      svg.adv .blink{animation:blink 1.1s infinite}
      svg.adv .pulse{animation:advpulse 1s ease-in-out infinite} @keyframes advpulse{50%{opacity:.45}}
    `;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const SVG = (w, h, s) => `<svg class="scene adv" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="advA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh"/></marker>
      <marker id="advAh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh hi"/></marker>
      <marker id="advAa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh ac"/></marker>
      <marker id="advAb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh bad"/></marker></defs>${s}</svg>`;
    // code-panel colouring: x86 assembly (Intel syntax), comments start with ';' or '#'
    const asm = l => {
      const m = l.match(/\s(;|#)\s/), i = m ? m.index : (/^\s*[;#]/.test(l) ? l.search(/[;#]/) : -1);
      const code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      const h = esc(code).replace(/^(\s*)([.\w$@<>"-]+:)/, '$1<span class="s">$2</span>').replace(/^(\s*)([a-z][a-z0-9]*)(?=\s|$)/, '$1<span class="k">$2</span>')
        .replace(/(^|[^\w>#.])(-?(?:0x[0-9a-f]+|\d+))\b/g, '$1<span class="n">$2</span>');
      return h + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    // C / Mini / shell, comments start with '//' or '/*' or a leading '#'
    const KW = /\b(let|fn|if|else|while|return|print|true|false|int|bool|void|for|static|extern|const|long|char|struct|unsigned|include|define|using|namespace|auto|restrict)\b/g;
    const src = l => {
      let i = l.indexOf('//'); const j = l.indexOf('/*'); if (j >= 0 && (i < 0 || j < i)) i = j;
      const code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      return esc(code).replace(KW, '<span class="k">$1</span>').replace(/(^|[^\w])(\d+)\b/g, '$1<span class="n">$2</span>') + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    const sh = l => l.startsWith('$ ') ? `<span class="k">$</span> ${esc(l.slice(2))}` : l.startsWith('#') ? `<span class="c">${esc(l)}</span>` : esc(l);
    const timers = api => {
      const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
      api.onLeave(clear);
      return { after: (ms, f) => { const i = setTimeout(f, ms); ids.push(i); return i; }, every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
    };
    // overlay with delegated clicks on [data-a]
    const ov = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const ov2 = (api, html, fn, pos = 'top') => { const o = document.createElement('div'); o.className = 'overlay ' + pos; o.innerHTML = html; api.stage.parentElement.appendChild(o); api.onLeave(() => o.remove()); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const hx = (v, n = 0) => '0x' + v.toString(16).padStart(n, '0');
    const wrap = (t, n) => { const out = ['']; String(t).split(' ').forEach(w => { const c = out[out.length - 1]; if (c && (c + ' ' + w).length > n) out.push(w); else out[out.length - 1] = c ? c + ' ' + w : w; }); return out; };
    const COL = ['#4d8dff', '#f4a51c', '#3ccf6e', '#e0569b', '#a07cff', '#22b8cf', '#ff7a45', '#c0ca33'];
    return { esc, SVG, asm, src, sh, timers, ov, ov2, onId, hx, wrap, COL };
  })();
  const { esc, SVG, asm, src, sh, timers, ov, ov2, onId, hx, wrap, COL } = window.ADV;

  // ===== step 1: unrolling. Real gcc 16 -O1 output with #pragma GCC unroll K =====
  const UNR = k => k === 1
    ? ['sum:', '  lea rcx, 4096[rdi]', '  mov edx, 0', '.L2:', '  mov eax, edx', '  add eax, DWORD PTR [rdi]', '  mov edx, eax', '  add rdi, 4', '  cmp rdi, rcx', '  jne .L2', '  ret']
    : ['sum:', '  lea rcx, 4096[rdi]', '  mov eax, 0', '.L2:', ...Array.from({ length: k }, (_, i) => `  add eax, DWORD PTR ${i ? 4 * i : ''}[rdi]`), `  add rdi, ${4 * k}`, '  cmp rdi, rcx', '  jne .L2', '  ret'];
  const bodyOf = k => k === 1 ? [['mov', 'w'], ['add', 'w'], ['mov', 'w'], ['add rdi', 'o'], ['cmp', 'o'], ['jne', 'o']] : [...Array.from({ length: k }, () => ['add', 'w']), ['add rdi', 'o'], ['cmp', 'o'], ['jne', 'o']];
  const execOf = k => bodyOf(k).length * 1024 / k;

  // ===== step 2: interchange. 8x8 ints, 4 ints per cache line, 4-line LRU cache (scaled-down model) =====
  const GN = 8, LINE = 4, CAP = 4;
  function cacheRun(order) {
    const seq = []; for (let o = 0; o < GN; o++) for (let p = 0; p < GN; p++) seq.push(order === 'row' ? [o, p] : [p, o]);
    const lru = [], out = [];
    seq.forEach(([i, j]) => { const line = Math.floor((i * GN + j) / LINE), k = lru.indexOf(line), hit = k >= 0; if (hit) lru.splice(k, 1); else if (lru.length >= CAP) lru.shift(); lru.push(line); out.push({ i, j, hit, lines: lru.slice() }); });
    return out;
  }

  // ===== step 3: dependence analysis on a[i+w] = ... a[i+r] ... =====
  const DPRE = ['a[i] = b[i] + c[i]', 'a[i] = a[i-1] + b[i]', 'a[i] = a[i+1] + b[i]', 'a[i] = a[i-2] + b[i]', 'a[i] = a[i-4] + b[i]', 'a[i] = a[i-8] + b[i]'];
  const GCCMSG = { 'a[i] = b[i] + c[i]': 'optimized: loop vectorized using 32 byte vectors', 'a[i] = a[i-1] + b[i]': 'missed: not vectorized, possible dependence between data-refs', 'a[i] = a[i+1] + b[i]': 'optimized: loop vectorized using 32 byte vectors', 'a[i] = a[i-2] + b[i]': 'optimized: loop vectorized using 8 byte vectors', 'a[i] = a[i-4] + b[i]': 'optimized: loop vectorized using 16 byte vectors', 'a[i] = a[i-8] + b[i]': 'optimized: loop vectorized using 32 byte vectors' };
  function depAnalyse(txt) {
    const t = txt.replace(/\s+/g, '');
    const m = t.match(/^([a-z])\[i([+-]\d+)?\]=(.+?);?$/);
    if (!m) throw new Error('write it as  a[i] = ...  using x[i], x[i-1], x[i+2] …');
    const W = m[1], w = +(m[2] || 0), rhs = m[3];
    if (/[a-z]\[(?!i[\]+-])/.test(rhs) || /\bi\b(?![\]+-])/.test(rhs.replace(/[a-z]\[i([+-]\d+)?\]/g, ''))) throw new Error('indexes must look like x[i] or x[i±k]');
    const reads = [...rhs.matchAll(/([a-z])\[i([+-]\d+)?\]/g)].map(x => ({ arr: x[1], off: +(x[2] || 0) }));
    if (!reads.length) throw new Error('the right-hand side reads no array');
    const rest = rhs.replace(/[a-z]\[i([+-]\d+)?\]/g, '0');
    if (!/^[-+*/()\d\s]+$/.test(rest)) throw new Error('only + − * / and numbers between array reads');
    const deps = reads.filter(r => r.arr === W && r.off !== w).map(r => ({ d: w - r.off, kind: w - r.off > 0 ? 'flow' : 'anti' }));
    const flows = deps.filter(d => d.kind === 'flow').map(d => d.d);
    const minD = flows.length ? Math.min(...flows) : Infinity;
    let vf = 8; while (vf > minD) vf /= 2;
    return { W, w, reads, deps, minD, vf: vf >= 2 ? vf : 1 };
  }

  // ===== step 4: SIMD lanes. Real gcc 16 output for vadd =====
  const SIMD = {
    scalar: { lanes: 1, flag: 'gcc -O2 -fno-tree-vectorize', per: 6, asm: ['vadd:', '  mov rcx, rdx', '  xor eax, eax', '.L2:', '  mov edx, DWORD PTR [rcx+rax]', '  add edx, DWORD PTR [rsi+rax]', '  mov DWORD PTR [rdi+rax], edx', '  add rax, 4', '  cmp rax, 4096', '  jne .L2', '  ret'], hl: [5] },
    sse: { lanes: 4, flag: 'gcc -O3   (SSE2: 128-bit xmm)', per: 7, asm: ['vadd:', '  xor eax, eax', '.L2:', '  movdqu xmm0, XMMWORD PTR [rdx+rax]', '  movdqu xmm1, XMMWORD PTR [rsi+rax]', '  paddd xmm0, xmm1        # 4 adds at once', '  movups XMMWORD PTR [rdi+rax], xmm0', '  add rax, 16', '  cmp rax, 4096', '  jne .L2', '  ret'], hl: [5] },
    avx2: { lanes: 8, flag: 'gcc -O3 -mavx2   (256-bit ymm)', per: 6, asm: ['vadd:', '  xor eax, eax', '.L2:', '  vmovdqu ymm0, YMMWORD PTR [rsi+rax]', '  vpaddd ymm0, ymm0, YMMWORD PTR [rdx+rax]   # 8 adds', '  vmovdqu YMMWORD PTR [rdi+rax], ymm0', '  add rax, 32', '  cmp rax, 4096', '  jne .L2', '  vzeroupper', '  ret'], hl: [4] },
  };

  // ===== step 5: polyhedral playground =====
  const PN = 8;
  const STENCIL = { A: { c: 'a[i][j] = a[i-1][j] + a[i][j-1];', deps: [[1, 0], [0, 1]] }, B: { c: 'a[i][j] = a[i-1][j+1] + 1;', deps: [[1, -1]] } };
  const SCHED = {
    orig: { n: 'original', isl: 'S[i,j] -> [i, j]', t: (i, j) => [i, j], loops: ['for (i = 0; i < 8; i++)', '  for (j = 0; j < 8; j++)', '    S(i, j);'] },
    inter: { n: 'interchange', isl: 'S[i,j] -> [j, i]', t: (i, j) => [j, i], loops: ['for (j = 0; j < 8; j++)', '  for (i = 0; i < 8; i++)', '    S(i, j);'] },
    tile: { n: 'tile 4×4', isl: 'S[i,j] -> [⌊i/4⌋, ⌊j/4⌋, i, j]', t: (i, j) => [Math.floor(i / 4), Math.floor(j / 4), i, j], loops: ['for (ii = 0; ii < 8; ii += 4)', '  for (jj = 0; jj < 8; jj += 4)', '    for (i = ii; i < ii + 4; i++)', '      for (j = jj; j < jj + 4; j++)', '        S(i, j);'] },
    wave: { n: 'wavefront', isl: 'S[i,j] -> [i + j, i]   (inner dim parallel)', t: (i, j) => [i + j], par: true, loops: ['for (t = 0; t < 15; t++)          // i + j = t', '  #pragma omp parallel for', '  for (i = max(0, t-7); i <= min(7, t); i++)', '    S(i, t - i);'] },
  };
  const lexLess = (a, b) => { for (let k = 0; k < Math.max(a.length, b.length); k++) { const x = a[k] ?? -1, y = b[k] ?? -1; if (x !== y) return x < y; } return false; };
  function polyCheck(st) {
    const S = SCHED[st.sch], D = STENCIL[st.sten].deps, bad = [];
    for (let i = 0; i < PN; i++) for (let j = 0; j < PN; j++) D.forEach(([di, dj]) => { const si = i - di, sj = j - dj; if (si < 0 || sj < 0 || si >= PN || sj >= PN) return; if (!lexLess(S.t(si, sj), S.t(i, j))) bad.push([si, sj, i, j]); });
    const pts = []; for (let i = 0; i < PN; i++) for (let j = 0; j < PN; j++) pts.push([i, j, S.t(i, j)]);
    pts.sort((a, b) => lexLess(a[2], b[2]) ? -1 : lexLess(b[2], a[2]) ? 1 : 0);
    const steps = []; pts.forEach(p => { const last = steps[steps.length - 1]; if (S.par && last && last[0][2][0] === p[2][0]) last.push(p); else steps.push([p]); });
    return { bad, steps };
  }

  Course.register({
    id: 'loops',
    state: () => ({ k: 1, ord: 'row', cs: null, ci: -1, dsrc: 'a[i] = a[i-1] + b[i]', simd: 'avx2', sp: 0, sten: 'A', sch: 'orig', pt: -1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Loop unrolling', tag: 'Play',
        body: `<p>Programs spend most of their time in <b>loops</b>, so compilers work hardest there. Every trip around a loop pays <b>overhead</b>: bump the counter, compare, branch back. <b>Unrolling</b> copies the body <i>k</i> times per trip, so the overhead is paid <i>k</i> times less often.</p>
               <p>Slide the unroll factor and watch the loop run.</p>`,
        note: ['Not free', 'Unrolled code is bigger, which costs instruction-cache space. gcc only unrolls with <code>-funroll-loops</code> (or profile data); clang unrolls small loops at <code>-O2</code>. At -O2, gcc 16 actually <b>vectorises</b> this loop instead: step 4.'],
        scene(api) {
          const st = api.st, T = timers(api);
          let pc = 0, trips = 0, br = 0;
          const draw = () => {
            const B = bodyOf(st.k), n = B.length, tw = Math.min(56, Math.floor(600 / Math.min(n, 10))), cols = Math.min(n, 10);
            let s = `<text class="h" x="20" y="24">LOOP BODY · ${n} instructions per trip · ${st.k} element${st.k > 1 ? 's' : ''} per trip</text>`;
            B.forEach(([t, kind], i) => { const x = 20 + (i % cols) * (tw + 6), y = 40 + Math.floor(i / cols) * 46, on = i === pc;
              s += `<rect class="bx ${on ? 'hi' : ''}" x="${x}" y="${y}" width="${tw}" height="38" rx="7" style="${kind === 'o' ? 'fill:color-mix(in srgb,var(--bad) 14%,var(--panel));stroke:var(--bad)' : ''}"/><text class="s mid" x="${x + tw / 2}" y="${y + 24}" style="fill:var(--ink);font-size:${tw < 50 ? 9.5 : 11}px">${t}</text>`; });
            const rows = Math.ceil(n / cols), yb = 40 + rows * 46;
            const lastX = 20 + ((n - 1) % cols) * (tw + 6) + tw / 2;
            s += `<path class="ed ${pc === n - 1 ? 'hi' : 'dash'}" d="M${lastX} ${yb - 6}V${yb + 8}H${20 + tw / 2}V${yb - 6}" marker-end="url(#${pc === n - 1 ? 'advAh' : 'advA'})"/><text class="s" x="${30 + tw}" y="${yb + 20}">jne .L2: branch back</text>`;
            const elems = Math.min(1024, trips * st.k);
            s += `<text class="m" x="20" y="${yb + 50}">live: ${elems} / 1024 elements · ${br} branches taken</text>`;
            const by = yb + 70, mx = 6144;
            [['instructions executed', execOf(st.k), mx, 'var(--accent)'], ['branches taken', 1024 / st.k, 1024, 'var(--bad)']].forEach(([l, v, m, c], i) => { const y = by + i * 40;
              s += `<text class="s" x="20" y="${y + 15}">${l}</text><rect x="190" y="${y}" width="${Math.max(3, v / m * 380)}" height="22" rx="5" fill="${c}"/><text class="m" x="${200 + v / m * 380}" y="${y + 16}">${Math.round(v)}</text>`; });
            api.svg(SVG(680, by + 90, s)); api.refresh();
          };
          const run = () => { T.clear(); pc = 0; trips = 0; br = 0; T.every(110, () => { const n = bodyOf(st.k).length; pc++; if (pc >= n) { pc = 0; trips++; br++; if (trips * st.k >= 1024) { trips = 0; br = 0; } } draw(); }); };
          const ks = [1, 2, 4, 8, 16];
          const o = ov(api, `<span class="slider">unroll × <input type="range" min="0" max="4" value="${ks.indexOf(st.k)}" data-k><b>${st.k}</b></span>`, () => {});
          const inp = o.querySelector('[data-k]'); inp.oninput = () => { st.k = ks[+inp.value]; inp.nextElementSibling.textContent = st.k; run(); if (st.k === 8) api.toast('×8: one branch per <b>8 elements</b>'); };
          run();
        },
        code: st => { const L = UNR(st.k); return { title: `gcc -O1 with #pragma GCC unroll ${st.k} (real)`, lines: [src('int sum(const int *a) {'), src('  int s = 0;'), src(`#pragma GCC unroll ${st.k}`), src('  for (int i = 0; i < 1024; i++) s += a[i];'), src('  return s;'), src('}'), '', ...L.map(asm)], hl: L.map((l, i) => /add\s+eax|jne/.test(l) ? i + 7 : -1).filter(i => i >= 0) }; },
        panel: st => ({ title: 'Unroll × ' + st.k, rows: [{ k: 'Body size', v: bodyOf(st.k).length + ' instructions' }, { k: 'Trips for 1024 elements', v: 1024 / st.k }, { k: 'Instructions executed', v: Math.round(execOf(st.k)), hl: true }, { k: 'Overhead share', v: Math.round(3 / bodyOf(st.k).length * 100) + '%' }], foot: 'Assembly is real gcc output. Notice ×1 also has two extra <code>mov</code>s that disappear once unrolled.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Loop interchange', tag: 'Play',
        body: `<p>C stores a 2-D array <b>row by row</b>. The cache fetches whole <b>lines</b> (64 bytes = 16 ints), so walking along a row uses every int it fetched, while walking down a column uses one int per line and throws the rest away. Swapping the two loops, <b>loop interchange</b>, fixes it.</p>
               <p>Run both orders through a tiny cache. (Refresher: <a href="../computer/index.html#/cache">Caches</a>.)</p>`,
        note: ['Real numbers', 'Summing a 4096 × 4096 int array on this machine, gcc -O1: row order <b>5.4 ms</b>, column order <b>240 ms</b>, 44× slower. With <code>-O3</code>, gcc reports "loops interchanged in loop nest" and the column version drops to <b>4.5 ms</b>.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const R = st.cs || [], cur = R[st.ci], seen = R.slice(0, st.ci + 1);
            const miss = seen.filter(x => !x.hit).length, hit = seen.length - miss;
            let s = `<text class="h" x="20" y="22">int a[8][8] · order: ${st.ord === 'row' ? 'for i, for j (rows)' : 'for j, for i (columns)'}</text>`;
            const cs = 34;
            const lines = cur ? cur.lines : [];
            for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) { const x = 20 + j * cs, y = 36 + i * cs, line = Math.floor((i * GN + j) / LINE), inC = lines.includes(line), now = cur && cur.i === i && cur.j === j;
              const done = seen.some(v => v.i === i && v.j === j);
              s += `<rect x="${x}" y="${y}" width="${cs - 3}" height="${cs - 3}" rx="4" fill="${now ? (cur.hit ? 'var(--accent)' : 'var(--bad)') : inC ? 'var(--on-soft)' : 'var(--panel)'}" stroke="${inC ? 'var(--on)' : 'var(--line)'}" stroke-width="${inC ? 2 : 1}"/>`;
              if (done && !now) s += `<circle cx="${x + cs / 2 - 1.5}" cy="${y + cs / 2 - 1.5}" r="3" fill="var(--ink3)"/>`; }
            for (let i = 0; i < GN; i++) for (let h = 1; h < 2; h++) s += `<path d="M${20 + h * LINE * cs - 1.5} ${36 + i * cs}v${cs - 3}" stroke="var(--ink)" stroke-width="2.5"/>`;
            s += `<text class="s" x="20" y="${36 + GN * cs + 16}">thick bar = cache-line boundary (4 ints per line here)</text>`;
            // cache
            const cx = 330;
            s += `<text class="h" x="${cx}" y="22">CACHE: ${CAP} LINES (LRU)</text>`;
            for (let k = 0; k < CAP; k++) { const l = lines[k], y = 36 + k * 44;
              s += `<rect class="bx ${l != null ? 'hi' : 'ghost'}" x="${cx}" y="${y}" width="330" height="36" rx="8"/>`;
              if (l != null) { const r = Math.floor(l * LINE / GN), c0 = (l * LINE) % GN; s += `<text class="m" x="${cx + 12}" y="${y + 23}">line ${l}: a[${r}][${c0}..${c0 + LINE - 1}]</text>`; } }
            const y0 = 36 + CAP * 44 + 18;
            s += `<text class="b" x="${cx}" y="${y0 + 10}" style="fill:var(--accent)">hits ${hit}</text><text class="b" x="${cx + 110}" y="${y0 + 10}" style="fill:var(--bad)">misses ${miss}</text><text class="m" x="${cx}" y="${y0 + 36}">${seen.length}/64 accesses${seen.length === 64 ? ` · miss rate ${Math.round(miss / 64 * 100)}%` : ''}</text>`;
            api.svg(SVG(680, 36 + GN * cs + 30, s)); api.refresh();
          };
          const play = ord => { T.clear(); st.ord = ord; st.cs = cacheRun(ord); st.ci = -1; T.every(90, () => { if (st.ci >= 63) { T.clear(); api.toast(ord === 'row' ? 'Rows: <b>1 miss per line</b>, 3 free hits' : 'Columns: <b>every access misses</b>'); return; } st.ci++; draw(); }); };
          ov(api, `<button class="sbtn pri" data-a="row">▶ Row order (i, j)</button><button class="sbtn pri" data-a="col">▶ Column order (j, i)</button>`, a => play(a));
          if (!st.cs) st.cs = cacheRun(st.ord);
          draw();
        },
        code: st => ({ title: 'Interchange: same result, different order', lines: [src('// column order: stride of 8 ints between accesses'), src('for (int j = 0; j < 8; j++)'), src('  for (int i = 0; i < 8; i++)'), src('    s += a[i][j];'), '', src('// after interchange: stride 1, uses whole lines'), src('for (int i = 0; i < 8; i++)'), src('  for (int j = 0; j < 8; j++)'), src('    s += a[i][j];'), '', sh('$ gcc -O3 -fopt-info-loop-optimized -c inter.c'), esc('inter.c:13:23: optimized: loops interchanged in loop nest')], hl: st.ord === 'row' ? [6, 7, 8] : [1, 2, 3] }),
        panel: st => { const R = cacheRun('row'), C = cacheRun('col'), m = r => r.filter(x => !x.hit).length; return { title: 'Misses for 64 accesses', rows: [{ k: 'Row order', v: m(R), hl: st.ord === 'row' }, { k: 'Column order', v: m(C), hl: st.ord === 'col' }, { k: 'Legal to swap?', v: 'yes: no dependence between iterations' }], foot: 'A scaled-down model: real L1 lines hold 16 ints and real caches are much bigger, but the effect is the same.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Dependences decide', tag: 'Play',
        body: `<p>A transformation is only <b>legal</b> if it keeps every <b>dependence</b>: if iteration 5 reads what iteration 4 wrote, 4 must still run first. <b>Dependence analysis</b> finds these pairs and their <b>distance</b>. To run 8 iterations at once, no dependence may be shorter than 8.</p>
               <p>Try the statements, or type your own.</p>`,
        note: ['Distance is everything', 'These verdicts are real gcc 16 results with <code>-O3 -mavx2</code>: distance 2 gets 2-lane vectors, distance 4 gets 4, distance 8 gets the full 8. Reading <code>a[i+1]</code> is an <b>anti</b>-dependence: the vector load happens before the store, so it is safe.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let R, err = ''; try { R = depAnalyse(st.dsrc); } catch (e) { err = e.message; }
            let s = '';
            const n = 12, cw = 52, x0 = 22, y0 = 96;
            if (err) { s += `<text class="b mid" x="340" y="160" style="fill:var(--bad)">${esc(err)}</text>`; api.svg(SVG(680, 330, s)); st.dres = null; api.refresh(); return; }
            st.dres = R;
            const vf = R.vf;
            for (let g = 0; g < n; g += Math.max(vf, 1)) if (vf > 1) s += `<rect x="${x0 + g * cw - 4}" y="${y0 - 34}" width="${Math.min(vf, n - g) * cw - 2}" height="92" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-dasharray="5 4"/><text class="s" x="${x0 + g * cw}" y="${y0 - 40}" style="fill:var(--accent)">${vf}-lane vector</text>`;
            for (let i = 0; i < n; i++) { const x = x0 + i * cw;
              s += `<rect class="bx" x="${x}" y="${y0}" width="${cw - 8}" height="40" rx="8"/><text class="s mid" x="${x + cw / 2 - 4}" y="${y0 + 16}">i=${i}</text><text class="m mid" x="${x + cw / 2 - 4}" y="${y0 + 33}" style="font-size:11px">${R.W}[${i + R.w}]</text>`; }
            // dependence arcs
            R.deps.forEach(dp => { const d = Math.abs(dp.d), flow = dp.kind === 'flow';
              for (let i = 0; i + d < n; i++) { const a = flow ? i : i, b = i + d, xa = x0 + a * cw + cw / 2 - 4, xb = x0 + b * cw + cw / 2 - 4, h = 18 + d * 7, y = y0 + 40;
                const conflict = flow && vf > 1 ? Math.floor(a / vf) === Math.floor(b / vf) : flow;
                s += flow ? `<path class="ed ${conflict ? 'bad' : 'ac'}" d="M${xa} ${y + 2}C${xa} ${y + h + 20} ${xb} ${y + h + 20} ${xb} ${y + 4}" marker-end="url(#${conflict ? 'advAb' : 'advAa'})"/>` : `<path class="ed dash" d="M${xb} ${y0 - 2}C${xb} ${y0 - h - 6} ${xa} ${y0 - h - 6} ${xa} ${y0 - 4}" marker-end="url(#advA)" opacity=".7"/>`; } });
            const ok = R.vf > 1;
            const verdict = !R.deps.length ? 'no dependence between iterations: vectorise freely' : R.minD === Infinity ? 'only anti-dependences: still safe to vectorise' : R.minD === 1 ? 'distance 1: every iteration needs the previous one' : `shortest distance ${R.minD}: at most ${R.vf} lanes`;
            s += `<rect class="bx ${ok ? 'ac' : 'bad'}" x="20" y="262" width="640" height="56" rx="12"/><text class="b" x="36" y="286" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? `✓ vectorisable with ${R.vf} lanes` : '✗ cannot vectorise'}</text><text class="s" x="36" y="306" style="fill:var(--ink)">${esc(verdict)}</text>`;
            s += `<text class="s" x="20" y="22">red arrow = true (flow) dependence inside one vector: illegal · grey dashed = anti-dependence</text>`;
            api.svg(SVG(680, 330, s)); api.refresh();
          };
          const o = ov(api, `<input class="sinput" data-src value="${esc(st.dsrc)}" spellcheck="false" style="width:250px;font-size:16px">` + DPRE.slice(1).map(p => `<button class="sbtn" data-a="${esc(p)}" style="font:700 12px var(--mono);padding:6px 8px">${esc(p.replace('a[i] = ', '').replace(' + b[i]', ''))}</button>`).join('') + `<button class="sbtn" data-a="${DPRE[0]}" style="font:700 12px var(--mono);padding:6px 8px">b[i]+c[i]</button>`, a => { st.dsrc = a; inp.value = a; draw(); });
          const inp = o.querySelector('[data-src]'); inp.oninput = () => { st.dsrc = inp.value; draw(); };
          draw();
        },
        code: st => { const R = st.dres, key = st.dsrc.replace(/\s+/g, ' ').trim(), msg = GCCMSG[key]; return { title: 'gcc -O3 -mavx2 -fopt-info-vec', lines: [src('void f(int *restrict a, const int *restrict b,'), src('       const int *restrict c) {'), src('  for (int i = 8; i < 1000; i++)'), src(`    ${st.dsrc.trim()}${st.dsrc.trim().endsWith(';') ? '' : ';'}`), src('}'), '', msg ? `<span class="${msg.startsWith('opt') ? 'n' : 'k'}">f.c:3: ${esc(msg)}</span>` : `<span class="c"># predicted: ${R ? (R.vf > 1 ? R.vf + '-lane vectors' : 'not vectorised') : 'parse error'} (not a recorded gcc run)</span>`], hl: [3, 6] }; },
        panel: st => { const R = st.dres; return { title: 'Dependence report', rows: R ? [{ k: 'Writes', v: `${R.W}[i${R.w ? (R.w > 0 ? '+' : '') + R.w : ''}]` }, { k: 'Dependences', v: R.deps.length ? R.deps.map(d => `${d.kind} d=${d.d}`).join(', ') : 'none' }, { k: 'Max lanes', v: R.vf > 1 ? R.vf : 'scalar only', hl: true }] : [{ k: 'Error', v: 'see the stage' }], foot: 'Flow (true) dependence: a value written in iteration i is read in iteration i + d.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Auto-vectorization', tag: 'Play',
        body: `<p>When no dependence gets in the way, the compiler rewrites the loop to use <b>SIMD</b> (single instruction, multiple data) registers: one <code>paddd</code> adds 4 ints in a 128-bit <code>xmm</code> register, and with AVX2 one <code>vpaddd</code> adds 8 in a 256-bit <code>ymm</code> register. This is <b>auto-vectorization</b>.</p>
               <p>Pick a width and run <code>a[i] = b[i] + c[i]</code>.</p>`,
        note: ['Why -mavx2?', 'Plain x86-64 only guarantees SSE2, so gcc uses 4 lanes by default. <code>-mavx2</code> (or <code>-march=native</code>) promises an AVX2 CPU; the binary then crashes with "illegal instruction" on older machines. AVX-512 goes to 16 lanes.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const S = SIMD[st.simd], L = S.lanes, n = 16, cw = 38, x0 = 30;
            let s = '';
            const row = (y, name, f, done) => { s += `<text class="mb end" x="${x0 - 6}" y="${y + 22}">${name}</text>`; for (let i = 0; i < n; i++) { const x = x0 + i * cw, active = i >= st.sp && i < st.sp + L && st.sp < n, ok = done(i);
              s += `<rect class="bx ${active ? 'hi' : ok ? 'ac' : ''}" x="${x}" y="${y}" width="${cw - 4}" height="32" rx="6"/><text class="m mid" x="${x + cw / 2 - 2}" y="${y + 21}" style="font-size:12px">${ok || name !== 'a' ? f(i) : ''}</text>`; } };
            row(36, 'b', i => i + 1, () => true);
            row(78, 'c', i => 10 * (i + 1), () => true);
            row(150, 'a', i => 11 * (i + 1), i => i < st.sp);
            if (st.sp < n) { const x = x0 + st.sp * cw; s += `<rect x="${x - 4}" y="30" width="${L * cw + 4}" height="160" rx="10" fill="none" stroke="var(--on)" stroke-width="3"/><text class="s" x="${x}" y="134" style="fill:var(--on)">${L === 1 ? 'add' : S === SIMD.sse ? 'paddd xmm' : 'vpaddd ymm'} · ${L} lane${L > 1 ? 's' : ''}</text>`; }
            const per = S.per * 1024 / L;
            s += `<text class="h" x="30" y="232">WHOLE LOOP, 1024 ELEMENTS</text>`;
            Object.entries(SIMD).forEach(([k, v], i) => { const y = 244 + i * 34, val = v.per * 1024 / v.lanes;
              s += `<text class="s" x="30" y="${y + 15}" style="${k === st.simd ? 'fill:var(--ink);font-weight:800' : ''}">${k === 'scalar' ? 'scalar' : k === 'sse' ? 'SSE2 ×4' : 'AVX2 ×8'}</text><rect x="120" y="${y}" width="${val / 6144 * 400}" height="22" rx="5" fill="${k === st.simd ? 'var(--accent)' : 'var(--line)'}"/><text class="m" x="${130 + val / 6144 * 400}" y="${y + 16}">${val} instructions</text>`; });
            api.svg(SVG(680, 352, s)); api.refresh();
          };
          const run = () => { T.clear(); st.sp = 0; draw(); T.every(st.simd === 'scalar' ? 260 : 650, () => { if (st.sp >= 16) { T.clear(); return; } st.sp += SIMD[st.simd].lanes; draw(); }); };
          ov(api, Object.keys(SIMD).map(k => `<button class="sbtn ${k === st.simd ? 'pri' : ''}" data-a="${k}">${k === 'scalar' ? 'Scalar' : k === 'sse' ? 'SSE2 · 4 lanes' : 'AVX2 · 8 lanes'}</button>`).join('') + `<button class="sbtn" data-a="go">▶ Run</button>`, (a, b, o) => { if (a !== 'go') { st.simd = a; o.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('pri', x.dataset.a === a)); } run(); });
          run();
        },
        code: st => { const S = SIMD[st.simd]; return { title: S.flag + ' (real)', lines: [src('void vadd(int *restrict a, const int *restrict b,'), src('          const int *restrict c) {'), src('  for (int i = 0; i < 1024; i++)'), src('    a[i] = b[i] + c[i];'), src('}'), '', ...S.asm.map(asm)], hl: [S.hl[0] + 6] }; },
        panel: st => { const S = SIMD[st.simd]; return { title: S.lanes === 1 ? 'Scalar' : S.lanes + ' lanes', rows: [{ k: 'Elements per trip', v: S.lanes }, { k: 'Trips', v: 1024 / S.lanes }, { k: 'Instructions executed', v: S.per * 1024 / S.lanes, hl: true }, { k: 'Why restrict?', v: 'promises a, b, c don\'t overlap' }], foot: 'Without <code>restrict</code>, gcc adds a run-time overlap check and keeps a scalar fallback loop. Real speed-ups are usually less than the lane count: memory bandwidth becomes the limit.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'The polyhedral model', tag: 'Deep dive',
        body: `<p>For loop nests with affine bounds and indices, each statement instance is an <b>integer point</b> in a polyhedron, and dependences are <b>vectors</b> between points. A <b>schedule</b> maps each point to a time. Interchange, <b>tiling</b> and skewing are just different schedules, and one is legal if every dependence still points forward in time.</p>
               <p>Choose a stencil and a schedule, then run it.</p>`,
        note: ['In real compilers', 'gcc\'s <b>Graphite</b> (<code>-floop-nest-optimize</code>), LLVM\'s <b>Polly</b> and MLIR\'s affine dialect all use this model, often via the <b>isl</b> integer-set library. Tiling is the big win for matrix code: each tile\'s data fits in cache.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const C = polyCheck(st), D = STENCIL[st.sten].deps, cs = 40, x0 = 60, y0 = 80;
            const done = new Set(), cur = new Set();
            C.steps.forEach((g, k) => g.forEach(p => { if (k < st.pt) done.add(p[0] + ',' + p[1]); if (k === st.pt) cur.add(p[0] + ',' + p[1]); }));
            let s = `<text class="s" x="${x0}" y="${y0 - 18}">j →</text><text class="s" x="20" y="${y0 + 14}">i ↓</text>`;
            if (st.sch === 'tile') for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) s += `<rect x="${x0 + b * 4 * cs - 6}" y="${y0 + a * 4 * cs - 6}" width="${4 * cs - 2}" height="${4 * cs - 2}" rx="10" fill="none" stroke="var(--accent)" stroke-dasharray="5 4"/>`;
            const badSet = new Set(C.bad.map(b => b.join(',')));
            for (let i = 0; i < PN; i++) for (let j = 0; j < PN; j++) {
              const x = x0 + j * cs + cs / 2 - 6, y = y0 + i * cs + cs / 2 - 6;
              D.forEach(([di, dj]) => { const si = i - di, sj = j - dj; if (si < 0 || sj < 0 || sj >= PN) return; const bad = badSet.has([si, sj, i, j].join(',')), sx = x0 + sj * cs + cs / 2 - 6, sy = y0 + si * cs + cs / 2 - 6;
                s += `<path d="M${sx + (x - sx) * 0.28} ${sy + (y - sy) * 0.28}L${sx + (x - sx) * 0.72} ${sy + (y - sy) * 0.72}" stroke="${bad ? 'var(--bad)' : 'var(--ink3)'}" stroke-width="${bad ? 2.5 : 1.3}" marker-end="url(#${bad ? 'advAb' : 'advA'})"/>`; });
            }
            for (let i = 0; i < PN; i++) for (let j = 0; j < PN; j++) { const k = i + ',' + j, x = x0 + j * cs + cs / 2 - 6, y = y0 + i * cs + cs / 2 - 6;
              s += `<circle cx="${x}" cy="${y}" r="${cur.has(k) ? 10 : 8}" fill="${cur.has(k) ? 'var(--on)' : done.has(k) ? 'var(--accent)' : 'var(--panel)'}" stroke="${done.has(k) || cur.has(k) ? 'none' : 'var(--ink3)'}" stroke-width="1.5"/>`; }
            const ok = !C.bad.length, X = 400;
            s += `<rect class="bx ${ok ? 'ac' : 'bad'}" x="${X}" y="76" width="264" height="70" rx="12"/><text class="b" x="${X + 14}" y="102" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? '✓ legal schedule' : `✗ illegal: ${C.bad.length} broken`}</text><text class="s" x="${X + 14}" y="126" style="fill:var(--ink)">${ok ? 'every arrow points forward in time' : 'red arrows run backwards in time'}</text>`;
            s += `<text class="h" x="${X}" y="176">TIME STEPS</text><text class="b" x="${X}" y="204">${C.steps.length}${SCHED[st.sch].par ? ' (points on a diagonal run in parallel)' : ''}</text>`.replace('(points on a diagonal run in parallel)', '');
            if (SCHED[st.sch].par) s += `<text class="s" x="${X}" y="224">each anti-diagonal runs in parallel</text>`;
            s += `<text class="h" x="${X}" y="256">DEPENDENCE VECTORS</text><text class="m" x="${X}" y="280">${D.map(d => `(${d[0]}, ${d[1]})`).join('  ')}</text>`;
            s += `<text class="s" x="${X}" y="310">step ${Math.max(0, Math.min(st.pt + 1, C.steps.length))} / ${C.steps.length}</text>`;
            api.svg(SVG(680, y0 + PN * cs + 60, s)); api.refresh();
          };
          const play = () => { T.clear(); st.pt = -1; const n = polyCheck(st).steps.length; T.every(n > 20 ? 70 : 280, () => { if (st.pt >= n - 1) { T.clear(); return; } st.pt++; draw(); }); };
          const ctlA = () => `<button class="sbtn ${st.sten === 'A' ? 'pri' : ''}" data-a="sA">a[i][j] = a[i-1][j] + a[i][j-1]</button><button class="sbtn ${st.sten === 'B' ? 'pri' : ''}" data-a="sB">a[i][j] = a[i-1][j+1] + 1</button>`;
          const ctl = () => Object.entries(SCHED).map(([k, v]) => `<button class="sbtn ${st.sch === k ? 'pri' : ''}" data-a="${k}">${v.n}</button>`).join('');
          const after = () => { const C = polyCheck(st); if (C.bad.length) api.toast('This schedule would <b>read a value before it is written</b>'); play(); };
          const oa = ov2(api, ctlA(), a => { st.sten = a[1]; oa.innerHTML = ctlA(); after(); }, 'top');
          const o = ov(api, ctl(), a => { st.sch = a; o.innerHTML = ctl(); after(); });
          st.pt = -1; draw(); play();
        },
        code: st => { const S = SCHED[st.sch]; return { title: 'Schedule: ' + S.n, lines: [src('// statement S(i, j):'), src('//   ' + STENCIL[st.sten].c), '<span class="c">// domain:   { S[i,j] : 0 &lt;= i, j &lt; 8 }</span>', `<span class="c">// schedule: ${esc(S.isl)}</span>`, '', ...S.loops.map(src)], hl: [3] }; },
        panel: st => { const C = polyCheck(st); return { title: SCHED[st.sch].n, rows: [{ k: 'Points (instances)', v: PN * PN }, { k: 'Time steps', v: C.steps.length, hl: SCHED[st.sch].par }, { k: 'Broken dependences', v: C.bad.length, hl: C.bad.length > 0 }], foot: 'Try stencil 2 with interchange or tiling: the (1, −1) dependence breaks. Real tools would <b>skew</b> first to make tiling legal.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Unrolling cuts loop overhead, interchange and tiling fix the memory access pattern, dependence analysis says what is legal, and auto-vectorization runs several iterations in SIMD lanes. Next: optimising <b>across files</b> and with <b>profiles</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why is <code>for j { for i { s += a[i][j]; } }</code> slow in C?', o: ['It does more additions', 'Each access lands on a different cache line', 'j is a slow variable', 'It cannot be compiled'], a: 1, why: 'C arrays are row-major; walking a column jumps a whole row each step, wasting most of each line.' },
          { q: '<code>a[i] = a[i-1] + b[i]</code> cannot be vectorised because…', o: ['b is read-only', 'each iteration needs the result of the previous one (distance 1)', 'it uses addition', 'the loop is too short'], a: 1, why: 'A flow dependence of distance 1 means no two iterations can run at once.' },
          { q: 'With AVX2, one <code>vpaddd</code> on 32-bit ints adds…', o: ['1 pair', '4 pairs', '8 pairs', '32 pairs'], a: 2, why: '256 bits ÷ 32 bits = 8 lanes.' },
        ],
        scene(api) {
          let s = '';
          for (let i = 0; i < 8; i++) s += `<rect x="${60 + i * 70}" y="60" width="60" height="44" rx="8" fill="${COL[0]}" opacity=".85"/><text class="mb mid w" x="${90 + i * 70}" y="88">b${i}</text><rect x="${60 + i * 70}" y="120" width="60" height="44" rx="8" fill="${COL[1]}" opacity=".85"/><text class="mb mid w" x="${90 + i * 70}" y="148">c${i}</text><rect x="${60 + i * 70}" y="196" width="60" height="44" rx="8" fill="${COL[2]}" opacity=".85"/><text class="mb mid w" x="${90 + i * 70}" y="224">a${i}</text>`;
          s += `<text class="mb mid" x="340" y="186">vpaddd ymm: 8 adds, 1 instruction</text>`;
          api.svg(SVG(680, 270, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Unrolling', sub: 'fewer branches', v: '×k body' }, { k: 'Interchange', sub: 'stride-1 access', v: '44× here' }, { k: 'Dependences', sub: 'distance d', v: '≤ d lanes' }, { k: 'SIMD', sub: 'xmm / ymm', v: '4 / 8 ints' }, { k: 'Polyhedral', sub: 'schedules', v: 'tile, skew' }], foot: 'Next up: <b>LTO &amp; profile-guided optimization</b>.' }),
      },
    ],
  });
})();
