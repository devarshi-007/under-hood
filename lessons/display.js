// Lesson · Pixels on a Screen
(() => {
  const K = 'display-';
  const css = document.createElement('style');
  css.textContent = `
    svg .${K}t{fill:var(--ink);font:700 13px var(--mono)} svg .${K}m{fill:var(--ink2);font:600 11px var(--mono)}
    svg .${K}h{fill:var(--ink);font:800 15px var(--sans)} svg .${K}s{fill:var(--ink2);font:700 10.5px var(--sans);letter-spacing:.1em}
    svg .${K}w{fill:#fff;font:700 13px var(--mono)} svg .${K}hx{fill:var(--ink);font:600 11.5px var(--mono)}
    svg .${K}c{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .${K}c.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg .${K}c.acc{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
    svg .${K}c.bad{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
    svg .${K}c.dark{fill:var(--face-l);stroke:var(--stroke)} svg .${K}c.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
    svg .${K}bez{fill:#15161a;stroke:var(--stroke);stroke-width:2}
    svg .${K}px{cursor:pointer;stroke:#000;stroke-opacity:.25;stroke-width:1} svg .${K}px:hover{stroke:#fff;stroke-opacity:1;stroke-width:2}
    svg .${K}sel{fill:none;stroke:var(--on);stroke-width:3.5}
    svg .${K}k{cursor:pointer}
    svg .${K}wire{fill:none;stroke:var(--ink);stroke-width:12;stroke-linecap:round}
    .${K}sw{width:26px;height:26px;border-radius:7px;border:2px solid var(--line);cursor:pointer;padding:0}`;
  document.head.appendChild(css);

  // the engine gives top overlays the class "top", which collides with the header bar style; drop it
  const ovl = (api, html, pos) => { const o = api.overlay(html, pos); o.classList.remove("top"); return o; };
  const onClick = (api, fn, ev = 'click') => api.stage.addEventListener(ev, e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); });
  function paint(api, s) {
    const old = api.stage.querySelector('svg.scene');
    if (!old) { api.svg(s); return; }
    const t = document.createElement('div'); t.innerHTML = s; const n = t.firstElementChild;
    old.setAttribute('viewBox', n.getAttribute('viewBox')); old.innerHTML = n.innerHTML;
  }
  const flat = (api, inner, w = 720, h = 560) => paint(api, `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`);
  const T = (x, y, s, c = 't', a = 'middle', ex = '') => `<text x="${x}" y="${y}" class="${K}${c}" text-anchor="${a}" dominant-baseline="central" ${ex}>${s}</text>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${K}c ${c}" ${ex}/>`;
  const rafLoop = (api, fn) => { let raf, last = performance.now(); const f = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); api.onLeave(() => cancelAnimationFrame(raf)); };
  const h2 = v => v.toString(16).toUpperCase().padStart(2, '0');
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;

  // an 8×6 picture: sky, sun, grass, a little house
  function scene86() {
    const px = [];
    for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
      let c = [90, 170, 255 - y * 10];
      if (y >= 4) c = [60, 180, 80];
      if (x === 6 && y === 1 || x === 7 && y === 0) c = [255, 210, 40];
      if ((x === 2 || x === 3) && y === 3) c = [220, 60, 50];
      if ((x === 2 || x === 3) && y === 4) c = [240, 230, 210];
      if (x === 3 && y === 4) c = [120, 70, 40];
      px.push(c);
    }
    return px;
  }
  // a 16×12 picture for the subpixel zoom
  function scene1612(x, y) {
    let c = [70 + y * 8, 150 + y * 6, 255];
    if ((x - 12) ** 2 + (y - 3) ** 2 <= 5) c = [255, 220, 40];
    if (y >= 9) c = [40, 170 - (y - 9) * 20, 70];
    if (x >= 3 && x <= 7 && y >= 6 && y <= 8) c = [235, 235, 235];
    if (x >= 3 && x <= 7 && y === 5 - Math.abs(x - 5) + 0 || (y === 5 && x >= 4 && x <= 6) || (y === 4 && x === 5)) c = [210, 40, 40];
    if (x === 5 && (y === 7 || y === 8)) c = [110, 60, 30];
    if (y === 2 && x >= 2 && x <= 5 || y === 1 && x >= 3 && x <= 4) c = [255, 255, 255];
    return c;
  }
  const RES = [['640×480', 640, 480], ['1280×720', 1280, 720], ['1920×1080', 1920, 1080], ['2560×1440', 2560, 1440], ['3840×2160', 3840, 2160]];
  const DEPTH = [['1-bit', 1], ['8-bit', 8], ['16-bit', 16], ['32-bit', 32]];
  const CABLES = [['HDMI 1.4', 8.16], ['HDMI 2.0', 14.4], ['DP 1.4', 25.92], ['HDMI 2.1', 42.67], ['DP 2.1', 77.37]];
  const VRES = [['1080p', 1920, 1080], ['1440p', 2560, 1440], ['4K', 3840, 2160]];

  Course.register({
    id: 'display',
    state: () => ({
      fb: scene86(), sel: 11,
      res: 2, dep: 3,
      fps: 1, line: 0, frame: 0,
      lens: [3, 4], oled: false,
      dbl: false, tears: 0,
      vr: 2, hz: 60,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The framebuffer', tag: 'Play',
        body: `<p>The picture on your screen lives in memory, in a region called the <b>framebuffer</b>. Each pixel is three bytes: <b style="color:#ff5a5a">red</b>, <b style="color:#3ccf6e">green</b>, <b style="color:#4d8dff">blue</b>, stored row after row.</p>
               <p>Click a pixel (or its bytes) and drag the sliders. Change the memory, change the picture.</p>`,
        note: ['Remember RGB?', 'Same three numbers as in <b>Text & Pictures</b>. The framebuffer is just millions of them in a row; the display hardware reads it out, top to bottom, many times a second.'],
        scene(api) {
          const st = api.st, PS = 34, X0 = 224, Y0 = 74;
          const draw = () => {
            let s = `<rect x="${X0 - 14}" y="${Y0 - 14}" width="${8 * PS + 28}" height="${6 * PS + 28}" rx="12" class="${K}bez"/>`;
            st.fb.forEach((c, i) => s += `<rect class="${K}px" data-id="p${i}" x="${X0 + (i % 8) * PS}" y="${Y0 + Math.floor(i / 8) * PS}" width="${PS}" height="${PS}" fill="${rgb(c)}"/>`);
            s += `<rect class="${K}sel" x="${X0 + (st.sel % 8) * PS}" y="${Y0 + Math.floor(st.sel / 8) * PS}" width="${PS}" height="${PS}" rx="3"/>`;
            s += T(X0 + 4 * PS, Y0 + 6 * PS + 30, 'THE SCREEN (8 × 6 pixels)', 's');
            s += T(40, 336, 'THE FRAMEBUFFER IN MEMORY (3 bytes per pixel)', 's', 'start');
            for (let r = 0; r < 6; r++) {
              const y = 352 + r * 25;
              s += T(40, y + 10, '+' + (r * 24).toString(16).toUpperCase().padStart(3, '0'), 'm', 'start');
              for (let x = 0; x < 8; x++) {
                const i = r * 8 + x, c = st.fb[i], gx = 92 + x * 76, sel = i === st.sel;
                s += `<g class="${K}k" data-id="p${i}">` + R(gx, y, 70, 21, sel ? 'on' : '', 4) + `<rect x="${gx + 3}" y="${y + 17}" width="64" height="3" fill="${rgb(c)}"/>`;
                s += `<text x="${gx + 35}" y="${y + 9}" text-anchor="middle" dominant-baseline="central" class="${K}hx"><tspan fill="#e0524c">${h2(c[0])}</tspan><tspan fill="#2fa45a">${h2(c[1])}</tspan><tspan fill="#3f7fe6">${h2(c[2])}</tspan></text></g>`;
              }
            }
            flat(api, s);
          };
          const o = ovl(api, ['R', 'G', 'B'].map((c, i) => `<span class="slider">${c} <input type="range" min="0" max="255" data-i="${i}" style="width:90px"><b>0</b></span>`).join(''), 'bottom');
          const sync = () => o.querySelectorAll('input').forEach(inp => { inp.value = st.fb[st.sel][+inp.dataset.i]; inp.nextElementSibling.textContent = inp.value; });
          o.querySelectorAll('input').forEach(inp => inp.oninput = () => { st.fb[st.sel] = st.fb[st.sel].slice(); st.fb[st.sel][+inp.dataset.i] = +inp.value; inp.nextElementSibling.textContent = inp.value; draw(); api.refresh(); });
          onClick(api, id => { st.sel = +id.slice(1); sync(); draw(); api.refresh(); });
          sync(); draw();
        },
        code: st => { const x = st.sel % 8, y = Math.floor(st.sel / 8), off = (y * 8 + x) * 3, c = st.fb[st.sel]; return { title: 'Setting one pixel in C', lines: [`<span class="c">// pixel (${x}, ${y}) in an 8-wide image</span>`, `offset = (y * <span class="n">8</span> + x) * <span class="n">3</span>;   <span class="c">// = ${off}</span>`, `fb[offset + <span class="n">0</span>] = <span class="n">${c[0]}</span>;  <span class="c">// red</span>`, `fb[offset + <span class="n">1</span>] = <span class="n">${c[1]}</span>;  <span class="c">// green</span>`, `fb[offset + <span class="n">2</span>] = <span class="n">${c[2]}</span>;  <span class="c">// blue</span>`], hl: [1, 2, 3, 4] }; },
        panel: st => { const c = st.fb[st.sel]; return { title: 'Selected pixel', rows: [{ k: 'Position', v: `(${st.sel % 8}, ${Math.floor(st.sel / 8)})` }, { k: 'Memory offset', v: st.sel * 3 }, { k: 'Bytes', v: `${h2(c[0])} ${h2(c[1])} ${h2(c[2])}`, hl: true }, { k: 'Colour', v: `<span style="display:inline-block;width:46px;height:14px;border-radius:4px;background:${rgb(c)}"></span>` }],
          foot: 'Real framebuffers usually use <b>4 bytes</b> per pixel (the 4th is padding or transparency), because 4-byte chunks are faster to move.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'How much memory?', tag: 'Concept',
        body: `<p>Framebuffer size = <b>width × height × bytes per pixel</b>. A 1920×1080 screen at 4 bytes per pixel needs 8,294,400 bytes: about <b>8 MB</b>, for a single frame.</p>
               <p>Each cube below is 1 MB. Pick a resolution and colour depth.</p>`,
        note: ['Then and now', 'The Commodore 64 (1982) had 64 KB of RAM <b>in total</b>; its hi-res screen was 320×200 at 1 bit per pixel, just 8,000 bytes. A single 4K frame today is over 4,000 times larger.'],
        scene(api) {
          const st = api.st;
          const bytes = () => RES[st.res][1] * RES[st.res][2] * DEPTH[st.dep][1] / 8;
          const draw = () => {
            const mb = bytes() / 1048576; Iso.reset(28);
            let s = Iso.box(-0.6, -0.6, -0.35, 8 * 1.15 + 0.5, 4 * 1.15 + 0.5, 0.35, { cls: 'board' });
            const full = Math.floor(mb), frac = mb - full, n = Math.min(32, Math.ceil(mb));
            for (let i = 0; i < n; i++) { const c = i % 8, r = Math.floor(i / 8), h = i < full ? 1 : Math.max(0.08, frac); s += Iso.box(c * 1.15, r * 1.15, 0, 1, 1, h, { cls: 'on pop' }); }
            if (!n) s += Iso.box(0, 0, 0, 1, 1, 0.08, { cls: 'on' });
            s += Iso.pill(4, 2, 1.2, mb >= 1 ? mb.toFixed(1) + ' MB per frame' : (bytes() / 1024).toFixed(1) + ' KB per frame', 'acc', 70);
            api.svg(Iso.svg(s, 40, 560, 380));
          };
          const top = ovl(api, RES.map((r, i) => `<button class="sbtn ${i === st.res ? 'pri' : ''}" data-r="${i}">${r[0]}</button>`).join(''));
          const bot = document.createElement('div'); bot.className = 'overlay bottom';
          bot.innerHTML = DEPTH.map((d, i) => `<button class="sbtn ${i === st.dep ? 'pri' : ''}" data-d="${i}">${d[0]}</button>`).join('');
          api.stage.parentElement.appendChild(bot); api.onLeave(() => bot.remove());
          top.querySelectorAll('button').forEach(b => b.onclick = () => { st.res = +b.dataset.r; top.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          bot.querySelectorAll('button').forEach(b => b.onclick = () => { st.dep = +b.dataset.d; bot.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => { const [n, w, h] = RES[st.res], d = DEPTH[st.dep][1], b = w * h * d / 8; return { title: 'The math', lines: [`width × height  = ${w} × ${h} = <span class="n">${(w * h).toLocaleString('en-US')}</span> pixels`, `bytes per pixel = ${d} bits / 8 = <span class="n">${d / 8}</span>`, `one frame       = <span class="n">${b.toLocaleString('en-US')}</span> bytes`, `                ≈ <span class="n">${b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(1) + ' KB'}</span>`, `× 60 per second = <span class="n">${(b * 60 / 1048576).toFixed(0)}</span> MB/s to read out`], hl: [3, 4] }; },
        panel: st => { const [n, w, h] = RES[st.res], d = DEPTH[st.dep][1]; return { title: 'Live state', rows: [{ k: 'Resolution', v: n }, { k: 'Colour depth', sub: { 1: '2 colours', 8: '256 colours', 16: '65,536 colours', 32: '16.7 M colours' }[d], v: d + ' bits' }, { k: 'Frame size', v: (w * h * d / 8 / 1048576).toFixed(2) + ' MB', hl: true }],
          foot: '"32-bit" colour is 24 bits of RGB plus 8 bits of padding or alpha.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Scanning at 60 Hz', tag: 'Play',
        body: `<p>The display doesn't show the framebuffer all at once. It reads it out <b>pixel by pixel, line by line</b>, top to bottom, then starts over. At <b>60 Hz</b> that's a whole frame every 16.7 ms.</p>
               <p>Slow it down to watch the scan, then speed it back up until your eye sees a steady picture.</p>`,
        note: ['The CRT legacy', 'Old tube TVs had a real electron beam sweeping across glowing phosphor, which faded within milliseconds. Modern LCD and OLED panels have no beam, but they still receive and update the picture line by line in the same order.'],
        scene(api) {
          const st = api.st, W = 16, H = 10, PS = 28, X0 = 136, Y0 = 92, VB = 20; // VB: "cells" of vertical blank
          const last = new Float32Array(W * H).fill(-99), col = Array(W * H).fill([0, 0, 0]);
          let t = 0, pos = 0, ball = 2, dir = 1;
          const fbAt = (x, y) => {
            if (Math.abs(x - ball) <= 0 && y === 5 || (x === ball && (y === 4 || y === 6)) || (Math.abs(x - ball) === 1 && y === 5)) return [255, 70, 60];
            if (y >= 8) return [50, 170, 70];
            if ((x - 13) ** 2 + (y - 2) ** 2 <= 2) return [255, 215, 50];
            return [40, 80 + y * 10, 170 + y * 6];
          };
          let s = `<rect x="${X0 - 16}" y="${Y0 - 16}" width="${W * PS + 32}" height="${H * PS + 32}" rx="14" class="${K}bez"/><g id="cells">`;
          for (let i = 0; i < W * H; i++) s += `<rect x="${X0 + (i % W) * PS}" y="${Y0 + Math.floor(i / W) * PS}" width="${PS - 1}" height="${PS - 1}" fill="#000"/>`;
          s += `</g><circle id="beam" r="7" fill="#fff" stroke="var(--on)" stroke-width="3"/><text id="info" x="360" y="440" class="${K}t" text-anchor="middle" dominant-baseline="central"></text><text id="info2" x="360" y="466" class="${K}m" text-anchor="middle" dominant-baseline="central"></text>`;
          flat(api, s);
          const cells = [...api.stage.querySelectorAll('#cells rect')], beam = api.stage.querySelector('#beam'), info = api.stage.querySelector('#info'), info2 = api.stage.querySelector('#info2');
          let tick = 0;
          rafLoop(api, dt => {
            t += dt; const per = W * H + VB, adv = dt * st.fps * per;
            let p = pos; pos += adv;
            while (p < pos) { const k = Math.floor(p) % per; if (k < W * H) { last[k] = t; col[k] = fbAt(k % W, Math.floor(k / W)); } if (Math.floor(p + 1) % per === 0) { st.frame++; ball += dir; if (ball >= W - 2 || ball <= 1) dir = -dir; } p = Math.floor(p) + 1; }
            pos %= per;
            const tau = st.fps >= 30 ? 0.05 : 0.5 / st.fps;
            cells.forEach((r, i) => { const a = Math.exp(-(t - last[i]) / tau), c = col[i]; r.setAttribute('fill', `rgb(${c[0] * a | 0},${c[1] * a | 0},${c[2] * a | 0})`); });
            const k = Math.floor(pos);
            if (k < W * H && st.fps < 30) { beam.setAttribute('cx', X0 + (k % W) * PS + PS / 2); beam.setAttribute('cy', Y0 + Math.floor(k / W) * PS + PS / 2); beam.setAttribute('opacity', 1); } else beam.setAttribute('opacity', 0);
            st.line = k < W * H ? Math.floor(k / W) : 'vblank';
            info.textContent = st.fps >= 30 ? `${st.fps} Hz: the scan is too fast to see; you just see a picture` : k < W * H ? `scanning line ${Math.floor(k / W) + 1} of ${H}` : 'vertical blank: back to the top';
            info2.textContent = `frames drawn: ${st.frame}`;
            if (++tick % 15 === 0) api.refresh();
          });
          const SP = [0.25, 0.5, 1, 4, 60];
          const o = ovl(api, SP.map(f => `<button class="sbtn ${st.fps === f ? 'pri' : ''}" data-f="${f}">${f === 60 ? '60 Hz (real)' : f + ' Hz'}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.fps = +b.dataset.f; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); });
        },
        code: st => ({ title: 'What the display controller does', lines: ['<span class="k">every</span> 16.7 ms:            <span class="c">// 60 Hz</span>', '&nbsp;&nbsp;<span class="k">for</span> y <span class="k">in</span> 0..1079:          <span class="c">// ~15 µs per line</span>', '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">for</span> x <span class="k">in</span> 0..1919:', '      send(fb[y][x])     <span class="c">// R, G, B</span>', '  vblank()               <span class="c">// short pause</span>'], hl: st.line === 'vblank' ? [4] : [1, 2, 3] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Refresh rate', v: st.fps + ' Hz', hl: true }, { k: 'Time per frame', v: (1000 / st.fps).toFixed(st.fps >= 30 ? 1 : 0) + ' ms' }, { k: 'Current line', v: st.line === 'vblank' ? 'vblank' : (st.line + 1) }, { k: 'Frames', v: st.frame }],
          foot: 'Gaming monitors refresh at 144 Hz or more: a new frame every 6.9 ms.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Subpixels: three tiny lights', tag: 'Concept',
        body: `<p>Zoom into any screen and each pixel turns out to be three <b>subpixels</b>: red, green and blue. Each one shines between 0 and full brightness, set by the three bytes from the framebuffer. Far away, your eye blends them into one colour.</p>
               <p>Click the picture to move the magnifier. Compare LCD and OLED on a dark pixel.</p>`,
        note: ['LCD vs OLED', 'An <b>LCD</b> has a white backlight always on, with liquid-crystal shutters and colour filters in front, so "black" still leaks a little light. In an <b>OLED</b> each subpixel makes its own light, so black is truly off.'],
        scene(api) {
          const st = api.st, PS = 14, X0 = 34, Y0 = 150, ZX = 330, ZY = 110, Z = 90;
          const draw = () => {
            const [lx, ly] = st.lens; let s = T(X0 + 8 * PS, Y0 - 24, 'THE PICTURE', 's');
            for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) s += `<rect class="${K}px" data-id="q${x}-${y}" x="${X0 + x * PS}" y="${Y0 + y * PS}" width="${PS}" height="${PS}" fill="${rgb(scene1612(x, y))}" style="stroke-opacity:.1"/>`;
            s += `<rect x="${X0 + lx * PS}" y="${Y0 + ly * PS}" width="${4 * PS}" height="${3 * PS}" class="${K}sel"/>`;
            s += `<path d="M${X0 + (lx + 4) * PS} ${Y0 + ly * PS} L${ZX} ${ZY} M${X0 + (lx + 4) * PS} ${Y0 + (ly + 3) * PS} L${ZX} ${ZY + 3 * Z}" stroke="var(--on)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
            s += T(ZX + 2 * Z, ZY - 24, `ZOOMED IN: ${st.oled ? 'OLED' : 'LCD'} SUBPIXELS`, 's') + `<rect x="${ZX - 6}" y="${ZY - 6}" width="${4 * Z + 12}" height="${3 * Z + 12}" rx="8" fill="#000"/>`;
            for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
              const c = scene1612(lx + x, ly + y);
              [0, 1, 2].forEach(k => { const a = Math.max(st.oled ? 0 : 0.07, c[k] / 255); s += `<rect x="${ZX + x * Z + 6 + k * 27}" y="${ZY + y * Z + 6}" width="23" height="${Z - 12}" rx="6" fill="${['#ff2a2a', '#2aff4a', '#3a6bff'][k]}" opacity="${a.toFixed(2)}"/>`; });
            }
            const c = scene1612(lx, ly);
            s += T(ZX + 2 * Z, ZY + 3 * Z + 34, `top-left pixel: R ${c[0]}  G ${c[1]}  B ${c[2]}`, 't');
            flat(api, s);
          };
          onClick(api, id => { const [x, y] = id.slice(1).split('-').map(Number); st.lens = [Math.min(12, Math.max(0, x - 1)), Math.min(9, Math.max(0, y - 1))]; draw(); api.refresh(); });
          const o = ovl(api, `<button class="sbtn ${st.oled ? '' : 'pri'}" data-m="0">LCD</button><button class="sbtn ${st.oled ? 'pri' : ''}" data-m="1">OLED</button><button class="sbtn" id="dark">Look at the house door</button>`, 'bottom');
          o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.oled = b.dataset.m === '1'; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          o.querySelector('#dark').onclick = () => { st.lens = [4, 6]; draw(); api.refresh(); };
          draw();
        },
        code: st => { const c = scene1612(st.lens[0], st.lens[1]); return { title: 'Bytes → subpixel brightness', lines: [`pixel = (<span class="n">${c[0]}</span>, <span class="n">${c[1]}</span>, <span class="n">${c[2]}</span>)`, `red   subpixel = ${c[0]}/255 = <span class="n">${Math.round(c[0] / 2.55)}%</span>`, `green subpixel = ${c[1]}/255 = <span class="n">${Math.round(c[1] / 2.55)}%</span>`, `blue  subpixel = ${c[2]}/255 = <span class="n">${Math.round(c[2] / 2.55)}%</span>`], hl: [1, 2, 3] }; },
        panel: st => ({ title: 'Live state', rows: [{ k: 'Panel type', v: st.oled ? 'OLED' : 'LCD', hl: true }, { k: 'Magnifier at', v: `(${st.lens[0]}, ${st.lens[1]})` }, { k: 'Subpixels on a 4K screen', v: '24.9 million' }],
          foot: '3840 × 2160 pixels × 3 subpixels each. Every one is set 60+ times a second.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Double buffering & tearing', tag: 'Play',
        body: `<p>If the GPU draws a new frame into the framebuffer <b>while</b> the display is still scanning it out, the top of the screen shows the old frame and the bottom the new one. That jagged seam is <b>screen tearing</b>.</p>
               <p>The fix: draw into a hidden <b>back buffer</b>, then swap it with the front buffer during the vertical blank (<b>vsync</b>). Toggle it and compare.</p>`,
        note: ['In games', 'That\'s what the "V-Sync" option in game settings does. Newer monitors with G-Sync / FreeSync go further: the screen waits for the GPU instead of the other way round.'],
        scene(api) {
          const st = api.st, ROWS = 24, SX = 330, SY = 96, SW = 350, SH = 300, RH = SH / ROWS, TF = 2.2, TG = 0.62, BW = 34;
          const shown = Array(ROWS).fill(0); let t = 0, gf = 0, gT = 0, front = 0, tick = 0, lastRow = -1;
          const xOf = f => (f * 46) % (SW - BW);
          let s = T(160, 76, 'GPU MEMORY', 's') + T(SX + SW / 2, 76, 'WHAT YOU SEE', 's');
          s += `<rect x="${SX - 12}" y="${SY - 12}" width="${SW + 24}" height="${SH + 24}" rx="12" class="${K}bez"/><rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" fill="#1d3b6e"/><g id="rows"></g><line id="scan" x1="${SX - 8}" x2="${SX + SW + 8}" stroke="var(--on)" stroke-width="3"/>`;
          s += '<g id="bufs"></g>' + T(SX + SW / 2, SY + SH + 36, '', 't', 'middle', 'id="tr"') + T(SX + SW / 2, SY + SH + 60, '(slow motion)', 'm');
          flat(api, s);
          const rowsG = api.stage.querySelector('#rows'), scan = api.stage.querySelector('#scan'), bufs = api.stage.querySelector('#bufs'), tr = api.stage.querySelector('#tr');
          const buf = (y, label, f, hl) => R(40, y, 240, 150, hl ? 'on' : '', 10) + T(160, y + 18, label, 's') + `<rect x="56" y="${y + 34}" width="208" height="100" fill="#1d3b6e"/><rect x="${56 + xOf(f) * 208 / (SW)}" y="${y + 34}" width="${BW * 208 / SW}" height="100" fill="#ffb52e"/>`;
          rafLoop(api, dt => {
            t += dt; gT += dt;
            if (gT >= TG) { gT -= TG; gf++; }
            const u = (t % TF) / TF, scanFrac = u / 0.9, row = Math.floor(scanFrac * ROWS);
            if (row < lastRow) { if (st.dbl) front = gf; st.tears = new Set(shown).size - 1; api.refresh(); }
            if (row < ROWS && row !== lastRow) for (let r = Math.max(0, lastRow + 1); r <= row; r++) shown[r] = st.dbl ? front : gf;
            if (row < lastRow && row >= 0) for (let r = 0; r <= row; r++) shown[r] = st.dbl ? front : gf;
            lastRow = Math.min(row, ROWS);
            let h = ''; shown.forEach((f, r) => h += `<rect x="${SX + xOf(f)}" y="${SY + r * RH}" width="${BW}" height="${RH + 0.5}" fill="#ffb52e"/>`);
            rowsG.innerHTML = h;
            const sy = SY + Math.min(1, scanFrac) * SH; scan.setAttribute('y1', sy); scan.setAttribute('y2', sy); scan.setAttribute('opacity', scanFrac < 1 ? 1 : 0.2);
            bufs.innerHTML = st.dbl ? buf(96, 'FRONT BUFFER (being scanned)', front, false) + buf(266, 'BACK BUFFER (GPU draws here)', gf, true) + T(160, 436, 'swap only during vblank', 'm')
              : buf(96, 'ONE FRAMEBUFFER (drawn AND scanned)', gf, true) + T(160, 270, 'GPU overwrites it mid-scan', 'm');
            tr.textContent = st.dbl ? 'every frame shows one moment: no tearing' : `tears in the last frame: ${Math.max(0, st.tears)}`;
            if (++tick % 20 === 0) api.refresh();
          });
          const o = ovl(api, `<button class="sbtn pri" id="db">Double buffering + vsync: ${st.dbl ? 'ON' : 'OFF'}</button>`, 'bottom');
          o.querySelector('#db').onclick = e => { st.dbl = !st.dbl; e.target.textContent = 'Double buffering + vsync: ' + (st.dbl ? 'ON' : 'OFF'); front = gf; api.refresh(); if (st.dbl) api.toast('No more seams'); };
        },
        code: st => st.dbl ? { title: 'Double buffering + vsync', lines: ['<span class="k">while</span> (playing) {', '    draw_frame(back);     <span class="c">// off-screen</span>', '    wait_for_vblank();', '    swap(front, back);    <span class="c">// just a pointer swap</span>', '}'], hl: [1, 2, 3] }
          : { title: 'Single buffer', lines: ['<span class="k">while</span> (playing) {', '    draw_frame(front);    <span class="c">// while it\'s being</span>', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="c">// scanned out!</span>', '}'], hl: [1] },
        panel: st => ({ title: 'Live state', rows: [{ k: 'Buffers', v: st.dbl ? '2 (front + back)' : '1' }, { k: 'Vsync', v: st.dbl ? 'ON' : 'OFF' }, { k: 'Tears per frame', v: st.dbl ? 0 : Math.max(0, st.tears), hl: !st.dbl }],
          foot: 'The cost of double buffering: twice the memory, and up to one frame of extra delay.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Down the cable: HDMI & DisplayPort', tag: 'Concept',
        body: `<p>The <b>GPU</b> streams every frame out through a cable, pixel by pixel, line by line. Raw bandwidth = width × height × refresh rate × 24 bits. That adds up fast.</p>
               <p>Choose a monitor and see which cables can carry it.</p>`,
        note: ['Squeezing it in', 'When even the cable is too slow, GPUs use <b>DSC</b> (Display Stream Compression), a visually lossless compression standard, to fit 4K at 240 Hz and beyond.'],
        scene(api) {
          const st = api.st; let t = 0;
          const need = () => VRES[st.vr][1] * VRES[st.vr][2] * st.hz * 24 / 1e9;
          const build = () => {
            const n = need(), [name, w, h] = VRES[st.vr];
            let s = T(360, 70, `${w} × ${h} × ${st.hz} Hz × 24 bits = ${n.toFixed(1)} Gbit/s`, 'h');
            s += R(30, 150, 130, 100, 'dark', 12) + T(95, 190, 'GPU', 'w') + T(95, 212, 'scan-out', 'm', 'middle', 'style="fill:#ccc"');
            s += `<path id="cab" d="M160 200 C 280 200, 300 290, 420 250 S 520 200, 540 200" class="${K}wire"/><g id="dots"></g>`;
            s += `<rect x="540" y="110" width="160" height="110" rx="10" class="${K}bez"/><rect x="552" y="122" width="136" height="86" fill="#4d8dff"/><rect x="602" y="220" width="36" height="22" fill="var(--ink3)"/><rect x="580" y="242" width="80" height="8" rx="3" fill="var(--ink3)"/>` + T(620, 165, name + ' ' + st.hz, 'w');
            s += T(40, 300, 'USABLE BANDWIDTH OF EACH CABLE STANDARD', 's', 'start');
            const SC = 450 / 80;
            CABLES.forEach(([cn, cap], i) => { const y = 314 + i * 34, ok = cap >= n; s += T(40, y + 13, cn, 't', 'start') + R(130, y, cap * SC, 26, ok ? 'acc' : 'bad', 6) + T(130 + cap * SC + 8, y + 13, cap + ' Gbit/s ' + (ok ? '✓' : '✗'), 'm', 'start'); });
            const nx = 130 + Math.min(80, n) * SC; s += `<line x1="${nx}" x2="${nx}" y1="306" y2="490" stroke="var(--on)" stroke-width="3" stroke-dasharray="6 4"/>` + T(Math.min(nx, 640), 500, `needed: ${n.toFixed(1)}`, 't', 'middle', 'style="fill:var(--on)"');
            flat(api, s);
          };
          build();
          const COLS = ['#ff5a5a', '#3ccf6e', '#4d8dff', '#ffb52e', '#b48cff'];
          rafLoop(api, dt => {
            t += dt; const p = api.stage.querySelector('#cab'), g = api.stage.querySelector('#dots'); if (!p || !g) return;
            const L = p.getTotalLength(), v = 40 + need() * 9, n = 14; let h = '';
            for (let i = 0; i < n; i++) { const d = ((t * v) + i * L / n) % L, q = p.getPointAtLength(d); h += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="4.5" fill="${COLS[i % 5]}"/>`; }
            g.innerHTML = h;
          });
          const o = ovl(api, VRES.map((r, i) => `<button class="sbtn ${i === st.vr ? 'pri' : ''}" data-r="${i}">${r[0]}</button>`).join('') + [60, 120, 144, 240].map(h => `<button class="sbtn ${h === st.hz ? 'pri' : ''}" data-h="${h}">${h} Hz</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.r) st.vr = +b.dataset.r; else st.hz = +b.dataset.h; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', +x.dataset.r === st.vr && x.dataset.r != null || +x.dataset.h === st.hz)); build(); api.refresh(); });
        },
        code: st => { const [n, w, h] = VRES[st.vr], b = w * h * st.hz * 24; return { title: 'Bandwidth math', lines: [`pixels/s = ${w} × ${h} × ${st.hz}`, `         = <span class="n">${(w * h * st.hz / 1e6).toFixed(0)}</span> million`, `bits/s   = × 24 = <span class="n">${(b / 1e9).toFixed(2)}</span> Gbit/s`, `<span class="c"># plus ~5–20% for blanking intervals</span>`], hl: [2] }; },
        panel: st => { const n = VRES[st.vr][1] * VRES[st.vr][2] * st.hz * 24 / 1e9; return { title: 'Which cables work?', rows: CABLES.map(([c, cap]) => ({ k: c, sub: cap + ' Gbit/s', v: cap >= n ? '✓ fits' : '✗ too slow', hl: cap >= n })),
          foot: 'Usable data rates after line encoding. Real modes also need room for blanking, so treat borderline cases as "no".' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Bytes in a framebuffer, scanned out line by line, down a cable, into millions of tiny red, green and blue lights. That completes Input &amp; Output. Next unit: the <b>software</b> that runs it all, starting with booting up. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Roughly how much memory does one 1920×1080 frame take at 4 bytes per pixel?', o: ['8 KB', '800 KB', '8 MB', '8 GB'], a: 2, why: '1920 × 1080 × 4 = 8,294,400 bytes ≈ 8 MB.' },
          { q: 'What causes screen tearing?', o: ['A broken cable', 'The GPU changes the framebuffer while the display is scanning it out', 'Too few subpixels', 'The refresh rate is too high'], a: 1, why: 'Part of the screen shows the old frame and part the new one. Double buffering + vsync fixes it.' },
          { q: 'What is one pixel on an LCD made of?', o: ['One white light', 'Red, green and blue subpixels', 'Eight bits', 'A tiny mirror'], a: 1, why: 'Three subpixels whose brightness comes from the R, G, B bytes.' },
        ],
        scene(api) {
          Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.35, 13.2, 4.4, 0.35, { cls: 'board' });
          s += Iso.line([[2.6, 1.6, 0], [4.6, 1.6, 0]], 'wire live') + Iso.line([[7.6, 1.6, 0], [9.2, 1.6, 0]], 'wire live');
          s += '<g style="--tint:#4d8dff">' + Iso.box(0, 0.4, 0, 2.6, 2.4, 1, { cls: 'tint', extra: Iso.textL(1.3, 2.8, 0.5, 'GPU', 'big', 18) }) + '</g>';
          s += Iso.box(4.6, 0.6, 0, 3, 2, 0.5, { cls: 'plain', extra: Iso.textL(6.1, 2.6, 0.25, 'FRAMEBUFFER', '', 10) });
          const C = ['#ff5a5a', '#3ccf6e', '#4d8dff'];
          for (let k = 0; k < 6; k++) s += `<g style="--tint:${C[k % 3]}">` + Iso.box(4.8 + k * 0.45, 1.1, 0.5, 0.35, 1, 0.3, { cls: 'tint' }) + '</g>';
          s += Iso.box(9.2, 0, 0, 0.6, 3.2, 2.8, { cls: 'plain' });
          s += Iso.pill(10, 1.6, 2.2, '60× a second', 'acc', 40) + Iso.pill(6.1, 1.6, 0.8, '8 MB per frame', 'on', 40);
          api.svg(Iso.svg(s, 40));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Framebuffer', sub: 'pixels in memory', v: 'RGB bytes' }, { k: 'Frame size', sub: 'W × H × bytes', v: '≈ 8 MB' }, { k: 'Refresh', sub: 'scanned line by line', v: '60 Hz' }, { k: 'Subpixels', sub: 'R, G, B lights', v: 'LCD / OLED' }, { k: 'Tearing', sub: 'fixed by double buffering', v: 'vsync' }, { k: 'HDMI / DP', sub: 'Gbit/s down a cable', v: '48 / 80' }] }),
      },
    ],
  });
})();
