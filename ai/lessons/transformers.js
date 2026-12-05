// Lesson · Transformers & Next-Token Prediction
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
  K.css('tf-css', `svg .tf-word{fill:var(--ink);font:600 13px var(--mono)} svg .tf-word.cur{fill:var(--on);font-weight:800} svg .tf-word.dim{fill:var(--ink3);opacity:.45}
    svg .tf-gen{fill:var(--ink);font:700 17px var(--sans)} svg .tf-sub rect{fill:var(--panel);stroke:var(--line);stroke-width:1.6} svg .tf-sub.on rect{fill:var(--on-soft);stroke:var(--on);stroke-width:2.6}
    svg .tf-sub text{fill:var(--ink);font:800 14px var(--sans)} svg .tf-sub .tf-sd{fill:var(--ink2);font:600 11px var(--sans)} svg .tf-res{fill:none;stroke:var(--ink3);stroke-width:2.5;stroke-dasharray:6 5}
    svg .tf-line{fill:none;stroke:var(--ink3);stroke-width:2.5}`);

  // ---------- tiny corpus + n-gram model ----------
  const CORPUS = 'the cat sat on the mat . the dog sat on the rug . the cat saw the dog . the dog saw the cat . the cat ran to the door . the dog ran to the park . a bird sang in the tree . the cat watched the bird . the bird flew over the park . the dog chased the cat . the cat climbed the tree . the sun was warm . the cat slept in the sun . the dog slept on the rug .';
  const TOK = CORPUS.split(' ');
  function train(n, upto = TOK.length) {
    const m = {};
    for (let i = n - 1; i < upto; i++) { const ctx = TOK.slice(i - n + 1, i).join(' '), nx = TOK[i]; if (i - n + 1 < 0) continue; (m[ctx] = m[ctx] || {})[nx] = (m[ctx][nx] || 0) + 1; }
    return m;
  }
  const BI = train(2), TRI = train(3);
  const dist = (m, ctx) => { const c = m[ctx] || {}, tot = Object.values(c).reduce((a, b) => a + b, 0); return Object.entries(c).map(([w, n]) => ({ w, p: n / tot, n })).sort((a, b) => b.p - a.p); };
  const sample = d => { let r = Math.random(); for (const x of d) { r -= x.p; if (r <= 0) return x.w; } return d.length ? d[d.length - 1].w : '.'; };
  function nextDist(words, n) {
    if (n === 3 && words.length >= 2) { const d = dist(TRI, words.slice(-2).join(' ')); if (d.length) return d; }
    return dist(BI, words[words.length - 1] || '.');
  }
  const markers = `<defs><marker id="tfA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink3)"/></marker></defs>`;

  // ---------- transformer block anatomy ----------
  const SUBS = [['Input x', 'one vector per token'], ['LayerNorm', 'rescale each vector'], ['Attention', 'tokens share information'], ['Add (residual)', 'x + attention(x)'], ['LayerNorm', 'rescale again'], ['MLP', 'each token thinks alone'], ['Add (residual)', 'x + mlp(x)'], ['Output', 'to the next block']];
  const SUB_HL = [[10], [11], [12], [12], [13], [13], [13], [14]];

  // ---------- context window story ----------
  const STORY = 'Mia hid the spare key under the red pot by the door . Then she went to work , ate lunch with Sam , walked the dog , read a long book about whales , cooked pasta and watched a film . At night she was locked out . Where is the key ?'.split(' ');
  const KEYPOS = [5, 9]; // "under ... pot"

  // ---------- scale ----------
  const fmtN = n => n >= 1e12 ? (n / 1e12).toFixed(1) + 'T' : n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(0) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(0) + 'k' : String(n);
  const ABIL = [[1e8, 'Fluent, grammatical sentences'], [3e9, 'Facts, translation, summaries'], [5e10, 'Few-shot learning from examples in the prompt'], [3e11, 'Multi-step reasoning and decent code']];
  const PRESET = { 'GPT-2 small': [12, 768, 50257], 'GPT-2 XL': [48, 1600, 50257], 'GPT-3': [96, 12288, 50257] };
  const params = (L, d, V) => ({ attn: 4 * d * d * L, mlp: 8 * d * d * L, emb: V * d, tot: 12 * L * d * d + V * d });

  // ---------- training stages ----------
  const STAGES = [
    ['Pre-training', 'Trillions of tokens of web pages, books and code. Goal: predict the next token.', 'How do I boil an egg?\nHow do I poach an egg?\nHow long should I fry an egg for?\nBest egg recipes for beginners (forum thread, 2014) ...'],
    ['Instruction tuning', 'Tens of thousands of example prompts with good, human-written answers.', 'To boil an egg: place it in a pot of cold water, bring it to a boil, then simmer 6 minutes for soft or 10 minutes for hard. Cool it in cold water before peeling.'],
    ['RLHF', 'People (or an AI guided by written principles) compare two answers; the model learns to prefer the better one.', 'Here\'s the simple way:\n1. Put the egg in a pot and cover it with cold water.\n2. Bring to a boil, then simmer: 6 min soft, 10 min hard.\n3. Move it to cold water for a minute, then peel.\nTip: older eggs peel more easily!'],
  ];
  function wrap(text, w) { const out = []; text.split('\n').forEach(par => { let line = ''; par.split(' ').forEach(word => { if ((line + ' ' + word).trim().length > w) { out.push(line.trim()); line = word; } else line += ' ' + word; }); out.push(line.trim()); }); return out; }

  Course.register({
    id: 'transformers',
    state: () => ({ words: ['the', 'cat'], n: 2, trained: TOK.length, gen: [], sub: 0, win: 48, lp: 9, L: 12, d: 768, V: 50257, stage: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A model predicts the next word', tag: 'Concept',
        body: `<p>Strip away the magic and a language model does one thing: given the text so far, it outputs a <b>probability for every possible next token</b>. Pick one, append it, repeat.</p>
               <p>Click a bar to choose the next word yourself.</p>`,
        note: ['This model is tiny', 'It only knows which word followed which in a 100-word story. A real model weighs the whole context with attention, but the output is the same kind of thing: a probability list.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const d = nextDist(st.words, 2).slice(0, 7), shown = st.words.slice(-12);
            let s = `<text class="aik-s" x="30" y="40">TEXT SO FAR</text><text class="tf-gen" x="30" y="72">${esc(shown.join(' '))} <tspan style="fill:var(--on)">▍</tspan></text>`;
            s += `<text class="aik-s" x="30" y="126">P(next word | “${esc(st.words[st.words.length - 1])}”) · click a bar</text>`;
            d.forEach((x, i) => { const y = 140 + i * 44;
              s += `<g data-id="${esc(x.w)}"><rect class="aik-track" x="130" y="${y}" width="480" height="34" rx="8"/><rect class="aik-bar ${i === 0 ? 'on' : ''}" x="130" y="${y}" width="${(480 * x.p).toFixed(1)}" height="34" rx="8"/><text class="tf-gen" x="116" y="${y + 23}" text-anchor="end">${esc(x.w)}</text><text class="aik-m" x="622" y="${y + 22}">${Math.round(x.p * 100)}%</text></g>`; });
            api.svg(K.svg(720, 470, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.words.push(g.dataset.id); draw(); api.refresh(); } });
          const o = api.overlay(`<button class="sbtn pri" id="tf-pick">🎲 Sample for me</button><button class="sbtn" id="tf-clr">Start over</button>`, 'bottom');
          o.querySelector('#tf-pick').onclick = () => { st.words.push(sample(nextDist(st.words, 2))); draw(); api.refresh(); };
          o.querySelector('#tf-clr').onclick = () => { st.words = ['the']; draw(); api.refresh(); };
          draw();
        },
        code: st => { const d = nextDist(st.words, 2); return K.code('Generation is a loop', ['tokens = encode("the cat")', 'for _ in range(20):', '    probs = model(tokens)[-1]   # next-token', '    nxt = sample(probs)', '    tokens.append(nxt)', '', `# now: P(. | "${st.words[st.words.length - 1]}")`, ...d.slice(0, 4).map(x => `#   ${x.w.padEnd(8)} ${x.p.toFixed(2)}`)], [2, 3, 4]); },
        panel: st => ({ title: 'Model', rows: [{ k: 'Words generated', v: st.words.length }, { k: 'Possible next words', v: nextDist(st.words, 2).length, hl: true }, { k: 'Real model', sub: 'choices per step', v: '~100k tokens' }],
          foot: 'A real model outputs a probability for <b>every</b> token in its vocabulary at every step.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Train a tiny model live', tag: 'Play',
        body: `<p>Training means reading text and adjusting the model so the real next word gets a higher probability. For our toy, that is just <b>counting</b> which word follows which.</p>
               <p>Press <b>Train</b>, then <b>Generate</b>. Then give it <b>2 words of context</b> and compare.</p>`,
        note: ['Bigram vs trigram', 'More context gives more sensible text, but a lookup table needs exponentially more data. Neural networks generalise instead of memorising, which is how they can use thousands of tokens of context.'],
        scene(api) {
          const st = api.st; let tm = null, gt = null;
          const draw = () => {
            const m = train(2, st.trained), d = dist(m, 'the').slice(0, 8);
            let s = `<text class="aik-s" x="24" y="34">TRAINING TEXT (${st.trained} / ${TOK.length} words read)</text>`;
            let x = 24, y = 56;
            TOK.forEach((w, i) => { const wd = w.length * 7.8 + 6; if (x + wd > 700) { x = 24; y += 18; } s += `<text class="tf-word ${i === st.trained - 1 && st.trained < TOK.length ? 'cur' : i >= st.trained ? 'dim' : ''}" x="${x}" y="${y}" style="font-size:12px">${esc(w)}</text>`; x += wd; });
            const by = y + 34;
            s += `<text class="aik-s" x="24" y="${by}">LEARNED COUNTS: what follows “the”?</text>`;
            const mx = Math.max(1, ...d.map(q => q.n));
            d.forEach((q, i) => { const bx = 24 + i * 84; s += `<rect class="aik-track" x="${bx}" y="${by + 12}" width="70" height="100" rx="6"/><rect class="aik-bar" x="${bx}" y="${by + 112 - q.n / mx * 100}" width="70" height="${q.n / mx * 100}" rx="6"/><text class="aik-m" x="${bx + 35}" y="${by + 130}" text-anchor="middle">${esc(q.w)}</text><text class="aik-s" x="${bx + 35}" y="${by + 104}" text-anchor="middle" style="fill:#fff">${q.n}</text>`; });
            const gy = by + 170;
            s += `<rect class="aik-card acc" x="20" y="${gy}" width="680" height="${500 - gy}" rx="12"/><text class="aik-s" x="36" y="${gy + 24}">GENERATED (${st.n === 2 ? '1 word' : '2 words'} of context)</text>`;
            wrap(st.gen.join(' ') || '…', 60).slice(0, 4).forEach((l, i) => s += `<text class="tf-gen" x="36" y="${gy + 52 + i * 24}">${esc(l)}</text>`);
            api.svg(K.svg(720, 510, s));
          };
          const stop = () => { clearInterval(tm); clearInterval(gt); };
          api.onLeave(stop);
          const o = api.overlay(`<button class="sbtn pri" id="tf-tr">▶ Train</button><button class="sbtn" id="tf-gn">Generate</button><button class="sbtn ${st.n === 3 ? 'act' : ''}" id="tf-n">Context: ${st.n === 2 ? '1 word' : '2 words'}</button>`, 'bottom');
          o.querySelector('#tf-tr').onclick = () => { stop(); st.trained = 0; st.gen = []; tm = setInterval(() => { st.trained = Math.min(TOK.length, st.trained + 2); draw(); if (st.trained >= TOK.length) { clearInterval(tm); api.refresh(); api.toast('Trained! The model is just a <b>table of counts</b>'); } }, 40); };
          o.querySelector('#tf-gn').onclick = () => { stop(); st.trained = TOK.length; st.gen = ['the']; gt = setInterval(() => { const nx = sample(nextDist(st.gen, st.n)); st.gen.push(nx); draw(); if (st.gen.length > 26) { clearInterval(gt); api.refresh(); } }, 160); };
          o.querySelector('#tf-n').onclick = e => { st.n = st.n === 2 ? 3 : 2; e.target.textContent = 'Context: ' + (st.n === 2 ? '1 word' : '2 words'); e.target.classList.toggle('act', st.n === 3); draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('An n-gram model in Python', ['from collections import Counter, defaultdict', '', `n = ${st.n}            # words of context + 1`, 'counts = defaultdict(Counter)', 'for i in range(n - 1, len(words)):', '    ctx = tuple(words[i - n + 1:i])', '    counts[ctx][words[i]] += 1', '', 'def next_word(ctx):', '    c = counts[tuple(ctx[-(n - 1):])]', '    return random.choices(list(c),', '                          weights=c.values())[0]'], [6, 10]),
        panel: st => { const m = train(st.n, st.trained); return { title: 'The model', rows: [{ k: 'Words read', v: `${st.trained} / ${TOK.length}` }, { k: 'Contexts seen', v: Object.keys(m).length, hl: true }, { k: 'Context length', v: st.n - 1 + (st.n === 2 ? ' word' : ' words') }],
          foot: 'Notice that with 2 words of context it mostly <b>copies</b> whole sentences. Too little data for that much context.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Inside a transformer block', tag: 'Concept',
        body: `<p>A transformer is a stack of identical <b>blocks</b>. Each has two parts: <b>attention</b>, where tokens share information, and an <b>MLP</b>, where each token's vector is processed alone.</p>
               <p><b>Residual</b> connections add each part's output back onto its input, and <b>LayerNorm</b> keeps numbers in range. Press Play.</p>`,
        note: ['Why residuals?', 'Each block only adds a small edit to the vector instead of replacing it. That keeps gradients healthy, so stacks of 100+ blocks still train.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            let s = markers + `<text class="aik-s" x="30" y="34">THE STACK</text>`;
            ['Unembed → probabilities', 'Block N', '⋮', 'Block 2', 'Block 1', 'Embeddings'].forEach((t, i) => { const y = 50 + i * 72, blk = t.startsWith('Block');
              s += `<g class="tf-sub ${t === 'Block 1' ? 'on' : ''}"><rect x="30" y="${y}" width="190" height="${t === '⋮' ? 30 : 54}" rx="10" ${t === '⋮' ? 'style="opacity:0"' : ''}/><text x="125" y="${y + (t === '⋮' ? 20 : 32)}" text-anchor="middle">${t}</text></g>`;
              if (blk && t === 'Block 1') s += `<path class="tf-line" d="M220,${y + 27} C250,${y + 27} 250,40 300,40"/><path class="tf-line" d="M220,${y + 27} C250,${y + 27} 250,490 300,490"/>`; });
            const x0 = 330, W = 360, ys = SUBS.map((_, i) => 30 + i * 58);
            s += `<path class="tf-res" d="M${x0 + W - 6},${ys[0] + 22} C${x0 + W + 26},${ys[0] + 22} ${x0 + W + 26},${ys[3] + 22} ${x0 + W - 6},${ys[3] + 22}"/><path class="tf-res" d="M${x0 + W - 6},${ys[3] + 22} C${x0 + W + 26},${ys[3] + 22} ${x0 + W + 26},${ys[6] + 22} ${x0 + W - 6},${ys[6] + 22}"/>`;
            SUBS.forEach(([t, sd], i) => { const y = ys[i];
              if (i) s += `<line class="tf-line" x1="${x0 + W / 2 - 10}" y1="${y - 14}" x2="${x0 + W / 2 - 10}" y2="${y - 2}" marker-end="url(#tfA)"/>`;
              s += `<g class="tf-sub ${i === st.sub ? 'on' : ''}" data-id="s${i}"><rect x="${x0}" y="${y}" width="${W - 20}" height="44" rx="10"/><text x="${x0 + 16}" y="${y + 27}">${t}</text><text class="tf-sd" x="${x0 + W - 36}" y="${y + 27}" text-anchor="end">${sd}</text></g>`; });
            s += `<circle cx="${x0 + W / 2 - 10}" cy="${ys[st.sub] + 22}" r="7" fill="var(--on)"/>`;
            api.svg(K.svg(720, 500, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { clearInterval(tm); st.sub = +g.dataset.id.slice(1); draw(); api.refresh(); } });
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(`<button class="sbtn pri" id="tf-play">▶ Play one block</button>`, 'bottom');
          o.querySelector('#tf-play').onclick = () => { clearInterval(tm); st.sub = 0; draw(); api.refresh(); tm = setInterval(() => { st.sub++; if (st.sub >= SUBS.length) { st.sub = SUBS.length - 1; clearInterval(tm); } draw(); api.refresh(); }, 650); };
          draw();
        },
        code: st => K.code('A pre-norm transformer block (PyTorch)', ['class Block(nn.Module):', '    def __init__(self, d, h):', '        super().__init__()', '        self.ln1 = nn.LayerNorm(d)', '        self.attn = nn.MultiheadAttention(', '            d, h, batch_first=True)', '        self.ln2 = nn.LayerNorm(d)', '        self.mlp = nn.Sequential(nn.Linear(d, 4*d),', '            nn.GELU(), nn.Linear(4*d, d))', '', '    def forward(self, x, mask):', '        h = self.ln1(x)', '        x = x + self.attn(h, h, h, attn_mask=mask)[0]', '        x = x + self.mlp(self.ln2(x))', '        return x'], SUB_HL[st.sub]),
        panel: st => ({ title: SUBS[st.sub][0], rows: [{ k: 'Sub-layer', v: `${st.sub + 1} / ${SUBS.length}`, hl: true }, { k: 'Vector shape', v: '(tokens, d)' }, { k: 'MLP hidden size', v: '4 × d' }],
          foot: 'Shape in = shape out, which is exactly why blocks can be stacked like LEGO.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The context window', tag: 'Concept',
        body: `<p>A model can only attend to a fixed number of recent tokens: its <b>context window</b>. Anything earlier is simply invisible, as if it was never said.</p>
               <p>Shrink the window until the model can no longer see where the key is.</p>`,
        note: ['Real sizes', 'GPT-2 (2019) saw 1,024 tokens. GPT-3 (2020) saw 2,048. Current Claude models accept up to 1 million tokens, several novels at once.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const n = STORY.length, from = n - st.win, sees = from <= KEYPOS[0];
            let s = `<text class="aik-s" x="30" y="22">THE PROMPT · the window covers the last ${st.win} of ${n} words</text>`;
            let x = 30, y = 78, box = null;
            STORY.forEach((w, i) => { const wd = w.length * 9.2 + 9; if (x + wd > 690) { x = 30; y += 38; }
              const inW = i >= from, key = i >= KEYPOS[0] && i <= KEYPOS[1];
              if (inW && !box) box = [x - 4, y - 22];
              s += `<text class="tf-word ${inW ? '' : 'dim'}" x="${x}" y="${y}" style="font-size:15px;${key ? 'fill:' + (inW ? 'var(--on)' : 'var(--ink3)') + ';font-weight:800;text-decoration:underline' : ''}">${esc(w)}</text>`; x += wd; });
            if (box) s += `<text class="aik-s" x="${box[0]}" y="${box[1] - 4}" style="fill:var(--accent)">▼ window starts here</text>`;
            s += `<rect class="aik-card ${sees ? 'acc' : 'on'}" x="30" y="330" width="660" height="110" rx="12"/><text class="aik-s" x="48" y="356">MODEL ANSWER (illustrative)</text>`;
            s += `<text class="tf-gen" x="48" y="392">${sees ? 'Under the red pot by the door.' : 'I\'m not sure. Maybe she left it at work?'}</text><text class="aik-t" x="48" y="420">${sees ? 'The fact is inside the window, so attention can reach it.' : 'The fact fell out of the window. The model never saw it.'}</text>`;
            api.svg(K.svg(720, 460, s));
          };
          const o = api.overlay(`<span class="slider">window <input type="range" min="6" max="${STORY.length}" value="${st.win}" id="tf-w" style="width:260px"><b id="tf-wv">${st.win}</b> words</span>`, 'bottom');
          o.querySelector('#tf-w').oninput = e => { const was = STORY.length - st.win <= KEYPOS[0]; st.win = +e.target.value; o.querySelector('#tf-wv').textContent = st.win; draw(); api.refresh(); if (was && STORY.length - st.win > KEYPOS[0]) api.toast('The key fact just <b>fell out of the window</b>'); };
          draw();
        },
        code: st => K.code('Truncating to the window', [`MAX_CONTEXT = ${st.win}`, '', 'tokens = encode(prompt)', 'tokens = tokens[-MAX_CONTEXT:]   # keep newest', 'probs = model(tokens)[-1]', '', '# attention cost grows with the window,', '# so long windows need a lot of compute'], [3]),
        panel: st => ({ title: 'Window', rows: [{ k: 'Window size', v: st.win + ' words' }, { k: 'Words hidden', v: STORY.length - st.win }, { k: 'Can see the key?', v: STORY.length - st.win <= KEYPOS[0] ? 'yes' : 'no', hl: true }],
          foot: 'Chat apps resend the conversation every turn. Very long chats eventually overflow the window and must be trimmed or summarised.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Scale: parameters, data, compute', tag: 'Big idea',
        body: `<p>The surprise of the last decade: make the model bigger, give it more data and more compute, and its loss falls <b>smoothly and predictably</b>. These are <b>scaling laws</b>.</p>
               <p>Some skills seem to appear suddenly at larger scale. Drag the size up.</p>`,
        note: ['Real rules of thumb', 'Training compute ≈ <b>6 × parameters × tokens</b> FLOPs. DeepMind\'s Chinchilla paper (2022) found about <b>20 training tokens per parameter</b> is compute-optimal.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const N = 10 ** st.lp, D = 20 * N, C = 6 * N * D, loss = 1.7 + 3.3 * Math.pow(N / 1e6, -0.11);
            const lx = v => 60 + (v - 6) / 6 * 380, ly = l => 70 + (5.5 - l) / 4 * 300;
            let s = `<rect class="aik-card" x="30" y="30" width="440" height="400" rx="12"/><text class="aik-s" x="46" y="54">LOSS vs MODEL SIZE (illustrative power law)</text>`;
            let pts = ''; for (let v = 6; v <= 12.01; v += 0.1) pts += `${lx(v)},${ly(1.7 + 3.3 * Math.pow(10 ** v / 1e6, -0.11))} `;
            s += `<polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
            [[6, '1M'], [8, '100M'], [10, '10B'], [12, '1T']].forEach(([v, t]) => s += `<text class="aik-s" x="${lx(v)}" y="412" text-anchor="middle">${t}</text>`);
            [['GPT-2', 9.18], ['GPT-3', 11.24]].forEach(([t, v]) => s += `<line class="aik-grid" x1="${lx(v)}" y1="80" x2="${lx(v)}" y2="390"/><text class="aik-s" x="${lx(v) + 4}" y="96">${t}</text>`);
            s += `<circle cx="${lx(st.lp)}" cy="${ly(loss)}" r="9" fill="var(--on)"/><text class="aik-s" x="46" y="392">lower loss = better next-token guesses</text>`;
            s += `<text class="aik-s" x="490" y="54">ABILITIES (illustrative)</text>`;
            ABIL.forEach(([th, t], i) => { const on = N >= th, y = 70 + i * 66;
              s += `<rect class="aik-card ${on ? 'acc' : ''}" x="490" y="${y}" width="210" height="56" rx="10" style="${on ? '' : 'opacity:.45'}"/><text class="aik-t" x="502" y="${y + 22}" style="font-size:12px">${on ? '✓' : '🔒'} ${t.length > 26 ? t.slice(0, t.lastIndexOf(' ', 26)) : t}</text><text class="aik-t" x="518" y="${y + 40}" style="font-size:12px">${t.length > 26 ? t.slice(t.lastIndexOf(' ', 26) + 1) : ''}</text>`; });
            s += `<text class="aik-s" x="490" y="350">THIS RUN</text><text class="aik-b" x="490" y="374">${fmtN(N)} params</text><text class="aik-t" x="490" y="396">${fmtN(D)} training tokens</text><text class="aik-t" x="490" y="418">${C.toExponential(1).replace('e+', ' × 10^')} FLOPs</text>`;
            api.svg(K.svg(720, 450, s));
          };
          const o = api.overlay(`<span class="slider">parameters <input type="range" min="6" max="12" step="0.1" value="${st.lp}" id="tf-lp" style="width:260px"><b id="tf-lpv">${fmtN(10 ** st.lp)}</b></span>`, 'bottom');
          o.querySelector('#tf-lp').oninput = e => { const before = ABIL.filter(a => 10 ** st.lp >= a[0]).length; st.lp = +e.target.value; o.querySelector('#tf-lpv').textContent = fmtN(10 ** st.lp); draw(); api.refresh(); const after = ABIL.filter(a => 10 ** st.lp >= a[0]).length; if (after > before) api.toast('New ability: <b>' + ABIL[after - 1][1] + '</b>'); };
          draw();
        },
        code: st => { const N = 10 ** st.lp; return K.code('Back-of-envelope training budget', [`N = ${N.toExponential(1)}        # parameters`, 'D = 20 * N           # Chinchilla tokens', 'C = 6 * N * D        # training FLOPs', `# C = ${(120 * N * N).toExponential(1)}`, '', 'gpu = 1e15 * 0.4     # ~1 PFLOP/s at 40%', `days = C / gpu / 86400   # ${(120 * N * N / 4e14 / 86400).toExponential(1)}`, '# ...on ONE GPU. Big runs use thousands.'], [2, 6]); },
        panel: st => ({ title: 'Real data points', rows: [{ k: 'GPT-2 (2019)', v: '1.5B params' }, { k: 'GPT-3 (2020)', sub: '300B tokens', v: '175B params' }, { k: 'Chinchilla (2022)', sub: '1.4T tokens', v: '70B params', hl: true }],
          foot: 'Whether abilities truly “emerge” suddenly is debated: some jumps look smooth when measured with a finer metric.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Counting the parameters', tag: 'Deep dive',
        body: `<p>Where do billions of parameters live? Per block, attention has four d×d matrices (<b>4d²</b>) and the MLP two d×4d matrices (<b>8d²</b>). So a model has about <b>12·L·d²</b> parameters, plus the embedding table.</p>
               <p>Try the presets; each cube is one block.</p>`,
        note: ['Check it', 'GPT-2 small: 12 × 12 × 768² + 50,257 × 768 ≈ 124M, its published size. GPT-3: L = 96, d = 12,288 gives ≈ 175B.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = params(st.L, st.d, st.V), show = Math.min(st.L, 24), h = 0.32;
            Iso.reset(30); let s = Iso.box(-0.5, -0.5, -0.3, 4, 4, 0.3, { cls: 'board' });
            for (let i = 0; i < show; i++) s += Iso.box(0, 0, i * (h + 0.06), 3, 3, h, { cls: i === show - 1 ? 'on' : '' });
            s += Iso.pill(1.5, 1.5, show * (h + 0.06) + 0.2, `${st.L} blocks · d = ${st.d}`, 'acc', 40);
            const iso = Iso.svg(s, 30, 300, 460);
            const W = 330, tot = p.tot, seg = [['Attention 4d²·L', p.attn, 'var(--accent)'], ['MLP 8d²·L', p.mlp, 'var(--on)'], ['Embeddings V·d', p.emb, 'var(--ink3)']];
            let bar = `<text class="aik-s" x="0" y="20">WHERE THE PARAMETERS ARE</text>`, x = 0;
            seg.forEach(([t, v, c]) => { const w = v / tot * W; bar += `<rect x="${x}" y="34" width="${w}" height="34" fill="${c}"/>`; x += w; });
            seg.forEach(([t, v, c], i) => bar += `<rect x="0" y="${92 + i * 30}" width="14" height="14" rx="3" fill="${c}"/><text class="aik-t" x="22" y="${104 + i * 30}">${t}: ${fmtN(v)} (${Math.round(v / tot * 100)}%)</text>`);
            bar += `<text class="aik-h" x="0" y="220" style="font-size:24px">${fmtN(tot)} parameters</text><text class="aik-t" x="0" y="246">${tot * 2 >= 1e9 ? (tot * 2 / 1e9).toFixed(1) + ' GB' : (tot * 2 / 1e6).toFixed(0) + ' MB'} of memory at 16-bit</text>`;
            api.svg(`<div style="display:flex;align-items:center;gap:10px;width:100%;height:100%"><div style="flex:1;height:100%">${iso}</div><svg viewBox="-10 0 350 270" style="flex:1.2;max-height:70%">${bar}</svg></div>`);
          };
          const o = api.overlay(Object.keys(PRESET).map(k => `<button class="sbtn" data-p="${k}">${k}</button>`).join('') + `<span class="slider">L <input type="range" min="1" max="96" value="${st.L}" id="tf-L" style="width:90px"></span><span class="slider">d <input type="range" min="6" max="14" step="0.5" value="${Math.log2(st.d)}" id="tf-d" style="width:90px"></span>`, 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { [st.L, st.d, st.V] = PRESET[b.dataset.p]; o.querySelector('#tf-L').value = st.L; o.querySelector('#tf-d').value = Math.log2(st.d); draw(); api.refresh(); });
          o.querySelector('#tf-L').oninput = e => { st.L = +e.target.value; draw(); api.refresh(); };
          o.querySelector('#tf-d').oninput = e => { st.d = Math.round(2 ** +e.target.value / 64) * 64 || 64; draw(); api.refresh(); };
          draw();
        },
        code: st => { const p = params(st.L, st.d, st.V); return K.code('Parameter count', [`L, d, V = ${st.L}, ${st.d}, ${st.V}`, '', 'attn = 4 * d * d          # Q, K, V, O', 'mlp = 2 * d * (4 * d)     # up + down', 'per_block = attn + mlp    # = 12 d^2', 'total = L * per_block + V * d', `# = ${p.tot.toLocaleString()}`, '# (ignores small biases and LayerNorms)'], [5, 6]); },
        panel: st => { const p = params(st.L, st.d, st.V); return { title: 'This model', rows: [{ k: 'Blocks L', v: st.L }, { k: 'Width d', v: st.d }, { k: 'Per block', v: fmtN(12 * st.d * st.d) }, { k: 'Total', v: fmtN(p.tot), hl: true }],
          foot: 'Each generated token needs roughly 2 FLOPs per parameter, so bigger models are slower and costlier to run, not just to train.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'From text predictor to assistant', tag: 'Concept',
        body: `<p>Pre-training creates a <b>base model</b> that continues text, not one that answers. <b>Instruction tuning</b> trains it on example conversations. <b>RLHF</b> (reinforcement learning from human feedback) then teaches it which answers people prefer.</p>
               <p>Click each stage and compare answers.</p>`,
        note: ['AI feedback too', 'Anthropic\'s Constitutional AI (2022) replaces many human comparisons with an AI judging answers against a written list of principles.'],
        scene(api) {
          const st = api.st; let tm = null, shown = 0;
          const draw = () => {
            const [name, data, out] = STAGES[st.stage];
            let s = '';
            STAGES.forEach(([n], i) => { const x = 30 + i * 230;
              s += `<g data-id="g${i}" class="tf-sub ${i === st.stage ? 'on' : ''}"><rect x="${x}" y="20" width="200" height="56" rx="12"/><text x="${x + 100}" y="54" text-anchor="middle">${i + 1}. ${n}</text></g>`;
              if (i < 2) s += `<text class="aik-b" x="${x + 215}" y="54" text-anchor="middle" style="fill:var(--ink3)">→</text>`; });
            s += `<text class="aik-s" x="30" y="108">TRAINING DATA</text>`;
            wrap(data, 80).forEach((l, i) => s += `<text class="aik-t" x="30" y="${130 + i * 20}">${esc(l)}</text>`);
            s += `<rect class="aik-card" x="30" y="180" width="660" height="50" rx="10"/><text class="aik-s" x="46" y="200">PROMPT</text><text class="tf-gen" x="46" y="220" style="font-size:15px">How do I boil an egg?</text>`;
            s += `<rect class="aik-card acc" x="30" y="244" width="660" height="230" rx="12"/><text class="aik-s" x="46" y="266">MODEL OUTPUT (illustrative)</text>`;
            wrap(out.slice(0, shown), 66).forEach((l, i) => s += `<text class="tf-gen" x="46" y="${296 + i * 25}" style="font-size:15px">${esc(l)}</text>`);
            api.svg(K.svg(720, 490, s));
          };
          const type = () => { clearInterval(tm); shown = 0; tm = setInterval(() => { shown += 4; draw(); if (shown >= STAGES[st.stage][2].length) clearInterval(tm); }, 22); };
          api.onLeave(() => clearInterval(tm));
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.stage = +g.dataset.id.slice(1); api.refresh(); type(); } });
          type();
        },
        code: st => K.code('Same network, three training phases', ['model = Transformer(config)', '', '# 1. pre-training: next-token loss', 'train(model, web_corpus)', '', '# 2. instruction tuning: same loss,', '#    but on (prompt, ideal answer) pairs', 'train(model, demonstrations)', '', '# 3. RLHF: reward model scores answers,', '#    policy is nudged toward high reward', 'rlhf(model, reward_model)'], [[2, 3], [5, 6, 7], [9, 10, 11]][st.stage]),
        panel: st => ({ title: STAGES[st.stage][0], rows: [{ k: 'Pre-training', sub: 'most of the compute', v: st.stage === 0 ? '◉' : '✓', hl: st.stage === 0 }, { k: 'Instruction tuning', v: st.stage === 1 ? '◉' : st.stage > 1 ? '✓' : '·', hl: st.stage === 1 }, { k: 'RLHF', v: st.stage === 2 ? '◉' : '·', hl: st.stage === 2 }],
          foot: 'Pre-training gives knowledge and skill; the later phases mostly shape <b>behaviour</b>: format, helpfulness, honesty and safety.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Every chatbot answer is this loop: <b>predict → sample → append → repeat</b>, run by a stack of attention + MLP blocks. Next unit: how to <b>steer</b> that loop with prompts and sampling.</p>`,
        quiz: [
          { q: 'What does a language model output at each step?', o: ['A finished sentence', 'A probability for every possible next token', 'The single correct word', 'An embedding of the prompt'], a: 1, why: 'A distribution over the vocabulary. A sampler then picks one token.' },
          { q: 'What does a residual connection do?', o: ['Removes old tokens', 'Adds a sub-layer\'s output back onto its input', 'Normalises the vector', 'Masks the future'], a: 1, why: 'x = x + f(x): each block makes an edit rather than a replacement.' },
          { q: 'A base model (pre-training only) given a question tends to…', o: ['Answer helpfully', 'Refuse', 'Continue the text, e.g. with more questions', 'Output JSON'], a: 2, why: 'It learned to continue documents. Instruction tuning and RLHF teach it to answer.' },
        ],
        scene(api) {
          const st = api.st; let words = ['the'], ph = 0;
          const PH = ['predict', 'sample', 'append'];
          const draw = () => {
            const d = nextDist(words, 2).slice(0, 4);
            let s = `<text class="aik-s" x="30" y="40">THE GENERATION LOOP · running live on the toy model</text>`;
            wrap(words.join(' '), 56).slice(-3).forEach((l, i) => s += `<text class="tf-gen" x="30" y="${80 + i * 26}">${esc(l)}</text>`);
            PH.forEach((p, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3, x = 360 + Math.cos(a) * 120, y = 320 + Math.sin(a) * 110;
              s += `<g class="tf-sub ${i === ph ? 'on' : ''}"><rect x="${x - 60}" y="${y - 22}" width="120" height="44" rx="22"/><text x="${x}" y="${y + 5}" text-anchor="middle">${p}</text></g>`; });
            s += `<circle cx="360" cy="320" r="70" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 6"/>`;
            s += `<text class="aik-s" x="560" y="246">P(next word)</text>`;
            d.forEach((x, i) => s += `<text class="aik-m" x="560" y="${270 + i * 22}">${esc(x.w).padEnd(7)} ${Math.round(x.p * 100)}%</text>`);
            api.svg(K.svg(720, 470, s));
          };
          const tm = setInterval(() => { ph = (ph + 1) % 3; if (ph === 0) { words.push(sample(nextDist(words, 2))); if (words.length > 30) words = ['the']; } draw(); }, 420);
          api.onLeave(() => clearInterval(tm));
          draw();
        },
      },
    ],
  });
})();
