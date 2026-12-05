// AI Engineering · Lesson 4 · The Artificial Neuron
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

  const f2 = v => (v >= 0 ? ' ' : '') + v.toFixed(2);
  const sig = z => 1 / (1 + Math.exp(-z));
  const ACT = { step: z => z >= 0 ? 1 : 0, sigmoid: sig, tanh: Math.tanh, relu: z => Math.max(0, z) };
  const ACTD = { step: 'z ≥ 0 ? 1 : 0', sigmoid: '1 / (1 + e^-z)', tanh: 'tanh(z)', relu: 'max(0, z)' };

  // beach decision
  const INS = [['Sunny?', '☀️'], ['Friends going?', '👫'], ['Exam tomorrow?', '📚']];

  // 2-D separable data in [-1, 1]²
  const mkData = (seed, n = 24, sep = true) => { const r = K.rng(seed), out = [], a = r() * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a), off = (r() - 0.5) * 0.4;
    while (out.length < n) { const x = r() * 1.8 - 0.9, y = r() * 1.8 - 0.9, d = nx * x + ny * y + off; if (sep && Math.abs(d) < 0.12) continue; out.push({ x, y, c: (d + (sep ? 0 : K.gauss(r) * 0.35)) > 0 ? 1 : 0 }); }
    return out; };
  const DATA2 = mkData(3);
  const XOR = [{ x: -0.6, y: -0.6, c: 0 }, { x: 0.6, y: 0.6, c: 0 }, { x: -0.6, y: 0.6, c: 1 }, { x: 0.6, y: -0.6, c: 1 }];
  const SOFT = mkData(21, 40, false);

  // plotting helpers
  const F = K.frame(70, 30, 330, 330, [-1, 1], [-1, 1]);
  function regions(Fr, fn, soft) { let s = ''; const C = 30, cw = Fr.w / C, ch = Fr.h / C;
    for (let i = 0; i < C; i++) for (let j = 0; j < C; j++) { const p = fn(Fr.ix(Fr.x + (i + .5) * cw), Fr.iy(Fr.y + (j + .5) * ch));
      s += `<rect x="${(Fr.x + i * cw).toFixed(1)}" y="${(Fr.y + j * ch).toFixed(1)}" width="${(cw + .6).toFixed(1)}" height="${(ch + .6).toFixed(1)}" style="fill:${K.mix(p)}" opacity="${soft ? 0.32 : 0.2}"/>`; }
    return s; }
  // line w1 x + w2 y + b = 0 clipped to frame
  function bline(Fr, w1, w2, b, cls = 'ak-ln') {
    const pts = []; const [x0, x1] = Fr.xr, [y0, y1] = Fr.yr;
    if (Math.abs(w2) > 1e-6) [x0, x1].forEach(x => { const y = -(w1 * x + b) / w2; if (y >= y0 && y <= y1) pts.push([x, y]); });
    if (Math.abs(w1) > 1e-6) [y0, y1].forEach(y => { const x = -(w2 * y + b) / w1; if (x >= x0 && x <= x1) pts.push([x, y]); });
    if (pts.length < 2) return '';
    return `<line class="${cls}" x1="${Fr.X(pts[0][0])}" y1="${Fr.Y(pts[0][1])}" x2="${Fr.X(pts[1][0])}" y2="${Fr.Y(pts[1][1])}"/>`;
  }
  const dots = (Fr, pts, wrong = () => false, hi = -1) => pts.map((p, i) => `<circle class="ak-c${p.c}" cx="${Fr.X(p.x)}" cy="${Fr.Y(p.y)}" r="${i === hi ? 10 : 7}" ${i === hi ? 'style="stroke:var(--ink);stroke-width:3"' : ''}/>` + (wrong(p) ? `<circle class="ak-ring" cx="${Fr.X(p.x)}" cy="${Fr.Y(p.y)}" r="12"/>` : '')).join('');
  const frameBox = Fr => `<rect class="ak-fr" x="${Fr.x}" y="${Fr.y}" width="${Fr.w}" height="${Fr.h}" rx="6"/><line class="ak-gl" x1="${Fr.X(0)}" x2="${Fr.X(0)}" y1="${Fr.y}" y2="${Fr.y + Fr.h}"/><line class="ak-gl" x1="${Fr.x}" x2="${Fr.x + Fr.w}" y1="${Fr.Y(0)}" y2="${Fr.Y(0)}"/><text class="ak-s" x="${Fr.x + Fr.w}" y="${Fr.y + Fr.h + 15}" text-anchor="end">x₁ →</text><text class="ak-s" x="${Fr.x}" y="${Fr.y - 8}">x₂ ↑</text>`;
  const pred = (w1, w2, b, p) => (w1 * p.x + w2 * p.y + b >= 0 ? 1 : 0);
  const nWrong = (w1, w2, b, pts) => pts.filter(p => pred(w1, w2, b, p) !== p.c).length;
  const side = (Fr, x, rows) => rows.map(([k, v, c], i) => `<text class="ak-s" x="${x}" y="${Fr.y + 16 + i * 40}">${k}</text><text x="${x}" y="${Fr.y + 34 + i * 40}" style="font:800 17px var(--mono);fill:${c || 'var(--ink)'}">${v}</text>`).join('');

  Course.register({
    id: 'neuron',
    state: () => ({ x: [1, 1, 0], w: [2, 1.5, -3], b: -1.5, lw1: 0.3, lw2: 1, lb: 0.2, pts: DATA2.map(p => ({ ...p })), pw: [0.1, -0.6], pb: 0.3, pi: 0, ep: 0, mist: 0, lastUpd: null, seed: 3, act: 'sigmoid', z: 0.8, sw: [0, 0], sb: 0, sep: 0, slog: [], xw1: 1, xw2: 1, xb: -0.2, best: 0, tries: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A neuron is a weighted vote', tag: 'Concept',
        body: `<p>An artificial <b>neuron</b> takes some inputs, multiplies each by a <b>weight</b> (how much it matters), adds them up with a <b>bias</b>, then decides: fire or not.</p>
               <p>Should you go to the beach? Click the inputs to switch them, slide the weights, and watch the neuron decide.</p>`,
        note: ['Inspired by biology', 'Real neurons sum electrical signals from thousands of others and fire past a threshold. McCulloch and Pitts sketched this maths version in 1943. It\'s a cartoon of the brain, but a useful one.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const z = st.x.reduce((a, x, i) => a + x * st.w[i], st.b), fire = z >= 0, cx = 400, cy = 190;
            let s = '';
            INS.forEach(([lab, ic], i) => { const y = 80 + i * 110, on = st.x[i], w = st.w[i], col = w >= 0 ? 'var(--accent)' : 'var(--bad)';
              s += `<line x1="150" y1="${y}" x2="${cx - 46}" y2="${cy}" style="stroke:${col};stroke-width:${1.5 + Math.abs(w) * 2.5};stroke-opacity:${on ? 1 : 0.25};${on ? 'stroke-dasharray:10 7;animation:flow .6s linear infinite' : ''}"/>`;
              s += `<g data-id="in${i}"><circle cx="110" cy="${y}" r="34" style="fill:${on ? 'var(--on)' : 'var(--panel)'};stroke:var(--ink);stroke-width:2.5"/><text x="110" y="${y + 9}" text-anchor="middle" style="font-size:24px">${ic}</text>`;
              s += `<text class="ak-s" x="110" y="${y + 52}" text-anchor="middle" style="fill:var(--ink)">${lab} = ${on}</text></g>`;
              const mx = (150 + cx - 46) / 2, my = (y + cy) / 2;
              s += `<rect x="${mx - 30}" y="${my - 22}" width="60" height="20" rx="6" style="fill:var(--panel);stroke:${col}"/><text class="ak-m" x="${mx}" y="${my - 8}" text-anchor="middle" style="fill:${col}">×${w.toFixed(1)}</text>`; });
            s += `<circle cx="${cx}" cy="${cy}" r="46" style="fill:var(--face-l);stroke:var(--stroke);stroke-width:3"/><text class="ak-w" x="${cx}" y="${cy - 6}" text-anchor="middle" style="font-size:13px">Σ + b</text><text class="ak-w" x="${cx}" y="${cy + 14}" text-anchor="middle" style="font-size:15px">${z.toFixed(1)}</text>`;
            s += `<text class="ak-s" x="${cx}" y="${cy + 66}" text-anchor="middle">bias b = ${st.b.toFixed(1)}</text>`;
            s += `<line x1="${cx + 46}" y1="${cy}" x2="540" y2="${cy}" style="stroke:${fire ? 'var(--on)' : 'var(--ink3)'};stroke-width:5;${fire ? 'stroke-dasharray:10 7;animation:flow .5s linear infinite' : ''}"/>`;
            s += `<text class="ak-s" x="500" y="${cy + 22}" text-anchor="middle">z ≥ 0 ?</text>`;
            if (fire) s += `<circle cx="590" cy="${cy}" r="70" fill="url(#neu-glow)"/>`;
            s += `<defs><radialGradient id="neu-glow"><stop offset="0" style="stop-color:var(--on);stop-opacity:.8"/><stop offset="1" style="stop-color:var(--on);stop-opacity:0"/></radialGradient></defs>`;
            s += `<circle cx="590" cy="${cy}" r="34" style="fill:${fire ? 'var(--on)' : 'var(--panel)'};stroke:var(--ink);stroke-width:2.5"/><text x="590" y="${cy + 9}" text-anchor="middle" style="font-size:26px">${fire ? '🏖️' : '🏠'}</text>`;
            s += `<text class="ak-b" x="590" y="${cy + 60}" text-anchor="middle">${fire ? 'Beach!' : 'Stay home'}</text>`;
            api.svg(SVG(680, 400, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const i = +g.dataset.id.slice(2), was = st.x.reduce((a, x, k) => a + x * st.w[k], st.b) >= 0; st.x[i] ^= 1; draw(); api.refresh();
            const now = st.x.reduce((a, x, k) => a + x * st.w[k], st.b) >= 0; if (now !== was) api.toast(now ? '🏖️ The neuron <b>fires</b>' : 'Below threshold: <b>no fire</b>'); });
          const o = api.overlay(st.w.map((w, i) => `<span class="slider">w${i + 1} <input type="range" min="-3" max="3" step="0.5" value="${w}" data-w="${i}"></span>`).join('') + `<span class="slider">bias <input type="range" min="-3" max="3" step="0.5" value="${st.b}" data-b></span>`, 'bottom');
          o.querySelectorAll('input').forEach(inp => inp.oninput = () => { if (inp.dataset.w != null) st.w[+inp.dataset.w] = +inp.value; else st.b = +inp.value; draw(); api.refresh(); });
          draw();
        },
        code: st => { const z = st.x.reduce((a, x, i) => a + x * st.w[i], st.b); return { title: 'One neuron', lines: [`x = [${st.x.join(', ')}]          <span class="c"># inputs</span>`, `w = [${st.w.map(v => v.toFixed(1)).join(', ')}]   <span class="c"># weights</span>`, `b = <span class="n">${st.b.toFixed(1)}</span>                <span class="c"># bias</span>`, '', `z = np.dot(w, x) + b     <span class="c"># ${z.toFixed(1)}</span>`, `out = <span class="n">1</span> <span class="k">if</span> z >= <span class="n">0</span> <span class="k">else</span> <span class="n">0</span>  <span class="c"># ${z >= 0 ? 1 : 0}</span>`], hl: [4, 5] }; },
        panel: st => { const z = st.x.reduce((a, x, i) => a + x * st.w[i], st.b); return { title: 'The vote', rows: st.x.map((x, i) => ({ k: INS[i][0], sub: `${x} × ${st.w[i].toFixed(1)}`, v: (x * st.w[i]).toFixed(1) })).concat([{ k: 'Bias', v: st.b.toFixed(1) }, { k: 'Sum z', v: z.toFixed(1), hl: true }, { k: 'Output', v: z >= 0 ? '1 (fire)' : '0' }]), foot: 'Negative weight = a reason <b>against</b>. The bias is how eager the neuron is overall.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'A neuron draws a line', tag: 'Play',
        body: `<p>With two inputs <code>x₁</code> and <code>x₂</code>, the neuron fires wherever <code>w₁x₁ + w₂x₂ + b ≥ 0</code>. The boundary where it equals zero is a <b>straight line</b>, called the <b>decision boundary</b>.</p>
               <p>Move the sliders to separate amber from teal. Ringed points are on the wrong side.</p>`,
        note: ['Geometry', 'The weights <code>(w₁, w₂)</code> set the line\'s angle (they point towards the "fire" side), and the bias slides it without turning it.'],
        scene(api) {
          const st = api.st; let done = false;
          const draw = () => {
            const { lw1: a, lw2: c, lb: b } = st, wrong = nWrong(a, c, b, DATA2);
            let s = frameBox(F) + regions(F, (x, y) => a * x + c * y + b >= 0 ? 1 : 0) + bline(F, a, c, b) + dots(F, DATA2, p => pred(a, c, b, p) !== p.c);
            const L = Math.hypot(a, c) || 1, ax = F.X(0), ay = F.Y(0);
            s += `<line x1="${ax}" y1="${ay}" x2="${ax + a / L * 50}" y2="${ay - c / L * 50}" style="stroke:var(--ink);stroke-width:2.5;marker-end:url(#neu-ar)"/><defs><marker id="neu-ar" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" style="fill:var(--ink)"/></marker></defs>`;
            s += side(F, 440, [['w₁', a.toFixed(2)], ['w₂', c.toFixed(2)], ['b', b.toFixed(2)], ['WRONG SIDE', wrong + ' / ' + DATA2.length, wrong ? 'var(--bad)' : 'var(--accent)']]);
            s += `<text class="ak-s" x="440" y="${F.y + 200}">arrow = weight vector</text><text class="ak-s" x="440" y="${F.y + 216}">(points to "fire" side)</text>`;
            api.svg(SVG(680, 390, s));
            if (!wrong && !done) { done = true; api.toast('Perfectly separated by <b>one neuron</b>'); }
          };
          const o = api.overlay([['lw1', 'w₁'], ['lw2', 'w₂'], ['lb', 'b']].map(([k, l]) => `<span class="slider">${l} <input type="range" min="-2" max="2" step="0.05" value="${st[k]}" data-k="${k}"></span>`).join(''), 'bottom');
          o.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => { st[inp.dataset.k] = +inp.value; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Classifying a point', lines: ['<span class="k">def</span> neuron(x1, x2):', `    z = <span class="n">${st.lw1.toFixed(2)}</span>*x1 + <span class="n">${st.lw2.toFixed(2)}</span>*x2 + <span class="n">${st.lb.toFixed(2)}</span>`, '    <span class="k">return</span> <span class="n">1</span> <span class="k">if</span> z >= <span class="n">0</span> <span class="k">else</span> <span class="n">0</span>', '', '<span class="c"># boundary: z = 0, a straight line</span>'], hl: [1] }),
        panel: st => ({ title: 'Your boundary', rows: [{ k: 'Amber (fire = 1)', v: DATA2.filter(p => p.c).length }, { k: 'Teal (0)', v: DATA2.filter(p => !p.c).length }, { k: 'Misclassified', v: nWrong(st.lw1, st.lw2, st.lb, DATA2), hl: true }], foot: 'With 3 inputs the boundary is a flat plane; with more, a "hyperplane". Always flat.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The perceptron learns', tag: 'Play',
        body: `<p>Hand-tuning is tedious. Rosenblatt's <b>perceptron rule</b> does it automatically: look at one point; if it's on the wrong side, <b>nudge the line</b> towards fixing it. Repeat.</p>
               <p>Step through point by point, or run it. Click the plot to add points and make it work harder.</p>`,
        note: ['1958', 'Rosenblatt\'s Mark I Perceptron learned to tell simple shapes apart using 400 light sensors and motor-driven knobs. The New York Times reported the Navy expected it to one day walk, talk and be conscious.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const [a, c] = st.pw, b = st.pb, wrong = nWrong(a, c, b, st.pts), cur = st.pi % st.pts.length;
            let s = frameBox(F) + regions(F, (x, y) => a * x + c * y + b >= 0 ? 1 : 0) + bline(F, a, c, b) + dots(F, st.pts, p => pred(a, c, b, p) !== p.c, cur);
            s += side(F, 440, [['EPOCH', st.ep], ['MISTAKES THIS EPOCH', st.mist], ['WRONG SIDE NOW', wrong + ' / ' + st.pts.length, wrong ? 'var(--bad)' : 'var(--accent)']]);
            if (st.lastUpd) s += `<text class="ak-s" x="440" y="${F.y + 150}">last point: ${st.lastUpd}</text>`;
            s += `<text class="ak-s" x="440" y="${F.y + 300}">click plot: add ${st.addc ? 'amber' : 'teal'} point</text>`;
            api.svg(SVG(680, 390, s));
          };
          const one = () => { const i = st.pi % st.pts.length, p = st.pts[i], y = p.c ? 1 : -1, z = st.pw[0] * p.x + st.pw[1] * p.y + st.pb, ok = (z >= 0 ? 1 : 0) === p.c;
            if (!ok) { st.pw[0] += 0.5 * y * p.x; st.pw[1] += 0.5 * y * p.y; st.pb += 0.5 * y; st.mist++; st.lastUpd = 'wrong → nudged'; } else st.lastUpd = 'right → no change';
            st.pi++; if (st.pi % st.pts.length === 0) { st.ep++; const m = st.mist; st.mist = 0; if (m === 0) { stop(); api.toast(`Converged! A full epoch with <b>zero mistakes</b>`); } }
            draw(); api.refresh(); };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Run'; };
          st.addc = st.addc || 0;
          api.stage.addEventListener('click', e => { const p = K.pt(api, e); if (p.x < F.x || p.x > F.x + F.w || p.y < F.y || p.y > F.y + F.h) return; st.pts.push({ x: F.ix(p.x), y: F.iy(p.y), c: st.addc }); st.addc ^= 1; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="new">New data</button><button class="sbtn" data-a="rs">Scramble line</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'run') { if (timer) return stop(); timer = setInterval(one, 140); b.textContent = '⏸ Pause'; return; }
            if (a === 'step') { stop(); one(); return; }
            stop(); if (a === 'new') { st.seed++; st.pts = mkData(st.seed * 7 + 1); }
            st.pw = [Math.random() * 2 - 1, Math.random() * 2 - 1]; st.pb = Math.random() - 0.5; st.pi = 0; st.ep = 0; st.mist = 0; st.lastUpd = null; draw(); api.refresh(); });
          api.onLeave(stop);
          draw();
        },
        code: st => { const p = st.pts[(st.pi + st.pts.length - 1) % st.pts.length]; return { title: 'The perceptron rule', lines: ['<span class="k">for</span> epoch <span class="k">in</span> range(<span class="n">100</span>):', '    <span class="k">for</span> x, y <span class="k">in</span> data:      <span class="c"># y is +1 or -1</span>', '        <span class="k">if</span> y * (w @ x + b) &lt;= <span class="n">0</span>:  <span class="c"># wrong side</span>', '            w += lr * y * x', '            b += lr * y', '', `<span class="c"># w = [${st.pw.map(v => v.toFixed(2)).join(', ')}], b = ${st.pb.toFixed(2)}</span>`], hl: st.lastUpd && st.lastUpd.startsWith('wrong') ? [2, 3, 4] : [1] }; },
        panel: st => ({ title: 'Training', rows: [{ k: 'Epoch', v: st.ep }, { k: 'Points', v: st.pts.length }, { k: 'w₁, w₂', v: st.pw.map(v => v.toFixed(2)).join(', ') }, { k: 'b', v: st.pb.toFixed(2) }, { k: 'Wrong now', v: nWrong(st.pw[0], st.pw[1], st.pb, st.pts), hl: true }], foot: 'Proven in 1962: if a separating line exists, this rule always finds one. If none exists, it never settles.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Activation functions', tag: 'Concept',
        body: `<p>The final "decide" step is the <b>activation function</b>. A hard step is all-or-nothing. Smooth ones like <b>sigmoid</b> and <b>tanh</b> give a confidence, and <b>ReLU</b> (zero below 0, straight line above) is the workhorse of modern networks.</p>
               <p>Pick one and slide <code>z</code>.</p>`,
        note: ['Why not just a step?', 'Gradient descent needs a slope. A step is flat everywhere (slope 0), so it gives no hint which way to move. Smooth activations fix that, which is what lets us train deep networks.'],
        scene(api) {
          const st = api.st;
          const G = K.frame(70, 30, 400, 320, [-5, 5], [-1.3, 1.6]);
          const draw = () => {
            let s = K.axes(G, { xt: [-4, -2, 0, 2, 4], yt: [-1, 0, 1], xl: 'z (weighted sum) →', yl: 'output' });
            s += `<clipPath id="neu-c4"><rect x="${G.x}" y="${G.y}" width="${G.w}" height="${G.h}"/></clipPath>`;
            Object.entries(ACT).forEach(([k, f]) => { let d = ''; for (let z = -5; z <= 5.001; z += 0.05) { const zz = k === 'step' && Math.abs(z) < 0.03 ? 0.0001 : z; d += (d ? 'L' : 'M') + G.X(z).toFixed(1) + ' ' + G.Y(f(zz)).toFixed(1); }
              s += `<path d="${d}" clip-path="url(#neu-c4)" style="fill:none;stroke:${k === st.act ? 'var(--accent)' : 'var(--ink3)'};stroke-width:${k === st.act ? 4 : 1.5};stroke-opacity:${k === st.act ? 1 : 0.5}"/>`; });
            const y = ACT[st.act](st.z);
            s += `<line class="ak-ln on thin dash" x1="${G.X(st.z)}" y1="${G.Y(0)}" x2="${G.X(st.z)}" y2="${G.Y(y)}"/><line class="ak-ln on thin dash" x1="${G.X(-5)}" y1="${G.Y(y)}" x2="${G.X(st.z)}" y2="${G.Y(y)}"/>`;
            s += `<circle cx="${G.X(st.z)}" cy="${G.Y(y)}" r="10" style="fill:var(--on);stroke:var(--ink);stroke-width:2.5"/>`;
            s += `<text class="ak-s" x="500" y="60">${st.act.toUpperCase()}</text><text class="ak-m" x="500" y="80">${ACTD[st.act]}</text>`;
            s += `<text class="ak-s" x="500" y="130">z</text><text x="500" y="154" style="font:800 22px var(--mono);fill:var(--ink)">${st.z.toFixed(2)}</text>`;
            s += `<text class="ak-s" x="500" y="194">output</text><text x="500" y="220" style="font:800 28px var(--mono);fill:var(--accent)">${y.toFixed(3)}</text>`;
            const range = { step: '0 or 1', sigmoid: '0 … 1', tanh: '−1 … 1', relu: '0 … ∞' }[st.act];
            s += `<text class="ak-s" x="500" y="260">range: ${range}</text>`;
            api.svg(SVG(680, 390, s));
          };
          const o = api.overlay(Object.keys(ACT).map(k => `<button class="sbtn ${st.act === k ? 'pri' : ''}" data-a="${k}">${k === 'relu' ? 'ReLU' : k}</button>`).join('') + `<span class="slider">z <input type="range" min="-5" max="5" step="0.05" value="${st.z}" id="neu-z"></span>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; st.act = b.dataset.a; o.querySelectorAll('[data-a]').forEach(z => z.classList.toggle('pri', z === b)); draw(); api.refresh(); });
          const z = o.querySelector('#neu-z'); z.oninput = () => { st.z = +z.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Activations in PyTorch', lines: ['<span class="k">import</span> torch', `z = torch.tensor(<span class="n">${st.z.toFixed(2)}</span>)`, '', '(z >= <span class="n">0</span>).float()   <span class="c"># step</span>', 'torch.sigmoid(z)', 'torch.tanh(z)', 'torch.relu(z)', '', `<span class="c"># → ${ACT[st.act](st.z).toFixed(4)}</span>`], hl: [{ step: 3, sigmoid: 4, tanh: 5, relu: 6 }[st.act]] }),
        panel: st => ({ title: 'At z = ' + st.z.toFixed(2), rows: Object.entries(ACT).map(([k, f]) => ({ k: k === 'relu' ? 'ReLU' : k, sub: ACTD[k], v: f(st.z).toFixed(3), hl: k === st.act })), foot: 'ReLU took over around 2011–2012: it\'s cheap to compute and its slope doesn\'t fade away for big inputs.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Soft neurons and their gradient', tag: 'Deep dive',
        body: `<p>Swap the step for a <b>sigmoid</b> and the neuron outputs a probability. Now there's a smooth loss to descend: <b>cross-entropy</b>, which punishes confident wrong answers hard. This setup is called <b>logistic regression</b>.</p>
               <p>These classes overlap, so no line is perfect. Train it and watch the soft boundary settle.</p>`,
        note: ['A beautiful result', 'For a sigmoid neuron with cross-entropy loss, the gradient for each weight is just <code>(prediction − label) × input</code>. The error times the input. Backprop (next lesson) generalises exactly this.'],
        scene(api) {
          const st = api.st; let timer = null;
          const G = K.frame(60, 30, 320, 320, [-1, 1], [-1, 1]), C = K.frame(430, 210, 220, 110, [0, 1], [0, 1]);
          const loss = () => SOFT.reduce((a, p) => { const q = K.clamp(sig(st.sw[0] * p.x + st.sw[1] * p.y + st.sb), 1e-6, 1 - 1e-6); return a - (p.c ? Math.log(q) : Math.log(1 - q)); }, 0) / SOFT.length;
          const draw = () => {
            const [a, c] = st.sw, b = st.sb;
            let s = frameBox(G) + regions(G, (x, y) => sig(a * x + c * y + b), true) + bline(G, a, c, b, 'ak-ln thin') + dots(G, SOFT);
            s += side(G, 430, [['EPOCH', st.sep], ['CROSS-ENTROPY LOSS', loss().toFixed(3)], ['ACCURACY', Math.round(100 * (1 - nWrong(a, c, b, SOFT) / SOFT.length)) + '%']]);
            s += `<rect class="ak-fr" x="${C.x}" y="${C.y}" width="${C.w}" height="${C.h}" rx="5"/><text class="ak-s" x="${C.x}" y="${C.y - 8}">LOSS OVER TIME</text>`;
            if (st.slog.length > 1) { const mx = Math.max(...st.slog), N = Math.max(80, st.slog.length); s += `<polyline points="${st.slog.map((l, i) => `${C.x + i / N * C.w},${C.y + C.h - 4 - l / mx * (C.h - 10)}`).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2.5"/>`; }
            api.svg(SVG(680, 390, s));
          };
          const step = () => { let gw0 = 0, gw1 = 0, gb = 0; SOFT.forEach(p => { const e = sig(st.sw[0] * p.x + st.sw[1] * p.y + st.sb) - p.c; gw0 += e * p.x; gw1 += e * p.y; gb += e; });
            const n = SOFT.length, lr = 1.5; st.sw[0] -= lr * gw0 / n; st.sw[1] -= lr * gw1 / n; st.sb -= lr * gb / n; st.sep++; st.slog.push(loss()); draw(); api.refresh(); if (st.sep === 150) { stop(); api.toast('Settled: the soft edge is where the classes <b>overlap</b>'); } };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Train'; };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Train</button><button class="sbtn" data-a="1">+1 epoch</button><button class="sbtn" data-a="rs">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'run') { if (timer) return stop(); timer = setInterval(() => { step(); if (st.sep > 400) stop(); }, 50); b.textContent = '⏸ Pause'; }
            if (a === '1') { stop(); step(); }
            if (a === 'rs') { stop(); st.sw = [0, 0]; st.sb = 0; st.sep = 0; st.slog = []; draw(); api.refresh(); } });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Logistic regression, by hand', lines: ['p = sigmoid(X @ w + b)        <span class="c"># probabilities</span>', 'loss = -np.mean(y*np.log(p)', '              + (<span class="n">1</span>-y)*np.log(<span class="n">1</span>-p))', '', 'grad_w = X.T @ (p - y) / n    <span class="c"># error × input</span>', 'grad_b = np.mean(p - y)', 'w -= lr * grad_w', 'b -= lr * grad_b', '', `<span class="c"># w = [${st.sw.map(v => v.toFixed(2)).join(', ')}], b = ${st.sb.toFixed(2)}</span>`], hl: st.sep ? [4, 5, 6, 7] : [0] }),
        panel: st => ({ title: 'Sigmoid neuron', rows: [{ k: 'w₁', v: st.sw[0].toFixed(2) }, { k: 'w₂', v: st.sw[1].toFixed(2) }, { k: 'b', v: st.sb.toFixed(2) }, { k: 'σ\'(z)', sub: 'slope of sigmoid', v: 'σ(1 − σ)', hl: true }], foot: 'Shading = predicted probability of amber. The thin line is where it equals 50%.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The XOR wall', tag: 'Story',
        body: `<p><b>XOR</b> ("one or the other, not both") puts amber in two opposite corners and teal in the other two. Try to separate them with one line.</p>
               <p>Can't? Neither can a computer: let it try thousands of random lines.</p>`,
        note: ['1969', 'Minsky and Papert\'s book <i>Perceptrons</i> proved one-layer networks can\'t learn XOR. Interest and funding faded for over a decade. The fix, as you\'ll see next lesson, is to <b>stack</b> neurons.'],
        scene(api) {
          const st = api.st; let timer = null, flick = null;
          const draw = () => {
            const { xw1: a, xw2: c, xb: b } = st, right = 4 - nWrong(a, c, b, XOR); st.best = Math.max(st.best, right);
            let s = frameBox(F) + regions(F, (x, y) => a * x + c * y + b >= 0 ? 1 : 0);
            if (flick) s += flick.map(l => bline(F, l[0], l[1], l[2], 'ak-ln thin')).join('').replace(/class="ak-ln thin"/g, 'class="ak-ln thin" style="stroke-opacity:.18"');
            s += bline(F, a, c, b) + XOR.map(p => `<circle class="ak-c${p.c}" cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="16"/>` + (pred(a, c, b, p) !== p.c ? `<circle class="ak-ring" cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="22"/>` : '')).join('');
            XOR.forEach(p => s += `<text class="ak-w" x="${F.X(p.x)}" y="${F.Y(p.y) + 4}" text-anchor="middle" style="font-size:10px">${p.x > 0 ? 1 : 0},${p.y > 0 ? 1 : 0}</text>`);
            s += side(F, 440, [['THIS LINE', right + ' / 4 right', right === 4 ? 'var(--accent)' : 'var(--bad)'], ['LINES TRIED', st.tries.toLocaleString('en-US')], ['BEST EVER', st.best + ' / 4']]);
            s += `<text class="ak-s" x="440" y="${F.y + 160}">x₁ XOR x₂</text>`;
            [['0 0', 0], ['0 1', 1], ['1 0', 1], ['1 1', 0]].forEach(([k, v], i) => s += `<text class="ak-m" x="440" y="${F.y + 182 + i * 20}">${k} → <tspan style="fill:${v ? 'var(--on)' : 'var(--accent)'}">${v}</tspan></text>`);
            api.svg(SVG(680, 390, s));
          };
          const stop = () => { clearInterval(timer); timer = null; flick = null; };
          const o = api.overlay([['xw1', 'w₁'], ['xw2', 'w₂'], ['xb', 'b']].map(([k, l]) => `<span class="slider">${l} <input type="range" min="-2" max="2" step="0.05" value="${st[k]}" data-k="${k}"></span>`).join('') + `<button class="sbtn pri" data-a="try">🎲 Try 10,000 lines</button>`, 'bottom');
          o.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => { stop(); st[inp.dataset.k] = +inp.value; st.best = Math.max(st.best, 4 - nWrong(st.xw1, st.xw2, st.xb, XOR)); draw(); api.refresh(); });
          o.querySelector('[data-a=try]').onclick = () => { stop(); let k = 0; flick = [];
            timer = setInterval(() => { for (let j = 0; j < 400; j++) { const l = [Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 2 - 1]; st.tries++; st.best = Math.max(st.best, 4 - nWrong(l[0], l[1], l[2], XOR)); if (j < 3) { flick.push(l); if (flick.length > 40) flick.shift(); } }
              draw(); api.refresh(); if (++k >= 25) { stop(); draw(); api.toast('10,000 lines, never better than <b>3 out of 4</b>'); } }, 60); };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Brute force', lines: ['best = <span class="n">0</span>', '<span class="k">for</span> _ <span class="k">in</span> range(<span class="n">10_000</span>):', '    w1, w2, b = random_line()', '    right = sum(neuron(x) == y', '                <span class="k">for</span> x, y <span class="k">in</span> XOR)', '    best = max(best, right)', '', `<span class="c"># best = ${st.best} / 4. Always.</span>`], hl: [7] }),
        panel: st => ({ title: 'XOR vs one neuron', rows: [{ k: 'Lines tried', v: st.tries.toLocaleString('en-US') }, { k: 'Best', v: st.best + ' / 4', hl: true }, { k: 'Possible?', v: 'no' }], foot: 'No straight line puts (0,1) and (1,0) on one side and (0,0) and (1,1) on the other.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A neuron is a weighted sum, plus a bias, through an activation. Alone it can only draw <b>one straight line</b>. Next: stack them into layers and train them all with backpropagation. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'A neuron computes…', o: ['The largest input', 'activation(weighted sum of inputs + bias)', 'The average of its inputs', 'A random number'], a: 1, why: 'z = w·x + b, then output = f(z).' },
          { q: 'What does the perceptron rule do when a point is classified correctly?', o: ['Nudges the line towards it', 'Nothing', 'Deletes the point', 'Doubles the weights'], a: 1, why: 'It only updates on mistakes.' },
          { q: 'Why can\'t a single neuron learn XOR?', o: ['XOR needs more data', 'Its decision boundary is one straight line, and XOR needs two', 'The learning rate is too small', 'XOR has no labels'], a: 1, why: 'No single line separates XOR\'s diagonal corners.' },
        ],
        scene(api) {
          const st = api.st, [a, c] = st.pw.every(v => v === 0) ? [1, 1] : st.pw;
          let s = frameBox(F) + regions(F, (x, y) => a * x + c * y + st.pb >= 0 ? 1 : 0) + bline(F, a, c, st.pb) + dots(F, st.pts);
          s += side(F, 440, [['ONE NEURON', '= one line'], ['TWO+ LAYERS', '= any shape'], ['NEXT', 'networks →', 'var(--accent)']]);
          api.svg(SVG(680, 390, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Neuron', sub: 'weights, bias, activation', v: 'f(w·x + b)' }, { k: 'Decision boundary', sub: 'where z = 0', v: 'a line' }, { k: 'Perceptron rule', sub: 'Rosenblatt 1958', v: 'fix mistakes' }, { k: 'Activations', sub: 'step, sigmoid, tanh', v: 'ReLU' }, { k: 'XOR', sub: 'Minsky & Papert 1969', v: 'needs layers' }],
          foot: 'Next up: <b>Layers &amp; Backpropagation</b>.' }),
      },
    ],
  });
})();
