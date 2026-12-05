// Lesson · Multi-Agent Systems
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
  const { esc, code, SVG, css, wrap, PRICE, money, kfmt } = window.AIADV;
  css('ma-css', `
    svg .ma-ctx{fill:var(--panel2);stroke:var(--line)} svg .ma-fill{fill:var(--accent);transition:width .25s,height .25s,y .25s} svg .ma-fill.hot{fill:var(--bad)}
    svg .ma-lead{fill:color-mix(in srgb,#8e5cd9 16%,var(--panel));stroke:#8e5cd9;stroke-width:2.5}
    svg .ma-pan{fill:var(--panel2);stroke:var(--ink3);stroke-width:2}
    .ma-chk{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .ma-chk label{display:flex;gap:8px;align-items:flex-start;padding:7px 9px;border:1.5px solid var(--line);border-radius:9px;background:var(--panel);cursor:pointer;font-size:12.5px;line-height:1.35}
    .ma-chk label.on{border-color:var(--accent);background:var(--accent-soft)}
    .ma-chk input{margin-top:2px;accent-color:var(--accent)}
    .ma-out{display:flex;flex-direction:column;gap:5px}
    .ma-out div{padding:6px 10px;border-radius:8px;font-size:12.5px;line-height:1.4;animation:advpop .3s}
    .ma-out .bad{background:color-mix(in srgb,var(--bad) 12%,var(--panel));border-left:3px solid var(--bad)}
    .ma-out .ok{background:var(--accent-soft);border-left:3px solid var(--accent)}
  `);
  const PURPLE = '#8e5cd9';
  const TOPICS = ['Lithium-ion (NMC)', 'LFP', 'Sodium-ion', 'Solid-state', 'Lead-acid'];

  // ---------- orchestrator simulation (shared by steps 2 and 8) ----------
  // phases: 0 idle, 1 plan, 2 brief, 3..8 work ticks, 9 return, 10 merge, 11 done
  function orchScene(api, key, auto) {
    const st = api.st; let t = null;
    const draw = () => {
      const n = st.nW, ph = st[key], W = 680, cx = W / 2; let s = '';
      s += `<rect class="ma-lead" x="${cx - 120}" y="18" width="240" height="64" rx="14"/><text class="adv-b" x="${cx}" y="44" text-anchor="middle">Lead agent</text><text class="adv-s" x="${cx}" y="64" text-anchor="middle">${ph === 0 ? 'question received' : ph === 1 ? 'planning subtasks…' : ph < 9 ? 'waiting for workers' : ph < 11 ? 'merging results…' : 'report ready ✓'}</text>`;
      s += `<rect class="adv-box" x="20" y="18" width="150" height="64" rx="10" style="fill:var(--panel2)"/>${wrap('“Compare battery types for e-bikes”', 20).map((l, i) => `<text class="adv-t" x="95" y="${44 + i * 16}" text-anchor="middle" style="font-size:11.5px">${esc(l)}</text>`).join('')}<path class="adv-wire ${ph >= 1 ? 'live' : ''}" d="M170 50 L${cx - 120} 50"/>`;
      const gap = (W - 40) / n, bw = Math.min(118, gap - 12);
      for (let i = 0; i < n; i++) { const x = 20 + i * gap + (gap - bw) / 2, xc = x + bw / 2, y = 170, on = ph >= 2;
        const work = Math.max(0, Math.min(6, ph - 2)), fill = ph >= 2 ? Math.min(1, (work + (ph >= 9 ? 6 : 0)) / 6) : 0;
        s += `<path class="adv-wire ${ph === 2 ? 'live' : ''}" d="M${cx} 82 C${cx} 130 ${xc} 120 ${xc} ${y}" style="opacity:${on ? 1 : .3}"/>`;
        if (ph === 2) s += `<circle class="adv-dot" r="6"><animateMotion dur=".7s" fill="freeze" path="M${cx} 82 C${cx} 130 ${xc} 120 ${xc} ${y}"/></circle>`;
        if (ph === 9) s += `<circle class="adv-dot acc" r="6"><animateMotion dur=".7s" fill="freeze" path="M${xc} ${y} C${xc} 120 ${cx} 130 ${cx} 82"/></circle>`;
        s += `<rect class="adv-box ${on ? (ph >= 9 ? 'on' : 'warm') : 'ghost'}" x="${x}" y="${y}" width="${bw}" height="62" rx="11"/><text class="adv-t" x="${xc}" y="${y + 24}" text-anchor="middle" style="font-weight:800">Worker ${i + 1}</text><text class="adv-s" x="${xc}" y="${y + 44}" text-anchor="middle" style="font-size:${bw < 100 ? 9 : 10}px">${TOPICS[i]}</text>`;
        // own context window
        s += `<text class="adv-s" x="${xc}" y="${y + 84}" text-anchor="middle" style="font-size:9.5px">own context</text><rect class="ma-ctx" x="${xc - 18}" y="${y + 92}" width="36" height="110" rx="5"/><rect class="ma-fill" x="${xc - 16}" y="${y + 200 - 106 * fill * .8}" width="32" height="${106 * fill * .8}" rx="3"/>`;
        s += `<text class="adv-s" x="${xc}" y="${y + 218}" text-anchor="middle" style="font-size:9.5px">${fill ? kfmt(Math.round(fill * 38000)) : '0'} tok</text>`;
        // search sparks
        if (ph >= 3 && ph <= 8) for (let k = 0; k < work; k++) s += `<text x="${xc + 26}" y="${y + 106 + k * 16}" style="font-size:11px">🔎</text>`;
      }
      if (ph >= 9) s += `<text class="adv-s" x="${cx}" y="128" text-anchor="middle" style="fill:var(--accent)">each returns a ~1k-token summary, not its 38k of raw notes</text>`;
      if (ph >= 11) s += `<g class="adv-pop"><rect class="adv-box on" x="${cx + 135}" y="18" width="${W - cx - 145}" height="64" rx="10"/><text class="adv-t" x="${cx + 145}" y="44">📄 Report: ${n} battery</text><text class="adv-t" x="${cx + 145}" y="62">types compared</text></g>`;
      api.svg(SVG(W, 420, s));
    };
    const stop = () => { clearInterval(t); t = null; const b = ov.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Run'; };
    const step = () => { st[key] = st[key] >= 11 ? 0 : st[key] + 1; draw(); api.refresh(); if (st[key] >= 11) { stop(); if (!auto) api.toast(`${st.nW} workers finished <b>in parallel</b>`); } };
    const ov = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="step">Step</button><label class="slider">workers <input type="range" min="2" max="5" value="${st.nW}" id="maN" style="width:80px"><b>${st.nW}</b></label>`, 'bottom');
    ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'run') { if (t) return stop(); if (st[key] >= 11) st[key] = 0; t = setInterval(step, 520); b.textContent = '⏸ Pause'; } else { stop(); step(); } };
    ov.oninput = e => { st.nW = +e.target.value; e.target.nextElementSibling.textContent = st.nW; st[key] = 0; stop(); draw(); api.refresh(); };
    api.onLeave(() => clearInterval(t));
    if (auto) { st[key] = 0; t = setInterval(() => { step(); if (st[key] >= 11) { clearInterval(t); setTimeout(() => { if (!api.stage.isConnected) return; st[key] = 0; t = setInterval(step, 520); }, 1500); } }, 520); }
    draw();
  }
  const orchPhase = p => p === 0 ? 'idle' : p === 1 ? 'plan' : p === 2 ? 'brief' : p < 9 ? 'work' : p < 11 ? 'merge' : 'done';
  const orchCode = st => { const p = orchPhase(st.p2 || 0); return code('Orchestrator–worker with the async SDK', ['client = anthropic.AsyncAnthropic()', '', 'async def worker(brief):', '    return await run_agent_loop(client, model="claude-sonnet-5-5",', '        system="You are a research sub-agent. Reply with a short summary + sources.",', '        task=brief, tools=[web_search, fetch_page])', '', 'plan = await make_plan(question)          # lead: list of subtasks', 'results = await asyncio.gather(*(worker(b) for b in plan))', 'report = await merge(question, results)   # lead: write the answer'], { idle: [], plan: [7], brief: [8], work: [2, 3, 4, 5], merge: [9], done: [9] }[p]); };

  // ---------- cost model (step 4, illustrative) ----------
  const costModel = (n, par) => { const p = par / 100, time = n === 1 ? 100 : 100 * (1 - p) + 100 * p / n + 4 * n, tok = n === 1 ? 200 : 200 + n * 70 + 30; return { time, tok }; };

  // ---------- failure modes (step 5) ----------
  const FAILS = [
    { k: 'dup', n: 'Duplicated work', fix: 'Give each worker a distinct scope',
      bad: [['W1', 'search: "best e-bike battery type"'], ['W2', 'search: "best e-bike battery type"'], ['W3', 'search: "e-bike battery comparison"']],
      good: [['W1', 'search: "LFP cycle life e-bike"'], ['W2', 'search: "sodium-ion energy density"'], ['W3', 'search: "NMC cost per kWh 2026"']],
      badOut: 'Three workers return nearly the same article. 3× the tokens, one third of the coverage.', goodOut: 'Three different angles covered, no overlap.' },
    { k: 'lost', n: 'Lost context', fix: 'Copy the user\'s constraints into every brief',
      bad: [['User → lead', '"Only use sources from 2025 or later."'], ['Lead → W2', '"Research sodium-ion batteries."'], ['W2 → lead', 'summary citing a 2019 blog post']],
      good: [['User → lead', '"Only use sources from 2025 or later."'], ['Lead → W2', '"Research sodium-ion. Sources from 2025+ only."'], ['W2 → lead', 'summary citing 2025–26 sources']],
      badOut: 'The constraint lived only in the lead\'s context. The worker never saw it.', goodOut: 'Constraints travel with the task.' },
    { k: 'cascade', n: 'Error cascade', fix: 'Add a checker that verifies against sources',
      bad: [['Researcher', 'misreads a table: "range 900 km" (really 90 km)'], ['Writer', '"With 900 km range, this battery leads the market…"'], ['Editor', 'polishes the prose; the error is now confident']],
      good: [['Researcher', 'misreads a table: "range 900 km" (really 90 km)'], ['Checker', 're-opens the source: "90 km". Sends it back.'], ['Writer', '"With about 90 km of range…"']],
      badOut: 'Each agent trusted the previous one. A small slip became the headline.', goodOut: 'Verification stops the error at the first hand-off.' },
  ];

  // ---------- hand-off fields (step 6) ----------
  const FIELDS = [
    ['obj', 'Objective', 'Find cycle life and cost of LFP e-bike batteries.', 'Wanders: writes a general history of batteries.'],
    ['fmt', 'Output format', 'Reply with ≤200 words: 3 bullet facts + source URLs.', 'Returns 3 pages of prose the lead can\'t merge.'],
    ['scope', 'Scope boundaries', 'Do not cover NMC or sodium-ion; other workers have those.', 'Overlaps with workers 1 and 3.'],
    ['cons', 'User constraints', 'Only sources from 2025 or later.', 'Cites a 2019 forum post.'],
    ['tools', 'Tools & sources', 'Use web_search, prefer manufacturer datasheets.', 'Answers from memory, no sources.'],
    ['budget', 'Effort budget', 'Use at most 8 searches.', 'Makes 60 searches for a simple fact.'],
  ];

  // ---------- single vs many (step 7) ----------
  const Q7 = [['indep', 'Subtasks are independent', 1], ['broad', 'Too much material for one context', 1], ['value', 'Answer is worth many more tokens', 1], ['coupled', 'Steps share state (one repo or doc)', -1], ['fast', 'Needs to be cheap and simple to debug', -1]];

  Course.register({
    id: 'multiagent',
    state: () => ({ r1: 0, nW: 4, p2: 0, p8: 0, pat: 'fan', n4: 4, par: 80, fail: 0, fixed: false, run5: 0, hf: { obj: true, fmt: false, scope: false, cons: false, tools: true, budget: false }, q7: { indep: true, broad: true, value: false, coupled: false, fast: false } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'When one agent isn\'t enough', tag: 'Story',
        body: `<p>Remember <a class="adv-a" href="#/agents">the agent loop</a>. Give one agent a broad research task and it works through subtopics <b>one after another</b>, and every search result piles into the <b>same context</b> until it is crowded and slow.</p>
               <p>Race it against a team where each subtopic gets its own agent and its own fresh context.</p>`,
        note: ['Illustrative race', 'Times and token counts are made up to show the shape. The key effect is real: parallel workers cut wall-clock time, and each one keeps a small, focused context.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            const r = st.r1, T = 4; let s = '';
            s += `<text class="adv-h" x="30" y="34">ONE AGENT · SEQUENTIAL</text><text class="adv-h" x="30" y="234">LEAD + 4 WORKERS · PARALLEL</text>`;
            // single lane
            for (let k = 0; k < T; k++) { const done = Math.max(0, Math.min(1, r / 25 - k)); s += `<rect class="adv-box" x="${30 + k * 130}" y="48" width="122" height="38" rx="8"/><rect x="${30 + k * 130}" y="48" width="${122 * done}" height="38" rx="8" style="fill:var(--on);opacity:.7"/><text class="adv-t" x="${91 + k * 130}" y="72" text-anchor="middle" style="font-size:11.5px">${TOPICS[k]}</text>`; }
            const ctx1 = Math.min(1, r / 100), hot = ctx1 > .7;
            s += `<text class="adv-s" x="30" y="114">shared context</text><rect class="ma-ctx" x="140" y="102" width="400" height="18" rx="5"/><rect class="ma-fill ${hot ? 'hot' : ''}" x="141" y="103" width="${398 * ctx1}" height="16" rx="4"/><text class="adv-s" x="548" y="115">${kfmt(Math.round(ctx1 * 160000))} tok</text>`;
            if (hot) s += `<text class="adv-s" x="140" y="140" style="fill:var(--bad)">crowded: old results compete with new ones for attention</text>`;
            s += `<text class="adv-b" x="640" y="74" text-anchor="end" style="fill:${r >= 100 ? 'var(--ink)' : 'var(--ink3)'}">${r >= 100 ? '⏱ 100 min' : Math.round(r) + ' min'}</text>`;
            // team lane
            for (let k = 0; k < T; k++) { const done = Math.min(1, r / 25), y = 248 + k * 34; s += `<rect class="adv-box" x="30" y="${y}" width="122" height="28" rx="7"/><rect x="30" y="${y}" width="${122 * done}" height="28" rx="7" style="fill:var(--accent);opacity:.75"/><text class="adv-t" x="91" y="${y + 18}" text-anchor="middle" style="font-size:11px">${TOPICS[k]}</text>
              <rect class="ma-ctx" x="160" y="${y + 8}" width="110" height="12" rx="4"/><rect class="ma-fill" x="161" y="${y + 9}" width="${108 * Math.min(1, r / 25) * .35}" height="10" rx="3"/><text class="adv-s" x="278" y="${y + 18}" style="font-size:9.5px">${kfmt(Math.round(Math.min(1, r / 25) * 40000))}</text>`; }
            const lead = r > 25 ? Math.min(1, (r - 25) / 8) : 0;
            s += `<rect class="ma-lead" x="360" y="268" width="150" height="76" rx="12"/><text class="adv-b" x="435" y="296" text-anchor="middle">Lead merges</text><text class="adv-s" x="435" y="318" text-anchor="middle">${lead ? Math.round(lead * 4) + ' / 4 summaries' : 'waiting'}</text><text class="adv-s" x="435" y="334" text-anchor="middle">context ${kfmt(Math.round(lead * 4000 + 3000))}</text>`;
            for (let k = 0; k < T; k++) s += `<path class="adv-wire ${lead > 0 ? 'live' : ''}" d="M310 ${262 + k * 34} C335 ${262 + k * 34} 335 306 360 306"/>`;
            s += `<text class="adv-b" x="640" y="312" text-anchor="end" style="fill:${r >= 33 ? 'var(--accent)' : 'var(--ink3)'}">${r >= 33 ? '⏱ 33 min' : Math.round(Math.min(r, 33)) + ' min'}</text>`;
            api.svg(SVG(680, 400, s));
          };
          const go = () => { clearInterval(t); st.r1 = 0; t = setInterval(() => { st.r1 += 1.5; draw(); if (st.r1 >= 100) { clearInterval(t); api.refresh(); api.toast('The team finished <b>3× sooner</b>, but used more tokens in total'); } }, 30); };
          const ov = api.overlay(`<button class="sbtn pri">▶ Race</button>`, 'bottom'); ov.onclick = go;
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: () => code('The two shapes', ['# one agent: subtopics in series, one growing context', 'for topic in topics:', '    notes += research(topic)         # context keeps growing', 'answer = write(notes)', '', '# a team: subtopics in parallel, separate contexts', 'summaries = await asyncio.gather(*(sub_agent(t) for t in topics))', 'answer = lead_write(summaries)       # lead sees only summaries'], [6, 7]),
        panel: st => ({ title: 'Race result (illustrative)', rows: [{ k: 'One agent · time', v: '100 min' }, { k: 'Team · time', v: '33 min', hl: true }, { k: 'One agent · peak context', v: '160k' }, { k: 'Team · peak context per agent', v: '≈40k', hl: true }, { k: 'Team · total tokens', v: 'higher' }], foot: 'Parallelism buys <b>speed and focus</b>. It costs <b>tokens</b>. More on that trade-off soon.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Orchestrator and workers', tag: 'Play',
        body: `<p>The most common design: a <b>lead</b> (orchestrator) plans the job, writes a <b>brief</b> for each subtask, and starts <b>worker</b> sub-agents in parallel. Each worker loops with its own tools and its own context, then returns a <b>condensed</b> answer. The lead merges them.</p>
               <p>Run it, or step through.</p>`,
        note: ['Real-world example', 'Anthropic described a research system built this way in 2025: a lead agent spawns parallel sub-agents that search independently, which helped most on broad questions with many independent directions.'],
        scene(api) { orchScene(api, 'p2', false); },
        code: st => orchCode(st),
        panel: st => ({ title: 'Run state', rows: [{ k: 'Phase', v: orchPhase(st.p2), hl: true }, { k: 'Workers', v: st.nW }, { k: 'Contexts', sub: '1 lead + workers', v: st.nW + 1 }, { k: 'Lead reads', sub: 'summaries only', v: '≈' + st.nW + 'k tok' }, { k: 'Workers read in total', v: '≈' + kfmt(st.nW * 38000) + ' tok' }], foot: 'Sub-agents act as <b>compression</b>: lots of reading goes in, a little distilled text comes out.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Pipeline, fan-out, critic', tag: 'Concept',
        body: `<p>Three shapes cover most multi-agent systems. A <b>pipeline</b> passes work along a line of specialists. A <b>fan-out</b> splits work across parallel workers and merges. A <b>critic loop</b> pairs a maker with a reviewer who sends drafts back until they pass.</p>
               <p>Switch patterns.</p>`,
        note: ['Not new', 'These are classic software patterns (assembly line, map-reduce, code review) with LLM calls in the boxes. Often each "agent" is just a model call with its own system prompt.'],
        scene(api) {
          const st = api.st;
          const node = (x, y, w, lab, sub, cls = '') => `<rect class="adv-box ${cls}" x="${x - w / 2}" y="${y - 30}" width="${w}" height="60" rx="12"/><text class="adv-b" x="${x}" y="${y - 2}" text-anchor="middle">${lab}</text><text class="adv-s" x="${x}" y="${y + 17}" text-anchor="middle">${sub}</text>`;
          const flow = (d, dur, begin = 0, cls = '') => `<path class="adv-wire live" d="${d}"/><circle class="adv-dot ${cls}" r="6"><animateMotion dur="${dur}s" begin="${-begin}s" repeatCount="indefinite" path="${d}"/></circle>`;
          const draw = () => {
            let s = '';
            if (st.pat === 'pipe') {
              s += flow('M175 200 L255 200', 1.2) + flow('M425 200 L505 200', 1.2, .6);
              s += node(100, 200, 150, 'Researcher', 'finds facts', 'warm') + node(340, 200, 170, 'Writer', 'drafts the text', 'warm') + node(580, 200, 150, 'Editor', 'polishes', 'on');
              s += `<text class="adv-t" x="340" y="300" text-anchor="middle">Each stage's output is the next stage's input.</text><text class="adv-s" x="340" y="322" text-anchor="middle">simple and testable · but slow (serial) and errors flow downstream</text>`;
            } else if (st.pat === 'fan') {
              s += node(340, 70, 190, 'Lead', 'splits & merges', '');
              [130, 340, 550].forEach((x, i) => { s += flow(`M340 100 C340 150 ${x} 150 ${x} 190`, 1.1, i * .2) + flow(`M${x} 250 C${x} 300 340 300 340 340`, 1.1, .6 + i * .2, 'acc') + node(x, 220, 150, 'Worker ' + (i + 1), 'own context', 'warm'); });
              s += node(340, 370, 190, 'Lead', 'combines results', 'on');
              s += `<text class="adv-s" x="340" y="430" text-anchor="middle">fast for broad, independent work · costs more tokens · merge step can conflict</text>`;
            } else {
              s += `<path class="adv-wire live" d="M235 170 C300 120 380 120 445 170"/><path class="adv-wire live" d="M445 230 C380 280 300 280 235 230" style="stroke:var(--on)"/>
                <circle class="adv-dot acc" r="6"><animateMotion dur="2.4s" repeatCount="indefinite" path="M235 170 C300 120 380 120 445 170 L445 230 C380 280 300 280 235 230 Z"/></circle>
                <text class="adv-s" x="340" y="118" text-anchor="middle">draft</text><text class="adv-s" x="340" y="296" text-anchor="middle" style="fill:#b06f00">feedback</text>`;
              s += node(160, 200, 150, 'Writer', 'makes a draft', 'warm') + node(520, 200, 150, 'Critic', 'checks a rubric', 'on');
              [['Round 1', 5], ['Round 2', 7], ['Round 3', 8.5]].forEach(([r, v], i) => s += `<text class="adv-s" x="190" y="${352 + i * 24}">${r}</text><rect class="ma-ctx" x="260" y="${341 + i * 24}" width="250" height="14" rx="4"/><rect x="261" y="${342 + i * 24}" width="${248 * v / 10}" height="12" rx="3" style="fill:${v > 8 ? 'var(--accent)' : 'var(--on)'}"/><text class="adv-s" x="520" y="${352 + i * 24}">${v}/10${v > 8 ? ' ✓ pass' : ''}</text>`);
              s += `<text class="adv-s" x="340" y="330" text-anchor="middle">rubric score per round (illustrative) · cap the rounds!</text>`;
            }
            api.svg(SVG(680, 450, s));
          };
          const ov = api.overlay([['pipe', 'Pipeline'], ['fan', 'Fan-out'], ['critic', 'Critic loop']].map(([k, n]) => `<button class="sbtn ${st.pat === k ? 'pri' : ''}" data-p="${k}">${n}</button>`).join(''), 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; st.pat = b.dataset.p; ov.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ pipe: code('Pipeline', ['facts = call(RESEARCHER_PROMPT, question)', 'draft = call(WRITER_PROMPT, facts)', 'final = call(EDITOR_PROMPT, draft)'], [0, 1, 2]),
          fan: code('Fan-out / merge', ['parts = call(LEAD_PROMPT, question)            # split', 'outs = await asyncio.gather(*(call(WORKER_PROMPT, p) for p in parts))', 'final = call(MERGE_PROMPT, outs)               # merge'], [1]),
          critic: code('Critic loop', ['draft = call(WRITER_PROMPT, task)', 'for round in range(3):                    # always cap rounds', '    review = call(CRITIC_PROMPT, draft)    # rubric + verdict', '    if review.passed:', '        break', '    draft = call(WRITER_PROMPT, task, feedback=review.notes)'], [1, 2, 3]) }[st.pat]),
        panel: st => ({ title: { pipe: 'Pipeline', fan: 'Fan-out', critic: 'Critic loop' }[st.pat], rows: { pipe: [{ k: 'Best for', v: 'fixed stages' }, { k: 'Speed', v: 'serial' }, { k: 'Risk', v: 'errors flow on', hl: true }], fan: [{ k: 'Best for', v: 'broad research' }, { k: 'Speed', v: 'parallel ✓' }, { k: 'Risk', v: 'token cost, overlap', hl: true }], critic: [{ k: 'Best for', v: 'quality bar' }, { k: 'Speed', v: 'rounds add up' }, { k: 'Risk', v: 'endless loops', hl: true }] }[st.pat], foot: 'Real systems mix them: a fan-out whose workers each run a small critic loop, for example.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Tokens vs time', tag: 'Play',
        body: `<p>Every worker re-reads its brief, explores, and writes a summary, so <b>tokens grow with the number of agents</b>. Wall-clock time falls, but only for the part that is truly <b>parallel</b>, and coordination adds overhead.</p>
               <p>Drag the sliders to find the sweet spot.</p>`,
        note: ['A real number', 'Anthropic reported that in its research system, agents used about <b>4×</b> the tokens of a chat, and multi-agent setups about <b>15×</b>. Worth it only when the task is valuable enough.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const X0 = 70, X1 = 630, Y0 = 330, Y1 = 60, xs = n => X0 + (X1 - X0) * (n - 1) / 7; let s = '';
            const ser = Array.from({ length: 8 }, (_, i) => costModel(i + 1, st.par)), tmax = 110, kmax = Math.max(...ser.map(o => o.tok)) * 1.1;
            for (let k = 0; k <= 4; k++) { const y = Y0 - (Y0 - Y1) * k / 4; s += `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" stroke="var(--line)"/><text class="adv-s" x="${X0 - 8}" y="${y + 4}" text-anchor="end" style="fill:#c77d00">${Math.round(tmax * k / 4)}</text><text class="adv-s" x="${X1 + 8}" y="${y + 4}" style="fill:var(--accent)">${kfmt(kmax * k / 4 * 1000)}</text>`; }
            s += `<text class="adv-s" x="${X0 - 8}" y="${Y1 - 16}" text-anchor="end" style="fill:#c77d00">minutes</text><text class="adv-s" x="${X1 + 8}" y="${Y1 - 16}" style="fill:var(--accent)">tokens</text>`;
            s += `<polyline fill="none" stroke="var(--on)" stroke-width="3.5" points="${ser.map((o, i) => `${xs(i + 1)},${Y0 - (Y0 - Y1) * o.time / tmax}`).join(' ')}"/>`;
            s += `<polyline fill="none" stroke="var(--accent)" stroke-width="3.5" points="${ser.map((o, i) => `${xs(i + 1)},${Y0 - (Y0 - Y1) * o.tok / kmax}`).join(' ')}"/>`;
            const best = ser.reduce((b, o, i) => o.time < ser[b].time ? i : b, 0);
            ser.forEach((o, i) => s += `<text class="adv-s" x="${xs(i + 1)}" y="${Y0 + 20}" text-anchor="middle" style="${i + 1 === st.n4 ? 'fill:var(--ink);font-weight:800' : ''}">${i + 1}</text>`);
            const c = ser[st.n4 - 1]; s += `<line x1="${xs(st.n4)}" x2="${xs(st.n4)}" y1="${Y1}" y2="${Y0}" stroke="var(--ink)" stroke-dasharray="4 4"/><circle cx="${xs(st.n4)}" cy="${Y0 - (Y0 - Y1) * c.time / tmax}" r="7" fill="var(--on)"/><circle cx="${xs(st.n4)}" cy="${Y0 - (Y0 - Y1) * c.tok / kmax}" r="7" fill="var(--accent)"/>`;
            s += `<text class="adv-s" x="${xs(best + 1)}" y="${Y0 - (Y0 - Y1) * ser[best].time / tmax + 22}" text-anchor="start" dx="10" style="fill:#c77d00">fastest</text>`;
            s += `<text class="adv-s" x="350" y="${Y0 + 40}" text-anchor="middle">number of agents (1 = single agent) · illustrative model</text>`;
            const cost = n => { const o = costModel(n, st.par), lead = n === 1 ? o.tok : 60, work = o.tok - lead; return (lead * 1000 * (n === 1 ? PRICE['claude-sonnet-5-5'][0] : PRICE['claude-opus-5-5'][0]) + work * 1000 * PRICE['claude-sonnet-5-5'][0]) / 1e6; };
            s += `<text class="adv-b" x="70" y="410">${st.n4} agent${st.n4 > 1 ? 's' : ''}: ${Math.round(c.time)} min · ${kfmt(c.tok * 1000)} tokens · ≈ ${money(cost(st.n4))} input per task</text>`;
            api.svg(SVG(690, 430, s));
          };
          const ov = api.overlay(`<label class="slider">agents <input type="range" min="1" max="8" value="${st.n4}" data-k="n4" style="width:100px"><b>${st.n4}</b></label><label class="slider">parallel share <input type="range" min="0" max="100" step="5" value="${st.par}" data-k="par" style="width:100px"><b>${st.par}%</b></label>`, 'bottom');
          ov.oninput = e => { const k = e.target.dataset.k; st[k] = +e.target.value; e.target.nextElementSibling.textContent = st[k] + (k === 'par' ? '%' : ''); draw(); api.refresh(); };
          draw();
        },
        code: st => { const c = costModel(st.n4, st.par); return code('The back-of-envelope model', ['p = ' + (st.par / 100).toFixed(2) + '                     # share of work that can run in parallel', 'n = ' + st.n4, 'time   = T * (1 - p) + T * p / n + overhead * n', 'tokens = base + n * per_worker + merge', '', `# → ${Math.round(c.time)} min, ${kfmt(c.tok * 1000)} tokens`, '# lead on claude-opus-5-5 ($4/M in), workers on claude-sonnet-5-5 ($2/M in)'], [2, 3]); },
        panel: st => { const one = costModel(1, st.par), c = costModel(st.n4, st.par); return { title: 'Compared with one agent', rows: [{ k: 'Time', v: Math.round(c.time / one.time * 100) + '%', hl: true }, { k: 'Tokens', v: (c.tok / one.tok).toFixed(1) + '×', hl: true }, { k: 'Parallel share', v: st.par + '%' }], foot: st.par < 40 ? 'Mostly serial work: extra agents mainly add cost. This is <b>Amdahl\'s law</b>.' : 'Past the sweet spot, coordination overhead eats the gains.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'How teams of agents fail', tag: 'Play',
        body: `<p>Multi-agent bugs look like bad teamwork. Workers <b>duplicate</b> each other. Context gets <b>lost in hand-offs</b>, because a worker only knows what its brief says. And one agent's mistake <b>cascades</b> as the next agent builds on it.</p>
               <p>Pick a failure, run it, then apply the fix.</p>`,
        note: ['Illustrative runs', 'The scenarios are scripted to show each failure clearly. In real systems you find them by reading <b>traces</b> of every agent\'s messages, which is the topic of the next lesson.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            const F = FAILS[st.fail], rows = st.fixed ? F.good : F.bad, r = st.run5; let s = `<text class="adv-h" x="30" y="34">${esc(F.n.toUpperCase())} · ${st.fixed ? 'WITH FIX' : 'NO FIX'}</text>`;
            rows.forEach(([who, what], i) => { const y = 54 + i * 82, on = r > i, bad = !st.fixed && (F.k === 'dup' ? i < 2 : F.k === 'lost' ? i > 0 : true);
              s += `<g style="opacity:${on ? 1 : .25};transition:opacity .3s"><rect class="adv-box ${on ? (bad ? 'bad' : 'on') : ''}" x="30" y="${y}" width="140" height="58" rx="10"/><text class="adv-b" x="100" y="${y + 34}" text-anchor="middle" style="font-size:13.5px">${esc(who)}</text>
                <rect class="adv-box" x="190" y="${y}" width="460" height="58" rx="10" style="fill:var(--panel2)"/>${wrap(what, 54).map((l, k, a) => `<text class="adv-t" x="206" y="${y + 33 + (k - (a.length - 1) / 2) * 16}">${esc(l)}</text>`).join('')}</g>`;
              if (i < 2) s += `<path class="adv-wire ${r > i + 1 ? (bad ? 'bad' : 'live') : ''}" d="M100 ${y + 58} L100 ${y + 82}"/>`; });
            if (r >= 3) s += `<g class="adv-pop"><rect class="adv-box ${st.fixed ? 'on' : 'bad'}" x="30" y="306" width="620" height="54" rx="12"/>${wrap(st.fixed ? F.goodOut : F.badOut, 80).map((l, k) => `<text class="adv-t" x="48" y="${330 + k * 17}" style="font-weight:700">${st.fixed ? '✓ ' : '✕ '}${k ? '' : ''}${esc(l)}</text>`).join('')}</g>`;
            s += `<text class="adv-s" x="30" y="392">fix: ${esc(F.fix)}</text>`;
            api.svg(SVG(680, 410, s));
          };
          const run = () => { clearInterval(t); st.run5 = 0; draw(); t = setInterval(() => { st.run5++; draw(); if (st.run5 >= 3) { clearInterval(t); api.refresh(); } }, 600); };
          const ov = api.overlay(FAILS.map((f, i) => `<button class="sbtn ${st.fail === i ? 'pri' : ''}" data-f="${i}">${f.n}</button>`).join('') + `<button class="sbtn" data-f="fix">${st.fixed ? '✓ Fix on' : '🔧 Apply fix'}</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return;
            if (b.dataset.f === 'fix') { st.fixed = !st.fixed; b.textContent = st.fixed ? '✓ Fix on' : '🔧 Apply fix'; b.classList.toggle('pri', st.fixed); }
            else { st.fail = +b.dataset.f; ov.querySelectorAll('[data-f]').forEach(x => x.dataset.f !== 'fix' && x.classList.toggle('pri', x === b)); }
            run(); api.refresh(); };
          api.onLeave(() => clearInterval(t));
          run();
        },
        code: st => ({ dup: code('Distinct scopes in the plan', ['plan = [', '    {"worker": 1, "scope": "LFP: cycle life, safety"},', '    {"worker": 2, "scope": "sodium-ion: energy density, maturity"},', '    {"worker": 3, "scope": "NMC: cost per kWh, supply"},', ']   # no two workers share a scope'], st.fixed ? [1, 2, 3] : []),
          lost: code('Constraints travel with the brief', ['def brief(subtask, user_constraints):', '    return (f"Task: {subtask}\\n"', '            f"Constraints from the user: {user_constraints}\\n"', '            "Return 3 bullet facts with source URLs.")'], st.fixed ? [2] : []),
          cascade: code('Verify before passing on', ['facts = researcher(question)', 'for f in facts:', '    if not checker_confirms(f, open_source(f.url)):   # independent check', '        f = researcher.retry(f, note="re-check this number")', 'draft = writer(facts)'], st.fixed ? [2, 3] : []) }[FAILS[st.fail].k]),
        panel: st => ({ title: 'Failure modes', rows: FAILS.map((f, i) => ({ k: f.n, v: i === st.fail ? (st.fixed ? 'fixed' : 'happening') : '–', hl: i === st.fail })), foot: 'Most fixes are about <b>what goes into each hand-off</b>. That is the deep dive next.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Writing the hand-off', tag: 'Deep dive',
        body: `<p>A worker starts with <b>nothing</b> but its brief. A vague brief like "research LFP" leaves it guessing. A good brief states the <b>objective</b>, the <b>output format</b>, the <b>boundaries</b>, the user's <b>constraints</b>, which <b>tools</b> to use, and an <b>effort budget</b>.</p>
               <p>Tick fields and watch the worker's behaviour change.</p>`,
        note: ['Scale effort to the task', 'A simple fact needs one worker and a few tool calls; a broad comparison may need several workers with more each. Writing that guidance into the lead\'s prompt stops it over-spawning.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const miss = FIELDS.filter(f => !st.hf[f[0]]), n = FIELDS.length - miss.length;
            api.svg(`<div class="adv-html"><div class="ma-chk">${FIELDS.map(([k, n2, ex]) => `<label class="${st.hf[k] ? 'on' : ''}"><input type="checkbox" data-k="${k}" ${st.hf[k] ? 'checked' : ''}><span><b>${n2}</b><br><span style="color:var(--ink2);font-size:11.5px">${esc(ex)}</span></span></label>`).join('')}</div>
              <div class="adv-card ma-out" style="flex:1;overflow:auto"><h5>Worker 2's run <span class="adv-tag ill">illustrative</span> · brief quality ${n}/6</h5>${miss.length ? miss.map(f => `<div class="bad">✕ <b>No ${f[1].toLowerCase()}:</b> ${esc(f[3])}</div>`).join('') : ''}${n === 6 ? '<div class="ok">✓ Focused run: 6 searches, 180-word summary with 3 recent sources, no overlap. The lead merges it in one pass.</div>' : `<div class="ok">✓ ${n} of 6 fields given.</div>`}</div></div>`);
          };
          api.stage.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; st.hf[k] = e.target.checked; draw(); api.refresh(); if (FIELDS.every(f => st.hf[f[0]])) api.toast('A brief a stranger could follow: <b>that\'s</b> the bar'); });
          const ov = api.overlay(`<button class="sbtn" data-a="all">Tick all</button><button class="sbtn" data-a="none">Vague brief</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; FIELDS.forEach(f => st.hf[f[0]] = b.dataset.a === 'all'); if (b.dataset.a === 'none') st.hf.obj = true; draw(); api.refresh(); };
          draw();
        },
        code: st => { const on = FIELDS.filter(f => st.hf[f[0]]); return code('The brief the lead sends', ['brief = """', ...(on.length ? on.map(f => `${f[1]}: ${f[2]}`) : ['Research LFP.']), '"""', 'result = await worker(brief)'], on.map((_, i) => i + 1)); },
        panel: st => ({ title: 'Brief checklist', rows: FIELDS.map(f => ({ k: f[1], v: st.hf[f[0]] ? '✓' : 'missing', hl: !st.hf[f[0]] })), foot: 'Test: could a smart contractor with <b>no other context</b> do the job from this text alone?' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'When one agent with good tools wins', tag: 'Big idea',
        body: `<p>Many agents are not automatically better. Tasks with <b>tightly coupled</b> steps (editing one codebase, writing one coherent document) suffer when split, because every hand-off loses context. Often <b>one agent with good tools</b> and sub-agents only for side searches is the best design.</p>
               <p>Flip the questions and watch the scale.</p>`,
        note: ['Start simple', 'Same ladder as before: single call → workflow → one agent → many agents. Climb only when evals show the simpler design falls short.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const sc = Q7.reduce((a, [k, , w]) => a + (st.q7[k] ? w : 0), 0) - .5, ang = Math.max(-14, Math.min(14, sc * 6)); let s = '';
            Q7.forEach(([k, q, w], i) => { const y = 40 + i * 50, on = st.q7[k];
              s += `<g data-id="${k}"><rect class="adv-box ${on ? (w > 0 ? 'on' : 'warm') : ''}" x="20" y="${y}" width="282" height="40" rx="10"/><text class="adv-t" x="32" y="${y + 25}" style="font-size:11.5px">${esc(q)}</text><text class="adv-s" x="292" y="${y + 25}" text-anchor="end" style="font-weight:800;fill:${on ? 'var(--ink)' : 'var(--ink3)'}">${on ? 'YES' : 'NO'}</text></g>`; });
            const cx = 495, cy = 150;
            s += `<path d="M${cx - 30} 330 L${cx + 30} 330 L${cx} ${cy}" fill="var(--panel2)" stroke="var(--ink3)" stroke-width="2"/>`;
            s += `<g style="transform:rotate(${ang}deg);transform-origin:${cx}px ${cy}px;transition:transform .6s cubic-bezier(.3,1.6,.5,1)">
              <line x1="${cx - 130}" x2="${cx + 130}" y1="${cy}" y2="${cy}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
              <g style="transform:rotate(${-ang}deg);transform-origin:${cx - 130}px ${cy}px;transition:transform .6s"><line x1="${cx - 130}" x2="${cx - 130}" y1="${cy}" y2="${cy + 60}" stroke="var(--ink3)" stroke-width="2"/><path class="ma-pan" d="M${cx - 185} ${cy + 60} L${cx - 75} ${cy + 60} L${cx - 95} ${cy + 90} L${cx - 165} ${cy + 90} Z"/><text x="${cx - 130}" y="${cy + 84}" text-anchor="middle" style="font-size:22px">🤖</text><text class="adv-s" x="${cx - 130}" y="${cy + 112}" text-anchor="middle">one agent + tools</text></g>
              <g style="transform:rotate(${-ang}deg);transform-origin:${cx + 130}px ${cy}px;transition:transform .6s"><line x1="${cx + 130}" x2="${cx + 130}" y1="${cy}" y2="${cy + 60}" stroke="var(--ink3)" stroke-width="2"/><path class="ma-pan" d="M${cx + 75} ${cy + 60} L${cx + 185} ${cy + 60} L${cx + 165} ${cy + 90} L${cx + 95} ${cy + 90} Z"/><text x="${cx + 130}" y="${cy + 84}" text-anchor="middle" style="font-size:20px">🤖🤖🤖</text><text class="adv-s" x="${cx + 130}" y="${cy + 112}" text-anchor="middle">multi-agent</text></g></g>`;
            s += `<text class="adv-b" x="${cx}" y="380" text-anchor="middle" style="fill:${sc > 0 ? PURPLE : 'var(--accent)'}">${sc > 0 ? '→ Multi-agent fan-out fits' : '→ One agent with good tools'}</text>`;
            api.svg(SVG(690, 410, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.q7[g.dataset.id] = !st.q7[g.dataset.id]; draw(); api.refresh(); });
          const ov = api.overlay(`<button class="sbtn" data-x="research">Example: broad market research</button><button class="sbtn" data-x="code">Example: fix a bug in one repo</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; st.q7 = b.dataset.x === 'research' ? { indep: true, broad: true, value: true, coupled: false, fast: false } : { indep: false, broad: false, value: false, coupled: true, fast: true }; draw(); api.refresh(); };
          draw();
        },
        code: st => { const multi = Q7.reduce((a, [k, , w]) => a + (st.q7[k] ? w : 0), 0) - .5 > 0; return multi ? code('Fan-out it is', ['plan = await make_plan(question)', 'results = await asyncio.gather(*(worker(b) for b in plan))', 'report = await merge(question, results)'], [1]) : code('One agent, a strong tool belt', ['tools = [read_file, edit_file, run_tests, grep, web_search]', 'run_agent_loop(client, model="claude-opus-5-5", tools=tools,', '    task="Fix the failing login test")', '# optional: spawn a sub-agent only for a big side search'], [0, 1]); },
        panel: st => ({ title: 'Signals', rows: Q7.map(([k, q, w]) => ({ k: q, v: st.q7[k] ? (w > 0 ? '→ many' : '→ one') : '–', hl: st.q7[k] })), foot: 'Coding agents usually keep <b>one</b> main agent: the code is shared state, and splitting it causes conflicting edits.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Multi-agent systems trade <b>tokens</b> for <b>speed and focus</b>. Orchestrator–worker fan-out shines on broad, independent work. Most failures happen in <b>hand-offs</b>, so write briefs a stranger could follow, and prefer one agent with good tools when the work is tightly coupled.</p>
               <p>Next: watching all of this in production.</p>`,
        quiz: [
          { q: 'Why does each worker return a short summary instead of all its notes?', o: ['The API forbids long replies', 'To keep the lead\'s context small and focused', 'Summaries are more accurate than notes', 'To use more tokens'], a: 1, why: 'Sub-agents compress lots of reading into a little text, so the lead isn\'t flooded.' },
          { q: 'A worker cited a 2019 source although the user asked for 2025+. Most likely cause?', o: ['The model is too small', 'The constraint was never put in its brief', 'Too many workers', 'The cache expired'], a: 1, why: 'A worker only knows its brief. Constraints must be passed along explicitly.' },
          { q: 'Which task suits ONE agent with good tools best?', o: ['Survey 20 competitors\' pricing pages', 'Fix a bug that spans three files in one repo', 'Summarise 50 independent articles', 'Compare five unrelated products'], a: 1, why: 'Tightly coupled work on shared state suffers from being split across agents.' },
        ],
        scene(api) { orchScene(api, 'p8', true); },
        code: st => orchCode({ p2: st.p8 }),
        panel: () => ({ title: 'You learned', rows: [{ k: 'Main pattern', v: 'orchestrator → workers' }, { k: 'Shapes', v: 'pipeline · fan-out · critic' }, { k: 'Trade-off', v: 'tokens for time' }, { k: 'Failures', v: 'dupes · lost context · cascades' }, { k: 'Fix', v: 'better hand-offs' }, { k: 'Default', v: 'one agent, good tools' }] }),
      },
    ],
  });
})();
