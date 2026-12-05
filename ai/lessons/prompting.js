// Lesson · Prompting & Sampling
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
  K.css('pr-css', `svg .pr-tok{fill:var(--ink);font:700 14px var(--sans)} svg .pr-tok.off{fill:var(--ink3);text-decoration:line-through}
    svg .pr-out{fill:var(--ink);font:600 14px var(--sans)} svg .pr-mono{fill:var(--ink);font:600 12.5px var(--mono)}
    svg .pr-part rect{stroke-width:1.8} svg .pr-part.off rect{fill:var(--panel)!important;stroke:var(--line)!important;stroke-dasharray:5 4} svg .pr-part.off text{fill:var(--ink3)}
    svg .pr-part text{fill:var(--ink);font:800 13px var(--sans)} svg .pr-part .pr-pd{font:600 11.5px var(--sans);fill:var(--ink2)}
    svg .pr-ball{fill:var(--on);animation:prdrop .45s cubic-bezier(.3,1.4,.5,1)} @keyframes prdrop{from{transform:translateY(-40px);opacity:0}}`);

  // ---------- fake next-token distributions ----------
  const DIST = [['pizza', 3.2], ['pasta', 2.6], ['sushi', 2.3], ['chocolate', 1.9], ['ice cream', 1.6], ['tacos', 1.4], ['curry', 1.2], ['salad', 0.6], ['bread', 0.4], ['broccoli', -0.3], ['rocks', -2.5], ['Tuesday', -3.5]];
  const CONF = [['Paris', 6.0], ['the', 2.4], ['a', 1.6], ['located', 1.2], ['Lyon', 0.2], ['France', 0], ['beautiful', -0.4], ['not', -1.0], ['big', -1.5], ['old', -2.0], ['Rome', -2.6], ['blue', -4.0]];
  const probsT = (D, T) => T <= 0.001 ? D.map((_, i) => i === 0 ? 1 : 0) : K.softmax(D.map(d => d[1] / T));
  function filter(p, k, topP) {
    const idx = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); let keep = new Set(), cum = 0;
    for (const [v, i] of idx) { if (keep.size >= k) break; if (cum >= topP - 1e-9 && keep.size) break; keep.add(i); cum += v; }
    const tot = [...keep].reduce((a, i) => a + p[i], 0);
    return p.map((v, i) => keep.has(i) ? v / tot : 0);
  }
  const draw1 = p => { let r = Math.random(); for (let i = 0; i < p.length; i++) { r -= p[i]; if (r <= 0 && p[i] > 0) return i; } return p.findIndex(v => v > 0); };
  // horizontal bars of a distribution
  function bars(D, p, o = {}) {
    const x0 = o.x0 || 130, y0 = o.y0 || 70, W = o.W || 440, h = o.h || 30, mx = Math.max(...p, 0.01);
    let s = '';
    D.forEach(([w], i) => { const y = y0 + i * (h + 4), off = o.base && p[i] === 0;
      s += `<text class="pr-tok ${off ? 'off' : ''}" x="${x0 - 10}" y="${y + h / 2 + 5}" text-anchor="end">${esc(w)}</text><rect class="aik-track" x="${x0}" y="${y}" width="${W}" height="${h}" rx="7"/>`;
      if (off) s += `<rect class="aik-bar off" x="${x0}" y="${y}" width="${(W * o.base[i] / mx).toFixed(1)}" height="${h}" rx="7"/>`;
      else s += `<rect class="aik-bar ${i === o.hi ? 'on' : ''}" x="${x0}" y="${y}" width="${(W * p[i] / mx).toFixed(1)}" height="${h}" rx="7" style="transition:width .25s"/>`;
      s += `<text class="aik-m" x="${x0 + W + 10}" y="${y + h / 2 + 4}">${off ? 'cut' : (p[i] * 100).toFixed(p[i] < 0.01 && p[i] > 0 ? 2 : 0) + '%'}</text>`;
      if (o.tally) s += `<text class="aik-s" x="${x0 + W + 62}" y="${y + h / 2 + 4}">${o.tally[i] ? '×' + o.tally[i] : ''}</text>`; });
    return s;
  }

  // ---------- prompt anatomy ----------
  const PARTS = [
    ['system', 'System prompt', 'Role & tone: “You are a support analyst. Be concise.”'],
    ['instr', 'Instructions', '“Summarise the customer\'s main complaint.”'],
    ['examples', 'Examples (few-shot)', '“Review: … → Positive · fast shipping · none”'],
    ['context', 'Context', 'The review text itself (the data to work on)'],
    ['format', 'Output format', '“Reply as JSON with sentiment, issue, refund.”'],
  ];
  function anatomyOut(on) {
    if (!on.context) return 'I\'d be happy to summarise a review, but none was included. Could you paste it?';
    if (on.format) return '{"sentiment": "negative", "issue": "arrived 9 days late", "refund_requested": true}';
    if (on.examples) return 'Negative · late delivery · wants refund';
    if (on.instr) return (on.system ? '' : 'Sure! Here is a summary of the review for you. ') + 'The customer is unhappy that the blender arrived 9 days late and wants a refund, though they like the blender itself.';
    return 'This is a review of a blender. The customer says it arrived late, nine days after the date. They mention wanting a refund. They also say the blender works well and is quiet, and that the box was…';
  }
  const TASKS = [
    { t: 'Email', vague: 'Write an email about being late.', spec: 'Write a 3-sentence email to my manager, Priya. I\'ll be 30 minutes late to Monday\'s 9am standup because of a dentist appointment. Friendly, professional, no apology overload.',
      a: 'Subject: Running Late\n\nDear Sir or Madam, I am writing to inform you that I may be late. I sincerely apologise for any inconvenience this may cause. Please let me know if there is anything I can do…',
      b: 'Hi Priya, I\'ll be about 30 minutes late to Monday\'s 9am standup because of a dentist appointment. I\'ll catch up on notes right after. Thanks for understanding!' },
    { t: 'Explain', vague: 'Explain recursion.', spec: 'Explain recursion to a 12-year-old who knows basic Python, in under 80 words, using one everyday analogy and one 3-line code example.',
      a: 'Recursion is a method of solving a problem where the solution depends on solutions to smaller instances of the same problem. It is used in mathematics, linguistics, computer science, and art. In formal terms…',
      b: 'Recursion is when a function calls itself on a smaller problem, like Russian dolls: open one, find a smaller one, until the tiniest.\n  def count(n):\n      if n == 0: return\n      count(n - 1)' },
    { t: 'Ideas', vague: 'Give me names for my app.', spec: 'Suggest 5 names for a habit-tracking app for runners. Each under 10 letters, easy to say, no existing big brands. One line on why for each.',
      a: 'Here are some names: AppMaster, Super App, The Best App, MyApp Pro, Appify, Innovate, Tracker, Productivity Plus, LifeApp…',
      b: '1. Stridely: sounds like stride.\n2. PaceLog: says what it does.\n3. MileMate: a friendly companion.\n4. Streakr: rewards streaks.\n5. Kadence: running cadence + habits.' },
  ];
  const wrap = (text, w) => { const out = []; text.split('\n').forEach(par => { const lead = par.match(/^ */)[0]; let line = ''; par.trim().split(' ').forEach(word => { if ((line + ' ' + word).trim().length > w) { out.push(lead + line.trim()); line = word; } else line += ' ' + word; }); out.push(lead + line.trim()); }); return out; };
  const COT = ['Let the ball cost x.', 'Then the bat costs x + $1.00.', 'Together: x + (x + 1.00) = 1.10', 'So 2x = 0.10, and x = 0.05.', 'Check: $0.05 + $1.05 = $1.10 ✓'];

  Course.register({
    id: 'prompting',
    state: () => ({ tally: Array(12).fill(0), last: -1, T: 1, k: 12, p: 1, conf: false, pdeep: 0.9, on: { system: true, instr: true, examples: false, context: true, format: false }, task: 0, think: false, cot: 0, gens: [] }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Picking the next token', tag: 'Concept',
        body: `<p>Last lesson ended with a probability list. Something must still <b>choose</b> a token from it. That chooser is the <b>sampler</b>.</p>
               <p>It's a weighted dice roll: likely tokens win often, unlikely ones sometimes. Roll it and watch the tally.</p>`,
        note: ['Why not always take the top?', 'Always picking the most likely token (<b>greedy</b>) gives repetitive, flat text. A little randomness makes writing livelier.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = probsT(DIST, 1);
            let s = `<text class="aik-s" x="30" y="30">PROMPT</text><text class="pr-out" x="30" y="54" style="font-size:18px">My favourite food is <tspan style="fill:var(--on);font-weight:800">${st.last >= 0 ? esc(DIST[st.last][0]) : '___'}</tspan></text>`;
            s += bars(DIST, p, { y0: 76, h: 28, hi: st.last, tally: st.tally });
            if (st.last >= 0) s += `<circle class="pr-ball" cx="${130 + 440 * p[st.last] / Math.max(...p) - 14}" cy="${76 + st.last * 32 + 14}" r="8"/>`;
            api.svg(K.svg(720, 480, s));
          };
          const roll = n => { const p = probsT(DIST, 1); for (let i = 0; i < n; i++) { st.last = draw1(p); st.tally[st.last]++; } draw(); api.refresh(); };
          const o = api.overlay(`<button class="sbtn pri" id="pr-1">🎲 Sample once</button><button class="sbtn" id="pr-20">Sample ×20</button><button class="sbtn" id="pr-0">Reset tally</button>`, 'bottom');
          o.querySelector('#pr-1').onclick = () => roll(1);
          o.querySelector('#pr-20').onclick = () => { roll(20); if (st.tally[10] + st.tally[11]) api.toast('Rare but possible: it said <b>' + (st.tally[10] ? 'rocks' : 'Tuesday') + '</b>!'); };
          o.querySelector('#pr-0').onclick = () => { st.tally = Array(12).fill(0); st.last = -1; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('A sampler in numpy', ['import numpy as np', '', 'tokens = ["pizza", "pasta", "sushi", ...]', 'logits = np.array([3.2, 2.6, 2.3, ...])', '', 'probs = np.exp(logits) / np.exp(logits).sum()', 'choice = np.random.choice(tokens, p=probs)', `# -> ${st.last >= 0 ? JSON.stringify(DIST[st.last][0]) : '...'}`], [6, 7]),
        panel: st => { const tot = st.tally.reduce((a, b) => a + b, 0); return { title: 'Tally', rows: [{ k: 'Rolls', v: tot }, { k: 'pizza', sub: 'expected 34%', v: tot ? Math.round(st.tally[0] / tot * 100) + '%' : '–', hl: true }, { k: 'Something odd', sub: 'rocks / Tuesday', v: st.tally[10] + st.tally[11] }],
          foot: 'The probabilities here are a made-up toy distribution, sampled locally in your browser.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Temperature', tag: 'Play',
        body: `<p><b>Temperature</b> reshapes the odds before the roll. Low temperature sharpens them: the favourite almost always wins. High temperature flattens them: long shots get a real chance.</p>
               <p>Slide it, then generate a batch.</p>`,
        note: ['On hosted Claude models', 'Current Claude models <b>manage sampling internally</b>; the API doesn\'t take temperature or top-p. This toy sampler shows the idea that runs inside every model.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = probsT(DIST, st.T);
            let s = `<text class="aik-s" x="30" y="30">T = ${st.T.toFixed(2)} · ${st.T < 0.05 ? 'greedy: always the top token' : st.T < 0.7 ? 'focused' : st.T <= 1.2 ? 'balanced' : 'wild'}</text>` + bars(DIST, p, { y0: 46, h: 24, W: 300 });
            s += `<rect class="aik-card" x="540" y="40" width="166" height="400" rx="12"/><text class="aik-s" x="552" y="62">10 SAMPLES</text>`;
            st.gens.slice(0, 10).forEach((g, i) => s += `<text class="pr-out" x="552" y="${92 + i * 34}" style="${DIST.findIndex(d => d[0] === g) > 8 ? 'fill:var(--bad)' : ''}">${esc(g)}</text>`);
            api.svg(K.svg(720, 460, s));
          };
          const o = api.overlay(`<span class="slider">temperature <input type="range" min="0" max="2" step="0.05" value="${st.T}" id="pr-T" style="width:200px"><b id="pr-Tv">${st.T.toFixed(2)}</b></span><button class="sbtn pri" id="pr-g">Generate 10</button>`, 'bottom');
          o.querySelector('#pr-T').oninput = e => { st.T = +e.target.value; o.querySelector('#pr-Tv').textContent = st.T.toFixed(2); draw(); api.refresh(); };
          o.querySelector('#pr-g').onclick = () => { const p = probsT(DIST, st.T); st.gens = Array.from({ length: 10 }, () => DIST[draw1(p)][0]); draw(); api.refresh(); if (new Set(st.gens).size === 1) api.toast('All the same: that is <b>greedy</b> decoding'); };
          draw();
        },
        code: st => K.code('Temperature, locally', ['def sample(logits, T):', '    if T == 0:', '        return logits.argmax()        # greedy', '    z = logits / T                    # reshape', '    p = np.exp(z - z.max())', '    p /= p.sum()', '    return np.random.choice(len(p), p=p)', '', `# T = ${st.T.toFixed(2)}: P(pizza) = ${(probsT(DIST, st.T)[0] * 100).toFixed(0)}%`], st.T < 0.001 ? [1, 2] : [3]),
        panel: st => { const p = probsT(DIST, st.T), H = -p.reduce((a, v) => a + (v > 0 ? v * Math.log2(v) : 0), 0); return { title: 'Shape', rows: [{ k: 'Temperature', v: st.T.toFixed(2), hl: true }, { k: 'P(top token)', v: (p[0] * 100).toFixed(0) + '%' }, { k: 'P(rocks or Tuesday)', v: ((p[10] + p[11]) * 100).toFixed(2) + '%' }, { k: 'Randomness', sub: 'entropy', v: H.toFixed(2) + ' bits' }],
          foot: 'Dividing logits by T &lt; 1 stretches the gaps between them; T &gt; 1 squeezes them together.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Top-k and top-p', tag: 'Play',
        body: `<p>Even at a sensible temperature, the tail holds nonsense like “rocks”. Two cut-offs remove it before the roll. <b>Top-k</b> keeps only the k most likely tokens. <b>Top-p</b> keeps the smallest set whose probabilities add up to p.</p>
               <p>Cut tokens turn grey; the rest are rescaled to 100%.</p>`,
        note: ['Also called nucleus sampling', 'Top-p was introduced by Holtzman et al. (2019) in “The Curious Case of Neural Text Degeneration”.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const base = probsT(DIST, st.T), p = filter(base, st.k, st.p), kept = p.filter(v => v > 0).length;
            api.svg(K.svg(720, 470, `<text class="aik-s" x="30" y="30">T = ${st.T.toFixed(2)} · top-k = ${st.k} · top-p = ${st.p.toFixed(2)} → ${kept} token${kept > 1 ? 's' : ''} survive</text>` + bars(DIST, p, { y0: 46, h: 28, base, W: 420 })));
          };
          const o = api.overlay(`<span class="slider">top-k <input type="range" min="1" max="12" value="${st.k}" id="pr-k" style="width:110px"><b id="pr-kv">${st.k}</b></span><span class="slider">top-p <input type="range" min="0.05" max="1" step="0.05" value="${st.p}" id="pr-p" style="width:110px"><b id="pr-pv">${st.p.toFixed(2)}</b></span><span class="slider">T <input type="range" min="0.1" max="2" step="0.05" value="${Math.max(0.1, st.T)}" id="pr-T3" style="width:80px"></span>`, 'bottom');
          o.querySelector('#pr-k').oninput = e => { st.k = +e.target.value; o.querySelector('#pr-kv').textContent = st.k; draw(); api.refresh(); };
          o.querySelector('#pr-p').oninput = e => { st.p = +e.target.value; o.querySelector('#pr-pv').textContent = st.p.toFixed(2); draw(); api.refresh(); };
          o.querySelector('#pr-T3').oninput = e => { st.T = +e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Cut-offs before sampling', ['p = softmax(logits / T)', 'order = np.argsort(-p)          # best first', '', `keep = order[:${st.k}]                # top-k`, 'cum = np.cumsum(p[keep])', `keep = keep[:np.searchsorted(cum, ${st.p.toFixed(2)}) + 1]`, '', 'q = np.zeros_like(p)', 'q[keep] = p[keep] / p[keep].sum()  # rescale', 'choice = np.random.choice(len(q), p=q)'], [3, 5, 8]),
        panel: st => { const p = filter(probsT(DIST, st.T), st.k, st.p); return { title: 'Survivors', rows: [{ k: 'Tokens kept', v: p.filter(v => v > 0).length, hl: true }, { k: 'pizza after rescale', v: (p[0] * 100).toFixed(0) + '%' }, { k: '“rocks” possible?', v: p[10] > 0 ? 'yes' : 'no' }],
          foot: 'Set k = 1 or a tiny p and you get greedy decoding again.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Why top-p adapts', tag: 'Deep dive',
        body: `<p>Top-k keeps a <b>fixed number</b> of tokens, which is wrong in both directions. After “The capital of France is”, one token deserves almost all the mass. After “My favourite food is”, many do.</p>
               <p>Top-p keeps a <b>fixed amount of probability</b>, so its size adapts. Switch the context and compare.</p>`,
        note: ['In the math', 'logits → divide by T → softmax → sort → cumulative sum → cut at p → renormalise → roll. That\'s the whole sampler.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const D = st.conf ? CONF : DIST, p = probsT(D, 1), byK = filter(p, 3, 1), byP = filter(p, 12, st.pdeep);
            let s = `<text class="aik-s" x="30" y="30">CONTEXT: “${st.conf ? 'The capital of France is' : 'My favourite food is'}”</text>`;
            s += `<text class="aik-s" x="140" y="58">PROBABILITY</text><text class="aik-s" x="460" y="58" text-anchor="middle">TOP-K = 3</text><text class="aik-s" x="590" y="58" text-anchor="middle">TOP-P = ${st.pdeep.toFixed(2)}</text>`;
            let cum = 0;
            D.forEach(([w], i) => { const y = 70 + i * 32; cum += p[i];
              s += `<text class="pr-tok" x="128" y="${y + 19}" text-anchor="end">${esc(w)}</text><rect class="aik-track" x="140" y="${y}" width="240" height="26" rx="6"/><rect class="aik-bar" x="140" y="${y}" width="${(240 * p[i]).toFixed(1)}" height="26" rx="6"/><text class="aik-s" x="386" y="${y + 17}">${(p[i] * 100).toFixed(1)}%</text>`;
              s += `<text class="aik-b" x="460" y="${y + 19}" text-anchor="middle" style="fill:${byK[i] ? 'var(--accent)' : 'var(--ink3)'}">${byK[i] ? '✓' : '·'}</text><text class="aik-b" x="590" y="${y + 19}" text-anchor="middle" style="fill:${byP[i] ? 'var(--on)' : 'var(--ink3)'}">${byP[i] ? '✓' : '·'}</text><text class="aik-s" x="690" y="${y + 17}" text-anchor="end">Σ ${(cum * 100).toFixed(0)}%</text>`; });
            api.svg(K.svg(720, 470, s));
          };
          const o = api.overlay(`<button class="sbtn ${!st.conf ? 'act' : ''}" data-c="0">“My favourite food is”</button><button class="sbtn ${st.conf ? 'act' : ''}" data-c="1">“The capital of France is”</button><span class="slider">p <input type="range" min="0.5" max="0.99" step="0.01" value="${st.pdeep}" id="pr-pd" style="width:90px"></span>`, 'bottom');
          o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.conf = b.dataset.c === '1'; o.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('act', x === b)); draw(); api.refresh(); if (st.conf) api.toast('Top-p now keeps just <b>' + filter(probsT(CONF, 1), 12, st.pdeep).filter(v => v > 0).length + '</b> token(s); top-k still keeps 3'); });
          o.querySelector('#pr-pd').oninput = e => { st.pdeep = +e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => { const D = st.conf ? CONF : DIST, p = probsT(D, 1); return K.code('Same p, different sizes', ['def top_p_size(p, thresh):', '    s = np.sort(p)[::-1].cumsum()', '    return int(np.searchsorted(s, thresh)) + 1', '', `top_p_size(probs, ${st.pdeep.toFixed(2)})   # -> ${filter(p, 12, st.pdeep).filter(v => v > 0).length}`, 'top_k_size = 3                  # always 3'], [4]); },
        panel: st => { const D = st.conf ? CONF : DIST, p = probsT(D, 1); return { title: 'Kept tokens', rows: [{ k: 'Top-k = 3', v: 3 }, { k: `Top-p = ${st.pdeep.toFixed(2)}`, v: filter(p, 12, st.pdeep).filter(v => v > 0).length, hl: true }, { k: 'P(top token)', v: (p[0] * 100).toFixed(1) + '%' }],
          foot: 'With a confident model, top-k = 3 would still let “the” and “a” compete with Paris.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Anatomy of a prompt', tag: 'Concept',
        body: `<p>Sampling you can't control on a hosted model, but the <b>prompt</b> you can. A strong prompt has parts: a <b>system prompt</b> (role), <b>instructions</b>, <b>examples</b>, the <b>context</b> to work on, and the <b>output format</b>.</p>
               <p>Click parts on and off and watch the answer change.</p>`,
        note: ['Illustrative outputs', 'These answers are pre-written to show typical effects. Nothing is sent to any model.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="aik-s" x="30" y="30">PROMPT PARTS · click to toggle</text>`;
            PARTS.forEach(([id, t, d], i) => { const y = 42 + i * 58, on = st.on[id], hue = K.HUES[i];
              s += `<g class="pr-part ${on ? '' : 'off'}" data-id="${id}"><rect x="30" y="${y}" width="330" height="50" rx="10" style="fill:color-mix(in srgb,${hue} 16%,var(--panel));stroke:${hue}"/><text x="46" y="${y + 21}">${on ? '☑' : '☐'} ${t}</text><text class="pr-pd" x="46" y="${y + 39}">${esc(d)}</text></g>`; });
            s += `<rect class="aik-card acc" x="380" y="42" width="320" height="282" rx="12"/><text class="aik-s" x="396" y="66">CLAUDE'S REPLY (illustrative)</text>`;
            const out = anatomyOut(st.on), mono = out.startsWith('{');
            (mono ? out.replace(/, /g, ',\n ').replace('{', '{\n ').replace('}', '\n}') : out).split('\n').flatMap(l => wrap(l, mono ? 36 : 38)).forEach((l, i) => s += `<text class="${mono ? 'pr-mono' : 'pr-out'} aik-fade" x="396" y="${96 + i * 22}" xml:space="preserve">${esc(l)}</text>`);
            const on = Object.values(st.on).filter(Boolean).length;
            s += `<text class="aik-s" x="380" y="350">${on}/5 parts · ${!st.on.context ? 'missing the data!' : st.on.format ? 'machine-readable' : st.on.examples ? 'copies the example style' : st.on.instr ? 'on task' : 'no task given: it just rambles'}</text>`;
            api.svg(K.svg(720, 370, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.on[g.dataset.id] = !st.on[g.dataset.id]; draw(); api.refresh(); } });
          draw();
        },
        code: st => { const L = ['import anthropic', 'client = anthropic.Anthropic()', '', 'response = client.messages.create(', '    model="claude-opus-5-5",', '    max_tokens=16000,'];
          if (st.on.system) L.push('    system="You are a support analyst. Be concise.",');
          L.push('    messages=[{"role": "user", "content": (');
          if (st.on.instr) L.push('        "Summarise the customer\'s main complaint.\\n"');
          if (st.on.examples) L.push('        "<example>Review: ... -> Positive · fast</example>\\n"');
          if (st.on.context) L.push('        f"<review>{review_text}</review>\\n"');
          if (st.on.format) L.push('        "Reply as JSON: sentiment, issue, refund."');
          L.push('    )}],', ')', 'for block in response.content:', '    if block.type == "text":', '        print(block.text)');
          return K.code('The same prompt, as an API call', L, L.map((l, i) => i).filter(i => i >= 6 && i < L.length - 5)); },
        panel: st => ({ title: 'Prompt checklist', rows: PARTS.map(([id, t]) => ({ k: t, v: st.on[id] ? 'on' : 'off', hl: st.on[id] })),
          foot: 'Wrapping context in XML-style tags like <code>&lt;review&gt;</code> helps the model tell data apart from instructions.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Vague vs specific', tag: 'Play',
        body: `<p>The model can't read your mind. A vague prompt gets a <b>generic</b> answer. A specific one says <b>who</b> it's for, <b>what</b> to include, <b>how long</b>, and in what <b>style</b>.</p>
               <p>Pick a task and run both prompts.</p>`,
        note: ['A good test', 'Would a smart new colleague, with no context about you, know exactly what to produce from your prompt? If not, the model won\'t either.'],
        scene(api) {
          const st = api.st; let tm = null, n = 0;
          const draw = () => {
            const T = TASKS[st.task]; let s = '';
            [['VAGUE', T.vague, T.a, 'var(--bad)'], ['SPECIFIC', T.spec, T.b, 'var(--accent)']].forEach(([lab, pr, out, col], c) => { const x = 20 + c * 350;
              s += `<rect class="aik-card" x="${x}" y="20" width="330" height="430" rx="12" style="stroke:${col};stroke-width:2"/><text class="aik-s" x="${x + 16}" y="44" style="fill:${col}">${lab} PROMPT</text>`;
              const pl = wrap(pr, 40); pl.forEach((l, i) => s += `<text class="pr-out" x="${x + 16}" y="${68 + i * 20}" style="font-weight:700">${esc(l)}</text>`);
              const oy = 84 + pl.length * 20; s += `<line class="aik-ax" x1="${x + 16}" y1="${oy - 6}" x2="${x + 314}" y2="${oy - 6}"/><text class="aik-s" x="${x + 16}" y="${oy + 14}">REPLY (illustrative)</text>`;
              wrap(out.slice(0, n), 40).slice(0, 12).forEach((l, i) => s += `<text class="pr-out" x="${x + 16}" y="${oy + 38 + i * 20}" xml:space="preserve" style="font-size:13px">${esc(l)}</text>`); });
            api.svg(K.svg(720, 470, s));
          };
          const run = () => { clearInterval(tm); n = 0; tm = setInterval(() => { n += 3; draw(); if (n > 260) clearInterval(tm); }, 18); };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(TASKS.map((t, i) => `<button class="sbtn ${i === st.task ? 'act' : ''}" data-t="${i}">${t.t}</button>`).join('') + `<button class="sbtn pri" id="pr-run">▶ Run both</button>`, 'bottom');
          o.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.task = +b.dataset.t; o.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('act', x === b)); api.refresh(); run(); });
          o.querySelector('#pr-run').onclick = run;
          run();
        },
        code: st => { const T = TASKS[st.task]; return K.code('Specific prompt, ready to send', ['messages = [{', '    "role": "user",', '    "content": (', ...wrap(T.spec, 34).map(l => `        ${JSON.stringify(l + ' ')}`), '    ),', '}]'], wrap(T.spec, 34).map((_, i) => i + 3)); },
        panel: st => ({ title: 'What the specific one adds', rows: [{ k: 'Audience', v: '✓' }, { k: 'Length / count', v: '✓', hl: true }, { k: 'Must-include details', v: '✓' }, { k: 'Style or tone', v: '✓' }], foot: 'Specific prompts are longer, but they cost far less than re-asking three times.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Thinking before answering', tag: 'Concept',
        body: `<p>Each token gets a fixed amount of computation. A hard question answered in one token often goes wrong. Letting the model <b>write out its reasoning first</b> (chain of thought) gives it more steps to compute with.</p>
               <p>Modern models can do this as built-in <b>extended thinking</b> before the final answer.</p>`,
        note: ['The trade-off', 'Thinking tokens are generated and billed like any output, so reasoning costs more time and money. Use it for problems that need it.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            let s = `<rect class="aik-card" x="30" y="24" width="660" height="86" rx="12"/><text class="aik-s" x="46" y="48">QUESTION</text>`;
            wrap('A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?', 80).forEach((l, i) => s += `<text class="pr-out" x="46" y="${72 + i * 20}">${esc(l)}</text>`);
            if (st.think) {
              s += `<rect class="aik-card" x="30" y="128" width="660" height="${40 + COT.length * 28}" rx="12" style="stroke-dasharray:6 4"/><text class="aik-s" x="46" y="152">THINKING (illustrative)</text>`;
              COT.slice(0, st.cot).forEach((l, i) => s += `<text class="pr-mono ${i === st.cot - 1 ? 'aik-fade' : ''}" x="46" y="${178 + i * 28}">${esc(l)}</text>`);
            }
            const done = !st.think || st.cot >= COT.length, ay = st.think ? 330 : 140;
            if (done) s += `<rect class="aik-card ${st.think ? 'acc' : 'on'}" x="30" y="${ay}" width="660" height="80" rx="12"/><text class="aik-s" x="46" y="${ay + 24}">ANSWER (illustrative)</text><text class="aik-h aik-fade" x="46" y="${ay + 56}">${st.think ? 'The ball costs $0.05.' : 'The ball costs $0.10.'}</text><text class="aik-t" x="690" y="${ay + 56}" text-anchor="end" style="fill:${st.think ? 'var(--accent)' : 'var(--bad)'}">${st.think ? '✓ correct' : '✗ the intuitive trap'}</text>`;
            api.svg(K.svg(720, 440, s));
          };
          const go = think => { clearInterval(tm); st.think = think; st.cot = 0; draw(); api.refresh(); if (think) tm = setInterval(() => { st.cot++; draw(); if (st.cot >= COT.length) { clearInterval(tm); api.refresh(); } }, 650); };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(`<button class="sbtn" id="pr-fast">⚡ Answer instantly</button><button class="sbtn pri" id="pr-th">🧠 Think step by step</button>`, 'bottom');
          o.querySelector('#pr-fast').onclick = () => go(false);
          o.querySelector('#pr-th').onclick = () => go(true);
          draw();
        },
        code: st => K.code('Asking for reasoning in the prompt', ['response = client.messages.create(', '    model="claude-opus-5-5",', '    max_tokens=16000,', '    messages=[{"role": "user", "content": (', '        QUESTION + "\\n"', ...(st.think ? ['        "Think it through step by step in "', '        "<thinking> tags, then give the "', '        "final answer in <answer> tags."'] : ['        "Answer with just the number."']), '    )}],', ')'], st.think ? [5, 6, 7] : [5]),
        panel: st => ({ title: 'This run', rows: [{ k: 'Mode', v: st.think ? 'reasoning' : 'instant', hl: true }, { k: 'Output tokens', sub: 'approx.', v: st.think ? '~70' : '~8' }, { k: 'Correct?', v: (!st.think || st.cot >= COT.length) ? (st.think ? 'yes' : 'no') : '…' }],
          foot: 'Asking for structured tags like &lt;answer&gt; also makes the final answer easy for your code to extract.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The model gives odds; a <b>sampler</b> rolls the dice (temperature, top-k, top-p), and your <b>prompt</b> shapes the odds in the first place. Next: sending prompts to a real <b>API</b>.</p>`,
        quiz: [
          { q: 'Lowering the temperature towards 0 makes output…', o: ['More random', 'More predictable, closer to always picking the top token', 'Longer', 'Shorter'], a: 1, why: 'Low T sharpens the distribution; T → 0 is greedy decoding.' },
          { q: 'Top-p = 0.9 keeps…', o: ['Exactly 9 tokens', 'The top 90% of the vocabulary', 'The smallest set of tokens whose probabilities sum to 0.9', 'Tokens with probability above 0.9'], a: 2, why: 'It is a probability budget, so the number of tokens adapts to the model\'s confidence.' },
          { q: 'Which prompt part supplies the data the model should work on?', o: ['System prompt', 'Context', 'Output format', 'Temperature'], a: 1, why: 'Context is the material, e.g. the review to summarise. Without it the model can only guess.' },
        ],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = filter(probsT(DIST, st.T), st.k, st.p);
            let s = `<text class="aik-s" x="30" y="34">SAMPLING PLAYGROUND · T ${st.T.toFixed(2)} · top-k ${st.k} · top-p ${st.p.toFixed(2)}</text>`;
            s += bars(DIST.slice(0, 8), p.slice(0, 8), { y0: 50, h: 22, W: 260, x0: 110 });
            s += `<rect class="aik-card" x="470" y="44" width="236" height="300" rx="12"/><text class="aik-s" x="484" y="68">COMPLETIONS</text>`;
            st.gens.slice(0, 8).forEach((g, i) => s += `<text class="pr-out aik-fade" x="484" y="${96 + i * 30}">…food is <tspan style="font-weight:800">${esc(g)}</tspan></text>`);
            api.svg(K.svg(720, 360, s));
          };
          const o = api.overlay(`<span class="slider">T <input type="range" min="0" max="2" step="0.05" value="${st.T}" id="pr-T8" style="width:120px"></span><button class="sbtn pri" id="pr-g8">Generate 8</button>`, 'bottom');
          o.querySelector('#pr-T8').oninput = e => { st.T = +e.target.value; draw(); };
          o.querySelector('#pr-g8').onclick = () => { const p = filter(probsT(DIST, st.T), st.k, st.p); st.gens = Array.from({ length: 8 }, () => DIST[draw1(p)][0]); draw(); };
          draw();
        },
      },
    ],
  });
})();
