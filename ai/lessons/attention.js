// Lesson · Attention
window.AIK = window.AIK || (() => {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = /^(import|from|def|return|for|in|if|elif|else|while|True|False|None|with|as|break|class|try|except|raise|not|and|or|lambda|continue|pass|async|await|self)$/;
  const py = line => { let out = '', m; const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_]\w*)|(\d+(?:\.\d+)?)|([\s\S])/g;
    while ((m = re.exec(line))) out += m[1] ? `<span class="c">${esc(m[1])}</span>` : m[2] ? `<span class="s">${esc(m[2])}</span>` : m[3] ? (KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : m[3]) : m[4] ? `<span class="n">${m[4]}</span>` : esc(m[5]);
    return out; };
  const code = (title, src, hl = [], dim = []) => ({ title, lines: src.map(py), hl, dim });
  const svg = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const css = (id, text) => { if (document.getElementById(id)) return; const c = document.createElement('style'); c.id = id; c.textContent = text; document.head.appendChild(c); };
  const softmax = a => { const m = Math.max(...a), e = a.map(v => Math.exp(v - m)), s = e.reduce((x, y) => x + y, 0); return e.map(v => v / s); };
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const pt = (svgEl, e) => { const p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgEl.getScreenCTM().inverse()); };
  const HUES = ['#16867d', '#e08a00', '#5b6ee1', '#d9534f', '#3fa34d', '#a855c4'];
  const chip = (x, y, w, h, label, hue, cls = '', extra = '') => `<g class="aik-chip ${cls}" ${extra}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" style="fill:color-mix(in srgb,${hue} 24%,var(--panel));stroke:${hue}"/><text x="${x + w / 2}" y="${y + h / 2 + 1}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text></g>`;
  css('aik-css', `svg .aik-t{fill:var(--ink);font:600 13px var(--sans)} svg .aik-b{fill:var(--ink);font:800 15px var(--sans)} svg .aik-h{fill:var(--ink);font:800 18px var(--sans)}
    svg .aik-s{fill:var(--ink2);font:600 11px var(--mono)} svg .aik-m{fill:var(--ink);font:700 12px var(--mono)} svg .aik-w{fill:#fff;font:700 12px var(--mono)}
    svg .aik-chip rect{stroke-width:1.6} svg .aik-chip text{fill:var(--ink);font:700 13px var(--mono)} svg .aik-chip.dim{opacity:.3} svg .aik-chip.pop{animation:aikpop .35s cubic-bezier(.2,1.6,.4,1)}
    svg [data-id]{cursor:pointer} svg .aik-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .aik-card.acc{stroke:var(--accent);stroke-width:2.2} svg .aik-card.on{stroke:var(--on);stroke-width:2.4}
    svg .aik-ax{stroke:var(--line);stroke-width:1.2} svg .aik-grid{stroke:var(--line);stroke-width:.8;stroke-dasharray:3 4}
    svg .aik-bar{fill:var(--accent)} svg .aik-bar.on{fill:var(--on)} svg .aik-bar.off{fill:var(--ink3);opacity:.35} svg .aik-track{fill:var(--panel2);stroke:var(--line)}
    svg .aik-arrow{stroke:var(--ink);stroke-width:2.5;fill:none} svg .aik-arrow.acc{stroke:var(--accent)} svg .aik-arrow.on{stroke:var(--on)}
    svg .aik-fade{animation:aikfade .4s ease-out both} @keyframes aikfade{from{opacity:0}} @keyframes aikpop{from{transform:translateY(8px);opacity:0}}
    svg .aik-flow{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:8 7;animation:flow .5s linear infinite}
    .aik-sel{font:700 13px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px}
    .sbtn.act{background:var(--accent-soft);border-color:var(--accent);color:var(--accent-ink)}`);
  return { esc, py, code, svg, css, softmax, dot, pt, HUES, chip };
})();

(() => {
  const K = window.AIK, esc = K.esc;
  K.css('att-css', `svg .att-arc{fill:none;stroke:var(--accent);stroke-linecap:round} svg .att-cell{stroke:var(--panel);stroke-width:1.5}
    svg .att-w{fill:var(--ink);font:800 13px var(--sans)} svg .att-sel rect{stroke-width:3!important}
    svg .att-col{fill:var(--ink2);font:700 11px var(--mono)} svg .att-hd{fill:var(--accent-ink);font:800 12px var(--sans)}`);

  // ---------- the sentence + illustrative attention logits (like one trained "coreference" head) ----------
  const SENT = end => ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', end];
  const LINKS = {
    tired: { 7: { 1: 4.2, 5: 1.6 }, 9: { 1: 2.6, 7: 2.2, 8: 1.4 } },
    wide: { 7: { 5: 4.2, 1: 1.6 }, 9: { 5: 2.6, 7: 2.2, 8: 1.4 } },
  };
  const COMMON = { 1: { 0: 1.6 }, 2: { 1: 1.8 }, 3: { 1: 2.2, 5: 2.0, 2: 1.4 }, 4: { 5: 1.6 }, 5: { 3: 2.2, 4: 1.4 }, 6: { 3: 1.6, 2: 1.2 }, 8: { 7: 2.2 } };
  function logits(end) {
    const n = 10, L = LINKS[end];
    return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
      let v = i === j ? 1.0 : j === i - 1 ? 0.6 : 0;
      v += ((COMMON[i] || {})[j] || 0) + ((L[i] || {})[j] || 0);
      return v;
    }));
  }
  const attn = (end, causal) => logits(end).map((row, i) => K.softmax(row.map((v, j) => causal && j > i ? -1e9 : v)));
  const hm = w => `color-mix(in srgb,var(--accent) ${Math.round(Math.min(1, w * 1.6) * 100)}%,var(--panel2))`;

  // word chips in one row; returns centres
  function wordRow(words, y, sel, o = {}) {
    const W = o.W || 720, x0 = o.x0 || 20, ws = words.map(w => w.length * 8.4 + 18), tot = ws.reduce((a, b) => a + b, 0) + (words.length - 1) * 6;
    let x = x0 + (W - x0 * 2 - tot) / 2, s = ''; const cx = [];
    words.forEach((w, i) => { const hue = i === sel ? '#e08a00' : '#16867d';
      s += `<g data-id="w${i}" class="${i === sel ? 'att-sel' : ''}">` + K.chip(x, y, ws[i], 34, w, hue) + '</g>'; cx.push(x + ws[i] / 2); x += ws[i] + 6; });
    return { s, cx };
  }
  function arcs(cx, y, i, row, up = true) {
    return row.map((w, j) => { if (j === i || w < 0.02) return ''; const x1 = cx[i], x2 = cx[j], h = Math.min(190, 30 + Math.abs(x2 - x1) * 0.45);
      return `<path class="att-arc" d="M${x1},${y} C${x1},${up ? y - h : y + h} ${x2},${up ? y - h : y + h} ${x2},${y}" style="stroke-width:${(1 + w * 16).toFixed(1)};opacity:${(0.25 + w * 0.75).toFixed(2)}"/>`; }).join('');
  }

  // ---------- 2D query / key / value toy ----------
  const QW = ['The', 'animal', 'street', 'it', 'tired'];
  const KEYS = [[-0.6, -1.0], [2.2, 0.6], [0.5, 2.2], [-1.0, 0.6], [1.4, -0.9]];
  const VALS = [[0.0, 0.1], [1.0, 0.0], [0.0, 1.0], [0.2, 0.2], [0.5, -0.5]];
  const qkv = q => { const sc = KEYS.map(k => K.dot(q, k)), sc2 = sc.map(v => v / Math.SQRT2), w = K.softmax(sc2), ex = sc2.map(v => Math.exp(v));
    return { sc, sc2, ex, w, out: [0, 1].map(d => w.reduce((s, wi, i) => s + wi * VALS[i][d], 0)) }; };
  const f2 = v => v.toFixed(2), vs = v => `[${v.map(x => x.toFixed(1)).join(', ')}]`;
  const markers = `<defs>${[['attA', 'var(--accent)'], ['attO', 'var(--on)'], ['attI', 'var(--ink3)']].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('')}</defs>`;

  // ---------- multi-head patterns (illustrative) ----------
  const HEADS = [
    ['Coreference', end => attn(end, true)],
    ['Previous word', () => Array.from({ length: 10 }, (_, i) => K.softmax(Array.from({ length: 10 }, (_, j) => j > i ? -1e9 : j === Math.max(0, i - 1) ? 4 : 0)))],
    ['Verb ↔ noun', () => { const T = { 3: [1, 5], 2: [1], 5: [3], 8: [7], 9: [1], 6: [3] };
      return Array.from({ length: 10 }, (_, i) => K.softmax(Array.from({ length: 10 }, (_, j) => j > i ? -1e9 : (T[i] || []).includes(j) ? 3 : j === i ? 1 : 0))); }],
    ['First-token sink', () => Array.from({ length: 10 }, (_, i) => K.softmax(Array.from({ length: 10 }, (_, j) => j > i ? -1e9 : j === 0 ? 2.5 : 0.3)))],
  ];

  // seeded normal RNG for the √d demo
  const rng = seed => { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; };
  const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  function scaleDemo(d, seed, scaled) {
    const r = rng(seed), q = Array.from({ length: d }, () => gauss(r)), ks = Array.from({ length: 8 }, () => Array.from({ length: d }, () => gauss(r)));
    const sc = ks.map(k => K.dot(q, k) / (scaled ? Math.sqrt(d) : 1));
    return { sc, w: K.softmax(sc) };
  }
  const fmtB = b => b >= 1e12 ? (b / 1e12).toFixed(1) + ' TB' : b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : (b / 1e3).toFixed(0) + ' KB';
  const fmtN = n => n >= 1e12 ? (n / 1e12).toFixed(1) + 'T' : n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(0) + 'k' : n;

  Course.register({
    id: 'attention',
    state: () => ({ end: 'tired', sel: 7, causal: false, row: 7, q: [2.0, 0.4], stage: 0, head: 0, hsel: 7, d: 64, seed: 7, scaled: true, n: 13 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'What does “it” mean?', tag: 'Story',
        body: `<p>“The animal didn't cross the street because <b>it</b> was tired.” You instantly know <b>it</b> = the animal. Change one word to “wide”, and <b>it</b> = the street.</p>
               <p>To understand a word, a model must <b>look at other words</b>. That looking is called <b>attention</b>. Click any word.</p>`,
        note: ['Illustrative weights', 'These arcs mimic one attention head of a trained model. Thicker arc = more attention.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const W = SENT(st.end), A = attn(st.end, false), r = wordRow(W, 300, st.sel, { W: 760 });
            let s = arcs(r.cx, 298, st.sel, A[st.sel]) + r.s;
            A[st.sel].forEach((w, j) => s += `<rect class="aik-bar ${j === st.sel ? 'on' : ''}" x="${r.cx[j] - 14}" y="${350}" width="28" height="${(w * 120).toFixed(1)}" rx="4"/><text class="aik-s" x="${r.cx[j]}" y="${350 + w * 120 + 16}" text-anchor="middle">${Math.round(w * 100)}%</text>`);
            const top = A[st.sel].map((w, j) => [w, j]).filter(x => x[1] !== st.sel).sort((a, b) => b[0] - a[0])[0];
            s += `<text class="aik-h" x="380" y="60" text-anchor="middle">“${W[st.sel]}” looks most at “${W[top[1]]}”</text>`;
            api.svg(K.svg(760, 520, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.sel = +g.dataset.id.slice(1); draw(); api.refresh(); } });
          const o = api.overlay(`<span class="aik-s" style="font:700 13px var(--sans)">because it was…</span><button class="sbtn ${st.end === 'tired' ? 'act' : ''}" data-e="tired">tired</button><button class="sbtn ${st.end === 'wide' ? 'act' : ''}" data-e="wide">wide</button>`, 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.end = b.dataset.e; st.sel = 7; o.querySelectorAll('button').forEach(x => x.classList.toggle('act', x === b)); draw(); api.refresh(); api.toast(`Now “it” points at <b>${st.end === 'tired' ? 'animal' : 'street'}</b>`); });
          draw();
        },
        code: st => { const W = SENT(st.end), A = attn(st.end, false)[st.sel]; return K.code(`Attention from "${W[st.sel]}"`, W.map((w, j) => `${(w + '        ').slice(0, 9)}${'█'.repeat(Math.round(A[j] * 20)).padEnd(20, '·')} ${(A[j] * 100).toFixed(0).padStart(3)}%`), [A.indexOf(Math.max(...A.filter((_, j) => j !== st.sel)))]); },
        panel: st => ({ title: 'Selected word', rows: [{ k: 'Word', v: SENT(st.end)[st.sel], hl: true }, { k: 'Weights add up to', v: '100%' }],
          foot: 'Each word hands out exactly 100% of its attention across the sentence, itself included.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The attention map', tag: 'Play',
        body: `<p>Do that for <b>every</b> word at once and you get a grid: each row is one word, showing how its attention splits over all words. Darker = more.</p>
               <p>Click a row. Then switch on the <b>causal mask</b>: chat models may only look <b>backwards</b>, because while writing they can't see words that don't exist yet.</p>`,
        note: ['Decoder models', 'GPT-style and Claude-style models are decoders: every row is masked to the words before it, so the grid becomes a triangle.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const W = SENT(st.end), A = attn(st.end, st.causal), c = 36, x0 = 200, y0 = 120;
            let s = `<text class="aik-s" x="${x0}" y="${y0 - 70}">EACH ROW = ONE WORD LOOKING · COLUMNS = WORDS LOOKED AT</text>`;
            W.forEach((w, j) => s += `<text class="att-col" transform="translate(${x0 + j * c + c / 2 + 4},${y0 - 8}) rotate(-50)">${w}</text>`);
            W.forEach((w, i) => {
              s += `<g data-id="r${i}"><text class="att-w" x="${x0 - 10}" y="${y0 + i * c + c / 2 + 5}" text-anchor="end" style="${i === st.row ? 'fill:var(--on)' : ''}">${w}</text>`;
              A[i].forEach((v, j) => s += `<rect class="att-cell" x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" rx="4" fill="${st.causal && j > i ? 'var(--panel)' : hm(v)}"/>${i === st.row ? `<text class="aik-s" x="${x0 + j * c + c / 2}" y="${y0 + i * c + c / 2 + 4}" text-anchor="middle" style="fill:${v > 0.4 ? '#fff' : 'var(--ink)'}">${Math.round(v * 100)}</text>` : ''}`);
              s += '</g>';
            });
            s += `<rect x="${x0 - 2}" y="${y0 + st.row * c - 2}" width="${10 * c + 4}" height="${c + 4}" rx="6" fill="none" stroke="var(--on)" stroke-width="3"/>`;
            api.svg(K.svg(720, 500, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.row = +g.dataset.id.slice(1); draw(); api.refresh(); } });
          const o = api.overlay(`<button class="sbtn ${st.causal ? 'act' : ''}" id="att-c">Causal mask: ${st.causal ? 'ON' : 'OFF'}</button><button class="sbtn" id="att-e">Last word: ${st.end}</button>`, 'bottom');
          o.querySelector('#att-c').onclick = e => { st.causal = !st.causal; e.target.textContent = 'Causal mask: ' + (st.causal ? 'ON' : 'OFF'); e.target.classList.toggle('act', st.causal); draw(); api.refresh(); if (st.causal) api.toast('Upper triangle blocked: <b>no peeking at the future</b>'); };
          o.querySelector('#att-e').onclick = e => { st.end = st.end === 'tired' ? 'wide' : 'tired'; e.target.textContent = 'Last word: ' + st.end; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Building the mask', ['import torch', '', 'T = 10                       # words', 'scores = Q @ K.T              # (T, T) grid', ...(st.causal ? ['mask = torch.triu(torch.ones(T, T), 1)', 'scores = scores.masked_fill(', '    mask.bool(), float("-inf"))'] : ['# no mask: every word sees every word']), 'A = scores.softmax(dim=-1)   # rows sum to 1'], st.causal ? [4, 5, 6] : [4]),
        panel: st => { const W = SENT(st.end), A = attn(st.end, st.causal)[st.row], top = A.map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]).slice(0, 3);
          return { title: `Row “${W[st.row]}”`, rows: top.map(([v, j], k) => ({ k: W[j], sub: k === 0 ? 'strongest' : '', v: Math.round(v * 100) + '%', hl: k === 0 })), foot: st.causal ? 'Masked: this row can only use words at or before its own position.' : 'Encoder models like BERT use this full, unmasked grid.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Queries, keys and values', tag: 'Concept',
        body: `<p>How are the weights computed? Every word makes three vectors. A <b>query</b>: what am I looking for? A <b>key</b>: what do I offer? A <b>value</b>: what I pass on if chosen.</p>
               <p>A word's score with another is <b>query · key</b>. Drag the orange query of “it” and watch the weights move.</p>`,
        note: ['Like a library search', 'Your query is matched against each book\'s key (its catalogue entry). You take home a blend of the values (the books), weighted by how well they matched.'],
        scene(api) {
          const st = api.st, O = [250, 280], S = 70; let drag = false;
          const draw = () => {
            const r = qkv(st.q);
            let s = markers + `<text class="aik-s" x="30" y="36">KEY SPACE (2D) · drag the orange query</text>`;
            for (let g = -3; g <= 3; g++) s += `<line class="aik-grid" x1="${O[0] + g * S}" y1="60" x2="${O[0] + g * S}" y2="500"/><line class="aik-grid" x1="30" y1="${O[1] + g * S}" x2="470" y2="${O[1] + g * S}"/>`;
            KEYS.forEach((k, i) => { const x = O[0] + k[0] * S, y = O[1] - k[1] * S;
              s += `<line class="aik-arrow acc" x1="${O[0]}" y1="${O[1]}" x2="${x}" y2="${y}" marker-end="url(#attA)" style="stroke-width:${1.5 + r.w[i] * 7};opacity:${0.35 + r.w[i] * 0.65}"/><text class="att-w" x="${x + (k[0] < 0 ? -8 : 8)}" y="${y + (k[1] < 0 ? 16 : -6)}" text-anchor="${k[0] < 0 ? 'end' : 'start'}">${QW[i]}</text>`; });
            const qx = O[0] + st.q[0] * S, qy = O[1] - st.q[1] * S;
            s += `<line class="aik-arrow on" x1="${O[0]}" y1="${O[1]}" x2="${qx}" y2="${qy}" marker-end="url(#attO)"/><circle data-id="q" cx="${qx}" cy="${qy}" r="14" fill="#e08a00" fill-opacity=".25" stroke="#e08a00" stroke-width="2" style="cursor:grab"/><text class="att-hd" x="${qx + 16}" y="${qy + 18}" style="fill:#e08a00">query of “it”</text>`;
            s += `<rect class="aik-card" x="500" y="60" width="200" height="${KEYS.length * 64 + 30}" rx="12"/><text class="aik-s" x="516" y="84">WEIGHT (softmax)</text>`;
            r.w.forEach((w, i) => { const y = 100 + i * 64;
              s += `<text class="att-w" x="516" y="${y + 14}">${QW[i]}</text><text class="aik-s" x="684" y="${y + 14}" text-anchor="end">q·k ${f2(r.sc[i])}</text><rect class="aik-track" x="516" y="${y + 24}" width="168" height="16" rx="5"/><rect class="aik-bar ${i === r.w.indexOf(Math.max(...r.w)) ? 'on' : ''}" x="516" y="${y + 24}" width="${(168 * w).toFixed(1)}" height="16" rx="5"/><text class="aik-s" x="${Math.min(650, 522 + 168 * w)}" y="${y + 52}">${Math.round(w * 100)}%</text>`; });
            api.svg(K.svg(720, 520, s));
          };
          api.stage.addEventListener('pointerdown', e => { if (e.target.closest('[data-id="q"]')) { drag = true; e.preventDefault(); } });
          const mv = e => { if (!drag) return; const p = K.pt(api.stage.querySelector('svg'), e); st.q = [(p.x - O[0]) / S, (O[1] - p.y) / S].map(v => Math.max(-3, Math.min(3, +v.toFixed(1)))); draw(); api.refresh(); };
          const up = () => drag = false;
          addEventListener('pointermove', mv); addEventListener('pointerup', up); api.onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); });
          api.stage.style.touchAction = 'none';
          const o = api.overlay(`<button class="sbtn" data-q="0">Point at animal</button><button class="sbtn" data-q="1">Point at street</button><button class="sbtn" data-q="2">Point between</button>`, 'bottom');
          const QP = [[2.0, 0.4], [0.3, 2.0], [1.4, 1.4]];
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.q = QP[+b.dataset.q].slice(); draw(); api.refresh(); });
          draw();
        },
        code: st => K.code('Each word makes q, k, v', ['import torch.nn as nn', '', 'd_model, d_k = 768, 64', 'W_q = nn.Linear(d_model, d_k)   # learned', 'W_k = nn.Linear(d_model, d_k)', 'W_v = nn.Linear(d_model, d_k)', '', 'q = W_q(x)   # what am I looking for?', 'k = W_k(x)   # what do I contain?', 'v = W_v(x)   # what do I hand over?', '', `# toy: q("it") = ${vs(st.q)}`], [7, 11]),
        panel: st => { const r = qkv(st.q); return { title: 'Scores for “it”', rows: QW.map((w, i) => ({ k: w, sub: 'key ' + vs(KEYS[i]), v: Math.round(r.w[i] * 100) + '%', hl: r.w[i] === Math.max(...r.w) })), foot: 'The three weight matrices are learned in training. That is how the model learns <i>what</i> to look for.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Step through the math', tag: 'Play',
        body: `<p>Here is the exact recipe, using the query you just dragged. <b>Dot</b> the query with every key, <b>scale</b>, turn scores into weights with <b>softmax</b>, then take a <b>weighted sum of values</b>.</p>
               <p>Press <b>Next</b> to compute one stage at a time.</p>`,
        note: ['Softmax', 'softmax exponentiates every score and divides by the total, so all weights are positive and add up to exactly 1.'],
        scene(api) {
          const st = api.st;
          const COLS = ['word', 'key', 'q · k', '÷ √2', 'exp', 'weight', 'w × value'];
          const draw = () => {
            const r = qkv(st.q), stg = st.stage, cx = [40, 130, 250, 340, 430, 520, 610];
            let s = `<text class="aik-s" x="40" y="44">QUERY of “it” = ${vs(st.q)} · d = 2</text>`;
            COLS.forEach((c, j) => { if (j <= stg + 1) s += `<text class="aik-s aik-fade" x="${cx[j]}" y="84" style="fill:${j === stg + 1 && j > 1 ? 'var(--on)' : 'var(--ink2)'}">${c.toUpperCase()}</text>`; });
            QW.forEach((w, i) => {
              const y = 104 + i * 50, cells = [w, vs(KEYS[i]), f2(r.sc[i]), f2(r.sc2[i]), f2(r.ex[i]), Math.round(r.w[i] * 100) + '%', vs(VALS[i].map(v => v * r.w[i]))];
              s += `<rect class="aik-card ${stg >= 4 && r.w[i] === Math.max(...r.w) ? 'on' : ''}" x="28" y="${y}" width="664" height="40" rx="9"/>`;
              cells.forEach((c, j) => { if (j <= stg + 1) s += `<text class="${j === 0 ? 'att-w' : 'aik-m'} ${j === stg + 1 ? 'aik-fade' : ''}" x="${cx[j]}" y="${y + 25}">${c}</text>`; });
              if (stg >= 4) s += `<rect class="aik-bar on" x="${cx[5] + 46}" y="${y + 14}" width="${(36 * r.w[i]).toFixed(1)}" height="12" rx="3"/>`;
            });
            const sumEx = r.ex.reduce((a, b) => a + b, 0);
            if (stg >= 3) s += `<text class="aik-s" x="${cx[4]}" y="372">sum = ${f2(sumEx)}</text>`;
            if (stg >= 5) s += `<rect class="aik-card acc" x="28" y="400" width="664" height="70" rx="12"/><text class="aik-s" x="44" y="426">OUTPUT FOR “it” = Σ weight × value</text><text class="aik-h" x="44" y="456">${vs(r.out)}</text><text class="aik-t" x="300" y="456">mostly the <tspan style="font-weight:800">${QW[r.w.indexOf(Math.max(...r.w))]}</tspan> value: “it” now carries its meaning</text>`;
            api.svg(K.svg(720, 490, s));
          };
          const o = api.overlay(`<button class="sbtn pri" id="att-n">Next ▶</button><button class="sbtn" id="att-r">Reset</button><span class="slider" id="att-lb">stage ${st.stage} / 5</span>`, 'bottom');
          const lb = () => o.querySelector('#att-lb').textContent = `stage ${st.stage} / 5`;
          o.querySelector('#att-n').onclick = () => { st.stage = Math.min(5, st.stage + 1); draw(); lb(); api.refresh(); if (st.stage === 5) api.toast('That is one attention output. Real models do this for every word, in parallel.'); };
          o.querySelector('#att-r').onclick = () => { st.stage = 0; draw(); lb(); api.refresh(); };
          draw();
        },
        code: st => K.code('Attention for one query, in numpy', ['import numpy as np', 'def softmax(x):', '    e = np.exp(x - x.max())', '    return e / e.sum()', '', `q = np.array(${vs(st.q)})   # "it"`, 'K = np.array(keys)      # one row per word', 'V = np.array(values)', '', 'scores = K @ q                # 1. dot', 'scores = scores / np.sqrt(2)  # 2. scale', 'w = softmax(scores)           # 3. weights', 'out = w @ V                   # 4. mix values'], [[5, 6, 7], [9], [10], [11], [11], [12]][st.stage]),
        panel: st => { const r = qkv(st.q); return { title: 'Stage ' + st.stage, rows: [{ k: '1 · dot products', v: st.stage >= 1 ? '✓' : '·', hl: st.stage === 1 }, { k: '2 · scale by √d', v: st.stage >= 2 ? '✓' : '·', hl: st.stage === 2 }, { k: '3 · exp', v: st.stage >= 3 ? '✓' : '·', hl: st.stage === 3 }, { k: '4 · normalise', v: st.stage >= 4 ? '✓' : '·', hl: st.stage === 4 }, { k: '5 · weighted sum', v: st.stage >= 5 ? vs(r.out) : '·', hl: st.stage === 5 }],
          foot: 'With all words at once this is three matrix multiplies, the operation GPUs are built for.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Many heads at once', tag: 'Concept',
        body: `<p>One attention pattern can't track everything. So a layer runs several <b>heads</b> in parallel, each with its own query, key and value weights, and each learns to look for something different.</p>
               <p>Click a word to compare its row in four heads.</p>`,
        note: ['Real finding', 'Researchers have found heads that track the previous token, match subjects with verbs, and park spare attention on the first token (an “attention sink”). The patterns here are illustrative.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const W = SENT('tired'), r = wordRow(W, 24, st.hsel, { W: 720 });
            let s = r.s; const c = 15;
            HEADS.forEach(([name, fn], h) => {
              const A = fn('tired'), gx = 60 + (h % 2) * 340, gy = 110 + Math.floor(h / 2) * 196, row = A[st.hsel];
              const top = row.map((v, j) => [v, j]).sort((a, b) => b[0] - a[0])[0];
              s += `<g data-id="h${h}"><rect class="aik-card ${h === st.head ? 'acc' : ''}" x="${gx - 40}" y="${gy - 30}" width="320" height="184" rx="12"/><text class="att-hd" x="${gx - 26}" y="${gy - 10}">HEAD ${h + 1} · ${name}</text>`;
              A.forEach((rw, i) => rw.forEach((v, j) => s += `<rect x="${gx + j * c}" y="${gy + i * c}" width="${c - 1}" height="${c - 1}" rx="2" fill="${j > i ? 'var(--panel)' : hm(v)}" ${i === st.hsel ? 'stroke="var(--on)" stroke-width="1.5"' : ''}/>`));
              s += `<text class="aik-s" x="${gx + 162}" y="${gy + 20}">“${W[st.hsel]}” →</text><text class="att-w" x="${gx + 162}" y="${gy + 42}" style="fill:var(--on)">${W[top[1]]}</text><text class="aik-s" x="${gx + 162}" y="${gy + 60}">${Math.round(top[0] * 100)}%</text>`;
              row.forEach((v, j) => s += `<rect class="aik-bar" x="${gx + 162 + j * 10}" y="${gy + 140 - v * 60}" width="8" height="${(v * 60).toFixed(1)}" rx="1"/>`);
              s += '</g>';
            });
            api.svg(K.svg(720, 510, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id; if (id[0] === 'w') st.hsel = +id.slice(1); else st.head = +id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => K.code('Split into heads, then merge', ['B, T, d = x.shape          # d = 768', 'h = 12                     # heads', 'q = W_q(x).view(B, T, h, d // h)', 'k = W_k(x).view(B, T, h, d // h)', 'v = W_v(x).view(B, T, h, d // h)', '# each head attends on its own', 'out = attention(q, k, v)   # (B,T,h,64)', 'out = out.reshape(B, T, d) # concat heads', 'out = W_o(out)             # mix them'], [6, 7, 8]),
        panel: st => ({ title: `Head ${st.head + 1}: ${HEADS[st.head][0]}`, rows: [{ k: 'Heads in this demo', v: 4 }, { k: 'GPT-2 small', sub: 'per layer', v: '12 heads' }, { k: 'GPT-3 175B', sub: 'per layer', v: '96 heads', hl: true }],
          foot: 'Head outputs are concatenated and mixed by one more learned matrix, W<sub>o</sub>.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Why divide by √d?', tag: 'Deep dive',
        body: `<p>The full formula is <b>softmax(QKᵀ / √d<sub>k</sub>) V</b>. Why the √d? A dot product sums d products, so its spread grows like <b>√d</b>. Big scores make softmax put ~100% on one word, and learning stalls.</p>
               <p>Raise d, then switch scaling off.</p>`,
        note: ['Source', 'This scaling comes from “Attention Is All You Need” (Vaswani et al., 2017), the paper that introduced the transformer.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const r = scaleDemo(st.d, st.seed, st.scaled), mx = Math.max(...r.w), ent = -r.w.reduce((a, w) => a + (w > 0 ? w * Math.log2(w) : 0), 0);
            let s = `<text class="aik-s" x="40" y="40">8 RANDOM KEYS · d = ${st.d} · ${st.scaled ? 'scaled by 1/√d' : 'NOT scaled'}</text>`;
            r.w.forEach((w, i) => { const x = 60 + i * 76, h = w * 300;
              s += `<rect class="aik-track" x="${x}" y="70" width="56" height="300" rx="8"/><rect class="aik-bar ${w === mx ? 'on' : ''}" x="${x}" y="${370 - h}" width="56" height="${h.toFixed(1)}" rx="8"/><text class="aik-m" x="${x + 28}" y="392" text-anchor="middle">${Math.round(w * 100)}%</text><text class="aik-s" x="${x + 28}" y="412" text-anchor="middle">${r.sc[i].toFixed(1)}</text>`; });
            s += `<text class="aik-s" x="54" y="412" text-anchor="end">score</text><text class="aik-h" x="60" y="455">${mx > 0.9 ? 'One key takes almost everything: softmax is saturated' : mx > 0.5 ? 'Getting peaky' : 'Weights stay spread out: gradients flow'}</text><text class="aik-t" x="60" y="478">entropy ${ent.toFixed(2)} bits (max 3.00)</text>`;
            api.svg(K.svg(720, 490, s));
          };
          const o = api.overlay(`<span class="slider">d <input type="range" min="1" max="10" value="${Math.log2(st.d)}" id="att-d"><b id="att-dv">${st.d}</b></span><button class="sbtn ${st.scaled ? 'act' : ''}" id="att-s">÷√d: ${st.scaled ? 'ON' : 'OFF'}</button><button class="sbtn" id="att-rr">🎲 New vectors</button>`, 'bottom');
          o.querySelector('#att-d').oninput = e => { st.d = 2 ** +e.target.value; o.querySelector('#att-dv').textContent = st.d; draw(); api.refresh(); };
          o.querySelector('#att-s').onclick = e => { st.scaled = !st.scaled; e.target.textContent = '÷√d: ' + (st.scaled ? 'ON' : 'OFF'); e.target.classList.toggle('act', st.scaled); draw(); api.refresh(); };
          o.querySelector('#att-rr').onclick = () => { st.seed++; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Scaled dot-product attention', ['import math, torch', '', 'def attention(Q, K, V, mask=None):', '    d_k = Q.size(-1)', st.scaled ? '    s = Q @ K.transpose(-2, -1) / math.sqrt(d_k)' : '    s = Q @ K.transpose(-2, -1)   # unscaled!', '    if mask is not None:', '        s = s.masked_fill(mask, float("-inf"))', '    return s.softmax(dim=-1) @ V'], [4]),
        panel: st => { const r = scaleDemo(st.d, st.seed, st.scaled), sd = Math.sqrt(r.sc.reduce((a, v) => a + v * v, 0) / r.sc.length); return { title: 'Score spread', rows: [{ k: 'd', v: st.d }, { k: 'Expected spread', sub: st.scaled ? 'scaled' : 'unscaled', v: st.scaled ? '≈ 1' : '≈ ' + Math.sqrt(st.d).toFixed(1) }, { k: 'Measured spread', v: sd.toFixed(2) }, { k: 'Top weight', v: Math.round(Math.max(...r.w) * 100) + '%', hl: true }],
          foot: 'Real heads use d<sub>k</sub> = 64 or 128.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'The quadratic cost', tag: 'Deep dive',
        body: `<p>Every token scores against every other token, so <b>n</b> tokens make an <b>n × n</b> grid. Double the text and the work goes up <b>4×</b>. This is why long contexts are expensive.</p>
               <p>Slide the sequence length.</p>`,
        note: ['How it is tamed', '<b>FlashAttention</b> (2022) computes the grid in small tiles inside fast GPU memory and never stores it whole. Memory then grows linearly, but the arithmetic is still n².'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const n = 2 ** st.n, g = Math.min(n, 32), cs = 300 / g;
            let s = `<text class="aik-s" x="40" y="40">SCORE GRID for n = ${n.toLocaleString()} tokens${n > 32 ? ' (each cell stands for ' + ((n / 32) ** 2).toLocaleString() + ' scores)' : ''}</text>`;
            for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) s += `<rect x="${40 + j * cs}" y="${60 + i * cs}" width="${cs - (g > 16 ? 0.5 : 1.5)}" height="${cs - (g > 16 ? 0.5 : 1.5)}" fill="${j > i ? 'var(--panel)' : 'color-mix(in srgb,var(--accent) ' + (30 + ((i * 7 + j * 13) % 50)) + '%,var(--panel2))'}"/>`;
            const lx = v => 400 + (v - 7) / 13 * 280, ly = v => 360 - (v - 14) / 26 * 280;
            s += `<rect class="aik-card" x="380" y="60" width="320" height="330" rx="12"/><text class="aik-s" x="396" y="84">WORK vs LENGTH (log–log)</text>`;
            s += `<polyline points="${lx(7)},${ly(14)} ${lx(20)},${ly(40)}" fill="none" stroke="var(--bad)" stroke-width="3"/><polyline points="${lx(7)},${ly(14)} ${lx(20)},${ly(27)}" fill="none" stroke="var(--ink3)" stroke-width="2" stroke-dasharray="5 4"/>`;
            s += `<text class="aik-s" x="${lx(17) - 12}" y="${ly(34) - 4}" text-anchor="end" style="fill:var(--bad)">n² attention</text><text class="aik-s" x="${lx(16)}" y="${ly(24) + 18}">n (linear)</text>`;
            s += `<circle cx="${lx(st.n)}" cy="${ly(2 * st.n)}" r="8" fill="var(--on)"/>`;
            [[7, '128'], [10, '1k'], [14, '16k'], [17, '128k'], [20, '1M']].forEach(([v, t]) => s += `<text class="aik-s" x="${lx(v)}" y="380" text-anchor="middle">${t}</text>`);
            s += `<text class="aik-h" x="40" y="420">${fmtN(n * n)} scores per head, per layer</text><text class="aik-t" x="40" y="446">stored naively as 16-bit numbers: ${fmtB(2 * n * n)}</text>`;
            api.svg(K.svg(720, 470, s));
          };
          const o = api.overlay(`<span class="slider">tokens <input type="range" min="7" max="20" value="${st.n}" id="att-n2" style="width:240px"><b id="att-nv">${(2 ** st.n).toLocaleString()}</b></span><button class="sbtn" id="att-dbl">Double it</button>`, 'bottom');
          const set = v => { st.n = Math.max(7, Math.min(20, v)); o.querySelector('#att-n2').value = st.n; o.querySelector('#att-nv').textContent = (2 ** st.n).toLocaleString(); draw(); api.refresh(); };
          o.querySelector('#att-n2').oninput = e => set(+e.target.value);
          o.querySelector('#att-dbl').onclick = () => { if (st.n < 20) { set(st.n + 1); api.toast('2× the tokens → <b>4×</b> the scores'); } };
          draw();
        },
        code: st => { const n = 2 ** st.n; return K.code('Counting the cost', [`n = ${n}`, 'heads, layers = 32, 32       # example', '', 'scores = n * n                # per head', `# = ${(n * n).toLocaleString()}`, 'total = scores * heads * layers', `# = ${fmtN(n * n * 1024)} dot products`, '', '# each score is a d_k = 128 dot product'], [3, 4]); },
        panel: st => { const n = 2 ** st.n; return { title: 'At this length', rows: [{ k: 'Tokens n', v: n.toLocaleString() }, { k: 'Scores n²', v: fmtN(n * n), hl: true }, { k: 'Naive grid memory', sub: 'one head', v: fmtB(2 * n * n) }],
          foot: 'Long-context models combine tiled kernels, caching and clever engineering to make 1M-token windows practical.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Attention lets each word gather meaning from the words that matter to it: <b>query · key → softmax → mix values</b>. Watch it sweep the sentence. Next: stack attention into a full <b>transformer</b>.</p>`,
        quiz: [
          { q: 'In attention, what decides how much word A looks at word B?', o: ['Their distance in the sentence', 'A\'s query dotted with B\'s key', 'B\'s value alone', 'A random draw'], a: 1, why: 'The score is query · key, then softmax turns scores into weights.' },
          { q: 'Why do chat models use a causal mask?', o: ['To save memory', 'So a word cannot look at words that come after it', 'To make attention symmetric', 'To remove the first token'], a: 1, why: 'When generating, future words don\'t exist yet, so training must not let the model peek.' },
          { q: 'Doubling the sequence length makes the attention score grid…', o: ['2× bigger', '4× bigger', 'the same size', '√2× bigger'], a: 1, why: 'n × n: (2n)² = 4n².' },
        ],
        scene(api) {
          const st = api.st; let k = 0;
          const draw = () => {
            const W = SENT(st.end), A = attn(st.end, true), i = k % 10, r = wordRow(W, 330, i, { W: 760 });
            let g = ''; A.forEach((rw, a) => rw.forEach((v, j) => g += `<rect x="${310 + j * 14}" y="${400 + a * 14}" width="13" height="13" rx="2" fill="${j > a ? 'var(--panel)' : hm(v)}" ${a === i ? 'stroke="var(--on)" stroke-width="1.5"' : ''}/>`));
            api.svg(K.svg(760, 560, arcs(r.cx, 328, i, A[i]) + r.s + `<text class="aik-s" x="380" y="388" text-anchor="middle">causal attention sweeping left to right · word ${i + 1} of 10</text>` + g));
          };
          const tm = setInterval(() => { k++; draw(); }, 1100); api.onLeave(() => clearInterval(tm));
          draw();
        },
      },
    ],
  });
})();
