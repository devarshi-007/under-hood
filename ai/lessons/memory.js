// Lesson · Long Context & Agent Memory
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
  const { esc, code, SVG, css, wrap, PRICE, money, kfmt, rng } = window.AIADV;
  css('mem-css', `
    .mem-chat{flex:1;overflow:auto;display:flex;flex-direction:column;gap:6px;padding-right:4px}
    .mem-m{border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--panel);line-height:1.4;animation:advpop .3s;max-width:92%}
    .mem-m.u{align-self:flex-end;background:var(--accent-soft);border-color:color-mix(in srgb,var(--accent) 40%,transparent)}
    .mem-m.sys{align-self:center;font:700 10.5px var(--mono);letter-spacing:.06em;color:var(--ink2);background:var(--panel2);text-transform:uppercase}
    .mem-m small{display:block;font:700 9.5px var(--mono);color:var(--ink2);letter-spacing:.06em;text-transform:uppercase}
    .mem-st div{font:12px/1.4 var(--mono);padding:5px 8px;border-radius:7px;border:1px solid var(--line);margin-bottom:5px;background:var(--panel2);display:flex;gap:6px;align-items:center;transition:all .3s}
    .mem-st div.new{animation:mempop .6s;border-color:var(--on);background:var(--on-soft)}
    .mem-st div.hit{border-color:var(--accent);background:var(--accent-soft);box-shadow:inset 3px 0 var(--accent)}
    .mem-st div.dead{opacity:.45;text-decoration:line-through}
    .mem-st b{margin-left:auto;font-size:11px;color:var(--accent)}
    .mem-k{font:700 9px var(--mono);padding:1px 5px;border-radius:4px;color:#fff;text-transform:uppercase}
    .mem-k.sem{background:#5b6ee1} .mem-k.epi{background:#e08a00}
    @keyframes mempop{0%{transform:scale(.85);opacity:0}60%{transform:scale(1.04)}}
    .mem-btns{display:flex;flex-wrap:wrap;gap:5px}
    .mem-btns .sbtn{font-size:12.5px;padding:6px 10px}
    .mem-tbl{width:100%;border-collapse:collapse;font-size:12.5px}
    .mem-tbl td{padding:6px 8px;border-bottom:1px solid var(--line)} .mem-tbl tr{transition:opacity .3s}
    .mem-tbl tr.off td{opacity:.4} .mem-tbl tr.off td:first-child{text-decoration:line-through}
    .mem-pill{font:700 10px var(--mono);padding:2px 7px;border-radius:6px;white-space:nowrap}
    .mem-pill.keep{background:var(--accent-soft);color:var(--accent-ink)} .mem-pill.gone{background:color-mix(in srgb,var(--bad) 16%,var(--panel));color:var(--bad)}
    :root[data-theme=dark] .mem-pill.keep{color:var(--accent)}
  `);

  // ---------- step 1: what fits ----------
  const THINGS = [['✉️ An email', 300], ['📄 A 30-page report', 15000], ['📕 A novel', 120000], ['🗂 A mid-size codebase', 800000], ['🏛 A large monorepo', 5000000]];
  const tokPos = v => Math.log10(v / 100) / 4.7; // 100..5M

  // ---------- step 2: needle grid (illustrative) ----------
  const LENS = ['8k', '32k', '128k', '512k', '1M'], DEPTHS = [0, 10, 25, 40, 50, 60, 75, 90, 100];
  const recall = (hard, li, di) => { const mid = 1 - Math.abs(DEPTHS[di] - 50) / 50; const v = hard ? 0.97 - li * .07 - mid * (0.08 + li * .07) : 0.995 - li * .006 - mid * li * .012; return Math.max(.3, Math.min(.999, v)); };

  // ---------- step 5: an agent with a memory store ----------
  const SYN = { dinner: ['food', 'eat', 'diet', 'restaurant', 'city'], eat: ['food', 'diet'], name: ['name', 'called'], trip: ['trip', 'travel', 'city'], where: ['trip', 'city', 'travel'], going: ['trip', 'city'], afford: ['budget'], spend: ['budget'], hotel: ['budget', 'trip', 'city'] };
  const STOP = new Set('i im i\'m a an the is my me to in of about can you for what and do on it at be'.split(' '));
  const toks = s => s.toLowerCase().replace(/[^a-z€0-9' ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
  const bag = s => { const out = new Set(); toks(s).forEach(w => { out.add(w); (SYN[w] || []).forEach(x => out.add(x)); }); return out; };
  const score = (q, m) => { const a = bag(q), b = new Set([...bag(m.text), ...m.tags]); let n = 0; a.forEach(w => b.has(w) && n++); return n / Math.sqrt(a.size * b.size || 1); };
  const MSGS = [
    { u: 'Hi, I\'m Ana.', write: { key: 'name', kind: 'sem', text: 'User\'s name is Ana', tags: ['name', 'called'] }, a: 'Nice to meet you, Ana!' },
    { u: 'I\'m vegetarian.', write: { key: 'diet', kind: 'sem', text: 'User is vegetarian', tags: ['food', 'diet', 'eat'] }, a: 'Noted. I\'ll keep that in mind.' },
    { u: 'I\'m planning a trip to Lisbon in May.', write: { key: 'trip', kind: 'epi', text: 'Dec 5: planning a trip to Lisbon in May', tags: ['trip', 'travel', 'city', 'lisbon'] }, a: 'Lovely! May is a great time for Lisbon.' },
    { u: 'My budget is about €800.', write: { key: 'budget', kind: 'sem', text: 'Trip budget is about €800', tags: ['budget', 'trip'] }, a: 'Got it, around €800.' },
    { u: 'Actually, I moved the trip to Porto.', write: { key: 'trip', kind: 'epi', text: 'Dec 5: trip moved from Lisbon to Porto', tags: ['trip', 'travel', 'city', 'porto'] }, a: 'Updated: Porto it is.' },
    { u: 'Can you suggest a dinner place?', q: true },
    { u: 'What\'s my name?', q: true },
    { u: 'Can I afford a nice hotel?', q: true },
  ];
  const answer = (q, hits) => { const has = k => hits.find(h => h.key === k), city = has('trip') ? (/Porto/.test(has('trip').text) ? 'Porto' : 'Lisbon') : null;
    if (/dinner/.test(q)) return has('diet') ? `Since you're vegetarian${city ? ` and heading to ${city}` : ''}, look for a vegetarian tasca near the old town${city ? '' : ' wherever you are'}.` : 'Sure! What kind of food do you like, and which city are you in?';
    if (/name/.test(q)) return has('name') ? 'You\'re Ana.' : 'I don\'t think you\'ve told me your name.';
    if (/hotel/.test(q)) return has('budget') ? `With about €800${city ? ` for ${city}` : ''}, a mid-range hotel for a few nights fits if you skip the luxury suites.` : 'That depends on your budget. What are you hoping to spend?';
    return 'Okay.'; };

  // ---------- step 6: strategies over a long chat ----------
  const TURNS = 24, CAP = 100;
  function ctxPlan(strat, n) { // returns blocks in context after n turns: {t:'turn'|'sum'|'file'|'hit', i, w}
    const sizes = Array.from({ length: n }, (_, i) => 6 + ((i * 7) % 5)), out = [];
    if (strat === 'none') { let tot = 0, keep = []; for (let i = n - 1; i >= 0; i--) { if (tot + sizes[i] > CAP) break; tot += sizes[i]; keep.unshift(i); } keep.forEach(i => out.push({ t: 'turn', i, w: sizes[i] })); return out; }
    if (strat === 'compact') { let tot = 0, start = 0, sum = 0; for (let i = 0; i < n; i++) { tot += sizes[i]; if (tot > CAP * .8) { sum = 10; start = i + 1; tot = sum; } } if (sum) out.push({ t: 'sum', w: sum }); for (let i = start; i < n; i++) out.push({ t: 'turn', i, w: sizes[i] }); return out; }
    if (strat === 'file') { out.push({ t: 'file', w: 8 }); let tot = 8, keep = []; for (let i = n - 1; i >= 0; i--) { if (tot + sizes[i] > CAP) break; tot += sizes[i]; keep.unshift(i); } keep.forEach(i => out.push({ t: 'turn', i, w: sizes[i] })); return out; }
    const recent = []; for (let i = Math.max(0, n - 4); i < n; i++) recent.push(i); if (n > 4) { out.push({ t: 'hit', i: 3, w: sizes[3] }); out.push({ t: 'hit', i: 1, w: sizes[1] }); } recent.forEach(i => out.push({ t: 'turn', i, w: sizes[i] })); return out;
  }
  const FACT_TURN = 3;
  const keepsFact = (strat, n) => { const p = ctxPlan(strat, n); return p.some(b => (b.t === 'turn' || b.t === 'hit') && b.i === FACT_TURN) || p.some(b => b.t === 'sum' || b.t === 'file'); };
  const STRATS = [['none', 'Just truncate'], ['compact', 'Compaction'], ['file', 'Memory file'], ['rag', 'Retrieval']];

  // ---------- step 7: forgetting ----------
  const MEMS = [
    { t: 'Lives in Berlin', d: '2024-03', months: 33, conflict: 'home' },
    { t: 'Moved to Lisbon', d: '2026-09', months: 3, conflict: 'home', newest: true },
    { t: 'Prefers short answers', d: '2025-01', months: 23 },
    { t: 'Working on project Falcon', d: '2025-02', months: 22 },
    { t: 'Card number ends 4242, exp 08/28', d: '2026-05', months: 7, pay: true },
    { t: 'Friend Sam is going through a divorce', d: '2026-10', months: 2, third: true },
    { t: 'Uses PostgreSQL at work', d: '2026-11', months: 1 },
  ];
  const memFate = (m, P) => P.wiped ? 'erased by user' : (P.pay && m.pay) ? 'never stored' : (P.third && m.third) ? 'never stored' : (P.conflict && m.conflict && !m.newest) ? 'superseded' : (P.ttl < 36 && m.months > P.ttl) ? 'expired' : null;

  Course.register({
    id: 'memory',
    state: () => ({ tok: 120000, s2hard: false, cell: [3, 4], run2: null, ctx3: 200000, q3: 50, m3: 'claude-sonnet-5-5', cache3: true, kind4: -1, chat: [], store: [], used: [], memOn: true, hits: [], strat: 'compact', n6: TURNS, P: { conflict: true, ttl: 36, pay: true, third: false, wiped: false } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'How much is a million tokens?', tag: 'Concept',
        body: `<p>The <b>context window</b> is everything the model can read in one request: system prompt, history, documents, tool results. Current Claude models take up to <b>1 million tokens</b>.</p>
               <p>Drag the slider or pick something to load and see what fits. One token is roughly ¾ of an English word.</p>`,
        note: ['Rough rules', '1 token ≈ 4 characters ≈ 0.75 English words. A typical novel is about 90,000 words, so roughly 120,000 tokens. Code tends to use more tokens per line than prose.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const v = st.tok, fill = Math.min(1, v / 1e6), over = v > 1e6, cells = 100, lit = Math.round(fill * cells); let s = '';
            s += `<text class="adv-h" x="40" y="36">CONTEXT WINDOW · 1,000,000 TOKENS · EACH SQUARE = 10,000</text>`;
            for (let i = 0; i < cells; i++) { const x = 40 + (i % 20) * 30, y = 50 + Math.floor(i / 20) * 30, on = i < lit;
              s += `<rect x="${x}" y="${y}" width="26" height="26" rx="5" style="fill:${on ? (over ? 'var(--bad)' : i < lit - 1 || fill * cells % 1 === 0 ? 'var(--accent)' : 'color-mix(in srgb,var(--accent) 55%,var(--panel))') : 'var(--panel2)'};stroke:var(--line);transition:fill .25s;transition-delay:${i * 4}ms"/>`; }
            if (over) s += `<text class="adv-b adv-pop" x="340" y="226" text-anchor="middle" style="fill:var(--bad);font-size:17px">✕ ${kfmt(v)} tokens: ${(v / 1e6).toFixed(1)}× too big. Needs retrieval or splitting.</text>`;
            const words = Math.round(v * .75);
            [['words', words.toLocaleString('en-US')], ['pages (500 words)', Math.round(words / 500).toLocaleString('en-US')], ['novels', (v / 120000).toFixed(v < 120000 ? 2 : 1)], ['lines of code (≈10 tok)', Math.round(v / 10).toLocaleString('en-US')]].forEach(([k, val], i) => {
              const x = 40 + i * 152; s += `<rect class="adv-box" x="${x}" y="250" width="140" height="62" rx="10"/><text class="adv-b" x="${x + 70}" y="278" text-anchor="middle" style="font-size:17px">${val}</text><text class="adv-s" x="${x + 70}" y="298" text-anchor="middle" style="font-size:10px">${k}</text>`; });
            THINGS.forEach(([n, t], i) => { const x = 40 + tokPos(t) * 600; s += `<g data-id="t${i}"><line x1="${x}" x2="${x}" y1="340" y2="352" stroke="var(--ink3)"/><text class="adv-s" x="${x}" y="${i % 2 ? 386 : 370}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}" style="fill:var(--ink);cursor:pointer">${n}</text></g>`; });
            s += `<line x1="40" x2="640" y1="346" y2="346" stroke="var(--line)" stroke-width="3"/><line x1="${40 + tokPos(1e6) * 600}" x2="${40 + tokPos(1e6) * 600}" y1="332" y2="360" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 3"/><text class="adv-s" x="${40 + tokPos(1e6) * 600}" y="326" text-anchor="middle" style="fill:var(--bad)">1M limit</text>
              <circle class="adv-dot" cx="${40 + tokPos(v) * 600}" cy="346" r="8"/>`;
            api.svg(SVG(680, 400, s));
          };
          const ov = api.overlay(`<label class="slider">tokens <input type="range" min="0" max="1000" value="${Math.round(tokPos(st.tok) * 1000)}" id="memT" style="width:220px"><b>${kfmt(st.tok)}</b></label>`, 'bottom');
          const set = v => { st.tok = v; ov.querySelector('#memT').value = Math.round(tokPos(v) * 1000); ov.querySelector('b').textContent = kfmt(v); draw(); api.refresh(); };
          ov.oninput = e => { const v = Math.max(100, 100 * Math.pow(10, +e.target.value / 1000 * 4.7)); set(Math.round(v / (v > 1e5 ? 1e4 : 1e2)) * (v > 1e5 ? 1e4 : 1e2)); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { set(THINGS[+g.dataset.id.slice(1)][1]); if (st.tok > 1e6) api.toast('A big monorepo does <b>not</b> fit, even in 1M'); } });
          draw();
        },
        code: st => code('Count before you send', ['import anthropic', 'client = anthropic.Anthropic()', '', 'count = client.messages.count_tokens(', '    model="claude-opus-5-5",', '    messages=[{"role": "user", "content": big_document}],', ')', `print(count.input_tokens)        # ${st.tok.toLocaleString('en-US')}`, `# fits in 1M window: ${st.tok <= 1e6 ? 'yes' : 'NO'}`], [7, 8]),
        panel: st => ({ title: 'Window use', rows: [{ k: 'Tokens', v: st.tok.toLocaleString('en-US'), hl: true }, { k: 'Share of 1M window', v: (st.tok / 1e4).toFixed(st.tok < 1e4 ? 2 : 0) + '%' }, { k: 'Room left for the answer', v: st.tok > 1e6 ? 'none' : kfmt(1e6 - st.tok) }], foot: 'The window holds input <b>and</b> output. A huge prompt leaves less room for thinking and answering.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Lost in the middle', tag: 'Play',
        body: `<p>Fitting is not the same as <b>using well</b>. In a "needle in a haystack" test you hide one fact at some depth in a long document and ask for it. Research in 2023 found models recalled facts at the <b>start and end</b> best and missed more in the <b>middle</b>.</p>
               <p>Click a cell to run a test. Switch to a harder task.</p>`,
        note: ['Illustrative pattern', 'These numbers are made up to show the shape found by "Lost in the Middle" (Liu et al., 2023). Newer models ace simple needle tests, but tasks that combine many scattered facts still get harder as context grows.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            const [li, di] = st.cell; let s = `<text class="adv-h" x="90" y="30">RECALL % · ILLUSTRATIVE</text>`;
            LENS.forEach((l, i) => s += `<text class="adv-s" x="${118 + i * 62}" y="52" text-anchor="middle">${l}</text>`);
            DEPTHS.forEach((d, j) => { s += `<text class="adv-s" x="80" y="${78 + j * 34}" text-anchor="end">${d}%</text>`;
              LENS.forEach((_, i) => { const v = recall(st.s2hard, i, j), c = v > .95 ? 'var(--accent)' : v > .85 ? 'color-mix(in srgb,var(--accent) 50%,var(--on))' : v > .7 ? 'var(--on)' : 'var(--bad)', sel = li === i && di === j;
                s += `<g data-id="c${i}_${j}"><rect x="${90 + i * 62}" y="${60 + j * 34}" width="56" height="28" rx="6" style="fill:${c};opacity:${.35 + v * .65}" stroke="${sel ? 'var(--ink)' : 'none'}" stroke-width="3"/><text x="${118 + i * 62}" y="${79 + j * 34}" text-anchor="middle" style="font:700 11px var(--mono);fill:#fff" pointer-events="none">${Math.round(v * 100)}</text></g>`; }); });
            s += `<text class="adv-s" x="30" y="${60 + 4.5 * 34}" transform="rotate(-90 30 ${60 + 4.5 * 34})" text-anchor="middle">needle depth ↓</text>`;
            // haystack
            const X = 440, W = 220, Y = 60, H = 300, ny = Y + H * DEPTHS[di] / 100;
            s += `<text class="adv-h" x="${X}" y="30">THE TEST</text><rect class="adv-box" x="${X}" y="${Y}" width="${W}" height="${H}" rx="8"/>`;
            for (let k = 0; k < 28; k++) s += `<line x1="${X + 12}" x2="${X + W - 12 - (k * 37 % 50)}" y1="${Y + 10 + k * 10.3}" y2="${Y + 10 + k * 10.3}" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/>`;
            s += `<rect x="${X + 8}" y="${Math.min(Y + H - 18, ny - 7)}" width="${W - 16}" height="14" rx="4" fill="var(--on)"/><text class="adv-s" x="${X + 14}" y="${Math.min(Y + H - 18, ny - 7) + 11}" style="fill:#2a1d00;font-size:9.5px">🪡 "The vault code is 7391."</text>`;
            s += `<text class="adv-s" x="${X + W / 2}" y="${Y + H + 18}" text-anchor="middle">${LENS[li]} tokens · needle at ${DEPTHS[di]}%</text>`;
            const R = st.run2; if (R) { if (R.p < 1) s += `<rect x="${X}" y="${Y + H * R.p - 2}" width="${W}" height="4" fill="var(--accent)" opacity=".8"/>`;
              else s += `<text class="adv-b adv-pop" x="${X + W / 2}" y="${Y + H + 46}" text-anchor="middle" style="fill:${R.ok ? 'var(--accent)' : 'var(--bad)'}">${R.ok ? '✓ "The code is 7391."' : '✕ "I couldn\'t find a vault code."'}</text>`; }
            api.svg(SVG(690, 430, s));
          };
          const test = () => { clearInterval(t); const [li, di] = st.cell, v = recall(st.s2hard, li, di); st.run2 = { p: 0, ok: Math.random() < v };
            t = setInterval(() => { st.run2.p = Math.min(1, st.run2.p + .08); draw(); if (st.run2.p >= 1) { clearInterval(t); api.refresh(); } }, 40); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.cell = g.dataset.id.slice(1).split('_').map(Number); test(); api.refresh(); });
          const ov = api.overlay(`<button class="sbtn ${st.s2hard ? '' : 'pri'}" data-h="0">Simple: find one fact</button><button class="sbtn ${st.s2hard ? 'pri' : ''}" data-h="1">Harder: combine several facts</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; clearInterval(t); st.s2hard = b.dataset.h === '1'; st.run2 = null; ov.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => code('A needle-in-a-haystack eval', ['for length in [8_000, 32_000, 128_000, 512_000, 1_000_000]:', '    for depth in [0, .1, .25, .4, .5, .6, .75, .9, 1]:', '        doc = filler(length)', '        doc = insert(doc, "The vault code is 7391.", at=depth)', '        r = client.messages.create(model="claude-sonnet-5-5", max_tokens=16000,', '            messages=[{"role": "user", "content": doc + "\\nWhat is the vault code?"}])', '        grid[length, depth] = "7391" in r.content[0].text'], [3, 6]),
        panel: st => { const [li, di] = st.cell; return { title: 'Selected cell', rows: [{ k: 'Context length', v: LENS[li] }, { k: 'Needle depth', v: DEPTHS[di] + '%' }, { k: 'Illustrative recall', v: Math.round(recall(st.s2hard, li, di) * 100) + '%', hl: true }, { k: 'Task', v: st.s2hard ? 'multi-fact' : 'single fact' }], foot: 'Practical tips: put key instructions and the question <b>at the end</b>, after long documents, and only include what is relevant.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Long context costs money', tag: 'Play',
        body: `<p>You pay for <b>every input token on every request</b>. Asking 50 questions about a 200k-token document re-sends those 200k tokens 50 times. <b>Prompt caching</b> stores the processed prefix: later reads cost about <b>0.1×</b>, after a first write at about 1.25×.</p>
               <p>Change the sizes and the model.</p>`,
        note: ['Cache rules', 'Caching only matches an identical <b>prefix</b>, so put the big stable part (document, tools, system prompt) first and the changing question last. Caches expire after a short idle period. See <a class="adv-a" href="#/serving">Serving</a>.'],
        scene(api) {
          const st = api.st;
          const calc = () => { const [pin] = PRICE[st.m3], per = st.ctx3 / 1e6 * pin, no = per * st.q3, yes = per * 1.25 + per * .1 * (st.q3 - 1); return { per, no, yes }; };
          const draw = () => {
            const c = calc(), mx = Math.max(c.no, .0001); let s = '';
            s += `<text class="adv-h" x="40" y="40">INPUT COST FOR ${st.q3} QUESTIONS ON ONE ${kfmt(st.ctx3)}-TOKEN DOCUMENT</text>`;
            const bar = (y, lab, v, cls) => `<text class="adv-t" x="40" y="${y - 10}">${lab}</text><rect class="adv-box" x="40" y="${y}" width="600" height="40" rx="8"/><rect x="40" y="${y}" width="${Math.max(4, 600 * v / mx)}" height="40" rx="8" style="fill:${cls};transition:width .3s"/><text class="adv-b" x="${Math.min(630, 52 + 600 * v / mx)}" y="${y + 26}" text-anchor="${600 * v / mx > 300 ? 'end' : 'start'}" style="fill:${600 * v / mx > 300 ? '#fff' : 'var(--ink)'};${600 * v / mx > 300 ? 'transform:translateX(-24px)' : ''}">${money(v)}</text>`;
            s += bar(90, 'Without caching: full price every time', c.no, 'var(--bad)');
            s += bar(180, 'With prompt caching: one write, then cheap reads', c.yes, 'var(--accent)');
            // per-request strips
            s += `<text class="adv-h" x="40" y="270">COST OF EACH REQUEST (FIRST 25)</text><text class="adv-s" x="40" y="292">no cache</text><text class="adv-s" x="40" y="352">${st.cache3 ? 'cached' : 'cache off'}</text>`;
            for (let i = 0; i < Math.min(25, st.q3); i++) { const x = 116 + i * 21, hc = st.cache3 ? (i ? 4 : 50) : 40;
              s += `<rect x="${x}" y="${300 - 40}" width="17" height="40" rx="3" style="fill:var(--bad);opacity:.85" transform="translate(0 12)"/><rect x="${x}" y="${372 - hc}" width="17" height="${hc}" rx="3" style="fill:var(--accent)"/>`; }
            s += `<text class="adv-s" x="40" y="400">first request writes the cache (×1.25), the rest read it (×0.1)</text>`;
            s += `<text class="adv-b" x="640" y="400" text-anchor="end" style="fill:var(--accent)">saves ${Math.round((1 - c.yes / c.no) * 100)}%</text>`;
            api.svg(SVG(680, 420, s));
          };
          const ov = api.overlay(`<label class="slider">document <input type="range" min="10000" max="900000" step="10000" value="${st.ctx3}" data-k="ctx3" style="width:80px"><b>${kfmt(st.ctx3)}</b></label><label class="slider">questions <input type="range" min="1" max="200" value="${st.q3}" data-k="q3" style="width:80px"><b>${st.q3}</b></label>` +
            `<button class="sbtn pri" data-m="1">model: ${st.m3.split('-')[1]} ⟳</button>`, 'bottom');
          ov.oninput = e => { const k = e.target.dataset.k; if (!k) return; st[k] = +e.target.value; e.target.nextElementSibling.textContent = k === 'ctx3' ? kfmt(st[k]) : st[k]; draw(); api.refresh(); };
          ov.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const K = Object.keys(PRICE); st.m3 = K[(K.indexOf(st.m3) + 1) % 3]; b.textContent = 'model: ' + st.m3.split('-')[1] + ' ⟳'; draw(); api.refresh(); };
          draw();
        },
        code: st => code('Prompt caching (Anthropic SDK)', ['for question in questions:', '    response = client.messages.create(', `        model="${st.m3}", max_tokens=16000,`, '        cache_control={"type": "ephemeral"},', '        system=LONG_DOC,                      # big, stable prefix first', '        messages=[{"role": "user", "content": question}],', '    )', '    print(response.usage.cache_read_input_tokens)   # > 0 after the first call'], [3, 4, 7]),
        panel: st => { const [pin] = PRICE[st.m3], per = st.ctx3 / 1e6 * pin; return { title: st.m3, rows: [{ k: 'Input price', v: `$${pin} / M tokens` }, { k: 'One uncached request', v: money(per) }, { k: 'Cache write', sub: '≈1.25×', v: money(per * 1.25) }, { k: 'Cache read', sub: '≈0.1×', v: money(per * .1), hl: true }, { k: 'All questions, cached', v: money(per * 1.25 + per * .1 * (st.q3 - 1)) }], foot: 'Output tokens are billed separately and are not affected by caching.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Three kinds of memory', tag: 'Concept',
        body: `<p>The context window is the agent's <b>working memory</b>: fast but wiped after each session. To remember across sessions, agents write to a store. <b>Episodic</b> memory records events ("on Monday we fixed the login bug"). <b>Semantic</b> memory holds facts ("the user prefers metric units").</p>
               <p>Click an item to file it.</p>`,
        note: ['From psychology', 'The names come from human memory research. Some designs add <b>procedural</b> memory too: learned "how we do things here", often stored as instructions in a system prompt or a memory file.'],
        scene(api) {
          const st = api.st;
          const ITEMS = [['The last five messages', 0], ['The tool result we just got', 0], ['Dec 2: we debugged the login bug together', 1], ['Last week the user rejected plan A', 1], ['User prefers metric units', 2], ['User\'s company runs PostgreSQL', 2]];
          const BINS = [['Working', 'context window', 'gone when the session ends', 'var(--on)'], ['Episodic', 'what happened', 'past conversations & events', '#e08a00'], ['Semantic', 'what is true', 'facts & preferences', '#5b6ee1']];
          const placed = st.placed4 || (st.placed4 = []);
          const draw = () => {
            let s = `<text class="adv-h" x="40" y="34">CLICK AN ITEM</text>`;
            ITEMS.forEach(([t, b], i) => { if (placed.includes(i)) return; const x = 40 + (i % 3) * 205, y = 46 + Math.floor(i / 3) * 46;
              s += `<g data-id="i${i}"><rect class="adv-box" x="${x}" y="${y}" width="195" height="36" rx="9"/>${wrap(t, 28).map((l, k, a) => `<text class="adv-t" x="${x + 97}" y="${y + 22 + (k - (a.length - 1) / 2) * 14}" text-anchor="middle" style="font-size:${a.length > 1 ? 11 : 12}px">${esc(l)}</text>`).join('')}</g>`; });
            BINS.forEach(([n, a, b, c], j) => { const x = 40 + j * 205, y = 160, mine = placed.filter(i => ITEMS[i][1] === j);
              s += `<rect x="${x}" y="${y}" width="195" height="230" rx="14" style="fill:color-mix(in srgb,${c} 10%,var(--panel));stroke:${c};stroke-width:${st.kind4 === j ? 3.5 : 2}"/><text class="adv-b" x="${x + 97}" y="${y + 28}" text-anchor="middle">${n}</text><text class="adv-s" x="${x + 97}" y="${y + 46}" text-anchor="middle">${a}</text><text class="adv-s" x="${x + 97}" y="${y + 62}" text-anchor="middle" style="font-size:9.5px">${b}</text>`;
              mine.forEach((i, k) => s += `<g class="adv-pop"><rect x="${x + 10}" y="${y + 76 + k * 46}" width="175" height="38" rx="8" style="fill:var(--panel);stroke:${c}"/>${wrap(ITEMS[i][0], 26).map((l, q, ar) => `<text class="adv-t" x="${x + 97}" y="${y + 99 + k * 46 + (q - (ar.length - 1) / 2) * 13}" text-anchor="middle" style="font-size:11px">${esc(l)}</text>`).join('')}</g>`); });
            if (placed.length === ITEMS.length) s += `<text class="adv-s" x="345" y="410" text-anchor="middle">All filed. Working memory is the only kind the model reads directly; the others must be loaded into it.</text>`;
            api.svg(SVG(690, 420, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const i = +g.dataset.id.slice(1); placed.push(i); st.kind4 = ITEMS[i][1]; st.last4 = ITEMS[i][0]; draw(); api.refresh(); });
          const ov = api.overlay(`<button class="sbtn">↺ Reset</button>`, 'bottom'); ov.onclick = () => { placed.length = 0; st.kind4 = -1; st.last4 = null; draw(); api.refresh(); };
          draw();
        },
        code: st => code('Where each kind lives', ['# working memory: just the messages list', 'messages = [...recent_turns]', '', '# episodic: an append-only log of events', 'episodes.add(when="2026-12-02", text="debugged login bug with user")', '', '# semantic: facts you can update', 'facts.upsert(key="units", value="metric")'], st.kind4 === 0 ? [1] : st.kind4 === 1 ? [4] : st.kind4 === 2 ? [7] : []),
        panel: st => ({ title: 'Memory types', rows: [{ k: 'Working', sub: 'context window', v: 'this session', hl: st.kind4 === 0 }, { k: 'Episodic', sub: 'event log', v: 'when + what', hl: st.kind4 === 1 }, { k: 'Semantic', sub: 'fact store', v: 'key → value', hl: st.kind4 === 2 }], foot: st.last4 ? `Filed: <b>${esc(st.last4)}</b>` : 'Long-term memory is just <b>storage + retrieval</b>, the same machinery as <a class="adv-a" href="#/rag">RAG</a>.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'An agent that remembers', tag: 'Play',
        body: `<p>Send messages. The agent <b>writes memories</b> when it learns something. Then start a <b>new session</b>: the chat is wiped, but on each question it <b>retrieves</b> the most relevant memories and puts them into its context.</p>
               <p>Try correcting yourself ("moved the trip"), and try it with memory off.</p>`,
        note: ['Illustrative agent', 'Replies are templates, standing in for a model. The memory writes and the retrieval are real: memories are scored by word overlap (with a few synonyms) and the top 2 are injected.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const chat = st.chat.length ? st.chat.map(m => `<div class="mem-m ${m.c}">${m.c === 'a' ? '<small>assistant <span class="adv-tag ill" style="font-size:8px">illustrative</span></small>' : ''}${m.h}</div>`).join('') : '<div class="mem-m sys">empty session</div>';
            api.svg(`<div class="adv-html"><div class="mem-row" style="display:flex;gap:12px;flex:1;min-height:0">
              <div class="adv-card" style="flex:1.25;display:flex;flex-direction:column;min-width:0"><h5>Working memory · this session's chat</h5><div class="mem-chat" id="memChat">${chat}</div></div>
              <div class="adv-card mem-st" style="flex:1;overflow:auto;min-width:0"><h5>Long-term store · ${st.store.length} memories</h5>${st.store.map((m, i) => `<div class="${m.dead ? 'dead' : ''} ${m.fresh ? 'new' : ''} ${st.hits.includes(i) ? 'hit' : ''}"><span class="mem-k ${m.kind}">${m.kind}</span>${esc(m.text)}${m.s != null && !m.dead ? `<b>${m.s.toFixed(2)}</b>` : ''}</div>`).join('') || '<p style="color:var(--ink3)">nothing yet</p>'}</div></div>
              <div class="mem-btns">${MSGS.map((m, i) => `<button class="sbtn ${st.used.includes(i) && !m.q ? '' : ''}" data-i="${i}" ${st.used.includes(i) && !m.q ? 'disabled style="opacity:.4"' : ''}>${esc(m.u)}</button>`).join('')}</div></div>`);
            const c = api.stage.querySelector('#memChat'); if (c) c.scrollTop = c.scrollHeight;
          };
          const send = i => { const m = MSGS[i]; st.store.forEach(x => { x.fresh = false; x.s = null; }); st.hits = [];
            st.chat.push({ c: 'u', h: esc(m.u) });
            if (m.write) { if (!st.used.includes(i)) st.used.push(i); if (st.memOn) { const old = st.store.find(x => x.key === m.write.key && !x.dead); if (old) old.dead = true; st.store.push({ ...m.write, fresh: true }); } st.chat.push({ c: 'a', h: esc(m.a) + (st.memOn ? ` <span style="color:var(--accent);font:700 11px var(--mono)">[saved memory${st.store.filter(x => x.dead).length && m.write.key === 'trip' && st.store.filter(x => x.key === 'trip').length > 1 ? ', replaced old one' : ''}]</span>` : '') }); }
            else { const live = st.store.map((x, k) => ({ x, k })).filter(o => !o.x.dead); live.forEach(o => o.x.s = score(m.u, o.x)); const top = st.memOn ? live.filter(o => o.x.s > 0).sort((a, b) => b.x.s - a.x.s).slice(0, 2) : [];
              st.hits = top.map(o => o.k); const hits = top.map(o => o.x);
              st.chat.push({ c: 'sys', h: top.length ? `retrieved ${top.length} memor${top.length > 1 ? 'ies' : 'y'} into context` : 'no memories retrieved' });
              st.chat.push({ c: 'a', h: esc(answer(m.u, hits)) }); }
            draw(); api.refresh(); };
          api.stage.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) send(+b.dataset.i); });
          const ov = api.overlay(`<button class="sbtn pri" data-a="new">⟳ New session</button><button class="sbtn ${st.memOn ? '' : 'pri'}" data-a="mem">Memory: ${st.memOn ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="wipe">Reset all</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'new') { st.chat = [{ c: 'sys', h: 'new session: chat cleared, store kept' }]; st.hits = []; st.store.forEach(x => { x.fresh = false; x.s = null; }); api.toast('Context wiped. The <b>store</b> survives.'); }
            if (a === 'mem') { st.memOn = !st.memOn; b.textContent = 'Memory: ' + (st.memOn ? 'ON' : 'OFF'); b.classList.toggle('pri', !st.memOn); }
            if (a === 'wipe') { st.chat = []; st.store = []; st.used = []; st.hits = []; }
            draw(); api.refresh(); };
          draw();
        },
        code: st => code('Memory around each turn', ['def handle(user_msg):', '    hits = store.search(user_msg, k=2)            # retrieve', '    notes = "\\n".join(h.text for h in hits)', '    response = client.messages.create(', '        model="claude-sonnet-5-5", max_tokens=16000,', '        system=f"Known about this user:\\n{notes}",', '        messages=session + [{"role": "user", "content": user_msg}])', '    for fact in extract_facts(user_msg):          # write', '        store.upsert(fact)                         # replaces stale values', '    return response'], st.hits.length ? [1, 2, 5] : st.store.some(x => x.fresh) ? [7, 8] : []),
        panel: st => ({ title: 'Memory state', rows: [{ k: 'Memory', v: st.memOn ? 'ON' : 'OFF', hl: !st.memOn }, { k: 'Stored (live)', v: st.store.filter(x => !x.dead).length }, { k: 'Superseded', v: st.store.filter(x => x.dead).length }, { k: 'Retrieved this turn', v: st.hits.length, hl: st.hits.length > 0 }, { k: 'Chat messages in context', v: st.chat.filter(m => m.c !== 'sys').length }], foot: 'Only the <b>retrieved</b> memories cost tokens, not the whole store.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Compaction, memory files, retrieval', tag: 'Play',
        body: `<p>A long chat outgrows any window. At turn 4 the user said <b>"my budget is €800"</b>. Which strategy still knows it at turn 24? <b>Truncation</b> drops old turns. <b>Compaction</b> replaces them with a summary. A <b>memory file</b> keeps notes loaded every time. <b>Retrieval</b> fetches old turns on demand.</p>`,
        note: ['In practice', 'Coding agents often combine all three: a memory file of project rules (like a CLAUDE.md), automatic compaction when the window fills, and search over files and history.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            const n = st.n6, P = ctxPlan(st.strat, n); let s = `<text class="adv-h" x="40" y="32">CONTEXT AFTER TURN ${n} · CAPACITY ${CAP} UNITS</text>`;
            s += `<rect class="adv-box" x="40" y="44" width="600" height="64" rx="10"/>`; let x = 42;
            P.forEach(b => { const w = b.w * 5.96, col = b.t === 'sum' ? '#8e5cd9' : b.t === 'file' ? '#5b6ee1' : b.t === 'hit' ? 'var(--on)' : b.i === FACT_TURN ? 'var(--bad)' : 'var(--accent)';
              s += `<rect x="${x}" y="46" width="${w - 2}" height="60" rx="6" style="fill:${col};opacity:${b.t === 'turn' && b.i !== FACT_TURN ? .35 + .65 * (b.i + 1) / n : 1}"/><text x="${x + w / 2 - 1}" y="81" text-anchor="middle" style="font:700 ${w > 40 ? 11 : 9}px var(--mono);fill:#fff">${b.t === 'sum' ? 'summary' : b.t === 'file' ? 'notes' : (b.t === 'hit' ? '↩' : '') + (b.i + 1)}</text>`; x += w; });
            // timeline of all turns
            s += `<text class="adv-h" x="40" y="146">ALL ${TURNS} TURNS</text>`;
            for (let i = 0; i < TURNS; i++) { const inCtx = P.some(b => (b.t === 'turn' || b.t === 'hit') && b.i === i), said = i < n;
              s += `<rect x="${40 + i * 25}" y="156" width="21" height="30" rx="4" style="fill:${!said ? 'var(--panel2)' : i === FACT_TURN ? 'var(--bad)' : inCtx ? 'var(--accent)' : 'var(--ink3)'};opacity:${said ? 1 : .6}" stroke="var(--line)"/><text x="${50.5 + i * 25}" y="176" text-anchor="middle" style="font:700 9px var(--mono);fill:${said ? '#fff' : 'var(--ink3)'}">${i + 1}</text>`; }
            s += `<text class="adv-s" x="40" y="206">red = the budget turn · teal = in context · grey = fell out</text>`;
            const keep = keepsFact(st.strat, n), sumTxt = { compact: 'Summary: "User Ana, vegetarian, trip to Porto in May, budget about €800, prefers trains."', file: 'notes.md: "name: Ana · diet: vegetarian · budget: €800 · trip: Porto (May)"', rag: 'Search "budget" → turn 4 fetched back into context', none: 'Turn 4 was dropped to make room for newer turns.' }[st.strat];
            s += `<rect class="adv-box ${keep ? 'on' : 'bad'}" x="40" y="226" width="600" height="46" rx="10"/><text class="adv-t" x="56" y="254" style="font-size:12px">${esc(sumTxt)}</text>`;
            if (n >= TURNS) s += `<text class="adv-b adv-pop" x="40" y="310">Turn 24: “Can I afford the hotel?”</text><text class="adv-t adv-pop" x="40" y="336" style="fill:${keep ? 'var(--accent)' : 'var(--bad)'}">${keep ? '✓ "With your €800 budget, yes, if you pick the mid-range one."' : '✕ "What is your budget?"  (the user already said!)'}</text><text class="adv-s" x="40" y="358">illustrative replies</text>`;
            const used = P.reduce((a, b) => a + b.w, 0);
            s += `<text class="adv-s" x="640" y="32" text-anchor="end">${used} / ${CAP} used</text>`;
            api.svg(SVG(680, 380, s));
          };
          const play = () => { clearInterval(t); st.n6 = 1; t = setInterval(() => { st.n6++; draw(); if (st.n6 >= TURNS) { clearInterval(t); api.refresh(); } }, 140); };
          const ov = api.overlay(STRATS.map(([k, n]) => `<button class="sbtn ${st.strat === k ? 'pri' : ''}" data-s="${k}">${n}</button>`).join('') + `<button class="sbtn" data-s="play">▶ Replay chat</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s !== 'play') { st.strat = b.dataset.s; ov.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('pri', x === b)); } play(); api.refresh(); };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => ({
          none: code('Truncate: keep what fits', ['while count_tokens(messages) > LIMIT:', '    messages.pop(0)              # oldest turn is gone for good'], [1]),
          compact: code('Compaction: summarise old turns', ['if count_tokens(messages) > 0.8 * LIMIT:', '    summary = client.messages.create(', '        model="claude-haiku-5-5", max_tokens=2000,', '        messages=messages + [{"role": "user", "content":', '            "Summarise this chat. Keep names, numbers and decisions."}],', '    ).content[0].text', '    messages = [{"role": "user", "content": "Summary so far: " + summary}]'], [4, 6]),
          file: code('Memory file: notes the agent maintains', ['notes = open("notes.md").read()           # loaded every session', 'response = client.messages.create(', '    model="claude-sonnet-5-5", max_tokens=16000,', '    system=f"Your notes about this user:\\n{notes}",', '    tools=[save_note_tool], messages=messages)', '# the model calls save_note("budget: €800") when it learns something'], [0, 5]),
          rag: code('Retrieval: search old turns on demand', ['history_index.add(turn_text)               # every turn, as it happens', '', 'hits = history_index.search(user_msg, k=3)  # per new message', 'context = recent_turns(4) + hits'], [2, 3]),
        }[st.strat]),
        panel: st => ({ title: 'Strategy comparison', rows: STRATS.map(([k, n]) => ({ k: n, v: keepsFact(k, TURNS) ? 'remembers €800' : 'forgot', hl: k === st.strat })), foot: 'Compaction can lose details if the summary prompt is careless: ask it to keep <b>names, numbers and decisions</b>.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'What to forget', tag: 'Deep dive',
        body: `<p>Remembering everything is a bug. Memories go <b>stale</b> (an old project), <b>conflict</b> (two home cities), or are <b>private</b> (a card number, a friend's secrets). A good memory system has rules for updating, expiring and refusing to store.</p>
               <p>Toggle the policies and watch what survives.</p>`,
        note: ['Privacy is a feature', 'Users should be able to see, correct and delete what an assistant remembers, and sensitive data such as payment details should not be stored in plain memory at all. Many privacy laws give people a right to erasure.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = st.P, live = MEMS.filter(m => !memFate(m, P));
            const home = live.filter(m => m.conflict === 'home');
            api.svg(`<div class="adv-html" style="padding-bottom:116px"><div class="adv-card" style="flex:1;overflow:auto"><h5>Memory store · today is 2026-12-05</h5><table class="mem-tbl">${MEMS.map(m => { const f = memFate(m, P); return `<tr class="${f ? 'off' : ''}"><td>${esc(m.t)}${m.pay ? ' 💳' : ''}${m.third ? ' 👥' : ''}</td><td style="font:12px var(--mono);color:var(--ink2)">${m.d}</td><td style="text-align:right"><span class="mem-pill ${f ? 'gone' : 'keep'}">${f || 'kept'}</span></td></tr>`; }).join('')}</table></div>
              <div class="adv-card"><h5>“Where do I live?” → what retrieval returns <span class="adv-tag ill">illustrative reply</span></h5><div style="line-height:1.5">${home.length > 1 ? '⚠ Both “Berlin” and “Lisbon” come back. The agent may answer <b>“You live in Berlin.”</b> (wrong, 2 years old)' : home.length ? `✓ Only <b>“${home[0].t}”</b> comes back: “You live in Lisbon.”` : 'Nothing about home is stored: “I don\'t know, where do you live?”'}</div></div></div>`);
          };
          const ov = api.overlay(`<button class="sbtn ${st.P.conflict ? 'pri' : ''}" data-p="conflict">Newest wins on conflict</button><button class="sbtn ${st.P.pay ? 'pri' : ''}" data-p="pay">Never store payment data</button><button class="sbtn ${st.P.third ? 'pri' : ''}" data-p="third">No third-party secrets</button>
            <label class="slider">expire after <input type="range" min="6" max="36" step="6" value="${st.P.ttl}" id="memTtl" style="width:80px"><b>${st.P.ttl >= 36 ? 'never' : st.P.ttl + ' mo'}</b></label><button class="sbtn" data-p="wiped" style="border-color:var(--bad);color:var(--bad)">${st.P.wiped ? '↺ Restore demo' : '🗑 Forget me'}</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p; st.P[k] = !st.P[k];
            if (k === 'wiped') { b.textContent = st.P.wiped ? '↺ Restore demo' : '🗑 Forget me'; if (st.P.wiped) api.toast('All memories <b>erased</b> on request'); } else b.classList.toggle('pri', st.P[k]); draw(); api.refresh(); };
          ov.oninput = e => { if (e.target.id !== 'memTtl') return; st.P.ttl = +e.target.value; e.target.nextElementSibling.textContent = st.P.ttl >= 36 ? 'never' : st.P.ttl + ' mo'; draw(); api.refresh(); };
          draw();
        },
        code: st => code('Memory hygiene rules', ['def should_store(fact):', '    if fact.kind in {"payment", "password"}:' + (st.P.pay ? '' : '   # (rule off)'), '        return False', '    if fact.about_third_party and fact.sensitive:' + (st.P.third ? '' : '   # (rule off)'), '        return False', '    return True', '', 'def upsert(fact):', '    old = store.get(fact.key)', '    if old and fact.time > old.time:  # newest wins' + (st.P.conflict ? '' : '   (rule off)'), '        old.superseded_by = fact.id', '', `store.expire(older_than=${st.P.ttl >= 36 ? 'None' : `months(${st.P.ttl})`})`, 'store.delete_all(user_id)          # "forget me"'], [st.P.pay ? [1, 2] : [], st.P.third ? [3, 4] : [], st.P.conflict ? [9, 10] : [], st.P.ttl < 36 ? [12] : [], st.P.wiped ? [13] : []].flat()),
        panel: st => { const f = MEMS.map(m => memFate(m, st.P)); return { title: 'Store health', rows: [{ k: 'Kept', v: f.filter(x => !x).length, hl: true }, { k: 'Superseded', v: f.filter(x => x === 'superseded').length }, { k: 'Expired', v: f.filter(x => x === 'expired').length }, { k: 'Never stored', v: f.filter(x => x === 'never stored').length }, { k: 'Erased by user', v: f.filter(x => x === 'erased by user').length }], foot: 'Expiry is a trade-off: "prefers short answers" is old but still true. Some systems let a memory\'s age count <b>against</b> it in retrieval rather than deleting it.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A 1M-token window is big but not free and not perfect: costs scale with every request (cache the stable prefix), and facts in the middle can get lost. Agents remember across sessions by <b>writing</b> to and <b>retrieving</b> from a store, and should forget on purpose.</p>
               <p>Next: many agents working together.</p>`,
        quiz: [
          { q: 'You ask 100 questions about the same 300k-token contract. What cuts input cost the most?', o: ['A bigger max_tokens', 'Prompt caching the contract as a stable prefix', 'Putting the question first', 'Asking all 100 at once in random order'], a: 1, why: 'Cached reads cost about 0.1× the input price, so the repeated 300k prefix becomes cheap.' },
          { q: '"User prefers metric units" is which kind of memory?', o: ['Working', 'Episodic', 'Semantic', 'Procedural'], a: 2, why: 'It is a lasting fact about the user, not an event or the current context.' },
          { q: 'The store says "lives in Berlin" (2024) and "moved to Lisbon" (2026). Best fix?', o: ['Keep both and hope', 'Newest wins: supersede the old memory', 'Delete all memories', 'Ask a bigger model'], a: 1, why: 'Conflicting memories should be resolved on write, usually by recency and source.' },
        ],
        scene(api) { Course.lessons.memory.steps[4].scene(api); },
        code: st => Course.lessons.memory.steps[4].code(st),
        panel: () => ({ title: 'You learned', rows: [{ k: 'Window', v: '1M tokens' }, { k: 'Position', v: 'middle is weakest' }, { k: 'Cost', v: 'cache the prefix' }, { k: 'Memory types', v: 'working · episodic · semantic' }, { k: 'Strategies', v: 'compact · file · retrieve' }, { k: 'Forgetting', v: 'stale · conflict · private' }] }),
      },
    ],
  });
})();
