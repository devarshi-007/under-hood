// AI Engineering · Lesson 5 · Layers & Backpropagation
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

  const sig = z => 1 / (1 + Math.exp(-z));
  const f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);

  // ---------- a real tiny MLP (tanh hidden, sigmoid output, cross-entropy, Adam) ----------
  function MLP(sizes, seed) { const r = K.rng(seed), L = [];
    for (let l = 0; l < sizes.length - 1; l++) { const a = sizes[l], b = sizes[l + 1], sc = Math.sqrt(1 / a);
      L.push({ W: Array.from({ length: b }, () => Array.from({ length: a }, () => K.gauss(r) * sc)), b: Array(b).fill(0), mW: Array.from({ length: b }, () => Array(a).fill(0)), vW: Array.from({ length: b }, () => Array(a).fill(0)), mb: Array(b).fill(0), vb: Array(b).fill(0) }); }
    return { sizes, L, t: 0 }; }
  function fwd(net, x) { const acts = [x]; let a = x;
    net.L.forEach((ly, l) => { const last = l === net.L.length - 1; a = ly.W.map((row, j) => { const z = row.reduce((s, w, i) => s + w * a[i], ly.b[j]); return last ? sig(z) : Math.tanh(z); }); acts.push(a); });
    return acts; }
  const out = (net, x, y) => { const a = fwd(net, [x, y]); return a[a.length - 1][0]; };
  function trainStep(net, data, lr) { const gW = net.L.map(ly => ly.W.map(r => r.map(() => 0))), gb = net.L.map(ly => ly.b.map(() => 0)); let loss = 0;
    data.forEach(p => { const acts = fwd(net, [p.x, p.y]), o = acts[acts.length - 1][0], q = K.clamp(o, 1e-7, 1 - 1e-7); loss -= p.c ? Math.log(q) : Math.log(1 - q);
      let d = [o - p.c];
      for (let l = net.L.length - 1; l >= 0; l--) { const ly = net.L[l], a = acts[l];
        d.forEach((dj, j) => { gb[l][j] += dj; a.forEach((ai, i) => gW[l][j][i] += dj * ai); });
        if (l > 0) d = a.map((ai, i) => d.reduce((s, dj, j) => s + dj * ly.W[j][i], 0) * (1 - ai * ai)); } });
    const n = data.length, b1 = 0.9, b2 = 0.999; net.t++;
    net.L.forEach((ly, l) => { ly.W.forEach((row, j) => row.forEach((w, i) => { const g = gW[l][j][i] / n; ly.mW[j][i] = b1 * ly.mW[j][i] + (1 - b1) * g; ly.vW[j][i] = b2 * ly.vW[j][i] + (1 - b2) * g * g; row[i] -= lr * (ly.mW[j][i] / (1 - b1 ** net.t)) / (Math.sqrt(ly.vW[j][i] / (1 - b2 ** net.t)) + 1e-8); }));
      ly.b.forEach((bb, j) => { const g = gb[l][j] / n; ly.mb[j] = b1 * ly.mb[j] + (1 - b1) * g; ly.vb[j] = b2 * ly.vb[j] + (1 - b2) * g * g; ly.b[j] -= lr * (ly.mb[j] / (1 - b1 ** net.t)) / (Math.sqrt(ly.vb[j] / (1 - b2 ** net.t)) + 1e-8); }); });
    return loss / n; }
  const acc = (net, d) => d.filter(p => (out(net, p.x, p.y) > 0.5 ? 1 : 0) === p.c).length / d.length;
  const DS = {
    circles: () => { const r = K.rng(1), o = []; for (let i = 0; i < 160; i++) { const c = i % 2, rad = c ? 0.25 + r() * 0.3 : 0.65 + r() * 0.3, a = r() * Math.PI * 2; o.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad, c }); } return o; },
    xor: () => { const r = K.rng(2), o = []; while (o.length < 160) { const x = r() * 1.8 - 0.9, y = r() * 1.8 - 0.9; if (Math.abs(x) < 0.08 || Math.abs(y) < 0.08) continue; o.push({ x, y, c: x * y > 0 ? 0 : 1 }); } return o; },
    spiral: () => { const r = K.rng(3), o = []; for (let i = 0; i < 160; i++) { const c = i % 2, t = (i >> 1) / 80 * 3.2 + 0.3, rad = t / 3.6, a = t * 1.9 + c * Math.PI; o.push({ x: Math.cos(a) * rad + K.gauss(r) * 0.03, y: Math.sin(a) * rad + K.gauss(r) * 0.03, c }); } return o; },
  };
  const ARCH = { none: [2, 1], small: [2, 4, 1], deep: [2, 8, 8, 1] };
  const ARCHN = { none: 'no hidden layer', small: '1 layer × 4', deep: '2 layers × 8' };
  const nParams = sz => sz.slice(1).reduce((a, b, i) => a + b * sz[i] + b, 0);

  // ---------- generic network diagram ----------
  const colA = v => K.mix((v + 1) / 2);   // -1 teal … +1 amber
  function diagram(sizes, o = {}) {
    const x0 = o.x0 || 60, x1 = o.x1 || 620, y0 = o.y0 || 40, y1 = o.y1 || 330, L = sizes.length, X = l => x0 + (x1 - x0) * l / (L - 1);
    const Y = (l, j) => { const n = sizes[l], sp = Math.min(o.maxSp || 60, (y1 - y0) / Math.max(1, n - 1)); return (y0 + y1) / 2 + (j - (n - 1) / 2) * sp; };
    let s = '';
    for (let l = 0; l < L - 1; l++) for (let j = 0; j < sizes[l + 1]; j++) for (let i = 0; i < sizes[l]; i++) s += o.edge ? o.edge(l, i, j, X(l), Y(l, i), X(l + 1), Y(l + 1, j)) : `<line x1="${X(l)}" y1="${Y(l, i)}" x2="${X(l + 1)}" y2="${Y(l + 1, j)}" style="stroke:var(--ink3);stroke-width:1.2;stroke-opacity:.5"/>`;
    for (let l = 0; l < L; l++) for (let j = 0; j < sizes[l]; j++) s += o.node ? o.node(l, j, X(l), Y(l, j)) : `<circle cx="${X(l)}" cy="${Y(l, j)}" r="${o.r || 13}" style="fill:var(--panel);stroke:var(--ink);stroke-width:2"/>`;
    return s;
  }

  // ---------- forward-pass demo net 2-3-2-1 ----------
  const FNET = (() => { const n = MLP([2, 3, 2, 1], 11); n.L[0].b = [0.2, -0.3, 0.1]; n.L[1].b = [0.1, -0.2]; return n; })();

  // ---------- backprop demo: 2-2-1, all sigmoid, L = (o - y)² ----------
  const BX = [1, 0.5], BY = 1;
  const bpInit = () => ({ W1: [[0.5, -0.4], [-0.3, 0.8]], b1: [0, 0], W2: [0.6, -0.5], b2: 0 });
  function bpFwd(P) { const z1 = P.W1.map((r, j) => r[0] * BX[0] + r[1] * BX[1] + P.b1[j]), h = z1.map(sig), o = sig(P.W2[0] * h[0] + P.W2[1] * h[1] + P.b2); return { h, o, L: (o - BY) ** 2 }; }
  function bpGrad(P) { const { h, o } = bpFwd(P), d2 = 2 * (o - BY) * o * (1 - o), gW2 = h.map(v => d2 * v), d1 = h.map((v, j) => d2 * P.W2[j] * v * (1 - v)), gW1 = d1.map(d => BX.map(x => d * x)); return { d2, gW2, gb2: d2, d1, gW1, gb1: d1 }; }

  // ---------- chain rule ----------
  const CX = 1.5, CB = 0.5, CYT = 1;
  const chain = w => { const u = w * CX, z = u + CB, a = sig(z), L = (a - CYT) ** 2, dLa = 2 * (a - CYT), daz = a * (1 - a), dzu = 1, duw = CX; return { u, z, a, L, dLa, daz, dzu, duw, dLz: dLa * daz, dLu: dLa * daz * dzu, dLw: dLa * daz * dzu * duw }; };

  Course.register({
    id: 'networks',
    state: () => ({ sizes: [2, 4, 4, 1], fire: -1, probe: { x: 0.2, y: 0.85 }, showH: [true, true], fx: [0.5, -0.8], flev: 3, ds: 'circles', arch: 'deep', net: null, ep: 0, losses: [], bp: bpInit(), phase: 0, bpLog: [], cw: 0.4, cstage: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Stack neurons into layers', tag: 'Concept',
        body: `<p>One neuron draws one line. So use many: a <b>layer</b> of neurons all reading the same inputs, then another layer reading <i>their</i> outputs. Layers between input and output are <b>hidden layers</b>, and the whole thing is a <b>multi-layer perceptron</b> (MLP).</p>
               <p>Build a network and fire a signal through it.</p>`,
        note: ['Deep = many layers', '"Deep learning" just means networks with many hidden layers. Every line in the diagram is one weight, one knob to train.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const L = st.sizes.length;
            let s = diagram(st.sizes, { y0: 50, y1: 320, maxSp: 48,
              edge: (l, i, j, xa, ya, xb, yb) => `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" style="stroke:${st.fire === l ? 'var(--on)' : 'var(--ink3)'};stroke-width:${st.fire === l ? 2.2 : 1.2};stroke-opacity:${st.fire === l ? 0.9 : 0.45};${st.fire === l ? 'stroke-dasharray:8 6;animation:flow .5s linear infinite' : ''}"/>`,
              node: (l, j, x, y) => `<circle cx="${x}" cy="${y}" r="14" style="fill:${st.fire >= 0 && l <= st.fire + 1 ? 'var(--on)' : l === 0 ? 'var(--accent)' : l === L - 1 ? 'var(--ink)' : 'var(--panel)'};stroke:var(--ink);stroke-width:2"/>` });
            st.sizes.forEach((n, l) => { const x = 60 + 560 * l / (L - 1); s += `<text class="ak-s" x="${x}" y="356" text-anchor="middle">${l === 0 ? 'input' : l === L - 1 ? 'output' : 'hidden ' + l}</text><text class="ak-s" x="${x}" y="372" text-anchor="middle">${n}</text>`; });
            api.svg(SVG(680, 390, s));
          };
          const fire = () => { clearInterval(timer); st.fire = 0; draw(); timer = setInterval(() => { st.fire++; if (st.fire >= st.sizes.length - 1) { clearInterval(timer); setTimeout(() => { st.fire = -1; draw(); }, 400); } draw(); }, 450); };
          const o = api.overlay(`<button class="sbtn" data-a="-L">− layer</button><button class="sbtn" data-a="+L">+ layer</button><button class="sbtn" data-a="-W">− width</button><button class="sbtn" data-a="+W">+ width</button><button class="sbtn pri" data-a="fire">⚡ Fire</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, h = st.sizes.slice(1, -1), w = h[0] || 3;
            if (a === '+L' && h.length < 5) h.push(w); if (a === '-L' && h.length > 0) h.pop();
            if (a === '+W' && w < 7) h.fill(w + 1); if (a === '-W' && w > 1) h.fill(w - 1);
            if (a === 'fire') return fire();
            st.sizes = [2, ...h, 1]; draw(); api.refresh(); });
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => ({ title: 'The same network in PyTorch', lines: ['<span class="k">import</span> torch.nn <span class="k">as</span> nn', 'model = nn.Sequential(', ...st.sizes.slice(0, -1).flatMap((n, l) => [`    nn.Linear(<span class="n">${n}</span>, <span class="n">${st.sizes[l + 1]}</span>),`].concat(l < st.sizes.length - 2 ? ['    nn.Tanh(),'] : ['    nn.Sigmoid(),'])), ')'], hl: [] }),
        panel: st => ({ title: 'Parameter count', rows: st.sizes.slice(1).map((n, l) => ({ k: `Layer ${l + 1}`, sub: `${st.sizes[l]}×${n} weights + ${n} biases`, v: st.sizes[l] * n + n })).concat([{ k: 'Total', v: nParams(st.sizes), hl: true }]), foot: 'Real image models have millions of weights; frontier LLMs have hundreds of billions.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Two neurons crack XOR', tag: 'Play',
        body: `<p>Remember XOR, the wall one neuron couldn't climb? Give it a hidden layer of two. Neuron <b>h₁</b> draws an "OR" line, <b>h₂</b> a "NAND" line, and the output fires only where <b>both</b> agree: the strip between the lines.</p>
               <p>Drag the probe around and watch the hidden neurons vote.</p>`,
        note: ['The real trick', 'Each hidden layer <b>re-describes</b> the data in new coordinates (here: "which side of each line?") where the problem becomes easy. That\'s what "learning features" means.'],
        scene(api) {
          const st = api.st; let on = false;
          const F = K.frame(60, 40, 300, 300, [-0.5, 1.5], [-0.5, 1.5]);
          const H = (x, y) => [x + y - 0.5 >= 0 ? 1 : 0, -x - y + 1.5 >= 0 ? 1 : 0], O = (x, y) => { const [a, b] = H(x, y); return a + b - 1.5 >= 0 ? 1 : 0; };
          const line = (w1, w2, b, col, lab) => { const pts = [[-0.5, -(w1 * -0.5 + b) / w2], [1.5, -(w1 * 1.5 + b) / w2]]; return `<line x1="${F.X(pts[0][0])}" y1="${F.Y(pts[0][1])}" x2="${F.X(pts[1][0])}" y2="${F.Y(pts[1][1])}" style="stroke:${col};stroke-width:3;stroke-dasharray:7 5"/><text class="ak-b" x="${F.X(pts[1][0]) - 6}" y="${F.Y(pts[1][1]) + (lab === 'h₁' ? 18 : -8)}" text-anchor="end" style="fill:${col}">${lab}</text>`; };
          const draw = () => {
            let s = `<rect class="ak-fr" x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="6"/><clipPath id="net-c2"><rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}"/></clipPath><g clip-path="url(#net-c2)">`;
            const C = 30; for (let i = 0; i < C; i++) for (let j = 0; j < C; j++) { const x = F.ix(F.x + (i + .5) * F.w / C), y = F.iy(F.y + (j + .5) * F.h / C); s += `<rect x="${F.x + i * F.w / C}" y="${F.y + j * F.h / C}" width="${F.w / C + .6}" height="${F.h / C + .6}" style="fill:${K.mix(O(x, y))}" opacity="0.2"/>`; }
            if (st.showH[0]) s += line(1, 1, -0.5, '#4f86e8', 'h₁'); if (st.showH[1]) s += line(-1, -1, 1.5, '#d1497a', 'h₂');
            s += '</g>';
            [[0, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1]].forEach(([x, y, c]) => s += `<circle class="ak-c${c}" cx="${F.X(x)}" cy="${F.Y(y)}" r="13"/><text class="ak-w" x="${F.X(x)}" y="${F.Y(y) + 4}" text-anchor="middle" style="font-size:9px">${x},${y}</text>`);
            const p = st.probe, [h1, h2] = H(p.x, p.y), o = O(p.x, p.y);
            s += `<circle cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="9" style="fill:var(--panel);stroke:var(--ink);stroke-width:3;cursor:grab"/>`;
            // mini network
            const nx = [420, 520, 620], ny = { in: [130, 250], h: [130, 250], o: [190] };
            const ec = (on, col) => `stroke:${on ? col : 'var(--ink3)'};stroke-width:${on ? 3 : 1.5};stroke-opacity:${on ? 1 : .4}`;
            [0, 1].forEach(i => [0, 1].forEach(j => s += `<line x1="${nx[0]}" y1="${ny.in[i]}" x2="${nx[1]}" y2="${ny.h[j]}" style="${ec(true, 'var(--ink2)')}"/>`));
            [0, 1].forEach(j => s += `<line x1="${nx[1]}" y1="${ny.h[j]}" x2="${nx[2]}" y2="${ny.o[0]}" style="${ec([h1, h2][j], 'var(--on)')}"/>`);
            [['x₁', p.x], ['x₂', p.y]].forEach(([l, v], i) => s += `<circle cx="${nx[0]}" cy="${ny.in[i]}" r="24" style="fill:var(--panel);stroke:var(--ink);stroke-width:2"/><text class="ak-m" x="${nx[0]}" y="${ny.in[i] + 4}" text-anchor="middle">${f2(v)}</text><text class="ak-s" x="${nx[0]}" y="${ny.in[i] - 30}" text-anchor="middle">${l}</text>`);
            [['h₁ OR', h1, '#4f86e8'], ['h₂ NAND', h2, '#d1497a']].forEach(([l, v, c], j) => s += `<circle cx="${nx[1]}" cy="${ny.h[j]}" r="24" style="fill:${v ? c : 'var(--panel)'};stroke:${c};stroke-width:3"/><text class="ak-m" x="${nx[1]}" y="${ny.h[j] + 5}" text-anchor="middle" style="fill:${v ? '#fff' : 'var(--ink)'};font-size:15px">${v}</text><text class="ak-s" x="${nx[1]}" y="${ny.h[j] - 30}" text-anchor="middle" style="fill:${c}">${l}</text>`);
            s += `<circle cx="${nx[2]}" cy="${ny.o[0]}" r="28" style="fill:${o ? 'var(--on)' : 'var(--accent)'};stroke:var(--ink);stroke-width:2.5"/><text class="ak-w" x="${nx[2]}" y="${ny.o[0] + 6}" text-anchor="middle" style="font-size:17px">${o}</text><text class="ak-s" x="${nx[2]}" y="${ny.o[0] - 36}" text-anchor="middle">AND</text>`;
            s += `<text class="ak-t" x="520" y="320" text-anchor="middle">output 1 only if h₁ AND h₂</text>`;
            api.svg(SVG(680, 380, s));
          };
          K.drag(api, { down: p => { if (p.x < F.x || p.x > F.x + F.w || p.y < F.y || p.y > F.y + F.h) return false; on = true; st.probe = { x: F.ix(p.x), y: F.iy(p.y) }; draw(); api.refresh(); return true; },
            move: p => { if (!on) return; st.probe = { x: K.clamp(F.ix(p.x), -0.5, 1.5), y: K.clamp(F.iy(p.y), -0.5, 1.5) }; draw(); api.refresh(); }, up: () => { on = false; } });
          const o = api.overlay(`<button class="sbtn ${st.showH[0] ? 'pri' : ''}" data-h="0">show h₁ line</button><button class="sbtn ${st.showH[1] ? 'pri' : ''}" data-h="1">show h₂ line</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; const i = +b.dataset.h; st.showH[i] = !st.showH[i]; b.classList.toggle('pri', st.showH[i]); draw(); });
          draw();
        },
        code: st => { const p = st.probe, h1 = p.x + p.y - 0.5 >= 0 ? 1 : 0, h2 = -p.x - p.y + 1.5 >= 0 ? 1 : 0; return { title: 'XOR with a hidden layer', lines: ['step = <span class="k">lambda</span> z: <span class="n">1</span> <span class="k">if</span> z >= <span class="n">0</span> <span class="k">else</span> <span class="n">0</span>', '', `h1  = step( x1 + x2 - <span class="n">0.5</span>)  <span class="c"># OR   → ${h1}</span>`, `h2  = step(-x1 - x2 + <span class="n">1.5</span>)  <span class="c"># NAND → ${h2}</span>`, `out = step( h1 + h2 - <span class="n">1.5</span>)  <span class="c"># AND  → ${h1 && h2 ? 1 : 0}</span>`], hl: [2, 3, 4] }; },
        panel: st => ({ title: 'Truth table', rows: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => { const h1 = a + b >= 0.5 ? 1 : 0, h2 = a + b <= 1.5 ? 1 : 0; return { k: `${a} ${b}`, sub: `h₁=${h1} h₂=${h2}`, v: h1 && h2 ? 1 : 0, hl: Math.round(st.probe.x) === a && Math.round(st.probe.y) === b }; }), foot: 'Here the weights are set by hand. Next, a network finds its own.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The forward pass, lit up', tag: 'Concept',
        body: `<p>Running a network is called the <b>forward pass</b>. Each layer computes weighted sums of the layer before, applies its activation, and hands the results on. In maths it's one <b>matrix multiply</b> per layer.</p>
               <p>Set the inputs, then step the signal through layer by layer. Amber means positive, teal negative.</p>`,
        note: ['Why GPUs?', 'A layer is a big matrix multiply: thousands of independent multiply-adds. That\'s exactly what GPUs do in parallel, which is why deep learning took off on them.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const acts = fwd(FNET, st.fx), sz = FNET.sizes;
            let s = diagram(sz, { x0: 90, x1: 590, y0: 70, y1: 300, maxSp: 110,
              edge: (l, i, j, xa, ya, xb, yb) => { const w = FNET.L[l].W[j][i], lit = l < st.flev, c = w * acts[l][i];
                return `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" style="stroke:${lit ? (c >= 0 ? 'var(--on)' : 'var(--accent)') : 'var(--ink3)'};stroke-width:${1 + Math.abs(w) * 3};stroke-opacity:${lit ? 0.35 + Math.min(0.65, Math.abs(c)) : 0.25}"/>`; },
              node: (l, j, x, y) => { const lit = l <= st.flev, v = acts[l][j], show = l === sz.length - 1 ? v * 2 - 1 : v;
                return `<circle cx="${x}" cy="${y}" r="26" style="fill:${lit ? colA(show) : 'var(--panel)'};stroke:var(--ink);stroke-width:2.5"/><text class="ak-m" x="${x}" y="${y + 4}" text-anchor="middle" style="fill:${lit ? '#fff' : 'var(--ink3)'}">${lit ? f2(v) : '?'}</text>`; } });
            ['input', 'hidden 1 (tanh)', 'hidden 2 (tanh)', 'output (sigmoid)'].forEach((t, l) => s += `<text class="ak-s" x="${90 + 500 * l / 3}" y="350" text-anchor="middle" style="fill:${l <= st.flev ? 'var(--ink)' : 'var(--ink3)'}">${t}</text>`);
            api.svg(SVG(680, 380, s));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const o = api.overlay(`<span class="slider">x₁ <input type="range" min="-1" max="1" step="0.05" value="${st.fx[0]}" data-i="0"></span><span class="slider">x₂ <input type="range" min="-1" max="1" step="0.05" value="${st.fx[1]}" data-i="1"></span><button class="sbtn pri" data-a="go">▶ Forward pass</button><button class="sbtn" data-a="step">Step layer</button>`, 'bottom');
          o.querySelectorAll('[data-i]').forEach(inp => inp.oninput = () => { st.fx[+inp.dataset.i] = +inp.value; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; stop();
            if (b.dataset.a === 'step') st.flev = (st.flev + 1) % 4;
            else { st.flev = 0; timer = setInterval(() => { st.flev++; draw(); api.refresh(); if (st.flev >= 3) stop(); }, 550); }
            draw(); api.refresh(); });
          api.onLeave(stop);
          draw();
        },
        code: st => { const a = fwd(FNET, st.fx); return { title: 'Forward pass in numpy', lines: [`x  = [${st.fx.map(f2).join(', ')}]`, `h1 = np.tanh(W1 @ x  + b1)  <span class="c"># [${a[1].map(f2).join(', ')}]</span>`, `h2 = np.tanh(W2 @ h1 + b2)  <span class="c"># [${a[2].map(f2).join(', ')}]</span>`, `y  = sigmoid(W3 @ h2 + b3)  <span class="c"># ${f3(a[3][0])}</span>`, '', '<span class="c"># W1: 3×2, W2: 2×3, W3: 1×2</span>'], hl: st.flev > 0 ? [st.flev] : [0] }; },
        panel: st => { const a = fwd(FNET, st.fx); return { title: 'Activations', rows: [{ k: 'Input', v: a[0].map(f2).join(' '), hl: st.flev === 0 }, { k: 'Hidden 1', v: a[1].map(f2).join(' '), hl: st.flev === 1 }, { k: 'Hidden 2', v: a[2].map(f2).join(' '), hl: st.flev === 2 }, { k: 'Output', v: f3(a[3][0]), hl: st.flev === 3 }], foot: 'Edge thickness = |weight|. Brightness = how much that edge contributes right now.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Train a real network', tag: 'Play',
        body: `<p>This is a real neural network, training <b>live in your browser</b>. Every frame it runs a forward pass on all 160 points, measures the loss, works out every weight's gradient, and nudges them all.</p>
               <p>Pick a dataset and a network size, then press train. Try the spiral with no hidden layer, then with two.</p>`,
        note: ['What you\'re watching', 'The shading is the network\'s prediction everywhere. Hidden layers let it bend the boundary into curves and spirals, a straight line can\'t. In 1989 it was proved that one wide enough hidden layer can approximate any smooth function.'],
        scene(api) {
          const st = api.st; let raf = null, running = false, last = 0;
          const F = K.frame(40, 30, 320, 320, [-1.1, 1.1], [-1.1, 1.1]), C = K.frame(410, 220, 240, 100, [0, 1], [0, 1]);
          const reset = () => { st.net = MLP(ARCH[st.arch], 5); st.ep = 0; st.losses = []; };
          if (!st.net) reset();
          const data = () => DS[st.ds]();
          let D = data();
          const draw = () => {
            let s = `<rect class="ak-fr" x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="6"/>`;
            const G = 32, cw = F.w / G;
            for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const p = out(st.net, F.ix(F.x + (i + .5) * cw), F.iy(F.y + (j + .5) * cw)); s += `<rect x="${(F.x + i * cw).toFixed(1)}" y="${(F.y + j * cw).toFixed(1)}" width="${(cw + .6).toFixed(1)}" height="${(cw + .6).toFixed(1)}" style="fill:${K.mix(p)}" opacity="${0.15 + Math.abs(p - 0.5) * 0.5}"/>`; }
            D.forEach(p => s += `<circle class="ak-c${p.c}" cx="${F.X(p.x).toFixed(1)}" cy="${F.Y(p.y).toFixed(1)}" r="4.5" style="stroke-width:1"/>`);
            s += `<text class="ak-s" x="410" y="22">DATASET</text>` + ['circles', 'xor', 'spiral'].map((d, i) => `<g data-id="ds:${d}"><rect x="${410 + i * 82}" y="30" width="76" height="28" rx="7" style="fill:${st.ds === d ? 'var(--accent)' : 'var(--panel)'};stroke:${st.ds === d ? 'var(--accent)' : 'var(--line)'};stroke-width:1.5"/><text class="ak-t" x="${448 + i * 82}" y="49" text-anchor="middle" style="fill:${st.ds === d ? '#fff' : 'var(--ink)'}">${d}</text></g>`).join('');
            s += `<text class="ak-s" x="410" y="82">NETWORK</text>` + Object.keys(ARCH).map((a, i) => `<g data-id="ar:${a}"><rect x="410" y="${90 + i * 32}" width="240" height="27" rx="7" style="fill:${st.arch === a ? 'var(--accent)' : 'var(--panel)'};stroke:${st.arch === a ? 'var(--accent)' : 'var(--line)'};stroke-width:1.5"/><text class="ak-t" x="422" y="${108 + i * 32}" style="fill:${st.arch === a ? '#fff' : 'var(--ink)'}">${ARCHN[a]}</text><text class="ak-s" x="640" y="${108 + i * 32}" text-anchor="end" style="fill:${st.arch === a ? '#fff' : 'var(--ink2)'}">${nParams(ARCH[a])} params</text></g>`).join('');
            s += `<rect class="ak-fr" x="${C.x}" y="${C.y}" width="${C.w}" height="${C.h}" rx="5"/><text class="ak-s" x="${C.x}" y="${C.y - 8}">LOSS · epoch ${st.ep}</text>`;
            if (st.losses.length > 1) { const mx = Math.max(0.7, ...st.losses), N = Math.max(300, st.losses.length); s += `<polyline points="${st.losses.map((l, i) => `${(C.x + i / N * C.w).toFixed(1)},${(C.y + C.h - 4 - l / mx * (C.h - 10)).toFixed(1)}`).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2"/>`; }
            const a = acc(st.net, D);
            s += `<text class="ak-s" x="410" y="345">accuracy</text><text x="480" y="347" style="font:800 18px var(--mono);fill:${a > 0.97 ? 'var(--accent)' : 'var(--ink)'}">${Math.round(a * 100)}%</text><text class="ak-s" x="560" y="345">loss ${st.losses.length ? f3(st.losses[st.losses.length - 1]) : '–'}</text>`;
            api.svg(SVG(680, 370, s));
          };
          const loop = t => { if (!running) return; if (t - last > 45) { last = t; for (let k = 0; k < 2; k++) { st.losses.push(trainStep(st.net, D, 0.01)); st.ep++; }
              const a = acc(st.net, D); if (a === 1 && !st.won) { st.won = true; api.toast(`100% after <b>${st.ep}</b> epochs`); }
              if (st.ep >= 2000) { stopT(); if (a < 0.9) api.toast(`Stuck at ${Math.round(a * 100)}%: this network is <b>too simple</b>`); }
              draw(); api.refresh(); }
            raf = requestAnimationFrame(loop); };
          const startT = () => { running = true; st.won = false; ob.textContent = '⏸ Pause'; raf = requestAnimationFrame(loop); };
          const stopT = () => { running = false; cancelAnimationFrame(raf); ob.textContent = '▶ Train'; };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const [k, v] = g.dataset.id.split(':'); stopT();
            if (k === 'ds') { st.ds = v; D = data(); } else st.arch = v; reset(); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Train</button><button class="sbtn" data-a="rs">↺ New random weights</button>`, 'bottom');
          const ob = o.querySelector('[data-a=run]');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'run') return running ? stopT() : startT(); stopT(); st.net = MLP(ARCH[st.arch], Math.floor(Math.random() * 1e6)); st.ep = 0; st.losses = []; draw(); api.refresh(); });
          api.onLeave(stopT);
          draw();
        },
        code: st => ({ title: 'The same thing in PyTorch', lines: [`model = MLP(${JSON.stringify(ARCH[st.arch])})`, 'opt = torch.optim.Adam(model.parameters(),', '                       lr=<span class="n">0.01</span>)', '<span class="k">for</span> epoch <span class="k">in</span> range(<span class="n">2000</span>):', '    p = model(X)                  <span class="c"># forward</span>', '    loss = F.binary_cross_entropy(p, y)', '    opt.zero_grad()', '    loss.backward()               <span class="c"># backprop</span>', '    opt.step()                    <span class="c"># update</span>', '', `<span class="c"># epoch ${st.ep}</span>`], hl: st.ep ? [4, 5, 7, 8] : [] }),
        panel: st => ({ title: 'Training run', rows: [{ k: 'Dataset', v: st.ds }, { k: 'Network', v: ARCHN[st.arch] }, { k: 'Parameters', v: st.net ? nParams(ARCH[st.arch]) : '–' }, { k: 'Epoch', v: st.ep }, { k: 'Loss', v: st.losses.length ? f3(st.losses[st.losses.length - 1]) : '–', hl: true }], foot: 'Optimiser: <b>Adam</b>, a smarter gradient descent that adapts the step size per weight. The default choice today.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Backprop: blame flows backwards', tag: 'Concept',
        body: `<p>How does the network know which of its weights to fix? <b>Backpropagation</b>: start from the error at the output, then pass the <b>blame</b> backwards, layer by layer. Each weight gets a share proportional to how much it contributed.</p>
               <p>Run forward, then backward, then update. Repeat and watch the loss fall.</p>`,
        note: ['History', 'Backprop was described several times (Linnainmaa in 1970, Werbos in 1974) but became famous with Rumelhart, Hinton and Williams\'s 1986 paper. Every modern network, LLMs included, is trained with it.'],
        scene(api) {
          const st = api.st;
          const NX = { in: 90, h: 320, o: 530 }, NY = { in: [120, 260], h: [120, 260], o: [190] };
          const draw = () => {
            const P = st.bp, f = bpFwd(P), g = bpGrad(P), ph = st.phase;
            const edge = (x1, y1, x2, y2, w, gr, fr = 0.55) => { const back = ph === 2, fwdOn = ph >= 1;
              const col = back ? 'var(--bad)' : fwdOn ? 'var(--on)' : 'var(--ink3)', wd = back ? 1.5 + Math.min(8, Math.abs(gr) * 60) : 1.5 + Math.abs(w) * 3;
              const mx = x1 + (x2 - x1) * fr, my = y1 + (y2 - y1) * fr;
              return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${col};stroke-width:${wd};stroke-opacity:${ph ? 0.85 : 0.5};${ph ? `stroke-dasharray:9 6;animation:flow .5s linear infinite${back ? ' reverse' : ''}` : ''}"/>` +
                `<rect x="${mx - 34}" y="${my - 11}" width="68" height="20" rx="5" style="fill:var(--panel);stroke:${back ? 'var(--bad)' : 'var(--line)'}"/><text class="ak-s" x="${mx}" y="${my + 3}" text-anchor="middle" style="fill:${back ? 'var(--bad)' : 'var(--ink)'}">${back ? 'g ' + (gr >= 0 ? '+' : '') + f3(gr) : 'w ' + f2(w)}</text>`; };
            let s = '';
            [0, 1].forEach(i => [0, 1].forEach(j => s += edge(NX.in, NY.in[i], NX.h, NY.h[j], P.W1[j][i], g.gW1[j][i], i === j ? 0.5 : 0.27)));
            [0, 1].forEach(j => s += edge(NX.h, NY.h[j], NX.o, NY.o[0], P.W2[j], g.gW2[j]));
            const node = (x, y, top, v, sub) => `<circle cx="${x}" cy="${y}" r="28" style="fill:${ph >= 1 ? colA(v * 2 - 1) : 'var(--panel)'};stroke:var(--ink);stroke-width:2.5"/><text class="ak-m" x="${x}" y="${y + 4}" text-anchor="middle" style="fill:${ph >= 1 ? '#fff' : 'var(--ink)'}">${ph >= 1 || top === 'x' ? f2(v) : '?'}</text>` + (sub ? `<text class="ak-s" x="${x}" y="${y + 44}" text-anchor="middle" style="fill:var(--bad)">${sub}</text>` : '');
            BX.forEach((v, i) => s += `<circle cx="${NX.in}" cy="${NY.in[i]}" r="28" style="fill:var(--panel);stroke:var(--ink);stroke-width:2.5"/><text class="ak-m" x="${NX.in}" y="${NY.in[i] + 4}" text-anchor="middle">${f2(v)}</text><text class="ak-s" x="${NX.in}" y="${NY.in[i] - 36}" text-anchor="middle">x${i + 1}</text>`);
            f.h.forEach((v, j) => s += node(NX.h, NY.h[j], 'h', v, ph === 2 ? 'δ ' + f3(g.d1[j]) : '') + `<text class="ak-s" x="${NX.h}" y="${NY.h[j] - 36}" text-anchor="middle">h${j + 1}</text>`);
            s += node(NX.o, NY.o[0], 'o', f.o, ph === 2 ? 'δ ' + f3(g.d2) : '') + `<text class="ak-s" x="${NX.o}" y="${NY.o[0] - 36}" text-anchor="middle">output</text>`;
            s += `<rect x="595" y="150" width="76" height="80" rx="10" style="fill:${ph >= 1 ? 'var(--bad)' : 'var(--panel)'};stroke:var(--bad);stroke-width:2"/><text class="ak-w" x="633" y="174" text-anchor="middle" style="fill:${ph >= 1 ? '#fff' : 'var(--bad)'};font-size:11px">LOSS</text><text class="ak-w" x="633" y="196" text-anchor="middle" style="fill:${ph >= 1 ? '#fff' : 'var(--bad)'}">${ph >= 1 ? f3(f.L) : '?'}</text><text class="ak-w" x="633" y="216" text-anchor="middle" style="fill:${ph >= 1 ? '#fff' : 'var(--bad)'};font-size:10px">target ${BY}</text>`;
            s += `<line x1="558" y1="190" x2="595" y2="190" style="stroke:var(--bad);stroke-width:2"/>`;
            s += `<text class="ak-t" x="340" y="350" text-anchor="middle">${['Press Forward to run the network', 'Forward done: the output is off by ' + f3(Math.abs(f.o - BY)), 'Backward: red = gradient, thicker = more blame', 'Updated: every weight moved against its gradient'][ph]}</text>`;
            api.svg(SVG(680, 370, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="1">1 · Forward</button><button class="sbtn" data-a="2">2 · Backward</button><button class="sbtn" data-a="3">3 · Update</button><button class="sbtn" data-a="50">Train 50 rounds</button><button class="sbtn" data-a="rs">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === '1') st.phase = 1;
            if (a === '2') st.phase = st.phase >= 1 ? 2 : 1;
            if (a === '3') { if (st.phase < 2) { api.toast('Run <b>backward</b> first to get the gradients'); return; } const g = bpGrad(st.bp), lr = 2; st.bp.W1 = st.bp.W1.map((r, j) => r.map((w, i) => w - lr * g.gW1[j][i])); st.bp.b1 = st.bp.b1.map((v, j) => v - lr * g.gb1[j]); st.bp.W2 = st.bp.W2.map((w, j) => w - lr * g.gW2[j]); st.bp.b2 -= lr * g.gb2; st.phase = 3; st.bpLog.push(bpFwd(st.bp).L); }
            if (a === '50') { for (let k = 0; k < 50; k++) { const g = bpGrad(st.bp), lr = 2; st.bp.W1 = st.bp.W1.map((r, j) => r.map((w, i) => w - lr * g.gW1[j][i])); st.bp.b1 = st.bp.b1.map((v, j) => v - lr * g.gb1[j]); st.bp.W2 = st.bp.W2.map((w, j) => w - lr * g.gW2[j]); st.bp.b2 -= lr * g.gb2; st.bpLog.push(bpFwd(st.bp).L); } st.phase = 1; api.toast(`Loss is now <b>${f3(bpFwd(st.bp).L)}</b>`); }
            if (a === 'rs') { st.bp = bpInit(); st.phase = 0; st.bpLog = []; }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Backprop for this network', lines: ['<span class="c"># forward</span>', 'h = sigmoid(W1 @ x + b1)', 'o = sigmoid(W2 @ h + b2)', 'loss = (o - y) ** <span class="n">2</span>', '<span class="c"># backward: blame, output → input</span>', 'd2 = <span class="n">2</span>*(o - y) * o*(<span class="n">1</span> - o)', 'gW2 = d2 * h', 'd1 = d2 * W2 * h*(<span class="n">1</span> - h)', 'gW1 = np.outer(d1, x)', '<span class="c"># update</span>', 'W1 -= lr * gW1;  W2 -= lr * gW2'], hl: [[], [1, 2, 3], [5, 6, 7, 8], [10]][st.phase] }),
        panel: st => { const f = bpFwd(st.bp); return { title: 'One training example', rows: [{ k: 'Input x', v: BX.join(', ') }, { k: 'Target y', v: BY }, { k: 'Output', v: f3(f.o) }, { k: 'Loss', v: f3(f.L), hl: true }, { k: 'Updates so far', v: st.bpLog.length }], foot: 'Notice: weights whose input was small get little blame. No input, no responsibility.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'The chain rule', tag: 'Deep dive',
        body: `<p>Backprop is just the <b>chain rule</b> from calculus, applied over and over. If <code>w</code> affects <code>u</code>, which affects <code>z</code>, which affects the loss, then the effect of <code>w</code> on the loss is the <b>product</b> of each small link's slope.</p>
               <p>Run the backward pass along this chain. Then check it against a brute-force nudge.</p>`,
        note: ['Autograd', 'PyTorch records every operation in the forward pass as a graph like this one. <code>loss.backward()</code> walks it in reverse, multiplying local slopes: exactly what you see here, for billions of weights.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const c = chain(st.cw), k = st.cstage;
            const nodes = [['w', st.cw, c.dLw], ['u', c.u, c.dLu], ['z', c.z, c.dLz], ['a', c.a, c.dLa], ['L', c.L, 1]];
            const ops = [['× x', `x = ${CX}`, c.duw], ['+ b', `b = ${CB}`, c.dzu], ['σ', 'sigmoid', c.daz], ['(a − y)²', `y = ${CYT}`, c.dLa]];
            let s = `<text class="ak-s" x="20" y="60">FORWARD VALUE</text><text class="ak-s" x="20" y="284" style="fill:var(--bad)">BLAME = ∂L/∂(node)</text>`;
            nodes.forEach(([n, v, g], i) => { const x = 60 + i * 140, lit = k >= 5 - i; // backward reveals from L (i=4) to w (i=0)
              s += `<circle cx="${x}" cy="130" r="30" style="fill:${i === 0 ? 'var(--on)' : i === 4 ? 'var(--bad)' : 'var(--face-l)'};stroke:var(--stroke);stroke-width:2.5"/><text class="ak-w" x="${x}" y="126" text-anchor="middle" style="font-size:14px">${n}</text><text class="ak-w" x="${x}" y="143" text-anchor="middle" style="font-size:10px">${f3(v)}</text>`;
              s += `<rect x="${x - 44}" y="232" width="88" height="30" rx="7" style="fill:${lit ? 'var(--bad)' : 'var(--panel)'};stroke:var(--bad);stroke-width:1.5"/><text class="ak-w" x="${x}" y="252" text-anchor="middle" style="fill:${lit ? '#fff' : 'var(--ink3)'}">${lit ? (g >= 0 ? '+' : '') + f3(g) : '?'}</text>`; });
            ops.forEach(([op, sub, d], i) => { const x = 130 + i * 140, lit = k >= 4 - i;
              s += `<line x1="${x - 40}" y1="130" x2="${x + 40}" y2="130" style="stroke:var(--ink3);stroke-width:2.5"/><rect x="${x - 34}" y="114" width="68" height="32" rx="8" style="fill:var(--panel);stroke:var(--ink);stroke-width:1.5"/><text class="ak-m" x="${x}" y="135" text-anchor="middle">${op}</text><text class="ak-s" x="${x}" y="100" text-anchor="middle">${sub}</text>`;
              s += `<text class="ak-s" x="${x}" y="196" text-anchor="middle" style="fill:${lit ? 'var(--bad)' : 'var(--ink3)'}">local slope</text><text class="ak-m" x="${x}" y="214" text-anchor="middle" style="fill:${lit ? 'var(--bad)' : 'var(--ink3)'}">× ${f3(d)}</text>`;
              if (lit) s += `<path d="M${x + 26} 247 L${x - 18} 247" style="stroke:var(--bad);stroke-width:2;marker-end:url(#net-ar)"/>`; });
            s += `<defs><marker id="net-ar" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" style="fill:var(--bad)"/></marker></defs>`;
            const h = 1e-4, num = (chain(st.cw + h).L - chain(st.cw - h).L) / (2 * h);
            if (k >= 5) s += `<rect class="ak-fr" x="120" y="296" width="440" height="56" rx="10" style="stroke:var(--accent);stroke-width:2"/><text class="ak-t" x="340" y="318" text-anchor="middle">chain rule: ∂L/∂w = ${f3(c.dLa)} × ${f3(c.daz)} × 1 × ${CX} = <tspan style="font-weight:800">${f3(c.dLw)}</tspan></text><text class="ak-t" x="340" y="340" text-anchor="middle">brute-force nudge: (L(w+h) − L(w−h)) / 2h = <tspan style="font-weight:800">${f3(num)}</tspan> ✓</text>`;
            api.svg(SVG(680, 370, s));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const o = api.overlay(`<span class="slider">w <input type="range" min="-3" max="3" step="0.05" value="${st.cw}" id="net-w"><b>${f2(st.cw)}</b></span><button class="sbtn pri" data-a="go">◀ Backward pass</button><button class="sbtn" data-a="step">One link</button>`, 'bottom');
          const w = o.querySelector('#net-w'); w.oninput = () => { st.cw = +w.value; w.nextElementSibling.textContent = f2(st.cw); draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; stop();
            if (b.dataset.a === 'step') { st.cstage = (st.cstage + 1) % 6; draw(); api.refresh(); return; }
            st.cstage = 1; draw(); timer = setInterval(() => { st.cstage++; draw(); api.refresh(); if (st.cstage >= 5) { stop(); api.toast('Chain rule and brute force <b>agree</b>'); } }, 600); });
          api.onLeave(stop);
          draw();
        },
        code: st => { const c = chain(st.cw); return { title: 'Autograd does this for you', lines: ['<span class="k">import</span> torch', `w = torch.tensor(<span class="n">${f2(st.cw)}</span>, requires_grad=<span class="n">True</span>)`, `u = w * <span class="n">${CX}</span>`, `z = u + <span class="n">${CB}</span>`, 'a = torch.sigmoid(z)', `L = (a - <span class="n">${CYT}</span>) ** <span class="n">2</span>`, 'L.backward()', `w.grad   <span class="c"># ${c.dLw.toFixed(4)}</span>`], hl: st.cstage >= 5 ? [6, 7] : [2, 3, 4, 5] }; },
        panel: st => { const c = chain(st.cw); return { title: 'Links in the chain', rows: [{ k: '∂L/∂a', sub: '2(a − y)', v: f3(c.dLa) }, { k: '∂a/∂z', sub: 'a(1 − a)', v: f3(c.daz) }, { k: '∂z/∂u', sub: '+b', v: '1.000' }, { k: '∂u/∂w', sub: '×x', v: f3(c.duw) }, { k: '∂L/∂w', sub: 'product', v: f3(c.dLw), hl: true }], foot: 'Sigmoid\'s slope a(1 − a) is at most 0.25. Multiply many of those and the blame fades: the <b>vanishing gradient</b> problem, one reason ReLU won.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Stack neurons into layers, run a <b>forward pass</b>, measure the loss, send blame back with <b>backprop</b>, step every weight downhill. That loop trains everything from this toy to GPT. Next: making it work in practice. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why can a network with a hidden layer solve XOR when one neuron can\'t?', o: ['It uses a bigger learning rate', 'Hidden neurons draw several lines that the output combines', 'It memorises the four points', 'It uses no weights'], a: 1, why: 'Two lines plus an AND carve out the XOR strip.' },
          { q: 'Backpropagation computes…', o: ['The network\'s output', 'The gradient of the loss for every weight, from output back to input', 'The training data', 'The best architecture'], a: 1, why: 'It sends blame backwards with the chain rule.' },
          { q: 'If u = 3w and L = u², what is ∂L/∂w at w = 1?', o: ['3', '6', '18', '9'], a: 2, why: 'u = 3, ∂L/∂u = 2u = 6, ∂u/∂w = 3, so 6 × 3 = 18.' },
        ],
        scene(api) {
          const st = api.st;
          let s = diagram([2, 5, 5, 1], { x0: 80, x1: 600, y0: 60, y1: 300, maxSp: 55,
            edge: (l, i, j, xa, ya, xb, yb) => `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" style="stroke:${(i + j + l) % 3 ? 'var(--on)' : 'var(--accent)'};stroke-width:1.6;stroke-opacity:.55"/>`,
            node: (l, j, x, y) => `<circle cx="${x}" cy="${y}" r="15" style="fill:${l === 0 ? 'var(--accent)' : l === 3 ? 'var(--on)' : 'var(--panel)'};stroke:var(--ink);stroke-width:2"/>` });
          s += `<text class="ak-b" x="340" y="34" text-anchor="middle" style="fill:var(--on)">forward → predictions</text><text class="ak-b" x="340" y="345" text-anchor="middle" style="fill:var(--bad)">← backward: gradients</text>`;
          api.svg(SVG(680, 370, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Layers', sub: 'hidden = in between', v: 'MLP' }, { k: 'Forward pass', sub: 'matrix multiply + activation', v: 'tanh(Wx+b)' }, { k: 'Training', sub: 'live, in your browser', v: 'Adam' }, { k: 'Backprop', sub: 'blame flows back', v: '1986' }, { k: 'Chain rule', sub: 'multiply local slopes', v: '∂L/∂w' }],
          foot: 'Next up: <b>Training in Practice</b>.' }),
      },
    ],
  });
})();
