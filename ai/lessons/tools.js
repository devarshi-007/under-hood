// Lesson · Structured Output & Tool Use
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
  K.css('tl-css', `svg .tl-txt{fill:var(--ink);font:600 14px var(--sans)} svg .tl-j{fill:var(--ink);font:600 12px var(--mono)} svg .tl-lane{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .tl-node rect{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .tl-node.on rect{fill:var(--on-soft);stroke:var(--on);stroke-width:3} svg .tl-node text{fill:var(--ink);font:800 14px var(--sans)} svg .tl-node .tl-sd{font:600 11px var(--mono);fill:var(--ink2)}
    svg .tl-pk{fill:var(--on);stroke:var(--panel);stroke-width:2;transition:all .5s} svg .tl-ok{fill:var(--accent)} svg .tl-bad{fill:var(--bad)}
    svg .tl-blk rect{stroke-width:1.6} svg .tl-blk text{fill:var(--ink);font:600 11.5px var(--mono)}`);
  const wrap = (text, w) => { const out = []; String(text).split('\n').forEach(par => { let line = ''; par.split(' ').forEach(word => { if ((line + ' ' + word).trim().length > w) { out.push(line.trim()); line = word; } else line += ' ' + word; }); out.push(line.trim()); }); return out; };
  const blk = (x, y, w, lines, hue, label) => { const h = 22 + lines.length * 16;
    return { h, s: `<g class="tl-blk"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:color-mix(in srgb,${hue} 13%,var(--panel));stroke:${hue}"/><text x="${x + 10}" y="${y + 15}" style="fill:${hue};font-weight:800;font-size:10.5px">${label}</text>${lines.map((l, i) => `<text x="${x + 10}" y="${y + 31 + i * 16}" xml:space="preserve">${esc(l)}</text>`).join('')}</g>` }; };

  // ---------- 1. free text replies ----------
  const REPLIES = [
    ['It\'s currently 18°C in Paris.', true], ['Paris is at about eighteen degrees right now.', false], ['Temperature: 18 C (feels like 16)', true],
    ['Around 64°F, so pretty mild!', false], ['Mild! Between 16 and 20°C today.', false], ['I don\'t have live data, but April in Paris averages 15°C.', false],
  ];
  const RE = /(\d+)\s*°?\s*C\b/;

  // ---------- 2. structured extraction ----------
  const EMAILS = [
    { t: 'hey!! this is Dana Okafor from Brightline Labs, we\'d love to see a demo next week? reach me at dana@brightline.io. cheers', o: { name: 'Dana Okafor', email: 'dana@brightline.io', company: 'Brightline Labs', wants_demo: true } },
    { t: 'Hi, quick q about pricing for students. – Tom (tom.r@uni.edu) – not looking for a call, just a link pls', o: { name: 'Tom', email: 'tom.r@uni.edu', company: null, wants_demo: false } },
    { t: 'Per our chat: Maria García, CTO at Nordwind GmbH. Schedule the product walkthrough with m.garcia@nordwind.de', o: { name: 'Maria García', email: 'm.garcia@nordwind.de', company: 'Nordwind GmbH', wants_demo: true } },
  ];

  // ---------- 3. tool decision ----------
  const QS = [
    ['What\'s the weather in Paris?', 'tool', { city: 'Paris' }],
    ['Should I take an umbrella in Tokyo today?', 'tool', { city: 'Tokyo' }],
    ['What is 17 × 3?', 'text', '17 × 3 = 51.'],
    ['Write a haiku about rain.', 'text', 'Soft rain on the roof / the city hums a low tune / puddles hold the sky'],
  ];
  const TOOLDEF = ['tools = [{', '    "name": "get_weather",', '    "description": "Current weather for a city.",', '    "input_schema": {', '        "type": "object",', '        "properties": {', '            "city": {"type": "string"},', '        },', '        "required": ["city"],', '    },', '}]'];

  // ---------- 4. the loop ----------
  const LOOP = ['messages = [{"role": "user",', '             "content": "Weather in Paris?"}]', 'while True:', '    response = client.messages.create(', '        model="claude-opus-5-5",', '        max_tokens=16000,', '        tools=tools, messages=messages)', '    if response.stop_reason != "tool_use":', '        break', '    messages.append({"role": "assistant",', '                     "content": response.content})', '    results = [{"type": "tool_result",', '                "tool_use_id": b.id,', '                "content": run_tool(b.name, b.input)}', '               for b in response.content', '               if b.type == "tool_use"]', '    messages.append({"role": "user", "content": results})', 'print(response.content[0].text)'];
  const STAGES = [
    ['You ask', 'Your app puts the user\'s question in messages.', [0, 1], 0],
    ['Claude asks for a tool', 'Claude replies with stop_reason "tool_use" and a tool_use block: get_weather({"city": "Paris"}).', [3, 4, 5, 6], 1],
    ['Keep its request', 'You append Claude\'s reply (with the tool_use block) to messages.', [9, 10], 0],
    ['Your code runs it', 'You call your real get_weather("Paris") function. Claude never runs code itself.', [11, 12, 13, 14, 15], 2],
    ['Send the result', 'You append a user message holding a tool_result with the same tool_use_id.', [16], 0],
    ['Claude answers', 'Claude reads the result and replies with stop_reason "end_turn". The loop ends.', [3, 4, 5, 6, 7, 8, 17], 1],
  ];
  const MSGS = [
    ['user', 'Weather in Paris?', '#16867d'],
    ['assistant', 'tool_use  id=toolu_01  get_weather {"city": "Paris"}', '#e08a00'],
    ['user', 'tool_result  toolu_01  {"temp_c": 18, "sky": "light rain"}', '#5b6ee1'],
    ['assistant', 'It\'s 18 °C with light rain in Paris. Take an umbrella!', '#e08a00'],
  ];
  const msgCount = st => [1, 1, 2, 2, 3, 4][st];

  // ---------- 5. parallel ----------
  const PAR = [['Paris', 0.8, '18 °C, rain'], ['Tokyo', 1.3, '24 °C, sunny'], ['Lima', 0.6, '20 °C, cloudy']];

  // ---------- 6. schema validation (a real, tiny JSON-schema checker) ----------
  const SCHEMA = { type: 'object', properties: { city: { type: 'string' }, units: { type: 'string', enum: ['celsius', 'fahrenheit'] } }, required: ['city'], additionalProperties: false };
  const CANDS = [['Valid', { city: 'Paris', units: 'celsius' }], ['Missing city', { units: 'celsius' }], ['Wrong type', { city: 75 }], ['Bad enum', { city: 'Paris', units: 'kelvin' }], ['Extra field', { city: 'Paris', days: 3 }]];
  function validate(v, sc) {
    const errs = [];
    if (typeof v !== 'object' || v === null || Array.isArray(v)) return ['value must be an object'];
    (sc.required || []).forEach(k => { if (!(k in v)) errs.push(`"${k}" is required`); });
    Object.entries(v).forEach(([k, x]) => {
      const p = sc.properties[k];
      if (!p) { if (sc.additionalProperties === false) errs.push(`"${k}" is not allowed (no extra fields)`); return; }
      if (p.type === 'string' && typeof x !== 'string') errs.push(`"${k}" must be a string, got ${typeof x}`);
      if (p.enum && !p.enum.includes(x)) errs.push(`"${k}" must be one of ${p.enum.join(' / ')}`);
    });
    return errs;
  }

  Course.register({
    id: 'tools',
    state: () => ({ seen: [], cur: -1, email: 0, filled: 0, q: 0, stage: 0, par: true, cand: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Free text is hard for programs', tag: 'Story',
        body: `<p>Your weather app asks a model for the temperature in Paris and needs a <b>number</b>. But the model replies in friendly prose, phrased differently every time, and your parser has to guess.</p>
               <p>Press <b>Ask again</b> and watch a regex try to keep up.</p>`,
        note: ['The real problem', 'Even when the regex “works”, it can grab the wrong number: a range, a forecast, an average. Programs need a <b>contract</b>, not prose.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="aik-s" x="30" y="30">YOUR PARSER</text><text class="tl-j" x="30" y="52">temp = int(re.search(r"(\\d+)\\s*°?\\s*C\\b", reply)[1])</text>`;
            s += `<text class="aik-s" x="30" y="92">MODEL REPLIES (illustrative) · true answer: 18</text>`;
            st.seen.slice(-6).forEach((i, k) => { const [txt] = REPLIES[i], m = txt.match(RE), got = m ? +m[1] : null, ok = got === 18 && REPLIES[i][1], y = 106 + k * 56;
              s += `<g class="${k === Math.min(6, st.seen.length) - 1 ? 'aik-fade' : ''}"><rect class="aik-card" x="30" y="${y}" width="660" height="46" rx="10" style="stroke:${ok ? 'var(--accent)' : 'var(--bad)'};stroke-width:2"/><text class="tl-txt" x="46" y="${y + 28}">“${esc(txt)}”</text>
                <text class="aik-b" x="676" y="${y + 29}" text-anchor="end" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${got === null ? '✗ no match' : ok ? '✓ 18' : '✗ got ' + got}</text></g>`; });
            if (!st.seen.length) s += `<text class="tl-txt" x="30" y="140">Press “Ask again”.</text>`;
            api.svg(K.svg(720, 450, s));
          };
          const o = api.overlay(`<button class="sbtn pri" id="tl-ask">Ask again</button><button class="sbtn" id="tl-clr">Clear</button>`, 'bottom');
          o.querySelector('#tl-ask').onclick = () => { st.cur = (st.cur + 1) % REPLIES.length; st.seen.push(st.cur); draw(); api.refresh(); if (st.seen.length === 6) api.toast('Only <b>2 of 6</b> parsed correctly'); };
          o.querySelector('#tl-clr').onclick = () => { st.seen = []; st.cur = -1; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Fragile parsing', ['import re', '', 'reply = response.content[0].text', 'm = re.search(r"(\\d+)\\s*°?\\s*C\\b", reply)', 'if m is None:', '    raise ValueError("could not parse")', 'temp = int(m[1])   # ...hopefully the right one'], st.seen.length && !REPLIES[st.seen[st.seen.length - 1]][0].match(RE) ? [4, 5] : [3, 6]),
        panel: st => { const ok = st.seen.filter(i => REPLIES[i][1]).length; return { title: 'Parser score', rows: [{ k: 'Replies', v: st.seen.length }, { k: 'Parsed correctly', v: ok, hl: true }, { k: 'Failed or wrong', v: st.seen.length - ok }], foot: 'A 1% failure rate means thousands of broken requests a day at scale.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Structured output', tag: 'Concept',
        body: `<p>Instead, give the model a <b>schema</b>: the exact fields and types you need. With the SDK you describe it as a Pydantic class, and <code>messages.parse</code> returns a ready-made Python object.</p>
               <p>Pick a messy email and extract.</p>`,
        note: ['Why it works', 'With structured outputs the model\'s generation is constrained to the schema, so the JSON parses and has every required field (unless the reply was cut off by max_tokens or refused, so check stop_reason). You still check the values make sense.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const E = EMAILS[st.email], keys = Object.keys(E.o);
            let s = `<rect class="aik-card" x="30" y="24" width="660" height="110" rx="12"/><text class="aik-s" x="46" y="48">INBOX · unstructured text</text>`;
            wrap(E.t, 78).forEach((l, i) => s += `<text class="tl-txt" x="46" y="${74 + i * 22}">${esc(l)}</text>`);
            s += `<text class="aik-b" x="360" y="166" text-anchor="middle" style="fill:var(--ink3)">▼ messages.parse(…, output_format=ContactInfo)</text>`;
            s += `<rect class="aik-card acc" x="30" y="184" width="320" height="230" rx="12"/><text class="aik-s" x="46" y="208">contact (a ContactInfo object)</text>`;
            keys.forEach((k, i) => { const y = 226 + i * 46, v = E.o[k], show = i < st.filled;
              s += `<text class="aik-s" x="46" y="${y + 12}">${k}</text><rect class="aik-track" x="46" y="${y + 18}" width="288" height="22" rx="5"/>${show ? `<text class="tl-j ${i === st.filled - 1 ? 'aik-fade' : ''}" x="54" y="${y + 34}" style="fill:${v === null ? 'var(--ink3)' : 'var(--ink)'}">${esc(v === null ? 'None' : String(v === true ? 'True' : v === false ? 'False' : v))}</text>` : ''}`; });
            s += `<rect class="aik-card" x="370" y="184" width="320" height="230" rx="12"/><text class="aik-s" x="386" y="208">RAW JSON THE MODEL PRODUCED (illustrative)</text>`;
            const J = ['{', ...keys.slice(0, st.filled).map((k, i) => `  "${k}": ${JSON.stringify(E.o[k])}${i < keys.length - 1 ? ',' : ''}`), st.filled >= keys.length ? '}' : '  …'];
            J.forEach((l, i) => s += `<text class="tl-j" x="386" y="${236 + i * 22}" xml:space="preserve">${esc(l.length > 38 ? l.slice(0, 37) + '…' : l)}</text>`);
            api.svg(K.svg(720, 430, s));
          };
          const run = () => { clearInterval(tm); st.filled = 0; draw(); tm = setInterval(() => { st.filled++; draw(); if (st.filled >= 4) { clearInterval(tm); api.refresh(); } }, 380); };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(EMAILS.map((e, i) => `<button class="sbtn ${i === st.email ? 'act' : ''}" data-e="${i}">Email ${i + 1}</button>`).join('') + `<button class="sbtn pri" id="tl-ex">Extract ➜</button>`, 'bottom');
          o.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { st.email = +b.dataset.e; o.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('act', x === b)); run(); });
          o.querySelector('#tl-ex').onclick = run;
          st.filled = 4; draw();
        },
        code: st => K.code('Structured output with Pydantic', ['from pydantic import BaseModel', '', 'class ContactInfo(BaseModel):', '    name: str', '    email: str', '    company: str | None', '    wants_demo: bool', '', 'response = client.messages.parse(', '    model="claude-opus-5-5",', '    max_tokens=16000,', '    messages=[{"role": "user", "content":', '        f"Extract the contact:\\n{email}"}],', '    output_format=ContactInfo,', ')', 'contact = response.parsed_output', `contact.wants_demo   # ${EMAILS[st.email].o.wants_demo ? 'True' : 'False'}`], [13, 15, 16]),
        panel: st => { const o = EMAILS[st.email].o; return { title: 'Parsed object', rows: Object.entries(o).map(([k, v]) => ({ k, v: v === null ? 'None' : v === true ? 'True' : v === false ? 'False' : esc(v), hl: k === 'wants_demo' })), foot: 'Your code now uses <code>contact.email</code> directly: no regex, no guessing.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Tools: the model asks, you act', tag: 'Concept',
        body: `<p>A model can't check today's weather; it only writes text. <b>Tool use</b> fixes that. You describe functions (name, description, input schema). When one would help, the model replies with a <b>tool_use</b> request instead of an answer.</p>
               <p>Ask different questions. When does it reach for the tool?</p>`,
        note: ['The model decides', 'It reads each tool\'s description to judge relevance, so clear names and descriptions matter as much as good prompts.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const [q, kind, out] = QS[st.q];
            let s = `<rect class="aik-card" x="30" y="24" width="660" height="56" rx="12"/><text class="aik-s" x="46" y="46">USER</text><text class="tl-txt" x="46" y="68">${esc(q)}</text>`;
            s += `<g class="tl-node on"><rect x="270" y="104" width="180" height="56" rx="12"/><text x="360" y="130" text-anchor="middle">Claude</text><text class="tl-sd" x="360" y="148" text-anchor="middle">has tools: get_weather</text></g>`;
            s += `<path d="M330,160 C330,190 180,190 180,214" fill="none" stroke="${kind === 'tool' ? 'var(--on)' : 'var(--line)'}" stroke-width="${kind === 'tool' ? 4 : 2}"/><path d="M390,160 C390,190 540,190 540,214" fill="none" stroke="${kind === 'text' ? 'var(--accent)' : 'var(--line)'}" stroke-width="${kind === 'text' ? 4 : 2}"/>`;
            const a = blk(30, 220, 300, kind === 'tool' ? ['{"type": "tool_use",', ' "id": "toolu_01…",', ' "name": "get_weather",', ` "input": ${JSON.stringify(out)}}`] : ['(not used)'], kind === 'tool' ? '#e08a00' : '#8a8a8a', 'TOOL_USE BLOCK');
            const b = blk(390, 220, 300, kind === 'text' ? ['{"type": "text",', ...wrap(` "text": ${JSON.stringify(out)}}`, 34)] : ['(no answer yet: needs data)'], kind === 'text' ? '#16867d' : '#8a8a8a', 'TEXT BLOCK');
            s += `<g style="opacity:${kind === 'tool' ? 1 : 0.4}">${a.s}</g><g style="opacity:${kind === 'text' ? 1 : 0.4}">${b.s}</g>`;
            s += `<text class="aik-h" x="360" y="380" text-anchor="middle">stop_reason = "${kind === 'tool' ? 'tool_use' : 'end_turn'}"</text><text class="aik-t" x="360" y="406" text-anchor="middle">${kind === 'tool' ? 'Your code must now run get_weather and send back the result.' : 'No tool needed: the model answered directly.'}</text>`;
            api.svg(K.svg(720, 430, s));
          };
          const o = api.overlay(QS.map((x, i) => `<button class="sbtn ${i === st.q ? 'act' : ''}" data-q="${i}">${['Paris weather', 'Umbrella in Tokyo?', '17 × 3', 'Haiku'][i]}</button>`).join(''), 'bottom');
          o.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { st.q = +b.dataset.q; o.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('act', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: () => K.code('Describing a tool', TOOLDEF, [1, 2, 3]),
        panel: st => ({ title: 'This question', rows: [{ k: 'Needs live data?', v: QS[st.q][1] === 'tool' ? 'yes' : 'no' }, { k: 'Response block', v: QS[st.q][1] === 'tool' ? 'tool_use' : 'text', hl: true }, { k: 'stop_reason', v: QS[st.q][1] === 'tool' ? 'tool_use' : 'end_turn' }], foot: 'Decisions shown are illustrative of typical model behaviour.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The tool-use loop', tag: 'Play',
        body: `<p>Tool use is a <b>loop in your code</b>: call the model; if it asks for a tool, run it and send back a <b>tool_result</b>; call again; stop when <code>stop_reason</code> is <code>"end_turn"</code>.</p>
               <p>Step through one full round. The code on the right highlights each move.</p>`,
        note: ['Matching ids', 'Every tool_result carries the <code>tool_use_id</code> of the request it answers, so the model knows which result is which.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const [title, desc, , lane] = STAGES[st.stage], LX = [120, 360, 600];
            let s = '';
            [['Your app', 'the loop'], ['Claude API', 'decides'], ['get_weather()', 'your function']].forEach(([t, d], i) => s += `<g class="tl-node ${lane === i ? 'on' : ''}"><rect x="${LX[i] - 95}" y="20" width="190" height="56" rx="12"/><text x="${LX[i]}" y="46" text-anchor="middle">${t}</text><text class="tl-sd" x="${LX[i]}" y="64" text-anchor="middle">${d}</text></g>`);
            s += `<line class="aik-ax" x1="215" y1="48" x2="265" y2="48"/><line class="aik-ax" x1="455" y1="48" x2="505" y2="48"/>`;
            const from = [0, 0, 1, 0, 2, 0][st.stage], to = lane;
            if (from !== to) s += `<line class="aik-flow" x1="${LX[from]}" y1="92" x2="${LX[to]}" y2="92"/><circle class="tl-pk" cx="${LX[to]}" cy="92" r="8"/>`;
            s += `<text class="aik-s" x="30" y="128">STAGE ${st.stage + 1} / ${STAGES.length}</text><text class="aik-h" x="30" y="154">${title}</text>`;
            wrap(desc, 86).forEach((l, i) => s += `<text class="tl-txt" x="30" y="${180 + i * 20}">${esc(l)}</text>`);
            s += `<text class="aik-s" x="30" y="236">messages = [ … ]</text>`;
            let y = 246;
            MSGS.slice(0, msgCount(st.stage)).forEach(([r, t, c], i) => { const b = blk(30, y, 660, wrap(t, 84), c, r.toUpperCase() + (i === 1 || i === 2 ? (i === 1 ? ' · content block' : ' · content block') : '')); s += b.s; y += b.h + 8; });
            if (st.stage === 3) s += `<rect class="aik-card on" x="440" y="114" width="250" height="56" rx="10"/><text class="tl-j" x="452" y="136">get_weather("Paris")</text><text class="tl-j" x="452" y="156" style="fill:var(--accent)">→ {"temp_c": 18, "sky": "light rain"}</text>`;
            api.svg(K.svg(720, 470, s));
          };
          const o = api.overlay(`<button class="sbtn" id="tl-b">◀ Back</button><button class="sbtn pri" id="tl-n">Next stage ▶</button><button class="sbtn" id="tl-r">Restart</button>`, 'bottom');
          o.querySelector('#tl-n').onclick = () => { if (st.stage < STAGES.length - 1) { st.stage++; draw(); api.refresh(); if (st.stage === 5) api.toast('Loop done: two API calls, one tool run'); } };
          o.querySelector('#tl-b').onclick = () => { if (st.stage > 0) { st.stage--; draw(); api.refresh(); } };
          o.querySelector('#tl-r').onclick = () => { st.stage = 0; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('The manual tool-use loop', LOOP, STAGES[st.stage][2]),
        panel: st => ({ title: 'Loop state', rows: [{ k: 'API calls so far', v: st.stage >= 5 ? 2 : st.stage >= 1 ? 1 : 0 }, { k: 'Tool runs', v: st.stage >= 3 ? 1 : 0 }, { k: 'messages length', v: msgCount(st.stage), hl: true }, { k: 'stop_reason', v: st.stage >= 5 ? 'end_turn' : st.stage >= 1 ? 'tool_use' : '–' }],
          foot: '<code>run_tool</code> is your own dispatcher, e.g. a dict from tool names to Python functions.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Parallel tool calls', tag: 'Deep dive',
        body: `<p>Ask “Compare the weather in Paris, Tokyo and Lima” and one response can hold <b>three tool_use blocks</b>. Your code may run them <b>concurrently</b>, then return all three tool_results together in <b>one</b> user message.</p>
               <p>Compare running them one by one with running them at once.</p>`,
        note: ['Why one message', 'All results for one assistant turn go back in a single user message, one tool_result block per tool_use id.'],
        scene(api) {
          const st = api.st; let tm = null, t = 99;
          const draw = () => {
            let s = `<text class="aik-s" x="30" y="30">ONE ASSISTANT RESPONSE · 3 tool_use blocks</text>`;
            PAR.forEach(([c], i) => { const b = blk(30 + i * 225, 42, 210, ['get_weather', `{"city": "${c}"}`], '#e08a00', 'TOOL_USE toolu_0' + (i + 1)); s += b.s; });
            const X = v => 140 + v * 200, total = st.par ? Math.max(...PAR.map(p => p[1])) : PAR.reduce((a, p) => a + p[1], 0);
            s += `<text class="aik-s" x="30" y="148">YOUR CODE RUNS THEM · ${st.par ? 'in parallel' : 'one after another'}</text>`;
            let off = 0;
            PAR.forEach(([c, d], i) => { const y = 162 + i * 44, st0 = st.par ? 0 : off, prog = Math.max(0, Math.min(d, t - st0));
              s += `<text class="aik-b" x="128" y="${y + 21}" text-anchor="end">${c}</text><rect class="aik-track" x="${X(st0)}" y="${y + 4}" width="${d * 200}" height="26" rx="6"/><rect class="aik-bar ${prog >= d ? '' : 'on'}" x="${X(st0)}" y="${y + 4}" width="${prog * 200}" height="26" rx="6"/>${prog >= d ? `<text class="aik-s" x="${X(st0 + d) + 6}" y="${y + 21}">${PAR[i][2]}</text>` : ''}`;
              off += d; });
            for (let v = 0; v <= 2.5; v += 0.5) s += `<text class="aik-s" x="${X(v)}" y="310" text-anchor="middle">${v}s</text>`;
            s += `<line x1="${X(Math.min(t, total))}" y1="156" x2="${X(Math.min(t, total))}" y2="296" stroke="var(--on)" stroke-width="2"/>`;
            if (t >= total) { const b = blk(30, 326, 660, PAR.map(([c, , r], i) => `{"type": "tool_result", "tool_use_id": "toolu_0${i + 1}", "content": "${r}"}`), '#5b6ee1', 'ONE USER MESSAGE · 3 tool_result blocks'); s += b.s; }
            s += `<text class="aik-b" x="690" y="148" text-anchor="end">${t >= total ? 'done in ' + total.toFixed(1) + ' s' : t.toFixed(1) + ' s'}</text>`;
            api.svg(K.svg(720, 430, s));
          };
          const run = () => { clearInterval(tm); t = 0; tm = setInterval(() => { t += 0.05; draw(); const total = st.par ? 1.3 : 2.7; if (t >= total) { clearInterval(tm); t = 99; draw(); api.refresh(); } }, 30); };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(`<button class="sbtn ${!st.par ? 'act' : ''}" data-p="0">One by one</button><button class="sbtn ${st.par ? 'act' : ''}" data-p="1">In parallel</button><button class="sbtn pri" id="tl-go">▶ Run</button>`, 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.par = b.dataset.p === '1'; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('act', x === b)); api.refresh(); run(); });
          o.querySelector('#tl-go').onclick = run;
          draw();
        },
        code: st => K.code('Running tool calls concurrently', ['from concurrent.futures import ThreadPoolExecutor', '', 'calls = [b for b in response.content', '         if b.type == "tool_use"]', ...(st.par ? ['with ThreadPoolExecutor() as pool:', '    outs = list(pool.map(', '        lambda b: run_tool(b.name, b.input), calls))'] : ['outs = [run_tool(b.name, b.input) for b in calls]']), 'results = [{"type": "tool_result",', '            "tool_use_id": b.id, "content": out}', '           for b, out in zip(calls, outs)]', 'messages.append({"role": "user", "content": results})'], st.par ? [4, 5, 6] : [4]),
        panel: st => ({ title: 'Timing', rows: [{ k: 'One by one', v: '2.7 s' }, { k: 'In parallel', v: '1.3 s', hl: st.par }, { k: 'tool_result blocks', sub: 'in one message', v: 3 }], foot: 'Durations are simulated. Real tools (APIs, databases) are often the slowest part of an agent.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Schemas and strict validation', tag: 'Deep dive',
        body: `<p>A tool's <code>input_schema</code> is JSON Schema: types, <b>required</b> fields, allowed <b>enum</b> values, and whether extra fields are allowed. Your code should <b>validate</b> every input before acting on it.</p>
               <p>Try inputs against the real checker running in this page.</p>`,
        note: ['When validation fails', 'Send the error back as a <code>tool_result</code> with <code>"is_error": true</code>. The model reads it and usually fixes its call. Strict schema modes go further and constrain generation so invalid input can\'t be produced.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const [name, v] = CANDS[st.cand], errs = validate(v, SCHEMA);
            let s = `<rect class="aik-card" x="30" y="24" width="320" height="250" rx="12"/><text class="aik-s" x="46" y="48">input_schema</text>`;
            ['{', '  "type": "object",', '  "properties": {', '    "city": {"type": "string"},', '    "units": {"type": "string",', '      "enum": ["celsius",', '               "fahrenheit"]}', '  },', '  "required": ["city"],', '  "additionalProperties": false', '}'].forEach((l, i) => s += `<text class="tl-j" x="46" y="${74 + i * 18}" xml:space="preserve">${esc(l)}</text>`);
            s += `<rect class="aik-card" x="370" y="24" width="320" height="110" rx="12"/><text class="aik-s" x="386" y="48">TOOL INPUT FROM THE MODEL · ${name}</text>`;
            JSON.stringify(v, null, 1).split('\n').forEach((l, i) => s += `<text class="tl-j" x="386" y="${72 + i * 16}" xml:space="preserve">${esc(l)}</text>`);
            s += `<rect class="aik-card ${errs.length ? 'on' : 'acc'}" x="370" y="148" width="320" height="126" rx="12" style="${errs.length ? 'stroke:var(--bad)' : ''}"/><text class="aik-s" x="386" y="172">VALIDATION RESULT</text>`;
            if (!errs.length) s += `<text class="aik-h aik-fade" x="386" y="210" style="fill:var(--accent)">✓ valid</text><text class="tl-txt" x="386" y="240">Safe to run get_weather.</text>`;
            else errs.forEach((e, i) => wrap('✗ ' + e, 36).forEach((l, j) => s += `<text class="tl-txt aik-fade" x="386" y="${200 + i * 40 + j * 18}" style="fill:var(--bad)">${esc(l)}</text>`));
            if (errs.length) { const b = blk(30, 292, 660, [`{"type": "tool_result", "tool_use_id": "toolu_01",`, ` "content": "Invalid input: ${errs[0]}", "is_error": true}`], '#d9534f', 'SENT BACK TO THE MODEL'); s += b.s; }
            else { const b = blk(30, 292, 660, ['{"type": "tool_result", "tool_use_id": "toolu_01",', ' "content": "{\\"temp_c\\": 18, \\"sky\\": \\"light rain\\"}"}'], '#5b6ee1', 'SENT BACK TO THE MODEL'); s += b.s; }
            api.svg(K.svg(720, 380, s));
          };
          const o = api.overlay(CANDS.map((c, i) => `<button class="sbtn ${i === st.cand ? 'act' : ''}" data-c="${i}">${c[0]}</button>`).join(''), 'bottom');
          o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.cand = +b.dataset.c; o.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('act', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => K.code('Validating with Pydantic', ['from typing import Literal', 'from pydantic import BaseModel, ValidationError', '', 'class WeatherInput(BaseModel):', '    model_config = {"extra": "forbid"}', '    city: str', '    units: Literal["celsius", "fahrenheit"] = "celsius"', '', 'is_error = False', 'try:', '    args = WeatherInput.model_validate(block.input)', '    out = get_weather(args.city, args.units)', 'except ValidationError as e:', '    out, is_error = str(e), True'], validate(CANDS[st.cand][1], SCHEMA).length ? [12, 13] : [10, 11]),
        panel: st => { const e = validate(CANDS[st.cand][1], SCHEMA); return { title: 'Checker', rows: [{ k: 'Input', v: CANDS[st.cand][0] }, { k: 'Errors', v: e.length, hl: e.length > 0 }, { k: 'Run the tool?', v: e.length ? 'no' : 'yes' }], foot: 'Validate even with strict schemas: a schema can\'t know that “Atlantis” isn\'t a real city.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p><b>Schemas</b> turn prose into data, and <b>tools</b> let the model act through your code: it asks, you run, you return a <b>tool_result</b>, it answers. Next unit: loops of tools become <b>agents</b>.</p>`,
        quiz: [
          { q: 'Who actually executes a tool like get_weather?', o: ['The model, inside the API', 'Your code', 'The user\'s browser', 'Nobody, it is simulated'], a: 1, why: 'The model only requests the call. Your program runs the function and sends back the result.' },
          { q: 'What stop_reason means the model wants a tool?', o: ['"end_turn"', '"max_tokens"', '"tool_use"', '"error"'], a: 2, why: 'stop_reason "tool_use" means the response contains tool_use blocks to run.' },
          { q: 'How do you return results for three parallel tool calls?', o: ['Three separate API calls', 'One user message with three tool_result blocks', 'Only the first result', 'Inside the system prompt'], a: 1, why: 'All results for one turn go back together, each matched by tool_use_id.' },
        ],
        scene(api) {
          let k = 0;
          const N = [['You ask', 'user message'], ['Claude', 'stop_reason: tool_use'], ['Your code', 'runs get_weather'], ['tool_result', 'back to Claude'], ['Claude', 'stop_reason: end_turn'], ['Answer', '18 °C, light rain']];
          const draw = () => {
            let s = `<text class="aik-s" x="360" y="34" text-anchor="middle">THE TOOL-USE LOOP</text>`;
            N.forEach(([t, d], i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / N.length, x = 360 + Math.cos(a) * 230, y = 230 + Math.sin(a) * 160;
              s += `<g class="tl-node ${i === k % N.length ? 'on' : ''}"><rect x="${x - 85}" y="${y - 28}" width="170" height="56" rx="14"/><text x="${x}" y="${y - 3}" text-anchor="middle">${t}</text><text class="tl-sd" x="${x}" y="${y + 15}" text-anchor="middle">${d}</text></g>`; });
            s += `<ellipse cx="360" cy="230" rx="150" ry="90" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 6"/>`;
            api.svg(K.svg(720, 430, s));
          };
          const tm = setInterval(() => { k++; draw(); }, 900); api.onLeave(() => clearInterval(tm));
          draw();
        },
      },
    ],
  });
})();
