// AI Engineering · Lesson 3 · How Machines Learn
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

  // ---------- data: size (100 m²) → price (100k$) ----------
  const XS = [0.6, 0.9, 1.1, 1.4, 1.6, 1.9, 2.2, 2.4], YS = [2.02, 2.38, 3.02, 3.38, 4.42, 4.28, 5.34, 5.48];
  const n = XS.length;
  const mse = (w, b, ys = YS) => XS.reduce((a, x, i) => a + (w * x + b - ys[i]) ** 2, 0) / n;
  const grad = (w, b, ys = YS) => { let gw = 0, gb = 0; XS.forEach((x, i) => { const e = w * x + b - ys[i]; gw += 2 * e * x / n; gb += 2 * e / n; }); return [gw, gb]; };
  const fit = (ys = YS) => { const mx = XS.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; XS.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); const w = sxy / sxx; return [w, my - w * mx]; };
  const [WOPT, BOPT] = fit(), LOPT = mse(WOPT, BOPT);
  const f2 = v => v.toFixed(2);

  // data plot frame (shared)
  const plot = (F, w, b, o = {}) => {
    let s = K.axes(F, { xt: [0, 1, 2, 3], yt: [0, 2, 4, 6], fx: v => v * 100, fy: v => v * 100, xl: 'size (m²)', yl: 'price (k$)' });
    const ys = o.ys || YS;
    if (o.res !== false) XS.forEach((x, i) => s += `<line class="ak-res" x1="${F.X(x)}" y1="${F.Y(ys[i])}" x2="${F.X(x)}" y2="${F.Y(w * x + b)}"/>`);
    s += `<clipPath id="lrn-c${o.id || 0}"><rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}"/></clipPath>`;
    s += `<line class="ak-ln acc" clip-path="url(#lrn-c${o.id || 0})" x1="${F.X(F.xr[0])}" y1="${F.Y(w * F.xr[0] + b)}" x2="${F.X(F.xr[1])}" y2="${F.Y(w * F.xr[1] + b)}"/>`;
    XS.forEach((x, i) => s += `<circle class="ak-c1" cx="${F.X(x)}" cy="${F.Y(ys[i])}" r="${o.r || 7}" ${o.dragPts ? 'style="cursor:ns-resize"' : ''}/>`);
    return s;
  };
  // loss landscape heatmap over (w, b)
  const WR = [-1, 5], BR = [-4, 5];
  const LMAX = Math.log(mse(-1, -4) + 1);
  let HEATS = {};
  const landscape = F => { const key = F.x + ',' + F.y + ',' + F.w; if (HEATS[key]) return HEATS[key];
    let s = ''; const C = 40, R = 30, cw = F.w / C, ch = F.h / R;
    for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const w = F.ix(F.x + (i + .5) * cw), b = F.iy(F.y + (j + .5) * ch), t = Math.log(mse(w, b) + 1) / LMAX, band = Math.floor(Math.sqrt(t) * 12) / 12;
      s += `<rect x="${(F.x + i * cw).toFixed(1)}" y="${(F.y + j * ch).toFixed(1)}" width="${(cw + .6).toFixed(1)}" height="${(ch + .6).toFixed(1)}" style="fill:color-mix(in srgb,var(--accent) ${Math.round((1 - band) * 90)}%,var(--panel))"/>`; }
    s += `<text x="${F.X(WOPT)}" y="${F.Y(BOPT) + 6}" text-anchor="middle" style="font:800 18px var(--sans);fill:var(--on)">★</text>`;
    return HEATS[key] = s; };
  const lsAxes = F => `<rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="4" style="fill:none;stroke:var(--line);stroke-width:1.5"/>` + [0, 2, 4].map(v => `<text class="ak-s" x="${F.X(v)}" y="${F.y + F.h + 15}" text-anchor="middle">${v}</text>`).join('') + [-2, 0, 2, 4].map(v => `<text class="ak-s" x="${F.x - 6}" y="${F.Y(v) + 4}" text-anchor="end">${v}</text>`).join('') +
    `<text class="ak-s" x="${F.x + F.w}" y="${F.y + F.h + 30}" text-anchor="end">slope w →</text><text class="ak-s" x="${F.x}" y="${F.y - 8}">intercept b ↑</text>`;

  // 1-D bumpy curve for the derivative step
  const fB = w => 0.12 * w ** 4 - 0.9 * w ** 2 + 0.35 * w + 2.2, dB = w => 0.48 * w ** 3 - 1.8 * w + 0.35;

  Course.register({
    id: 'learning',
    state: () => ({ w: 1, b: 2.5, ys: YS.slice(), w2: 1.2, b2: 1, sw: 0.4, sb: 1.6, gw: -0.5, lr: 0.15, hist: [], w5: -0.5, b5: 4, lr5: 0.2, ep: 0, curve: [], dw: -2.6, lrB: 0.1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Fit a line by hand', tag: 'Play',
        body: `<p>Learning starts with a goal: find the line that best predicts price from size. Remember, a line is a model with two knobs: slope <code>w</code> and intercept <code>b</code>.</p>
               <p>Drag the two white handles. The red dashes are the <b>errors</b>; make them as short as you can.</p>`,
        note: ['Why a line?', 'Fitting a straight line is called <b>linear regression</b>. It\'s over 200 years old (Legendre and Gauss, early 1800s) and still the first thing data scientists try.'],
        scene(api) {
          const st = api.st; let h = null, praised = false;
          const F = K.frame(80, 30, 520, 310, [0, 3], [0, 6.5]);
          const ends = () => [[0.3, st.w * 0.3 + st.b], [2.7, st.w * 2.7 + st.b]];
          const draw = () => {
            let s = plot(F, st.w, st.b);
            ends().forEach(([x, y], i) => s += `<circle class="ak-hd" cx="${F.X(x)}" cy="${F.Y(K.clamp(y, 0, 6.5))}" r="11"/>`);
            const L = mse(st.w, st.b);
            s += `<text class="ak-b" x="${F.x + 14}" y="${F.y + 26}">average squared error: <tspan style="fill:${L < LOPT * 1.15 ? 'var(--accent)' : 'var(--bad)'}">${(L * 1e4).toFixed(0)}</tspan> <tspan class="ak-s">(k$)²</tspan></text>`;
            api.svg(SVG(680, 380, s));
          };
          K.drag(api, { down: p => { const e = ends(); h = e.findIndex(([x, y]) => Math.hypot(F.X(x) - p.x, F.Y(K.clamp(y, 0, 6.5)) - p.y) < 18); return h >= 0; },
            move: p => { const e = ends(), y = K.clamp(F.iy(p.y), 0, 6.5); e[h][1] = y; st.w = (e[1][1] - e[0][1]) / 2.4; st.b = e[0][1] - st.w * 0.3; draw(); api.refresh();
              if (!praised && mse(st.w, st.b) < LOPT * 1.15) { praised = true; api.toast('Within 15% of the best possible line!'); } },
            up: () => { h = null; } });
          draw();
        },
        code: st => ({ title: 'The model and its error', lines: ['<span class="k">def</span> predict(x):', `    <span class="k">return</span> <span class="n">${f2(st.w)}</span> * x + <span class="n">${f2(st.b)}</span>`, '', '<span class="c"># error for each house</span>', 'errors = predict(X) - y', '', `<span class="c"># best line: w=${f2(WOPT)}, b=${f2(BOPT)}</span>`], hl: [1] }),
        panel: st => ({ title: 'Your line', rows: [{ k: 'Slope w', v: f2(st.w) }, { k: 'Intercept b', v: f2(st.b) }, { k: 'Squared error', sub: 'average', v: (mse(st.w, st.b) * 1e4).toFixed(0), hl: true }, { k: 'Best possible', v: (LOPT * 1e4).toFixed(0) }], foot: 'Sizes are in units of 100 m² and prices in 100 k$ inside the maths. The axes show real units.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Loss: one number for wrongness', tag: 'Concept',
        body: `<p>To improve automatically we need <b>one number</b> that says how wrong the model is: the <b>loss</b>. A popular choice is the <b>mean squared error</b> (MSE): square each error, then average.</p>
               <p>Squares are literal here. Drag a house up or down and watch its square grow. Big misses cost far more than small ones.</p>`,
        note: ['Why square?', 'Squaring makes every error positive and punishes big misses hard. The flip side: a single crazy outlier can drag the whole line towards it.'],
        scene(api) {
          const st = api.st; let di = -1;
          const F = K.frame(70, 30, 380, 320, [0, 3], [0, 6.5]);
          const draw = () => {
            const [w, b] = [st.w2, st.b2], px = F.w / 3, py = F.h / 6.5;
            let s = K.axes(F, { xt: [0, 1, 2, 3], yt: [0, 2, 4, 6], fx: v => v * 100, fy: v => v * 100, xl: 'size (m²)', yl: 'price (k$)' });
            XS.forEach((x, i) => { const e = st.ys[i] - (w * x + b), side = Math.abs(e) * py, X = F.X(x), Y1 = F.Y(st.ys[i]), Y2 = F.Y(w * x + b);
              s += `<rect x="${X}" y="${Math.min(Y1, Y2)}" width="${side}" height="${side}" style="fill:var(--bad);fill-opacity:.18;stroke:var(--bad);stroke-width:1.5"/>`; });
            s += `<line class="ak-ln acc" x1="${F.X(0)}" y1="${F.Y(b)}" x2="${F.X(3)}" y2="${F.Y(w * 3 + b)}"/>`;
            XS.forEach((x, i) => s += `<circle class="ak-c1" cx="${F.X(x)}" cy="${F.Y(st.ys[i])}" r="8" style="cursor:ns-resize"/>`);
            // bar of squared errors
            const sq = XS.map((x, i) => (st.ys[i] - (w * x + b)) ** 2), tot = sq.reduce((a, c) => a + c, 0), mx = Math.max(1.5, ...sq);
            s += `<text class="ak-s" x="480" y="40">EACH SQUARED ERROR</text>`;
            sq.forEach((q, i) => s += `<rect class="ak-fr2" x="480" y="${50 + i * 26}" width="170" height="18" rx="4"/><rect x="480" y="${50 + i * 26}" width="${Math.max(2, q / mx * 170)}" height="18" rx="4" style="fill:var(--bad)" opacity="0.8"/><text class="ak-s" x="486" y="${63 + i * 26}" style="fill:var(--ink)">${(q * 1e4).toFixed(0)}</text>`);
            s += `<text class="ak-s" x="480" y="${70 + n * 26}">MEAN (THE LOSS)</text><text x="480" y="${100 + n * 26}" style="font:800 28px var(--mono);fill:var(--bad)">${(tot / n * 1e4).toFixed(0)}</text>`;
            api.svg(SVG(680, 400, s));
          };
          K.drag(api, { down: p => { di = XS.findIndex((x, i) => Math.hypot(F.X(x) - p.x, F.Y(st.ys[i]) - p.y) < 14); return di >= 0; },
            move: p => { st.ys[di] = K.clamp(F.iy(p.y), 0, 6.5); draw(); api.refresh(); }, up: () => { di = -1; } });
          const o = api.overlay(`<span class="slider">w <input type="range" min="0" max="4" step="0.05" value="${st.w2}" data-k="w2"></span><span class="slider">b <input type="range" min="-2" max="4" step="0.05" value="${st.b2}" data-k="b2"></span><button class="sbtn" data-a="fit">Snap to best line</button><button class="sbtn" data-a="rs">Reset houses</button>`, 'bottom');
          o.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => { st[inp.dataset.k] = +inp.value; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'fit') { [st.w2, st.b2] = fit(st.ys); api.toast('This line has the <b>smallest possible MSE</b> for these houses'); }
            else st.ys = YS.slice();
            o.querySelector('[data-k=w2]').value = st.w2; o.querySelector('[data-k=b2]').value = st.b2; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Mean squared error', lines: ['<span class="k">def</span> mse(w, b):', '    errors = (w * X + b) - y', '    <span class="k">return</span> np.mean(errors ** <span class="n">2</span>)', '', `mse(<span class="n">${f2(st.w2)}</span>, <span class="n">${f2(st.b2)}</span>)  <span class="c"># ${f2(mse(st.w2, st.b2, st.ys))}</span>`], hl: [2] }),
        panel: st => { const [bw, bb] = fit(st.ys); return { title: 'Loss', rows: [{ k: 'Your MSE', v: f2(mse(st.w2, st.b2, st.ys)), hl: true }, { k: 'Best MSE', sub: `w=${f2(bw)}, b=${f2(bb)}`, v: f2(mse(bw, bb, st.ys)) }, { k: 'Biggest square', v: f2(Math.max(...XS.map((x, i) => (st.ys[i] - st.w2 * x - st.b2) ** 2))) }], foot: 'In model units (100 k$)². Try one house way up, then snap to the best line.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The loss landscape', tag: 'Concept',
        body: `<p>Every pair of knob settings <code>(w, b)</code> has a loss. Plot the loss for <b>all</b> of them and you get a landscape: dark valleys are good lines, pale hills are bad ones.</p>
               <p>Click or drag anywhere on the map. The line on the right follows. The ★ marks the bottom of the valley.</p>`,
        note: ['Learning = finding the low ground', 'Training any model, even an LLM, is a search for low points in a landscape like this. GPT-3\'s landscape just has 175 billion directions instead of two.'],
        scene(api) {
          const st = api.st; let on = false;
          const L = K.frame(60, 40, 280, 300, WR, BR), R = K.frame(400, 40, 250, 300, [0, 3], [0, 6.5]);
          const draw = () => {
            let s = landscape(L) + lsAxes(L);
            s += `<circle cx="${L.X(st.sw)}" cy="${L.Y(st.sb)}" r="9" style="fill:var(--panel);stroke:var(--ink);stroke-width:3"/>`;
            s += plot(R, st.sw, st.sb, { id: 3, r: 6 });
            s += `<text class="ak-b" x="${R.x + 10}" y="${R.y + 22}">loss ${f2(mse(st.sw, st.sb))}</text>`;
            api.svg(SVG(680, 390, s));
          };
          const set = p => { st.sw = K.clamp(L.ix(p.x), WR[0], WR[1]); st.sb = K.clamp(L.iy(p.y), BR[0], BR[1]); draw(); api.refresh(); if (mse(st.sw, st.sb) < LOPT * 1.1) api.toast('You found the valley floor ★'); };
          K.drag(api, { down: p => { if (p.x < L.x || p.x > L.x + L.w || p.y < L.y || p.y > L.y + L.h) return false; on = true; set(p); return true; }, move: p => on && set(p), up: () => { on = false; } });
          draw();
        },
        code: st => ({ title: 'Mapping the landscape', lines: ['<span class="k">for</span> w <span class="k">in</span> np.linspace(<span class="n">-1</span>, <span class="n">5</span>, <span class="n">40</span>):', '    <span class="k">for</span> b <span class="k">in</span> np.linspace(<span class="n">-4</span>, <span class="n">5</span>, <span class="n">30</span>):', '        grid[w, b] = mse(w, b)', '', `<span class="c"># you: w=${f2(st.sw)} b=${f2(st.sb)}</span>`, `<span class="c"># loss = ${f2(mse(st.sw, st.sb))}</span>`], hl: [2] }),
        panel: st => ({ title: 'Where you are', rows: [{ k: 'w', v: f2(st.sw) }, { k: 'b', v: f2(st.sb) }, { k: 'Loss', v: f2(mse(st.sw, st.sb)), hl: true }, { k: 'Valley floor', sub: '★', v: f2(LOPT) }], foot: 'With 2 knobs we can map every point (1,200 here). With millions of knobs that\'s impossible, so we need a smarter way down.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Gradient descent', tag: 'Play',
        body: `<p>Blindfolded on a hill? Feel which way the ground slopes and take a step <b>downhill</b>. Repeat. That's <b>gradient descent</b>. The <b>learning rate</b> sets the step size.</p>
               <p>Here only <code>w</code> moves. Try each preset: too small crawls, too big bounces, and past a limit it <b>diverges</b>.</p>`,
        note: ['The one knob you always tune', 'The learning rate is the most important <b>hyperparameter</b> (a setting you choose, not one the model learns). Typical values for real networks are around 0.001 to 0.0001.'],
        scene(api) {
          const st = api.st; let timer = null, raf = null;
          const F = K.frame(70, 40, 540, 290, [-0.5, 5], [0, 7]);
          const Lw = w => mse(w, BOPT), dLw = w => grad(w, BOPT)[0];
          let anim = null;
          const draw = () => {
            let s = K.axes(F, { xt: [0, 1, 2, 3, 4, 5], yt: [0, 2, 4, 6], xl: 'slope w →', yl: 'loss' });
            let path = ''; for (let w = -0.5; w <= 5; w += 0.05) { const y = Lw(w); path += (path ? 'L' : 'M') + F.X(w).toFixed(1) + ' ' + F.Y(Math.min(7.4, y)).toFixed(1); }
            s += `<clipPath id="lrn-c4"><rect x="${F.x}" y="${F.y - 10}" width="${F.w}" height="${F.h + 10}"/></clipPath><path class="ak-ln" d="${path}" clip-path="url(#lrn-c4)"/>`;
            st.hist.slice(-14).forEach((w, i, a) => { if (i) { const w0 = a[i - 1]; s += `<path d="M${F.X(w0)} ${F.Y(Math.min(7, Lw(w0)))} Q${(F.X(w0) + F.X(w)) / 2} ${Math.min(F.Y(Math.min(7, Lw(w0))), F.Y(Math.min(7, Lw(w)))) - 30} ${F.X(w)} ${F.Y(Math.min(7, Lw(w)))}" style="fill:none;stroke:var(--on);stroke-width:1.5;stroke-dasharray:4 3" clip-path="url(#lrn-c4)"/>`; } });
            st.hist.slice(-14).forEach(w => { if (w > -0.5 && w < 5) s += `<circle cx="${F.X(w)}" cy="${F.Y(Math.min(7, Lw(w)))}" r="4" style="fill:var(--on)" opacity="0.6"/>`; });
            const bw = anim ? anim.w : st.gw, by = anim ? anim.y : Lw(st.gw);
            if (bw > -0.5 && bw < 5 && by < 7.3) {
              const sl = dLw(st.gw);
              if (!anim) s += `<line x1="${F.X(st.gw) - 40}" y1="${F.Y(Lw(st.gw)) + sl * 40 * F.h / 7 / F.w * 5.5}" x2="${F.X(st.gw) + 40}" y2="${F.Y(Lw(st.gw)) - sl * 40 * F.h / 7 / F.w * 5.5}" style="stroke:var(--ink2);stroke-width:2"/>`;
              s += `<circle cx="${F.X(bw)}" cy="${F.Y(by) - 11}" r="11" style="fill:var(--on);stroke:var(--ink);stroke-width:2.5"/>`;
            } else s += `<text class="ak-h" x="${F.x + F.w / 2}" y="${F.y + 40}" text-anchor="middle" style="fill:var(--bad)">💥 the ball flew off the chart</text>`;
            s += `<text class="ak-s" x="${F.x + F.w}" y="${F.y + 16}" text-anchor="end">step ${st.hist.length} · lr ${st.lr}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const step = () => { if (Math.abs(st.gw) > 50) return stop(); const w0 = st.gw, w1 = w0 - st.lr * dLw(w0); st.hist.push(w0); st.gw = w1; cancelAnimationFrame(raf);
            const t0 = performance.now(), y0 = Math.min(7.3, Lw(w0)), y1 = Math.min(7.3, Lw(w1));
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / 260); anim = { w: w0 + (w1 - w0) * f, y: y0 + (y1 - y0) * f + Math.sin(Math.PI * f) * 0.6 }; if (f >= 1) anim = null; draw(); if (f < 1) raf = requestAnimationFrame(fr); };
            fr(); api.refresh();
            if (Math.abs(st.gw) > 8 && Math.abs(w0) <= 8) api.toast('Diverged! Each step <b>overshoots more</b> than the last');
            if (Math.abs(st.gw - WOPT) < 0.01 && Math.abs(w0 - WOPT) >= 0.01) api.toast(`Reached the bottom in <b>${st.hist.length}</b> steps`); };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Run'; };
          const reset = () => { stop(); st.gw = 0.8; st.hist = []; draw(); api.refresh(); };
          const PRE = [['crawl', 0.02], ['good', 0.15], ['bouncy', 0.34], ['diverge', 0.42]];
          const o = api.overlay(PRE.map(([k, v]) => `<button class="sbtn ${st.lr === v ? 'pri' : ''}" data-lr="${v}">${k}</button>`).join('') + `<span class="slider">lr <input type="range" min="0.01" max="0.45" step="0.01" value="${st.lr}" id="lrn-lr"><b>${st.lr}</b></span><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="step">Step</button>`, 'bottom');
          const lr = o.querySelector('#lrn-lr');
          const setLr = v => { st.lr = v; lr.value = v; lr.nextElementSibling.textContent = v; o.querySelectorAll('[data-lr]').forEach(z => z.classList.toggle('pri', +z.dataset.lr === v)); };
          lr.oninput = () => { setLr(+lr.value); draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.lr) { setLr(+b.dataset.lr); reset(); stop(); timer = setInterval(step, 330); o.querySelector('[data-a=run]').textContent = '⏸ Pause'; }
            if (b.dataset.a === 'step') { stop(); step(); }
            if (b.dataset.a === 'run') { if (timer) return stop(); if (Math.abs(st.gw) > 8) reset(); timer = setInterval(step, 330); b.textContent = '⏸ Pause'; } });
          api.onLeave(() => { stop(); cancelAnimationFrame(raf); });
          reset();
        },
        code: st => ({ title: 'One step of gradient descent', lines: ['w = <span class="n">0.8</span>', `lr = <span class="n">${st.lr}</span>`, '<span class="k">for</span> step <span class="k">in</span> range(<span class="n">100</span>):', '    grad = <span class="n">2</span> * np.mean((w*X + b - y) * X)', '    w = w - lr * grad   <span class="c"># go downhill</span>', '', `<span class="c"># w = ${Math.abs(st.gw) > 1e4 ? '∞ (diverged)' : f2(st.gw)}</span>`], hl: [3, 4] }),
        panel: st => ({ title: 'Descent', rows: [{ k: 'Step', v: st.hist.length }, { k: 'w', v: Math.abs(st.gw) > 1e4 ? '∞' : f2(st.gw) }, { k: 'Slope here', v: Math.abs(st.gw) > 1e4 ? '–' : f2(grad(st.gw, BOPT)[0]) }, { k: 'Loss', v: Math.abs(st.gw) > 1e3 ? 'huge' : f2(mse(st.gw, BOPT)), hl: true }], foot: 'For this curve any lr above about 0.38 diverges: each step lands higher up the other side.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Rolling down in 2D', tag: 'Play',
        body: `<p>Now both knobs move at once. The <b>gradient</b> is a vector, one slope per knob, and it points uphill, so we step the opposite way. Each pass over all the training data is called an <b>epoch</b>.</p>
               <p>Click the map to drop the ball anywhere, then run. Watch the line fit itself.</p>`,
        note: ['That zig-zag', 'The valley is long and thin because the size values aren\'t centred (all positive), so w and b are strongly coupled and descent bounces across it. This is exactly why we normalise inputs (last lesson).'],
        scene(api) {
          const st = api.st; let timer = null;
          const L = K.frame(50, 40, 230, 230, WR, BR), R = K.frame(340, 40, 160, 160, [0, 3], [0, 6.5]), C = K.frame(340, 250, 310, 100, [0, 60], [0, 1]);
          const draw = () => {
            let s = landscape(L) + lsAxes(L);
            const pts = st.curve.map(c => [L.X(c.w), L.Y(c.b)]);
            if (pts.length > 1) s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" style="fill:none;stroke:var(--on);stroke-width:2"/>`;
            s += `<circle cx="${L.X(st.w5)}" cy="${L.Y(st.b5)}" r="8" style="fill:var(--on);stroke:var(--ink);stroke-width:2.5"/>`;
            s += plot(R, st.w5, st.b5, { id: 5, r: 4, res: false }).replace(/<text class="ak-s"[^>]*>[^<]*<\/text>/g, '');
            s += `<text class="ak-s" x="${R.x}" y="${R.y - 8}">THE LINE</text>`;
            // loss curve
            const l0 = st.curve.length ? Math.max(...st.curve.map(c => c.l)) : 1;
            s += `<rect class="ak-fr" x="${C.x}" y="${C.y}" width="${C.w}" height="${C.h}" rx="5"/><text class="ak-s" x="${C.x}" y="${C.y - 8}">LOSS PER EPOCH</text><text class="ak-s" x="${C.x + C.w}" y="${C.y + C.h + 15}" text-anchor="end">epoch ${st.ep}</text>`;
            if (st.curve.length > 1) { const N = Math.max(60, st.curve.length); s += `<polyline points="${st.curve.map((c, i) => `${C.x + i / N * C.w},${C.y + C.h - Math.sqrt(c.l / l0) * (C.h - 6)}`).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2.5"/>`; }
            s += `<text class="ak-b" x="520" y="70">loss</text><text x="520" y="100" style="font:800 24px var(--mono);fill:var(--ink)">${f2(mse(st.w5, st.b5))}</text><text class="ak-s" x="520" y="124">best ${f2(LOPT)}</text>`;
            s += `<text class="ak-s" x="520" y="160">w ${f2(st.w5)}</text><text class="ak-s" x="520" y="178">b ${f2(st.b5)}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const step = () => { const [gw, gb] = grad(st.w5, st.b5); st.w5 -= st.lr5 * gw; st.b5 -= st.lr5 * gb; st.ep++; st.curve.push({ w: st.w5, b: st.b5, l: mse(st.w5, st.b5) });
            if (Math.abs(st.w5) > 40) { stop(); api.toast('Diverged: lower the learning rate'); st.w5 = 0; st.b5 = 0; }
            if (mse(st.w5, st.b5) < LOPT + 0.005 && st.curve.length > 1 && st.curve[st.curve.length - 2].l >= LOPT + 0.005) api.toast(`Converged after <b>${st.ep}</b> epochs`);
            draw(); api.refresh(); };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Train'; };
          K.drag(api, { down: p => { if (p.x < L.x || p.x > L.x + L.w || p.y < L.y || p.y > L.y + L.h) return false; stop(); st.w5 = L.ix(p.x); st.b5 = L.iy(p.y); st.ep = 0; st.curve = [{ w: st.w5, b: st.b5, l: mse(st.w5, st.b5) }]; draw(); api.refresh(); return false; } });
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Train</button><button class="sbtn" data-a="ep">+1 epoch</button><span class="slider">lr <input type="range" min="0.02" max="0.3" step="0.01" value="${st.lr5}" id="lrn-lr5"><b>${st.lr5}</b></span><button class="sbtn" data-a="rs">Reset</button>`, 'bottom');
          const lr = o.querySelector('#lrn-lr5'); lr.oninput = () => { st.lr5 = +lr.value; lr.nextElementSibling.textContent = st.lr5; api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'run') { if (timer) return stop(); timer = setInterval(() => { step(); if (st.ep > 400) stop(); }, 60); b.textContent = '⏸ Pause'; }
            if (a === 'ep') { stop(); step(); }
            if (a === 'rs') { stop(); st.w5 = -0.5; st.b5 = 4; st.ep = 0; st.curve = []; draw(); api.refresh(); } });
          api.onLeave(stop);
          if (!st.curve.length) st.curve = [{ w: st.w5, b: st.b5, l: mse(st.w5, st.b5) }];
          draw();
        },
        code: st => ({ title: 'Full-batch gradient descent', lines: ['<span class="k">for</span> epoch <span class="k">in</span> range(epochs):', '    err = (w * X + b) - y', '    dw = <span class="n">2</span> * np.mean(err * X)', '    db = <span class="n">2</span> * np.mean(err)', `    w -= <span class="n">${st.lr5}</span> * dw`, `    b -= <span class="n">${st.lr5}</span> * db`, '', `<span class="c"># epoch ${st.ep}: loss ${f2(mse(st.w5, st.b5))}</span>`], hl: [2, 3, 4, 5] }),
        panel: st => { const [gw, gb] = grad(st.w5, st.b5); return { title: 'Epoch ' + st.ep, rows: [{ k: 'Gradient ∂L/∂w', v: f2(gw) }, { k: 'Gradient ∂L/∂b', v: f2(gb) }, { k: 'Loss', v: f2(mse(st.w5, st.b5)), hl: true }], foot: 'Every epoch here uses all 8 houses at once. With millions of examples that\'s too slow, so lesson 6 uses small <b>mini-batches</b>.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'The derivative: which way is down', tag: 'Deep dive',
        body: `<p>How does the computer "feel" the slope? With the <b>derivative</b>: how much the loss changes when you nudge <code>w</code> a tiny bit. Positive slope means downhill is to the left; negative means right.</p>
               <p>Drag the ball along this bumpy curve, then take steps. Can you get trapped?</p>`,
        note: ['Local minima', 'Start on the right and you settle in the shallow dip, not the deepest one: a <b>local minimum</b>. In huge networks this turns out to matter less than feared, because with millions of directions there\'s almost always a way down.'],
        scene(api) {
          const st = api.st; let on = false;
          const F = K.frame(70, 40, 540, 290, [-3.2, 3.2], [0, 5]);
          const draw = () => {
            let s = K.axes(F, { xt: [-3, -2, -1, 0, 1, 2, 3], yt: [0, 1, 2, 3, 4, 5], xl: 'w →', yl: 'loss' });
            let path = ''; for (let w = -3.2; w <= 3.2; w += 0.04) path += (path ? 'L' : 'M') + F.X(w).toFixed(1) + ' ' + F.Y(Math.min(5.2, fB(w))).toFixed(1);
            s += `<clipPath id="lrn-c6"><rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}"/></clipPath><path class="ak-ln" d="${path}" clip-path="url(#lrn-c6)"/>`;
            const w = st.dw, y = fB(w), d = dB(w), kx = F.w / 6.4, ky = F.h / 5, L = 70, ang = Math.atan2(-d * ky, kx), dx = Math.cos(ang) * L, dy = Math.sin(ang) * L;
            s += `<line x1="${F.X(w) - dx}" y1="${F.Y(y) - dy}" x2="${F.X(w) + dx}" y2="${F.Y(y) + dy}" style="stroke:var(--accent);stroke-width:3"/>`;
            const dir = d > 0 ? -1 : 1;
            if (Math.abs(d) > 0.02) s += `<path d="M${F.X(w)} ${F.Y(y) - 30} h${dir * 46}" style="stroke:var(--bad);stroke-width:3;marker-end:url(#lrn-ar)"/><defs><marker id="lrn-ar" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" style="fill:var(--bad)"/></marker></defs><text class="ak-s" x="${F.X(w) + dir * 56}" y="${F.Y(y) - 26}" text-anchor="${dir > 0 ? 'start' : 'end'}" style="fill:var(--bad)">downhill</text>`;
            s += `<circle class="ak-hd" cx="${F.X(w)}" cy="${F.Y(y)}" r="11" style="fill:var(--on)"/>`;
            s += `<text class="ak-b" x="${F.x + 14}" y="${F.y + 24}">slope = ${d >= 0 ? '+' : ''}${f2(d)}</text><text class="ak-s" x="${F.x + 14}" y="${F.y + 42}">${Math.abs(d) < 0.05 ? 'flat: a minimum (or a hilltop)' : d > 0 ? 'rising → step left' : 'falling → step right'}</text>`;
            api.svg(SVG(680, 380, s));
          };
          K.drag(api, { down: p => { if (Math.hypot(p.x - F.X(st.dw), p.y - F.Y(fB(st.dw))) > 24 && (p.y < F.y || p.y > F.y + F.h)) return false; on = true; st.dw = K.clamp(F.ix(p.x), -3, 3); draw(); api.refresh(); return true; },
            move: p => { if (!on) return; st.dw = K.clamp(F.ix(p.x), -3, 3); draw(); api.refresh(); }, up: () => { on = false; } });
          let timer = null; const stop = () => { clearInterval(timer); timer = null; };
          const o = api.overlay(`<button class="sbtn pri" data-a="1">Take a step</button><button class="sbtn" data-a="20">Roll 20 steps</button><button class="sbtn" data-a="L">Start left</button><button class="sbtn" data-a="R">Start right</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; stop();
            if (a === 'L') st.dw = -2.6; if (a === 'R') st.dw = 2.8;
            if (a === '1') st.dw = K.clamp(st.dw - st.lrB * dB(st.dw), -3, 3);
            if (a === '20') { let k = 0; timer = setInterval(() => { st.dw = K.clamp(st.dw - st.lrB * dB(st.dw), -3, 3); draw(); api.refresh(); if (++k >= 20) { stop(); api.toast(st.dw > 0 ? 'Stuck in the <b>shallow</b> dip: a local minimum' : 'Made it to the <b>deepest</b> valley'); } }, 120); }
            draw(); api.refresh(); });
          api.onLeave(stop);
          draw();
        },
        code: st => { const h = 0.001, num = (fB(st.dw + h) - fB(st.dw - h)) / (2 * h); return { title: 'Derivative two ways', lines: ['<span class="c"># nudge w a tiny bit, see the change</span>', 'h = <span class="n">0.001</span>', 'slope = (f(w + h) - f(w - h)) / (<span class="n">2</span> * h)', `<span class="c"># ≈ ${num.toFixed(4)}</span>`, '', '<span class="c"># or exactly, with calculus:</span>', '<span class="c"># f(w)  = 0.12w⁴ - 0.9w² + 0.35w + 2.2</span>', '<span class="c"># f\'(w) = 0.48w³ - 1.8w + 0.35</span>', `<span class="c"># = ${dB(st.dw).toFixed(4)}</span>`, '', 'w = w - lr * slope'], hl: [2, 10] }; },
        panel: st => ({ title: 'At this point', rows: [{ k: 'w', v: f2(st.dw) }, { k: 'loss f(w)', v: f2(fB(st.dw)) }, { k: 'slope f\'(w)', v: f2(dB(st.dw)), hl: true }, { k: 'next step', sub: 'lr = 0.1', v: (dB(st.dw) > 0 ? '← ' : '→ ') + f2(Math.abs(st.lrB * dB(st.dw))) }], foot: 'Frameworks like PyTorch compute these derivatives automatically (<b>autograd</b>), for every knob at once.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Learning = pick a <b>loss</b>, then let <b>gradient descent</b> walk the knobs downhill, epoch after epoch. Next: the artificial neuron, the building block that makes this powerful. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Mean squared error is…', o: ['The biggest error', 'The average of the squared errors', 'The number of wrong answers', 'The learning rate squared'], a: 1, why: 'Square each error, then average them.' },
          { q: 'The loss jumps higher every step and shoots off. Most likely…', o: ['Learning rate too small', 'Learning rate too big', 'Not enough data', 'The model is perfect'], a: 1, why: 'Each step overshoots the valley and lands higher: divergence.' },
          { q: 'The derivative of the loss at the current w is +3. Gradient descent will…', o: ['Increase w', 'Decrease w', 'Leave w alone', 'Reset w to 0'], a: 1, why: 'Positive slope means uphill is to the right, so step left: w − lr × 3.' },
        ],
        scene(api) {
          const L = K.frame(60, 40, 300, 300, WR, BR);
          let w = -0.5, b = 4; const pts = [[w, b]]; for (let i = 0; i < 80; i++) { const [gw, gb] = grad(w, b); w -= 0.2 * gw; b -= 0.2 * gb; pts.push([w, b]); }
          let s = landscape(L) + lsAxes(L) + `<polyline points="${pts.map(([a, c]) => L.X(a) + ',' + L.Y(c)).join(' ')}" style="fill:none;stroke:var(--on);stroke-width:2.5"/>`;
          s += plot(K.frame(420, 70, 220, 220, [0, 3], [0, 6.5]), w, b, { id: 7, r: 5 });
          api.svg(SVG(680, 390, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Loss', sub: 'one number for wrongness', v: 'MSE' }, { k: 'Landscape', sub: 'loss for every setting', v: 'valleys' }, { k: 'Gradient descent', sub: 'step against the slope', v: 'w -= lr·g' }, { k: 'Learning rate', sub: 'step size', v: 'tune it!' }, { k: 'Epoch', sub: 'one pass over the data', v: '1 pass' }],
          foot: 'Next up: <b>The Artificial Neuron</b>.' }),
      },
    ],
  });
})();
