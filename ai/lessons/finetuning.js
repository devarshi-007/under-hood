// Lesson · Fine-Tuning & LoRA
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .ft-t{fill:var(--ink);font:600 12px var(--sans)} svg .ft-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ft-b{fill:var(--ink);font:800 14px var(--sans)} svg .ft-m{fill:var(--ink);font:700 11px var(--mono)}
    svg .ft-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ft-card.on{stroke:var(--accent);stroke-width:3.5;fill:var(--accent-soft)}
    svg .ft-q{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ft-q.on{stroke:var(--on);stroke-width:2.5;fill:var(--on-soft)}
    svg .ft-trk{fill:var(--panel2);stroke:var(--line)} svg .ft-bar{fill:var(--accent);transition:width .25s} svg .ft-bar.o{fill:var(--on)} svg .ft-ghost{fill:none;stroke:var(--ink);stroke-width:1.5;stroke-dasharray:3 3}
    svg .ft-W{fill:var(--face-l);stroke:var(--stroke);stroke-width:1.5} svg .ft-A{fill:var(--on);stroke:var(--stroke);stroke-width:1.5} svg .ft-Bm{fill:var(--accent);stroke:var(--stroke);stroke-width:1.5}
    svg .ft-ice{fill:#8fc7e8;opacity:.25} svg [data-id]{cursor:pointer} svg .ft-pair{fill:var(--panel);stroke:var(--line)} svg .ft-pair.new{stroke:var(--on);stroke-width:2}
    svg .ft-resp{fill:var(--panel);stroke:var(--line);stroke-width:2} svg .ft-resp:hover{stroke:var(--accent)}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`, N = s => `<span class="n">${s}</span>`;
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n));

  // ---------- a tiny next-word model: logits = W · x ----------
  const VOC = ['sunny', 'rainy', 'lovely', 'broken', 'fine'];
  const CTX = [['The weather is', [1, .3, 1]], ['My code is', [.3, 1, 1]]];
  const W0 = [[2, -1, 0], [1.7, -1, 0], [0, 0, -.5], [-1, 2.2, 0], [-.5, 1.6, 0]];
  const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
  const probs = (W, c) => softmax(W.map(r => r[0] * CTX[c][1][0] + r[1] * CTX[c][1][1] + r[2] * CTX[c][1][2]));
  const P0 = [probs(W0, 0), probs(W0, 1)];
  const kl = (p, q) => p.reduce((a, v, i) => a + v * Math.log(v / q[i]), 0);
  // one SGD step of cross-entropy on (context, target distribution)
  function sgd(W, c, target, lr) {
    const p = probs(W, c), x = CTX[c][1];
    W.forEach((row, j) => { const g = p[j] - target[j]; row.forEach((_, k) => row[k] -= lr * g * x[k]); });
  }
  const oneHot = w => VOC.map(v => v === w ? 1 : 0);

  function barsSVG(x, y, p, ghost, title, hiw) {
    let s = `<text class="ft-s" x="${x}" y="${y}">${title}</text>`;
    VOC.forEach((v, i) => { const yy = y + 12 + i * 26;
      s += `<text class="ft-m" x="${x}" y="${yy + 14}">${v}</text><rect class="ft-trk" x="${x + 56}" y="${yy + 2}" width="170" height="16" rx="4"/><rect class="ft-bar ${v === hiw ? 'o' : ''}" x="${x + 56}" y="${yy + 2}" width="${170 * p[i]}" height="16" rx="4"/>`;
      if (ghost) s += `<rect class="ft-ghost" x="${x + 56}" y="${yy + 2}" width="${Math.max(1, 170 * ghost[i])}" height="16" rx="4"/>`;
      s += `<text class="ft-s" x="${x + 232}" y="${yy + 14}">${Math.round(p[i] * 100)}%</text>`; });
    return s;
  }
  function heat(x, y, M, cs, lab) {
    let s = '', mx = Math.max(.01, ...M.flat().map(Math.abs));
    M.forEach((r, i) => r.forEach((v, j) => { const a = Math.min(1, Math.abs(v) / mx);
      s += `<rect x="${x + j * cs}" y="${y + i * cs}" width="${cs - 2}" height="${cs - 2}" rx="3" fill="${v >= 0 ? 'var(--accent)' : 'var(--bad)'}" fill-opacity="${.08 + .9 * a}"/>`; }));
    if (lab) s += `<text class="ft-s" x="${x + M[0].length * cs / 2}" y="${y - 8}" text-anchor="middle">${lab}</text>`;
    return s;
  }

  // ---------- low-rank approximation (power iteration + deflation) ----------
  const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const T = A => A[0].map((_, j) => A.map(r => r[j]));
  function lowRank(M, r) {
    let R = M.map(x => x.slice()); const out = M.map(x => x.map(() => 0)); const us = [], vs = [];
    for (let k = 0; k < r; k++) {
      const G = mm(T(R), R); let v = G.map((_, i) => 1 + i * .37);
      for (let it = 0; it < 60; it++) { const w = G.map(row => row.reduce((s, x, j) => s + x * v[j], 0)); const n = Math.hypot(...w) || 1; v = w.map(x => x / n); }
      const u = R.map(row => row.reduce((s, x, j) => s + x * v[j], 0)); // = sigma * u_hat
      R = R.map((row, i) => row.map((x, j) => x - u[i] * v[j])); out.forEach((row, i) => row.forEach((_, j) => row[j] += u[i] * v[j])); us.push(u); vs.push(v);
    }
    return { approx: out, us, vs };
  }
  const DW = (() => { const a = [1, .5, -.8, .3, 0, -1, .7, .2], b = [.6, -1, .4, .9, -.3, .2, 1, -.5], c = [-.4, .3, .9, -.6, 1, .5, -.2, .8], d = [.5, .5, -.3, -.9, .4, .1, -.6, .3];
    return a.map((_, i) => a.map((_, j) => 1.2 * a[i] * b[j] + .7 * c[i] * d[j] + .08 * Math.sin(i * 3.1 + j * 1.7))); })();
  const fro = M => Math.sqrt(M.flat().reduce((s, v) => s + v * v, 0));

  // ---------- DPO toy ----------
  const RESP = [['Clear answer + example', 'Recursion is when a function calls itself on a smaller input until it hits a base case. Example: factorial.'], ['Rambling', 'So recursion, well, it\'s a big topic with a long history, and there are many ways to think about it, and…'], ['Curt', 'Look it up.'], ['Confidently wrong', 'Recursion means running a loop on several CPUs at once.']];
  const PREF = [3, 1, 0.5, 0]; // hidden "human" ranking used by auto-label
  const REF = [0, .4, .1, .2];

  // ---------- decision helper ----------
  const DQ = [['know', 'Needs private or fresh facts?'], ['style', 'Needs a fixed style/format that prompts can\'t nail?'], ['data', 'Have hundreds of good examples?'], ['small', 'Want a small, cheap model for one narrow task?']];
  const scores = a => [5 - (a.style + a.data + a.small), 2 + 5 * a.know, 1 + 2.5 * a.style + 1.5 * a.data + 2 * a.small - (a.know && !a.style ? 1 : 0)];

  Course.register({
    id: 'finetuning',
    state: () => ({ dq: { know: 0, style: 0, data: 0, small: 0 }, W: W0.map(r => r.slice()), pairs: [], ep: 0, d: 4096, r: 8, rk: 2, replay: false, lowlr: false, th: REF.slice(), beta: .5, pair: [0, 1], np: 0, ad: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Prompt, RAG or fine-tune?', tag: 'Concept',
        body: `<p>Three ways to make a model fit your job. <b>Prompting</b>: just ask better. <b>RAG</b>: hand it the facts at question time. <b>Fine-tuning</b>: train it further on your examples, so the behaviour is baked into the weights.</p>
               <p>Answer the questions and see which wins.</p>`,
        note: ['Order of attack', 'Try prompting first, add RAG for knowledge, and fine-tune last, for <b>behaviour</b> (tone, format, a narrow skill), not for facts. Facts change; weights are slow to update.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const sc = scores(st.dq), best = sc.indexOf(Math.max(...sc)), names = [['💬', 'Prompting', 'instructions + examples in the prompt'], ['📚', 'RAG', 'retrieve facts into the prompt'], ['🎛️', 'Fine-tuning', 'update the weights on examples']];
            let s = '';
            DQ.forEach(([k, q], i) => { const y = 30 + i * 46, on = st.dq[k];
              s += `<g data-id="${k}"><rect class="ft-q ${on ? 'on' : ''}" x="20" y="${y}" width="640" height="36" rx="9"/><text class="ft-t" x="36" y="${y + 23}">${q}</text><text class="ft-s" x="644" y="${y + 23}" text-anchor="end" style="font-weight:800;fill:${on ? '#9a6200' : 'var(--ink3)'}">${on ? 'YES' : 'NO'}</text></g>`; });
            names.forEach(([ic, n, d], i) => { const x = 20 + i * 218, y = 230, on = best === i;
              s += `<rect class="ft-card ${on ? 'on' : ''}" x="${x}" y="${y}" width="204" height="150" rx="14"/><text x="${x + 102}" y="${y + 36}" text-anchor="middle" font-size="26">${ic}</text><text class="ft-b" x="${x + 102}" y="${y + 64}" text-anchor="middle">${on ? '★ ' : ''}${n}</text><text class="ft-s" x="${x + 102}" y="${y + 82}" text-anchor="middle" style="font-size:9.5px">${d}</text>`;
              s += `<rect class="ft-trk" x="${x + 20}" y="${y + 104}" width="164" height="14" rx="5"/><rect class="ft-bar ${on ? '' : 'o'}" x="${x + 20}" y="${y + 104}" width="${164 * Math.max(0, sc[i]) / 9}" height="14" rx="5"/><text class="ft-s" x="${x + 102}" y="${y + 136}" text-anchor="middle">fit ${Math.max(0, sc[i]).toFixed(1)}</text>`; });
            api.svg(SVG(680, 400, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.dq[g.dataset.id] ^= 1; draw(); api.refresh(); });
          const EXS = [['Answer HR policy questions', { know: 1, style: 0, data: 0, small: 0 }], ['Always reply in our strict JSON house style', { know: 0, style: 1, data: 1, small: 0 }], ['Classify 10M tickets a day, cheaply', { know: 0, style: 1, data: 1, small: 1 }]];
          const o = api.overlay(EXS.map(([n], i) => `<button class="sbtn" data-e="${i}">${n}</button>`).join(''), 'bottom');
          o.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; st.dq = { ...EXS[+b.dataset.e][1] }; o.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => { const b = scores(st.dq).indexOf(Math.max(...scores(st.dq))); return { title: ['Better prompt', 'Add retrieval', 'Fine-tune'][b], lines: [[C('# iterate on the prompt + a few examples, measure with evals'), 'SYSTEM = ' + S('"You are a support agent. Reply in two sentences..."'), 'client.messages.create(model=' + S('"claude-sonnet-5-5"') + ', max_tokens=' + N('16000') + ',', '    system=SYSTEM, messages=[...])'], [C('# fetch facts at question time (previous unit)'), 'docs = search(question, k=' + N(3) + ')', 'client.messages.create(model=' + S('"claude-sonnet-5-5"') + ', max_tokens=' + N('16000') + ',', '    messages=[{' + S('"role"') + ': ' + S('"user"') + ', ' + S('"content"') + ': docs + question}])'], [C('# train on input → ideal output pairs (vendor-neutral sketch)'), 'train.jsonl:', '  {' + S('"prompt"') + ': ' + S('"Ticket: card declined"') + ', ' + S('"completion"') + ': ' + S('"billing"') + '}', '  ... hundreds to thousands more ...', 'model = finetune(base_model, ' + S('"train.jsonl"') + ', method=' + S('"lora"') + ')']][b], hl: [] }; },
        panel: st => { const sc = scores(st.dq); return { title: 'Fit scores', rows: ['Prompting', 'RAG', 'Fine-tuning'].map((n, i) => ({ k: n, v: Math.max(0, sc[i]).toFixed(1), hl: sc[i] === Math.max(...sc) })), foot: 'A rough heuristic, not a law. They also <b>combine</b>: a fine-tuned model can still use RAG.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Fine-tuning nudges the weights', tag: 'Play',
        body: `<p>Here's a real tiny model: 5 possible next words, 15 weights. Add training pairs and press <b>Train</b>: gradient descent nudges the weights so your examples become more likely.</p>
               <p>Same loss and update rule as the Training lesson, just starting from an already-trained model.</p>`,
        note: ['Real scale', 'Fine-tuning an LLM is the same idea: show input → ideal output pairs, compute the loss, and nudge billions of weights a little. Usually hundreds to thousands of examples.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            let s = barsSVG(30, 70, probs(st.W, 0), P0[0], `“${CTX[0][0]} ___”  (dashed = before)`, 'lovely');
            s += heat(400, 90, st.W, 26, 'WEIGHTS W (5×3)');
            VOC.forEach((v, i) => s += `<text class="ft-s" x="394" y="${90 + i * 26 + 17}" text-anchor="end">${v}</text>`);
            ['x₁', 'x₂', 'bias'].forEach((v, j) => s += `<text class="ft-s" x="${400 + j * 26 + 12}" y="${232}" text-anchor="middle">${v}</text>`);
            s += `<text class="ft-s" x="30" y="262">TRAINING PAIRS (${st.pairs.length})</text>`;
            if (!st.pairs.length) s += `<text class="ft-t" x="30" y="286">None yet. Add some with the buttons below.</text>`;
            st.pairs.slice(-5).forEach((p, i) => { const y = 272 + i * 30; s += `<rect class="ft-pair ${i === Math.min(4, st.pairs.length - 1) ? 'new' : ''}" x="30" y="${y}" width="330" height="24" rx="6"/><text class="ft-m" x="40" y="${y + 16}">“${CTX[p[0]][0]}” → <tspan style="fill:var(--accent)">${p[1]}</tspan></text>`; });
            s += `<text class="ft-b" x="400" y="300">epochs trained: ${st.ep}</text><text class="ft-s" x="400" y="320">P(lovely | weather) = ${Math.round(100 * probs(st.W, 0)[2])}%</text>`;
            api.svg(SVG(680, 440, s));
          };
          const o = api.overlay(`<button class="sbtn" data-p="lovely">+ “weather” → lovely</button><button class="sbtn" data-p="sunny">+ “weather” → sunny</button><button class="sbtn pri" data-a="train">▶ Train 20 epochs</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.onclick = e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { st.pairs.push([0, b.dataset.p]); draw(); api.refresh(); }
            else if (b.dataset.a === 'reset') { clearInterval(t); st.W = W0.map(r => r.slice()); st.pairs = []; st.ep = 0; draw(); api.refresh(); }
            else if (b.dataset.a === 'train') { if (!st.pairs.length) st.pairs.push([0, 'lovely']); clearInterval(t); let k = 0;
              t = setInterval(() => { st.pairs.forEach(([c, w]) => sgd(st.W, c, oneHot(w), .3)); st.ep++; draw(); if (++k >= 20) { clearInterval(t); api.refresh(); } }, 60); } };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => ({ title: 'The update rule (numpy)', lines: ['x = np.array([' + N('1.0') + ', ' + N('0.3') + ', ' + N('1.0') + '])     ' + C('# "The weather is"'), K('for') + ' epoch ' + K('in') + ' range(' + N(20) + '):', '    ' + K('for') + ' x, target ' + K('in') + ' pairs:', '        p = softmax(W @ x)', '        grad = np.outer(p - one_hot(target), x)   ' + C('# cross-entropy'), '        W -= lr * grad', '', C(`# epochs so far: ${st.ep}`)], hl: st.ep ? [4, 5] : [] }),
        panel: st => { const p = probs(st.W, 0); return { title: '“The weather is…”', rows: VOC.map((v, i) => ({ k: v, sub: 'was ' + Math.round(P0[0][i] * 100) + '%', v: Math.round(p[i] * 100) + '%', hl: v === 'lovely' })), foot: 'Weight change so far: ' + fro(st.W.map((r, i) => r.map((v, j) => v - W0[i][j]))).toFixed(2) + ' (Frobenius norm).' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'LoRA: two thin matrices', tag: 'Big idea',
        body: `<p>A real layer has a weight matrix <b>W</b> of size d×d: millions of numbers. Full fine-tuning updates all of them. <b>LoRA</b> freezes W and learns a small update <b>ΔW = B·A</b>, where B is d×r and A is r×d, with a tiny <b>rank</b> r.</p>
               <p>Drag the sliders and compare the counts.</p>`,
        note: ['Why it\'s popular', 'LoRA (Hu et al., 2021) trains a tiny fraction of the parameters, so it needs far less GPU memory, and each adapter is a small file you can swap in and out over one shared base model.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const full = st.d * st.d, lora = 2 * st.d * st.r, sz = 230, rw = Math.max(3, sz * st.r / st.d * 6);
            let s = `<rect class="ft-W" x="40" y="60" width="${sz}" height="${sz}" rx="6"/><rect class="ft-ice" x="40" y="60" width="${sz}" height="${sz}" rx="6"/><text x="${40 + sz / 2}" y="${60 + sz / 2}" text-anchor="middle" style="fill:#fff;font:800 22px var(--sans)">W</text><text x="${40 + sz / 2}" y="${60 + sz / 2 + 22}" text-anchor="middle" style="fill:#fff;font:600 12px var(--mono)">${st.d}×${st.d} · frozen ❄</text>`;
            s += `<text class="ft-b" x="${sz + 62}" y="${60 + sz / 2 + 6}">+</text>`;
            const bx = sz + 90; s += `<rect class="ft-Bm" x="${bx}" y="60" width="${rw}" height="${sz}" rx="3"/><text class="ft-s" x="${bx + rw / 2}" y="${sz + 80}" text-anchor="middle">B ${st.d}×${st.r}</text>`;
            s += `<text class="ft-b" x="${bx + rw + 10}" y="${66 + rw / 2}">·</text>`;
            const ax = bx + rw + 24; s += `<rect class="ft-A" x="${ax}" y="60" width="${sz}" height="${rw}" rx="3"/><text class="ft-s" x="${ax + sz / 2}" y="${60 + rw + 16}" text-anchor="middle">A ${st.r}×${st.d}</text>`;
            s += `<text class="ft-s" x="${ax}" y="${60 + rw + 46}">thickness drawn 6× for visibility</text>`;
            const y = 340;
            [['Full fine-tune of this matrix', full, 'var(--bad)'], ['LoRA trainable (B + A)', lora, 'var(--accent)']].forEach(([n, v, c], i) => {
              s += `<text class="ft-t" x="40" y="${y + i * 36 + 4}" style="font-weight:800">${n}</text><rect class="ft-trk" x="280" y="${y + i * 36 - 10}" width="300" height="18" rx="5"/><rect x="280" y="${y + i * 36 - 10}" width="${Math.max(2, 300 * v / full)}" height="18" rx="5" fill="${c}"/><text class="ft-m" x="590" y="${y + i * 36 + 4}">${fmt(v)}</text>`; });
            s += `<text class="ft-b" x="40" y="${y + 84}">LoRA trains ${(100 * lora / full).toFixed(2)}% of the weights (${Math.round(full / lora)}× fewer)</text>`;
            api.svg(SVG(680, 450, s));
          };
          const o = api.overlay(`<label class="slider">d <input type="range" min="9" max="13" step="1" value="${Math.log2(st.d)}" id="ftD"><b id="ftDv">${st.d}</b></label><label class="slider">rank r <input type="range" min="0" max="7" step="1" value="${Math.log2(st.r)}" id="ftR"><b id="ftRv">${st.r}</b></label>`, 'bottom');
          o.querySelector('#ftD').oninput = e => { st.d = 2 ** +e.target.value; o.querySelector('#ftDv').textContent = st.d; draw(); api.refresh(); };
          o.querySelector('#ftR').oninput = e => { st.r = 2 ** +e.target.value; o.querySelector('#ftRv').textContent = st.r; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'A LoRA layer (PyTorch-style)', lines: [K('class') + ' LoRALinear(nn.Module):', '    ' + K('def') + ' __init__(self, W, r=' + N(st.r) + ', alpha=' + N(16) + '):', '        self.W = W.requires_grad_(' + K('False') + ')      ' + C(`# ${st.d}×${st.d}, frozen`), '        self.A = nn.Parameter(torch.randn(r, d) * ' + N('0.01') + ')', '        self.B = nn.Parameter(torch.zeros(d, r))      ' + C('# ΔW starts at 0'), '        self.scale = alpha / r', '', '    ' + K('def') + ' forward(self, x):', '        ' + K('return') + ' x @ self.W.T + (x @ self.A.T @ self.B.T) * self.scale'], hl: [3, 4] }),
        panel: st => ({ title: 'Parameter maths', rows: [{ k: 'd × d', v: fmt(st.d * st.d) }, { k: '2 · d · r', v: fmt(2 * st.d * st.r), hl: true }, { k: 'Ratio', v: (100 * 2 * st.r / st.d).toFixed(2) + '%' }, { k: 'Full FT of a 7B model', sub: '≈16 bytes/param with Adam', v: '≈ 112 GB' }], foot: 'Full fine-tuning stores weights, gradients and optimiser state for every parameter. LoRA keeps those only for A and B.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Why low rank is enough', tag: 'Play',
        body: `<p>LoRA bets that the <b>change</b> a task needs, ΔW, has simple structure: a few patterns that mix. Here is a real 8×8 update. Raise the rank r and watch B·A rebuild it.</p>
               <p>Around rank 2, the error nearly vanishes, using 32 numbers instead of 64. On real layers the savings are far bigger.</p>`,
        note: ['How it\'s computed', 'This uses the best possible rank-r approximation (a truncated SVD via power iteration). In LoRA, gradient descent finds B and A directly, without computing ΔW first.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const { approx } = lowRank(DW, st.rk), err = DW.map((r, i) => r.map((v, j) => v - approx[i][j])), e = fro(err) / fro(DW);
            let s = heat(30, 90, DW, 24, 'TARGET ΔW (8×8)') + heat(250, 90, approx, 24, `B·A, RANK ${st.rk}`) + heat(470, 90, err, 24, 'ERROR');
            s += `<text class="ft-b" x="230" y="190" text-anchor="middle">≈</text><text class="ft-b" x="450" y="190" text-anchor="middle">→</text>`;
            s += `<text class="ft-t" x="30" y="330" style="font-weight:800">Remaining error</text><rect class="ft-trk" x="180" y="318" width="360" height="18" rx="5"/><rect x="180" y="318" width="${Math.max(2, 360 * e)}" height="18" rx="5" fill="${e > .2 ? 'var(--bad)' : e > .05 ? 'var(--on)' : 'var(--accent)'}"/><text class="ft-m" x="550" y="332">${(100 * e).toFixed(1)}%</text>`;
            s += `<text class="ft-t" x="30" y="366" style="font-weight:800">Numbers stored</text><rect class="ft-trk" x="180" y="354" width="360" height="18" rx="5"/><rect x="180" y="354" width="${360 * Math.min(1, 16 * st.rk / 64)}" height="18" rx="5" fill="var(--accent)"/><text class="ft-m" x="550" y="368">${16 * st.rk} vs 64</text>`;
            api.svg(SVG(680, 420, s));
          };
          const o = api.overlay(`<label class="slider">rank r <input type="range" min="1" max="8" value="${st.rk}" id="ftK" style="width:200px"><b id="ftKv">${st.rk}</b></label>`, 'bottom');
          o.querySelector('#ftK').oninput = e => { st.rk = +e.target.value; o.querySelector('#ftKv').textContent = st.rk; draw(); api.refresh(); if (st.rk === 2) api.toast('Rank 2 already captures almost everything'); };
          draw();
        },
        code: st => ({ title: 'Best rank-r approximation', lines: ['U, S, Vt = np.linalg.svd(delta_W)', 'B = U[:, :' + N(st.rk) + '] * S[:' + N(st.rk) + ']     ' + C('# 8×' + st.rk), 'A = Vt[:' + N(st.rk) + ', :]              ' + C('# ' + st.rk + '×8'), 'approx = B @ A', 'err = np.linalg.norm(delta_W - approx) / np.linalg.norm(delta_W)', C('# → ' + (100 * fro(DW.map((r, i) => r.map((v, j) => v - lowRank(DW, st.rk).approx[i][j]))) / fro(DW)).toFixed(1) + '%')], hl: [1, 2] }),
        panel: st => ({ title: 'Rank ' + st.rk, rows: [{ k: 'Full ΔW', v: '64 numbers' }, { k: 'B + A', v: 16 * st.rk + ' numbers', hl: true }, { k: 'Typical LoRA rank', v: '4 – 64' }], foot: 'This toy ΔW was built from 2 patterns plus a little noise, so rank 2 is the sweet spot.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Catastrophic forgetting', tag: 'Concept',
        body: `<p>Weights are <b>shared</b> across everything a model does. Train hard on one thing and other skills can quietly degrade: <b>catastrophic forgetting</b>.</p>
               <p>Train our tiny model on "weather → lovely" and watch "My code is…" drift too. Then try <b>replaying</b> old examples, or a smaller learning rate.</p>`,
        note: ['Defences', 'Mix in general data (replay), use low learning rates and few epochs, prefer LoRA (the base stays intact), and always re-run your <b>evals</b> on old skills, not just the new one.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            let s = barsSVG(30, 70, probs(st.W, 0), P0[0], `TRAINED ON: “${CTX[0][0]} ___”`, 'lovely');
            s += barsSVG(360, 70, probs(st.W, 1), P0[1], `NOT TRAINED: “${CTX[1][0]} ___”`, 'lovely');
            const d = kl(P0[1], probs(st.W, 1));
            s += `<text class="ft-t" x="30" y="260" style="font-weight:800">Drift on the old skill (KL from original)</text><rect class="ft-trk" x="30" y="272" width="560" height="18" rx="5"/><rect x="30" y="272" width="${Math.min(560, 560 * d / 1.5)}" height="18" rx="5" fill="${d > .5 ? 'var(--bad)' : d > .15 ? 'var(--on)' : 'var(--accent)'}"/><text class="ft-m" x="600" y="286">${d.toFixed(2)}</text>`;
            s += `<text class="ft-s" x="30" y="320">epochs: ${st.ep} · replay: ${st.replay ? 'on' : 'off'} · learning rate: ${st.lowlr ? '0.05' : '0.3'}</text>`;
            s += `<text class="ft-s" x="30" y="340">"My code is → lovely" ${probs(st.W, 1)[2] > .2 ? 'is creeping in. The model is forgetting.' : 'is still unlikely.'}</text>`;
            api.svg(SVG(680, 380, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="train">▶ Train 30 epochs</button><button class="sbtn ${st.replay ? 'pri' : ''}" data-a="replay">${st.replay ? '✓' : '○'} Replay old data</button><button class="sbtn ${st.lowlr ? 'pri' : ''}" data-a="lr">${st.lowlr ? '✓' : '○'} Smaller learning rate</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'replay') { st.replay = !st.replay; b.classList.toggle('pri', st.replay); b.textContent = (st.replay ? '✓' : '○') + ' Replay old data'; }
            if (a === 'lr') { st.lowlr = !st.lowlr; b.classList.toggle('pri', st.lowlr); b.textContent = (st.lowlr ? '✓' : '○') + ' Smaller learning rate'; }
            if (a === 'reset' || a === 'replay' || a === 'lr') { clearInterval(t); st.W = W0.map(r => r.slice()); st.ep = 0; st.pairs = []; draw(); api.refresh(); }
            if (a === 'train') { clearInterval(t); let k = 0; const lr = st.lowlr ? .05 : .3;
              t = setInterval(() => { sgd(st.W, 0, oneHot('lovely'), lr); if (st.replay) sgd(st.W, 1, P0[1], lr); st.ep++; draw(); if (++k >= 30) { clearInterval(t); api.refresh(); const d = kl(P0[1], probs(st.W, 1)); api.toast(d > .3 ? 'Old skill damaged: drift <b>' + d.toFixed(2) + '</b>' : 'Old skill protected: drift <b>' + d.toFixed(2) + '</b>'); } }, 50); } };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => ({ title: 'Training with replay', lines: [K('for') + ' epoch ' + K('in') + ' range(' + N(30) + '):', '    train_step(W, new_examples, lr=' + N(st.lowlr ? '0.05' : '0.3') + ')', st.replay ? '    train_step(W, old_examples, lr=' + N(st.lowlr ? '0.05' : '0.3') + ')   ' + C('# replay') : C('    # no replay: old skills drift freely'), '', C('# afterwards: run BOTH evals'), 'eval(new_task_set)', 'eval(old_skills_set)   ' + C('# catches forgetting')], hl: st.replay ? [2] : [1] }),
        panel: st => ({ title: 'Old skill: “My code is…”', rows: VOC.map((v, i) => ({ k: v, sub: 'was ' + Math.round(P0[1][i] * 100) + '%', v: Math.round(probs(st.W, 1)[i] * 100) + '%', hl: v === 'lovely' })), foot: 'Drift happens through the shared bias and feature weights.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'RLHF & DPO: learning from preferences', tag: 'Deep dive',
        body: `<p>For "be helpful", there is no single right output to copy, but people can say which of two answers is <b>better</b>. <b>RLHF</b> trains a reward model on such preferences, then optimises the LLM against it. <b>DPO</b> skips the reward model and updates directly from the pairs.</p>
               <p>Click the better answer. β is the leash keeping the model near its start.</p>`,
        note: ['The real update', 'DPO loss = −log σ(β·[(log π(chosen) − log π₀(chosen)) − (log π(rejected) − log π₀(rejected))]). This toy runs exactly that on a 4-option policy.'],
        scene(api) {
          const st = api.st; let t = null;
          const dpo = (c, r) => { const p = softmax(st.th), p0 = softmax(REF); const h = st.beta * ((Math.log(p[c]) - Math.log(p0[c])) - (Math.log(p[r]) - Math.log(p0[r]))); const g = 1 - 1 / (1 + Math.exp(-h)); st.th[c] += 2 * st.beta * g; st.th[r] -= 2 * st.beta * g; st.np++; };
          const newPair = () => { let a = Math.floor(Math.random() * 4), b; do b = Math.floor(Math.random() * 4); while (b === a); st.pair = [a, b]; };
          const draw = () => {
            const p = softmax(st.th), p0 = softmax(REF);
            let s = `<text class="ft-s" x="30" y="44">PROMPT: “Explain recursion.”  Which answer is better?</text>`;
            st.pair.forEach((k, i) => { const x = 30 + i * 318;
              s += `<g data-id="${k}"><rect class="ft-resp" x="${x}" y="56" width="300" height="104" rx="12"/><text class="ft-b" x="${x + 14}" y="80">${'AB'[i]}</text>`;
              (RESP[k][1].match(/.{1,40}(\s|$)/g) || []).slice(0, 4).forEach((l, j) => s += `<text class="ft-t" x="${x + 14}" y="${102 + j * 16}">${l.trim()}</text>`); s += `</g>`; });
            s += `<text class="ft-s" x="30" y="196">POLICY π: CHANCE OF EACH STYLE (dashed = reference π₀)</text>`;
            RESP.forEach(([n], i) => { const y = 208 + i * 34;
              s += `<text class="ft-m" x="30" y="${y + 15}">${n}</text><rect class="ft-trk" x="210" y="${y + 2}" width="360" height="18" rx="5"/><rect class="ft-bar ${i === 0 ? '' : 'o'}" x="210" y="${y + 2}" width="${360 * p[i]}" height="18" rx="5"/><rect class="ft-ghost" x="210" y="${y + 2}" width="${360 * p0[i]}" height="18" rx="5"/><text class="ft-s" x="578" y="${y + 15}">${Math.round(100 * p[i])}%</text>`; });
            s += `<text class="ft-s" x="30" y="356">preference pairs used: ${st.np} · KL(π‖π₀) = ${kl(p, p0).toFixed(2)}</text>`;
            api.svg(SVG(680, 380, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const c = +g.dataset.id, r = st.pair.find(x => x !== c); dpo(c, r); newPair(); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="auto">▶ Auto-label 30 pairs</button><label class="slider">β <input type="range" min="0.1" max="2" step="0.1" value="${st.beta}" id="ftB"><b id="ftBv">${st.beta}</b></label><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.onclick = e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'reset') { clearInterval(t); st.th = REF.slice(); st.np = 0; draw(); api.refresh(); }
            if (b.dataset.a === 'auto') { clearInterval(t); let k = 0; t = setInterval(() => { const [a, c] = st.pair; PREF[a] >= PREF[c] ? dpo(a, c) : dpo(c, a); newPair(); draw(); if (++k >= 30) { clearInterval(t); api.refresh(); } }, 70); } };
          o.querySelector('#ftB').oninput = e => { st.beta = +e.target.value; o.querySelector('#ftBv').textContent = st.beta; api.refresh(); };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => ({ title: 'DPO loss (PyTorch-style)', lines: [K('def') + ' dpo_loss(pi, ref, chosen, rejected, beta=' + N(st.beta) + '):', '    lc = pi.logp(chosen)   - ref.logp(chosen)', '    lr = pi.logp(rejected) - ref.logp(rejected)', '    ' + K('return') + ' -F.logsigmoid(beta * (lc - lr)).mean()', '', C('# RLHF instead: fit reward_model on the same pairs,'), C('# then optimise pi to maximise reward - beta * KL(pi || ref)')], hl: [3] }),
        panel: st => { const p = softmax(st.th); return { title: 'After ' + st.np + ' preferences', rows: RESP.map(([n], i) => ({ k: n, v: Math.round(100 * p[i]) + '%', hl: i === 0 })), foot: 'Larger β: each pair pushes harder at first but the update saturates sooner, so the policy stays closer to π₀ per unit of reward.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Prompt first, RAG for facts, <b>fine-tune for behaviour</b>. Fine-tuning nudges weights with examples; <b>LoRA</b> freezes the base and learns thin B·A adapters; watch for <b>forgetting</b>; preference methods like <b>DPO</b> and RLHF teach "better", not "exact".</p>
               <p>Click adapters: one frozen base model, many swappable skills.</p>`,
        quiz: [
          { q: 'Your bot must answer from a policy doc that changes weekly. Best first tool?', o: ['Fine-tuning', 'RAG', 'A bigger model', 'DPO'], a: 1, why: 'Changing facts belong in retrieval, not baked into weights.' },
          { q: 'LoRA on a 4096×4096 matrix with rank 8 trains about how many parameters?', o: ['16.8 million', '65,536', '4,096', '8'], a: 1, why: '2 × 4096 × 8 = 65,536, under 0.4% of 16.8M.' },
          { q: 'What does DPO learn from?', o: ['Exact target outputs only', 'Pairs of answers where one is preferred', 'Unlabelled web text', 'Retrieved documents'], a: 1, why: 'DPO directly raises the chosen answer\'s likelihood relative to the rejected one.' },
        ],
        scene(api) {
          const st = api.st;
          const AD = [['⚖️', 'legal tone', 'var(--on)'], ['🎧', 'support replies', 'var(--accent)'], ['🧾', 'invoice JSON', '#8e5cd9'], ['🏴‍☠️', 'pirate voice', 'var(--bad)']];
          const draw = () => {
            let s = `<rect class="ft-W" x="230" y="90" width="220" height="220" rx="10"/><rect class="ft-ice" x="230" y="90" width="220" height="220" rx="10"/><text x="340" y="196" text-anchor="middle" style="fill:#fff;font:800 20px var(--sans)">Base model</text><text x="340" y="218" text-anchor="middle" style="fill:#fff;font:600 12px var(--mono)">frozen ❄ · shared</text>`;
            AD.forEach(([ic, n, c], i) => { const x = i < 2 ? 40 : 490, y = 90 + (i % 2) * 130, on = st.ad === i;
              s += `<g data-id="${i}"><rect x="${x}" y="${y}" width="150" height="90" rx="12" fill="var(--panel)" stroke="${c}" stroke-width="${on ? 4 : 1.5}"/><text x="${x + 75}" y="${y + 38}" text-anchor="middle" font-size="24">${ic}</text><text class="ft-t" x="${x + 75}" y="${y + 66}" text-anchor="middle" style="font-weight:800">${n}</text></g>`;
              if (on) s += `<line x1="${i < 2 ? x + 150 : x}" y1="${y + 45}" x2="${i < 2 ? 230 : 450}" y2="200" stroke="${c}" stroke-width="4" stroke-dasharray="8 6" style="animation:flow .6s linear infinite"/>`; });
            s += `<text class="ft-s" x="340" y="350" text-anchor="middle">active adapter: ${AD[st.ad][1]} · a few MB each, hot-swappable</text>`;
            api.svg(SVG(680, 400, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.ad = +g.dataset.id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'When', sub: 'prompt → RAG → fine-tune', v: 'behaviour, not facts' }, { k: 'Fine-tuning', sub: 'gradient steps on examples', v: 'nudge weights' }, { k: 'LoRA', sub: 'ΔW = B·A, rank r', v: '≪1% params' }, { k: 'Forgetting', sub: 'shared weights drift', v: 'replay + evals' }, { k: 'DPO / RLHF', sub: 'preference pairs', v: 'learn "better"' }] }),
      },
    ],
  });
})();
