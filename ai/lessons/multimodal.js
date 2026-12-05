// Lesson · Multimodal: Vision & Audio
// Shared helpers for the "Advanced AI Engineering" lessons (guarded: load order is not guaranteed)
window.AIADV = window.AIADV || (() => {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = /^(import|from|def|return|for|in|if|elif|else|while|True|False|None|with|as|break|class|try|except|raise|not|and|or|lambda|continue|pass|async|await|yield)$/;
  const py = line => { let out = '', m; const re = /(#.*$)|("""[^]*?"""|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@?[A-Za-z_]\w*)|(\d[\d_]*(?:\.\d+)?)|([\s\S])/g;
    while ((m = re.exec(line))) out += m[1] ? `<span class="c">${esc(m[1])}</span>` : m[2] ? `<span class="s">${esc(m[2])}</span>` : m[3] ? (KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : m[3][0] === '@' ? `<span class="n">${m[3]}</span>` : m[3]) : m[4] ? `<span class="n">${m[4]}</span>` : esc(m[5]);
    return out; };
  const jl = line => { let out = '', m; const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?|true|false|null)|([\s\S])/g;
    while ((m = re.exec(line))) out += m[1] ? (m[2] ? `${esc(m[1])}${m[2]}` : `<span class="s">${esc(m[1])}</span>`) : m[3] ? `<span class="n">${m[3]}</span>` : esc(m[4]);
    return out; };
  const code = (title, src, hl = [], dim = []) => ({ title, lines: src.map(py), hl, dim });
  const jcode = (title, obj, hl = []) => ({ title, lines: JSON.stringify(obj, null, 2).split('\n').map(jl), hl });
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const css = (id, text) => { if (document.getElementById(id)) return; const c = document.createElement('style'); c.id = id; c.textContent = text; document.head.appendChild(c); };
  const wrap = (s, n) => { const out = []; let cur = ''; String(s).split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const PRICE = { 'claude-opus-5-5': [4, 20], 'claude-sonnet-5-5': [2, 10], 'claude-haiku-5-5': [0.1, 0.5] };
  const money = v => v >= 100 ? '$' + Math.round(v).toLocaleString('en-US') : v >= 1 ? '$' + v.toFixed(2) : v >= 0.01 ? '$' + v.toFixed(3) : '$' + v.toFixed(4);
  const kfmt = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : v >= 1e3 ? (v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(v));
  const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  css('adv-css', `
    svg .adv-t{fill:var(--ink);font:600 12.5px var(--sans)} svg .adv-s{fill:var(--ink2);font:600 11px var(--mono)} svg .adv-b{fill:var(--ink);font:800 15px var(--sans)}
    svg .adv-h{fill:var(--ink2);font:700 10.5px var(--mono);letter-spacing:.08em}
    svg .adv-box{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .adv-box.on{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2.5}
    svg .adv-box.warm{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .adv-box.bad{fill:color-mix(in srgb,var(--bad) 14%,var(--panel));stroke:var(--bad);stroke-width:2.5}
    svg .adv-box.ghost{fill:none;stroke-dasharray:5 4;stroke:var(--ink3)}
    svg .adv-wire{fill:none;stroke:var(--ink3);stroke-width:1.6} svg .adv-wire.live{stroke:var(--accent);stroke-width:2.4;stroke-dasharray:6 5;animation:advflow .7s linear infinite}
    svg .adv-wire.warm{stroke:var(--on);stroke-width:2.4} svg .adv-wire.bad{stroke:var(--bad);stroke-width:2.4}
    svg .adv-dot{fill:var(--on);stroke:var(--stroke);stroke-width:1.2} svg .adv-dot.acc{fill:var(--accent)} svg .adv-dot.bad{fill:var(--bad)}
    svg .adv-pop{animation:advpop .45s both} svg [data-id]{cursor:pointer}
    @keyframes advflow{to{stroke-dashoffset:-22}} @keyframes advpop{from{opacity:0;transform:translateY(8px)}}
    .adv-html{width:100%;height:100%;padding:16px 18px 70px;display:flex;flex-direction:column;gap:10px;font-size:13px;overflow:hidden}
    .adv-card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
    .adv-card h5{margin:0 0 6px;font:700 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)}
    .adv-pre{margin:0;font:12px/1.55 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)}
    .adv-pre .s{color:#b7791f} .adv-pre .n{color:var(--accent)} :root[data-theme=dark] .adv-pre .s{color:#e6c07b}
    a.adv-a{color:var(--accent-ink);font-weight:600;text-decoration-thickness:1.5px;text-underline-offset:2px} :root[data-theme=dark] a.adv-a{color:var(--accent)}
    .adv-tag{display:inline-block;font:700 9.5px var(--mono);letter-spacing:.06em;text-transform:uppercase;padding:2px 6px;border-radius:5px;background:var(--panel2);border:1px solid var(--line);color:var(--ink2)}
    .adv-tag.ill{background:var(--on-soft);border-color:var(--on);color:#8a5a00} :root[data-theme=dark] .adv-tag.ill{color:var(--on)}
  `);
  return { esc, py, jl, code, jcode, SVG, css, wrap, PRICE, money, kfmt, rng };
})();
(() => {
  const { esc, code, SVG, css, wrap, rng } = window.AIADV;
  css('mm-css', `
    .mm-row{display:flex;gap:14px;flex:1;min-height:0;align-items:stretch}
    .mm-cv{display:block;border-radius:12px;border:1px solid var(--line);background:#000;image-rendering:auto;cursor:crosshair}
    .mm-strip{display:flex;flex-wrap:wrap;gap:2px;align-content:flex-start;overflow:hidden}
    .mm-strip i{display:block;border-radius:2px;animation:advpop .3s both}
    .mm-strip i.hot{outline:2px solid var(--on);outline-offset:1px;z-index:1}
    .mm-seq{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
    .mm-tok{font:600 12.5px var(--mono);padding:4px 7px;border-radius:7px;border:1.5px solid var(--line);background:var(--panel2);cursor:pointer}
    .mm-tok.w{border-color:color-mix(in srgb,var(--accent) 60%,transparent);background:var(--accent-soft)}
    .mm-tok.on{background:var(--on);border-color:var(--on);color:#2a1d00}
    .mm-tok.img{width:16px;height:22px;padding:0;border:none;border-radius:3px;cursor:default}
    .mm-ans{border-left:3px solid var(--accent);background:var(--panel2);border-radius:8px;padding:8px 10px;line-height:1.45;animation:advpop .35s}
    .mm-blk{border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;font:12px/1.5 var(--mono);background:var(--panel2);overflow-wrap:anywhere}
    .mm-blk b{font-family:var(--sans)} .mm-blk.img{border-color:var(--on);background:var(--on-soft)} .mm-blk.txt{border-color:var(--accent);background:var(--accent-soft)}
    .mm-thumb{display:flex;gap:6px} .mm-thumb canvas{width:62px;height:62px;border-radius:8px;border:2px solid var(--line);cursor:pointer} .mm-thumb canvas.on{border-color:var(--accent)}
    .mm-q{display:flex;flex-direction:column;gap:6px}
    .mm-ok{color:var(--accent);font-weight:800} .mm-meh{color:#c77d00;font-weight:800} .mm-no{color:var(--bad);font-weight:800}
  `);

  // ---------- pictures painted in code (so pixels are real) ----------
  function paintHouse(c, S) {
    let g = c.createLinearGradient(0, 0, 0, S * .62); g.addColorStop(0, '#3d8fd6'); g.addColorStop(1, '#a9d8ff'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(S * .8, S * .18, S * .085, 0, 7); c.fill();
    c.fillStyle = '#f4f7fb'; [[.18, .16], [.3, .13], [.42, .17]].forEach(([x, y]) => { c.beginPath(); c.ellipse(S * x, S * y, S * .08, S * .035, 0, 0, 7); c.fill(); });
    c.fillStyle = '#47a84c'; c.fillRect(0, S * .62, S, S); c.fillStyle = '#5cbf60'; c.beginPath(); c.ellipse(S * .25, S * .66, S * .5, S * .1, 0, 0, 7); c.fill();
    c.fillStyle = '#f2e8cf'; c.fillRect(S * .45, S * .46, S * .3, S * .24);
    c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(S * .41, S * .47); c.lineTo(S * .6, S * .3); c.lineTo(S * .79, S * .47); c.closePath(); c.fill();
    c.fillStyle = '#6d4c41'; c.fillRect(S * .56, S * .58, S * .07, S * .12); c.fillStyle = '#7cc4ff'; c.fillRect(S * .48, S * .52, S * .06, S * .05); c.fillRect(S * .66, S * .52, S * .06, S * .05);
    c.fillStyle = '#795548'; c.fillRect(S * .15, S * .5, S * .04, S * .2); c.fillStyle = '#2e7d32'; c.beginPath(); c.arc(S * .17, S * .45, S * .1, 0, 7); c.fill();
  }
  const DOTS = (() => { const r = rng(7), d = []; while (d.length < 23) { const x = .64 + r() * .3, y = .08 + r() * .3; if (d.every(([a, b]) => Math.hypot(a - x, b - y) > .035)) d.push([x, y]); } return d; })();
  function paintChart(c, S) {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
    const V = [18, 27, 42, 35], base = S * .88;
    c.strokeStyle = '#999'; c.lineWidth = S / 448; c.beginPath(); c.moveTo(S * .1, S * .45); c.lineTo(S * .1, base); c.lineTo(S * .95, base); c.stroke();
    c.fillStyle = '#222'; c.font = `bold ${S * .035}px sans-serif`; c.fillText('Revenue ($M)', S * .1, S * .42);
    V.forEach((v, i) => { const x = S * (.15 + i * .2), h = v / 42 * S * .36; c.fillStyle = i === 2 ? '#16867d' : '#7fb8b2'; c.fillRect(x, base - h, S * .13, h);
      c.fillStyle = '#222'; c.font = `${S * .024}px sans-serif`; c.fillText('$' + v + 'M', x + S * .025, base - h - S * .012); c.fillText('Q' + (i + 1), x + S * .045, base + S * .035); });
    c.fillStyle = '#333'; DOTS.forEach(([x, y]) => { c.beginPath(); c.arc(S * x, S * y, S * .007, 0, 7); c.fill(); });
    c.fillStyle = '#666'; c.font = `${S * .022}px sans-serif`; c.fillText('count the dots →', S * .36, S * .2);
  }
  const offscreen = (S, paint) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; paint(cv.getContext('2d'), S); return cv; };
  let HOUSE = null; const house = () => HOUSE || (HOUSE = offscreen(224, paintHouse));
  const PS = [56, 32, 28, 16, 14, 8];
  const patchColors = p => { const n = 224 / p, d = house().getContext('2d').getImageData(0, 0, 224, 224).data, out = [];
    for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) { let R = 0, G = 0, B = 0; for (let y = 0; y < p; y++) for (let x = 0; x < p; x++) { const i = ((r * p + y) * 224 + q * p + x) * 4; R += d[i]; G += d[i + 1]; B += d[i + 2]; } const k = p * p; out.push([R / k, G / k, B / k]); }
    return out; };
  const rgb = c => `rgb(${c.map(Math.round).join(',')})`;

  // ---------- audio: real synthesis + a real STFT ----------
  const SR = 8000, NW = 256, HOP = 64;
  const SIG = {
    tone: ['Tone 440 Hz', t => Math.sin(2 * Math.PI * 440 * t)],
    chirp: ['Chirp', t => Math.sin(2 * Math.PI * (200 * t + 1500 * t * t))],
    chord: ['Chord', t => (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 554.37 * t) + Math.sin(2 * Math.PI * 659.25 * t)) / 3],
    vowel: ['Vowel “ah”', t => { let s = 0; const f0 = 140 * (1 + .03 * Math.sin(2 * Math.PI * 5 * t)); for (let k = 1; k <= 24; k++) { const f = 140 * k, a = Math.exp(-((f - 750) ** 2) / 2e4) + .6 * Math.exp(-((f - 1200) ** 2) / 3e4) + .25 * Math.exp(-((f - 2600) ** 2) / 6e4); s += a * Math.sin(2 * Math.PI * f0 * k * t); } return s / 2.2; }],
    melody: ['3 notes', t => { const f = t < .33 ? 523 : t < .66 ? 659 : 784, env = Math.min(1, ((t % .333) * 40)) * Math.exp(-(t % .333) * 4); return env * Math.sin(2 * Math.PI * f * t); }],
  };
  const SPEC = {};
  function spectro(k) {
    if (SPEC[k]) return SPEC[k];
    const x = new Float32Array(SR); for (let i = 0; i < SR; i++) x[i] = SIG[k][1](i / SR);
    const C = new Float32Array(NW), Sn = new Float32Array(NW), W = new Float32Array(NW);
    for (let n = 0; n < NW; n++) { C[n] = Math.cos(2 * Math.PI * n / NW); Sn[n] = Math.sin(2 * Math.PI * n / NW); W[n] = .5 - .5 * Math.cos(2 * Math.PI * n / (NW - 1)); }
    const F = [], nb = NW / 2 + 1; let mx = -1e9;
    for (let s = 0; s + NW <= SR; s += HOP) { const col = new Float32Array(nb);
      for (let b = 0; b < nb; b++) { let re = 0, im = 0; for (let n = 0; n < NW; n++) { const v = x[s + n] * W[n], j = (b * n) % NW; re += v * C[j]; im -= v * Sn[j]; } const db = 20 * Math.log10(Math.hypot(re, im) + 1e-6); col[b] = db; if (db > mx) mx = db; }
      F.push(col); }
    return (SPEC[k] = { x, F, mx, nb });
  }
  const heat = v => { v = Math.max(0, Math.min(1, v)); const a = [20, 21, 25], b = [22, 134, 125], c = [244, 165, 28], d = [255, 245, 220];
    const L = (p, q, t) => p.map((z, i) => z + (q[i] - z) * t); return v < .45 ? L(a, b, v / .45) : v < .8 ? L(b, c, (v - .45) / .35) : L(c, d, (v - .8) / .2); };

  // ---------- CLIP toy: real contrastive training ----------
  const PAIRS = [['🐶', 'a photo of a dog'], ['🐱', 'a photo of a cat'], ['🚗', 'a red car'], ['🌳', 'a tall tree'], ['🍕', 'a slice of pizza']];
  const DIM = 6;
  function clipInit(seed) { const r = rng(seed), g = () => (r() - .5) * 2;
    return { fi: PAIRS.map(() => Array.from({ length: DIM }, g)), ft: PAIRS.map(() => Array.from({ length: DIM }, g)), WI: Array.from({ length: 2 * DIM }, () => g() * .5), WT: Array.from({ length: 2 * DIM }, () => g() * .5), it: 0, hist: [], seed }; }
  const proj = (W, f) => { const a = f.reduce((s, v, i) => s + v * W[i], 0), b = f.reduce((s, v, i) => s + v * W[DIM + i], 0), n = Math.hypot(a, b) || 1; return [a / n, b / n]; };
  const embeds = M => [M.fi.map(f => proj(M.WI, f)), M.ft.map(f => proj(M.WT, f))];
  const sims = M => { const [U, V] = embeds(M); return U.map(u => V.map(v => u[0] * v[0] + u[1] * v[1])); };
  const TAU = .15;
  const loss = M => { const S = sims(M), n = S.length; let L = 0;
    for (let i = 0; i < n; i++) { const row = S[i].map(v => v / TAU), mr = Math.max(...row); L += -(row[i] - mr - Math.log(row.reduce((s, v) => s + Math.exp(v - mr), 0)));
      const col = S.map(r => r[i] / TAU), mc = Math.max(...col); L += -(col[i] - mc - Math.log(col.reduce((s, v) => s + Math.exp(v - mc), 0))); }
    return L / (2 * n); };
  function clipStep(M, lr = .4) { const P = [...M.WI.map((_, i) => ['WI', i]), ...M.WT.map((_, i) => ['WT', i])], g = [], h = 1e-4;
    P.forEach(([w, i]) => { const o = M[w][i]; M[w][i] = o + h; const a = loss(M); M[w][i] = o - h; const b = loss(M); M[w][i] = o; g.push((a - b) / (2 * h)); });
    P.forEach(([w, i], k) => M[w][i] -= lr * g[k]); M.it++; M.hist.push(loss(M)); if (M.hist.length > 200) M.hist.shift(); }

  Course.register({
    id: 'multimodal',
    state: () => ({ pi: 3, hot: -1, word: 'roof', res: 0, q3: 0, img4: 0, ask4: 0, sig: 'chirp', mode6: 'cascade', run6: -1, clip: null, sel7: -1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Images become tokens too', tag: 'Concept',
        body: `<p>A transformer eats a sequence of vectors. Text gets there through <a class="adv-a" href="#/tokens">tokens and embeddings</a>. An image gets there by cutting it into square <b>patches</b>: each patch is flattened and projected into an embedding, exactly like a word.</p>
               <p>Change the patch size. Click a patch to find its token.</p>`,
        note: ['Vision Transformer', 'The 2020 <b>ViT</b> paper, "An Image is Worth 16×16 Words", cut a 224×224 image into 16×16 patches: 14 × 14 = <b>196</b> tokens. Smaller patches see more detail but cost more tokens.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = PS[st.pi], n = 224 / p, cols = patchColors(p), sz = Math.max(5, Math.min(26, Math.floor(Math.sqrt(250 * 150 / (n * n))) - 2));
            api.svg(`<div class="adv-html"><div class="mm-row">
              <div class="adv-card" style="flex:none"><h5>224 × 224 image · ${n} × ${n} grid</h5><canvas class="mm-cv" id="mmC" width="448" height="448" style="width:300px;height:300px"></canvas></div>
              <div class="adv-card" style="flex:1;display:flex;flex-direction:column;min-width:0"><h5>Token sequence · ${n * n} image tokens</h5>
                <div class="mm-strip" id="mmS">${cols.map((c, i) => `<i data-k="${i}" class="${i === st.hot ? 'hot' : ''}" style="width:${sz}px;height:${sz}px;background:${rgb(c)};animation-delay:${Math.min(i, 200) * 3}ms"></i>`).join('')}</div>
                <div style="margin-top:auto;font:12px/1.5 var(--mono);color:var(--ink2)">${st.hot >= 0 ? `patch #${st.hot} → ${p}×${p}×3 = <b style="color:var(--ink)">${p * p * 3} numbers</b> → linear layer → one embedding vector` : 'read left→right, top→bottom, like words in a line'}</div></div></div></div>`);
            const cv = api.stage.querySelector('#mmC'), c = cv.getContext('2d'); c.imageSmoothingEnabled = true; c.drawImage(house(), 0, 0, 448, 448);
            const q = 448 / n; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = n > 20 ? .7 : 1.5;
            for (let k = 1; k < n; k++) { c.beginPath(); c.moveTo(k * q, 0); c.lineTo(k * q, 448); c.moveTo(0, k * q); c.lineTo(448, k * q); c.stroke(); }
            if (st.hot >= 0) { c.strokeStyle = '#f4a51c'; c.lineWidth = 5; c.strokeRect((st.hot % n) * q, Math.floor(st.hot / n) * q, q, q); }
          };
          api.stage.addEventListener('click', e => {
            const p = PS[st.pi], n = 224 / p;
            if (e.target.id === 'mmC') { const r = e.target.getBoundingClientRect(); st.hot = Math.floor((e.clientY - r.top) / r.height * n) * n + Math.floor((e.clientX - r.left) / r.width * n); }
            else if (e.target.dataset.k) st.hot = +e.target.dataset.k; else return;
            draw(); api.refresh(); });
          const ov = api.overlay(`<label class="slider">patch size <input type="range" min="0" max="5" value="${5 - st.pi}" id="mmP"><b>${PS[st.pi]} px</b></label>`, 'bottom');
          ov.oninput = e => { st.pi = 5 - +e.target.value; st.hot = -1; e.target.nextElementSibling.textContent = PS[st.pi] + ' px'; draw(); api.refresh(); };
          draw();
        },
        code: st => { const p = PS[st.pi], n = 224 / p; return code('Patchify with numpy', ['img = load_image("house.png")          # shape (224, 224, 3)', `P = ${p}`, `patches = img.reshape(${n}, P, ${n}, P, 3).swapaxes(1, 2)`, `patches = patches.reshape(-1, P * P * 3)   # (${n * n}, ${p * p * 3})`, '', '# the "embedding" step for images: one learned matrix', `tokens = patches @ W_patch + pos_embed     # (${n * n}, d_model)`], st.hot >= 0 ? [6] : [1, 3]); },
        panel: st => { const p = PS[st.pi], n = 224 / p; return { title: 'Image → tokens', rows: [{ k: 'Image', v: '224 × 224 px' }, { k: 'Patch', v: `${p} × ${p} px` }, { k: 'Grid', v: `${n} × ${n}` }, { k: 'Image tokens', v: (n * n).toLocaleString('en-US'), hl: true }, { k: 'Numbers per patch', v: p * p * 3 }], foot: 'Halve the patch size and the token count goes up <b>4×</b>. Attention cost grows with the square of the sequence length.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'One sequence: words and pixels', tag: 'Play',
        body: `<p>Once patches are vectors, the model just puts them <b>in the same sequence</b> as your words. <a class="adv-a" href="#/attention">Attention</a> then lets a word look at any patch, so "roof" can find the red pixels.</p>
               <p>Click a word and watch which patches it attends to.</p>`,
        note: ['Toy attention', 'Here the query is the word\'s colour and each key is a patch\'s average colour, scored by closeness and run through a real softmax. A trained model learns its query and key vectors instead.'],
        scene(api) {
          const st = api.st; const P = 16, n = 14;
          const WORDS = { what: null, colour: null, is: null, the: null, roof: [192, 57, 43], sky: [80, 160, 230], sun: [255, 210, 63], grass: [76, 175, 80], door: [109, 76, 65] };
          const draw = () => {
            const cols = patchColors(P), q = WORDS[st.word] || null;
            let att = null; if (q) { const sc = cols.map(c => -((c[0] - q[0]) ** 2 + (c[1] - q[1]) ** 2 + (c[2] - q[2]) ** 2) / (2 * 30 ** 2)), m = Math.max(...sc), e = sc.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); att = e.map(v => v / s); }
            const amax = att ? Math.max(...att) : 1;
            const seq = ['what', 'colour', 'is', 'the', 'roof', '?'];
            api.svg(`<div class="adv-html"><div class="adv-card"><h5>One input sequence · 6 text tokens + 196 image tokens</h5><div class="mm-seq">
                <span class="mm-tok img" style="background:linear-gradient(135deg,#3d8fd6,#47a84c);width:70px;color:#fff;font:700 10px var(--mono);display:grid;place-items:center">196 img</span>
                ${seq.map(w => `<span class="mm-tok w ${st.word === w ? 'on' : ''}" data-w="${w}">${w}</span>`).join('')}
                <span style="margin:0 6px;color:var(--ink3)">│ try:</span>${['sky', 'sun', 'grass', 'door'].map(w => `<span class="mm-tok ${st.word === w ? 'on' : ''}" data-w="${w}">${w}</span>`).join('')}</div></div>
              <div class="mm-row"><div class="adv-card" style="flex:none"><h5>Attention from “${esc(st.word)}”</h5><canvas class="mm-cv" id="mmA" width="448" height="448" style="width:290px;height:290px"></canvas></div>
                <div class="adv-card" style="flex:1"><h5>Top patches</h5>${att ? att.map((a, i) => [a, i]).sort((x, y) => y[0] - x[0]).slice(0, 6).map(([a, i]) => `<div style="display:flex;align-items:center;gap:8px;margin:5px 0;font:12px var(--mono)"><i style="width:18px;height:18px;border-radius:3px;background:${rgb(cols[i])};display:inline-block"></i>#${i}<span style="flex:1;height:8px;background:var(--panel2);border-radius:4px;overflow:hidden"><span style="display:block;height:100%;width:${a / amax * 100}%;background:var(--on)"></span></span>${(a * 100).toFixed(1)}%</div>`).join('') : `<p style="color:var(--ink2)">“${esc(st.word)}” has no colour of its own: a real model would attend broadly here, mostly to other words.</p>`}</div></div></div>`);
            const c = api.stage.querySelector('#mmA').getContext('2d'); c.drawImage(house(), 0, 0, 448, 448);
            if (att) { const qd = 448 / n; att.forEach((a, i) => { c.fillStyle = `rgba(10,12,16,${.82 * (1 - Math.pow(a / amax, .5))})`; c.fillRect((i % n) * qd, Math.floor(i / n) * qd, qd, qd); }); }
          };
          api.stage.addEventListener('click', e => { const w = e.target.closest('[data-w]'); if (!w) return; st.word = w.dataset.w; draw(); api.refresh(); });
          draw();
        },
        code: st => code('Inside the model (sketch)', ['text_emb = embed(tokenize("what colour is the roof?"))   # (6, d)', 'img_emb  = patchify(image) @ W_patch + pos           # (196, d)', 'x = concat([img_emb, text_emb])                      # (202, d)', '', '# one attention head, the word attending to everything:', 'q = x[i] @ W_q;  K = x @ W_k', 'weights = softmax(K @ q / sqrt(d))                   # 202 numbers', 'out = weights @ (x @ W_v)'], [5, 6]),
        panel: st => ({ title: 'Mixed sequence', rows: [{ k: 'Image tokens', v: 196 }, { k: 'Text tokens', v: 6 }, { k: 'Total length', v: 202, hl: true }, { k: 'Query word', v: st.word }], foot: 'The model does not "switch to vision mode". It is one transformer reading one sequence.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Resolution: what models see well', tag: 'Play',
        body: `<p>Big images are <b>downscaled</b> to a size budget before patching, because tokens cost money and time. Charts and clean documents survive well. <b>Tiny text</b> and <b>counting many small objects</b> are where vision models stumble.</p>
               <p>Shrink the budget, then ask a question.</p>`,
        note: ['Illustrative answers', 'The answers here are pre-written to show typical behaviour, not real model outputs. In practice: send images large enough to read, crop to the part that matters, and don\'t trust exact counts.'],
        scene(api) {
          const st = api.st; const R = [448, 224, 112, 56];
          const QS = [['What was Q3 revenue?', ['Q3 revenue was <b>$42M</b>, the highest quarter.', 'Q3 looks like about <b>$42M</b>.', 'Q3 is the tallest bar. The label is blurry; roughly $40M?', 'I can see four bars but can\'t read the labels.'], ['ok', 'ok', 'meh', 'no']],
            ['How many dots are there?', ['I count <b>21</b> dots. (There are 23.)', 'Roughly 20 dots.', 'There are some faint specks, maybe 10?', 'I don\'t see distinct dots.'], ['meh', 'meh', 'no', 'no']],
            ['Describe the image.', ['A bar chart of quarterly revenue, Q3 highest, with a cluster of small dots top right.', 'A revenue bar chart (Q3 highest) and some dots in the corner.', 'A bar chart with four bars; the third is tallest.', 'A simple bar chart.'], ['ok', 'ok', 'ok', 'meh']]];
          const draw = () => {
            const r = R[st.res], tok = (r / 14) ** 2, Q = QS[st.q3], v = Q[2][st.res];
            api.svg(`<div class="adv-html"><div class="mm-row"><div class="adv-card" style="flex:none"><h5>What the model gets · ${r}×${r} px</h5><canvas class="mm-cv" id="mmR" width="448" height="448" style="width:300px;height:300px"></canvas></div>
              <div class="adv-card mm-q" style="flex:1;min-width:0"><h5>Ask <span class="adv-tag ill">illustrative</span></h5>
                ${QS.map((q, i) => `<button class="sbtn ${st.q3 === i ? 'pri' : ''}" data-q="${i}" style="text-align:left;font-size:13px">${q[0]}</button>`).join('')}
                <div class="mm-ans" style="margin-top:6px">${Q[1][st.res]}</div>
                <div class="${v === 'ok' ? 'mm-ok' : v === 'meh' ? 'mm-meh' : 'mm-no'}">${v === 'ok' ? '✓ reliable' : v === 'meh' ? '~ approximate' : '✕ fails'}</div>
                <div style="margin-top:auto;font:12px/1.5 var(--mono);color:var(--ink2)">≈ ${tok.toLocaleString('en-US')} image tokens at 14 px patches</div></div></div></div>`);
            const c = api.stage.querySelector('#mmR').getContext('2d'), full = offscreen(448, paintChart), sm = document.createElement('canvas'); sm.width = sm.height = r;
            const s2 = sm.getContext('2d'); s2.imageSmoothingEnabled = true; s2.imageSmoothingQuality = 'high'; s2.drawImage(full, 0, 0, r, r);
            c.imageSmoothingEnabled = false; c.drawImage(sm, 0, 0, 448, 448);
          };
          api.stage.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; st.q3 = +b.dataset.q; draw(); api.refresh(); });
          const ov = api.overlay(`<label class="slider">image size <input type="range" min="0" max="3" value="${3 - st.res}" id="mmRes"><b>${R[st.res]} px</b></label>`, 'bottom');
          ov.oninput = e => { st.res = 3 - +e.target.value; e.target.nextElementSibling.textContent = R[st.res] + ' px'; draw(); api.refresh(); };
          draw();
        },
        code: st => code('Before you send: resize on purpose', ['from PIL import Image', '', 'img = Image.open("report.png")             # 2400 × 1800', `img.thumbnail((${[448, 224, 112, 56][st.res]}, ${[448, 224, 112, 56][st.res]}))                 # keeps aspect ratio`, '', '# better: crop to the region you care about', 'chart = img.crop((120, 300, 1320, 1100))'], [3]),
        panel: st => ({ title: 'Typical strengths', rows: [{ k: 'Charts & diagrams', v: 'good' }, { k: 'Clean documents (OCR)', v: 'good' }, { k: 'Scene description', v: 'good' }, { k: 'Counting many small things', v: 'weak', hl: st.q3 === 1 }, { k: 'Exact positions & sizes', v: 'weak' }, { k: 'Tiny text after downscaling', v: 'fails', hl: st.res >= 2 }], foot: 'General patterns; specific models vary. Test on your own images with an <a class="adv-a" href="#/evals">eval</a>.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Send an image with the API', tag: 'Play',
        body: `<p>With the Anthropic SDK, a user message's <code>content</code> can be a <b>list of blocks</b>. Put an <b>image block</b> (base64 bytes plus a media type) first, then a <b>text block</b> with your question.</p>
               <p>Pick an image: the base64 below is computed from the real pixels in your browser.</p>`,
        note: ['Order helps', 'Images placed <b>before</b> the question tend to work best. You can send several images in one message; label them in the text ("Image 1: …") so the model can refer to them.'],
        scene(api) {
          const st = api.st; const IM = [['house.png', paintHouse, 'What is in this picture?', 'A small cream house with a red roof on green grass, a tree on the left, and a sun and clouds in a blue sky.'], ['chart.png', paintChart, 'What trend does this chart show?', 'Revenue rises from $18M in Q1 to a peak of $42M in Q3, then dips to $35M in Q4.']];
          const draw = () => {
            const [nm, paint, qq, ans] = IM[st.img4], cv = offscreen(224, paint), url = cv.toDataURL('image/png'), b64 = url.split(',')[1];
            st.b64len = b64.length; st.b64head = b64.slice(0, 28);
            api.svg(`<div class="adv-html"><div class="adv-card" style="display:flex;gap:14px;align-items:center"><div class="mm-thumb">${IM.map((m, i) => `<canvas width="112" height="112" data-i="${i}" class="${st.img4 === i ? 'on' : ''}"></canvas>`).join('')}</div>
                <div style="font:12px/1.6 var(--mono);color:var(--ink2)">${nm} · 224×224<br>PNG bytes ≈ <b style="color:var(--ink)">${Math.round(b64.length * 3 / 4).toLocaleString('en-US')}</b> · base64 chars <b style="color:var(--ink)">${b64.length.toLocaleString('en-US')}</b></div></div>
              <div class="adv-card" style="display:flex;flex-direction:column;gap:8px"><h5>messages[0] = {"role": "user", "content": [ … ]}</h5>
                <div class="mm-blk img"><b>① image block</b><br>{"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": "${b64.slice(0, 40)}…"}}</div>
                <div class="mm-blk txt"><b>② text block</b><br>{"type": "text", "text": "${esc(qq)}"}</div></div>
              <div class="adv-card"><h5>response.content[0].text <span class="adv-tag ill">illustrative</span></h5><div class="mm-ans" ${st.ask4 ? '' : 'style="opacity:.35"'}>${st.ask4 ? esc(ans) : 'press “Send (simulated)”'}</div></div></div>`);
            api.stage.querySelectorAll('.mm-thumb canvas').forEach((c, i) => c.getContext('2d').drawImage(offscreen(112, IM[i][1]), 0, 0));
          };
          api.stage.addEventListener('click', e => { const c = e.target.closest('[data-i]'); if (!c) return; st.img4 = +c.dataset.i; st.ask4 = 0; draw(); api.refresh(); });
          const ov = api.overlay(`<button class="sbtn pri" data-a="send">Send (simulated)</button>`, 'bottom');
          ov.onclick = () => { st.ask4 = 1; draw(); api.refresh(); };
          draw();
        },
        code: st => code('Vision with the Anthropic Python SDK', ['import anthropic, base64', 'client = anthropic.Anthropic()', '', `with open("${['house', 'chart'][st.img4]}.png", "rb") as f:`, '    data = base64.standard_b64encode(f.read()).decode("utf-8")', '', 'response = client.messages.create(', '    model="claude-opus-5-5",', '    max_tokens=16000,', '    messages=[{"role": "user", "content": [', '        {"type": "image", "source": {"type": "base64",', '            "media_type": "image/png", "data": data}},', `        {"type": "text", "text": "${['What is in this picture?', 'What trend does this chart show?'][st.img4]}"},`, '    ]}],', ')', 'print(response.content[0].text)'], st.ask4 ? [15] : [10, 11, 12]),
        panel: st => ({ title: 'The request', rows: [{ k: 'Blocks in message', v: '2' }, { k: 'Block 1', v: 'image (base64)' }, { k: 'Block 2', v: 'text' }, { k: 'base64 size', sub: '4 chars per 3 bytes', v: (st.b64len || 0).toLocaleString('en-US') + ' chars', hl: true }], foot: 'Base64 makes binary safe inside JSON, at the cost of about 33% more bytes on the wire.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Sound becomes a picture', tag: 'Play',
        body: `<p>Audio is a long list of pressure samples: here <b>8,000 per second</b>. Models rarely read raw samples. Slice the wave into short overlapping windows, take a <b>Fourier transform</b> of each, and you get a <b>spectrogram</b>: time across, pitch up, loudness as colour.</p>
               <p>Pick a sound, press play.</p>`,
        note: ['Then tokens', 'Each spectrogram column (or small group of columns) becomes one audio token, just like an image patch. Whisper, a well-known speech model, turns 30 s of 16 kHz audio into an 80-band log-mel spectrogram this way.'],
        scene(api) {
          const st = api.st; let raf = null, ctx = null, t0 = 0, playing = false;
          const draw = (ph = -1) => {
            const S = spectro(st.sig);
            if (!api.stage.querySelector('#mmW')) api.svg(`<div class="adv-html"><div class="adv-card"><h5>Waveform · first 40 ms (zoomed) and the full second</h5><canvas id="mmW" width="1200" height="150" style="width:100%;height:92px;display:block"></canvas></div>
              <div class="adv-card" style="flex:1;display:flex;flex-direction:column;min-height:0"><h5>Spectrogram · ${S.F.length} windows × ${S.nb} frequency bins <span id="mmPk" style="float:right;color:var(--accent)"></span></h5><canvas id="mmSp" width="1200" height="420" style="width:100%;flex:1;min-height:0;display:block;border-radius:8px"></canvas></div></div>`);
            const w = api.stage.querySelector('#mmW').getContext('2d'), W = 1200, H = 150, css = getComputedStyle(document.documentElement);
            w.clearRect(0, 0, W, H); w.strokeStyle = css.getPropertyValue('--line'); w.beginPath(); w.moveTo(0, H / 2); w.lineTo(W, H / 2); w.moveTo(480, 0); w.lineTo(480, H); w.stroke();
            w.strokeStyle = css.getPropertyValue('--accent'); w.lineWidth = 2; w.beginPath(); for (let i = 0; i < 320; i++) { const y = H / 2 - S.x[i] * H * .42; i ? w.lineTo(i * 1.5, y) : w.moveTo(0, y); } w.stroke();
            w.strokeStyle = css.getPropertyValue('--on'); w.lineWidth = 1; w.beginPath(); for (let px = 0; px < 720; px++) { let mn = 1, mx = -1; for (let i = Math.floor(px * SR / 720); i < (px + 1) * SR / 720; i++) { mn = Math.min(mn, S.x[i]); mx = Math.max(mx, S.x[i]); } w.moveTo(480 + px, H / 2 - mx * H * .42); w.lineTo(480 + px, H / 2 - mn * H * .42); } w.stroke();
            if (ph >= 0) { w.fillStyle = css.getPropertyValue('--bad'); w.fillRect(480 + ph * 720, 0, 2, H); }
            const sp = api.stage.querySelector('#mmSp'), c = sp.getContext('2d'), F = S.F, nb = S.nb, img = c.createImageData(F.length, nb);
            F.forEach((col, x) => { for (let b = 0; b < nb; b++) { const [r, g, bl] = heat((col[b] - (S.mx - 70)) / 70), i = ((nb - 1 - b) * F.length + x) * 4; img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = bl; img.data[i + 3] = 255; } });
            const tmp = document.createElement('canvas'); tmp.width = F.length; tmp.height = nb; tmp.getContext('2d').putImageData(img, 0, 0);
            c.imageSmoothingEnabled = true; c.drawImage(tmp, 60, 0, 1140, 390); c.fillStyle = css.getPropertyValue('--panel'); c.fillRect(0, 0, 60, 420); c.fillRect(0, 390, 1200, 30);
            c.fillStyle = css.getPropertyValue('--ink2'); c.font = '600 20px ui-monospace,monospace'; [0, 1000, 2000, 3000, 4000].forEach(f => c.fillText(f / 1000 + 'k', 6, 390 - f / 4000 * 390 + (f ? 18 : -4)));
            [0, .25, .5, .75].forEach(t => c.fillText(t + ' s', 64 + t * 1140, 414)); c.fillText('Hz', 6, 410);
            const fi = ph >= 0 ? Math.min(F.length - 1, Math.floor(ph * F.length)) : Math.floor(F.length / 2); let bk = 1; for (let b = 1; b < nb; b++) if (F[fi][b] > F[fi][bk]) bk = b;
            if (ph >= 0) { c.fillStyle = '#fff'; c.fillRect(60 + ph * 1140, 0, 3, 390); }
            api.stage.querySelector('#mmPk').textContent = `loudest pitch ${ph >= 0 ? 'now' : 'at 0.5 s'}: ≈ ${Math.round(bk * SR / NW)} Hz`;
          };
          const stop = () => { playing = false; cancelAnimationFrame(raf); try { ctx && ctx.close(); } catch (e) { } ctx = null; };
          const play = () => { stop(); const S = spectro(st.sig);
            try { ctx = new (window.AudioContext || window.webkitAudioContext)(); const buf = ctx.createBuffer(1, SR, SR); buf.getChannelData(0).set(S.x.map(v => v * .35)); const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start(); } catch (e) { ctx = null; }
            playing = true; t0 = performance.now(); const tick = () => { const ph = (performance.now() - t0) / 1000; if (ph >= 1 || !playing) { draw(); stop(); return; } draw(ph); raf = requestAnimationFrame(tick); }; tick(); };
          const ov = api.overlay(Object.keys(SIG).map(k => `<button class="sbtn ${st.sig === k ? 'pri' : ''}" data-s="${k}">${SIG[k][0]}</button>`).join('') + `<button class="sbtn" data-s="play">🔊 Play</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'play') return play();
            stop(); st.sig = b.dataset.s; ov.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('pri', x === b)); api.stage.innerHTML = ''; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: st => code('A spectrogram in numpy', ['sr = 8000', 't = np.arange(sr) / sr                 # one second', { tone: 'x = np.sin(2 * np.pi * 440 * t)', chirp: 'x = np.sin(2 * np.pi * (200 * t + 1500 * t**2))', chord: 'x = sum(np.sin(2 * np.pi * f * t) for f in (440, 554.37, 659.25)) / 3', vowel: 'x = sum(formant(f0 * k) * np.sin(2 * np.pi * f0 * k * t) for k in range(1, 25))', melody: 'x = notes([523, 659, 784], seconds=1/3)' }[st.sig], '', 'N, hop = 256, 64                        # 32 ms window, 8 ms step', 'win = np.hanning(N)', 'frames = np.stack([x[i:i + N] * win for i in range(0, len(x) - N + 1, hop)])', 'spec = np.abs(np.fft.rfft(frames, axis=1))  # (122, 129)', 'spec_db = 20 * np.log10(spec + 1e-6)          # loudness in decibels'], [2, 7, 8]),
        panel: st => ({ title: 'Audio numbers', rows: [{ k: 'Sample rate', v: '8,000 / s' }, { k: 'Samples per second', v: '8,000' }, { k: 'Window', v: '256 samples (32 ms)' }, { k: 'Hop', v: '64 samples (8 ms)' }, { k: 'Windows', v: spectro(st.sig).F.length, hl: true }, { k: 'Bins per window', sub: '0 – 4 kHz', v: 129 }], foot: 'Highest frequency you can capture = half the sample rate (the <b>Nyquist</b> limit): 4 kHz here. Speech models typically use 16 kHz audio.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Voice apps: pipeline or native?', tag: 'Concept',
        body: `<p>The classic voice assistant is a <b>pipeline</b>: speech-to-text, a text LLM, then text-to-speech. It is modular and easy to log, but every hop adds delay, and <b>tone</b> is lost in the transcript.</p>
               <p>A <b>native audio model</b> takes audio tokens in and produces audio tokens out. Say something sarcastic to both.</p>`,
        note: ['Illustrative', 'Stage timings and replies are made up to show the shape of the trade-off. Real latencies depend on models, hardware and streaming; pipelines stream between stages to hide much of the delay.'],
        scene(api) {
          const st = api.st; let t = null;
          const M = { cascade: { st: [['🎤', 'mic'], ['STT', 'speech → text'], ['LLM', 'text → text'], ['TTS', 'text → speech'], ['🔊', 'speaker']], ms: [0, 300, 450, 250, 0], heard: '"oh great, another meeting"', reply: '"Sounds productive! Want me to add it to your calendar?"', lost: 'Sarcasm lost: the transcript is just words.' },
            native: { st: [['🎤', 'mic'], ['enc', 'audio → tokens'], ['Model', 'audio tokens in & out'], ['dec', 'tokens → audio'], ['🔊', 'speaker']], ms: [0, 40, 500, 40, 0], heard: '(audio: flat, sarcastic tone)', reply: '"Ha, sounds like a long day. Want me to find a shorter slot?"', lost: 'Tone, pauses and emphasis reach the model.' } };
          const draw = () => {
            const m = M[st.mode6], r = st.run6; let s = '';
            s += `<rect class="adv-box warm" x="20" y="24" width="650" height="44" rx="12"/><text class="adv-t" x="40" y="51">🗣 User says, rolling their eyes: “Oh great, another meeting.”</text>`;
            m.st.forEach(([a, b], i) => { const x = 22 + i * 132, on = r >= i;
              s += `<rect class="adv-box ${on ? (i === r ? 'warm' : 'on') : ''}" x="${x}" y="110" width="116" height="78" rx="12"/><text class="adv-b" x="${x + 58}" y="146" text-anchor="middle" style="font-size:${a.length > 3 ? 16 : 20}px">${a}</text><text class="adv-s" x="${x + 58}" y="170" text-anchor="middle" style="font-size:10px">${b}</text>`;
              if (i < 4) s += `<path class="adv-wire ${r > i ? 'live' : ''}" d="M${x + 116} 149 L${x + 132} 149"/>`;
              if (m.ms[i]) s += `<rect x="${x + 8}" y="200" width="${m.ms[i] / 5}" height="10" rx="4" fill="var(--on)" opacity="${on ? 1 : .3}"/><text class="adv-s" x="${x + 8}" y="226" style="font-size:10px">~${m.ms[i]} ms</text>`; });
            const tot = m.ms.reduce((a, b) => a + b, 0);
            s += `<text class="adv-h" x="22" y="262">TIME TO FIRST SOUND (ILLUSTRATIVE): ~${tot} MS</text>`;
            if (r >= 2) s += `<g class="adv-pop"><rect class="adv-box" x="22" y="280" width="646" height="44" rx="10"/><text class="adv-s" x="38" y="300">what the model receives</text><text class="adv-t" x="38" y="316" style="font-family:var(--mono)">${esc(m.heard)}</text></g>`;
            if (r >= 4) s += `<g class="adv-pop"><rect class="adv-box on" x="22" y="336" width="646" height="44" rx="10"/><text class="adv-s" x="38" y="356">assistant replies (illustrative)</text><text class="adv-t" x="38" y="372">${esc(m.reply)}</text></g>
              <text class="adv-b adv-pop" x="345" y="412" text-anchor="middle" style="fill:${st.mode6 === 'cascade' ? 'var(--bad)' : 'var(--accent)'}">${m.lost}</text>`;
            api.svg(SVG(690, 440, s));
          };
          const run = () => { clearInterval(t); st.run6 = 0; draw(); t = setInterval(() => { st.run6++; draw(); if (st.run6 >= 4) { clearInterval(t); api.refresh(); } }, 600); };
          const ov = api.overlay(`<button class="sbtn ${st.mode6 === 'cascade' ? 'pri' : ''}" data-m="cascade">Pipeline (STT → LLM → TTS)</button><button class="sbtn ${st.mode6 === 'native' ? 'pri' : ''}" data-m="native">Native audio model</button><button class="sbtn" data-m="go">▶ Speak</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.m !== 'go') { st.mode6 = b.dataset.m; ov.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); } run(); };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => st.mode6 === 'cascade' ? code('Pipeline: three models in a row', ['text = speech_to_text(audio_in)        # e.g. a Whisper-style model', '', 'response = client.messages.create(', '    model="claude-haiku-5-5", max_tokens=16000,', '    messages=[{"role": "user", "content": text}])', 'reply = response.content[0].text', '', 'audio_out = text_to_speech(reply)       # any TTS engine'], [0, 7])
          : code('Native: one model, audio both ways (pseudocode)', ['audio_tokens = audio_encoder(audio_in)   # spectrogram → tokens', 'out_tokens = speech_model.generate(audio_tokens)', 'audio_out = audio_decoder(out_tokens)    # tokens → waveform', '', '# no transcript in the middle: tone and timing survive'], [1]),
        panel: st => ({ title: st.mode6 === 'cascade' ? 'Pipeline' : 'Native audio', rows: st.mode6 === 'cascade' ? [{ k: 'Swap any part', v: 'yes ✓' }, { k: 'Text logs to debug', v: 'yes ✓' }, { k: 'Tone & emotion', v: 'lost', hl: true }, { k: 'Latency', v: 'adds up per hop' }] : [{ k: 'Swap any part', v: 'no' }, { k: 'Text logs to debug', v: 'harder' }, { k: 'Tone & emotion', v: 'kept ✓', hl: true }, { k: 'Latency', v: 'one model, lower' }], foot: 'Many production voice agents still use pipelines for control and cost; native models win on natural conversation.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'CLIP: one space for pictures and words', tag: 'Deep dive',
        body: `<p>How do image and text vectors end up "speaking the same language"? <b>Contrastive learning</b> (CLIP, 2021): train an image encoder and a text encoder together so a matching image–caption pair has <b>high similarity</b> and every mismatched pair has low similarity.</p>
               <p>Press <b>Train</b> and watch the diagonal light up.</p>`,
        note: ['Real training, tiny scale', 'Two little projections are trained here by gradient descent on the real symmetric contrastive loss. CLIP did the same with 400 million image–caption pairs from the web, which is why it can match images to captions it never saw.'],
        scene(api) {
          const st = api.st; if (!st.clip) st.clip = clipInit(1); const SEEDS = [6, 8, 17, 19, 22, 33, 11, 24, 45, 1]; let raf = null, on = false;
          const draw = () => {
            const M = st.clip, S = sims(M), [U, V] = embeds(M); let s = '';
            const X0 = 120, Y0 = 92, C = 52;
            s += `<text class="adv-h" x="${X0}" y="40">SIMILARITY MATRIX (COSINE)</text>`;
            PAIRS.forEach(([e, cap], j) => s += `<text class="adv-s" transform="translate(${X0 + j * C + C / 2 + 4} ${Y0 - 8}) rotate(-35)" style="font-size:10px">${cap.replace('a photo of ', '').replace('a slice of ', '')}</text>`);
            PAIRS.forEach(([e], i) => { s += `<text x="${X0 - 30}" y="${Y0 + i * C + C / 2 + 9}" text-anchor="middle" style="font-size:26px" data-id="i${i}">${e}</text>`;
              S[i].forEach((v, j) => { const t = (v + 1) / 2, c = heat(t), best = S[i].indexOf(Math.max(...S[i])) === j;
                s += `<rect x="${X0 + j * C}" y="${Y0 + i * C}" width="${C - 3}" height="${C - 3}" rx="6" fill="${rgb(c)}" stroke="${st.sel7 === i && best ? 'var(--bad)' : i === j ? 'var(--ink)' : 'none'}" stroke-width="${st.sel7 === i && best ? 4 : 1.5}" data-id="i${i}"/><text x="${X0 + j * C + C / 2 - 1}" y="${Y0 + i * C + C / 2 + 3}" text-anchor="middle" style="font:700 11px var(--mono);fill:${t > .6 ? '#222' : '#fff'}" pointer-events="none">${v.toFixed(2)}</text>`; }); });
            s += `<text class="adv-s" x="${X0}" y="${Y0 + 5 * C + 22}">rows: images · columns: captions</text>`;
            const cx = 530, cy = 210, R = 115;
            s += `<text class="adv-h" x="${cx}" y="40" text-anchor="middle">SHARED 2-D SPACE</text><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--line)" stroke-width="1.5"/><line x1="${cx - R - 8}" x2="${cx + R + 8}" y1="${cy}" y2="${cy}" stroke="var(--line)"/><line y1="${cy - R - 8}" y2="${cy + R + 8}" x1="${cx}" x2="${cx}" stroke="var(--line)"/>`;
            PAIRS.forEach(([e, cap], i) => { const [ux, uy] = U[i], [vx, vy] = V[i];
              s += `<line x1="${cx + ux * R}" y1="${cy - uy * R}" x2="${cx + vx * R * .78}" y2="${cy - vy * R * .78}" stroke="${['#16867d', '#e08a00', '#5b6ee1', '#d9534f', '#3fa34d'][i]}" stroke-width="2" stroke-dasharray="4 3"/>
                <circle cx="${cx + vx * R * .78}" cy="${cy - vy * R * .78}" r="6" fill="${['#16867d', '#e08a00', '#5b6ee1', '#d9534f', '#3fa34d'][i]}"/>
                <text x="${cx + ux * R}" y="${cy - uy * R + 9}" text-anchor="middle" style="font-size:24px">${e}</text>`; });
            s += `<text class="adv-s" x="${cx}" y="${cy + R + 34}" text-anchor="middle">emoji = image vector · dot = caption vector</text>`;
            const h = M.hist; if (h.length > 1) { const mx = Math.max(...h, 1.7); s += `<text class="adv-h" x="430" y="392">LOSS</text><polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${h.map((v, i) => `${470 + i / Math.max(h.length - 1, 1) * 190},${410 - v / mx * 40}`).join(' ')}"/>`; }
            api.svg(SVG(690, 430, s));
          };
          const loop = () => { if (!on) return; clipStep(st.clip); draw(); if (st.clip.it % 15 === 0) api.refresh(); if (st.clip.it >= 320) { stop(); api.toast('Pairs found each other: the diagonal <b>wins</b>'); return; } raf = requestAnimationFrame(loop); };
          const stop = () => { on = false; cancelAnimationFrame(raf); const b = ov.querySelector('[data-a=train]'); if (b) b.textContent = '▶ Train'; api.refresh(); };
          const ov = api.overlay(`<button class="sbtn pri" data-a="train">▶ Train</button><button class="sbtn" data-a="reset">Reset weights</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'train') { if (on) return stop(); on = true; b.textContent = '⏸ Pause'; loop(); }
            else { stop(); st.clip = clipInit(SEEDS[(SEEDS.indexOf(st.seed7) + 1) % SEEDS.length]); st.seed7 = st.clip.seed; st.sel7 = -1; draw(); api.refresh(); } };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.sel7 = +g.dataset.id.slice(1); draw(); api.refresh(); });
          api.onLeave(() => { on = false; cancelAnimationFrame(raf); });
          draw();
        },
        code: st => code('CLIP training step (PyTorch-style)', ['img = F.normalize(image_encoder(images), dim=-1)   # (B, d)', 'txt = F.normalize(text_encoder(captions), dim=-1)  # (B, d)', 'logits = img @ txt.T / temperature                 # (B, B)', 'labels = torch.arange(B)          # match i is in column i', 'loss = (F.cross_entropy(logits, labels) +', '        F.cross_entropy(logits.T, labels)) / 2', 'loss.backward(); optimizer.step()'], [2, 4, 5]),
        panel: st => { const M = st.clip; if (!M) return { title: 'Training', rows: [] }; const S = sims(M), right = S.filter((r, i) => r.indexOf(Math.max(...r)) === i).length;
          const sel = st.sel7 >= 0 ? PAIRS[S[st.sel7].indexOf(Math.max(...S[st.sel7]))][1] : null;
          return { title: 'Training', rows: [{ k: 'Steps', v: M.it }, { k: 'Loss', v: loss(M).toFixed(3), hl: true }, { k: 'Images matched to own caption', v: right + ' / 5' }, { k: st.sel7 >= 0 ? `Best caption for ${PAIRS[st.sel7][0]}` : 'Click an image row', v: sel ? esc(sel) : '–' }], foot: 'Matching an image to the best caption out of a list is <b>zero-shot classification</b>. The same shared space powers image search.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Images become <b>patch tokens</b>, audio becomes a <b>spectrogram</b> and then tokens, and both join text in one sequence. Resolution is a cost/quality dial. <b>Contrastive</b> training puts pictures and words in one space.</p>
               <p>Next: what happens when the sequence gets <b>very</b> long.</p>`,
        quiz: [
          { q: 'A 224×224 image with 16×16 patches gives how many image tokens?', o: ['16', '196', '224', '50,176'], a: 1, why: '224 / 16 = 14 per side, and 14 × 14 = 196.' },
          { q: 'Why might a model misread tiny labels in a big screenshot?', o: ['Images are downscaled to a size budget before patching', 'Models cannot see text at all', 'base64 loses pixels', 'The text block came first'], a: 0, why: 'Downscaling blurs small text. Crop or send at higher resolution.' },
          { q: 'What does a speech-to-text → LLM → text-to-speech pipeline lose?', o: ['The words', 'Tone and emotion in the voice', 'The ability to log', 'Nothing at all'], a: 1, why: 'The transcript keeps the words but drops how they were said.' },
        ],
        scene(api) { Course.lessons.multimodal.steps[0].scene(api); },
        code: st => Course.lessons.multimodal.steps[0].code(st),
        panel: () => ({ title: 'You learned', rows: [{ k: 'Images', v: 'patches → tokens' }, { k: 'Mixed input', v: 'one sequence' }, { k: 'Resolution', v: 'tokens vs detail' }, { k: 'API', v: 'image block + text block' }, { k: 'Audio', v: 'spectrogram → tokens' }, { k: 'CLIP', v: 'contrastive, shared space' }] }),
      },
    ],
  });
})();
