// Lesson · GPUs & Parallelism
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage.gpu-still svg.scene{animation:none}
    svg .box.gpu-busy .ft{fill:var(--on)} svg .box.gpu-busy .fr{fill:url(#hatchOn)}
    svg .box.gpu-ok .ft{fill:var(--accent)} svg .box.gpu-idle .ft{fill:var(--panel2)} svg .box.gpu-idle .fr{fill:var(--face-l)}
    .gpu-f text{font-family:var(--mono);font-weight:700;font-size:14px;fill:var(--ink)}
    .gpu-f .sub{fill:var(--ink2);font-size:12px} .gpu-f .cell{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    .gpu-f .cell.a{fill:var(--accent-soft);stroke:var(--accent)} .gpu-f .cell.b{fill:var(--on-soft);stroke:var(--on)} .gpu-f .cell.c{fill:var(--on);stroke:var(--ink)}
    .gpu-f .cell.done{fill:var(--accent);stroke:var(--accent-ink)} .gpu-f .cell.done+text{fill:#fff}
    .gpu-f .vert{fill:var(--on);stroke:var(--ink);stroke-width:1.5} .gpu-f .edge{fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round}
    .gpu-f .frame{fill:none;stroke:var(--line);stroke-width:1.5}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const put = (api, html) => { if (api.stage.dataset.drawn) api.stage.classList.add('gpu-still'); api.stage.dataset.drawn = 1; api.svg(html); };
  const rgb = c => `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
  const tint = (c, html) => `<g style="--tint:${rgb(c)}">${html}</g>`;

  // ---------- pictures for the pixel race (each is a tiny "shader") ----------
  const PICS = {
    sunset: (x, y, n) => { const u = x / (n - 1), v = y / (n - 1), d = Math.hypot(u - 0.5, v - 0.55); return d < 0.2 ? [255, 214, 90] : v > 0.72 ? [22, 134, 125] : [255 - v * 120, 120 + v * 40, 90 + v * 120]; },
    rings: (x, y, n) => { const d = Math.hypot(x - (n - 1) / 2, y - (n - 1) / 2); return Math.floor(d / 1.6) % 2 ? [244, 165, 28] : [37, 38, 43]; },
    checker: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? [77, 141, 255] : [255, 253, 248],
  };
  const N = 10;

  // ---------- rotating cube for the pipeline ----------
  const CV = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const CF = [[0, 1, 2, 3, [228, 106, 167]], [4, 7, 6, 5, [244, 165, 28]], [0, 4, 5, 1, [77, 141, 255]], [1, 5, 6, 2, [22, 134, 125]], [2, 6, 7, 3, [124, 108, 240]], [3, 7, 4, 0, [60, 207, 110]]];
  function project(a) {
    const tilt = -0.55, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), stt = Math.sin(tilt);
    return CV.map(([x, y, z]) => { const X = x * ca - z * sa, Z = x * sa + z * ca, Y = y * ct - Z * stt, Z2 = y * stt + Z * ct; return [320 + X * 105, 200 + Y * 105, Z2]; });
  }

  // ---------- matrices ----------
  const MA = [[1, 2, 0, 1], [0, 1, 3, 2], [2, 0, 1, 1], [1, 3, 2, 0]], MB = [[2, 1, 0, 1], [1, 0, 2, 3], [0, 2, 1, 1], [3, 1, 1, 0]];
  const MC = MA.map((r, i) => MB[0].map((_, j) => r.reduce((a, v, k) => a + v * MB[k][j], 0)));

  Course.register({
    id: 'gpu',
    state: () => ({ chip: 'gpu', race: { pic: 'sunset', cpu: 0, gpu: 0, t: 0, run: false }, rip: { t: 0, k: 1.0, sel: [5, 5], play: true },
      pipe: 3, ang: 0.6, spin: true, mm: { sel: [0, 0], done: new Set(), mode: null, k: 0 }, warp: { k: 12, pass: 0 } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Few big cores, or thousands of small ones', tag: 'Concept',
        body: `<p>A <b>CPU</b> has a handful of big, clever cores: each one races through a tricky list of instructions with branches and surprises.</p>
               <p>A <b>GPU</b> has <b>thousands</b> of small, simple cores that all do the same easy job at once. A few professors versus a stadium full of people with calculators. Switch chips and run some work.</p>`,
        note: ['Real numbers', 'A desktop CPU has about 8 to 24 cores. An NVIDIA RTX 4090 GPU has <b>16,384</b> cores (NVIDIA calls them CUDA cores), each simpler and slower than a CPU core.'],
        scene(api) {
          const st = api.st; let iv = null, busy = new Set(), t = 0;
          const draw = () => {
            Iso.reset(st.chip === 'cpu' ? 34 : 30); let s = '';
            if (st.chip === 'cpu') {
              s += Iso.box(-0.6, -0.6, -0.4, 9.4, 6.4, 0.4, { cls: 'board' });
              s += Iso.box(0, 0, 0, 8.2, 1.4, 0.35, { cls: 'plain', extra: Iso.textL(4.1, 1.4, 0.17, 'BIG SHARED CACHE', '', 10) });
              for (let i = 0; i < 8; i++) { const x = (i % 4) * 2.1, y = 1.8 + Math.floor(i / 4) * 1.9; s += Iso.box(x, y, 0, 1.8, 1.6, busy.has(i) ? 1.3 : 0.9, { cls: 'click ' + (busy.has(i) ? 'gpu-busy' : ''), id: 'c' + i, extra: Iso.textL(x + 0.9, y + 1.6, busy.has(i) ? 0.65 : 0.45, 'CORE ' + i, '', 10) }); }
              s += Iso.pill(4.1, 2.6, 1.3, '8 cores · ~5 GHz each', 'acc', 60);
            } else {
              s += Iso.box(-0.6, -0.6, -0.4, 13.1, 13.1, 0.4, { cls: 'board' });
              for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const i = y * 24 + x; s += Iso.box(x * 0.5, y * 0.5, 0, 0.4, 0.4, busy.has(i) ? 0.4 : 0.15, { cls: busy.has(i) ? 'gpu-busy' : '' }); }
              s += Iso.pill(6, 6, 0.4, '576 drawn · real GPUs: thousands', 'acc', 90);
            }
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const run = () => {
            clearInterval(iv); t = 0;
            iv = setInterval(() => {
              t++; busy = new Set();
              if (st.chip === 'cpu') { for (let i = 0; i < 8; i++) if ((t + i * 3) % 7 < 5) busy.add(i); }
              else { for (let i = 0; i < 576; i++) if (Math.random() < 0.85) busy.add(i); }
              draw(); if (t > 40) { clearInterval(iv); iv = null; busy = new Set(); draw(); }
            }, 90);
          };
          onClick(api, id => { const i = +id.slice(1); busy.has(i) ? busy.delete(i) : busy.add(i); draw(); });
          const o = api.overlay(`<button class="sbtn ${st.chip === 'cpu' ? 'pri' : ''}" data-c="cpu">🧠 CPU</button><button class="sbtn ${st.chip === 'gpu' ? 'pri' : ''}" data-c="gpu">🟩 GPU</button><button class="sbtn" id="rw">▶ Run some work</button>`, 'bottom');
          o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.chip = b.dataset.c; o.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('pri', x === b)); busy = new Set(); draw(); api.refresh(); });
          o.querySelector('#rw').onclick = run;
          api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: st => st.chip === 'cpu'
          ? { title: 'CPU-style work: twisty and different', lines: ['<span class="k">for</span> event <span class="k">in</span> queue:', '    <span class="k">if</span> event.kind == <span class="s">"click"</span>:  handle_click()', '    <span class="k">elif</span> event.kind == <span class="s">"key"</span>: handle_key()', '    <span class="k">else</span>:                    log(event)', '<span class="c"># each step depends on the last</span>'], hl: [1, 2, 3] }
          : { title: 'GPU-style work: same step, many items', lines: ['<span class="c"># the same tiny job for each of 8 million pixels</span>', '<span class="k">for each</span> pixel <span class="k">in parallel</span>:', '    pixel.colour = shade(pixel.x, pixel.y)', '', '<span class="c"># no pixel waits for any other</span>'], hl: [1, 2] },
        panel: st => ({ title: st.chip === 'cpu' ? 'A CPU' : 'A GPU', rows: st.chip === 'cpu'
          ? [{ k: 'Cores', v: '8–24', hl: true }, { k: 'Clock', v: '~5 GHz' }, { k: 'Good at', v: 'branchy logic' }, { k: 'Silicon spent on', v: 'cache + cleverness' }]
          : [{ k: 'Cores', v: 'thousands', hl: true }, { k: 'Clock', v: '~2.5 GHz' }, { k: 'Good at', v: 'the same maths, lots' }, { k: 'Silicon spent on', v: 'raw arithmetic' }],
          foot: 'Remember the CPU tricks from earlier (pipelines, caches, branch prediction)? GPUs skip most of them and spend the transistors on more cores instead.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The pixel race', tag: 'Play',
        body: `<p>Every pixel of a picture can be coloured <b>independently</b>. Here a 4-core CPU shades 4 pixels at a time. The GPU's cores are <b>3× slower</b> each, but it has one for every pixel.</p>
               <p>Pick a picture and start the race.</p>`,
        note: ['Embarrassingly parallel', 'That\'s the real term for work that splits into fully independent pieces. Pixels, video frames and the maths inside AI are all like this, and that is exactly what GPUs eat.'],
        scene(api) {
          const st = api.st, R = st.race; let iv = null;
          const draw = () => {
            Iso.reset(22); let s = '';
            const grid = (ox, oy, done, label, cls) => {
              let g = Iso.box(ox - 0.5, oy - 0.5, -0.4, N + 0.9, N + 0.9, 0.4, { cls: 'board' });
              for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
                const i = y * N + x, on = i < done, c = PICS[R.pic](x, y, N);
                g += on ? tint(c, Iso.box(ox + x, oy + y, 0, 0.9, 0.9, 0.55, { cls: 'tint' })) : Iso.box(ox + x, oy + y, 0, 0.9, 0.9, 0.12, { cls: 'gpu-idle' });
              }
              return g + Iso.pill(ox + N / 2, oy - 0.5, 0.2, label, cls, 26);
            };
            s += grid(0, 0, R.cpu, `CPU · 4 cores · ${R.cpuT} ticks`, R.cpu >= N * N ? 'acc' : '');
            s += grid(12, -12, R.gpu, `GPU · 100 cores · ${R.gpuT} ticks`, R.gpu >= N * N ? 'acc' : '');
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const race = () => {
            clearInterval(iv); Object.assign(R, { cpu: 0, gpu: 0, cpuT: 0, gpuT: 0, t: 0, run: true });
            iv = setInterval(() => {
              R.t++;
              if (R.cpu < N * N) { R.cpu = Math.min(N * N, R.cpu + 4); R.cpuT++; }                  // 4 cores, 1 tick per pixel
              if (R.gpu < N * N) { R.gpuT++; if (R.gpuT === 3) R.gpu = N * N; }                      // 100 cores, 3 ticks per pixel
              if (R.gpu >= N * N && R.gpuT === 3 && R.t === 3) api.toast('🟩 GPU done in <b>3</b> ticks!');
              draw(); api.refresh();
              if (R.cpu >= N * N) { clearInterval(iv); iv = null; R.run = false; api.toast(`🧠 CPU done in <b>${R.cpuT}</b> ticks, ${R.cpuT / 3}× slower`); }
            }, 110);
          };
          const o = api.overlay(Object.keys(PICS).map(k => `<button class="sbtn ${k === R.pic ? 'pri' : ''}" data-p="${k}">${{ sunset: '🌅 Sunset', rings: '🎯 Rings', checker: '♟ Checker' }[k]}</button>`).join('') + `<button class="sbtn pri" id="go">🏁 Race!</button>`, 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { R.pic = b.dataset.p; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); });
          o.querySelector('#go').onclick = race;
          api.onLeave(() => clearInterval(iv));
          R.cpuT = R.cpuT || 0; R.gpuT = R.gpuT || 0; draw();
        },
        code: st => ({ title: 'Same shader, two ways', lines: ['<span class="c"># CPU: 4 cores share 100 pixels</span>', '<span class="k">for</span> i <span class="k">in</span> range(<span class="n">0</span>, <span class="n">100</span>, <span class="n">4</span>):', '    run_on_4_cores(shade, pixels[i:i+<span class="n">4</span>])', '', '<span class="c"># GPU: one thread per pixel</span>', 'shade&lt;&lt;&lt;<span class="n">100</span> threads&gt;&gt;&gt;(pixels)'], hl: st.race.run ? [1, 2, 5] : [] }),
        panel: st => ({ title: 'Race', rows: [{ k: 'CPU pixels', v: st.race.cpu + ' / 100' }, { k: 'CPU ticks', v: st.race.cpuT || 0 }, { k: 'GPU pixels', v: st.race.gpu + ' / 100' }, { k: 'GPU ticks', v: st.race.gpuT || 0, hl: st.race.gpu >= 100 }],
          foot: 'A 4K screen has <b>8.3 million</b> pixels, redrawn 60 times a second: about 500 million pixel shades every second.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'One program, every pixel', tag: 'Concept',
        body: `<p>The tiny program that colours a pixel is called a <b>shader</b>. The GPU runs the <b>same shader</b> for every pixel at once, each with its own <b>x and y</b>. Same code, different data.</p>
               <p>Here each pixel's height is its brightness. Move the slider, click any pixel to see its own inputs.</p>`,
        note: ['SIMD', 'Experts call this <b>SIMD</b>: single instruction, multiple data. NVIDIA\'s version, where each pixel gets its own thread, is called <b>SIMT</b>.'],
        scene(api) {
          const st = api.st, P = st.rip; let raf, last = 0;
          const val = (x, y) => { const d = Math.hypot(x - 5.5, y - 5.5); return 0.5 + 0.5 * Math.sin(d * P.k - P.t); };
          const draw = () => {
            Iso.reset(26); let s = Iso.box(-0.5, -0.5, -0.4, 12.9, 12.9, 0.4, { cls: 'board' });
            for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
              const v = val(x, y), sel = P.sel[0] === x && P.sel[1] === y, c = [22 + v * 222, 134 + v * 31, 125 - v * 97];
              s += sel ? Iso.box(x * 1.05, y * 1.05, 0, 0.95, 0.95, 0.2 + v * 1.6, { cls: 'click on', id: x + '-' + y })
                : tint(c, Iso.box(x * 1.05, y * 1.05, 0, 0.95, 0.95, 0.2 + v * 1.6, { cls: 'click tint', id: x + '-' + y }));
            }
            const [sx, sy] = P.sel;
            s += Iso.pill(sx * 1.05 + 0.5, sy * 1.05 + 0.5, 0.2 + val(sx, sy) * 1.6, `(${sx},${sy}) → ${val(sx, sy).toFixed(2)}`, 'acc', 40);
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const loop = now => { if (P.play && now - last > 60) { P.t += 0.25; last = now; draw(); api.refresh(); } raf = requestAnimationFrame(loop); };
          onClick(api, id => { P.sel = id.split('-').map(Number); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" id="pp">${P.play ? '⏸ Pause' : '▶ Play'}</button><span class="slider">ripple size <input type="range" id="rk" min="4" max="20" value="${P.k * 10}"></span>`, 'bottom');
          o.querySelector('#pp').onclick = e => { P.play = !P.play; e.target.textContent = P.play ? '⏸ Pause' : '▶ Play'; };
          o.querySelector('#rk').oninput = e => { P.k = +e.target.value / 10; draw(); api.refresh(); };
          raf = requestAnimationFrame(loop); api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => { const [x, y] = st.rip.sel, d = Math.hypot(x - 5.5, y - 5.5), v = 0.5 + 0.5 * Math.sin(d * st.rip.k - st.rip.t);
          return { title: 'The shader (GLSL)', lines: ['<span class="c">// runs for EVERY pixel, all at once</span>', '<span class="k">uniform float</span> t, k;      <span class="c">// same for all</span>', '<span class="k">void</span> main() {', '  <span class="k">vec2</span> p = gl_FragCoord.xy;  <span class="c">// differs per pixel</span>', '  <span class="k">float</span> d = distance(p, centre);', '  <span class="k">float</span> v = <span class="n">0.5</span> + <span class="n">0.5</span> * sin(d * k - t);', '  colour = mix(TEAL, AMBER, v);', '}', '', `<span class="c">// pixel (${x},${y}): d = ${d.toFixed(2)}, v = ${v.toFixed(2)}</span>`], hl: [3, 5, 9] }; },
        panel: st => { const [x, y] = st.rip.sel, d = Math.hypot(x - 5.5, y - 5.5); return { title: 'This pixel\'s thread', rows: [{ k: 'Its x, y', v: `${x}, ${y}`, hl: true }, { k: 'Distance to centre', v: d.toFixed(2) }, { k: 'Shared t', sub: 'same for all 144', v: st.rip.t.toFixed(1) }, { k: 'Brightness', v: (0.5 + 0.5 * Math.sin(d * st.rip.k - st.rip.t)).toFixed(2) }] }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The graphics pipeline', tag: 'Play',
        body: `<p>How does a 3D game become pixels? Every frame the GPU runs a <b>pipeline</b>: transform the <b>vertices</b> (corner points), join them into <b>triangles</b>, work out which pixels each triangle covers (<b>rasterisation</b>), then run a shader to <b>colour</b> each pixel.</p>
               <p>Switch stages while the cube spins.</p>`,
        note: ['At scale', 'A modern game frame can have millions of triangles and is redrawn 60 to 144 times a second. Each stage runs on thousands of cores at once.'],
        scene(api) {
          const st = api.st; let raf, last = 0;
          const draw = () => {
            const P = project(st.ang), L = [0.4, -0.7, 0.6], ln = Math.hypot(...L);
            let g = `<svg class="scene gpu-f" viewBox="0 0 640 400"><rect class="frame" x="110" y="20" width="420" height="360" rx="10"/>`;
            const tris = [];
            CF.forEach(([a, b, c, d, col]) => {
              const nz = (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
              // face normal in view space for lighting
              const u = [P[b][0] - P[a][0], P[b][1] - P[a][1], (P[b][2] - P[a][2]) * 105], v = [P[c][0] - P[a][0], P[c][1] - P[a][1], (P[c][2] - P[a][2]) * 105];
              const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(...n) || 1;
              const lit = 0.45 + 0.55 * Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / nl / ln);
              tris.push({ p: [P[a], P[b], P[c]], col, lit, front: nz < 0 }, { p: [P[a], P[c], P[d]], col, lit, front: nz < 0 });
            });
            if (st.pipe >= 2) {
              const cs = 12, inside = (t, x, y) => { const [A, B, C] = t.p, s1 = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]), s2 = (C[0] - B[0]) * (y - B[1]) - (C[1] - B[1]) * (x - B[0]), s3 = (A[0] - C[0]) * (y - C[1]) - (A[1] - C[1]) * (x - C[0]); return (s1 <= 0 && s2 <= 0 && s3 <= 0) || (s1 >= 0 && s2 >= 0 && s3 >= 0); };
              const front = tris.filter(t => t.front);
              for (let y = 26; y < 374; y += cs) for (let x = 116; x < 524; x += cs) {
                const t = front.find(t => inside(t, x + cs / 2, y + cs / 2)); if (!t) continue;
                const f = st.pipe === 3 ? rgb(t.col.map(c => c * t.lit + 20)) : 'var(--accent)';
                g += `<rect x="${x}" y="${y}" width="${cs - 1}" height="${cs - 1}" fill="${f}" opacity="${st.pipe === 3 ? 1 : 0.55}"/>`;
              }
            }
            if (st.pipe >= 1 && st.pipe < 3) tris.forEach(t => { if (t.front || st.pipe === 1) g += `<polygon class="edge" points="${t.p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" opacity="${t.front ? 1 : 0.25}"/>`; });
            if (st.pipe <= 1) P.forEach(q => g += `<circle class="vert" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="7"/>`);
            g += `<text x="320" y="14" text-anchor="middle" class="sub">${['8 vertices', '12 triangles (6 faces × 2)', 'covered pixels found', 'every pixel shaded'][st.pipe]}</text>`;
            put(api, g + '</svg>');
          };
          const loop = now => { if (st.spin && now - last > 50) { st.ang += 0.04; last = now; draw(); } raf = requestAnimationFrame(loop); };
          const names = ['1 Vertices', '2 Triangles', '3 Rasterise', '4 Shade'];
          const o = api.overlay(names.map((n, i) => `<button class="sbtn ${i === st.pipe ? 'pri' : ''}" data-i="${i}">${n}</button>`).join('') + `<button class="sbtn" id="sp">${st.spin ? '⏸' : '▶'} Spin</button>`, 'bottom');
          o.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { st.pipe = +b.dataset.i; o.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          o.querySelector('#sp').onclick = e => { st.spin = !st.spin; e.target.textContent = (st.spin ? '⏸' : '▶') + ' Spin'; };
          raf = requestAnimationFrame(loop); api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'One frame, every frame', lines: ['<span class="k">for each</span> vertex:   <span class="c"># vertex shader</span>', '    pos = camera × rotate(angle) × vertex', '<span class="k">for each</span> triangle:  <span class="c"># assemble + cull backs</span>', '    <span class="k">if</span> facing_away: skip', '<span class="k">for each</span> triangle:  <span class="c"># rasterise</span>', '    pixels = covered_by(triangle)', '<span class="k">for each</span> pixel:     <span class="c"># fragment shader</span>', '    colour = base × light(normal)'], hl: [[0, 1], [2, 3], [4, 5], [6, 7]][st.pipe] }),
        panel: st => ({ title: 'Pipeline stage', rows: ['Vertex shading', 'Triangle setup', 'Rasterisation', 'Pixel shading'].map((n, i) => ({ k: (i + 1) + '. ' + n, v: i <= st.pipe ? '✓' : '', hl: i === st.pipe })),
          foot: 'The finished frame lands in a chunk of memory called the <b>framebuffer</b>, which the display reads out line by line.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Why GPUs power AI', tag: 'Big idea',
        body: `<p>Neural networks are mostly one operation: <b>matrix multiplication</b>. Each output number is a row times a column: a short list of <b>multiply-adds</b>.</p>
               <p>And every output can be computed <b>independently</b>, just like pixels. Click an output cell, then race one-at-a-time against all-at-once.</p>`,
        note: ['Real story', 'In 2012 a network called <b>AlexNet</b> won the ImageNet contest by a huge margin. It was trained on two NVIDIA gaming GPUs, and the AI boom took off from there.'],
        scene(api) {
          const st = api.st, M = st.mm; let iv = null;
          const draw = () => {
            const [si, sj] = M.sel, cs = 38;
            let g = `<svg class="scene gpu-f" viewBox="0 0 640 380">`;
            const mat = (ox, oy, m, kind, title) => {
              g += `<text x="${ox + cs * 2}" y="${oy - 14}" text-anchor="middle">${title}</text>`;
              m.forEach((r, i) => r.forEach((v, j) => {
                let c = 'cell';
                if (kind === 'A' && i === si) c += ' a'; if (kind === 'B' && j === sj) c += ' b';
                if (kind === 'C') { if (M.done.has(i * 4 + j)) c += ' done'; if (i === si && j === sj) c += ' c'; }
                const show = kind !== 'C' || M.done.has(i * 4 + j) || (i === si && j === sj);
                g += `<g ${kind === 'C' ? `data-id="${i}-${j}" style="cursor:pointer"` : ''}><rect class="${c}" x="${ox + j * cs}" y="${oy + i * cs}" width="${cs - 4}" height="${cs - 4}" rx="6"/><text x="${ox + j * cs + 17}" y="${oy + i * cs + 22}" text-anchor="middle">${show ? v : ''}</text></g>`;
              }));
            };
            mat(20, 120, MA, 'A', 'A'); g += `<text x="190" y="200" style="font-size:26px">×</text>`;
            mat(220, 120, MB, 'B', 'B'); g += `<text x="390" y="200" style="font-size:26px">=</text>`;
            mat(430, 120, MC, 'C', 'C (click a cell)');
            const terms = MA[si].map((a, k) => `${a}×${MB[k][sj]}`).join(' + ');
            g += `<text x="320" y="320" text-anchor="middle">C[${si}][${sj}] = ${terms} = ${MC[si][sj]}</text>`;
            g += `<text class="sub" x="320" y="350" text-anchor="middle">${M.mode === 'cpu' ? 'one cell at a time…' : M.mode === 'gpu' ? 'all 16 cells at once, one multiply-add per tick' : '16 cells × 4 multiply-adds = 64 operations'}</text>`;
            put(api, g + '</svg>');
          };
          const run = mode => {
            clearInterval(iv); M.done = new Set(); M.mode = mode; M.k = 0; let i = 0;
            iv = setInterval(() => {
              if (mode === 'cpu') { M.sel = [i >> 2, i & 3]; M.done.add(i); i++; M.k = i * 4; if (i >= 16) { clearInterval(iv); api.toast('🧠 One at a time: <b>64</b> ticks'); } }
              else { M.k++; if (M.k >= 4) { for (let c = 0; c < 16; c++) M.done.add(c); clearInterval(iv); api.toast('🟩 All at once: <b>4</b> ticks'); } }
              draw(); api.refresh();
            }, mode === 'cpu' ? 260 : 520);
          };
          onClick(api, id => { M.sel = id.split('-').map(Number); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" id="one">🧠 One at a time</button><button class="sbtn pri" id="all">🟩 All at once</button>`, 'bottom');
          o.querySelector('#one').onclick = () => run('cpu');
          o.querySelector('#all').onclick = () => run('gpu');
          api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: st => { const [i, j] = st.mm.sel; return { title: 'Matrix multiply (Python)', lines: ['<span class="k">for</span> i <span class="k">in</span> range(n):        <span class="c"># every row…</span>', '  <span class="k">for</span> j <span class="k">in</span> range(n):      <span class="c"># …every column</span>', '    s = <span class="n">0</span>', '    <span class="k">for</span> k <span class="k">in</span> range(n):', '      s += A[i][k] * B[k][j]   <span class="c"># multiply-add</span>', '    C[i][j] = s', '', `<span class="c"># i=${i}, j=${j}: no other cell is needed</span>`, '<span class="c"># → all n×n cells can run in parallel</span>'], hl: [4, 7] }; },
        panel: () => ({ title: 'Counting the work', rows: [{ k: '4 × 4 matrices', v: '64' }, { k: '1,000 × 1,000', v: '1 billion' }, { k: '4,096 × 4,096', v: '68.7 billion', hl: true }],
          foot: 'A large language model does matrix multiplies like these for every single word it writes. Modern AI chips add special <b>tensor cores</b> that do a whole small matrix multiply in one step.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Warps: 32 in lockstep', tag: 'Deep dive',
        body: `<p>GPU cores aren't fully independent. NVIDIA groups threads into <b>warps of 32</b> that share one instruction stream: they all do the same step at the same moment.</p>
               <p>So what about an <code>if</code>? If some threads go one way and some the other, the warp runs <b>both paths</b>, switching off the threads that don't belong. Slide the split and watch.</p>`,
        note: ['Branch divergence', 'This is why GPU programmers avoid <code>if</code> statements that split a warp. When all 32 agree, there\'s no cost at all.'],
        scene(api) {
          const st = api.st, W = st.warp; let iv = null;
          const draw = () => {
            Iso.reset(28); let s = Iso.box(-0.6, -0.6, -0.4, 17.1, 3.9, 0.4, { cls: 'board' });
            for (let r = 0; r < 2; r++) for (let c = 0; c < 16; c++) {
              const i = r * 16 + c, isA = i < W.k, active = W.pass === 0 ? false : W.pass === 1 ? isA : !isA;
              s += Iso.box(c * 1.05, r * 1.4, 0, 0.9, 0.9, active ? 1.0 : 0.3, { cls: active ? (W.pass === 1 ? 'gpu-busy' : 'gpu-ok') : W.pass ? 'gpu-idle' : '', extra: Iso.textL(c * 1.05 + 0.45, r * 1.4 + 0.9, active ? 0.5 : 0.15, String(i), '', 9) });
            }
            const label = W.pass === 0 ? 'press run' : W.pass === 1 ? `pass 1: path A · ${W.k} threads busy` : `pass 2: path B · ${32 - W.k} threads busy`;
            s += Iso.pill(8.2, -0.4, 1.0, label, W.pass === 1 ? 'on' : W.pass === 2 ? 'acc' : 'soft', 70);
            put(api, Iso.svg(s, 30, 600, 340));
          };
          const run = () => {
            clearInterval(iv); const passes = W.k === 0 ? [2] : W.k === 32 ? [1] : [1, 2]; let n = 0;
            W.pass = passes[0]; draw(); api.refresh();
            iv = setInterval(() => { n++; if (n < passes.length) { W.pass = passes[n]; draw(); api.refresh(); } else { clearInterval(iv); api.toast(passes.length === 1 ? '✅ No divergence: <b>1 pass</b>, every thread busy' : '🐢 Divergence: <b>2 passes</b>, half the warp idle each time'); } }, 1100);
          };
          const o = api.overlay(`<span class="slider">threads where x &lt; <input type="range" id="wk" min="0" max="32" value="${W.k}"><b>${W.k}</b></span><button class="sbtn pri" id="wr">▶ Run the if</button>`, 'bottom');
          o.querySelector('#wk').oninput = e => { W.k = +e.target.value; e.target.nextElementSibling.textContent = W.k; W.pass = 0; draw(); api.refresh(); };
          o.querySelector('#wr').onclick = run;
          api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: st => ({ title: 'One warp runs this', lines: ['x = threadIdx.x          <span class="c">// 0…31</span>', `<span class="k">if</span> (x < <span class="n">${st.warp.k}</span>) {`, '    pathA();             <span class="c">// pass 1</span>', '} <span class="k">else</span> {', '    pathB();             <span class="c">// pass 2</span>', '}'], hl: st.warp.pass === 1 ? [1, 2] : st.warp.pass === 2 ? [3, 4] : [0] }),
        panel: st => { const k = st.warp.k, passes = k === 0 || k === 32 ? 1 : 2; return { title: 'Warp efficiency', rows: [{ k: 'Path A threads', v: k }, { k: 'Path B threads', v: 32 - k }, { k: 'Passes needed', v: passes, hl: passes === 2 }, { k: 'Useful work', v: Math.round(32 / (passes * 32) * 100) + '%' }] }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Thousands of simple cores doing the same small job on different data: that's a GPU, from game graphics to AI. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why is shading pixels a perfect job for a GPU?', o: ['Pixels are very large', 'Each pixel can be computed independently, at the same time', 'GPUs have bigger caches', 'Pixels need lots of branches'], a: 1, why: 'Independent work splits across thousands of cores.' },
          { q: 'Which stage works out which pixels a triangle covers?', o: ['Vertex shading', 'Rasterisation', 'Pixel shading', 'Booting'], a: 1, why: 'Rasterisation turns triangles into covered pixels.' },
          { q: 'Why are GPUs so good for AI?', o: ['AI needs graphics', 'Neural networks are mostly matrix multiplies: huge numbers of independent multiply-adds', 'GPUs have more RAM than CPUs', 'AI runs on Wi-Fi'], a: 1, why: 'Every output cell of a matrix multiply can be computed in parallel.' },
        ],
        scene(api) {
          Iso.reset(26); let s = Iso.box(-0.5, -0.5, -0.4, 12.9, 12.9, 0.4, { cls: 'board' });
          for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) s += tint(PICS.sunset(x, y, 12), Iso.box(x * 1.05, y * 1.05, 0, 0.95, 0.95, 0.5, { cls: 'tint' }));
          s += Iso.pill(6, 6, 0.5, 'all 144 pixels, one shader, at once', 'acc', 80);
          put(api, Iso.svg(s, 30, 600, 380));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'CPU vs GPU', sub: 'few clever vs many simple', v: '8 vs 16k' }, { k: 'Shader', sub: 'same code, every pixel', v: 'SIMT' }, { k: 'Pipeline', sub: 'vertices → triangles → pixels', v: '60 fps' }, { k: 'AI', sub: 'matrix multiply', v: 'n³' }, { k: 'Warp', sub: '32 threads in lockstep', v: '32' }],
          foot: 'Next up: what happens when software trusts input it shouldn\'t. <b>Security & exploits</b>.' }),
      },
    ],
  });
  Course.lessons.gpu.steps.forEach(S => { if (!S.code) return; const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; });
})();
