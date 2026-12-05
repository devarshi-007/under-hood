// AI Engineering · Lesson 2 · Data as Numbers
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

  // ---------- houses ----------
  const price = h => Math.round(60 + 1.8 * h.size + 25 * h.rooms - 1.5 * h.age);
  const HOUSES0 = [{ n: 'Cottage', size: 60, rooms: 2, age: 40 }, { n: 'Townhouse', size: 110, rooms: 3, age: 15 }, { n: 'Family home', size: 170, rooms: 5, age: 8 }, { n: 'Villa', size: 240, rooms: 6, age: 2 }];

  // ---------- image ----------
  const N = 10;
  const SEVEN = (() => { const g = Array(N * N).fill(0); for (let x = 2; x <= 7; x++) g[1 * N + x] = 255; [[7, 2], [6, 3], [6, 4], [5, 5], [5, 6], [4, 7], [4, 8]].forEach(([x, y]) => g[y * N + x] = 255); [[6, 2], [5, 4], [4, 6], [3, 8]].forEach(([x, y]) => g[y * N + x] = 110); return g; })();

  // ---------- words ----------
  const VOCAB = ['the', 'cat', 'dog', 'sat', 'on', 'mat', 'ran', 'a', 'big', 'red', 'is', 'happy'];
  const toks = s => s.toLowerCase().split(/[^a-z]+/).filter(Boolean).slice(0, 8);
  const vid = w => { const i = VOCAB.indexOf(w); return i < 0 ? VOCAB.length : i; };

  // ---------- fruit scatter ----------
  const fruit0 = () => { const r = K.rng(11), p = [];
    for (let i = 0; i < 9; i++) p.push({ x: 7 + K.gauss(r) * 1.1, y: 2.5 + K.gauss(r) * 1.1, c: 0 });
    for (let i = 0; i < 9; i++) p.push({ x: 3 + K.gauss(r) * 1.1, y: 7.5 + K.gauss(r) * 1.1, c: 1 });
    return p.map(q => ({ x: K.clamp(q.x, 0.3, 9.7), y: K.clamp(q.y, 0.3, 9.7), c: q.c })); };
  const knn = (pts, x, y, k, sx = 1, sy = 1) => { const d = pts.map(p => [((p.x - x) / sx) ** 2 + ((p.y - y) / sy) ** 2, p.c]).sort((a, b) => a[0] - b[0]).slice(0, k); return d.reduce((a, q) => a + q[1], 0) / d.length; };
  function heat(F, pts, k, cols = 34, rows = 22) {
    let s = ''; const cw = F.w / cols, ch = F.h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = F.ix(F.x + (i + 0.5) * cw), y = F.iy(F.y + (j + 0.5) * ch), p = knn(pts, x, y, k, F.xr[1] - F.xr[0], F.yr[1] - F.yr[0]);
      s += `<rect x="${(F.x + i * cw).toFixed(1)}" y="${(F.y + j * ch).toFixed(1)}" width="${(cw + 0.6).toFixed(1)}" height="${(ch + 0.6).toFixed(1)}" style="fill:${K.mix(p)}" opacity="0.22"/>`; }
    return s;
  }

  // ---------- split pool ----------
  const POOL = Array.from({ length: 40 }, (_, i) => i);

  // ---------- normalisation ----------
  const NH = [{ n: 'A', size: 128, rooms: 1 }, { n: 'B', size: 150, rooms: 5 }, { n: 'C', size: 60, rooms: 2 }, { n: 'D', size: 95, rooms: 3 }, { n: 'E', size: 200, rooms: 4 }, { n: 'F', size: 240, rooms: 6 }, { n: 'G', size: 110, rooms: 4 }, { n: 'H', size: 175, rooms: 2 }, { n: 'Q', size: 130, rooms: 5, q: true }];
  const stat = k => { const v = NH.map(h => h[k]), m = v.reduce((a, b) => a + b, 0) / v.length; return { min: Math.min(...v), max: Math.max(...v), mean: m, sd: Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) }; };
  const SS = stat('size'), SR = stat('rooms');
  const norm = (h, mode) => mode === 'raw' ? [h.size, h.rooms] : mode === 'minmax' ? [(h.size - SS.min) / (SS.max - SS.min), (h.rooms - SR.min) / (SR.max - SR.min)] : [(h.size - SS.mean) / SS.sd, (h.rooms - SR.mean) / SR.sd];
  const nearest = mode => { const q = norm(NH[8], mode); return NH.slice(0, 8).map(h => { const p = norm(h, mode); return [h, Math.hypot(p[0] - q[0], p[1] - q[1])]; }).sort((a, b) => a[1] - b[1])[0]; };

  // ---------- noisy labels ----------
  const R2 = K.rng(5);
  const blob = (n, cx, cy, c) => Array.from({ length: n }, () => ({ x: cx + K.gauss(R2) * 1.5, y: cy + K.gauss(R2) * 1.5, c }));
  const CLEAN = [...blob(30, 3.5, 6.5, 0), ...blob(30, 6.5, 3.5, 1)];
  const TESTSET = [...blob(100, 3.5, 6.5, 0), ...blob(100, 6.5, 3.5, 1)];
  const FLIPR = CLEAN.map(() => R2());

  Course.register({
    id: 'data',
    state: () => ({ houses: HOUSES0.map(h => ({ ...h })), hsel: 1, img: SEVEN.slice(), erase: false, sent: 'The big cat sat on the mat', pts: fruit0(), addc: 0, k: 1, tr: 70, va: 15, seed: 1, split: null, nmode: 'raw', noise: 0, nk: 1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Everything becomes numbers', tag: 'Concept',
        body: `<p>A model can only do arithmetic, so every example must become a list of numbers called a <b>feature vector</b>. A house might be <code>[size, rooms, age]</code>, and the answer we want, its price, is the <b>label</b>.</p>
               <p>Click a house, then reshape it with the sliders. Watch its vector change.</p>`,
        note: ['Choosing features', 'Picking which numbers describe an example is called <b>feature engineering</b>. Deep learning\'s big win was learning good features from raw pixels and text by itself.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.8, -0.8, -0.4, 17.2, 7.2, 0.4, { cls: 'board' });
            st.houses.forEach((h, i) => { const w = 1.2 + h.size / 80, d = 1.2 + h.size / 110, z = 0.5 + h.rooms * 0.42, x = i * 4.3, y = 4.8 - d;
              s += `<g style="--tint:${['#7aa6c2', '#c98a6b', '#8fb07a', '#b58cc4'][i]}">` + Iso.box(x, y, 0, w, d, z, { cls: 'click ' + (st.hsel === i ? 'on' : 'tint'), id: i, extra: Iso.textL(x + w / 2, y + d, z / 2, h.n, '', 9) }) + '</g>';
              s += Iso.pill(x + w / 2, y + d / 2, z, '$' + price(h) + 'k', st.hsel === i ? 'acc' : 'soft', 34); });
            api.svg(Iso.svg(s, 30, 620, 380));
          };
          const h = () => st.houses[st.hsel];
          const o = api.overlay('', 'bottom');
          const ctl = () => { o.innerHTML = [['size', 40, 260, 'm²'], ['rooms', 1, 6, ''], ['age', 0, 80, 'yrs']].map(([k, a, b, u]) => `<span class="slider">${k} <input type="range" min="${a}" max="${b}" value="${h()[k]}" data-k="${k}"><b>${h()[k]}</b>${u}</span>`).join('');
            o.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => { h()[inp.dataset.k] = +inp.value; inp.nextElementSibling.textContent = inp.value; draw(); api.refresh(); }); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.hsel = +g.dataset.id; ctl(); draw(); api.refresh(); });
          ctl(); draw();
        },
        code: st => { const h = st.houses[st.hsel]; return { title: 'One example = one vector', lines: ['<span class="c">#        size rooms age</span>', `x = [<span class="n">${String(h.size).padStart(4, ' ')}</span>, <span class="n">${h.rooms}</span>, <span class="n">${String(h.age).padStart(3, ' ')}</span>]  <span class="c"># features</span>`, `y = <span class="n">${price(h)}</span>                  <span class="c"># label (k$)</span>`, '', '<span class="c"># a whole dataset is a table:</span>', 'X.shape  <span class="c"># (4, 3): 4 houses, 3 features</span>', 'y.shape  <span class="c"># (4,)</span>'], hl: [1, 2] }; },
        panel: st => ({ title: 'The dataset as a table', rows: st.houses.map((h, i) => ({ k: h.n, sub: `[${h.size}, ${h.rooms}, ${h.age}]`, v: '$' + price(h) + 'k', hl: i === st.hsel })), foot: 'Each row is an <b>example</b>, each column a <b>feature</b>. The prices here come from a made-up formula.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Images are grids of numbers', tag: 'Play',
        body: `<p>A greyscale image is a grid of <b>pixels</b>, each a brightness from <code>0</code> (black) to <code>255</code> (white). Flatten the grid row by row and you get one long vector.</p>
               <p>Draw on the canvas with your mouse. The numbers on the right are exactly what a model would see.</p>`,
        note: ['Real sizes', 'The classic MNIST digits are 28×28 = <b>784</b> numbers. A 12-megapixel colour photo is 12 million pixels × 3 colours (red, green, blue) = <b>36 million</b> numbers.'],
        scene(api) {
          const st = api.st; let painting = false;
          const C = 28, X0 = 30, Y0 = 50, NX = 360;
          const draw = () => {
            let s = `<text class="ak-s" x="${X0}" y="${Y0 - 12}">WHAT YOU SEE</text><text class="ak-s" x="${NX}" y="${Y0 - 12}">WHAT THE MODEL SEES</text>`;
            for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = st.img[j * N + i];
              s += `<rect x="${X0 + i * C}" y="${Y0 + j * C}" width="${C}" height="${C}" style="fill:rgb(${v},${v},${v});stroke:var(--line);stroke-width:0.5"/>`;
              s += `<text x="${NX + i * 29 + 14}" y="${Y0 + j * C + 18}" text-anchor="middle" style="font:700 ${v > 99 ? 9 : 10}px var(--mono);fill:${v ? 'var(--ink)' : 'var(--ink3)'}">${v}</text>`; }
            s += `<rect x="${X0}" y="${Y0}" width="${N * C}" height="${N * C}" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
            const flat = st.img.slice(0, 14).join(', ');
            s += `<text class="ak-s" x="${X0}" y="${Y0 + N * C + 30}">flattened: [${flat}, … ]  (${N * N} numbers)</text>`;
            api.svg(SVG(680, 380, s));
          };
          const paint = p => { const i = Math.floor((p.x - X0) / C), j = Math.floor((p.y - Y0) / C); if (i < 0 || j < 0 || i >= N || j >= N) return;
            const set = (a, b, v) => { if (a < 0 || b < 0 || a >= N || b >= N) return; const k = b * N + a; st.img[k] = st.erase ? Math.min(st.img[k], 255 - v) : Math.max(st.img[k], v); };
            set(i, j, 255); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => set(i + a, j + b, st.erase ? 255 : 90)); draw(); api.refresh(); };
          K.drag(api, { down: p => { painting = true; paint(p); return true; }, move: p => painting && paint(p), up: () => { painting = false; } });
          const o = api.overlay(`<button class="sbtn ${st.erase ? '' : 'pri'}" data-a="pen">✏️ Draw</button><button class="sbtn ${st.erase ? 'pri' : ''}" data-a="er">Erase</button><button class="sbtn" data-a="clr">Clear</button><button class="sbtn" data-a="inv">Invert</button><button class="sbtn" data-a="7">Draw a 7</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'pen' || a === 'er') { st.erase = a === 'er'; o.querySelector('[data-a=pen]').classList.toggle('pri', !st.erase); o.querySelector('[data-a=er]').classList.toggle('pri', st.erase); }
            if (a === 'clr') st.img = Array(N * N).fill(0);
            if (a === 'inv') { st.img = st.img.map(v => 255 - v); api.toast('Same picture to you, <b>every number changed</b> for the model'); }
            if (a === '7') st.img = SEVEN.slice();
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'An image in numpy', lines: ['<span class="k">import</span> numpy <span class="k">as</span> np', `img = np.array(pixels)   <span class="c"># shape (10, 10)</span>`, `img[<span class="n">1</span>, <span class="n">4</span>]   <span class="c"># row 1, col 4 → ${st.img[14]}</span>`, '', 'x = img.flatten() / <span class="n">255</span>  <span class="c"># 100 numbers, 0..1</span>', '', '<span class="c"># colour photo: (height, width, 3)</span>'], hl: [2, 4] }),
        panel: st => { const lit = st.img.filter(v => v > 0).length, mean = st.img.reduce((a, b) => a + b, 0) / st.img.length;
          return { title: 'This image', rows: [{ k: 'Shape', v: '10 × 10' }, { k: 'Vector length', v: N * N, hl: true }, { k: 'Non-zero pixels', v: lit }, { k: 'Mean brightness', v: mean.toFixed(0) }], foot: 'Models usually rescale 0–255 down to 0–1 first.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Words need encoding', tag: 'Concept',
        body: `<p>Text has no natural numbers. The simplest trick: give every word in a <b>vocabulary</b> its own slot and mark it with a 1. That's a <b>one-hot</b> vector.</p>
               <p>Type a sentence. Words outside the vocabulary fall into <code>&lt;unk&gt;</code> (unknown).</p>`,
        note: ['The catch', 'One-hot says nothing about meaning: "cat" is as different from "dog" as from "mat". Real vocabularies have ~100,000 entries, too. Lesson 7 fixes both with <b>embeddings</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const T = toks(st.sent), cols = [...VOCAB, '<unk>'], cw = 40, x0 = 120, y0 = 92, rh = 30;
            let s = `<text class="ak-s" x="${x0}" y="22">VOCABULARY (13 slots)</text>`;
            cols.forEach((c, j) => s += `<text class="ak-s" transform="translate(${x0 + j * cw + cw / 2 + 4},${y0 - 10}) rotate(-45)" style="fill:var(--ink)">${esc(c)}</text>`);
            T.forEach((w, i) => { const y = y0 + i * rh, id = vid(w);
              s += `<text class="ak-m" x="${x0 - 12}" y="${y + 19}" text-anchor="end" style="fill:${id === VOCAB.length ? 'var(--bad)' : 'var(--ink)'}">${esc(w)}</text>`;
              cols.forEach((c, j) => { const on = j === id;
                s += `<rect x="${x0 + j * cw + 2}" y="${y + 2}" width="${cw - 4}" height="${rh - 4}" rx="5" style="fill:${on ? (j === VOCAB.length ? 'var(--bad)' : 'var(--on)') : 'var(--panel)'};stroke:var(--line)"/><text x="${x0 + j * cw + cw / 2}" y="${y + 19}" text-anchor="middle" style="font:700 11px var(--mono);fill:${on ? '#2a1d00' : 'var(--ink3)'}">${on ? 1 : 0}</text>`; }); });
            const by = y0 + Math.max(T.length, 1) * rh + 18;
            s += `<text class="ak-s" x="${x0 - 12}" y="${by + 19}" text-anchor="end" style="fill:var(--accent)">bag of words</text>`;
            cols.forEach((c, j) => { const n = T.filter(w => vid(w) === j).length;
              s += `<rect x="${x0 + j * cw + 2}" y="${by + 2}" width="${cw - 4}" height="${rh - 4}" rx="5" style="fill:${n ? 'var(--accent)' : 'var(--panel2)'};stroke:var(--accent)"/><text x="${x0 + j * cw + cw / 2}" y="${by + 19}" text-anchor="middle" style="font:800 12px var(--mono);fill:${n ? '#fff' : 'var(--ink3)'}">${n}</text>`; });
            api.svg(SVG(680, Math.max(380, by + 50), s));
          };
          const o = api.overlay(`<input class="sinput" id="dat-s" value="${esc(st.sent)}" style="width:360px;font-size:15px"><button class="sbtn" data-s="The dog ran on a big red mat">dog ran</button><button class="sbtn" data-s="My cat is happy">new words</button>`, 'bottom');
          const inp = o.querySelector('#dat-s');
          inp.oninput = () => { st.sent = inp.value; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; st.sent = inp.value = b.dataset.s; draw(); api.refresh(); });
          draw();
        },
        code: st => { const T = toks(st.sent); return { title: 'One-hot encoding', lines: [`vocab = {${VOCAB.slice(0, 4).map((w, i) => `<span class="s">"${w}"</span>:<span class="n">${i}</span>`).join(', ')}, …}`, '', '<span class="k">def</span> one_hot(word):', '    v = np.zeros(len(vocab) + <span class="n">1</span>)', '    v[vocab.get(word, UNK)] = <span class="n">1</span>', '    <span class="k">return</span> v', '', `<span class="c"># ${T.length} words → shape (${T.length}, 13)</span>`], hl: [4] }; },
        panel: st => { const T = toks(st.sent); const unk = T.filter(w => vid(w) === VOCAB.length).length;
          return { title: 'Encoded sentence', rows: [{ k: 'Words', v: T.length }, { k: 'Known', v: T.length - unk }, { k: 'Unknown → &lt;unk&gt;', v: unk, hl: unk > 0 }, { k: 'Numbers used', sub: 'one-hot', v: T.length * 13 }], foot: 'Bag of words just counts: it forgets word order, so "dog bites man" = "man bites dog".' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Examples are points in space', tag: 'Play',
        body: `<p>With two features, every example is a <b>point</b> on a plane. Similar examples sit close together, so a model can label a new point by looking at its <b>nearest neighbours</b>.</p>
               <p>Click to add fruit, drag points around. The shading shows what the model would predict anywhere.</p>`,
        note: ['Higher dimensions', 'Real data has hundreds or thousands of features, so points live in a space you can\'t draw. The maths of "distance" and "nearby" works exactly the same.'],
        scene(api) {
          const st = api.st; let dragP = null;
          const F = K.frame(70, 30, 440, 320, [0, 10], [0, 10]);
          const draw = () => {
            let s = K.axes(F, { xt: [0, 5, 10], yt: [0, 5, 10], xl: 'sweetness →', yl: 'sourness ↑' }) + heat(F, st.pts, st.k);
            st.pts.forEach((p, i) => s += `<circle class="ak-c${p.c}" cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="9" style="cursor:grab;stroke-width:2"/>`);
            s += `<circle class="ak-c0" cx="540" cy="60" r="8"/><text class="ak-t" x="555" y="64">apple</text><circle class="ak-c1" cx="540" cy="88" r="8"/><text class="ak-t" x="555" y="92">lemon</text>`;
            s += `<text class="ak-s" x="530" y="130">${st.pts.length} examples</text><text class="ak-s" x="530" y="150">k = ${st.k} neighbour${st.k > 1 ? 's' : ''}</text>`;
            s += `<text class="ak-s" x="530" y="190">click: add</text><text class="ak-s" x="530" y="208">drag: move</text><text class="ak-s" x="530" y="226">double-click: delete</text>`;
            api.svg(SVG(680, 390, s));
          };
          const hit = p => st.pts.findIndex(q => Math.hypot(F.X(q.x) - p.x, F.Y(q.y) - p.y) < 12);
          let moved = false;
          K.drag(api, { down: p => { if (p.x < F.x || p.x > F.x + F.w || p.y < F.y || p.y > F.y + F.h) return false; const i = hit(p); moved = false;
              if (i >= 0) { dragP = st.pts[i]; return true; } st.pts.push({ x: F.ix(p.x), y: F.iy(p.y), c: st.addc }); draw(); api.refresh(); return false; },
            move: p => { if (!dragP) return; moved = true; dragP.x = K.clamp(F.ix(p.x), 0, 10); dragP.y = K.clamp(F.iy(p.y), 0, 10); draw(); },
            up: () => { dragP = null; api.refresh(); } });
          api.stage.addEventListener('dblclick', e => { const p = K.pt(api, e), i = hit(p); if (i >= 0) { st.pts.splice(i, 1); draw(); api.refresh(); } });
          const o = api.overlay(`<button class="sbtn ${st.addc ? '' : 'pri'}" data-c="0">+ apples</button><button class="sbtn ${st.addc ? 'pri' : ''}" data-c="1">+ lemons</button><button class="sbtn ${st.k === 1 ? 'pri' : ''}" data-k="1">k = 1</button><button class="sbtn ${st.k === 5 ? 'pri' : ''}" data-k="5">k = 5</button><button class="sbtn" data-r>Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.c) { st.addc = +b.dataset.c; o.querySelectorAll('[data-c]').forEach(z => z.classList.toggle('pri', z === b)); }
            if (b.dataset.k) { st.k = +b.dataset.k; o.querySelectorAll('[data-k]').forEach(z => z.classList.toggle('pri', z === b)); }
            if (b.hasAttribute('data-r')) st.pts = fruit0();
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'k-nearest neighbours', lines: ['<span class="k">def</span> predict(x, data, k=<span class="n">' + st.k + '</span>):', '    d = [dist(x, p) <span class="k">for</span> p <span class="k">in</span> data]', '    near = argsort(d)[:k]', '    <span class="k">return</span> majority(labels[near])', '', '<span class="k">def</span> dist(a, b):', '    <span class="k">return</span> sqrt(sum((a - b) ** <span class="n">2</span>))'], hl: [2, 3] }),
        panel: st => ({ title: 'Your dataset', rows: [{ k: 'Apples', v: st.pts.filter(p => !p.c).length }, { k: 'Lemons', v: st.pts.filter(p => p.c).length }, { k: 'Neighbours (k)', v: st.k, hl: true }], foot: 'Try dragging a lemon deep into apple land with k = 1, then switch to k = 5.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Train, validation, test', tag: 'Concept',
        body: `<p>Never grade a model on the examples it learned from: it could just memorise them. So we <b>split</b> the data. The model learns from the <b>training</b> set, we tune choices on the <b>validation</b> set, and the <b>test</b> set stays sealed until the very end.</p>
               <p>Set the split and shuffle.</p>`,
        note: ['Leakage', 'If test examples sneak into training (duplicates, or the same patient in both), scores look great and then collapse in the real world. This is called <b>data leakage</b>.'],
        scene(api) {
          const st = api.st; let raf = null;
          const target = () => { const r = K.rng(st.seed), order = POOL.slice().sort(() => r() - 0.5), nt = Math.round(40 * st.tr / 100), nv = Math.round(40 * st.va / 100), pos = {};
            order.forEach((id, k) => { const g = k < nt ? 0 : k < nt + nv ? 1 : 2, idx = g === 0 ? k : g === 1 ? k - nt : k - nt - nv, cols = g === 0 ? 7 : 4, bx = [30, 290, 470][g];
              pos[id] = { x: bx + 26 + (idx % cols) * 28, y: 226 + Math.floor(idx / cols) * 28, g }; });
            return { pos, nt, nv }; };
          const home = id => ({ x: 70 + (id % 20) * 28, y: 60 + Math.floor(id / 20) * 30 });
          let cur = {}; POOL.forEach(id => cur[id] = st.split ? target().pos[id] : home(id));
          const draw = () => {
            const T = target();
            let s = `<text class="ak-s" x="70" y="40">ALL 40 EXAMPLES</text>`;
            [['TRAIN', 30, 230, T.nt, 'var(--accent)'], ['VALIDATION', 290, 160, T.nv, 'var(--on)'], ['TEST · sealed 🔒', 470, 160, 40 - T.nt - T.nv, 'var(--bad)']].forEach(([n, x, w, c, col]) => {
              s += `<rect class="ak-fr" x="${x}" y="180" width="${w + (n === 'TRAIN' ? 0 : 0)}" height="190" rx="12" style="stroke:${col};stroke-width:2"/><text class="ak-b" x="${x + 12}" y="200" style="fill:${col}">${n}</text><text class="ak-s" x="${x + 12}" y="362">${c} examples</text>`; });
            POOL.forEach(id => { const p = cur[id], g = st.split ? T.pos[id].g : -1; s += `<circle cx="${p.x}" cy="${p.y}" r="10" style="fill:${['var(--accent)', 'var(--on)', 'var(--bad)'][g] || 'var(--ink3)'};stroke:var(--panel);stroke-width:2"/>`; });
            api.svg(SVG(680, 390, s));
          };
          const animate = () => { cancelAnimationFrame(raf); const T = target(), from = { ...cur }, t0 = performance.now();
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / 700), e = 1 - (1 - f) ** 3;
              POOL.forEach((id, k) => { const g = Math.min(1, Math.max(0, e * 1.3 - k / 40 * 0.3)), a = from[id], b = T.pos[id]; cur[id] = { x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g }; });
              draw(); if (f < 1) raf = requestAnimationFrame(fr); else POOL.forEach(id => cur[id] = T.pos[id]); };
            fr(); };
          const o = api.overlay(`<span class="slider">train <input type="range" min="50" max="85" step="5" value="${st.tr}" data-s="tr"><b>${st.tr}%</b></span><span class="slider">val <input type="range" min="5" max="30" step="5" value="${st.va}" data-s="va"><b>${st.va}%</b></span><button class="sbtn pri" data-go>🔀 Shuffle &amp; split</button>`, 'bottom');
          o.querySelectorAll('[data-s]').forEach(inp => inp.oninput = () => { st[inp.dataset.s] = +inp.value; if (st.tr + st.va > 95) { st[inp.dataset.s === 'tr' ? 'va' : 'tr'] = 95 - +inp.value; o.querySelector(`[data-s=${inp.dataset.s === 'tr' ? 'va' : 'tr'}]`).value = st[inp.dataset.s === 'tr' ? 'va' : 'tr']; }
            o.querySelectorAll('[data-s]').forEach(z => z.nextElementSibling.textContent = st[z.dataset.s] + '%'); if (st.split) animate(); else draw(); api.refresh(); });
          o.querySelector('[data-go]').onclick = () => { st.split = true; st.seed++; animate(); api.refresh(); };
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'scikit-learn style', lines: ['<span class="k">from</span> sklearn.model_selection <span class="k">import</span> \\', '    train_test_split', '', 'X_tr, X_tmp, y_tr, y_tmp = train_test_split(', `    X, y, test_size=<span class="n">${((100 - st.tr) / 100).toFixed(2)}</span>, shuffle=<span class="n">True</span>)`, 'X_val, X_te, y_val, y_te = train_test_split(', `    X_tmp, y_tmp, test_size=<span class="n">${((100 - st.tr - st.va) / Math.max(1, 100 - st.tr)).toFixed(2)}</span>)`], hl: st.split ? [3, 4, 5, 6] : [] }),
        panel: st => { const nt = Math.round(40 * st.tr / 100), nv = Math.round(40 * st.va / 100);
          return { title: 'The split', rows: [{ k: 'Train', sub: 'learn the knobs', v: nt, hl: true }, { k: 'Validation', sub: 'pick settings', v: nv }, { k: 'Test', sub: 'final exam, once', v: 40 - nt - nv }], foot: 'Typical: 70–80% train. With millions of examples, 1% for test is already plenty.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Normalisation', tag: 'Deep dive',
        body: `<p>Size runs from 60 to 240 m², rooms from 1 to 6. Measure "distance" on raw numbers and <b>size swamps rooms</b>: a one-room flat counts as house Q's twin.</p>
               <p>Rescale the features so they're comparable. Watch Q's nearest neighbour change.</p>`,
        note: ['Why it matters for training', 'Gradient descent (next lesson) also struggles when features have wildly different scales. Normalising inputs is almost always step one.'],
        scene(api) {
          const st = api.st; let raf = null, cur = null;
          const box = { x: 70, y: 40, w: 520, h: 290 };
          const place = mode => { const P = NH.map(h => norm(h, mode)); let xr, yr;
            if (mode === 'raw') { xr = [0, 260]; const span = 260 * box.h / box.w; yr = [3.5 - span / 2, 3.5 + span / 2]; }
            else if (mode === 'minmax') { xr = [-0.1, 1.1]; yr = [-0.1, 1.1]; } else { xr = [-2.4, 2.4]; yr = [-2.4, 2.4]; }
            const F = K.frame(box.x, box.y, box.w, box.h, xr, yr); return P.map(([a, b]) => [F.X(a), F.Y(b)]); };
          const draw = () => {
            const nn = nearest(st.nmode)[0], qi = 8, ni = NH.indexOf(nn);
            let s = `<rect class="ak-fr" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="6"/>`;
            s += `<text class="ak-s" x="${box.x}" y="${box.y - 10}">${{ raw: 'RAW: both axes in their own units, same scale', minmax: 'MIN-MAX: each feature squeezed into 0…1', z: 'Z-SCORE: mean 0, standard deviation 1' }[st.nmode]}</text>`;
            s += `<text class="ak-s" x="${box.x + box.w}" y="${box.y + box.h + 18}" text-anchor="end">size →</text><text class="ak-s" x="${box.x - 8}" y="${box.y + 14}" text-anchor="end">rooms ↑</text>`;
            s += `<line class="ak-ln on" x1="${cur[qi][0]}" y1="${cur[qi][1]}" x2="${cur[ni][0]}" y2="${cur[ni][1]}"/>`;
            NH.forEach((h, i) => { const [x, y] = cur[i];
              s += `<circle cx="${x}" cy="${y}" r="${h.q ? 13 : 10}" style="fill:${h.q ? 'var(--ink)' : i === ni ? 'var(--on)' : 'var(--accent)'};stroke:var(--panel);stroke-width:2"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="font:800 11px var(--mono);fill:${h.q ? 'var(--panel)' : '#fff'}">${h.n}</text>`; });
            s += `<text class="ak-t" x="${box.x}" y="${box.y + box.h + 40}">Q = 130 m², 5 rooms.  Nearest: <tspan style="font-weight:800">${nn.n} (${nn.size} m², ${nn.rooms} room${nn.rooms > 1 ? 's' : ''})</tspan></text>`;
            api.svg(SVG(680, 390, s));
          };
          const go = mode => { cancelAnimationFrame(raf); const a = cur || place(mode), b = place(mode), t0 = performance.now(); st.nmode = mode;
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / 600), e = 1 - (1 - f) ** 3; cur = a.map((p, i) => [p[0] + (b[i][0] - p[0]) * e, p[1] + (b[i][1] - p[1]) * e]); draw(); if (f < 1) raf = requestAnimationFrame(fr); };
            fr(); api.refresh(); };
          cur = place(st.nmode);
          const o = api.overlay(`<button class="sbtn" data-m="raw">Raw numbers</button><button class="sbtn" data-m="minmax">Min-max</button><button class="sbtn" data-m="z">Z-score</button>`, 'bottom');
          const mark = () => o.querySelectorAll('[data-m]').forEach(z => z.classList.toggle('pri', z.dataset.m === st.nmode));
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const was = nearest(st.nmode)[0].n; go(b.dataset.m); mark(); const now = nearest(st.nmode)[0].n; if (was !== now) api.toast(`Nearest neighbour: <b>${was} → ${now}</b>`); });
          api.onLeave(() => cancelAnimationFrame(raf));
          mark(); draw();
        },
        code: st => ({ title: 'Two common scalers', lines: ['<span class="c"># min-max: squeeze into 0..1</span>', 'x = (x - x.min()) / (x.max() - x.min())', '', '<span class="c"># z-score: mean 0, std 1</span>', 'x = (x - x.mean()) / x.std()', '', '<span class="c"># fit on TRAIN only, reuse on val/test</span>'], hl: st.nmode === 'minmax' ? [1] : st.nmode === 'z' ? [4] : [] }),
        panel: st => { const [nn, d] = nearest(st.nmode); return { title: 'Distance from Q', rows: [{ k: 'Nearest', v: nn.n, hl: true }, { k: 'Distance', v: d.toFixed(2) }, { k: 'Size mean ± sd', v: SS.mean.toFixed(0) + ' ± ' + SS.sd.toFixed(0) }, { k: 'Rooms mean ± sd', v: SR.mean.toFixed(1) + ' ± ' + SR.sd.toFixed(1) }], foot: 'Raw: A is "closest" because 2 m² of size difference outweighs 4 rooms.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Garbage in, garbage out', tag: 'Play',
        body: `<p>A model can only be as good as its labels. Real datasets have mistakes: a cat tagged "dog", a typo in a price. This is <b>label noise</b>.</p>
               <p>Slide the noise up and watch the 1-neighbour model learn the mistakes. Then let 7 neighbours vote.</p>`,
        note: ['Real world', 'Researchers found labelling errors in the test sets of famous benchmarks, including ImageNet. Cleaning data often beats a fancier model.'],
        scene(api) {
          const st = api.st;
          const F = K.frame(60, 30, 420, 320, [0, 10], [0, 10]);
          const train = () => CLEAN.map((p, i) => ({ ...p, c: FLIPR[i] < st.noise / 100 ? 1 - p.c : p.c, flip: FLIPR[i] < st.noise / 100 }));
          const acc = () => { const T = train(); return TESTSET.filter(p => (knn(T, p.x, p.y, st.nk, 10, 10) > 0.5 ? 1 : 0) === p.c).length / TESTSET.length; };
          const draw = () => {
            const T = train(); let s = K.axes(F, { xt: [0, 5, 10], yt: [0, 5, 10] }) + heat(F, T, st.nk, 36, 26);
            T.forEach(p => { if (p.x < 0 || p.x > 10 || p.y < 0 || p.y > 10) return; s += `<circle class="ak-c${p.c}" cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="7"/>`; if (p.flip) s += `<circle class="ak-ring" cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="11"/>`; });
            const a = acc();
            s += `<text class="ak-s" x="510" y="60">ACCURACY ON 200</text><text class="ak-s" x="510" y="76">CLEAN TEST POINTS</text><text x="510" y="120" style="font:800 40px var(--mono);fill:${a > 0.85 ? 'var(--accent)' : 'var(--bad)'}">${(a * 100).toFixed(0)}%</text>`;
            s += `<rect class="ak-fr2" x="510" y="140" width="140" height="14" rx="7"/><rect x="510" y="140" width="${140 * a}" height="14" rx="7" style="fill:${a > 0.85 ? 'var(--accent)' : 'var(--bad)'}"/>`;
            s += `<circle class="ak-ring" cx="520" cy="190" r="8"/><text class="ak-s" x="536" y="194">= flipped label</text><text class="ak-s" x="510" y="224">${T.filter(p => p.flip).length} of 60 wrong</text>`;
            api.svg(SVG(680, 390, s));
          };
          let warned = false;
          const o = api.overlay(`<span class="slider">label noise <input type="range" min="0" max="45" step="5" value="${st.noise}" id="dat-n"><b>${st.noise}%</b></span><button class="sbtn ${st.nk === 1 ? 'pri' : ''}" data-k="1">1 neighbour</button><button class="sbtn ${st.nk === 7 ? 'pri' : ''}" data-k="7">7 neighbours</button>`, 'bottom');
          const n = o.querySelector('#dat-n');
          n.oninput = () => { st.noise = +n.value; n.nextElementSibling.textContent = st.noise + '%'; draw(); api.refresh(); if (!warned && st.noise >= 25 && st.nk === 1) { warned = true; api.toast('The model faithfully learns every <b>mistake</b>'); } };
          o.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st.nk = +b.dataset.k; o.querySelectorAll('[data-k]').forEach(z => z.classList.toggle('pri', z === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Simulating bad labels', lines: ['flip = rng.random(len(y)) &lt; noise', 'y_noisy = np.where(flip, <span class="n">1</span> - y, y)', '', `model = KNN(k=<span class="n">${st.nk}</span>).fit(X, y_noisy)`, 'model.score(X_test, y_test)', '', `<span class="c"># noise = ${st.noise}%</span>`], hl: [0, 1] }),
        panel: st => ({ title: 'Noise vs accuracy', rows: [0, 15, 30, 45].map(nz => { const T = CLEAN.map((p, i) => ({ ...p, c: FLIPR[i] < nz / 100 ? 1 - p.c : p.c })); const a = TESTSET.filter(p => (knn(T, p.x, p.y, st.nk, 10, 10) > 0.5 ? 1 : 0) === p.c).length / 2; return { k: nz + '% noise', sub: 'k = ' + st.nk, v: a.toFixed(0) + '%', hl: nz === st.noise }; }), foot: 'Averaging over more neighbours smooths away isolated mistakes, up to a point.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Houses, images and words all become <b>vectors</b>; examples become points; and the data you feed in decides what comes out. Next: how a model actually learns from those points. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'A 28×28 greyscale image becomes a vector of length…', o: ['28', '56', '784', '2,352'], a: 2, why: '28 × 28 = 784 pixel brightnesses.' },
          { q: 'Why keep a test set the model never trains on?', o: ['To save memory', 'To measure how it does on new, unseen data', 'Because training is slow', 'To store labels'], a: 1, why: 'Scoring on training data rewards memorising, not generalising.' },
          { q: 'Size is in m² (50–250), rooms are 1–6. Before a distance-based model you should…', o: ['Delete the rooms column', 'Normalise both features', 'Square the sizes', 'Nothing'], a: 1, why: 'Otherwise the big-number feature dominates every distance.' },
        ],
        scene(api) {
          Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 14, 5, 0.4, { cls: 'board' });
          [['HOUSE', 0], ['IMAGE', 3.4], ['WORDS', 6.8]].forEach(([n, x]) => s += Iso.box(x, 0.5, 0, 2.4, 2.4, 1.2, { cls: 'plain', extra: Iso.textL(x + 1.2, 2.9, 0.6, n, '', 11) }));
          s += Iso.line([[9.4, 1.7, 0.4], [10.6, 1.7, 0.4]], 'wire live');
          for (let k = 0; k < 4; k++) s += Iso.box(10.8 + k * 0.7, 1.2, 0, 0.6, 1, 0.5 + (k % 3) * 0.4, { cls: 'on' });
          s += Iso.pill(12.2, 1.7, 1.6, '[0.3, 0.9, 0.1, …]', 'acc', 50);
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Feature vector', sub: 'one example', v: '[x1, x2, …]' }, { k: 'Images', sub: 'pixels 0–255', v: 'H × W × 3' }, { k: 'One-hot', sub: 'words → slots', v: '0 0 1 0' }, { k: 'Splits', sub: 'train / val / test', v: '70/15/15' }, { k: 'Normalise', sub: 'comparable scales', v: 'z-score' }, { k: 'Label noise', sub: 'garbage in…', v: '…garbage out' }],
          foot: 'Next up: <b>How Machines Learn</b>.' }),
      },
    ],
  });
})();
