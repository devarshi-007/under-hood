// Lesson · LLMOps: Observability & Monitoring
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
  css('ops-css', `
    .ops-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
    .ops-tile{background:var(--panel);border:1.5px solid var(--line);border-radius:12px;padding:8px 10px;transition:border-color .3s,background .3s}
    .ops-tile.alert{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 9%,var(--panel));animation:shake .3s}
    .ops-tile small{display:block;font:700 9.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ink2)}
    .ops-tile b{font:800 21px var(--sans);display:block;margin:2px 0}
    .ops-tile svg{width:100%;height:28px;display:block}
    .ops-log{font:12px/1.55 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
    .ops-log mark{background:color-mix(in srgb,var(--bad) 22%,transparent);color:inherit;border-radius:3px;padding:0 2px}
    .ops-log .red{background:var(--accent-soft);color:var(--accent-ink);border-radius:3px;padding:0 3px;font-weight:700}
    :root[data-theme=dark] .ops-log .red{color:var(--accent)}
    .ops-in{width:100%;font:13px var(--sans);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px;outline:none;resize:none}
    .ops-in:focus{border-color:var(--accent)}
    .ops-conv{display:flex;flex-direction:column;gap:6px;overflow:hidden}
    .ops-cv{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 9px;background:var(--panel);animation:advpop .35s;font-size:12.5px}
    .ops-cv .q{flex:1;min-width:0;line-height:1.35} .ops-cv .q i{color:var(--ink2);font-style:normal;font-size:11.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ops-cv.bad{border-color:color-mix(in srgb,var(--bad) 50%,var(--line))}
    .ops-chip{font:700 10px var(--mono);padding:2px 6px;border-radius:5px;white-space:nowrap}
    .ops-chip.ok{background:var(--accent-soft);color:var(--accent-ink)} .ops-chip.no{background:color-mix(in srgb,var(--bad) 16%,var(--panel));color:var(--bad)}
    :root[data-theme=dark] .ops-chip.ok{color:var(--accent)}
    .ops-add{font:700 11px var(--sans);padding:4px 8px;border-radius:7px;border:1.5px solid var(--accent);background:var(--panel);color:var(--accent);cursor:pointer;white-space:nowrap}
    .ops-add[disabled]{opacity:.45;cursor:default}
    .ops-set div{font:12px var(--mono);padding:4px 8px;border-left:3px solid var(--accent);background:var(--panel2);border-radius:5px;margin-bottom:4px;animation:advpop .4s}
  `);

  // ---------- step 1: traces ----------
  function makeTrace(seed, mode) {
    const r = rng(seed * 97 + 13), U = (a, b) => a + (b - a) * r(), sp = []; let t = 0;
    const add = (name, kind, dur, attrs = {}, err) => { sp.push({ name, kind, t0: t, dur, attrs, err }); t += dur; };
    add('guardrail.input_check', 'guard', U(20, 50));
    add('retrieval.embed_query', 'ret', U(30, 60), { 'embedding.dims': 1024 });
    add('retrieval.vector_search', 'ret', U(50, 180), { 'k': 5, 'docs.returned': 5 });
    const in1 = Math.round(U(2800, 3600)), out1 = Math.round(U(60, 140));
    add('llm.call #1', 'llm', U(900, 1600) + in1 / 10, { 'gen_ai.request.model': 'claude-sonnet-5-5', 'gen_ai.usage.input_tokens': in1, 'gen_ai.usage.output_tokens': out1, 'stop_reason': 'tool_use' });
    if (mode === 'retry') { add('tool.get_order_status', 'tool', 2000, { 'order_id': 'A-1042', 'error': 'timeout after 2000 ms' }, true); add('tool.get_order_status (retry)', 'tool', U(120, 260), { 'order_id': 'A-1042', 'status': 'shipped' }); }
    else add('tool.get_order_status', 'tool', mode === 'slow' ? U(3200, 4200) : U(90, 260), { 'order_id': 'A-1042', 'status': 'shipped' });
    const in2 = in1 + Math.round(U(250, 500)), out2 = Math.round(U(180, 340));
    add('llm.call #2', 'llm', U(1200, 2200) + out2 * 4, { 'gen_ai.request.model': 'claude-sonnet-5-5', 'gen_ai.usage.input_tokens': in2, 'gen_ai.usage.output_tokens': out2, 'stop_reason': 'end_turn' });
    add('guardrail.output_check', 'guard', U(25, 60));
    return { spans: sp, total: t, inTok: in1 + in2, outTok: out1 + out2 };
  }
  const KC = { guard: '#8e5cd9', ret: '#5b6ee1', llm: '#16867d', tool: '#e08a00' };
  const traceCost = T => (T.inTok * PRICE['claude-sonnet-5-5'][0] + T.outTok * PRICE['claude-sonnet-5-5'][1]) / 1e6;

  // ---------- step 2: dashboard simulation ----------
  function trafficTick(D, rpm, inc) {
    const r = D.r, n = Math.max(1, Math.round(rpm / 6 * (0.8 + r() * .4))); // one tick = 10 simulated seconds
    for (let i = 0; i < n; i++) {
      const g = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
      let lat = Math.exp(Math.log(1.6) + .35 * g) * (inc.slow ? 2.6 : 1) * (inc.nocache ? 1.25 : 1) * (1 + Math.max(0, rpm - 400) / 600);
      const err = r() < (inc.tool ? .14 : .006) + Math.max(0, rpm - 500) / 4000; if (err) lat = inc.tool ? 2 + r() : lat;
      const hit = !inc.nocache && r() < .72;
      D.s.push({ lat, err, hit, inT: 4200, outT: 300 }); }
    if (D.s.length > 600) D.s.splice(0, D.s.length - 600);
    const w = D.s.slice(-Math.max(60, n * 6)), L = w.map(o => o.lat).sort((a, b) => a - b), q = p => L[Math.min(L.length - 1, Math.floor(p * L.length))];
    const er = w.filter(o => o.err).length / w.length, ch = w.filter(o => o.hit).length / w.length, [pi, po] = PRICE['claude-sonnet-5-5'];
    const costReq = (4200 * ((1 - ch) * pi + ch * pi * .1) + 300 * po) / 1e6;
    const m = { p50: q(.5), p95: q(.95), er, ch, tpm: rpm * 4500, costH: costReq * rpm * 60 };
    D.h.push(m); if (D.h.length > 60) D.h.shift(); D.m = m; return m;
  }
  const spark = (vals, color, max) => { const mx = max || Math.max(...vals, 1e-9); return `<svg viewBox="0 0 100 28" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" points="${vals.map((v, i) => `${i / Math.max(1, vals.length - 1) * 100},${26 - v / mx * 24}`).join(' ')}"/></svg>`; };
  function dashScene(api, demo) {
    const st = api.st; let t = null; const D = st.dash || (st.dash = { r: rng(5), s: [], h: [], m: null });
    if (!D.h.length) for (let i = 0; i < 30; i++) trafficTick(D, st.rpm, st.inc);
    const draw = () => {
      const m = D.m, H = D.h, a95 = m.p95 > 5, aer = m.er > .05;
      const tile = (k, v, sp, al, sub = '') => `<div class="ops-tile ${al ? 'alert' : ''}"><small>${k}</small><b style="${al ? 'color:var(--bad)' : ''}">${v}</b>${sp}<small style="letter-spacing:0;text-transform:none;font-weight:600">${sub}</small></div>`;
      api.svg(`<div class="adv-html"><div class="ops-tiles">
        ${tile('Latency p50', m.p50.toFixed(2) + ' s', spark(H.map(h => h.p50), 'var(--accent)', 10), false, 'half of requests are faster')}
        ${tile('Latency p95', m.p95.toFixed(2) + ' s', spark(H.map(h => h.p95), a95 ? 'var(--bad)' : 'var(--on)', 10), a95, 'alert if > 5 s')}
        ${tile('Error rate', (m.er * 100).toFixed(1) + '%', spark(H.map(h => h.er), aer ? 'var(--bad)' : 'var(--accent)', .2), aer, 'alert if > 5%')}
        ${tile('Tokens / min', kfmt(m.tpm), spark(H.map(h => h.tpm), 'var(--accent)'), false, '≈4.2k in + 300 out each')}
        ${tile('Cost / hour', money(m.costH), spark(H.map(h => h.costH), 'var(--accent)'), false, 'claude-sonnet-5-5 prices')}
        ${tile('Cache hit rate', Math.round(m.ch * 100) + '%', spark(H.map(h => h.ch), m.ch < .3 ? 'var(--bad)' : 'var(--accent)', 1), m.ch < .3, 'share of prompts read from cache')}
        </div><div class="adv-card" style="flex:1;min-height:0;display:flex;flex-direction:column"><h5>Latency of recent requests (each dot = one request)</h5><svg viewBox="0 0 600 120" preserveAspectRatio="none" style="flex:1;width:100%">${D.s.slice(-240).map((o, i) => `<circle cx="${i * 2.5 + 2}" cy="${116 - Math.min(o.lat, 12) / 12 * 110}" r="2.4" fill="${o.err ? 'var(--bad)' : o.lat > 5 ? 'var(--on)' : 'var(--accent)'}" opacity=".8"/>`).join('')}<line x1="0" x2="600" y1="${116 - 5 / 12 * 110}" y2="${116 - 5 / 12 * 110}" stroke="var(--bad)" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/></svg></div></div>`);
    };
    let wasAlert = false;
    const tick = () => { trafficTick(D, st.rpm, st.inc); draw(); const al = D.m.p95 > 5 || D.m.er > .05 || D.m.ch < .3; if (al && !wasAlert && !demo) api.toast('🔔 <b>Alert fired</b>: a metric crossed its threshold'); wasAlert = al; api.refresh(); };
    const ov = api.overlay(`<label class="slider">traffic <input type="range" min="10" max="600" step="10" value="${st.rpm}" id="opsR" style="width:70px"><b>${st.rpm}/min</b></label>` +
      [['slow', '🐢 Slowdown'], ['tool', '💥 Tool outage'], ['nocache', '🧊 Cache broken']].map(([k, n]) => `<button class="sbtn ${st.inc[k] ? 'pri' : ''}" data-i="${k}" style="padding:7px 10px;font-size:13px">${n}</button>`).join(''), 'bottom');
    ov.oninput = e => { st.rpm = +e.target.value; e.target.nextElementSibling.textContent = st.rpm + '/min'; };
    ov.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; st.inc[b.dataset.i] = !st.inc[b.dataset.i]; b.classList.toggle('pri', st.inc[b.dataset.i]); };
    t = setInterval(tick, 450); api.onLeave(() => clearInterval(t));
    draw();
  }

  // ---------- step 3: redaction ----------
  const RX = { card: [/\b\d(?:[ -]?\d){12,15}\b/g, '[CARD]'], email: [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[EMAIL]'], phone: [/\+?\d[\d ().-]{7,}\d/g, '[PHONE]'] };
  const redact = (s, on) => { let out = esc(s); for (const k of ['card', 'email', 'phone']) if (on[k]) out = out.replace(RX[k][0], `<span class="red">${RX[k][1]}</span>`); return out; };
  const markPII = s => { let out = esc(s); for (const k of ['card', 'email', 'phone']) out = out.replace(RX[k][0], m => `<mark>${m}</mark>`); return out; };

  // ---------- step 4: feedback stream ----------
  const CONVS = [
    ['How do I reset my password?', 'Go to Settings → Security → Reset password.', 1, 'account'],
    ['Can I get a refund for order A-2291?', 'Refunds are not possible.', 0, 'refund'],
    ['Where is my package?', 'Your order shipped yesterday; tracking: ZX81…', 1, 'shipping'],
    ['Do you ship to Iceland?', 'Yes, we ship to all EU countries.', 0, 'shipping'],
    ['Cancel my subscription please', 'Done. Your plan ends on Jan 4.', 1, 'billing'],
    ['Why was I charged twice?', 'I can\'t help with that.', 0, 'billing'],
    ['Change my delivery address', 'Sure, what is the new address?', 1, 'shipping'],
    ['Is the blue jacket waterproof?', 'Yes, it has a 10,000 mm rating.', 1, 'product'],
    ['Refund for a damaged item?', 'Please send a photo and I\'ll start the refund.', 1, 'refund'],
    ['Do you have a student discount?', 'We offer 50% off for everyone!', 0, 'product'],
  ];
  const judge = c => c[2] ? (c[1].length > 30 ? 9 : 8) : (/not possible|can't help/.test(c[1]) ? 3 : 4);

  // ---------- step 5: canary ----------
  const PQ = { v1: { other: .87, refund: .85, new: .70 }, v2: { other: .89, refund: .58, new: .72 } };
  function canaryTick(C, pct, drift) {
    const r = C.r; for (let i = 0; i < 40; i++) { const arm = r() * 100 < pct ? 'v2' : 'v1', u = r(), cat = drift && u < .25 ? 'new' : u < (drift ? .37 : .15) ? 'refund' : 'other';
      const ok = r() < PQ[arm][cat]; const A = C[arm]; A.n++; A.ok += ok; A.c[cat] = A.c[cat] || [0, 0]; A.c[cat][0]++; A.c[cat][1] += ok; }
    C.t++; }
  const rate = A => A.n ? A.ok / A.n : 0, ci = A => A.n ? 1.96 * Math.sqrt(rate(A) * (1 - rate(A)) / A.n) : 0;
  const mkCanary = () => ({ r: rng(42), t: 0, v1: { n: 0, ok: 0, c: {} }, v2: { n: 0, ok: 0, c: {} }, rolled: false });

  // ---------- step 6: router ----------
  const REQS = (() => { const r = rng(9); return Array.from({ length: 160 }, () => Math.pow(r(), 2.2)); })(); // most requests are easy
  const QUAL = { 'claude-haiku-5-5': d => .985 - .85 * d * d, 'claude-sonnet-5-5': d => .99 - .3 * d * d, 'claude-opus-5-5': d => .995 - .12 * d * d };
  const route = (d, thr, hard) => d < thr ? 'claude-haiku-5-5' : (hard && d > .75 ? 'claude-opus-5-5' : 'claude-sonnet-5-5');
  const reqCost = (m, cache) => { const [pi, po] = PRICE[m], inT = 2000, outT = 400, hit = cache ? .6 : 0; return (inT * ((1 - hit) * pi + hit * pi * .1) + outT * po) / 1e6; };
  const MC = { 'claude-haiku-5-5': '#5b6ee1', 'claude-sonnet-5-5': '#16867d', 'claude-opus-5-5': '#8e5cd9' };
  const routerStats = st => { let c = 0, q = 0; const cnt = {}; REQS.forEach(d => { const m = route(d, st.thr, st.hard); cnt[m] = (cnt[m] || 0) + 1; c += reqCost(m, st.cache6); q += QUAL[m](d); });
    let ca = 0, qa = 0; REQS.forEach(d => { ca += reqCost('claude-opus-5-5', false); qa += QUAL['claude-opus-5-5'](d); });
    const k = st.vol / REQS.length; return { day: c * k, q: q / REQS.length, cnt, base: ca * k, qb: qa / REQS.length }; };

  Course.register({
    id: 'llmops',
    state: () => ({ seed: 1, mode: 'normal', span: 3, rpm: 120, inc: { slow: false, tool: false, nocache: false }, dash: null, msg3: 'Hi, I\'m Priya (priya.k@example.com, +44 20 7946 0958). Card 4242 4242 4242 4242 was charged twice!', on3: { email: true, phone: true, card: true }, conv: [], ci: 0, evalset: [], canary: null, pct: 5, drift: false, auto: true, thr: .35, hard: true, cache6: true, vol: 100000, budget: 300 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A request becomes a trace', tag: 'Play',
        body: `<p>One user message can trigger guardrails, retrieval, two model calls and a tool. When it's slow or wrong, you need to see <b>which step</b>. A <b>trace</b> records the whole request; each step is a <b>span</b> with a start, a duration and attributes like model and token counts.</p>
               <p>Click spans. Try a slow tool or a retry.</p>`,
        note: ['Standard names', 'OpenTelemetry has <b>GenAI semantic conventions</b> (attribute names such as <code>gen_ai.usage.input_tokens</code>), so traces from different tools and vendors look alike.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const T = makeTrace(st.seed, st.mode), X0 = 210, X1 = 660, sc = (X1 - X0) / Math.max(T.total, 6000); let s = '';
            s += `<text class="adv-h" x="20" y="30">TRACE 7f3a…${st.seed.toString(16).padStart(2, '0')} · POST /chat · ${(T.total / 1000).toFixed(2)} s · ${kfmt(T.inTok + T.outTok)} tokens</text>`;
            for (let k = 0; k <= Math.max(T.total, 6000) / 1000; k++) s += `<line x1="${X0 + k * 1000 * sc}" x2="${X0 + k * 1000 * sc}" y1="44" y2="${66 + (T.spans.length + 1) * 38}" stroke="var(--line)"/><text class="adv-s" x="${X0 + k * 1000 * sc}" y="${80 + (T.spans.length + 1) * 38}" text-anchor="middle">${k}s</text>`;
            s += `<rect x="${X0}" y="50" width="${T.total * sc}" height="24" rx="5" fill="var(--ink3)" opacity=".5"><animate attributeName="width" from="0" to="${T.total * sc}" dur=".6s"/></rect><text class="adv-t" x="20" y="67" style="font-weight:800">POST /chat</text>`;
            T.spans.forEach((p, i) => { const y = 50 + (i + 1) * 38, w = Math.max(3, p.dur * sc), sel = st.span === i;
              s += `<g data-id="s${i}"><rect x="10" y="${y - 6}" width="660" height="36" rx="6" fill="${sel ? 'var(--accent-soft)' : 'transparent'}"/><text class="adv-t" x="20" y="${y + 17}" style="font-family:var(--mono);font-size:11.5px;${p.err ? 'fill:var(--bad)' : ''}">${p.err ? '⚠ ' : ''}${esc(p.name)}</text>
                <rect x="${X0 + p.t0 * sc}" y="${y}" width="${w}" height="24" rx="5" fill="${p.err ? 'var(--bad)' : KC[p.kind]}"><animate attributeName="width" from="0" to="${w}" begin="${p.t0 / T.total * .6}s" dur=".25s" fill="freeze"/></rect>
                <text class="adv-s" x="${X0 + p.t0 * sc + w + 110 > X1 + 10 ? X0 + p.t0 * sc - 6 : X0 + p.t0 * sc + w + 6}" y="${y + 16}" text-anchor="${X0 + p.t0 * sc + w + 110 > X1 + 10 ? 'end' : 'start'}" style="fill:var(--ink)">${p.dur >= 1000 ? (p.dur / 1000).toFixed(2) + ' s' : Math.round(p.dur) + ' ms'}${p.attrs['gen_ai.usage.input_tokens'] ? ' · ' + kfmt(p.attrs['gen_ai.usage.input_tokens']) + '→' + p.attrs['gen_ai.usage.output_tokens'] : ''}</text></g>`; });
            const slow = T.spans.reduce((b, p, i) => p.dur > T.spans[b].dur ? i : b, 0);
            s += `<text class="adv-s" x="20" y="${110 + (T.spans.length + 1) * 38}">slowest span: <tspan style="fill:var(--bad);font-weight:800">${esc(T.spans[slow].name)}</tspan> (${Math.round(T.spans[slow].dur / T.total * 100)}% of the request)</text>`;
            api.svg(SVG(680, 130 + (T.spans.length + 1) * 38, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.span = +g.dataset.id.slice(1); draw(); api.refresh(); });
          const ov = api.overlay(`<button class="sbtn pri" data-m="new">↻ New request</button>` + [['normal', 'Normal'], ['slow', '🐢 Slow tool'], ['retry', '⚠ Timeout + retry']].map(([k, n]) => `<button class="sbtn ${st.mode === k ? 'pri' : ''}" data-m="${k}">${n}</button>`).join(''), 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'new') st.seed++; else { st.mode = b.dataset.m; ov.querySelectorAll('[data-m]').forEach(x => x.dataset.m !== 'new' && x.classList.toggle('pri', x === b)); }
            const T = makeTrace(st.seed, st.mode); st.span = Math.min(st.span, T.spans.length - 1); draw(); api.refresh(); };
          draw();
        },
        code: st => { const T = makeTrace(st.seed, st.mode), p = T.spans[st.span] || T.spans[0];
          return code('Instrumenting with OpenTelemetry', ['from opentelemetry import trace', 'tracer = trace.get_tracer("support-bot")', '', 'with tracer.start_as_current_span("retrieval.vector_search") as span:', '    docs = index.search(query, k=5)', '    span.set_attribute("docs.returned", len(docs))', '', 'with tracer.start_as_current_span("llm.call") as span:', '    span.set_attribute("gen_ai.request.model", "claude-sonnet-5-5")', '    response = client.messages.create(model="claude-sonnet-5-5",', '        max_tokens=16000, tools=tools, messages=messages)', '    span.set_attribute("gen_ai.usage.input_tokens", response.usage.input_tokens)', '    span.set_attribute("gen_ai.usage.output_tokens", response.usage.output_tokens)'],
            p.kind === 'llm' ? [7, 8, 9, 10, 11, 12] : p.kind === 'ret' ? [3, 4, 5] : []); },
        panel: st => { const T = makeTrace(st.seed, st.mode), p = T.spans[st.span] || T.spans[0];
          return { title: 'Span: ' + p.name, rows: [{ k: 'Duration', v: p.dur >= 1000 ? (p.dur / 1000).toFixed(2) + ' s' : Math.round(p.dur) + ' ms', hl: true }, { k: 'Starts at', v: Math.round(p.t0) + ' ms' }, ...Object.entries(p.attrs).slice(0, 4).map(([k, v]) => ({ k, v: typeof v === 'number' ? v.toLocaleString('en-US') : esc(v), hl: k === 'error' })), { k: 'Whole request cost', v: money(traceCost(T)) }], foot: p.err ? 'An error span. Without tracing you would only see "the bot was slow".' : 'Click any span. Model calls usually dominate; tools are the usual surprise.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The metrics dashboard', tag: 'Play',
        body: `<p>Traces explain one request; <b>metrics</b> summarise thousands. Watch <b>p95 latency</b> (the slow tail users feel), <b>error rate</b>, <b>tokens</b>, <b>cost</b> and <b>cache hit rate</b>, with alerts on thresholds.</p>
               <p>Turn up the traffic, then break something.</p>`,
        note: ['Why p95, not the average', 'An average hides the tail. If p50 is 1.6 s but p95 is 6 s, one user in twenty waits 6 s or more. Every number here is computed from the simulated requests.'],
        scene(api) { dashScene(api, false); },
        code: st => code('Percentiles from raw latencies', ['import numpy as np', '', 'lat = np.array(window_latencies)        # last few minutes', 'p50, p95 = np.percentile(lat, [50, 95])', 'error_rate = errors / requests', 'cache_hit = cache_read_tokens / input_tokens_total', '', 'if p95 > 5.0 or error_rate > 0.05:', '    page_on_call("chat API degraded")'], (st.dash && st.dash.m && (st.dash.m.p95 > 5 || st.dash.m.er > .05)) ? [7, 8] : [3]),
        panel: st => { const m = st.dash && st.dash.m; return m ? { title: 'Right now', rows: [{ k: 'Traffic', v: st.rpm + ' req/min' }, { k: 'p50 / p95', v: m.p50.toFixed(2) + ' / ' + m.p95.toFixed(2) + ' s', hl: m.p95 > 5 }, { k: 'Errors', v: (m.er * 100).toFixed(1) + '%', hl: m.er > .05 }, { k: 'Cache hits', v: Math.round(m.ch * 100) + '%', hl: m.ch < .3 }, { k: 'Cost per day at this rate', v: money(m.costH * 24) }], foot: 'A broken cache shows up as <b>cost</b> and latency, not as errors. That is why you watch all of them.' } : { title: 'Right now', rows: [] }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Log prompts, redact secrets', tag: 'Play',
        body: `<p>To debug an LLM app you need the actual <b>prompts and outputs</b>. But users paste emails, phone numbers and card numbers. <b>Redact</b> personal data <b>before</b> it reaches your logs, keep full payloads only where access is restricted, and set a retention limit.</p>
               <p>Type anything below and watch the log line.</p>`,
        note: ['Regex is a floor', 'Patterns catch structured data (cards, emails, phones) but miss names and addresses. Teams add named-entity detection or a small model for that, and still treat logs as sensitive.'],
        scene(api) {
          const st = api.st;
          const draw = (keepInput) => {
            const log = { ts: '2026-12-05T10:42:07Z', trace_id: '7f3a9c', model: 'claude-sonnet-5-5', input_tokens: Math.round(st.msg3.length / 4) + 820, prompt: '§P§', output: 'I\'m sorry about the double charge. I\'ve opened a refund request.' };
            const json = esc(JSON.stringify(log, null, 2)).replace('§P§', redact(st.msg3, st.on3));
            const html = `<div class="adv-card"><h5>User message (raw) · PII highlighted</h5><textarea class="ops-in" id="opsIn" rows="3">${esc(st.msg3)}</textarea><div class="ops-log" style="margin-top:6px" id="opsMk">${markPII(st.msg3)}</div></div>
              <div class="adv-card" style="flex:1;overflow:auto"><h5>What gets written to the log</h5><div class="ops-log" id="opsLog">${json}</div></div>`;
            if (keepInput) { api.stage.querySelector('#opsMk').innerHTML = markPII(st.msg3); api.stage.querySelector('#opsLog').innerHTML = json; return; }
            api.svg(`<div class="adv-html">${html}</div>`);
          };
          api.stage.addEventListener('input', e => { if (e.target.id !== 'opsIn') return; st.msg3 = e.target.value; draw(true); api.refresh(); });
          const ov = api.overlay([['email', 'Emails'], ['phone', 'Phones'], ['card', 'Card numbers']].map(([k, n]) => `<button class="sbtn ${st.on3[k] ? 'pri' : ''}" data-k="${k}">${st.on3[k] ? '✓' : '○'} ${n}</button>`).join(''), 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; st.on3[k] = !st.on3[k]; b.classList.toggle('pri', st.on3[k]); b.textContent = (st.on3[k] ? '✓ ' : '○ ') + { email: 'Emails', phone: 'Phones', card: 'Card numbers' }[k]; draw(true); api.refresh(); };
          draw();
        },
        code: st => code('Redact before logging', ['import re', 'PATTERNS = [', '    (re.compile(r"\\b\\d(?:[ -]?\\d){12,15}\\b"), "[CARD]"),', '    (re.compile(r"[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+"), "[EMAIL]"),', '    (re.compile(r"\\+?\\d[\\d ().-]{7,}\\d"), "[PHONE]"),', ']', '', 'def redact(text):', '    for pattern, label in PATTERNS:', '        text = pattern.sub(label, text)', '    return text', '', 'logger.info({"trace_id": tid, "prompt": redact(prompt), "output": redact(output)})'], [st.on3.card ? 2 : -1, st.on3.email ? 3 : -1, st.on3.phone ? 4 : -1, 12].filter(x => x >= 0)),
        panel: st => { const found = k => (st.msg3.match(RX[k][0]) || []).length; return { title: 'PII found in message', rows: [['card', 'Card numbers'], ['email', 'Emails'], ['phone', 'Phone numbers']].map(([k, n]) => ({ k: n, v: found(k) + (found(k) ? (st.on3[k] ? ' · redacted' : ' · LEAKED') : ''), hl: found(k) > 0 && !st.on3[k] })), foot: 'Cards are matched first, so a card number isn\'t mistaken for a phone number.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Feedback feeds the eval set', tag: 'Play',
        body: `<p>Production is your best source of test cases. Collect <b>user feedback</b> (thumbs) and run cheap <b>online evals</b> on live traffic, such as an LLM judge on a sample. When something fails, <b>add it to the eval set</b> so the next prompt change is tested against it.</p>
               <p>Watch the stream and promote the bad ones.</p>`,
        note: ['Closing the loop', 'This is how an <a class="adv-a" href="#/evals">eval set</a> stays realistic: it grows from real failures, not just cases you imagined. Thumbs are sparse and noisy, so combine them with judges and spot checks.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            api.svg(`<div class="adv-html"><div style="display:flex;gap:10px;flex:1;min-height:0">
              <div class="adv-card ops-conv" style="flex:1.6;min-width:0"><h5>Live conversations <span class="adv-tag ill">illustrative</span></h5>${st.conv.slice(-6).reverse().map(c => { const C = CONVS[c.i], j = judge(C), bad = !C[2] || j < 6;
                return `<div class="ops-cv ${bad ? 'bad' : ''}"><span style="font-size:17px">${C[2] ? '👍' : '👎'}</span><div class="q">${esc(C[0])}<i>bot: ${esc(C[1])}</i></div><span class="ops-chip ${j >= 6 ? 'ok' : 'no'}">judge ${j}/10</span><button class="ops-add" data-c="${c.id}" ${c.added || !bad ? 'disabled' : ''}>${c.added ? '✓ added' : bad ? '+ eval set' : 'ok'}</button></div>`; }).join('')}</div>
              <div class="adv-card ops-set" style="flex:1;overflow:auto;min-width:0"><h5>Eval set · ${12 + st.evalset.length} cases</h5><div style="border-left-color:var(--ink3);opacity:.6">12 hand-written cases</div>${st.evalset.map(i => `<div>${CONVS[i][3]}: ${esc(CONVS[i][0])}</div>`).join('')}</div></div></div>`);
          };
          const push = () => { st.conv.push({ id: Date.now() + Math.random(), i: st.ci % CONVS.length, added: false }); st.ci++; if (st.conv.length > 30) st.conv.shift(); draw(); api.refresh(); };
          if (!st.conv.length) for (let k = 0; k < 4; k++) push();
          api.stage.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; const c = st.conv.find(x => String(x.id) === b.dataset.c); if (!c) return; c.added = true; if (!st.evalset.includes(c.i)) st.evalset.push(c.i); draw(); api.refresh(); if (st.evalset.length === 3) api.toast('Your eval set now covers <b>real</b> failures'); });
          const ov = api.overlay(`<button class="sbtn pri" data-a="p">⏸ Pause stream</button><button class="sbtn" data-a="all">Promote all flagged</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'p') { if (t) { clearInterval(t); t = null; b.textContent = '▶ Resume stream'; } else { t = setInterval(push, 1800); b.textContent = '⏸ Pause stream'; } }
            else { st.conv.forEach(c => { const C = CONVS[c.i]; if (!C[2] || judge(C) < 6) { c.added = true; if (!st.evalset.includes(c.i)) st.evalset.push(c.i); } }); draw(); api.refresh(); } };
          t = setInterval(push, 1800); api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => code('Online eval + promotion', ['for conv in sample(live_traffic, rate=0.05):          # 5% sample', '    verdict = client.messages.parse(model="claude-haiku-5-5", max_tokens=16000,', '        messages=[{"role": "user", "content": JUDGE_PROMPT.format(**conv)}],', '        output_format=Verdict).parsed_output', '    log_metric("judge_score", verdict.score)', '    if verdict.score < 6 or conv.thumbs == "down":', '        review_queue.add(conv)                       # a human checks it', '', 'eval_set.add(input=conv.user_msg, expected=fixed_answer)  # after review'], st.evalset.length ? [5, 6, 8] : [1, 2, 3]),
        panel: st => { const seen = st.conv.map(c => CONVS[c.i]); return { title: 'Feedback loop', rows: [{ k: 'Conversations seen', v: st.conv.length }, { k: '👎 from users', v: seen.filter(c => !c[2]).length }, { k: 'Judge score < 6', v: seen.filter(c => judge(c) < 6).length }, { k: 'Promoted to eval set', v: st.evalset.length, hl: true }, { k: 'Categories covered', v: [...new Set(st.evalset.map(i => CONVS[i][3]))].join(', ') || '–' }], foot: 'Judge prompts need their own evals: check that the judge agrees with humans before trusting it.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Canary rollouts catch regressions', tag: 'Play',
        body: `<p>Prompt v2 won on the eval set. Still, ship it to a <b>small slice of traffic</b> first (a canary) and compare live metrics with v1. Here v2 is a little better overall but quietly <b>much worse on refund questions</b>. Over time inputs also <b>drift</b>.</p>
               <p>Start the rollout and watch the error bars shrink.</p>`,
        note: ['Sample size', 'The bars show 95% confidence intervals computed from the simulated counts. With a 1% canary it takes far longer to be sure of a difference, which is the trade-off between safety and speed.'],
        scene(api) {
          const st = api.st; if (!st.canary) st.canary = mkCanary(); let t = null;
          const draw = () => {
            const C = st.canary; let s = `<text class="adv-h" x="30" y="30">THUMBS-UP RATE BY VERSION · ${(C.v1.n + C.v2.n).toLocaleString('en-US')} REQUESTS · CANARY ${st.pct}%</text>`;
            const X0 = 190, X1 = 640, xs = v => X0 + (X1 - X0) * (v - .4) / .6;
            [.4, .5, .6, .7, .8, .9, 1].forEach(v => s += `<line x1="${xs(v)}" x2="${xs(v)}" y1="44" y2="356" stroke="var(--line)"/><text class="adv-s" x="${xs(v)}" y="372" text-anchor="middle">${Math.round(v * 100)}%</text>`);
            const row = (y, lab, A, col) => { if (!A || !A.n) return `<text class="adv-t" x="30" y="${y + 5}">${lab}</text><text class="adv-s" x="${X0}" y="${y + 5}">no traffic yet</text>`; const p = rate(A), e = ci(A), cl = v => Math.max(.4, Math.min(1, v)), lx = xs(cl(p + e)) + 10, left = lx > 560;
              return `<text class="adv-t" x="30" y="${y + 5}">${lab}</text><text class="adv-s" x="30" y="${y + 21}">n = ${A.n.toLocaleString('en-US')}</text><line x1="${xs(cl(p - e))}" x2="${xs(cl(p + e))}" y1="${y}" y2="${y}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity=".35"/><circle cx="${xs(cl(p))}" cy="${y}" r="8" fill="${col}"/><text class="adv-s" x="${left ? xs(cl(p - e)) - 10 : lx}" y="${y + 4}" text-anchor="${left ? 'end' : 'start'}" style="fill:var(--ink)">${(p * 100).toFixed(1)}% ± ${(e * 100).toFixed(1)}</text>`; };
            const sub = (A, k) => A.c[k] ? { n: A.c[k][0], ok: A.c[k][1] } : null;
            s += `<text class="adv-h" x="30" y="62">ALL TRAFFIC</text>` + row(86, 'v1 (current)', C.v1, 'var(--accent)') + row(126, 'v2 (canary)', C.v2, 'var(--on)');
            s += `<text class="adv-h" x="30" y="170">REFUND QUESTIONS ONLY</text>` + row(194, 'v1', sub(C.v1, 'refund'), 'var(--accent)') + row(234, 'v2', sub(C.v2, 'refund'), 'var(--on)');
            if (st.drift) s += `<text class="adv-h" x="30" y="278">NEW-PRODUCT QUESTIONS (DRIFT)</text>` + row(302, 'v1', sub(C.v1, 'new'), 'var(--accent)') + row(338, 'v2', sub(C.v2, 'new'), 'var(--on)');
            const r1 = sub(C.v1, 'refund'), r2 = sub(C.v2, 'refund'), sig = r1 && r2 && r2.n > 30 && rate(r1) - ci(r1) > rate(r2) + ci(r2);
            if (C.rolled) s += `<text class="adv-b adv-pop" x="340" y="400" text-anchor="middle" style="fill:var(--bad)">⟲ Auto-rollback: v2 is significantly worse on refunds. Canary set to 0%.</text>`;
            else if (sig) s += `<text class="adv-b adv-pop" x="340" y="400" text-anchor="middle" style="fill:var(--bad)">Regression detected on refunds (intervals don't overlap)</text>`;
            api.svg(SVG(680, 416, s));
          };
          const tick = () => { const C = st.canary; canaryTick(C, C.rolled ? 0 : st.pct, st.drift); const r1 = C.v1.c.refund, r2 = C.v2.c.refund;
            if (st.auto && !C.rolled && r1 && r2 && r2[0] > 30) { const A = { n: r1[0], ok: r1[1] }, B = { n: r2[0], ok: r2[1] }; if (rate(A) - ci(A) > rate(B) + ci(B)) { C.rolled = true; api.toast('⟲ <b>Rolled back</b> automatically'); } }
            draw(); api.refresh(); if (C.t > 400) stop(); };
          const stop = () => { clearInterval(t); t = null; const b = ov.querySelector('[data-a=run]'); if (b) b.textContent = '▶ Run traffic'; };
          const ov = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run traffic</button><label class="slider">canary <input type="range" min="0" max="6" value="${[1, 5, 10, 25, 50, 100].indexOf(st.pct) + 1}" id="opsC" style="width:80px"><b>${st.pct}%</b></label><button class="sbtn ${st.drift ? 'pri' : ''}" data-a="drift">📈 Drift</button><button class="sbtn ${st.auto ? 'pri' : ''}" data-a="auto">Auto-rollback</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'run') { if (t) return stop(); t = setInterval(tick, 120); b.textContent = '⏸ Pause'; }
            if (a === 'drift') { st.drift = !st.drift; b.classList.toggle('pri', st.drift); }
            if (a === 'auto') { st.auto = !st.auto; b.classList.toggle('pri', st.auto); }
            if (a === 'reset') { stop(); st.canary = mkCanary(); }
            draw(); api.refresh(); };
          ov.oninput = e => { const P = [0, 1, 5, 10, 25, 50, 100]; st.pct = P[+e.target.value]; e.target.nextElementSibling.textContent = st.pct + '%'; api.refresh(); };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => code('Route a slice of traffic to v2', ['import zlib', '', 'def pick_prompt(user_id):', `    if zlib.crc32(user_id.encode()) % 100 < ${st.pct}:  # sticky per user`, '        return PROMPT_V2, "v2"', '    return PROMPT_V1, "v1"', '', 'prompt, version = pick_prompt(user.id)', 'span.set_attribute("prompt.version", version)   # slice metrics by it', '', '# rollback rule: compare per-segment, not just overall', 'if worse_with_confidence(metrics["v2"]["refund"], metrics["v1"]["refund"]):', '    set_canary(0)'], st.canary && st.canary.rolled ? [11, 12] : [3, 8]),
        panel: st => { const C = st.canary; if (!C) return { title: 'Rollout', rows: [] }; return { title: 'Rollout', rows: [{ k: 'Canary share', v: (C.rolled ? 0 : st.pct) + '%', hl: C.rolled }, { k: 'v1 overall', v: C.v1.n ? (rate(C.v1) * 100).toFixed(1) + '%' : '–' }, { k: 'v2 overall', v: C.v2.n ? (rate(C.v2) * 100).toFixed(1) + '%' : '–' }, { k: 'v2 on refunds', v: C.v2.c.refund ? (C.v2.c.refund[1] / C.v2.c.refund[0] * 100).toFixed(0) + '%' : '–', hl: true }, { k: 'Input drift', v: st.drift ? 'new topic 25%' : 'none' }], foot: 'Overall v2 looks <b>better</b>. Only the per-segment view shows the refund regression. Always slice your metrics.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Cost control: route, cache, budget', tag: 'Deep dive',
        body: `<p>Most traffic is easy. Send easy requests to a small, cheap model and only hard ones to a big one: a <b>router</b>. Add <b>prompt caching</b> for shared prefixes, and a <b>budget</b> with alerts so a bug or abuse can't burn money overnight.</p>
               <p>Move the threshold and watch cost and quality.</p>`,
        note: ['Illustrative quality', 'Prices are real list prices (per million input / output tokens: Opus $4/$20, Sonnet $2/$10, Haiku $0.10/$0.50). The quality curves are made up. Measure your own with evals before routing.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = routerStats(st); let s = `<text class="adv-h" x="30" y="30">160 SAMPLE REQUESTS BY DIFFICULTY → ROUTED MODEL</text>`;
            const X0 = 30, X1 = 650, xs = d => X0 + (X1 - X0) * d;
            REQS.forEach((d, i) => { const m = route(d, st.thr, st.hard); s += `<circle cx="${xs(d)}" cy="${56 + (i * 37 % 64)}" r="5" fill="${MC[m]}" opacity=".85"/>`; });
            s += `<line x1="${xs(st.thr)}" x2="${xs(st.thr)}" y1="44" y2="130" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><text class="adv-s" x="${xs(st.thr) + 6}" y="142" style="fill:var(--ink)">threshold ${st.thr.toFixed(2)}</text>`;
            if (st.hard) s += `<line x1="${xs(.75)}" x2="${xs(.75)}" y1="44" y2="130" stroke="${MC['claude-opus-5-5']}" stroke-width="2" stroke-dasharray="3 3"/>`;
            s += `<text class="adv-s" x="${X0}" y="158">easy</text><text class="adv-s" x="${X1}" y="158" text-anchor="end">hard</text>`;
            Object.keys(MC).forEach((m, i) => s += `<circle cx="${180 + i * 150}" cy="154" r="5" fill="${MC[m]}"/><text class="adv-s" x="${190 + i * 150}" y="158">${m.split('-')[1]} ${S.cnt[m] || 0}</text>`);
            const bar = (y, lab, v, mx, col, txt) => `<text class="adv-t" x="30" y="${y - 8}">${lab}</text><rect class="adv-box" x="30" y="${y}" width="620" height="30" rx="7"/><rect x="30" y="${y}" width="${Math.max(3, 620 * Math.min(1, v / mx))}" height="30" rx="7" style="fill:${col};transition:width .3s"/><text class="adv-b" x="40" y="${y + 21}" style="fill:${v / mx > .25 ? '#fff' : 'var(--ink)'};${v / mx > .25 ? '' : `transform:translateX(${620 * v / mx}px)`}">${txt}</text>`;
            const mx = Math.max(S.base, st.budget * 1.2);
            s += bar(204, 'Cost per day with routing' + (st.cache6 ? ' + caching' : ''), S.day, mx, S.day > st.budget ? 'var(--bad)' : 'var(--accent)', money(S.day));
            s += bar(266, 'Cost per day, everything on Opus, no cache', S.base, mx, 'var(--ink3)', money(S.base));
            s += `<line x1="${30 + 620 * st.budget / mx}" x2="${30 + 620 * st.budget / mx}" y1="196" y2="304" stroke="var(--bad)" stroke-width="2.5"/><text class="adv-s" x="${30 + 620 * st.budget / mx + 6}" y="314" style="fill:var(--bad)">↑ budget ${money(st.budget)}/day</text>`;
            s += `<text class="adv-t" x="30" y="332">Task success (illustrative)</text><text class="adv-b" x="30" y="358" style="fill:${S.q < S.qb - .03 ? 'var(--bad)' : 'var(--accent)'};font-size:20px">${(S.q * 100).toFixed(1)}%</text><text class="adv-s" x="120" y="356">vs ${(S.qb * 100).toFixed(1)}% all-Opus</text>`;
            s += `<text class="adv-t" x="380" y="332">Saving</text><text class="adv-b" x="380" y="358" style="font-size:20px">${Math.round((1 - S.day / S.base) * 100)}%</text><text class="adv-s" x="440" y="356">at ${kfmt(st.vol)} requests/day</text>`;
            if (S.day > st.budget) s += `<text class="adv-b adv-pop" x="340" y="398" text-anchor="middle" style="fill:var(--bad)">🔔 Over budget: alert + fall back to cheaper routing</text>`;
            api.svg(SVG(680, 410, s));
          };
          const ov = api.overlay(`<label class="slider">easy &lt; <input type="range" min="0" max="100" value="${Math.round(st.thr * 100)}" id="opsT" style="width:70px"><b>${st.thr.toFixed(2)}</b></label><button class="sbtn ${st.hard ? 'pri' : ''}" data-a="hard">Opus tier</button><button class="sbtn ${st.cache6 ? 'pri' : ''}" data-a="cache">Cache</button><label class="slider">req/day <input type="range" min="10000" max="1000000" step="10000" value="${st.vol}" id="opsV" style="width:60px"><b>${kfmt(st.vol)}</b></label>`, 'bottom');
          ov.oninput = e => { if (e.target.id === 'opsT') { st.thr = +e.target.value / 100; e.target.nextElementSibling.textContent = st.thr.toFixed(2); } else { st.vol = +e.target.value; e.target.nextElementSibling.textContent = kfmt(st.vol); } draw(); api.refresh(); };
          ov.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const k = b.dataset.a === 'hard' ? 'hard' : 'cache6'; st[k] = !st[k]; b.classList.toggle('pri', st[k]); draw(); api.refresh(); };
          draw();
        },
        code: st => code('A simple model router', ['def pick_model(request):', '    d = difficulty(request)      # cheap classifier: length, topic, tools needed', `    if d < ${st.thr.toFixed(2)}:`, '        return "claude-haiku-5-5"      # $0.10 / $0.50 per M tokens', st.hard ? '    if d > 0.75:' : '    # (no Opus tier)', st.hard ? '        return "claude-opus-5-5"       # $4 / $20' : '', '    return "claude-sonnet-5-5"         # $2 / $10', '', 'if spend_today() > DAILY_BUDGET:', '    alert("LLM budget exceeded"); force_cheaper_routing()'], [2, 3]),
        panel: st => { const S = routerStats(st), per = m => money(reqCost(m, st.cache6)); return { title: 'Per request (2k in, 400 out)', rows: [{ k: 'Haiku', v: per('claude-haiku-5-5') }, { k: 'Sonnet', v: per('claude-sonnet-5-5') }, { k: 'Opus', v: per('claude-opus-5-5') }, { k: 'Blended with routing', v: money(S.day / st.vol), hl: true }, { k: 'Cache', sub: '60% of input cached', v: st.cache6 ? 'on' : 'off' }], foot: 'Routing too aggressively saves money but fails hard requests. Watch the <b>success</b> number as you drag.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Observability for LLM apps: <b>traces</b> with spans per step, <b>metrics</b> like p95 latency, errors, tokens, cost and cache hits, <b>redacted logs</b>, and <b>feedback</b> that grows your eval set. Ship changes behind a <b>canary</b> and slice metrics by segment. Control cost with routing, caching and budgets.</p>
               <p>That completes the course. Go build something.</p>`,
        quiz: [
          { q: 'Users say the bot is "sometimes slow". What finds the cause fastest?', o: ['Average latency', 'A trace showing each span\'s duration', 'Raising max_tokens', 'Switching to a bigger model'], a: 1, why: 'A trace shows which step (retrieval, model call, a tool) took the time on the slow requests.' },
          { q: 'v2 beats v1 overall in a canary. Why still check segments?', o: ['Segments are required by law', 'A regression in one segment can hide inside a better average', 'Segments are cheaper to compute', 'It is not necessary'], a: 1, why: 'Here v2 was better overall but much worse on refund questions.' },
          { q: 'Which pairing cuts cost most safely?', o: ['Send everything to the smallest model', 'Route easy requests to a cheap model, cache shared prefixes, and watch success rates', 'Turn off logging', 'Remove the budget alert'], a: 1, why: 'Routing plus caching saves money; measuring quality keeps it safe.' },
        ],
        scene(api) { dashScene(api, true); },
        code: st => Course.lessons.llmops.steps[1].code(st),
        panel: () => ({ title: 'You learned', rows: [{ k: 'Traces', v: 'spans per step' }, { k: 'Metrics', v: 'p95 · errors · cost · cache' }, { k: 'Logs', v: 'redact PII first' }, { k: 'Feedback', v: '→ eval set' }, { k: 'Releases', v: 'canary + segments' }, { k: 'Cost', v: 'route · cache · budget' }] }),
      },
    ],
  });
})();
