// Lesson · Calling a Model API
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
  K.css('api-css', `svg .api-j{fill:var(--ink);font:600 11.5px var(--mono)} svg .api-k{fill:var(--accent-ink)} svg .api-pk{fill:var(--on);stroke:var(--panel);stroke-width:2}
    svg .api-node rect{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .api-node text{fill:var(--ink);font:800 15px var(--sans)} svg .api-node .api-sd{font:600 11px var(--sans);fill:var(--ink2)}
    svg .api-msg rect{stroke-width:1.6} svg .api-msg text{fill:var(--ink);font:600 12.5px var(--sans)} svg .api-role{font:800 10.5px var(--mono)!important;letter-spacing:.06em}
    svg .api-txt{fill:var(--ink);font:600 14px var(--sans)} svg .api-spin{transform-origin:center;transform-box:fill-box;animation:apispin 1s linear infinite} @keyframes apispin{to{transform:rotate(360deg)}}`);

  const MODELS = { 'claude-opus-5-5': [4, 20], 'claude-sonnet-5-5': [2, 10], 'claude-haiku-5-5': [0.10, 0.50] };
  const MN = Object.keys(MODELS), short = m => m.replace('claude-', '').replace('-5-5', ' 5.5');
  const money = v => v >= 1000 ? '$' + Math.round(v).toLocaleString() : v >= 1 ? '$' + v.toFixed(2) : v >= 0.01 ? '$' + v.toFixed(3) : '$' + v.toFixed(5);
  const cost = (m, inp, out) => (inp * MODELS[m][0] + out * MODELS[m][1]) / 1e6;
  const toks = s => Math.max(1, Math.round(s.length / 4));
  const fmtT = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n);
  const logS = (v, a, b) => Math.round(10 ** (a + (b - a) * v));

  const CHAT = [
    ['Hi! I\'m planning a trip to Japan in April.', 'How exciting! April is cherry-blossom season. Are you thinking of cities, nature, or both?'],
    ['Mostly cities. What should I pack?', 'Layers for 10–20 °C days, comfy walking shoes, a light rain jacket, and a small towel: many restrooms don\'t have paper towels.'],
    ['How many days for Tokyo and Kyoto?', 'A good split is 4 days in Tokyo and 3 in Kyoto, with a day trip to Nara from Kyoto.'],
    ['Remind me, which country am I visiting?', 'Japan! You mentioned an April trip, focused on cities like Tokyo and Kyoto.'],
  ];
  const SYS = 'You are a friendly travel assistant.';
  const STORY = 'Once upon a time, a small robot named Pip found a seed in the cracks of an old parking lot. Every day Pip carried one cup of water across the city, until one spring morning a tiny green leaf unfolded, and Pip learned that slow, patient work can grow something alive.';
  const wrap = (text, w) => { const out = []; let line = ''; text.split(' ').forEach(word => { if ((line + ' ' + word).trim().length > w) { out.push(line.trim()); line = word; } else line += ' ' + word; }); out.push(line.trim()); return out; };

  // rate-limit simulator: 20 requests burst at t=0, token bucket 5 cap, refills 5/s, steps of 0.1 s
  function simulate(backoff, seed) {
    let x = seed; const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const R = Array.from({ length: 20 }, (_, i) => ({ next: i * 0.02, n: 0, ev: [], done: false })); let bucket = 5;
    for (let t = 0; t < 8; t = +(t + 0.1).toFixed(1)) {
      bucket = Math.min(5, bucket + 0.5);
      R.forEach(r => { if (r.done || r.next > t + 1e-9) return;
        if (bucket >= 1) { bucket--; r.ev.push([t, 'ok']); r.done = true; }
        else { r.ev.push([t, 'err']); r.n++; r.next = t + (backoff ? Math.min(4, 0.3 * 2 ** (r.n - 1)) * (0.5 + rnd()) : 0.1); } });
    }
    return R;
  }

  Course.register({
    id: 'apis',
    state: () => ({ sent: 0, chat: 1, model: 'claude-sonnet-5-5', inp: 2000, out: 500, rpd: 1000, cache: true, nreq: 20, tps: 60, lin: 5000, lout: 400, backoff: true, seed: 3 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A request and a response', tag: 'Concept',
        body: `<p>Hosted models run in a data centre. Your program sends an HTTPS <b>request</b> with the model name, a token limit and your <b>messages</b>; the API sends back a <b>response</b> with the model's reply and how many <b>tokens</b> it used.</p>
               <p>Press Send to watch one round trip.</p>`,
        note: ['Simulated', 'This page never contacts a real API. The response shown is a realistic example of the shape you get back.'],
        scene(api) {
          const st = api.st; let tm = null, t = st.sent ? 100 : 0;
          const draw = () => {
            const ph = t / 100;
            let s = `<g class="api-node"><rect x="30" y="40" width="170" height="70" rx="12"/><text x="115" y="72" text-anchor="middle">Your code</text><text class="api-sd" x="115" y="92" text-anchor="middle">Python SDK</text></g>`;
            s += `<g class="api-node"><rect x="520" y="40" width="170" height="70" rx="12"/><text x="605" y="72" text-anchor="middle">Claude API</text><text class="api-sd" x="605" y="92" text-anchor="middle">model on GPUs</text></g>`;
            s += `<line class="aik-ax" x1="200" y1="62" x2="520" y2="62" style="stroke-dasharray:6 5"/><line class="aik-ax" x1="200" y1="88" x2="520" y2="88" style="stroke-dasharray:6 5"/><text class="aik-s" x="360" y="54" text-anchor="middle">POST /v1/messages</text><text class="aik-s" x="360" y="106" text-anchor="middle">200 OK</text>`;
            if (ph > 0 && ph < 0.45) s += `<circle class="api-pk" cx="${200 + ph / 0.45 * 320}" cy="62" r="9"/>`;
            if (ph >= 0.45 && ph < 0.55) s += `<circle cx="605" cy="75" r="40" fill="var(--on)" opacity=".25" class="halo"/>`;
            if (ph >= 0.55 && ph < 1) s += `<circle class="api-pk" cx="${520 - (ph - 0.55) / 0.45 * 320}" cy="88" r="9" style="fill:var(--accent)"/>`;
            const REQ = ['{', '  "model": "claude-opus-5-5",', '  "max_tokens": 16000,', '  "messages": [', '    {"role": "user",', '     "content": "What is the capital', '                 of France?"}', '  ]', '}'];
            const RES = ['{', '  "type": "message",', '  "role": "assistant",', '  "content": [{"type": "text",', '    "text": "The capital of France', '             is Paris."}],', '  "stop_reason": "end_turn",', '  "usage": {"input_tokens": 14,', '            "output_tokens": 10}', '}'];
            s += `<rect class="aik-card" x="30" y="140" width="320" height="300" rx="12"/><text class="aik-s" x="46" y="164">REQUEST</text>`;
            REQ.forEach((l, i) => s += `<text class="api-j" x="46" y="${192 + i * 22}" xml:space="preserve">${esc(l)}</text>`);
            s += `<rect class="aik-card ${ph >= 1 ? 'acc' : ''}" x="370" y="140" width="320" height="300" rx="12"/><text class="aik-s" x="386" y="164">RESPONSE (example)</text>`;
            if (ph >= 1) RES.forEach((l, i) => s += `<text class="api-j aik-fade" x="386" y="${192 + i * 22}" xml:space="preserve">${esc(l)}</text>`);
            else s += `<text class="aik-s" x="386" y="200">${ph > 0 ? 'waiting…' : 'press Send'}</text>`;
            api.svg(K.svg(720, 460, s));
          };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(`<button class="sbtn pri" id="api-send">Send request ➜</button>`, 'bottom');
          o.querySelector('#api-send').onclick = () => { clearInterval(tm); t = 0; tm = setInterval(() => { t += 2.5; if (t >= 100) { t = 100; clearInterval(tm); st.sent++; api.refresh(); } draw(); }, 30); };
          draw();
        },
        code: () => K.code('The basic call (Anthropic Python SDK)', ['import anthropic', 'client = anthropic.Anthropic()  # ANTHROPIC_API_KEY', '', 'response = client.messages.create(', '    model="claude-opus-5-5",', '    max_tokens=16000,', '    system="You are a helpful assistant.",', '    messages=[{"role": "user",', '               "content": "Capital of France?"}],', ')', 'for block in response.content:', '    if block.type == "text":', '        print(block.text)', 'print(response.usage.input_tokens,', '      response.usage.output_tokens)'], [3, 10, 11, 12]),
        panel: st => ({ title: 'Round trip', rows: [{ k: 'Requests sent', v: st.sent }, { k: 'stop_reason', sub: 'why it stopped', v: st.sent ? 'end_turn' : '–', hl: !!st.sent }, { k: 'max_tokens', sub: 'output cap', v: '16000' }],
          foot: '<code>stop_reason</code> is <code>"max_tokens"</code> if the reply hit your cap and got cut off. Always check it.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Conversations resend history', tag: 'Play',
        body: `<p>The API is <b>stateless</b>: it remembers nothing between calls. A chat works because your code sends the <b>whole conversation so far</b> every time, alternating <code>user</code> and <code>assistant</code> roles.</p>
               <p>Send messages and watch each request grow.</p>`,
        note: ['Hidden cost', 'Turn 10 of a chat re-sends turns 1 to 9 as input tokens. Long chats get steadily more expensive per message.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="aik-s" x="24" y="30">messages = [ … ]  · what request ${st.chat || '#'} contains</text>`, y = 44;
            s += `<g class="api-msg"><rect x="24" y="${y}" width="420" height="30" rx="8" style="fill:color-mix(in srgb,#a855c4 16%,var(--panel));stroke:#a855c4"/><text class="api-role" x="36" y="${y + 19}" style="fill:#a855c4">SYSTEM</text><text x="104" y="${y + 19}">${esc(SYS)}</text></g>`; y += 36;
            for (let i = 0; i < st.chat; i++) [['USER', CHAT[i][0], '#16867d'], ['ASSISTANT', CHAT[i][1], '#e08a00']].forEach(([r, txt, c], k) => {
              if (k === 1 && i === st.chat - 1) { r = 'REPLY ↩'; }
              const L = wrap(txt, 46).slice(0, 2), h = 14 + L.length * 16;
              s += `<g class="api-msg aik-fade"><rect x="24" y="${y}" width="420" height="${h}" rx="8" style="fill:color-mix(in srgb,${c} 14%,var(--panel));stroke:${c};${r.startsWith('REPLY') ? 'stroke-dasharray:5 4' : ''}"/><text class="api-role" x="36" y="${y + 19}" style="fill:${c}">${r}</text>${L.map((l, j) => `<text x="122" y="${y + 19 + j * 16}">${esc(l)}</text>`).join('')}</g>`; y += h + 6; });
            const sizes = []; let acc = toks(SYS);
            for (let i = 0; i < st.chat; i++) { acc += toks(CHAT[i][0]); sizes.push(acc); acc += toks(CHAT[i][1]); }
            s += `<rect class="aik-card" x="464" y="44" width="236" height="360" rx="12"/><text class="aik-s" x="478" y="68">INPUT TOKENS PER REQUEST</text>`;
            const mx = 130;
            sizes.forEach((v, i) => { const h = v / mx * 260; s += `<rect class="aik-bar ${i === sizes.length - 1 ? 'on' : ''}" x="${488 + i * 52}" y="${370 - h}" width="40" height="${h}" rx="6"/><text class="aik-m" x="${508 + i * 52}" y="${362 - h}" text-anchor="middle">${v}</text><text class="aik-s" x="${508 + i * 52}" y="390" text-anchor="middle">#${i + 1}</text>`; });
            api.svg(K.svg(720, 430, s));
          };
          const o = api.overlay(`<button class="sbtn pri" id="api-next">Send next message</button><button class="sbtn" id="api-rs">New chat</button>`, 'bottom');
          o.querySelector('#api-next').onclick = () => { if (st.chat < CHAT.length) { st.chat++; draw(); api.refresh(); if (st.chat === 4) api.toast('It “remembers” Japan only because <b>you resent turn 1</b>'); } };
          o.querySelector('#api-rs').onclick = () => { st.chat = 0; draw(); api.refresh(); };
          draw();
        },
        code: st => { const L = ['messages = []', 'def chat(user_text):', '    messages.append({"role": "user",', '                     "content": user_text})', '    response = client.messages.create(', '        model="claude-sonnet-5-5",', '        max_tokens=16000,', `        system="${SYS}",`, '        messages=messages,   # ALL turns', '    )', '    reply = response.content[0].text', '    messages.append({"role": "assistant",', '                     "content": reply})', '    return reply', '', `# len(messages) now = ${st.chat * 2}`]; return K.code('A chat loop keeps the history', L, [8, 11]); },
        panel: st => { let acc = toks(SYS), total = 0; for (let i = 0; i < st.chat; i++) { acc += toks(CHAT[i][0]); total += acc; acc += toks(CHAT[i][1]); }
          return { title: 'This chat', rows: [{ k: 'Turns', v: st.chat }, { k: 'Messages in list', v: st.chat * 2 }, { k: 'Input tokens billed', sub: 'all requests', v: total, hl: true }], foot: 'Token counts here are estimated at ~4 characters per token.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Tokens cost money', tag: 'Play',
        body: `<p>You pay per token, priced per million. <b>Input</b> tokens (what you send) are cheaper than <b>output</b> tokens (what the model writes), and bigger models cost more.</p>
               <p>Pick a model and drag the sliders to price your app.</p>`,
        note: ['Prices', 'Per million tokens, input / output: Opus 5.5 $4 / $20, Sonnet 5.5 $2 / $10, Haiku 5.5 $0.10 / $0.50.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const per = cost(st.model, st.inp, st.out), day = per * st.rpd;
            let s = `<text class="aik-s" x="30" y="34">${st.inp.toLocaleString()} input + ${st.out.toLocaleString()} output tokens · ${st.rpd.toLocaleString()} requests/day</text>`;
            s += `<rect class="aik-card acc" x="30" y="50" width="660" height="110" rx="14"/><text class="aik-s" x="50" y="78">${short(st.model).toUpperCase()}</text>`;
            [['per request', per], ['per day', day], ['per month', day * 30]].forEach(([l, v], i) => s += `<text class="aik-h" x="${50 + i * 220}" y="${120}" style="font-size:26px">${money(v)}</text><text class="aik-s" x="${50 + i * 220}" y="142">${l}</text>`);
            s += `<text class="aik-s" x="30" y="196">MONTHLY COST BY MODEL (same traffic)</text>`;
            const vals = MN.map(m => cost(m, st.inp, st.out) * st.rpd * 30), mx = Math.max(...vals);
            MN.forEach((m, i) => { const y = 210 + i * 62, w = Math.max(3, vals[i] / mx * 420);
              s += `<g data-id="${m}"><text class="aik-b" x="30" y="${y + 26}" style="${m === st.model ? 'fill:var(--accent)' : ''}">${short(m)}</text><rect class="aik-track" x="150" y="${y + 6}" width="420" height="30" rx="7"/><rect class="aik-bar ${m === st.model ? 'on' : ''}" x="150" y="${y + 6}" width="${w}" height="30" rx="7"/><text class="aik-m" x="580" y="${y + 26}">${money(vals[i])}</text></g>`;
              const inC = st.inp * MODELS[m][0] / 1e6, outC = st.out * MODELS[m][1] / 1e6; s += `<text class="aik-s" x="150" y="${y + 52}">input ${Math.round(inC / (inC + outC) * 100)}% · output ${Math.round(outC / (inC + outC) * 100)}% of cost</text>`; });
            api.svg(K.svg(720, 410, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.model = g.dataset.id; draw(); api.refresh(); } });
          const sl = (id, lab, v, a, b) => `<span class="slider">${lab} <input type="range" min="0" max="1" step="0.01" value="${(Math.log10(v) - a) / (b - a)}" id="${id}" style="width:90px"></span>`;
          const o = api.overlay(sl('api-in', 'in', st.inp, 2, 5.3) + sl('api-out', 'out', st.out, 1, 4.3) + sl('api-r', 'req/day', st.rpd, 0, 5), 'bottom');
          o.querySelector('#api-in').oninput = e => { st.inp = logS(+e.target.value, 2, 5.3); draw(); api.refresh(); };
          o.querySelector('#api-out').oninput = e => { st.out = logS(+e.target.value, 1, 4.3); draw(); api.refresh(); };
          o.querySelector('#api-r').oninput = e => { st.rpd = logS(+e.target.value, 0, 5); draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Cost from response.usage', ['PRICE = {   # $ per million tokens (in, out)', '    "claude-opus-5-5": (4.00, 20.00),', '    "claude-sonnet-5-5": (2.00, 10.00),', '    "claude-haiku-5-5": (0.10, 0.50),', '}', 'def cost(model, usage):', '    p_in, p_out = PRICE[model]', '    return (usage.input_tokens * p_in +', '            usage.output_tokens * p_out) / 1e6', '', `# ${short(st.model)}: ${money(cost(st.model, st.inp, st.out))} per request`], [1 + MN.indexOf(st.model), 10]),
        panel: st => ({ title: 'Price per request', rows: MN.map(m => ({ k: short(m), sub: `$${MODELS[m][0]} / $${MODELS[m][1]}`, v: money(cost(m, st.inp, st.out)), hl: m === st.model })), foot: 'Click a bar to switch model. Many apps route easy requests to a small model and hard ones to a big one.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Prompt caching', tag: 'Play',
        body: `<p>Many apps send the <b>same long prefix</b> every time: a manual, a codebase, a long system prompt. <b>Prompt caching</b> stores that processed prefix. Writing it costs about <b>1.25×</b> once; later reads cost about <b>0.1×</b> the normal input price.</p>
               <p>A 50,000-token manual plus a short question per request. Toggle caching.</p>`,
        note: ['Check it worked', 'The response\'s <code>usage.cache_read_input_tokens</code> tells you how many input tokens were served from the cache. Cached prefixes expire after a few minutes without use.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = MODELS[st.model][0] / 1e6, DOC = 50000, Q = 200, N = st.nreq;
            const plain = n => n * (DOC + Q) * p, cached = n => n ? (DOC * 1.25 + Q) * p + (n - 1) * (DOC * 0.1 + Q) * p : 0;
            const mx = plain(50), X = n => 70 + n / 50 * 400, Y = v => 380 - v / mx * 300;
            let s = `<rect class="aik-card" x="30" y="30" width="460" height="390" rx="12"/><text class="aik-s" x="46" y="54">CUMULATIVE INPUT COST · ${short(st.model)}</text>`;
            let a = '', b = ''; for (let n = 0; n <= 50; n++) { a += `${X(n)},${Y(plain(n))} `; b += `${X(n)},${Y(cached(n))} `; }
            s += `<polyline points="${a}" fill="none" stroke="var(--bad)" stroke-width="3" style="opacity:${st.cache ? 0.4 : 1}"/><polyline points="${b}" fill="none" stroke="var(--accent)" stroke-width="3" style="opacity:${st.cache ? 1 : 0.35}"/>`;
            s += `<line class="aik-grid" x1="${X(N)}" y1="70" x2="${X(N)}" y2="380"/><circle cx="${X(N)}" cy="${Y(st.cache ? cached(N) : plain(N))}" r="8" fill="var(--on)"/>`;
            s += `<text class="aik-s" x="${X(36) - 10}" y="${Y(plain(36)) - 6}" text-anchor="end" style="fill:var(--bad)">no cache</text><text class="aik-s" x="${X(36)}" y="${Y(cached(36)) - 10}" style="fill:var(--accent)">cached</text>`;
            s += `<text class="aik-s" x="70" y="404">request 1</text><text class="aik-s" x="470" y="404" text-anchor="end">request 50</text>`;
            const sav = 1 - cached(N) / plain(N);
            s += `<text class="aik-s" x="510" y="54">AFTER ${N} REQUESTS</text><text class="aik-t" x="510" y="86">No cache</text><text class="aik-h" x="510" y="112" style="fill:var(--bad)">${money(plain(N))}</text><text class="aik-t" x="510" y="150">With cache</text><text class="aik-h" x="510" y="176" style="fill:var(--accent)">${money(cached(N))}</text><text class="aik-t" x="510" y="214">Saved</text><text class="aik-h" x="510" y="242" style="font-size:30px">${Math.round(sav * 100)}%</text>`;
            s += `<text class="aik-s" x="510" y="290">Request 1 pays the 1.25×</text><text class="aik-s" x="510" y="308">write, so caching only pays</text><text class="aik-s" x="510" y="326">off from request 2 onward.</text>`;
            api.svg(K.svg(720, 440, s));
          };
          const o = api.overlay(`<button class="sbtn ${st.cache ? 'act' : ''}" id="api-c">Caching: ${st.cache ? 'ON' : 'OFF'}</button><span class="slider">requests <input type="range" min="1" max="50" value="${st.nreq}" id="api-n" style="width:180px"><b id="api-nv">${st.nreq}</b></span>`, 'bottom');
          o.querySelector('#api-c').onclick = e => { st.cache = !st.cache; e.target.textContent = 'Caching: ' + (st.cache ? 'ON' : 'OFF'); e.target.classList.toggle('act', st.cache); draw(); api.refresh(); };
          o.querySelector('#api-n').oninput = e => { st.nreq = +e.target.value; o.querySelector('#api-nv').textContent = st.nreq; draw(); api.refresh(); if (st.nreq === 1 && st.cache) api.toast('One request: caching <b>costs extra</b> (the 1.25× write)'); };
          draw();
        },
        code: st => K.code('Caching a long system prompt', ['LONG_DOC = open("manual.txt").read()', '', 'response = client.messages.create(', '    model="claude-opus-5-5",', '    max_tokens=16000,', ...(st.cache ? ['    cache_control={"type": "ephemeral"},'] : []), '    system=LONG_DOC,', '    messages=[{"role": "user", "content": question}],', ')', ...(st.cache ? ['print(response.usage.cache_read_input_tokens)', '# 0 on the first call, ~50000 afterwards'] : ['# every call re-processes all 50k tokens'])], st.cache ? [5, 9] : [8]),
        panel: st => { const p = MODELS[st.model][0]; return { title: 'Input price per million', rows: [{ k: 'Normal input', v: '$' + p.toFixed(2) }, { k: 'Cache write', sub: '≈1.25×', v: '$' + (p * 1.25).toFixed(3) }, { k: 'Cache read', sub: '≈0.1×', v: '$' + (p * 0.1).toFixed(3), hl: true }], foot: 'Cache hits also cut latency: the model skips re-reading the prefix.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Streaming', tag: 'Play',
        body: `<p>A model writes one token at a time, so a long reply can take many seconds. Without streaming your user stares at a spinner. With <b>streaming</b>, tokens are sent the moment they're generated, and text appears almost at once.</p>
               <p>Run both side by side.</p>`,
        note: ['Same total time', 'Streaming doesn\'t make the model faster. It shrinks the <b>time to first token</b>, which is what makes an app feel responsive.'],
        scene(api) {
          const st = api.st; let tm = null, t = -1;
          const W = STORY.split(' '), TTFT = 0.6;
          const draw = () => {
            const n = t < TTFT ? 0 : Math.min(W.length, Math.floor((t - TTFT) * st.tps * 0.75)), done = n >= W.length;
            let s = '';
            [['WAIT FOR THE WHOLE REPLY', 0], ['STREAM TOKENS AS THEY COME', 1]].forEach(([lab, c]) => { const x = 20 + c * 350;
              s += `<rect class="aik-card ${c && n ? 'acc' : ''}" x="${x}" y="20" width="330" height="380" rx="12"/><text class="aik-s" x="${x + 16}" y="44">${lab}</text>`;
              const show = c ? n : done ? W.length : 0;
              if (!show && t >= 0) s += `<g transform="translate(${x + 165},200)"><circle class="api-spin" r="22" fill="none" stroke="var(--accent)" stroke-width="5" stroke-dasharray="90 50"/></g><text class="aik-s" x="${x + 165}" y="250" text-anchor="middle">waiting… ${t.toFixed(1)} s</text>`;
              wrap(W.slice(0, show).join(' '), 38).forEach((l, i) => { if (show) s += `<text class="api-txt" x="${x + 16}" y="${76 + i * 22}">${esc(l)}</text>`; });
              if (c && n && !done) s += `<text class="aik-s" x="${x + 16}" y="386" style="fill:var(--accent)">first words after ${TTFT} s</text>`; });
            s += `<text class="aik-t" x="360" y="430" text-anchor="middle">${t < 0 ? 'Press Run' : `t = ${t.toFixed(1)} s · ${Math.round(n / 0.75)} tokens generated`}</text>`;
            api.svg(K.svg(720, 450, s));
          };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(`<button class="sbtn pri" id="api-run">▶ Run</button><span class="slider">speed <input type="range" min="15" max="150" value="${st.tps}" id="api-tps" style="width:150px"><b id="api-tv">${st.tps}</b> tok/s</span>`, 'bottom');
          o.querySelector('#api-run').onclick = () => { clearInterval(tm); t = 0; tm = setInterval(() => { t += 0.05; draw(); if (t > TTFT + W.length / 0.75 / st.tps + 0.2) { clearInterval(tm); api.toast('Same finish time, but streaming <b>felt</b> instant'); } }, 50); };
          o.querySelector('#api-tps').oninput = e => { st.tps = +e.target.value; o.querySelector('#api-tv').textContent = st.tps; api.refresh(); };
          draw();
        },
        code: () => K.code('Streaming with the SDK', ['with client.messages.stream(', '    model="claude-opus-5-5",', '    max_tokens=64000,', '    messages=[{"role": "user",', '               "content": "Write a story"}],', ') as stream:', '    for text in stream.text_stream:', '        print(text, end="", flush=True)'], [6, 7]),
        panel: st => { const tokens = Math.round(STORY.split(' ').length / 0.75); return { title: 'Timing (illustrative)', rows: [{ k: 'Reply length', v: tokens + ' tokens' }, { k: 'Time to first token', sub: 'streaming', v: '0.6 s', hl: true }, { k: 'Time to first word', sub: 'no streaming', v: (0.6 + tokens / st.tps).toFixed(1) + ' s' }], foot: 'For long outputs, streaming is also the safer choice: very long non-streamed requests risk hitting network timeouts.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Where latency comes from', tag: 'Deep dive',
        body: `<p>A request's time splits into parts: the <b>network</b> trip, reading your input (<b>prefill</b>, fast because all input tokens are processed in parallel), and writing the output (<b>decode</b>, slow because it's one token at a time).</p>
               <p>Change the sizes and see which part dominates.</p>`,
        note: ['Rule of thumb', 'Output length usually dominates latency. To speed up an app, ask for shorter answers or use a smaller model before worrying about input size.'],
        scene(api) {
          const st = api.st;
          const SPEED = { 'claude-opus-5-5': [8000, 50], 'claude-sonnet-5-5': [12000, 80], 'claude-haiku-5-5': [25000, 160] };
          const draw = () => {
            let s = `<text class="aik-s" x="30" y="34">${st.lin.toLocaleString()} input tokens · ${st.lout.toLocaleString()} output tokens · speeds are illustrative</text>`;
            const parts = MN.map(m => { const [pf, dc] = SPEED[m]; return [0.15, st.lin / pf, st.lout / dc]; }), mx = Math.max(...parts.map(p => p[0] + p[1] + p[2]));
            MN.forEach((m, i) => { const y = 64 + i * 100, p = parts[i], tot = p[0] + p[1] + p[2]; let x = 150;
              s += `<g data-id="${m}"><text class="aik-b" x="30" y="${y + 30}" style="${m === st.model ? 'fill:var(--accent)' : ''}">${short(m)}</text>`;
              [['network', 'var(--ink3)'], ['prefill', 'var(--accent)'], ['decode', 'var(--on)']].forEach(([l, c], k) => { const w = p[k] / mx * 440; s += `<rect x="${x}" y="${y + 10}" width="${Math.max(1, w)}" height="34" fill="${c}" rx="3"/>`; if (w > 54) s += `<text class="aik-s" x="${x + 6}" y="${y + 31}" style="fill:#fff">${l}</text>`; x += w; });
              s += `<text class="aik-m" x="${x + 8}" y="${y + 31}">${tot.toFixed(1)} s</text><text class="aik-s" x="150" y="${y + 64}">network ${p[0].toFixed(2)} s · prefill ${p[1].toFixed(2)} s · decode ${p[2].toFixed(1)} s</text></g>`; });
            api.svg(K.svg(720, 380, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.model = g.dataset.id; draw(); api.refresh(); } });
          const o = api.overlay(`<span class="slider">input <input type="range" min="0" max="1" step="0.01" value="${(Math.log10(st.lin) - 2) / 3.3}" id="api-li" style="width:130px"></span><span class="slider">output <input type="range" min="0" max="1" step="0.01" value="${(Math.log10(st.lout) - 1) / 3}" id="api-lo" style="width:130px"></span>`, 'bottom');
          o.querySelector('#api-li').oninput = e => { st.lin = logS(+e.target.value, 2, 5.3); draw(); api.refresh(); };
          o.querySelector('#api-lo').oninput = e => { st.lout = logS(+e.target.value, 1, 4); draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Measuring it yourself', ['import time', 't0 = time.perf_counter()', 'first = None', 'with client.messages.stream(', '        model="claude-haiku-5-5",', '        max_tokens=16000,', '        messages=msgs) as stream:', '    for text in stream.text_stream:', '        if first is None:', '            first = time.perf_counter() - t0', 'total = time.perf_counter() - t0', 'print(first, total)   # seconds'], [9, 10]),
        panel: st => ({ title: 'Levers', rows: [{ k: 'Shorter output', v: 'big win', hl: true }, { k: 'Smaller model', v: 'big win' }, { k: 'Prompt caching', v: 'cuts prefill' }, { k: 'Shorter input', v: 'small win' }], foot: 'Real speeds vary with load, region and request; measure your own traffic.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Errors, retries, rate limits', tag: 'Deep dive',
        body: `<p>APIs limit how fast you may call them. Exceed it and you get <b>HTTP 429</b> (rate limited); a busy service may return <b>529</b> (overloaded). The fix is to <b>retry with exponential backoff and jitter</b>: wait longer after each failure, with a random spread.</p>
               <p>20 requests burst at once. Compare strategies.</p>`,
        note: ['Built in', 'The Anthropic SDK already retries connection errors, 429s and 5xx errors with backoff (2 retries by default). Never retry a <b>400</b>: the request itself is wrong.'],
        scene(api) {
          const st = api.st; let tm = null, T = 5;
          const draw = () => {
            const R = simulate(st.backoff, st.seed), X = t => 120 + t / 5 * 560;
            let s = `<text class="aik-s" x="30" y="30">20 REQUESTS · limit ≈ 5 per second · ${st.backoff ? 'exponential backoff + jitter' : 'retry immediately'}</text>`;
            for (let t = 0; t <= 5; t += 1) s += `<line class="aik-grid" x1="${X(t)}" y1="44" x2="${X(t)}" y2="410"/><text class="aik-s" x="${X(t)}" y="426" text-anchor="middle">${t} s</text>`;
            R.forEach((r, i) => { const y = 52 + i * 18; s += `<text class="aik-s" x="110" y="${y + 4}" text-anchor="end">req ${i + 1}</text>`;
              const ev = r.ev.filter(e => e[0] <= Math.min(T, 5)); if (ev.length > 1) s += `<line x1="${X(ev[0][0])}" y1="${y}" x2="${X(ev[ev.length - 1][0])}" y2="${y}" stroke="var(--line)" stroke-width="2"/>`;
              ev.forEach(([t, k]) => s += `<circle cx="${X(t)}" cy="${y}" r="${k === 'ok' ? 6 : 4}" fill="${k === 'ok' ? 'var(--accent)' : 'var(--bad)'}"/>`); });
            s += `<line x1="${X(T)}" y1="44" x2="${X(T)}" y2="410" stroke="var(--on)" stroke-width="2"/>`;
            api.svg(K.svg(720, 440, s));
          };
          api.onLeave(() => clearInterval(tm));
          const run = () => { clearInterval(tm); T = 0; tm = setInterval(() => { T += 0.1; draw(); if (T >= 5) { clearInterval(tm); api.refresh(); } }, 30); };
          const o = api.overlay(`<button class="sbtn ${!st.backoff ? 'act' : ''}" data-b="0">Retry immediately</button><button class="sbtn ${st.backoff ? 'act' : ''}" data-b="1">Backoff + jitter</button><button class="sbtn pri" id="api-go">▶ Replay</button>`, 'bottom');
          o.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { st.backoff = b.dataset.b === '1'; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('act', x === b)); api.refresh(); run(); });
          o.querySelector('#api-go').onclick = () => { st.seed++; run(); };
          draw();
        },
        code: st => K.code('Handling errors in Python', ['import anthropic', 'client = anthropic.Anthropic(max_retries=5)', '', 'try:', '    response = client.messages.create(', '        model="claude-sonnet-5-5",', '        max_tokens=16000, messages=msgs)', 'except anthropic.RateLimitError:   # 429', '    queue_for_later(msgs)', 'except anthropic.APIStatusError as e:', '    log(e.status_code)            # 400, 529...', 'except anthropic.APIConnectionError:', '    ...                           # network'], st.backoff ? [1] : [7, 8]),
        panel: st => { const R = simulate(st.backoff, st.seed), att = R.reduce((a, r) => a + r.ev.length, 0), fail = att - R.filter(r => r.done).length, last = Math.max(...R.map(r => r.ev.length ? r.ev[r.ev.length - 1][0] : 0));
          return { title: st.backoff ? 'Backoff + jitter' : 'Immediate retry', rows: [{ k: 'Total attempts', v: att }, { k: 'Rejected (429)', v: fail, hl: true }, { k: 'All done by', v: last.toFixed(1) + ' s' }], foot: 'Immediate retries hammer the limit and waste attempts. Backoff spreads requests out, so far fewer are rejected.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Request in, response out: <b>messages</b> (with full history), <b>tokens</b> that cost money, <b>caching</b> for repeated prefixes, <b>streaming</b> for speed, and <b>retries</b> for resilience. Watch a streamed reply run up its bill.</p>`,
        quiz: [
          { q: 'How does a chat model “remember” earlier turns?', o: ['The API stores your session', 'Your code resends the full message history each call', 'It fine-tunes on your chat', 'Through cookies'], a: 1, why: 'The Messages API is stateless; the history travels in every request.' },
          { q: 'Which usually costs more per token?', o: ['Input tokens', 'Output tokens', 'They cost the same', 'Cached reads'], a: 1, why: 'For all three models here, output costs 5× input.' },
          { q: 'You get HTTP 429. What should you do?', o: ['Retry instantly in a tight loop', 'Retry later with exponential backoff and jitter', 'Switch to HTTP', 'Give up permanently'], a: 1, why: '429 means slow down. Backoff with jitter spreads retries out.' },
        ],
        scene(api) {
          const st = api.st; let n = 0;
          const W = STORY.split(' ');
          const draw = () => {
            const outT = Math.round(n / 0.75), inT = 42;
            let s = `<rect class="aik-card acc" x="30" y="24" width="660" height="260" rx="12"/><text class="aik-s" x="46" y="48">STREAMING · ${short(st.model)}</text>`;
            wrap(W.slice(0, n).join(' '), 70).forEach((l, i) => s += `<text class="api-txt" x="46" y="${78 + i * 24}">${esc(l)}</text>`);
            [['input tokens', inT], ['output tokens', outT], ['cost so far', money(cost(st.model, inT, outT))]].forEach(([k, v], i) => s += `<rect class="aik-card" x="${30 + i * 224}" y="300" width="212" height="80" rx="12"/><text class="aik-s" x="${46 + i * 224}" y="324">${k.toUpperCase()}</text><text class="aik-h" x="${46 + i * 224}" y="358" style="font-size:24px">${v}</text>`);
            api.svg(K.svg(720, 400, s));
          };
          const tm = setInterval(() => { n = n >= W.length + 12 ? 0 : n + 1; draw(); }, 140); api.onLeave(() => clearInterval(tm));
          const o = api.overlay(MN.map(m => `<button class="sbtn ${m === st.model ? 'act' : ''}" data-m="${m}">${short(m)}</button>`).join(''), 'bottom');
          o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.model = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('act', x === b)); draw(); });
          draw();
        },
      },
    ],
  });
})();
