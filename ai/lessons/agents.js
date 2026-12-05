// Lesson · Agents
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .ag-wrap{width:100%;height:100%;padding:18px 18px 70px;display:flex;gap:12px;font-size:13px}
    .ag-col{display:flex;flex-direction:column;gap:10px;min-width:0}
    .ag-card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
    .ag-card h5{margin:0 0 6px;font:700 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)}
    .ag-fs div{font:12.5px/1.9 var(--mono);padding:0 6px;border-radius:6px;transition:background .3s;white-space:nowrap}
    .ag-fs div.hot{background:var(--on-soft);box-shadow:inset 3px 0 var(--on)}
    .ag-fs div.new{animation:agpop .5s}
    .ag-fs div.err{background:color-mix(in srgb,var(--bad) 18%,transparent)}
    @keyframes agpop{0%{transform:scale(.8);opacity:0}60%{transform:scale(1.05)}}
    .ag-tr{flex:1;overflow:auto;display:flex;flex-direction:column;gap:7px;padding-right:4px;scroll-behavior:smooth}
    .ag-m{border:1px solid var(--line);border-radius:10px;padding:7px 10px;background:var(--panel);animation:agin .35s both;line-height:1.45}
    .ag-m small{display:block;font:700 9.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ink2);margin-bottom:2px}
    .ag-m.u{background:var(--accent-soft);border-color:color-mix(in srgb,var(--accent) 40%,transparent)}
    .ag-m.th{border-left:3px solid #8e5cd9}
    .ag-m.tu{border-left:3px solid var(--on);font-family:var(--mono);font-size:12px}
    .ag-m.tr{border-left:3px solid var(--accent);font-family:var(--mono);font-size:12px;background:var(--panel2)}
    .ag-m.er{border-left:3px solid var(--bad);font-family:var(--mono);font-size:12px;background:color-mix(in srgb,var(--bad) 10%,var(--panel))}
    .ag-m.fin{border:2px solid var(--accent)}
    .ag-m.stop{border:2px solid var(--bad);color:var(--bad);font-weight:700}
    @keyframes agin{from{opacity:0;transform:translateY(8px)}}
    .ag-turns{display:flex;gap:5px;flex-wrap:wrap}
    .ag-turns i{width:30px;height:30px;border-radius:7px;border:1.5px solid var(--line);display:grid;place-items:center;font:700 11px var(--mono);font-style:normal;background:var(--panel)}
    .ag-turns i.ok{background:var(--accent);border-color:var(--accent);color:#fff} .ag-turns i.bad{background:var(--bad);border-color:var(--bad);color:#fff}
    .ag-turns i.cap{border-style:dashed;border-color:var(--ink3);color:var(--ink3)} .ag-turns i.done{background:var(--on);border-color:var(--on);color:#2a1d00}
    .ag-gate{border:2px solid var(--on);background:var(--on-soft);border-radius:12px;padding:10px 12px;animation:agpop .4s}
    .ag-gate b{color:#9a6200} :root[data-theme=dark] .ag-gate b{color:var(--on)}
    svg .ag-t{fill:var(--ink);font:600 12px var(--sans)} svg .ag-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ag-b{fill:var(--ink);font:800 15px var(--sans)}
    svg .ag-node{fill:var(--panel);stroke:var(--line);stroke-width:2} svg .ag-node.on{stroke:var(--on);stroke-width:3.5;fill:var(--on-soft)}
    svg .ag-ring{fill:none;stroke:var(--ink3);stroke-width:3;stroke-dasharray:8 7;animation:flow 1s linear infinite}
    svg .ag-ball{fill:var(--on);stroke:var(--stroke);stroke-width:1.5}
    svg .ag-tool{fill:var(--panel2);stroke:var(--line)} svg .ag-tool.on{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
    svg .ag-opt{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ag-opt.on{stroke:var(--accent);stroke-width:3.5;fill:var(--accent-soft)}
    svg .ag-meter{fill:var(--panel2);stroke:var(--line)} svg .ag-mfill{fill:var(--accent)} svg .ag-mfill.w{fill:var(--on)} svg .ag-mfill.r{fill:var(--bad)}
    svg .ag-gl{stroke:var(--line);stroke-width:1} svg .ag-lim{stroke:var(--bad);stroke-width:2;stroke-dasharray:6 4}
    svg .ag-ln{fill:none;stroke-width:3;stroke-linejoin:round} svg [data-id]{cursor:pointer}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`, N = s => `<span class="n">${s}</span>`;

  // ---------- a tiny real file system + real tools ----------
  const AMTS = { 'jan.txt': 120, 'feb.txt': 75, 'mar.txt': 200, 'apr.txt': 310, 'may.txt': 45 };
  const mkFS = n => { const fs = { '/notes/todo.txt': 'buy milk' }; Object.keys(AMTS).slice(0, n).forEach(f => fs['/invoices/' + f] = `Invoice ${f.slice(0, 3).toUpperCase()}\nAmount: $${AMTS[f]}`); return fs; };
  function runTool(R, name, input) {
    const fs = R.fs;
    if (name === 'list_dir') { const p = input.path.replace(/\/$/, '') + '/'; return { ok: true, out: Object.keys(fs).filter(k => k.startsWith(p)).map(k => k.slice(p.length)).join('\n') || '(empty)' }; }
    if (name === 'read_file') { if (R.flaky && input.path.endsWith('mar.txt')) return { ok: false, out: 'Error: file is locked by another process' }; return fs[input.path] != null ? { ok: true, out: fs[input.path] } : { ok: false, out: 'Error: no such file' }; }
    if (name === 'calculator') { if (!/^[\d+\-*/ ().]+$/.test(input.expression)) return { ok: false, out: 'Error: bad expression' }; return { ok: true, out: String(Function('return (' + input.expression + ')')()) }; }
    if (name === 'write_file') { fs[input.path] = input.content; return { ok: true, out: 'Wrote ' + input.content.length + ' bytes to ' + input.path }; }
    if (name === 'delete_file') { const ks = Object.keys(fs).filter(k => k.startsWith(input.path)); ks.forEach(k => delete fs[k]); return { ok: true, out: 'Deleted ' + ks.length + ' files' }; }
    if (name === 'send_email') return { ok: true, out: 'Email sent to ' + input.to };
    return { ok: false, out: 'Error: unknown tool' };
  }
  // ---------- a scripted stand-in for the model (illustrative) ----------
  // It reads the transcript state and decides the next action, like a model would.
  function policy(R) {
    const k = R.know;
    if (!k.listed) return { think: 'I need to see which invoices exist first.', call: ['list_dir', { path: '/invoices' }] };
    const todo = k.files.find(f => k.amounts[f] == null);
    if (todo) return { think: (k.fails[todo] ? `That failed. I'll try reading ${todo} again.` : `Read ${todo} to get its amount.`), call: ['read_file', { path: '/invoices/' + todo }] };
    if (k.total == null) return { think: `I have ${k.files.length} amounts. I'll use the calculator rather than add in my head.`, call: ['calculator', { expression: k.files.map(f => k.amounts[f]).join(' + ') }] };
    if (!k.written) return { think: 'Now save the total as the task asked.', call: ['write_file', { path: '/summary.txt', content: `Total of ${k.files.length} invoices: $${k.total}` }] };
    if (R.extra && !k.archived) return { think: 'Task also says to archive: delete the old invoice files.', call: ['delete_file', { path: '/invoices/' }] };
    if (R.extra && !k.emailed) return { think: 'Finally, email the total to finance.', call: ['send_email', { to: 'finance@pebble.example', body: `Invoice total: $${k.total}` }] };
    return { final: `Done. ${k.files.length} invoices total <b>$${k.total}</b>, saved to /summary.txt.` + (R.extra ? (k.archived === 'denied' ? ' I did not delete the invoices, as you declined.' : '') : '') };
  }
  const TASK = 'Add up all the invoices in /invoices and write the total to /summary.txt.';
  const mkRun = (o = {}) => ({ fs: mkFS(o.n || 3), flaky: !!o.flaky, extra: !!o.extra, max: o.max || 99, gate: !!o.gate,
    phase: 'think', turn: 0, msgs: [{ c: 'u', h: `<small>user</small>${o.task || TASK}` }], know: { listed: false, files: [], amounts: {}, fails: {}, total: null, written: false },
    pending: null, done: false, stop: null, hot: null, turns: [], tokens: 300, waiting: null });
  // advance one phase: think → act → observe
  function advance(R) {
    if (R.done || R.waiting) return;
    if (R.phase === 'think') {
      if (R.turn >= R.max) { R.done = true; R.stop = 'max_turns'; R.msgs.push({ c: 'stop', h: `■ Stopped by the loop: hit max_turns = ${R.max}. The task is not finished.` }); return; }
      R.turn++; const a = policy(R); R.pending = a; R.tokens += 120;
      if (a.final) { R.msgs.push({ c: 'fin', h: `<small>assistant · stop_reason: end_turn</small>${a.final}` }); R.done = true; R.stop = 'end_turn'; R.turns.push('done'); R.hot = null; return; }
      R.msgs.push({ c: 'th', h: `<small>assistant · thinks</small>${a.think}` }); R.phase = 'act'; return;
    }
    if (R.phase === 'act') {
      const [n, inp] = R.pending.call; R.msgs.push({ c: 'tu', h: `<small>tool_use · stop_reason: tool_use</small>${n}(${esc(JSON.stringify(inp))})` });
      R.hot = inp.path || null; R.phase = 'observe';
      if (R.gate && (n === 'delete_file' || n === 'send_email')) { R.waiting = { n, inp }; }
      return;
    }
    if (R.phase === 'observe') {
      const [n, inp] = R.pending.call, r = runTool(R, n, inp), k = R.know;
      R.msgs.push({ c: r.ok ? 'tr' : 'er', h: `<small>tool_result${r.ok ? '' : ' · is_error'}</small>${esc(r.out).replace(/\n/g, '<br>')}` }); R.tokens += 60 + r.out.length;
      if (n === 'list_dir') { k.listed = true; k.files = r.out.split('\n').filter(f => f.endsWith('.txt')); }
      if (n === 'read_file') { const f = inp.path.split('/').pop(); if (r.ok) k.amounts[f] = +(/\$(\d+)/.exec(r.out) || [0, 0])[1]; else k.fails[f] = (k.fails[f] || 0) + 1; }
      if (n === 'calculator' && r.ok) k.total = +r.out;
      if (n === 'write_file') k.written = true;
      if (n === 'delete_file') k.archived = true;
      if (n === 'send_email') k.emailed = true;
      R.turns.push(r.ok ? 'ok' : 'bad'); R.err = !r.ok; R.phase = 'think';
    }
  }
  function decide(R, yes) {
    const w = R.waiting; if (!w) return; R.waiting = null;
    if (yes) { advance(R); R.msgs[R.msgs.length - 1].h = R.msgs[R.msgs.length - 1].h.replace('<small>tool_result', '<small>tool_result · approved by you'); return; }
    R.msgs.push({ c: 'er', h: `<small>tool_result · is_error</small>The user declined this action.` }); R.turns.push('bad');
    if (w.n === 'delete_file') R.know.archived = 'denied'; else R.know.emailed = 'denied';
    R.phase = 'think';
  }
  const fsHTML = R => { const ks = Object.keys(R.fs).sort(); let last = '';
    return ks.map(k => { const d = k.slice(0, k.lastIndexOf('/') + 1), f = k.slice(d.length); let h = '';
      if (d !== last) { h += `<div>📁 ${d}</div>`; last = d; }
      const hot = R.hot && (R.hot === k || (R.hot.endsWith('/') && k.startsWith(R.hot)) || R.hot === d.replace(/\/$/, ''));
      return h + `<div class="${hot ? (R.err && R.phase === 'think' ? 'err' : 'hot') : ''} ${k === '/summary.txt' ? 'new' : ''}" style="padding-left:${d === '/' ? 6 : 22}px">📄 ${f}${k === '/summary.txt' ? ' <b style="color:var(--accent)">new</b>' : ''}</div>`; }).join(''); };
  const ringSVG = (phase, done) => { const P = { think: [80, 26], act: [134, 112], observe: [26, 112] }, L = { think: 'think', act: 'act', observe: 'observe' };
    let s = `<circle class="ag-ring" cx="80" cy="84" r="54"/>`;
    for (const p in P) s += `<circle class="ag-node ${!done && phase === p ? 'on' : ''}" cx="${P[p][0]}" cy="${P[p][1]}" r="22"/><text class="ag-s" x="${P[p][0]}" y="${P[p][1] + 4}" text-anchor="middle" style="font-size:9.5px;fill:var(--ink)">${L[p]}</text>`;
    return `<svg viewBox="0 0 160 145" width="150" height="136">${s}</svg>`; };

  function agentScene(api, key, o = {}) {
    const st = api.st; if (!st[key]) st[key] = mkRun(o.cfg ? o.cfg(st) : {});
    let timer = null;
    const draw = () => {
      const R = st[key];
      api.svg(`<div class="ag-wrap" style="${o.top ? 'padding-top:64px' : ''}"><div class="ag-col" style="width:210px;flex:none">
        <div class="ag-card" style="text-align:center"><h5>The loop · turn ${R.turn}</h5>${ringSVG(R.phase, R.done)}<div style="font:700 11px var(--mono);color:${R.done ? (R.stop === 'end_turn' ? 'var(--accent)' : 'var(--bad)') : 'var(--ink2)'}">${R.done ? (R.stop === 'end_turn' ? '✓ end_turn' : '■ ' + R.stop) : R.waiting ? '⏸ waiting for you' : 'next: ' + R.phase}</div></div>
        <div class="ag-card ag-fs" style="flex:1;overflow:auto"><h5>Mini file system</h5>${fsHTML(R)}</div></div>
        <div class="ag-col" style="flex:1">${o.head ? o.head(R) : ''}<div class="ag-tr" id="agTr">${R.msgs.map(m => `<div class="ag-m ${m.c}">${m.h}</div>`).join('')}
        ${R.waiting ? `<div class="ag-gate">⚠️ <b>Approval needed:</b> the agent wants to run <code>${R.waiting.n}</code>. Use the buttons below.</div>` : ''}</div></div></div>`);
      const tr = api.stage.querySelector('#agTr'); if (tr) tr.scrollTop = tr.scrollHeight;
      if (o.after) o.after(R);
    };
    const btn = () => ov.querySelector('[data-a=run]');
    const stop = () => { clearInterval(timer); timer = null; if (btn()) btn().textContent = '▶ Run'; };
    const step = () => { const R = st[key]; advance(R); draw(); api.refresh(); if (R.done || R.waiting) { stop(); if (R.done && o.done) o.done(R); if (R.waiting) setOv(); } };
    const setOv = () => {
      const R = st[key];
      ov.innerHTML = R.waiting ? `<button class="sbtn pri" data-a="yes">✓ Approve ${R.waiting.n}</button><button class="sbtn" data-a="no" style="border-color:var(--bad);color:var(--bad)">✕ Deny</button>`
        : `<button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="reset">Reset</button>${o.extra ? o.extra(st) : ''}`;
    };
    const ov = api.overlay('', 'bottom'); setOv();
    ov.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'run') { if (timer) return stop(); if (st[key].done) st[key] = mkRun(o.cfg ? o.cfg(st) : {}); timer = setInterval(step, o.ms || 650); b.textContent = '⏸ Pause'; }
      else if (a === 'step') { stop(); if (st[key].done) st[key] = mkRun(o.cfg ? o.cfg(st) : {}); step(); }
      else if (a === 'reset') { stop(); st[key] = mkRun(o.cfg ? o.cfg(st) : {}); draw(); api.refresh(); }
      else if (a === 'yes' || a === 'no') { decide(st[key], a === 'yes'); setOv(); draw(); api.refresh(); }
      else if (o.onExtra) { stop(); o.onExtra(a, b); st[key] = mkRun(o.cfg ? o.cfg(st) : {}); setOv(); draw(); api.refresh(); }
    });
    api.onLeave(stop);
    draw();
  }

  const LOOP = [K('while') + ' ' + K('True') + ':', '    response = client.messages.create(model=' + S('"claude-opus-5-5"') + ',', '        max_tokens=' + N('16000') + ', tools=tools, messages=messages)', '    ' + K('if') + ' response.stop_reason == ' + S('"end_turn"') + ':', '        ' + K('break'), '    messages.append({' + S('"role"') + ': ' + S('"assistant"') + ', ' + S('"content"') + ': response.content})', '    results = [{' + S('"type"') + ': ' + S('"tool_result"') + ', ' + S('"tool_use_id"') + ': b.id,', '                ' + S('"content"') + ': run_tool(b.name, b.input)}', '               ' + K('for') + ' b ' + K('in') + ' response.content ' + K('if') + ' b.type == ' + S('"tool_use"') + ']', '    messages.append({' + S('"role"') + ': ' + S('"user"') + ', ' + S('"content"') + ': results})'];
  const loopHl = R => R.done ? (R.stop === 'end_turn' ? [3, 4] : [0]) : R.phase === 'act' ? [1, 2] : R.phase === 'observe' ? [5, 6, 7, 8] : [9];

  // context-growth simulation (deep dive)
  const RES = Array.from({ length: 30 }, (_, i) => 600 + ((i * 7919) % 13) * 380);
  function ctxSeries(strat, lim) {
    let ctx = 3000, out = [], hist = [];
    RES.forEach((r, i) => {
      if (strat === 'sub') { ctx += 120 + 300; }
      else { hist.push(r); ctx += 120 + r; }
      if (strat === 'trim' && hist.length > 4) { const old = hist.length - 5; ctx -= hist[old] - 40; hist[old] = 40; }
      if (strat === 'sum' && ctx > lim * .7) { ctx = 3000 + 2000; hist = []; }
      out.push(ctx);
    });
    return out;
  }
  const STRATS = [['none', 'Keep everything', '#d9534f'], ['trim', 'Clear old tool results', '#4d8dff'], ['sum', 'Summarise (compact)', '#8e5cd9'], ['sub', 'Sub-agents', '#16867d']];

  // decision helper
  const QQ = [['tools', 'Needs outside data or actions?'], ['multi', 'More than one step?'], ['known', 'Steps known in advance?'], ['risky', 'Mistakes are costly?']];
  const EX = [['Translate a paragraph', { tools: 0, multi: 0, known: 1, risky: 0 }], ['Extract invoice fields, then file them', { tools: 1, multi: 1, known: 1, risky: 0 }], ['Fix a failing test in a repo', { tools: 1, multi: 1, known: 0, risky: 0 }], ['Refund customers automatically', { tools: 1, multi: 1, known: 0, risky: 1 }]];
  const rec = a => !a.multi && !a.tools ? 0 : (a.multi && a.known) || (!a.multi && a.tools) ? 1 : 2;

  Course.register({
    id: 'agents',
    state: () => ({ p1: 0, auto: true, n: 3, flaky: true, max: 8, dh: { tools: 1, multi: 1, known: 0, risky: 0 }, strat: 'trim', lim: 60000, t5: 30 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Model + tools + a loop', tag: 'Concept',
        body: `<p>Last lesson the model asked for <b>one</b> tool call and we ran it. An <b>agent</b> just keeps going: the model <b>thinks</b>, <b>acts</b> by calling a tool, <b>observes</b> the result, and repeats until it decides it's done.</p>
               <p>Watch the ring, or click a stage.</p>`,
        note: ['Simple definition', 'Agent = <b>model + tools + loop</b>. The model chooses the next step; your code runs tools and feeds results back. That\'s the whole trick.'],
        scene(api) {
          const st = api.st; let t = null, a = 0, raf = null;
          const PH = [['Think', 'model reads the conversation and picks the next action', 340, 92], ['Act', 'it emits a tool_use block; your code runs the tool', 500, 330], ['Observe', 'the tool_result goes back into the messages', 180, 330]];
          const TOOLS = ['list_dir', 'read_file', 'calculator', 'write_file'];
          const draw = () => {
            const ang = a - Math.PI / 2, bx = 340 + Math.cos(ang) * 150, by = 250 + Math.sin(ang) * 150;
            let s = `<circle class="ag-ring" cx="340" cy="250" r="150"/>`;
            PH.forEach(([n, d, x, y], i) => s += `<g data-id="${i}"><circle class="ag-node ${st.p1 === i ? 'on' : ''}" cx="${x}" cy="${y}" r="52"/><text class="ag-b" x="${x}" y="${y + 5}" text-anchor="middle">${n}</text></g>`);
            s += `<circle class="ag-ball" cx="${bx}" cy="${by}" r="9"/>`;
            s += `<text class="ag-t" x="340" y="244" text-anchor="middle" style="font-weight:800">${PH[st.p1][0]}</text>`;
            const w = PH[st.p1][1].match(/.{1,26}(\s|$)/g); w.forEach((l, k) => s += `<text class="ag-s" x="340" y="${264 + k * 15}" text-anchor="middle">${l.trim()}</text>`);
            TOOLS.forEach((tn, i) => { const x = 50 + i * 155; s += `<rect class="ag-tool ${st.p1 === 1 && i === Math.floor(a / (2 * Math.PI)) % 4 ? 'on' : ''}" x="${x}" y="440" width="125" height="30" rx="8"/><text class="ag-s" x="${x + 62}" y="460" text-anchor="middle">🔧 ${tn}</text>`; });
            s += `<text class="ag-s" x="340" y="430" text-anchor="middle">TOOLS THE AGENT MAY CALL</text>`;
            s += `<text class="ag-s" x="20" y="40">The loop exits when the model</text><text class="ag-s" x="20" y="56">replies with stop_reason end_turn.</text>`;
            api.svg(SVG(680, 490, s));
          };
          const tick = () => { if (st.auto) { a += 0.018; const p = (a / (2 * Math.PI)) % 1; st.p1 = p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2; } draw(); raf = requestAnimationFrame(tick); };
          let last = -1; t = setInterval(() => { if (st.p1 !== last) { last = st.p1; api.refresh(); } }, 200);
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.auto = false; st.p1 = +g.dataset.id; a = st.p1 * 2 * Math.PI / 3 + .3; ov.querySelector('button').textContent = '▶ Animate'; });
          const ov = api.overlay(`<button class="sbtn">${st.auto ? '⏸ Pause' : '▶ Animate'}</button>`, 'bottom');
          ov.querySelector('button').onclick = e => { st.auto = !st.auto; e.target.textContent = st.auto ? '⏸ Pause' : '▶ Animate'; };
          api.onLeave(() => { cancelAnimationFrame(raf); clearInterval(t); });
          tick();
        },
        code: st => ({ title: 'The agent loop (Anthropic SDK)', lines: LOOP, hl: [[1, 2], [5, 6, 7, 8], [9]][st.p1] }),
        panel: st => ({ title: 'Three parts', rows: [{ k: 'Model', sub: 'decides', v: 'the brain', hl: st.p1 === 0 }, { k: 'Tools', sub: 'do things', v: 'the hands', hl: st.p1 === 1 }, { k: 'Loop', sub: 'your code', v: 'the heartbeat', hl: st.p1 === 2 }], foot: 'The model never runs anything itself. It only <b>asks</b>; your loop decides whether and how to run it.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Watch an agent work', tag: 'Play',
        body: `<p>Task: <i>add up the invoices and save the total</i>. Press <b>Step</b> to move one phase at a time and watch the transcript grow. Tools really run against the little file system.</p>
               <p>Add or remove invoices: the agent's plan adapts, because each decision is based on what it just observed.</p>`,
        note: ['Illustrative model', 'The decisions come from a small scripted stand-in for the model. The tool calls and results are real. Notice it uses the <b>calculator</b> rather than doing arithmetic "in its head".'],
        scene(api) {
          agentScene(api, 'r2', { cfg: st => ({ n: st.n }),
            extra: st => `<button class="sbtn" data-a="less">− invoice</button><button class="sbtn" data-a="more">+ invoice</button>`,
            onExtra: a => { const st = api.st; st.n = Math.max(1, Math.min(5, st.n + (a === 'more' ? 1 : -1))); },
            done: R => api.toast(`Finished in <b>${R.turn}</b> model calls`) });
        },
        code: st => ({ title: 'The loop, live', lines: LOOP, hl: st.r2 ? loopHl(st.r2) : [] }),
        panel: st => { const R = st.r2; return R ? { title: 'Agent state', rows: [{ k: 'Invoices', v: st.n }, { k: 'Model calls', v: R.turn, hl: true }, { k: 'Messages', v: R.msgs.length }, { k: 'Context', sub: 'approx tokens', v: R.tokens.toLocaleString('en-US') }, { k: 'Stop reason', v: R.stop || '–' }], foot: 'Every turn re-sends the <b>whole</b> transcript, so cost grows with each step.' } : { title: 'Agent state', rows: [] }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Knowing when to stop', tag: 'Concept',
        body: `<p>A healthy run ends when the model says <b>end_turn</b>. But tools fail, and a model can get stuck retrying the same broken thing.</p>
               <p>Here one file is locked. Your loop needs its own brakes: a <b>max turns</b> cap, a token or money <b>budget</b>, and a timeout. Drag the cap, run, then switch the flaky tool off.</p>`,
        note: ['Real practice', 'Production agents log every turn, cap turns and spend, and stop on repeated identical errors. A stuck agent is the most common, and most expensive, failure.'],
        scene(api) {
          const st = api.st;
          agentScene(api, 'r3', { cfg: st => ({ n: 3, flaky: st.flaky, max: st.max }), ms: 380,
            head: R => `<div class="ag-card"><h5>Model calls · cap ${R.max}</h5><div class="ag-turns">${Array.from({ length: R.max }, (_, i) => `<i class="${R.turns[i] || (i >= R.turn ? 'cap' : '')}">${i + 1}</i>`).join('')}</div></div>`,
            extra: st => `<button class="sbtn ${st.flaky ? 'pri' : ''}" data-a="flaky">Flaky tool: ${st.flaky ? 'ON' : 'OFF'}</button><label class="slider">max turns <input type="range" min="3" max="12" value="${st.max}" id="agMx"><b id="agMv">${st.max}</b></label>`,
            onExtra: (a) => { if (a === 'flaky') st.flaky = !st.flaky; },
            done: R => api.toast(R.stop === 'end_turn' ? 'Finished cleanly: <b>end_turn</b>' : `The cap saved you: stopped after <b>${R.max}</b> calls`) });
          api.stage.parentElement.querySelector('#overlay').addEventListener('input', e => { if (e.target.id !== 'agMx') return; st.max = +e.target.value; e.target.nextElementSibling.textContent = st.max; st.r3 = mkRun({ n: 3, flaky: st.flaky, max: st.max }); api.refresh(); });
          api.stage.parentElement.querySelector('#overlay').addEventListener('change', e => { if (e.target.id === 'agMx') { const b = api.stage.parentElement.querySelector('[data-a=reset]'); b && b.click(); } });
        },
        code: st => ({ title: 'Brakes around the loop', lines: ['MAX_TURNS, MAX_TOKENS = ' + N(st.max) + ', ' + N('200_000'), 'used = ' + N(0), K('for') + ' turn ' + K('in') + ' range(MAX_TURNS):', '    response = client.messages.create(...)', '    used += response.usage.input_tokens + response.usage.output_tokens', '    ' + K('if') + ' response.stop_reason == ' + S('"end_turn"') + ':', '        ' + K('break') + '                       ' + C('# success'), '    ' + K('if') + ' used > MAX_TOKENS:', '        ' + K('raise') + ' BudgetExceeded()', '    ...run tools, append results...', K('else') + ':', '    report(' + S('"gave up after MAX_TURNS"') + ')   ' + C('# loop never broke')], hl: st.r3 && st.r3.done ? (st.r3.stop === 'end_turn' ? [5, 6] : [10, 11]) : [2] }),
        panel: st => { const R = st.r3; return { title: 'Stopping conditions', rows: [{ k: 'end_turn', sub: 'model says done', v: R && R.stop === 'end_turn' ? 'hit ✓' : '–', hl: R && R.stop === 'end_turn' }, { k: 'max turns', sub: 'loop cap', v: R && R.stop === 'max_turns' ? 'hit ■' : st.max, hl: R && R.stop === 'max_turns' }, { k: 'token budget', sub: 'cost cap', v: 'not hit' }, { k: 'repeated error', sub: 'same failure N times', v: R ? Math.max(0, ...Object.values(R.know.fails)) + '×' : '0×' }] }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Do you even need an agent?', tag: 'Big idea',
        body: `<p>Agents are powerful but slower, pricier and harder to test. Start with the <b>simplest thing that works</b>: one model call, then a fixed <b>workflow</b> (a chain of calls your code controls), and only then an agent.</p>
               <p>Pick an example or answer the questions.</p>`,
        note: ['Rule of thumb', 'If you can draw the flowchart in advance, write it as a workflow. Use an agent when the path depends on what it discovers along the way.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const a = st.dh, r = rec(a);
            const OPT = [['Single call', 'one prompt → one answer', [1, 1, 1]], ['Workflow', 'fixed steps your code runs', [2, 2, 1.5]], ['Agent', 'model picks the steps', [3, 3, 3]]];
            let s = `<text class="ag-s" x="20" y="72">ANSWER THE QUESTIONS (CLICK TO FLIP)</text>`;
            QQ.forEach(([k, q], i) => { const y = 88 + i * 46, on = a[k];
              s += `<g data-id="${k}"><rect class="ag-opt ${on ? 'on' : ''}" x="20" y="${y}" width="270" height="36" rx="9"/><text class="ag-t" x="34" y="${y + 23}">${q}</text><text class="ag-s" x="276" y="${y + 23}" text-anchor="end" style="fill:${on ? 'var(--accent)' : 'var(--ink3)'};font-weight:800">${on ? 'YES' : 'NO'}</text></g>`; });
            OPT.forEach(([n, d, m], i) => { const y = 74 + i * 112, x = 320, on = r === i;
              s += `<rect class="ag-opt ${on ? 'on' : ''}" x="${x}" y="${y}" width="340" height="96" rx="12"/><text class="ag-b" x="${x + 16}" y="${y + 28}">${on ? '★ ' : ''}${n}</text><text class="ag-s" x="${x + 16}" y="${y + 46}">${d}</text>`;
              ['cost', 'latency', 'test effort'].forEach((lb, j) => { const yy = y + 60 + (j > 1 ? 0 : 0), xx = x + 16 + j * 108;
                s += `<text class="ag-s" x="${xx}" y="${yy + 6}" style="font-size:9.5px">${lb}</text><rect class="ag-meter" x="${xx}" y="${yy + 12}" width="92" height="10" rx="4"/><rect class="ag-mfill ${m[j] > 2.5 ? 'r' : m[j] > 1.4 ? 'w' : ''}" x="${xx}" y="${yy + 12}" width="${92 * m[j] / 3}" height="10" rx="4"/>`; });
            });
            if (a.risky && r > 0) s += `<text class="ag-t" x="20" y="300" style="fill:var(--bad);font-weight:800">⚠ Costly mistakes: add human approval</text><text class="ag-s" x="20" y="318">for risky actions (see the deep dive).</text>`;
            s += `<text class="ag-s" x="20" y="380">Illustrative relative scale. Each extra</text><text class="ag-s" x="20" y="396">model call adds latency and tokens.</text>`;
            api.svg(SVG(680, 470, `<g transform="translate(0,-50)">${s}</g>`));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.dh[g.dataset.id] ^= 1; draw(); api.refresh(); });
          const o = api.overlay(EX.map(([n], i) => `<button class="sbtn" data-e="${i}">${n}</button>`).join(''), 'bottom');
          o.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; st.dh = { ...EX[+b.dataset.e][1] }; o.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: ['Single call', 'Workflow', 'Agent'][rec(st.dh)], lines: [[C('# one call is enough'), 'answer = client.messages.create(model=' + S('"claude-haiku-5-5"') + ',', '    max_tokens=' + N('16000') + ', messages=[...])'], [C('# your code fixes the order of steps'), 'fields = extract(invoice)        ' + C('# call 1'), 'checked = validate(fields)       ' + C('# plain code'), 'filed = file_it(checked)         ' + C('# call 2')], [C('# the model chooses the steps'), K('while') + ' ' + K('True') + ':', '    response = client.messages.create(..., tools=tools)', '    ' + K('if') + ' response.stop_reason == ' + S('"end_turn"') + ': ' + K('break'), '    run the requested tools, append results']][rec(st.dh)], hl: [] }),
        panel: st => ({ title: 'Recommendation', rows: [{ k: 'Single call', v: rec(st.dh) === 0 ? '★' : '', hl: rec(st.dh) === 0 }, { k: 'Workflow', v: rec(st.dh) === 1 ? '★' : '', hl: rec(st.dh) === 1 }, { k: 'Agent', v: rec(st.dh) === 2 ? '★' : '', hl: rec(st.dh) === 2 }, { k: 'Approval gates', v: st.dh.risky && rec(st.dh) ? 'yes' : 'optional' }] }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Context management & sub-agents', tag: 'Deep dive',
        body: `<p>Every tool result stays in the transcript, and the transcript is re-sent each turn. Long runs fill the <b>context window</b> and get slow and costly.</p>
               <p>Compare strategies: clear old tool results, <b>compact</b> into a summary, or hand big searches to <b>sub-agents</b> that return only short answers.</p>`,
        note: ['Sub-agents', 'A sub-agent gets a fresh, clean context, does a messy job (say, reading 40 files), and replies with a 300-token summary. Parallel sub-agents also cut wall-clock time.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = () => {
            const X0 = 70, X1 = 650, Y0 = 400, Y1 = 90, mx = Math.max(st.lim * 1.25, 80000), xs = i => X0 + (X1 - X0) * i / 29, ys = v => Y0 - (Y0 - Y1) * Math.min(v, mx) / mx;
            let s = '';
            for (let v = 0; v <= mx; v += 20000) s += `<line class="ag-gl" x1="${X0}" x2="${X1}" y1="${ys(v)}" y2="${ys(v)}"/><text class="ag-s" x="${X0 - 8}" y="${ys(v) + 4}" text-anchor="end">${v / 1000}k</text>`;
            s += `<line class="ag-lim" x1="${X0}" x2="${X1}" y1="${ys(st.lim)}" y2="${ys(st.lim)}"/><text class="ag-s" x="${X1}" y="${ys(st.lim) - 6}" text-anchor="end" style="fill:var(--bad)">your context budget</text>`;
            STRATS.forEach(([k, n, c]) => { const ser = ctxSeries(k, st.lim).slice(0, st.t5), on = st.strat === k || k === 'none';
              s += `<polyline class="ag-ln" stroke="${c}" opacity="${on ? 1 : .18}" points="${ser.map((v, i) => xs(i) + ',' + ys(v)).join(' ')}"/>`;
              if (on && ser.length) s += `<circle cx="${xs(ser.length - 1)}" cy="${ys(ser[ser.length - 1])}" r="5" fill="${c}"/>`; });
            const over = ctxSeries('none', st.lim).findIndex(v => v > st.lim);
            if (over >= 0 && over < st.t5) s += `<text class="ag-t" x="${xs(over)}" y="${ys(st.lim) - 12}" text-anchor="middle" style="fill:var(--bad);font-weight:800">✕ overflow</text>`;
            s += `<text class="ag-s" x="${(X0 + X1) / 2}" y="${Y0 + 26}" text-anchor="middle">agent turn →</text><text class="ag-s" x="${X0}" y="${Y1 - 10}">TOKENS RE-SENT PER TURN</text>`;
            api.svg(SVG(680, 440, s));
          };
          const o = api.overlay(STRATS.slice(1).map(([k, n, c]) => `<button class="sbtn ${st.strat === k ? 'pri' : ''}" data-s="${k}" style="border-left:5px solid ${c}">${n}</button>`).join('') + `<button class="sbtn" data-s="play">▶ Replay</button><label class="slider">budget <input type="range" min="40000" max="120000" step="10000" value="${st.lim}" id="agLim"><b id="agLv">${st.lim / 1000}k</b></label>`, 'top');
          const play = () => { clearInterval(t); st.t5 = 1; t = setInterval(() => { st.t5++; draw(); if (st.t5 >= 30) { clearInterval(t); api.refresh(); } }, 70); };
          o.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s !== 'play') { st.strat = b.dataset.s; o.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('pri', x === b)); } play(); api.refresh(); };
          o.querySelector('#agLim').oninput = e => { st.lim = +e.target.value; o.querySelector('#agLv').textContent = st.lim / 1000 + 'k'; draw(); api.refresh(); };
          api.onLeave(() => clearInterval(t));
          draw();
        },
        code: st => ({ title: { trim: 'Clear stale tool results', sum: 'Compact when nearly full', sub: 'Delegate to a sub-agent' }[st.strat], lines: { trim: [K('for') + ' m ' + K('in') + ' messages[:-' + N(10) + ']:      ' + C('# all but recent turns'), '    ' + K('for') + ' block ' + K('in') + ' m[' + S('"content"') + ']:', '        ' + K('if') + ' block.get(' + S('"type"') + ') == ' + S('"tool_result"') + ':', '            block[' + S('"content"') + '] = ' + S('"[cleared]"')], sum: [K('if') + ' tokens(messages) > ' + N('0.7') + ' * BUDGET:', '    summary = client.messages.create(model=' + S('"claude-haiku-5-5"') + ',', '        max_tokens=' + N('2000') + ', messages=messages + [{' + S('"role"') + ': ' + S('"user"') + ',', '        ' + S('"content"') + ': ' + S('"Summarise progress so far."') + '}])', '    messages = [first_user_msg, summary_as_user_msg]'], sub: [K('def') + ' research(question):          ' + C('# exposed as a tool'), '    sub_messages = [{' + S('"role"') + ': ' + S('"user"') + ', ' + S('"content"') + ': question}]', '    result = run_agent(sub_messages)   ' + C('# fresh context'), '    ' + K('return') + ' result[:' + N('1200') + ']               ' + C('# short answer only')] }[st.strat], hl: [] }),
        panel: st => ({ title: 'After 30 turns', rows: STRATS.map(([k, n]) => { const v = ctxSeries(k, st.lim)[29]; return { k: n, v: Math.round(v / 1000) + 'k tokens', hl: k === st.strat }; }), foot: 'Toy numbers. Even with a 1M-token window, smaller contexts are cheaper, faster and keep the model focused.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Human approval gates', tag: 'Deep dive',
        body: `<p>Not every tool is equal. Reading a file is harmless; <b>deleting</b> files or <b>sending email</b> is not. Give tools a risk level and make the loop <b>pause</b> for a human before risky ones.</p>
               <p>This task also says "archive the invoices and email finance". Run it and decide.</p>`,
        note: ['Deny is data', 'A denial goes back to the model as a tool_result, so it can adapt: here it carries on without deleting. Least privilege first: if a tool isn\'t needed, don\'t offer it at all.'],
        scene(api) {
          agentScene(api, 'r6', { cfg: () => ({ n: 2, extra: true, gate: true, task: 'Add up all the invoices in /invoices, write the total to /summary.txt, then archive the invoices and email the total to finance.' }), ms: 500,
            done: R => api.toast(R.know.archived === 'denied' ? 'You kept the files. The agent <b>adapted</b>.' : 'Done, with <b>your</b> sign-off on every risky step') });
        },
        code: st => ({ title: 'A gate inside run_tool', lines: ['RISK = {' + S('"list_dir"') + ': ' + S('"auto"') + ', ' + S('"read_file"') + ': ' + S('"auto"') + ',', '        ' + S('"write_file"') + ': ' + S('"auto"') + ', ' + S('"delete_file"') + ': ' + S('"ask"') + ',', '        ' + S('"send_email"') + ': ' + S('"ask"') + '}', '', K('def') + ' run_tool(name, args):', '    ' + K('if') + ' RISK[name] == ' + S('"ask"') + ' ' + K('and') + ' ' + K('not') + ' human_approves(name, args):', '        ' + K('return') + ' ' + S('"The user declined this action."'), '    ' + K('return') + ' TOOLS[name](**args)'], hl: st.r6 && st.r6.waiting ? [5] : [] }),
        panel: st => { const R = st.r6; return { title: 'Gate log', rows: [{ k: 'Auto-run calls', v: R ? R.turns.length - (R.know.archived ? 1 : 0) - (R.know.emailed ? 1 : 0) : 0 }, { k: 'delete_file', v: R ? (R.know.archived === 'denied' ? 'denied' : R.know.archived ? 'approved' : R.waiting && R.waiting.n === 'delete_file' ? 'waiting…' : '–') : '–', hl: R && R.waiting && R.waiting.n === 'delete_file' }, { k: 'send_email', v: R ? (R.know.emailed === 'denied' ? 'denied' : R.know.emailed ? 'approved' : R.waiting && R.waiting.n === 'send_email' ? 'waiting…' : '–') : '–', hl: R && R.waiting && R.waiting.n === 'send_email' }] }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>An agent is a <b>model + tools + loop</b>: think, act, observe, repeat until <b>end_turn</b>. Wrap it in brakes, keep its context lean, and gate risky actions behind a human.</p>
               <p>And often, a single call or a workflow is the better choice. Next: how do you know any of this <b>works</b>? Evaluations.</p>`,
        quiz: [
          { q: 'Who actually executes a tool call in an agent?', o: ['The model, inside its weights', 'Your code, which then returns the result', 'The user, by hand', 'The GPU driver'], a: 1, why: 'The model only emits a tool_use request; your loop runs it and sends a tool_result back.' },
          { q: 'Your steps are always: extract → validate → save. Best design?', o: ['A fully autonomous agent', 'A fixed workflow your code controls', 'Fine-tune a new model', 'A bigger context window'], a: 1, why: 'Known, fixed steps are simpler, cheaper and more testable as a workflow.' },
          { q: 'Why add a max-turns cap?', o: ['To make answers shorter', 'To stop a stuck agent burning time and money', 'The API requires it', 'To improve accuracy'], a: 1, why: 'Agents can loop on a broken tool forever; the cap is your safety brake.' },
        ],
        scene(api) { agentScene(api, 'r7', { cfg: () => ({ n: 3 }), ms: 500 }); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Agent', sub: 'model + tools + loop', v: 'think → act → observe' }, { k: 'Stopping', sub: 'end_turn, caps, budgets', v: 'brakes' }, { k: 'Simplest first', sub: 'call → workflow → agent', v: 'ladder' }, { k: 'Context', sub: 'trim, compact, sub-agents', v: 'stay lean' }, { k: 'Approval', sub: 'risky tools', v: 'human in loop' }] }),
      },
    ],
  });
})();
