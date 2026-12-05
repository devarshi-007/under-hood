// AI Engineering · Lesson 6 · Training in Practice
(() => {
  // shared AI-course helpers (guarded: every ai lesson carries a copy, load order is not guaranteed)
  window.AIFND = window.AIFND || (() => {
    const css = document.createElement('style');
    css.textContent = `#stage svg.scene{touch-action:none}
      svg .ak-t{fill:var(--ink);font:600 12px var(--sans)} svg .ak-b{fill:var(--ink);font:800 14px var(--sans)} svg .ak-h{fill:var(--ink);font:800 18px var(--sans)}
      svg .ak-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ak-m{fill:var(--ink);font:700 12px var(--mono)} svg .ak-w{fill:#fff;font:700 12px var(--mono)}
      svg .ak-fr{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ak-fr2{fill:var(--panel2);stroke:var(--line);stroke-width:1.5}
      svg .ak-gl{stroke:var(--line);stroke-width:1} svg .ak-ax{stroke:var(--ink3);stroke-width:1.5}
      svg .ak-c0{fill:var(--accent);stroke:var(--panel);stroke-width:1.5} svg .ak-c1{fill:var(--on);stroke:var(--panel);stroke-width:1.5}
      svg .ak-ln{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
      svg .ak-ln.acc{stroke:var(--accent)} svg .ak-ln.on{stroke:var(--on)} svg .ak-ln.bad{stroke:var(--bad)} svg .ak-ln.thin{stroke-width:1.5} svg .ak-ln.dash{stroke-dasharray:6 5}
      svg .ak-res{stroke:var(--bad);stroke-width:1.5;stroke-dasharray:3 3}
      svg .ak-hd{fill:var(--panel);stroke:var(--ink);stroke-width:2.5;cursor:grab} svg .ak-hd:hover{fill:var(--on)}
      svg .ak-ring{fill:none;stroke:var(--bad);stroke-width:2.5}
      svg [data-id]{cursor:pointer}`;
    document.head.appendChild(css);
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
    const frame = (x, y, w, h, xr, yr) => ({ x, y, w, h, xr, yr,
      X: v => x + (v - xr[0]) / (xr[1] - xr[0]) * w, Y: v => y + h - (v - yr[0]) / (yr[1] - yr[0]) * h,
      ix: p => xr[0] + (p - x) / w * (xr[1] - xr[0]), iy: p => yr[0] + (y + h - p) / h * (yr[1] - yr[0]) });
    function axes(F, o = {}) {
      let s = `<rect class="ak-fr" x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="6"/>`;
      (o.xt || []).forEach(v => s += `<line class="ak-gl" x1="${F.X(v)}" x2="${F.X(v)}" y1="${F.y}" y2="${F.y + F.h}"/><text class="ak-s" x="${F.X(v)}" y="${F.y + F.h + 15}" text-anchor="middle">${(o.fx || String)(v)}</text>`);
      (o.yt || []).forEach(v => s += `<line class="ak-gl" x1="${F.x}" x2="${F.x + F.w}" y1="${F.Y(v)}" y2="${F.Y(v)}"/><text class="ak-s" x="${F.x - 6}" y="${F.Y(v) + 4}" text-anchor="end">${(o.fy || String)(v)}</text>`);
      if (o.xl) s += `<text class="ak-s" x="${F.x + F.w}" y="${F.y + F.h + 30}" text-anchor="end">${o.xl}</text>`;
      if (o.yl) s += `<text class="ak-s" x="${F.x}" y="${F.y - 8}">${o.yl}</text>`;
      return s;
    }
    const pt = (api, e) => { const svg = api.stage.querySelector('svg'); const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    function drag(api, o) {
      let on = false;
      api.stage.addEventListener('pointerdown', e => { if (!api.stage.querySelector('svg')) return; if (o.down(pt(api, e), e)) { on = true; try { api.stage.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); } });
      api.stage.addEventListener('pointermove', e => { if (on && o.move) o.move(pt(api, e), e); });
      const end = () => { if (on) { on = false; o.up && o.up(); } };
      api.stage.addEventListener('pointerup', end); api.stage.addEventListener('pointercancel', end);
    }
    const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
    const mix = p => `color-mix(in srgb,var(--on) ${Math.round(Math.max(0, Math.min(1, p)) * 100)}%,var(--accent))`;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return { SVG, frame, axes, pt, drag, rng, gauss, mix, clamp, esc };
  })();
  const K = window.AIFND, { SVG, esc } = K;

  const f3 = v => v.toFixed(3);

  // ---------- noisy 1-D dataset, Legendre polynomial features ----------
  const leg = (x, D) => { const P = [1, x]; for (let n = 1; n < D; n++) P.push(((2 * n + 1) * x * P[n] - n * P[n - 1]) / (n + 1)); return P.slice(0, D + 1); };
  const truth = x => Math.sin(2.5 * x) * 0.8 + 0.3 * x;
  const R0 = K.rng(4), TR = [], VA = [];
  for (let i = 0; i < 12; i++) { const x = -0.95 + 1.9 * i / 11 + (R0() - 0.5) * 0.08; TR.push([x, truth(x) + K.gauss(R0) * 0.25]); }
  for (let i = 0; i < 40; i++) { const x = -1 + 2 * R0(); VA.push([x, truth(x) + K.gauss(R0) * 0.25]); }
  function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / r[i]); }
  const fitPoly = (D, lam) => { const P = TR.map(([x]) => leg(x, D)), A = Array.from({ length: D + 1 }, (_, i) => Array.from({ length: D + 1 }, (_, j) => P.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? lam + 1e-9 : 0)));
    return solve(A, Array.from({ length: D + 1 }, (_, i) => P.reduce((s, r, k) => s + r[i] * TR[k][1], 0))); };
  const pv = (w, x) => leg(x, w.length - 1).reduce((s, p, k) => s + p * w[k], 0);
  const err = (w, d) => d.reduce((a, [x, y]) => a + (pv(w, x) - y) ** 2, 0) / d.length;
  const DEG = Array.from({ length: 11 }, (_, i) => { const w = fitPoly(i + 1, 0); return { tr: err(w, TR), va: err(w, VA) }; });
  const curvePath = (F, w, lo = -1, hi = 1) => { let d = ''; for (let x = lo; x <= hi + 1e-9; x += 0.01) d += (d ? 'L' : 'M') + F.X(x).toFixed(1) + ' ' + F.Y(K.clamp(pv(w, x), F.yr[0] - 0.5, F.yr[1] + 0.5)).toFixed(1); return d; };
  const truthPath = F => { let d = ''; for (let x = -1; x <= 1.001; x += 0.02) d += (d ? 'L' : 'M') + F.X(x).toFixed(1) + ' ' + F.Y(truth(x)).toFixed(1); return d; };
  function dataPlot(F, w, id) {
    let s = K.axes(F, { xt: [-1, 0, 1], yt: [-1, 0, 1] }) + `<clipPath id="trn-c${id}"><rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}"/></clipPath>`;
    s += `<path d="${truthPath(F)}" style="fill:none;stroke:var(--ink3);stroke-width:2;stroke-dasharray:5 5"/>`;
    VA.forEach(([x, y]) => s += `<circle cx="${F.X(x)}" cy="${F.Y(y)}" r="4.5" style="fill:none;stroke:var(--accent);stroke-width:2"/>`);
    s += `<path d="${curvePath(F, w)}" clip-path="url(#trn-c${id})" style="fill:none;stroke:var(--ink);stroke-width:3"/>`;
    TR.forEach(([x, y]) => s += `<circle class="ak-c1" cx="${F.X(x)}" cy="${F.Y(y)}" r="6.5"/>`);
    return s; }
  const legend = (x, y) => `<circle class="ak-c1" cx="${x}" cy="${y}" r="5"/><text class="ak-s" x="${x + 10}" y="${y + 4}">train (12)</text><circle cx="${x + 100}" cy="${y}" r="4.5" style="fill:none;stroke:var(--accent);stroke-width:2"/><text class="ak-s" x="${x + 110}" y="${y + 4}">validation (40)</text><line x1="${x + 230}" x2="${x + 250}" y1="${y}" y2="${y}" style="stroke:var(--ink3);stroke-width:2;stroke-dasharray:5 5"/><text class="ak-s" x="${x + 256}" y="${y + 4}">truth</text>`;

  // ---------- SGD race on linear regression ----------
  const R1 = K.rng(9), LX = [], LY = [];
  for (let i = 0; i < 200; i++) { const x = R1() * 2 - 1; LX.push(x); LY.push(2 * x + 1 + K.gauss(R1) * 0.5); }
  const lmse = (w, b) => LX.reduce((a, x, i) => a + (w * x + b - LY[i]) ** 2, 0) / 200;
  const RACE = [200, 16, 1].map((B, k) => { const r = K.rng(30 + k), path = [{ n: 0, w: -0.5, b: -1.5 }]; let w = -0.5, b = -1.5, n = 0;
    while (n < 600) { const idx = Array.from({ length: B }, () => Math.floor(r() * 200)); let gw = 0, gb = 0; idx.forEach(i => { const e = w * LX[i] + b - LY[i]; gw += 2 * e * LX[i] / B; gb += 2 * e / B; }); w -= 0.25 * gw; b -= 0.25 * gb; n += B; path.push({ n, w, b }); }
    return { B, path }; });
  const RCOL = ['var(--ink)', 'var(--accent)', 'var(--on)'];
  const LMAXL = Math.log(lmse(-1, -2) + 1);
  const contour = F => { let s = ''; const C = 36, cw = F.w / C, ch = F.h / C;
    for (let i = 0; i < C; i++) for (let j = 0; j < C; j++) { const t = Math.log(lmse(F.ix(F.x + (i + .5) * cw), F.iy(F.y + (j + .5) * ch)) + 1) / LMAXL, band = Math.floor(Math.sqrt(t) * 12) / 12;
      s += `<rect x="${(F.x + i * cw).toFixed(1)}" y="${(F.y + j * ch).toFixed(1)}" width="${(cw + .6).toFixed(1)}" height="${(ch + .6).toFixed(1)}" style="fill:color-mix(in srgb,var(--accent) ${Math.round((1 - band) * 85)}%,var(--panel))"/>`; }
    return s + `<text x="${F.X(2)}" y="${F.Y(1) + 6}" text-anchor="middle" style="font:800 18px var(--sans);fill:var(--on)">★</text>`; };

  // ---------- LR schedules on a noisy bowl ----------
  const STEPS = 120, PEAK = 0.3;
  const SCHED = { constant: t => PEAK, step: t => PEAK * (t < 60 ? 1 : t < 90 ? 0.1 : 0.01), cosine: t => PEAK * 0.5 * (1 + Math.cos(Math.PI * t / STEPS)), 'warmup + cosine': t => t < 12 ? PEAK * (t + 1) / 12 : PEAK * 0.5 * (1 + Math.cos(Math.PI * (t - 12) / (STEPS - 12))) };
  const SRUN = Object.fromEntries(Object.entries(SCHED).map(([k, f]) => { const r = K.rng(77); let w = 5; const ws = [w], ls = [w * w / 2]; for (let t = 0; t < STEPS; t++) { w -= f(t) * (w + K.gauss(r) * 2); ws.push(w); ls.push(w * w / 2); } const sm = ls.map((_, i) => { const a = ls.slice(Math.max(0, i - 9), i + 1); return a.reduce((x, y) => x + y, 0) / a.length; }); return [k, { ws, ls, sm }]; }));
  const tail = ls => ls.slice(-20).reduce((a, b) => a + b, 0) / 20;

  // ---------- early stopping: Adam on degree-11 features ----------
  const esInit = () => ({ w: Array(12).fill(0), m: Array(12).fill(0), v: Array(12).fill(0), t: 0, tr: [], va: [], best: { va: 1e9, t: 0, w: null } });
  function esStep(E) { const g = Array(12).fill(0); TR.forEach(([x, y]) => { const P = leg(x, 11), e = P.reduce((s, p, k) => s + p * E.w[k], 0) - y; P.forEach((p, k) => g[k] += 2 * e * p / TR.length); });
    E.t++; for (let k = 0; k < 12; k++) { E.m[k] = 0.9 * E.m[k] + 0.1 * g[k]; E.v[k] = 0.999 * E.v[k] + 0.001 * g[k] ** 2; E.w[k] -= 0.01 * (E.m[k] / (1 - 0.9 ** E.t)) / (Math.sqrt(E.v[k] / (1 - 0.999 ** E.t)) + 1e-8); }
    const tr = err(E.w, TR), va = err(E.w, VA); E.tr.push(tr); E.va.push(va); if (va < E.best.va) E.best = { va, t: E.t, w: E.w.slice() }; }

  // ---------- training loop demo ----------
  const LOOP = [['batch', 'load a batch', 3], ['forward', 'forward pass', 5], ['loss', 'compute loss', 6], ['zero', 'clear old grads', 7], ['backward', 'backward pass', 8], ['step', 'update weights', 9]];

  Course.register({
    id: 'training',
    state: () => ({ deg: 3, n: 0, sched: 'cosine', st: 0, lam: 0.0001, drop: 0.5, dmode: 'train', mask: [], es: esInit(), restored: false, li: 0, ep: 0, bi: 0, gpu: false, lw: 0, lb: 0, llog: [] }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Underfit, overfit, just right', tag: 'Play',
        body: `<p>A model that's too simple <b>underfits</b>: it misses the pattern. One that's too flexible <b>overfits</b>: it memorises the noise in the training points and fails on new ones.</p>
               <p>Slide the polynomial degree (model flexibility). Watch the training error keep falling while the <b>validation</b> error turns back up.</p>`,
        note: ['The real goal', 'We never care about training error for its own sake. We care about <b>generalisation</b>: doing well on data the model hasn\'t seen. That\'s why the validation set exists.'],
        scene(api) {
          const st = api.st;
          const F = K.frame(50, 40, 330, 290, [-1.05, 1.05], [-1.6, 1.6]), C = K.frame(440, 40, 210, 200, [1, 11], [0, 0.6]);
          const draw = () => {
            const w = fitPoly(st.deg, 0), D = DEG[st.deg - 1];
            let s = dataPlot(F, w, 1) + legend(50, 360);
            s += `<text class="ak-s" x="${C.x}" y="${C.y - 10}">ERROR vs DEGREE</text>` + K.axes(C, { xt: [1, 3, 5, 7, 9, 11], yt: [0, 0.3, 0.6] });
            const pl = k => DEG.map((d, i) => `${C.X(i + 1)},${C.Y(Math.min(0.62, d[k]))}`).join(' ');
            s += `<polyline points="${pl('tr')}" style="fill:none;stroke:var(--on);stroke-width:2.5"/><polyline points="${pl('va')}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
            s += `<line x1="${C.X(st.deg)}" x2="${C.X(st.deg)}" y1="${C.y}" y2="${C.y + C.h}" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/>`;
            s += `<text class="ak-s" x="${C.x}" y="${C.y + C.h + 30}">degree →</text><text class="ak-s" x="${C.x + C.w}" y="${C.y + C.h + 30}" text-anchor="end"><tspan style="fill:var(--on)">train</tspan> · <tspan style="fill:var(--accent)">validation</tspan></text>`;
            const verdict = st.deg <= 2 ? ['UNDERFIT', 'var(--bad)'] : st.deg >= 8 ? ['OVERFIT', 'var(--bad)'] : ['JUST RIGHT', 'var(--accent)'];
            s += `<text class="ak-h" x="${C.x}" y="${C.y + C.h + 66}" style="fill:${verdict[1]}">${verdict[0]}</text><text class="ak-s" x="${C.x}" y="${C.y + C.h + 86}">train ${f3(D.tr)} · val ${f3(D.va)}</text>`;
            api.svg(SVG(680, 380, s));
          };
          let told = false;
          const o = api.overlay(`<span class="slider">degree <input type="range" min="1" max="11" value="${st.deg}" id="trn-d"><b>${st.deg}</b></span><button class="sbtn" data-d="1">1</button><button class="sbtn" data-d="5">5</button><button class="sbtn" data-d="11">11</button>`, 'bottom');
          const d = o.querySelector('#trn-d');
          const set = v => { st.deg = v; d.value = v; d.nextElementSibling.textContent = v; draw(); api.refresh(); if (v === 11 && !told) { told = true; api.toast('Degree 11 threads all 12 training points, and <b>fails</b> on new ones'); } };
          d.oninput = () => set(+d.value);
          o.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) set(+b.dataset.d); });
          draw();
        },
        code: st => ({ title: 'Fitting a polynomial', lines: ['<span class="k">import</span> numpy <span class="k">as</span> np', `deg = <span class="n">${st.deg}</span>`, 'coef = np.polyfit(x_train, y_train, deg)', 'p = np.poly1d(coef)', '', 'train_mse = np.mean((p(x_train) - y_train)**<span class="n">2</span>)', 'val_mse   = np.mean((p(x_val)   - y_val)**<span class="n">2</span>)', `<span class="c"># ${f3(DEG[st.deg - 1].tr)} vs ${f3(DEG[st.deg - 1].va)}</span>`], hl: [5, 6] }),
        panel: st => ({ title: 'Degree ' + st.deg, rows: [{ k: 'Parameters', v: st.deg + 1 }, { k: 'Train error', v: f3(DEG[st.deg - 1].tr) }, { k: 'Validation error', v: f3(DEG[st.deg - 1].va), hl: true }, { k: 'Best degree', sub: 'lowest val error', v: DEG.reduce((m, d, i) => d.va < DEG[m].va ? i : m, 0) + 1 }], foot: 'The noise in the data has error ≈ 0.06. Going below that on training data means memorising noise.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Mini-batches and SGD', tag: 'Play',
        body: `<p>Computing the gradient on <b>all</b> the data for every step is slow with millions of examples. Instead, estimate it from a small random <b>mini-batch</b>. That's <b>stochastic gradient descent</b> (SGD): noisier steps, but far more of them for the same work.</p>
               <p>Race three batch sizes, all processing the same 600 examples.</p>`,
        note: ['In practice', 'GPUs process a whole batch in parallel, so the sweet spot is usually a mid-size batch (tens to thousands). The noise even helps a little: it can shake the model out of poor spots.'],
        scene(api) {
          const st = api.st; let raf = null;
          const F = K.frame(60, 40, 300, 300, [-1, 4], [-2, 3]);
          const draw = () => {
            let s = contour(F) + `<rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="4" style="fill:none;stroke:var(--line);stroke-width:1.5"/><text class="ak-s" x="${F.x + F.w}" y="${F.y + F.h + 16}" text-anchor="end">slope w →</text><text class="ak-s" x="${F.x}" y="${F.y - 8}">intercept b ↑</text>`;
            RACE.forEach((R, k) => { const P = R.path.filter(p => p.n <= st.n); s += `<polyline points="${P.map(p => F.X(p.w).toFixed(1) + ',' + F.Y(p.b).toFixed(1)).join(' ')}" style="fill:none;stroke:${RCOL[k]};stroke-width:${k === 2 ? 1.3 : 2.5};stroke-opacity:${k === 2 ? 0.8 : 1}"/>`;
              const q = P[P.length - 1]; s += `<circle cx="${F.X(q.w)}" cy="${F.Y(q.b)}" r="7" style="fill:${RCOL[k]};stroke:var(--panel);stroke-width:2"/>`; });
            RACE.forEach((R, k) => { const P = R.path.filter(p => p.n <= st.n), q = P[P.length - 1], y = 60 + k * 86;
              s += `<rect class="ak-fr" x="400" y="${y}" width="250" height="74" rx="10" style="stroke:${RCOL[k]};stroke-width:2"/><text class="ak-b" x="414" y="${y + 24}" style="fill:${RCOL[k]}">${R.B === 200 ? 'Full batch (200)' : R.B === 1 ? 'Batch size 1' : 'Mini-batch 16'}</text>`;
              s += `<text class="ak-s" x="414" y="${y + 44}">${P.length - 1} steps so far</text><text class="ak-s" x="414" y="${y + 62}">loss ${f3(lmse(q.w, q.b))}</text>`; });
            s += `<text class="ak-t" x="400" y="340">examples processed: <tspan style="font-weight:800">${st.n}</tspan> / 600  (${(st.n / 200).toFixed(1)} epochs)</text>`;
            api.svg(SVG(680, 380, s));
          };
          const run = () => { cancelAnimationFrame(raf); st.n = 0; const t0 = performance.now(); const fr = () => { st.n = Math.min(600, Math.round((performance.now() - t0) / 6000 * 600)); o.querySelector('#trn-n').value = st.n; draw(); api.refresh(); if (st.n < 600) raf = requestAnimationFrame(fr); else api.toast('Same work: the small batches got <b>much closer</b>'); }; fr(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="go">▶ Start the race</button><span class="slider">examples <input type="range" min="0" max="600" value="${st.n}" id="trn-n"></span>`, 'bottom');
          o.querySelector('[data-a=go]').onclick = run;
          const n = o.querySelector('#trn-n'); n.oninput = () => { cancelAnimationFrame(raf); st.n = +n.value; draw(); api.refresh(); };
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'One epoch of mini-batch SGD', lines: ['perm = np.random.permutation(N)', '<span class="k">for</span> i <span class="k">in</span> range(<span class="n">0</span>, N, B):', '    idx = perm[i:i+B]          <span class="c"># a mini-batch</span>', '    g = grad(w, X[idx], y[idx]) <span class="c"># noisy estimate</span>', '    w -= lr * g', '', '<span class="c"># steps per epoch = N / B</span>', '<span class="c"># B=200 → 1, B=16 → 13, B=1 → 200</span>'], hl: [2, 3, 4] }),
        panel: st => ({ title: 'After ' + st.n + ' examples', rows: RACE.map((R, k) => { const P = R.path.filter(p => p.n <= st.n), q = P[P.length - 1]; return { k: 'Batch ' + R.B, sub: (P.length - 1) + ' steps', v: f3(lmse(q.w, q.b)), hl: k === 1 }; }).concat([{ k: 'Best possible', v: f3(lmse(2, 1)) }]), foot: 'Batch size 1 is classic SGD. Its path is a drunkard\'s walk, but it heads the right way.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Learning-rate schedules', tag: 'Concept',
        body: `<p>Big steps early cover ground fast; small steps late let the model settle into the bottom instead of bouncing around it. So we change the learning rate over time with a <b>schedule</b>.</p>
               <p>Pick a schedule and run 120 noisy SGD steps. Compare where the loss ends up.</p>`,
        note: ['What LLMs use', 'Large language models are usually trained with a short linear <b>warmup</b> followed by a <b>cosine</b> decay. Warmup avoids wild early steps while the model\'s statistics are still settling.'],
        scene(api) {
          const st = api.st; let timer = null;
          const A = K.frame(60, 40, 330, 110, [0, STEPS], [0, PEAK * 1.1]), B = K.frame(60, 200, 330, 140, [0, STEPS], [-3, 1.3]);
          const draw = () => {
            const run = SRUN[st.sched], t = st.st;
            let s = `<text class="ak-s" x="${A.x}" y="${A.y - 10}">LEARNING RATE</text>` + K.axes(A, { yt: [0, 0.3] });
            Object.entries(SCHED).forEach(([k, f]) => { const pts = Array.from({ length: STEPS + 1 }, (_, i) => `${A.X(i).toFixed(1)},${A.Y(f(i)).toFixed(1)}`).join(' '); s += `<polyline points="${pts}" style="fill:none;stroke:${k === st.sched ? 'var(--accent)' : 'var(--ink3)'};stroke-width:${k === st.sched ? 3 : 1.2};stroke-opacity:${k === st.sched ? 1 : 0.45}"/>`; });
            s += `<circle cx="${A.X(t)}" cy="${A.Y(SCHED[st.sched](Math.min(t, STEPS - 1)))}" r="6" style="fill:var(--on);stroke:var(--ink);stroke-width:2"/>`;
            s += `<text class="ak-s" x="${B.x}" y="${B.y - 10}">LOSS, smoothed (log scale) · grey = constant lr</text>` + K.axes(B, { xt: [0, 30, 60, 90, 120], yt: [-2, 0], fy: v => '10' + (v < 0 ? '⁻²' : '⁰') }) + `<text class="ak-s" x="${B.x + B.w}" y="${B.y + B.h + 30}" text-anchor="end">step →</text>`;
            const lg = l => K.clamp(Math.log10(l + 1e-4), -3, 1.3);
            s += `<polyline points="${SRUN.constant.sm.map((l, i) => `${B.X(i).toFixed(1)},${B.Y(lg(l)).toFixed(1)}`).join(' ')}" style="fill:none;stroke:var(--ink3);stroke-width:1.2;stroke-opacity:.6"/>`;
            s += `<polyline points="${run.sm.slice(0, t + 1).map((l, i) => `${B.X(i).toFixed(1)},${B.Y(lg(l)).toFixed(1)}`).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2.5"/>`;
            // bowl with ball
            const bx = 530, by = 260, bw = 120;
            let bowl = ''; for (let x = -1; x <= 1.001; x += 0.05) bowl += (bowl ? 'L' : 'M') + (bx + x * bw).toFixed(1) + ' ' + (by - 130 * x * x).toFixed(1);
            s += `<path d="${bowl}" style="fill:none;stroke:var(--ink);stroke-width:3"/><text class="ak-s" x="${bx}" y="${by + 26}" text-anchor="middle">the loss bowl</text>`;
            const w = K.clamp(run.ws[t] / 5.5, -1, 1);
            s += `<circle cx="${bx + w * bw}" cy="${by - 130 * w * w - 10}" r="10" style="fill:var(--on);stroke:var(--ink);stroke-width:2.5"/>`;
            s += `<text class="ak-s" x="430" y="320">step ${t} · lr ${SCHED[st.sched](Math.min(t, STEPS - 1)).toFixed(3)}</text>`;
            if (t >= STEPS) s += `<text class="ak-b" x="430" y="345">final loss ≈ ${f3(tail(run.ls))}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const go = () => { stop(); st.st = 0; timer = setInterval(() => { st.st++; draw(); api.refresh(); if (st.st >= STEPS) { stop(); const c = tail(SRUN.constant.ls), m = tail(SRUN[st.sched].ls); api.toast(st.sched === 'constant' ? 'Constant lr: still <b>bouncing</b> around the bottom' : `Ended <b>${Math.max(1, Math.round(c / m))}×</b> lower than constant lr`); } }, 40); };
          const o = api.overlay(Object.keys(SCHED).map(k => `<button class="sbtn ${st.sched === k ? 'pri' : ''}" data-s="${k}">${k}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; st.sched = b.dataset.s; o.querySelectorAll('[data-s]').forEach(z => z.classList.toggle('pri', z === b)); go(); });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Schedules in PyTorch', lines: ['opt = torch.optim.SGD(model.parameters(), lr=<span class="n">0.3</span>)', ...{ constant: ['<span class="c"># no scheduler</span>'], step: ['sched = MultiStepLR(opt, milestones=[<span class="n">60</span>, <span class="n">90</span>],', '                    gamma=<span class="n">0.1</span>)'], cosine: ['sched = CosineAnnealingLR(opt, T_max=<span class="n">120</span>)'], 'warmup + cosine': ['warm = LinearLR(opt, start_factor=<span class="n">0.08</span>,', '               total_iters=<span class="n">12</span>)', 'cos = CosineAnnealingLR(opt, T_max=<span class="n">108</span>)', 'sched = SequentialLR(opt, [warm, cos],', '                     milestones=[<span class="n">12</span>])'] }[st.sched], '', '<span class="k">for</span> step <span class="k">in</span> range(<span class="n">120</span>):', '    train_one_step()', '    sched.step()'], hl: [1] }),
        panel: st => ({ title: 'Final loss (last 20 steps)', rows: Object.keys(SCHED).map(k => ({ k, v: f3(tail(SRUN[k].ls)), hl: k === st.sched })), foot: 'Same seed, same noise for every schedule: only the learning rate differs.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Regularisation: weight decay', tag: 'Concept',
        body: `<p>Overfitting models tend to have <b>huge weights</b> that bend wildly to hit every point. <b>Weight decay</b> (L2 regularisation) adds a penalty for big weights to the loss, so the model prefers smooth answers.</p>
               <p>Keep the flexible degree-11 model, and dial up the penalty λ.</p>`,
        note: ['Other regularisers', 'Anything that stops memorising counts: more data, data augmentation (flipped and cropped images), dropout (next), and stopping early. Bigger datasets are the most reliable fix of all.'],
        scene(api) {
          const st = api.st;
          const F = K.frame(50, 40, 330, 290, [-1.05, 1.05], [-1.6, 1.6]);
          const draw = () => {
            const w = fitPoly(11, st.lam);
            let s = dataPlot(F, w, 4) + legend(50, 360);
            s += `<text class="ak-s" x="430" y="30">WEIGHT SIZES |w₀| … |w₁₁| (log)</text>`;
            w.forEach((v, k) => { const h = K.clamp((Math.log10(Math.abs(v) + 1e-3) + 3) / 6, 0, 1) * 170; s += `<rect x="${432 + k * 18}" y="${220 - h}" width="13" height="${h}" rx="3" style="fill:${Math.abs(v) > 3 ? 'var(--bad)' : 'var(--accent)'}"/>`; });
            s += `<line class="ak-ax" x1="430" x2="650" y1="220" y2="220"/><text class="ak-s" x="430" y="236">w₀</text><text class="ak-s" x="650" y="236" text-anchor="end">w₁₁</text>`;
            const tr = err(w, TR), va = err(w, VA);
            s += `<text class="ak-s" x="430" y="270">train error</text><text class="ak-m" x="650" y="270" text-anchor="end">${f3(tr)}</text><text class="ak-s" x="430" y="292">validation error</text><text class="ak-m" x="650" y="292" text-anchor="end" style="fill:${va < 0.12 ? 'var(--accent)' : 'var(--bad)'}">${f3(va)}</text>`;
            s += `<text class="ak-s" x="430" y="314">sum of w²</text><text class="ak-m" x="650" y="314" text-anchor="end">${w.reduce((a, b) => a + b * b, 0).toFixed(1)}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const L = [0, 1e-6, 1e-5, 1e-4, 1e-3, 3e-3, 0.01, 0.03, 0.1, 0.3, 1, 3];
          let told = false;
          const o = api.overlay(`<span class="slider">λ <input type="range" min="0" max="${L.length - 1}" value="${Math.max(0, L.indexOf(st.lam))}" id="trn-l"><b>${st.lam}</b></span>`, 'bottom');
          const l = o.querySelector('#trn-l');
          l.oninput = () => { st.lam = L[+l.value]; l.nextElementSibling.textContent = st.lam; draw(); api.refresh(); const va = err(fitPoly(11, st.lam), VA); if (!told && va < 0.12) { told = true; api.toast('Same 12 parameters, <b>no longer overfitting</b>'); } };
          draw();
        },
        code: st => ({ title: 'Weight decay', lines: ['<span class="c"># loss with an L2 penalty</span>', `loss = mse(pred, y) + <span class="n">${st.lam}</span> * (w**<span class="n">2</span>).sum()`, '', '<span class="c"># in PyTorch, AdamW decays weights directly, not via the loss:</span>', 'opt = torch.optim.AdamW(model.parameters(),', '        lr=<span class="n">3e-4</span>, weight_decay=<span class="n">0.1</span>)'], hl: [1] }),
        panel: st => { const w = fitPoly(11, st.lam); return { title: 'λ = ' + st.lam, rows: [{ k: 'Biggest weight', v: Math.max(...w.map(Math.abs)).toFixed(2) }, { k: 'Train error', v: f3(err(w, TR)) }, { k: 'Validation error', v: f3(err(w, VA)), hl: true }], foot: 'Too much λ and the model is forced flat: underfitting again. λ is another hyperparameter tuned on validation data.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Dropout', tag: 'Concept',
        body: `<p><b>Dropout</b> randomly switches off a fraction of neurons at every training step. No neuron can rely on a particular partner being there, so the network learns <b>redundant</b>, robust features.</p>
               <p>Watch training steps flicker. At inference time every neuron is back on.</p>`,
        note: ['Origin', 'Introduced by Hinton\'s group around 2012 and used in AlexNet. Each training step effectively trains a different thinned network, and the full network acts like an average of them all.'],
        scene(api) {
          const st = api.st; let timer = null;
          const sizes = [4, 7, 7, 2];
          const roll = () => { st.mask = sizes.map((n, l) => Array.from({ length: n }, () => l === 0 || l === sizes.length - 1 || st.dmode !== 'train' || Math.random() >= st.drop)); };
          if (!st.mask.length) roll();
          const draw = () => {
            const X = l => 90 + l * 165, Y = (l, j) => 190 + (j - (sizes[l] - 1) / 2) * 44, on = (l, j) => st.mask[l][j];
            let s = '';
            for (let l = 0; l < sizes.length - 1; l++) for (let i = 0; i < sizes[l]; i++) for (let j = 0; j < sizes[l + 1]; j++) { const lit = on(l, i) && on(l + 1, j);
              s += `<line x1="${X(l)}" y1="${Y(l, i)}" x2="${X(l + 1)}" y2="${Y(l + 1, j)}" style="stroke:${lit ? 'var(--accent)' : 'var(--ink3)'};stroke-width:${lit ? 1.6 : 1};stroke-opacity:${lit ? 0.7 : 0.12}"/>`; }
            sizes.forEach((n, l) => { for (let j = 0; j < n; j++) { const x = X(l), y = Y(l, j);
              s += on(l, j) ? `<circle cx="${x}" cy="${y}" r="15" style="fill:${l === 0 ? 'var(--accent)' : l === 3 ? 'var(--on)' : 'var(--panel)'};stroke:var(--ink);stroke-width:2"/>` : `<circle cx="${x}" cy="${y}" r="15" style="fill:var(--panel2);stroke:var(--ink3);stroke-width:1.5;stroke-dasharray:3 3"/><path d="M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}" style="stroke:var(--bad);stroke-width:2.5"/>`; } });
            const off = st.mask.slice(1, -1).flat().filter(v => !v).length;
            s += `<text class="ak-b" x="340" y="30" text-anchor="middle">${st.dmode === 'train' ? `training step: ${off} of 14 hidden neurons dropped` : 'inference: every neuron on, outputs scaled'}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const start = () => { stop(); if (st.dmode === 'train') timer = setInterval(() => { roll(); draw(); api.refresh(); }, 650); };
          const o = api.overlay(`<button class="sbtn ${st.dmode === 'train' ? 'pri' : ''}" data-m="train">model.train()</button><button class="sbtn ${st.dmode === 'eval' ? 'pri' : ''}" data-m="eval">model.eval()</button><span class="slider">p <input type="range" min="0" max="0.8" step="0.1" value="${st.drop}" id="trn-p"><b>${st.drop}</b></span>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.dmode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(z => z.classList.toggle('pri', z === b)); roll(); draw(); api.refresh(); start(); });
          const p = o.querySelector('#trn-p'); p.oninput = () => { st.drop = +p.value; p.nextElementSibling.textContent = st.drop; roll(); draw(); api.refresh(); };
          api.onLeave(stop);
          draw(); start();
        },
        code: st => ({ title: 'Dropout in PyTorch', lines: ['model = nn.Sequential(', '    nn.Linear(<span class="n">4</span>, <span class="n">7</span>), nn.ReLU(),', `    nn.Dropout(p=<span class="n">${st.drop}</span>),`, '    nn.Linear(<span class="n">7</span>, <span class="n">7</span>), nn.ReLU(),', `    nn.Dropout(p=<span class="n">${st.drop}</span>),`, '    nn.Linear(<span class="n">7</span>, <span class="n">2</span>))', '', `model.${st.dmode}()  <span class="c"># dropout ${st.dmode === 'train' ? 'ON' : 'OFF'}</span>`], hl: [st.dmode === 'train' ? 2 : 7, st.dmode === 'train' ? 4 : 7] }),
        panel: st => ({ title: 'Dropout p = ' + st.drop, rows: [{ k: 'Mode', v: st.dmode === 'train' ? 'training' : 'inference', hl: true }, { k: 'Hidden on now', v: st.mask.length ? st.mask.slice(1, -1).flat().filter(Boolean).length + ' / 14' : '–' }, { k: 'Survivors scaled by', v: st.dmode === 'train' && st.drop < 1 ? '×' + (1 / (1 - st.drop)).toFixed(2) : '×1' }], foot: 'Forgetting <code>model.eval()</code> before testing is a classic bug: predictions come out random-ish.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Early stopping', tag: 'Play',
        body: `<p>Train long enough and a flexible model starts memorising: training loss keeps falling while validation loss <b>turns back up</b>. <b>Early stopping</b> watches the validation loss and keeps the best checkpoint.</p>
               <p>Train the degree-11 model with gradient descent and watch the curves part ways.</p>`,
        note: ['Checkpoints', 'Real training runs save the weights every so often (a <b>checkpoint</b>). If validation gets worse for a while (the "patience"), you stop and reload the best one.'],
        scene(api) {
          const st = api.st; let timer = null;
          const F = K.frame(50, 40, 280, 250, [-1.05, 1.05], [-1.6, 1.6]), C = K.frame(390, 40, 260, 250, [0, 1500], [0, 0.6]);
          const draw = () => {
            const E = st.es, w = st.restored && E.best.w ? E.best.w : E.w;
            let s = dataPlot(F, w, 6) + legend(50, 350);
            s += `<text class="ak-s" x="${C.x}" y="${C.y - 10}">LOSS vs EPOCH</text>` + K.axes(C, { xt: [0, 500, 1000, 1500], yt: [0, 0.2, 0.4, 0.6] });
            const pl = arr => arr.map((v, i) => i % 5 ? null : `${C.X(i + 1).toFixed(1)},${C.Y(Math.min(0.6, v)).toFixed(1)}`).filter(Boolean).join(' ');
            if (E.tr.length > 1) s += `<polyline points="${pl(E.tr)}" style="fill:none;stroke:var(--on);stroke-width:2.5"/><polyline points="${pl(E.va)}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
            if (E.best.w) s += `<line x1="${C.X(E.best.t)}" x2="${C.X(E.best.t)}" y1="${C.y}" y2="${C.y + C.h}" style="stroke:var(--accent);stroke-width:2;stroke-dasharray:4 3"/><text class="ak-s" x="${C.X(E.best.t) + 4}" y="${C.y + 14}" style="fill:var(--accent)">best: epoch ${E.best.t}</text>`;
            s += `<text class="ak-s" x="${C.x}" y="${C.y + C.h + 30}">epoch ${E.t}${st.restored ? ' · showing best checkpoint' : ''}</text><text class="ak-s" x="${C.x + C.w}" y="${C.y + C.h + 30}" text-anchor="end"><tspan style="fill:var(--on)">train</tspan> · <tspan style="fill:var(--accent)">val</tspan></text>`;
            api.svg(SVG(680, 380, s));
          };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Train'; };
          let warned = false;
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Train</button><button class="sbtn" data-a="best">⟲ Restore best</button><button class="sbtn" data-a="rs">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'run') { if (timer) return stop(); if (st.es.t >= 1500) st.es = esInit(); st.restored = false; b.textContent = '⏸ Pause';
              timer = setInterval(() => { for (let k = 0; k < 10; k++) esStep(st.es); const E = st.es; if (!warned && E.t > E.best.t + 300) { warned = true; api.toast('Validation loss is <b>rising</b>: time to stop'); } if (E.t >= 1500) stop(); draw(); api.refresh(); }, 40); }
            if (a === 'best') { if (!st.es.best.w) return; stop(); st.restored = true; api.toast(`Back to epoch <b>${st.es.best.t}</b>`); }
            if (a === 'rs') { stop(); st.es = esInit(); st.restored = false; warned = false; }
            draw(); api.refresh(); });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Early stopping with patience', lines: ['best, wait = float(<span class="s">"inf"</span>), <span class="n">0</span>', '<span class="k">for</span> epoch <span class="k">in</span> range(max_epochs):', '    train_one_epoch()', '    val = evaluate(val_loader)', '    <span class="k">if</span> val &lt; best:', '        best, wait = val, <span class="n">0</span>', '        torch.save(model.state_dict(), <span class="s">"best.pt"</span>)', '    <span class="k">else</span>:', '        wait += <span class="n">1</span>', '        <span class="k">if</span> wait > patience: <span class="k">break</span>'], hl: st.restored ? [6] : st.es.t && st.es.t > st.es.best.t + 10 ? [8, 9] : [5, 6] }),
        panel: st => { const E = st.es; return { title: 'Epoch ' + E.t, rows: [{ k: 'Train loss', v: E.tr.length ? f3(E.tr[E.tr.length - 1]) : '–' }, { k: 'Val loss now', v: E.va.length ? f3(E.va[E.va.length - 1]) : '–' }, { k: 'Best val', sub: E.best.w ? 'epoch ' + E.best.t : '', v: E.best.w ? f3(E.best.va) : '–', hl: true }], foot: 'Optimiser: Adam, lr 0.01, on all 12 training points.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'The training loop (and GPUs)', tag: 'Deep dive',
        body: `<p>Every PyTorch training script is this loop: <b>load a batch</b>, run it <b>forward</b>, compute the <b>loss</b>, clear old gradients, <b>backward</b>, <b>step</b>. Repeat for every batch, for every epoch.</p>
               <p>Watch it turn, line by line. Then move it to a GPU (see <a href="../computer/index.html#/gpu">GPUs</a>), which does the big matrix maths in parallel.</p>`,
        note: ['How much faster?', 'For the big matrix multiplies inside neural networks, a modern GPU is often <b>tens of times</b> faster than a CPU. Frontier models train on thousands of GPUs for weeks or months.'],
        scene(api) {
          const st = api.st; let timer = null;
          const r = K.rng(5 + st.ep);
          const cx = 200, cy = 190, R = 130;
          const draw = () => {
            let s = `<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:var(--line);stroke-width:6"/>`;
            LOOP.forEach(([k, lab], i) => { const a = -Math.PI / 2 + i / LOOP.length * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === st.li;
              s += `<rect x="${x - 58}" y="${y - 18}" width="116" height="36" rx="10" style="fill:${on ? 'var(--on)' : 'var(--panel)'};stroke:${on ? 'var(--ink)' : 'var(--line)'};stroke-width:${on ? 2.5 : 1.5}"/><text class="ak-t" x="${x}" y="${y + 4}" text-anchor="middle" style="${on ? 'fill:#2a1d00;font-weight:800' : ''}">${i + 1}. ${lab}</text>`; });
            s += `<text class="ak-b" x="${cx}" y="${cy - 8}" text-anchor="middle">epoch ${st.ep + 1}</text><text class="ak-s" x="${cx}" y="${cy + 12}" text-anchor="middle">batch ${st.bi + 1} / 12</text>`;
            s += `<rect x="${cx - 40}" y="${cy + 24}" width="80" height="24" rx="7" style="fill:${st.gpu ? 'var(--accent)' : 'var(--ink3)'}"/><text class="ak-w" x="${cx}" y="${cy + 40}" text-anchor="middle">${st.gpu ? 'GPU' : 'CPU'}</text>`;
            const C = K.frame(410, 60, 240, 150, [0, 1], [0, 1]);
            s += `<rect class="ak-fr" x="${C.x}" y="${C.y}" width="${C.w}" height="${C.h}" rx="6"/><text class="ak-s" x="${C.x}" y="${C.y - 10}">LOSS PER BATCH (real SGD)</text>`;
            if (st.llog.length > 1) { const mx = Math.max(...st.llog), N = Math.max(60, st.llog.length); s += `<polyline points="${st.llog.map((l, i) => `${(C.x + i / N * C.w).toFixed(1)},${(C.y + C.h - 4 - l / mx * (C.h - 10)).toFixed(1)}`).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2"/>`; }
            s += `<text class="ak-s" x="410" y="250">batches done</text><text class="ak-m" x="650" y="250" text-anchor="end">${st.llog.length}</text>`;
            s += `<text class="ak-s" x="410" y="272">w, b (target 2, 1)</text><text class="ak-m" x="650" y="272" text-anchor="end">${st.lw.toFixed(2)}, ${st.lb.toFixed(2)}</text>`;
            s += `<text class="ak-s" x="410" y="294">speed</text><text class="ak-m" x="650" y="294" text-anchor="end">${st.gpu ? 'fast (illustrative)' : 'slow (illustrative)'}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const tick = () => { st.li = (st.li + 1) % LOOP.length;
            if (LOOP[st.li][0] === 'step') { const idx = Array.from({ length: 16 }, () => Math.floor(r() * 200)); let gw = 0, gb = 0, l = 0; idx.forEach(i => { const e = st.lw * LX[i] + st.lb - LY[i]; gw += 2 * e * LX[i] / 16; gb += 2 * e / 16; l += e * e / 16; }); st.lw -= 0.2 * gw; st.lb -= 0.2 * gb; st.llog.push(l); }
            if (st.li === 0) { st.bi++; if (st.bi >= 12) { st.bi = 0; st.ep++; } }
            draw(); api.refresh(); };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Run loop'; };
          const start = () => { stop(); timer = setInterval(tick, st.gpu ? 60 : 420); o.querySelector('[data-a=run]').textContent = '⏸ Pause'; };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run loop</button><button class="sbtn" data-a="one">Next line</button><button class="sbtn ${st.gpu ? 'pri' : ''}" data-a="gpu">${st.gpu ? '⚡ on GPU' : 'Move to GPU'}</button><button class="sbtn" data-a="rs">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'run') return timer ? stop() : start();
            if (a === 'one') { stop(); tick(); }
            if (a === 'gpu') { st.gpu = !st.gpu; b.textContent = st.gpu ? '⚡ on GPU' : 'Move to GPU'; b.classList.toggle('pri', st.gpu); if (timer) start(); if (st.gpu) api.toast('<b>model.to("cuda")</b>: same loop, much faster'); draw(); api.refresh(); }
            if (a === 'rs') { stop(); st.li = 0; st.ep = 0; st.bi = 0; st.lw = 0; st.lb = 0; st.llog = []; draw(); api.refresh(); } });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The canonical PyTorch loop', lines: [`device = <span class="s">"${st.gpu ? 'cuda' : 'cpu'}"</span>`, 'model = Net().to(device)', 'opt = torch.optim.AdamW(model.parameters(), lr=<span class="n">3e-4</span>)', '<span class="k">for</span> xb, yb <span class="k">in</span> loader:          <span class="c"># 1</span>', '    xb, yb = xb.to(device), yb.to(device)', '    pred = model(xb)            <span class="c"># 2</span>', '    loss = loss_fn(pred, yb)    <span class="c"># 3</span>', '    opt.zero_grad()             <span class="c"># 4</span>', '    loss.backward()             <span class="c"># 5</span>', '    opt.step()                  <span class="c"># 6</span>'], hl: st.li === 0 ? [3, 4] : [LOOP[st.li][2]] }),
        panel: st => ({ title: 'Step ' + (st.li + 1) + ': ' + LOOP[st.li][1], rows: [{ k: 'Epoch', v: st.ep + 1 }, { k: 'Batch', v: (st.bi + 1) + ' / 12' }, { k: 'Last batch loss', v: st.llog.length ? f3(st.llog[st.llog.length - 1]) : '–', hl: true }, { k: 'Device', v: st.gpu ? 'cuda' : 'cpu' }], foot: 'Why <code>zero_grad()</code>? PyTorch <b>adds</b> new gradients to old ones by default, so they must be cleared every step.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Real training is a balancing act: enough flexibility to learn, enough <b>regularisation</b> not to memorise, a sensible <b>batch size</b> and <b>learning-rate schedule</b>, and an eye on validation loss. Next unit: language models. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Training loss keeps falling but validation loss rises. The model is…', o: ['Underfitting', 'Overfitting', 'Converged perfectly', 'Using too small a learning rate'], a: 1, why: 'It\'s memorising training data instead of generalising.' },
          { q: 'With 10,000 examples and a batch size of 100, one epoch is…', o: ['1 step', '100 steps', '10,000 steps', '1,000,000 steps'], a: 1, why: '10,000 / 100 = 100 gradient steps per epoch.' },
          { q: 'In a PyTorch loop, what does <code>loss.backward()</code> do?', o: ['Updates the weights', 'Computes gradients for every parameter', 'Loads the next batch', 'Resets the model'], a: 1, why: 'backward() runs backprop; opt.step() then applies the update.' },
        ],
        scene(api) {
          const F = K.frame(50, 40, 330, 290, [-1.05, 1.05], [-1.6, 1.6]);
          let s = dataPlot(F, fitPoly(5, 0), 8) + legend(50, 360);
          const C = K.frame(440, 60, 210, 200, [1, 11], [0, 0.6]);
          s += `<text class="ak-s" x="${C.x}" y="${C.y - 10}">THE U-CURVE</text>` + K.axes(C, { xt: [1, 6, 11], yt: [0, 0.6] });
          s += `<polyline points="${DEG.map((d, i) => `${C.X(i + 1)},${C.Y(Math.min(0.62, d.tr))}`).join(' ')}" style="fill:none;stroke:var(--on);stroke-width:2.5"/><polyline points="${DEG.map((d, i) => `${C.X(i + 1)},${C.Y(Math.min(0.62, d.va))}`).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
          api.svg(SVG(680, 380, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Over/underfitting', sub: 'watch validation', v: 'U-curve' }, { k: 'Mini-batch SGD', sub: 'noisy but cheap', v: 'B = 16…4096' }, { k: 'LR schedule', sub: 'warmup + cosine', v: 'big → small' }, { k: 'Regularisation', sub: 'weight decay, dropout', v: 'λ, p' }, { k: 'Early stopping', sub: 'keep best checkpoint', v: 'patience' }, { k: 'Training loop', sub: 'forward, backward, step', v: 'PyTorch' }],
          foot: 'Next up: <b>Tokens &amp; Embeddings</b>.' }),
      },
    ],
  });
})();
