// Lesson · Serving: Speed & Cost
(() => {
  const css = document.createElement('style');
  css.textContent = `#overlay select.sbtn{color:var(--ink);background:var(--panel)}
    svg .sv-t{fill:var(--ink);font:600 12px var(--sans)} svg .sv-s{fill:var(--ink2);font:600 11px var(--mono)} svg .sv-b{fill:var(--ink);font:800 14px var(--sans)} svg .sv-m{fill:var(--ink);font:700 12px var(--mono)}
    svg .sv-layer{fill:var(--panel);stroke:var(--line);stroke-width:1.5;transition:fill .12s} svg .sv-layer.on{fill:var(--on);stroke:var(--stroke)}
    svg .sv-tok{fill:var(--accent-soft);stroke:var(--accent);stroke-width:1.5} svg .sv-tok.new{fill:var(--on);stroke:var(--stroke)} svg .sv-tok.p{fill:var(--panel2);stroke:var(--line)}
    svg .sv-trk{fill:var(--panel2);stroke:var(--line)} svg .sv-pre{fill:#8e5cd9} svg .sv-dec{fill:var(--accent)} svg .sv-cur{stroke:var(--bad);stroke-width:3}
    svg .sv-c{stroke:var(--stroke);stroke-width:1} svg .sv-c.calc{fill:var(--on)} svg .sv-c.read{fill:var(--accent)} svg .sv-c.no{fill:var(--panel2);stroke:var(--line)}
    svg .sv-gl{stroke:var(--line)} svg .sv-ln{fill:none;stroke-width:3} svg .sv-gpu{fill:var(--panel);stroke:var(--ink3);stroke-width:1.5} svg .sv-fill{fill:var(--accent)} svg .sv-fill.bad{fill:var(--bad)}
    svg .sv-bar{fill:var(--accent)} svg .sv-bar.w{fill:var(--on)} svg .sv-bar.r{fill:var(--bad)} svg .sv-node{fill:var(--panel);stroke:var(--line);stroke-width:2} svg .sv-node.on{stroke:var(--on);stroke-width:3.5;fill:var(--on-soft)} svg [data-id]{cursor:pointer}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`, N = s => `<span class="n">${s}</span>`;
  const fs = s => s < 1 ? Math.round(s * 1000) + ' ms' : s.toFixed(1) + ' s';
  const gb = b => b >= 1e12 ? (b / 1e12).toFixed(1) + ' TB' : (b / 1e9).toFixed(b < 1e10 ? 1 : 0) + ' GB';
  const OUT = 'Paris is the capital of France . It sits on the Seine and is famous for the Eiffel Tower .'.split(' ');
  const PROMPT = 'What is the capital of France ?'.split(' ');
  const BYTES = { fp16: 2, int8: 1, int4: .5 };
  const PRICE = { 'claude-haiku-5-5': [0.10, 0.50], 'claude-sonnet-5-5': [2, 10], 'claude-opus-5-5': [4, 20] };
  const logSlider = (v, lo, hi) => Math.round(lo * Math.pow(hi / lo, v / 100));

  Course.register({
    id: 'serving',
    state: () => ({ tps: 12, gen: 0, pin: 2000, pout: 300, pt: 0, kv: false, kn: 0, bs: 8, mp: 70, prec: 'fp16', cp: 50000, cn: 20, cm: 'claude-sonnet-5-5', bw: 3, mb: 1, rs: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One token at a time', tag: 'Concept',
        body: `<p>Remember next-token prediction? Serving a model means running that loop: one full <b>forward pass</b> through every layer produces <b>one</b> token, which is appended and fed back in.</p>
               <p>Watch each token climb the layer stack. Change the speed: this is what <b>tokens per second</b> means.</p>`,
        note: ['Feel it', 'People read roughly 4 to 8 words a second. Streaming output token by token makes even a slow model feel responsive.'],
        scene(api) {
          const st = api.st; let t = null, lay = -1;
          const L = 8;
          const draw = () => {
            let s = `<text class="sv-s" x="40" y="44">MODEL · ${L} LAYERS (real models: 30 to 120)</text>`;
            for (let i = 0; i < L; i++) s += `<rect class="sv-layer ${lay === i ? 'on' : ''}" x="40" y="${300 - i * 30}" width="190" height="24" rx="6"/><text class="sv-s" x="135" y="${316 - i * 30}" text-anchor="middle" ${lay === i ? 'style="fill:#2a1d00"' : ''}>layer ${i + 1}</text>`;
            s += `<path d="M135 334 L135 352" stroke="var(--ink3)" stroke-width="2"/><text class="sv-s" x="135" y="370" text-anchor="middle">input: prompt + tokens so far</text><text class="sv-s" x="135" y="70" text-anchor="middle">→ next token</text>`;
            let x = 270, y = 110; const words = PROMPT.map(w => [w, 'p']).concat(OUT.slice(0, st.gen).map((w, i) => [w, i === st.gen - 1 ? 'new' : '']));
            s += `<text class="sv-s" x="270" y="90">CONTEXT (grey = prompt)</text>`;
            words.forEach(([w, c]) => { const wd = 12 + w.length * 8.5; if (x + wd > 660) { x = 270; y += 36; } s += `<rect class="sv-tok ${c}" x="${x}" y="${y}" width="${wd}" height="26" rx="6"/><text class="sv-m" x="${x + wd / 2}" y="${y + 17}" text-anchor="middle" ${c === 'new' ? 'style="fill:#2a1d00"' : ''}>${esc(w)}</text>`; x += wd + 5; });
            s += `<text class="sv-b" x="270" y="400">${st.gen} tokens · ${st.gen} forward passes</text><text class="sv-s" x="270" y="420">at ${st.tps} tokens/s: ${fs(st.gen / st.tps)} so far</text>`;
            api.svg(SVG(680, 440, s));
          };
          const run = () => { clearInterval(t); const per = 1000 / st.tps / (L + 1); let k = 0; t = setInterval(() => { lay = k % (L + 1) === L ? -1 : k % (L + 1); if (k % (L + 1) === L) { st.gen = st.gen >= OUT.length ? 0 : st.gen + 1; api.refresh(); } k++; draw(); }, Math.max(4, per)); };
          const o = api.overlay(`<label class="slider">speed <input type="range" min="2" max="60" value="${st.tps}" id="svT"><b id="svTv">${st.tps} tok/s</b></label><button class="sbtn" id="svR">Restart</button>`, 'bottom');
          o.querySelector('#svT').oninput = e => { st.tps = +e.target.value; o.querySelector('#svTv').textContent = st.tps + ' tok/s'; run(); api.refresh(); };
          o.querySelector('#svR').onclick = () => { st.gen = 0; run(); };
          api.onLeave(() => clearInterval(t));
          draw(); run();
        },
        code: st => ({ title: 'Generation is a loop', lines: ['tokens = tokenize(prompt)', K('while') + ' len(new) < max_tokens:', '    logits = model(tokens)          ' + C('# one forward pass, all layers'), '    nxt = sample(logits[-' + N(1) + '])', '    tokens.append(nxt); new.append(nxt)', '    ' + K('if') + ' nxt == EOS: ' + K('break'), '', C(`# ${st.gen} passes so far`)], hl: [2] }),
        panel: st => ({ title: 'Speed', rows: [{ k: 'Tokens generated', v: st.gen }, { k: 'Rate', v: st.tps + ' tok/s', hl: true }, { k: 'Time per token', v: Math.round(1000 / st.tps) + ' ms' }, { k: '500-token answer', v: fs(500 / st.tps) }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Prefill vs decode', tag: 'Play',
        body: `<p>A request has two phases. <b>Prefill</b> reads the whole prompt in one big parallel pass: fast per token. <b>Decode</b> then makes output tokens one by one: slow per token.</p>
               <p>So <b>time to first token</b> grows with prompt length, and total time grows mostly with output length. Drag the sliders and press Play.</p>`,
        note: ['Illustrative rates', 'Assumed here: prefill 10,000 tokens/s, decode 60 tokens/s for one request. Real numbers depend on model, hardware and load, but the shape is typical.'],
        scene(api) {
          const st = api.st; let raf = null;
          const PF = 10000, DC = 60;
          const draw = () => {
            const tp = st.pin / PF, td = st.pout / DC, tot = tp + td, X0 = 40, W = 600, xs = v => X0 + W * v / tot;
            let s = `<text class="sv-s" x="${X0}" y="70">ONE REQUEST · TIME →</text><rect class="sv-trk" x="${X0}" y="84" width="${W}" height="60" rx="8"/>`;
            s += `<rect class="sv-pre" x="${X0}" y="84" width="${Math.max(4, xs(tp) - X0)}" height="60" rx="8"/>`;
            const n = Math.min(st.pout, 120); for (let i = 0; i < n; i++) { const x = xs(tp + td * i / n); s += `<rect class="sv-dec" x="${x + .5}" y="96" width="${Math.max(1, W * td / tot / n - 1.5)}" height="36" rx="1.5"/>`; }
            s += `<text class="sv-s" x="${X0}" y="164" style="fill:#8e5cd9;font-weight:800">prefill: ${st.pin.toLocaleString('en-US')} tokens in parallel · ${fs(tp)}</text><text class="sv-s" x="${X0 + W}" y="164" text-anchor="end" style="fill:var(--accent);font-weight:800">decode: ${st.pout} tokens, one at a time · ${fs(td)}</text>`;
            if (st.pt > 0) { const x = xs(Math.min(tot, st.pt)); s += `<line class="sv-cur" x1="${x}" x2="${x}" y1="76" y2="152"/>`; }
            const shown = st.pt > tp ? Math.min(OUT.length, Math.floor((st.pt - tp) * DC)) : 0;
            s += `<text class="sv-s" x="${X0}" y="206">WHAT THE USER SEES</text><rect class="sv-trk" x="${X0}" y="216" width="${W}" height="70" rx="8"/>`;
            { const txt = (st.pt > 0 && st.pt < tp ? '⏳ waiting for the first token…' : OUT.slice(0, shown).join(' ').replace(/ \./g, '.')) + (st.pt > 0 && st.pt >= tp && st.pt < tot ? '▍' : ''); (txt.match(/.{1,62}(\s|$)/g) || ['']).slice(0, 2).forEach((l, i) => s += `<text class="sv-m" x="${X0 + 14}" y="${244 + i * 20}">${esc(l)}</text>`); }
            [['Time to first token', fs(tp + 1 / DC), '#8e5cd9'], ['Total time', fs(tot), 'var(--accent)'], ['Prefill share of time', Math.round(100 * tp / tot) + '%', 'var(--ink)']].forEach(([k, v, c], i) => { s += `<text class="sv-t" x="${X0 + i * 210}" y="330">${k}</text><text class="sv-b" x="${X0 + i * 210}" y="354" style="fill:${c};font-size:20px">${v}</text>`; });
            api.svg(SVG(680, 400, s));
          };
          const play = () => { cancelAnimationFrame(raf); const tot = st.pin / PF + st.pout / DC, t0 = performance.now(), sp = Math.max(1, tot / 4);
            const fr = () => { st.pt = (performance.now() - t0) / 1000 * sp; draw(); if (st.pt < tot) raf = requestAnimationFrame(fr); else { st.pt = tot; draw(); } }; fr(); };
          const o = api.overlay(`<label class="slider">prompt <input type="range" min="0" max="100" value="${Math.round(100 * Math.log(st.pin / 100) / Math.log(500))}" id="svP"><b id="svPv">${st.pin}</b></label><label class="slider">output <input type="range" min="10" max="1000" step="10" value="${st.pout}" id="svO"><b id="svOv">${st.pout}</b></label><button class="sbtn pri" id="svPl">▶ Play</button>`, 'bottom');
          o.querySelector('#svP').oninput = e => { st.pin = logSlider(+e.target.value, 100, 50000); o.querySelector('#svPv').textContent = st.pin; st.pt = 0; draw(); api.refresh(); };
          o.querySelector('#svO').oninput = e => { st.pout = +e.target.value; o.querySelector('#svOv').textContent = st.pout; st.pt = 0; draw(); api.refresh(); };
          o.querySelector('#svPl').onclick = play;
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'Measure both with streaming', lines: ['t0 = time.time()', K('with') + ' client.messages.stream(model=' + S('"claude-sonnet-5-5"') + ', max_tokens=' + N('64000') + ',', '        messages=[{' + S('"role"') + ': ' + S('"user"') + ', ' + S('"content"') + ': prompt}]) ' + K('as') + ' stream:', '    first = ' + K('None'), '    ' + K('for') + ' text ' + K('in') + ' stream.text_stream:', '        first = first ' + K('or') + ' time.time() - t0      ' + C('# time to first token'), '        print(text, end=' + S('""') + ', flush=' + K('True') + ')', 'total = time.time() - t0'], hl: [5] }),
        panel: st => ({ title: 'This request', rows: [{ k: 'Prompt', v: st.pin.toLocaleString('en-US') + ' tok' }, { k: 'Output', v: st.pout + ' tok' }, { k: 'TTFT', sub: 'prefill + 1 step', v: fs(st.pin / 10000 + 1 / 60), hl: true }, { k: 'Total', v: fs(st.pin / 10000 + st.pout / 60) }], foot: 'Want snappier replies? Shorter outputs help far more than shorter prompts.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The KV cache', tag: 'Play',
        body: `<p>Attention compares the new token with <b>every earlier token</b>, using their keys and values (K, V). Without a cache, each step recomputes K and V for the whole sequence again.</p>
               <p>A <b>KV cache</b> stores them, so each step computes only the newest token's. Step through with the cache off, then on.</p>`,
        note: ['The price', 'The cache costs memory, growing with every token of every active conversation. For a 70B-class model with grouped-query attention it is roughly a third of a megabyte per token in fp16.'],
        scene(api) {
          const st = api.st; let t = null; const NN = 12;
          const draw = () => {
            const cs = 30, x0 = 120, y0 = 70; let s = `<text class="sv-s" x="${x0}" y="${y0 - 20}">TOKEN POSITION →</text>`;
            for (let j = 0; j < NN; j++) s += `<text class="sv-s" x="${x0 + j * cs + cs / 2}" y="${y0 - 2}" text-anchor="middle">${j + 1}</text>`;
            for (let i = 0; i < NN; i++) {
              s += `<text class="sv-s" x="${x0 - 10}" y="${y0 + 6 + i * cs + cs / 2}" text-anchor="end">step ${i + 1}</text>`;
              for (let j = 0; j < NN; j++) { const done = i < st.kn, active = i === st.kn - 1;
                const cls = j > i || !done ? 'no' : (st.kv ? (j === i ? 'calc' : 'read') : 'calc');
                s += `<rect class="sv-c ${cls}" x="${x0 + j * cs + 2}" y="${y0 + 6 + i * cs + 2}" width="${cs - 4}" height="${cs - 4}" rx="4" opacity="${done && !active ? .55 : 1}"/>`; }
            }
            const work = st.kv ? st.kn : st.kn * (st.kn + 1) / 2;
            s += `<rect x="500" y="80" width="14" height="14" rx="3" fill="var(--on)"/><text class="sv-s" x="520" y="92">compute K,V</text><rect x="500" y="102" width="14" height="14" rx="3" fill="var(--accent)"/><text class="sv-s" x="520" y="114">read from cache</text>`;
            s += `<text class="sv-t" x="500" y="160" style="font-weight:800">K,V computations</text><text class="sv-b" x="500" y="186" style="font-size:24px">${work}</text><text class="sv-s" x="500" y="206">${st.kv ? '= n (one per step)' : '= n(n+1)/2, grows with n²'}</text>`;
            s += `<text class="sv-s" x="500" y="246">at ${NN} tokens:</text><text class="sv-s" x="500" y="264">without cache ${NN * (NN + 1) / 2}</text><text class="sv-s" x="500" y="282">with cache ${NN}</text><text class="sv-s" x="500" y="310">at 4,000 tokens:</text><text class="sv-s" x="500" y="328">8,002,000 vs 4,000</text>`;
            api.svg(SVG(680, 460, s));
          };
          const stop = () => { clearInterval(t); t = null; };
          const step = () => { st.kn = st.kn >= NN ? 1 : st.kn + 1; draw(); api.refresh(); };
          const o = api.overlay(`<button class="sbtn ${st.kv ? 'pri' : ''}" id="svK">KV cache: ${st.kv ? 'ON' : 'OFF'}</button><button class="sbtn pri" id="svPl">▶ Play</button><button class="sbtn" id="svSt">Step</button>`, 'bottom');
          o.querySelector('#svK').onclick = e => { st.kv = !st.kv; e.target.textContent = 'KV cache: ' + (st.kv ? 'ON' : 'OFF'); e.target.classList.toggle('pri', st.kv); st.kn = 0; draw(); api.refresh(); };
          o.querySelector('#svPl').onclick = () => { stop(); st.kn = 0; t = setInterval(() => { step(); if (st.kn >= NN) { stop(); api.toast(st.kv ? `With cache: <b>${NN}</b> computations` : `Without cache: <b>${NN * (NN + 1) / 2}</b> computations`); } }, 280); };
          o.querySelector('#svSt').onclick = () => { stop(); step(); };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: st.kv ? 'With a KV cache' : 'Without a cache', lines: st.kv ? ['cache_k, cache_v = [], []', K('for') + ' step ' + K('in') + ' range(n):', '    k, v = W_k @ x_new, W_v @ x_new      ' + C('# only the new token'), '    cache_k.append(k); cache_v.append(v)', '    out = attention(q_new, cache_k, cache_v)'] : [K('for') + ' step ' + K('in') + ' range(n):', '    K = W_k @ X[:step+' + N(1) + ']                 ' + C('# recompute everything'), '    V = W_v @ X[:step+' + N(1) + ']', '    out = attention(q_new, K, V)'], hl: st.kv ? [2] : [1, 2] }),
        panel: st => ({ title: 'KV cache memory', rows: [{ k: 'Formula', sub: 'per token', v: '2·layers·kv_heads·head_dim·bytes' }, { k: 'Example', sub: '80 layers, 8 KV heads, dim 128, fp16', v: '≈ 0.33 MB' }, { k: '× 32k-token chat', v: '≈ 10.7 GB', hl: true }], foot: 'That\'s why long contexts and many simultaneous users eat GPU memory.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Batching many users', tag: 'Play',
        body: `<p>Each decode step must stream all the model's weights from memory, whether it serves one user or many. So servers <b>batch</b>: one step produces the next token for many conversations at once.</p>
               <p>Raise the batch. Total <b>throughput</b> soars; each user's speed drops a little.</p>`,
        note: ['Continuous batching', 'Modern servers (vLLM, TGI, TensorRT-LLM and others) add and remove requests from the batch at every step, so a finished chat frees its slot immediately.'],
        scene(api) {
          const st = api.st; let t = null; let lanes = [];
          const stepMs = b => 25 + .4 * b;
          const draw = () => {
            const X0 = 60, X1 = 330, Y0 = 330, Y1 = 90, xs = b => X0 + (X1 - X0) * Math.log2(b) / 6;
            const thr = b => b * 1000 / stepMs(b), usr = b => 1000 / stepMs(b), mT = thr(64);
            let s = `<text class="sv-s" x="${X0}" y="${Y1 - 20}">THROUGHPUT vs PER-USER SPEED</text>`;
            for (let b = 1; b <= 64; b *= 2) s += `<line class="sv-gl" x1="${xs(b)}" x2="${xs(b)}" y1="${Y1}" y2="${Y0}"/><text class="sv-s" x="${xs(b)}" y="${Y0 + 16}" text-anchor="middle">${b}</text>`;
            let a = '', u = ''; for (let k = 0; k <= 60; k++) { const b = Math.pow(2, k / 10); a += `${xs(b)},${Y0 - (Y0 - Y1) * thr(b) / mT} `; u += `${xs(b)},${Y0 - (Y0 - Y1) * usr(b) / 40} `; }
            s += `<polyline class="sv-ln" stroke="var(--accent)" points="${a}"/><polyline class="sv-ln" stroke="var(--on)" points="${u}"/>`;
            s += `<line class="sv-cur" x1="${xs(st.bs)}" x2="${xs(st.bs)}" y1="${Y1}" y2="${Y0}"/><text class="sv-s" x="${(X0 + X1) / 2}" y="${Y0 + 34}" text-anchor="middle">batch size</text>`;
            s += `<text class="sv-s" x="${X0}" y="${Y0 + 60}" style="fill:var(--accent);font-weight:800">— total tokens/s</text><text class="sv-s" x="${X0 + 150}" y="${Y0 + 60}" style="fill:#9a6200;font-weight:800">— each user's tokens/s</text>`;
            const show = Math.min(st.bs, 12); s += `<text class="sv-s" x="370" y="70">USERS IN THE BATCH${st.bs > 12 ? ' (first 12 of ' + st.bs + ')' : ''}</text>`;
            for (let i = 0; i < show; i++) { const y = 82 + i * 24, n = lanes[i] || 0; s += `<text class="sv-s" x="370" y="${y + 13}">u${i + 1}</text><rect class="sv-trk" x="400" y="${y}" width="250" height="18" rx="5"/>`;
              for (let k = 0; k < Math.min(n, 25); k++) s += `<rect x="${403 + k * 10}" y="${y + 3}" width="8" height="12" rx="2" fill="var(--accent)"/>`; }
            s += `<text class="sv-b" x="370" y="400">${Math.round(thr(st.bs))} tok/s total</text><text class="sv-s" x="370" y="420">${usr(st.bs).toFixed(1)} tok/s per user · step ${stepMs(st.bs).toFixed(1)} ms</text>`;
            api.svg(SVG(680, 440, s));
          };
          const run = () => { clearInterval(t); lanes = Array(12).fill(0); t = setInterval(() => { lanes = lanes.map(n => n >= 25 ? 0 : n + 1); draw(); }, stepMs(st.bs) * 4); };
          const o = api.overlay(`<label class="slider">batch <input type="range" min="0" max="6" value="${Math.log2(st.bs)}" id="svB" style="width:200px"><b id="svBv">${st.bs}</b></label>`, 'bottom');
          o.querySelector('#svB').oninput = e => { st.bs = 2 ** +e.target.value; o.querySelector('#svBv').textContent = st.bs; run(); draw(); api.refresh(); };
          api.onLeave(() => clearInterval(t));
          run(); draw();
        },
        code: st => ({ title: 'One decode step, batched', lines: [C(`# ${st.bs} conversations, each at its own position`), 'x = next_input_tokens          ' + C(`# shape (${st.bs}, d)`), K('for') + ' layer ' + K('in') + ' model.layers:     ' + C('# weights read ONCE per step…'), '    x = layer(x, kv_cache)      ' + C(`# …used for all ${st.bs} rows`), 'next_tokens = sample(x)        ' + C(`# ${st.bs} tokens in one step`)], hl: [2, 3] }),
        panel: st => { const ms = 25 + .4 * st.bs; return { title: 'Batch of ' + st.bs, rows: [{ k: 'Step time', sub: 'illustrative: 25 ms + 0.4 ms × batch', v: ms.toFixed(1) + ' ms' }, { k: 'Per user', v: (1000 / ms).toFixed(1) + ' tok/s' }, { k: 'Total', v: Math.round(st.bs * 1000 / ms) + ' tok/s', hl: true }, { k: 'Cost per token', sub: 'vs batch 1', v: Math.round(100 * (ms / st.bs) / 25.4) + '%' }], foot: 'Batching is why hosted APIs can charge so little per token.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Quantisation', tag: 'Play',
        body: `<p>Weights are usually stored as 16-bit floats: 2 bytes each. <b>Quantisation</b> stores them in fewer bits, <b>int8</b> or <b>int4</b>, using a shared scale per group. Half or a quarter the memory, at a small cost in accuracy.</p>
               <p>Pick a model size and precision, and see what fits on 80 GB GPUs.</p>`,
        note: ['How it works', 'Divide a group of weights by a scale (the group\'s max ÷ 127 for int8, ÷ 7 for int4), round to integers, and multiply back when computing. The rounding error is the accuracy cost.'],
        scene(api) {
          const st = api.st;
          const WTS = [.82, -.37, .05, -.91, .44, .13, -.66, .29];
          const draw = () => {
            const bytes = st.mp * 1e9 * BYTES[st.prec], gpus = Math.ceil(bytes * 1.2 / 80e9);
            let s = `<text class="sv-s" x="30" y="60">WEIGHTS ONLY · ${st.mp}B params × ${BYTES[st.prec]} bytes</text><text class="sv-b" x="30" y="90" style="font-size:26px">${gb(bytes)}</text>`;
            s += `<text class="sv-s" x="30" y="116">80 GB GPUs needed (with ~20% headroom for KV cache): ${gpus}</text>`;
            for (let i = 0; i < Math.min(gpus, 24); i++) { const x = 30 + (i % 12) * 52, y = 130 + Math.floor(i / 12) * 62, fill = Math.min(1, bytes * 1.2 / 80e9 - i);
              s += `<rect class="sv-gpu" x="${x}" y="${y}" width="44" height="54" rx="6"/><rect class="sv-fill ${gpus > 8 ? 'bad' : ''}" x="${x + 4}" y="${y + 50 - 46 * fill}" width="36" height="${46 * fill}" rx="3"/>`; }
            if (gpus > 24) s += `<text class="sv-s" x="30" y="270">…and ${gpus - 24} more</text>`;
            // quantise a row of real weights
            const q = st.prec === 'fp16' ? 0 : st.prec === 'int8' ? 127 : 7, mx = Math.max(...WTS.map(Math.abs)), sc = q ? mx / q : 0;
            const dq = WTS.map(w => q ? Math.round(w / sc) * sc : w), err = WTS.reduce((a, w, i) => a + Math.abs(w - dq[i]), 0) / WTS.length;
            s += `<text class="sv-s" x="30" y="304">8 REAL WEIGHTS → ${st.prec.toUpperCase()} → BACK${q ? ` (scale = ${sc.toFixed(4)})` : ''}</text>`;
            WTS.forEach((w, i) => { const x = 30 + i * 78, yb = 370;
              s += `<line class="sv-gl" x1="${x}" x2="${x + 64}" y1="${yb}" y2="${yb}"/><rect x="${x + 8}" y="${w > 0 ? yb - 50 * w : yb}" width="20" height="${Math.abs(50 * w)}" fill="var(--ink3)" rx="2"/><rect x="${x + 34}" y="${dq[i] > 0 ? yb - 50 * dq[i] : yb}" width="20" height="${Math.abs(50 * dq[i])}" fill="var(--accent)" rx="2"/>`;
              s += `<text class="sv-s" x="${x + 32}" y="436" text-anchor="middle" style="font-size:9.5px">${q ? Math.round(w / sc) : w.toFixed(2)}</text>`; });
            s += `<text class="sv-s" x="30" y="456">grey = original · teal = after round-trip · numbers = stored values · mean error ${err.toFixed(4)}</text>`;
            api.svg(SVG(680, 470, s));
          };
          const o = api.overlay(`<label class="slider">model <input type="range" min="0" max="100" value="${Math.round(100 * Math.log(st.mp) / Math.log(400))}" id="svM"><b id="svMv">${st.mp}B</b></label>${Object.keys(BYTES).map(p => `<button class="sbtn ${st.prec === p ? 'pri' : ''}" data-p="${p}">${p}</button>`).join('')}`, 'bottom');
          o.querySelector('#svM').oninput = e => { st.mp = logSlider(+e.target.value, 1, 400); o.querySelector('#svMv').textContent = st.mp + 'B'; draw(); api.refresh(); };
          o.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; st.prec = b.dataset.p; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Symmetric int quantisation', lines: ['qmax = ' + N(st.prec === 'int4' ? 7 : 127) + '                     ' + C(st.prec === 'int4' ? '# int4: -8..7' : '# int8: -128..127'), 'scale = np.abs(w).max() / qmax', 'q = np.round(w / scale).astype(np.int8)   ' + C('# stored'), 'w_hat = q * scale                        ' + C('# used at runtime'), 'error = np.abs(w - w_hat).mean()'], hl: st.prec === 'fp16' ? [] : [2, 3] }),
        panel: st => ({ title: st.mp + 'B parameters', rows: Object.keys(BYTES).map(p => ({ k: p, sub: BYTES[p] + ' bytes/param', v: gb(st.mp * 1e9 * BYTES[p]), hl: p === st.prec })), foot: 'Real schemes (GPTQ, AWQ, FP8, NF4…) are cleverer about outliers, but the memory maths is the same.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Prompt caching', tag: 'Play',
        body: `<p>Many requests share a long, identical start: a system prompt, a manual, a codebase. <b>Prompt caching</b> keeps the processed prefix (its KV cache!) on the server, so later requests skip that prefill.</p>
               <p>Cache writes cost about <b>1.25×</b> the input price; cache reads about <b>0.1×</b>. Drag the sliders.</p>`,
        note: ['Rules of the game', 'The prefix must match exactly, and cached entries expire after a short idle time (minutes). Put stable content first and the changing question last. Check <code>usage.cache_read_input_tokens</code> to confirm hits.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const [pi, po] = PRICE[st.cm], P = st.cp, Q = 300, O = 400, n = st.cn;
            const no = n * ((P + Q) * pi + O * po) / 1e6, yes = ((P * 1.25 + Q) * pi + O * po + (n - 1) * ((P * .1 + Q) * pi + O * po)) / 1e6;
            const mx = no, W = 460;
            let s = `<text class="sv-s" x="30" y="60">${n} REQUESTS · ${P.toLocaleString('en-US')}-token shared prefix + 300-token question + 400-token answer</text>`;
            [['No caching', no, 'r'], ['With caching', yes, '']].forEach(([k, v, c], i) => { const y = 84 + i * 60;
              s += `<text class="sv-b" x="30" y="${y + 24}">${k}</text><rect class="sv-trk" x="160" y="${y}" width="${W}" height="36" rx="8"/><rect class="sv-bar ${c}" x="160" y="${y}" width="${Math.max(3, W * v / mx)}" height="36" rx="8"/><text class="sv-m" x="${160 + Math.max(3, W * v / mx) + (W * v / mx > 380 ? -10 : 8)}" y="${y + 23}" text-anchor="${W * v / mx > 380 ? 'end' : 'start'}" ${W * v / mx > 380 ? 'style="fill:#fff"' : ''}>$${v.toFixed(v < 1 ? 3 : 2)}</text>`; });
            s += `<text class="sv-b" x="30" y="236" style="font-size:22px;fill:var(--accent)">${Math.round(100 * (1 - yes / no))}% cheaper</text><text class="sv-s" x="30" y="256">and each cache hit also skips ~${(P / 10000).toFixed(1)} s of prefill (at 10k tok/s)</text>`;
            s += `<text class="sv-s" x="30" y="300">REQUEST TIMELINE · each block = input tokens billed</text>`;
            for (let i = 0; i < Math.min(n, 20); i++) { const x = 30 + i * 31, f = i === 0 ? 1.25 : .1, h = 90 * (P * f + Q) / (P * 1.25 + Q);
              s += `<rect x="${x}" y="${410 - h}" width="24" height="${h}" rx="3" fill="${i === 0 ? 'var(--on)' : 'var(--accent)'}"/>`; }
            s += `<text class="sv-s" x="30" y="428">first request writes the cache (1.25×) · later ones read it (0.1×)</text>`;
            api.svg(SVG(680, 440, s));
          };
          const o = api.overlay(`<label class="slider">prefix <input type="range" min="0" max="100" value="${Math.round(100 * Math.log(st.cp / 1000) / Math.log(200))}" id="svCp"><b id="svCpv">${(st.cp / 1000).toFixed(0)}k</b></label><label class="slider">requests <input type="range" min="2" max="100" value="${st.cn}" id="svCn"><b id="svCnv">${st.cn}</b></label><select class="sbtn" id="svCm">${Object.keys(PRICE).map(m => `<option ${m === st.cm ? 'selected' : ''}>${m}</option>`).join('')}</select>`, 'top');
          o.querySelector('#svCp').oninput = e => { st.cp = logSlider(+e.target.value, 1000, 200000); o.querySelector('#svCpv').textContent = (st.cp / 1000).toFixed(0) + 'k'; draw(); api.refresh(); };
          o.querySelector('#svCn').oninput = e => { st.cn = +e.target.value; o.querySelector('#svCnv').textContent = st.cn; draw(); api.refresh(); };
          o.querySelector('#svCm').onchange = e => { st.cm = e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Prompt caching (Anthropic SDK)', lines: ['response = client.messages.create(', '    model=' + S('"' + st.cm + '"') + ', max_tokens=' + N('16000') + ',', '    cache_control={' + S('"type"') + ': ' + S('"ephemeral"') + '},', '    system=LONG_DOC,                  ' + C(`# ~${(st.cp / 1000).toFixed(0)}k tokens, identical each time`), '    messages=[{' + S('"role"') + ': ' + S('"user"') + ', ' + S('"content"') + ': question}],', ')', 'print(response.usage.cache_creation_input_tokens)   ' + C('# first call'), 'print(response.usage.cache_read_input_tokens)       ' + C('# later calls')], hl: [2, 7] }),
        panel: st => { const [pi] = PRICE[st.cm]; return { title: st.cm, rows: [{ k: 'Input price', sub: 'per M tokens', v: '$' + pi }, { k: 'Cache write', sub: '≈1.25×', v: '$' + (pi * 1.25).toFixed(3) }, { k: 'Cache read', sub: '≈0.1×', v: '$' + (pi * .1).toFixed(3), hl: true }], foot: 'Breaks even after just one reuse: 1.25 + 0.1 &lt; 2.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Memory bandwidth is the speed limit', tag: 'Deep dive',
        body: `<p>Why is decode slow? Each step must read <b>every weight</b> from GPU memory. A 70B model in fp16 is 140 GB; at about 3 TB/s that's roughly <b>21 steps a second</b>, however fast the maths units are.</p>
               <p>So decode is <b>memory-bandwidth bound</b>. Batching shares each read across users, until compute becomes the limit.</p>`,
        note: ['Roofline thinking', 'Per token, a model does about 2 FLOPs per parameter. A modern datacenter GPU does on the order of 10¹⁵ FLOP/s, but streams only a few TB/s. Small batches leave the maths units idle.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const bytes = st.mp * 1e9 * BYTES[st.prec], memTps = st.bw * 1e12 / bytes, compTps = 1e15 / (2 * st.mp * 1e9), agg = Math.min(st.mb * memTps, compTps), bound = st.mb * memTps < compTps ? 'memory-bandwidth' : 'compute';
            let s = `<text class="sv-s" x="30" y="60">EACH DECODE STEP READS ALL WEIGHTS</text>`;
            s += `<rect class="sv-trk" x="30" y="74" width="620" height="44" rx="8"/><rect x="30" y="74" width="${Math.min(620, 620 * bytes / 800e9)}" height="44" rx="8" fill="#8e5cd9"/><text class="sv-m" x="${620 * bytes / 800e9 > 180 ? 40 : 40 + 620 * bytes / 800e9}" y="101" style="fill:${620 * bytes / 800e9 > 180 ? '#fff' : 'var(--ink)'}">${gb(bytes)} of weights</text>`;
            s += `<text class="sv-s" x="30" y="146">÷ ${st.bw} TB/s memory bandwidth</text><text class="sv-b" x="30" y="176" style="font-size:22px">≈ ${memTps.toFixed(memTps < 10 ? 1 : 0)} steps/s → max ${memTps.toFixed(memTps < 10 ? 1 : 0)} tok/s per user</text>`;
            const X0 = 30, W = 620, xs = v => X0 + W * Math.log10(v) / 6;
            s += `<text class="sv-s" x="30" y="226">TOTAL THROUGHPUT AT BATCH ${st.mb} (log scale, tokens/s)</text><rect class="sv-trk" x="30" y="236" width="620" height="40" rx="8"/>`;
            s += `<rect class="sv-bar ${bound === 'compute' ? 'w' : ''}" x="30" y="236" width="${Math.max(3, xs(Math.max(1, agg)) - X0)}" height="40" rx="8"/><line class="sv-cur" x1="${xs(compTps)}" x2="${xs(compTps)}" y1="228" y2="284"/><text class="sv-s" x="${Math.min(560, Math.max(110, xs(compTps)))}" y="316" text-anchor="middle" style="fill:var(--bad)">compute ceiling ≈ ${Math.round(compTps).toLocaleString('en-US')}</text>`;
            [10, 100, 1000, 1e4, 1e5].forEach(v => s += `<line class="sv-gl" x1="${xs(v)}" x2="${xs(v)}" y1="276" y2="282"/><text class="sv-s" x="${xs(v)}" y="294" text-anchor="middle" style="font-size:9.5px">${v.toLocaleString('en-US')}</text>`);
            s += `<text class="sv-b" x="30" y="352">${Math.round(agg).toLocaleString('en-US')} tok/s total · ${bound} bound</text><text class="sv-s" x="30" y="374">${bound === 'compute' ? 'Bigger batches no longer help: the maths units are now full.' : 'Each weight read serves only ' + st.mb + ' token' + (st.mb > 1 ? 's' : '') + '. Batch more to use the GPU.'}</text>`;
            s += `<text class="sv-s" x="30" y="400">Ideal upper bounds: ignores KV-cache reads and overheads.</text>`;
            api.svg(SVG(680, 420, s));
          };
          const o = api.overlay(`<label class="slider">model <input type="range" min="0" max="100" value="${Math.round(100 * Math.log(st.mp) / Math.log(400))}" id="svM2"><b id="svM2v">${st.mp}B</b></label>${Object.keys(BYTES).map(p => `<button class="sbtn ${st.prec === p ? 'pri' : ''}" data-p="${p}">${p}</button>`).join('')}<label class="slider">batch <input type="range" min="0" max="10" value="${Math.log2(st.mb)}" id="svMb"><b id="svMbv">${st.mb}</b></label><label class="slider">TB/s <input type="range" min="1" max="8" value="${st.bw}" id="svBw" style="width:80px"><b id="svBwv">${st.bw}</b></label>`, 'top');
          o.querySelector('#svM2').oninput = e => { st.mp = logSlider(+e.target.value, 1, 400); o.querySelector('#svM2v').textContent = st.mp + 'B'; draw(); api.refresh(); };
          o.querySelector('#svMb').oninput = e => { st.mb = 2 ** +e.target.value; o.querySelector('#svMbv').textContent = st.mb; draw(); api.refresh(); };
          o.querySelector('#svBw').oninput = e => { st.bw = +e.target.value; o.querySelector('#svBwv').textContent = st.bw; draw(); api.refresh(); };
          o.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; st.prec = b.dataset.p; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => { const bytes = st.mp * 1e9 * BYTES[st.prec]; return { title: 'Back-of-envelope decode speed', lines: ['weight_bytes = params * bytes_per_param   ' + C('# ' + gb(bytes)), 'bandwidth    = ' + N(st.bw) + 'e12                   ' + C('# bytes / s'), 'tok_per_s_per_user = bandwidth / weight_bytes   ' + C('# ' + (st.bw * 1e12 / bytes).toFixed(1)), '', 'flops_per_token = ' + N(2) + ' * params', 'compute_ceiling = gpu_flops / flops_per_token', 'total = min(batch * tok_per_s_per_user, compute_ceiling)'], hl: [2, 6] }; },
        panel: st => { const bytes = st.mp * 1e9 * BYTES[st.prec], m = st.bw * 1e12 / bytes, c = 1e15 / (2 * st.mp * 1e9); return { title: 'Limits', rows: [{ k: 'Per-user ceiling', v: m.toFixed(1) + ' tok/s' }, { k: 'Compute ceiling', sub: 'assumes 10¹⁵ FLOP/s', v: Math.round(c).toLocaleString('en-US') + ' tok/s' }, { k: 'Batch to saturate', v: '≈ ' + Math.round(c / m), hl: true }], foot: 'Quantisation helps twice: fewer bytes to store <b>and</b> fewer bytes to read per token.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Serving is a loop of forward passes. <b>Prefill</b> is parallel and fast; <b>decode</b> is sequential and bound by memory bandwidth. The <b>KV cache</b> avoids recomputation, <b>batching</b> shares weight reads, <b>quantisation</b> shrinks bytes, and <b>prompt caching</b> skips repeated prefill.</p>
               <p>Click a lever to see what it buys. Last lesson: safety.</p>`,
        quiz: [
          { q: 'Why is decode usually slower per token than prefill?', o: ['The prompt is in a different language', 'Decode generates tokens one at a time, each needing a full pass over the weights', 'Decode uses a bigger model', 'Prefill skips attention'], a: 1, why: 'Prefill processes all prompt tokens in parallel; decode is sequential and memory-bound.' },
          { q: 'A 7B model in int4 needs roughly how much memory for weights?', o: ['14 GB', '7 GB', '3.5 GB', '28 GB'], a: 2, why: '7 billion × 0.5 bytes = 3.5 GB.' },
          { q: 'With cache reads at ~0.1× and writes at ~1.25× the input price, prompt caching pays off when…', o: ['Never', 'A long identical prefix is reused at least once', 'Prompts are always different', 'Outputs are long'], a: 1, why: '1.25 + 0.1 is already less than paying 1 + 1 for two uncached requests.' },
        ],
        scene(api) {
          const st = api.st;
          const LV = [['🗂️', 'KV cache', 'no recompute: n² → n'], ['👥', 'Batching', 'share weight reads'], ['🗜️', 'Quantisation', 'fewer bytes per weight'], ['♻️', 'Prompt caching', 'skip repeated prefill'], ['✂️', 'Shorter outputs', 'fewer decode steps'], ['🐇', 'Smaller model', 'Haiku vs Opus']];
          const draw = () => { let s = '';
            LV.forEach(([ic, n, d], i) => { const x = 40 + (i % 3) * 205, y = 70 + Math.floor(i / 3) * 170, on = st.rs === i;
              s += `<g data-id="${i}"><rect class="sv-node ${on ? 'on' : ''}" x="${x}" y="${y}" width="190" height="140" rx="16"/><text x="${x + 95}" y="${y + 50}" text-anchor="middle" font-size="30">${ic}</text><text class="sv-b" x="${x + 95}" y="${y + 86}" text-anchor="middle">${n}</text><text class="sv-s" x="${x + 95}" y="${y + 108}" text-anchor="middle">${d}</text></g>`; });
            api.svg(SVG(680, 420, s)); };
          const tm = setInterval(() => { st.rs = (st.rs + 1) % LV.length; draw(); }, 1500); api.onLeave(() => clearInterval(tm));
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.rs = +g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Prefill / decode', sub: 'TTFT vs total time', v: 'two phases' }, { k: 'KV cache', sub: 'memory for speed', v: 'n² → n' }, { k: 'Batching', sub: 'throughput vs latency', v: 'share reads' }, { k: 'Quantisation', sub: 'fp16 → int8 → int4', v: '½, ¼ memory' }, { k: 'Prompt caching', sub: 'write 1.25×, read 0.1×', v: 'reuse prefix' }] }),
      },
    ],
  });
})();
