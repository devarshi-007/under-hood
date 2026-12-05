// Lesson · Retrieval-Augmented Generation
(() => {
  const css = document.createElement('style');
  css.textContent = `#overlay select.sbtn{color:var(--ink);background:var(--panel)}
    .rg-wrap{width:100%;height:100%;padding:62px 22px 70px;display:flex;flex-direction:column;gap:12px;overflow:auto;font-size:14px}
    .rg-wrap.notop{padding-top:20px}
    .rg-doc{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px;line-height:2.05;font-size:14px}
    .rg-doc h5{margin:0 0 4px;font:700 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)}
    .rg-ch{border-radius:6px;padding:2px 3px;box-decoration-break:clone;-webkit-box-decoration-break:clone;transition:background .3s}
    .rg-ch sup{font:800 10px var(--mono);background:var(--ink);color:var(--panel);border-radius:4px;padding:0 4px;margin-right:4px}
    .rg-bars{display:flex;gap:4px;align-items:flex-end;height:46px}
    .rg-bars i{flex:1;border-radius:4px 4px 0 0;min-height:4px;transition:height .3s}
    .rg-chat{display:flex;flex-direction:column;gap:10px}
    .rg-b{max-width:82%;padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:var(--panel);line-height:1.5}
    .rg-b.u{align-self:flex-end;background:var(--accent);color:#fff;border-color:var(--accent)}
    .rg-b.bad{border-color:var(--bad);box-shadow:inset 3px 0 var(--bad)}
    .rg-b.good{border-color:var(--accent);box-shadow:inset 3px 0 var(--accent)}
    .rg-b small{display:block;font:700 10.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ink2);margin-bottom:3px}
    .rg-b.u small{color:#ffffffb0}
    .rg-stamp{display:inline-block;font:800 11px var(--mono);color:var(--bad);border:2px solid var(--bad);border-radius:6px;padding:0 6px;transform:rotate(-4deg);margin-top:6px}
    .rg-cite{font:800 10px var(--mono);background:var(--accent);color:#fff;border-radius:4px;padding:0 4px;margin:0 2px;vertical-align:1px}
    .rg-row{display:flex;gap:12px;align-items:stretch}
    .rg-card{flex:1;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
    .rg-card h5{margin:0 0 6px;font:700 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)}
    .rg-lock{font-size:30px;line-height:1}
    .rg-prompt{background:var(--code-bg);color:var(--code-ink);border-radius:12px;padding:12px 14px;font:12.5px/1.6 var(--mono);white-space:pre-wrap}
    .rg-prompt .t{color:#f0a868} .rg-prompt .c{color:#7d8290}
    .rg-prompt .d{display:block;background:#ffffff10;border-left:3px solid var(--on);padding:2px 8px;margin:3px 0;animation:rgin .5s both}
    @keyframes rgin{from{opacity:0;transform:translateX(-30px)}}
    .rg-cur::after{content:"▍";animation:blink 1s infinite;color:var(--accent)}
    svg .rg-t{fill:var(--ink);font:600 12px var(--sans)} svg .rg-s{fill:var(--ink2);font:600 11px var(--mono)} svg .rg-b2{fill:var(--ink);font:800 13px var(--sans)}
    svg .rg-ax{stroke:var(--line);stroke-width:1.5;fill:none} svg .rg-dot{stroke:var(--stroke);stroke-width:1.5;cursor:pointer;transition:r .2s}
    svg .rg-dot.dim{opacity:.35} svg .rg-ray{stroke:var(--on);stroke-width:2.5;stroke-dasharray:6 5;animation:flow .6s linear infinite}
    svg .rg-q{fill:var(--on);stroke:var(--stroke);stroke-width:1.5}
    svg .rg-bar{fill:var(--accent)} svg .rg-bar.top{fill:var(--on)} svg .rg-trk{fill:var(--panel);stroke:var(--line)}
    svg .rg-box{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .rg-box.on{stroke:var(--on);stroke-width:3;fill:var(--on-soft)}
    svg .rg-link{stroke:var(--ink3);stroke-width:1.5;fill:none} svg .rg-link.on{stroke:var(--on);stroke-width:2.5}
    svg [data-id]{cursor:pointer}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`, N = s => `<span class="n">${s}</span>`;

  // ---------- the private handbook ----------
  const SENT = [
    'Every employee gets 25 days of paid vacation per year, plus public holidays.',
    'Unused vacation days roll over, but only up to 5 days into the next year.',
    'Expense claims over $500 need written approval from your manager before you buy.',
    'Submit receipts in the Ledgerly app within 30 days of spending the money.',
    'You may work remotely up to 2 days per week; agree the days with your team lead.',
    'The office Wi-Fi password changes monthly and is posted at the IT desk on floor 3.',
    'Laptops are replaced every 3 years; request a new laptop through the IT portal.',
    'Report any security incident to the security team within 1 hour of noticing it.',
    'Badge reader error E-4012 means your badge has expired; renew it at reception.',
    'Biscuit, the office dog, visits on Fridays; please do not feed him snacks.',
    'Engineers on call receive a $200 stipend for each week they cover.',
    'Parental leave is 16 weeks at full pay for every new parent.',
  ];
  const words = s => s.split(/\s+/).filter(Boolean).length;
  function chunk(max) {
    const out = []; let cur = [];
    SENT.forEach((s, i) => { if (cur.length && words(cur.map(j => SENT[j]).join(' ') + ' ' + s) > max) { out.push(cur); cur = []; } cur.push(i); });
    if (cur.length) out.push(cur);
    return out.map(ids => ({ ids, text: ids.map(j => SENT[j]).join(' ') }));
  }
  const COL = ['#16867d', '#f4a51c', '#4d8dff', '#d9534f', '#8e5cd9', '#3fa34d', '#e0742b', '#2fb3c7', '#c2499b', '#7a8a2a', '#5a6bd1', '#b0793a'];

  // ---------- toy embedding: 6 topic dimensions ----------
  const DIMS = ['time off', 'money', 'IT', 'office', 'security', 'remote'];
  const LEX = {
    vacat: [1, 0, 0, 0, 0, 0], holiday: [1, 0, 0, 0, 0, 0], leave: [1, 0, 0, 0, 0, 0], parental: [1, 0, 0, 0, 0, 0], roll: [.6, 0, 0, 0, 0, 0], pto: [1, 0, 0, 0, 0, 0], 'time': [.5, 0, 0, 0, 0, 0], 'off': [.5, 0, 0, 0, 0, 0], days: [.4, 0, 0, 0, 0, .2], parent: [.8, 0, 0, 0, 0, 0], baby: [.8, 0, 0, 0, 0, 0],
    paid: [.3, .5, 0, 0, 0, 0], pay: [.2, .7, 0, 0, 0, 0], expens: [0, 1, 0, 0, 0, 0], claim: [0, .8, 0, 0, 0, 0], receipt: [0, 1, 0, 0, 0, 0], money: [0, 1, 0, 0, 0, 0], spend: [0, .8, 0, 0, 0, 0], stipend: [0, 1, 0, 0, 0, 0], '$': [0, .9, 0, 0, 0, 0], buy: [0, .7, 0, 0, 0, 0], cost: [0, .9, 0, 0, 0, 0], approv: [0, .5, 0, 0, 0, 0], reimburs: [0, 1, 0, 0, 0, 0], monitor: [0, .4, .5, 0, 0, 0],
    wi: [0, 0, 1, 0, 0, 0], wifi: [0, 0, 1, 0, 0, 0], password: [0, 0, .8, 0, .3, 0], laptop: [0, 0, 1, 0, 0, 0], it: [0, 0, .7, 0, 0, 0], portal: [0, 0, .7, 0, 0, 0], computer: [0, 0, 1, 0, 0, 0], internet: [0, 0, 1, 0, 0, 0],
    office: [0, 0, 0, 1, 0, 0], desk: [0, 0, .3, .7, 0, 0], floor: [0, 0, 0, .8, 0, 0], dog: [0, 0, 0, 1, 0, 0], biscuit: [0, 0, 0, 1, 0, 0], snack: [0, 0, 0, .9, 0, 0], reception: [0, 0, 0, .6, .3, 0], friday: [0, 0, 0, .5, 0, .2], pet: [0, 0, 0, 1, 0, 0],
    secur: [0, 0, 0, 0, 1, 0], incident: [0, 0, 0, 0, 1, 0], badge: [0, 0, 0, .2, .9, 0], report: [0, 0, 0, 0, .6, 0], expired: [0, 0, 0, 0, .7, 0], hack: [0, 0, .3, 0, 1, 0], phish: [0, 0, .2, 0, 1, 0], breach: [0, 0, 0, 0, 1, 0], error: [0, 0, .3, 0, .4, 0],
    remote: [0, 0, 0, 0, 0, 1], home: [0, 0, 0, 0, 0, 1], wfh: [0, 0, 0, 0, 0, 1], week: [.1, 0, 0, 0, 0, .5], team: [0, 0, 0, 0, 0, .5], call: [0, .2, .3, 0, 0, .4], engineer: [0, 0, .5, 0, 0, .2],
  };
  const toks = s => s.toLowerCase().replace(/\$/g, ' $ ').split(/[^a-z0-9$-]+/).filter(Boolean);
  function embed(s) {
    const v = [0, 0, 0, 0, 0, 0];
    toks(s).forEach(w => { for (const k in LEX) if (w === k || (k.length > 3 && w.startsWith(k))) { LEX[k].forEach((x, i) => v[i] += x); break; } });
    return v;
  }
  const norm = v => Math.hypot(...v);
  const cos = (a, b) => { const na = norm(a), nb = norm(b); return na && nb ? a.reduce((s, x, i) => s + x * b[i], 0) / (na * nb) : 0; };
  // fixed linear projection 6D -> 2D: each topic gets a direction around a hexagon
  const ANG = DIMS.map((_, i) => -Math.PI / 2 + i * Math.PI / 3);
  function proj(v, cx, cy, R, jit = 0) {
    const t = v.reduce((a, b) => a + b, 0) || 1; let x = 0, y = 0;
    v.forEach((w, i) => { x += w / t * Math.cos(ANG[i]); y += w / t * Math.sin(ANG[i]); });
    const ja = jit * 2.4, jr = jit ? 16 + (jit % 4) * 8 : 0; return [cx + x * R + Math.cos(ja) * jr, cy + y * R + Math.sin(ja) * jr];
  }
  function search(chunks, q, k) {
    const qv = embed(q);
    const sc = chunks.map((c, i) => ({ i, s: cos(qv, embed(c.text)) })).sort((a, b) => b.s - a.s);
    return { qv, ranked: sc, top: sc.slice(0, k).filter(x => x.s > 0) };
  }

  // ---------- BM25 + RRF (deep dive) ----------
  const STOP = new Set('a an the in on of to is it what how much do i get my for and or at by be are'.split(' '));
  function bm25(q, docs) {
    const D = docs.map(toks), N0 = D.length, avg = D.reduce((a, d) => a + d.length, 0) / N0, qt = [...new Set(toks(q))].filter(t => !STOP.has(t));
    return D.map((d, i) => {
      let s = 0;
      qt.forEach(t => { const df = D.filter(x => x.includes(t)).length; if (!df) return; const tf = d.filter(x => x === t).length; if (!tf) return;
        const idf = Math.log((N0 - df + .5) / (df + .5) + 1); s += idf * tf * 2.2 / (tf + 1.2 * (.25 + .75 * d.length / avg)); });
      return { i, s };
    }).sort((a, b) => b.s - a.s);
  }

  // illustrative answers
  const QS = [
    { q: 'How many vacation days do I get?', need: [0, 1], bad: 'Most companies offer around 15 to 20 days of paid vacation, and unused days usually expire at the end of the year.', good: n => `You get <b>25 days</b> of paid vacation a year, plus public holidays${n[0]}. Up to <b>5 unused days</b> roll over into next year${n[1]}.` },
    { q: 'Can I expense a $700 monitor?', need: [2], bad: 'Yes. Purchases under $1,000 are normally approved automatically, so just keep the receipt.', good: n => `Yes, but because it is over $500 you need <b>written approval from your manager before you buy</b> it${n[0]}.` },
    { q: 'What does badge error E-4012 mean?', need: [8], bad: 'Error E-4012 usually means the card reader has lost its network connection. Try again in a few minutes.', good: n => `It means your <b>badge has expired</b>. Renew it at reception${n[0]}.` },
    { q: 'Who is Biscuit?', need: [9], bad: 'Biscuit is the name of the company\'s internal chatbot that answers HR questions.', good: n => `Biscuit is <b>the office dog</b>. He visits on Fridays, and please do not feed him snacks${n[0]}.` },
  ];

  const typeInto = (api, el, html, ms = 14) => {
    let i = 0, t = null; const plain = html.replace(/<[^>]+>/g, '');
    el.classList.add('rg-cur');
    t = setInterval(() => { i += 2; if (i >= plain.length) { clearInterval(t); el.innerHTML = html; el.classList.remove('rg-cur'); } else el.textContent = plain.slice(0, i); }, ms);
    api.onLeave(() => clearInterval(t));
    return () => clearInterval(t);
  };

  // scatter of chunks + optional query
  function scatter(st, o = {}) {
    const chunks = chunk(st.cs), cx = 222, cy = 250, R = 150;
    let s = '';
    s += `<polygon class="rg-ax" points="${ANG.map(a => (cx + Math.cos(a) * R) + ',' + (cy + Math.sin(a) * R)).join(' ')}"/>`;
    ANG.forEach((a, i) => { s += `<line class="rg-ax" x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * R}" y2="${cy + Math.sin(a) * R}" stroke-dasharray="3 4"/>`;
      const lx = cx + Math.cos(a) * (R + 22), ly = cy + Math.sin(a) * (R + 16); s += `<text class="rg-s" x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(Math.cos(a)) < .2 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'}">${DIMS[i]}</text>`; });
    const res = o.q ? search(chunks, o.q, o.k) : null, topSet = new Set(res ? res.top.map(x => x.i) : []);
    const pos = chunks.map((c, i) => proj(embed(c.text), cx, cy, R * .86, i + 1));
    if (res && norm(res.qv)) {
      const [qx, qy] = proj(res.qv, cx, cy, R * .86, 0);
      res.top.forEach(x => s += `<line class="rg-ray" x1="${qx}" y1="${qy}" x2="${pos[x.i][0]}" y2="${pos[x.i][1]}"/>`);
      o.qp = [qx, qy];
    }
    chunks.forEach((c, i) => { const [x, y] = pos[i], on = topSet.has(i) || st.pick === i;
      s += `<g data-id="${i}"><circle class="rg-dot ${res && !topSet.has(i) ? 'dim' : ''}" cx="${x}" cy="${y}" r="${on ? 15 : 11}" fill="${COL[i % COL.length]}"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:#fff;font:800 11px var(--mono);pointer-events:none">${i + 1}</text></g>`; });
    if (o.qp) { const [qx, qy] = o.qp; s += `<path class="rg-q" d="M${qx} ${qy - 14} L${qx + 4} ${qy - 4} L${qx + 14} ${qy - 4} L${qx + 6} ${qy + 3} L${qx + 9} ${qy + 13} L${qx} ${qy + 7} L${qx - 9} ${qy + 13} L${qx - 6} ${qy + 3} L${qx - 14} ${qy - 4} L${qx - 4} ${qy - 4}Z"/>`; }
    // right side: list
    const x0 = 430;
    if (res) {
      s += `<text class="rg-s" x="${x0}" y="78">COSINE SIMILARITY TO QUERY</text>`;
      if (!norm(res.qv)) s += `<text class="rg-t" x="${x0}" y="104">No known words in the query.</text><text class="rg-s" x="${x0}" y="122">Try: vacation, laptop, dog, badge…</text>`;
      else res.ranked.slice(0, 8).forEach((r, k) => { const y = 92 + k * 40, top = topSet.has(r.i);
        s += `<g data-id="${r.i}"><circle cx="${x0 + 9}" cy="${y + 11}" r="9" fill="${COL[r.i % COL.length]}"/><text x="${x0 + 9}" y="${y + 15}" text-anchor="middle" style="fill:#fff;font:800 10px var(--mono)">${r.i + 1}</text>`;
        s += `<rect class="rg-trk" x="${x0 + 24}" y="${y + 3}" width="170" height="16" rx="4"/><rect class="rg-bar ${top ? 'top' : ''}" x="${x0 + 24}" y="${y + 3}" width="${Math.max(2, 170 * Math.max(0, r.s))}" height="16" rx="4"/>`;
        s += `<text class="rg-s" x="${x0 + 200}" y="${y + 15}">${r.s.toFixed(2)}</text><text class="rg-s" x="${x0 + 24}" y="${y + 33}" style="font-size:9.5px">${esc(chunks[r.i].text.slice(0, 34))}…</text></g>`; });
    } else if (st.pick != null && chunks[st.pick]) {
      const c = chunks[st.pick], v = embed(c.text);
      s += `<text class="rg-s" x="${x0}" y="78">CHUNK ${st.pick + 1} → VECTOR</text>`;
      DIMS.forEach((d, i) => { const y = 92 + i * 30, mx = Math.max(...v, 1);
        s += `<text class="rg-s" x="${x0}" y="${y + 13}">${d}</text><rect class="rg-trk" x="${x0 + 70}" y="${y}" width="140" height="18" rx="4"/><rect class="rg-bar" x="${x0 + 70}" y="${y}" width="${140 * v[i] / mx}" height="18" rx="4"/><text class="rg-s" x="${x0 + 216}" y="${y + 13}">${v[i].toFixed(1)}</text>`; });
      const lines = c.text.match(/.{1,38}(\s|$)/g) || [];
      lines.slice(0, 7).forEach((l, k) => s += `<text class="rg-t" x="${x0}" y="${290 + k * 17}">${esc(l.trim())}</text>`);
    } else s += `<text class="rg-t" x="${x0}" y="120">Click a dot to see its chunk</text><text class="rg-t" x="${x0}" y="138">and its vector.</text>`;
    return { svg: SVG(680, 480, s), res, chunks };
  }

  Course.register({
    id: 'rag',
    state: () => ({ ask: -1, cs: 20, pick: null, q: 'how many vacation days do I get', k: 2, qi: 0, ragOn: true, sent: false, hq: 0, rr: false, stage: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The model never read your docs', tag: 'Story',
        body: `<p>An LLM learned from public text up to its <b>training cutoff</b>. Your company handbook, your tickets, yesterday's meeting notes: it has <b>never seen them</b>.</p>
               <p>Ask it about them anyway and it often <b>makes up</b> a plausible answer. Click a question.</p>`,
        note: ['Why it guesses', 'A model predicts likely next tokens. "15 to 20 days" is a very likely answer about vacation in general, so out it comes, confidently.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const Q = QS[st.ask];
            api.svg(`<div class="rg-wrap">
              <div class="rg-row"><div class="rg-card"><h5>What the model saw</h5>🌍 Public web, books, code… up to its cutoff date</div>
              <div class="rg-card" style="border-style:dashed"><h5>Pebble &amp; Co. handbook</h5><span class="rg-lock">🔒</span> Private. Never in the training data.</div></div>
              <div class="rg-chat">${Q ? `<div class="rg-b u"><small>You</small>${Q.q}</div><div class="rg-b bad"><small>Model, no access to your docs · illustrative</small><span id="rgA"></span></div>
              <div class="rg-b good" id="rgT" style="display:none"><small>What the handbook actually says</small>${esc(Q.need.map(i => SENT[i]).join(' '))}</div>` : '<div class="rg-b"><small>Model</small>Ask me anything about your company!</div>'}</div></div>`);
            if (Q) { const a = api.stage.querySelector('#rgA'); typeInto(api, a, esc(Q.bad) + '<br><span class="rg-stamp">MADE UP</span>');
              const t = setTimeout(() => { const e = api.stage.querySelector('#rgT'); if (e) e.style.display = ''; }, 2200); api.onLeave(() => clearTimeout(t)); }
          };
          const o = api.overlay(QS.map((q, i) => `<button class="sbtn ${st.ask === i ? 'pri' : ''}" data-q="${i}">${q.q}</button>`).join(''), 'bottom');
          o.onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; st.ask = +b.dataset.q; o.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Asking with no context', lines: [K('import') + ' anthropic', 'client = anthropic.Anthropic()', '', 'response = client.messages.create(', '    model=' + S('"claude-opus-5-5"') + ',', '    max_tokens=' + N('16000') + ',', '    messages=[{' + S('"role"') + ': ' + S('"user"') + ',', '               ' + S('"content"') + ': ' + S('"' + esc(st.ask >= 0 ? QS[st.ask].q : 'How many vacation days do I get?') + '"') + '}],', ')', C('# The model only has its training data to go on.')], hl: [7] }),
        panel: st => ({ title: 'The problem', rows: [{ k: 'Knows public facts', v: 'yes' }, { k: 'Knows your private docs', v: 'no', hl: true }, { k: 'Knows events after cutoff', v: 'no' }, { k: 'Admits it doesn\'t know', v: 'not always' }], foot: 'Fix: <b>retrieve</b> the right passages and put them <b>in the prompt</b>. That\'s RAG.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Chop the docs into chunks', tag: 'Play',
        body: `<p>Step one is <b>chunking</b>: split documents into small passages, so we can later fetch just the few that matter instead of pasting everything.</p>
               <p>Drag the slider. Small chunks are precise but lose context. Big chunks keep context but mix topics together.</p>`,
        note: ['In practice', 'Real systems use a few hundred tokens per chunk, split on headings or paragraphs, often with a little <b>overlap</b> so a fact cut in half still appears whole somewhere.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const ch = chunk(st.cs), mx = Math.max(...ch.map(c => words(c.text)));
            api.svg(`<div class="rg-wrap notop"><div class="rg-doc"><h5>Pebble &amp; Co. handbook · ${ch.length} chunks</h5>${ch.map((c, i) => `<span class="rg-ch" style="background:color-mix(in srgb,${COL[i % COL.length]} 24%,transparent)"><sup>${i + 1}</sup>${esc(c.text)}</span>`).join(' ')}</div>
              <div class="rg-card"><h5>Words per chunk</h5><div class="rg-bars">${ch.map((c, i) => `<i style="height:${100 * words(c.text) / mx}%;background:${COL[i % COL.length]}" title="${words(c.text)} words"></i>`).join('')}</div></div></div>`);
          };
          const o = api.overlay(`<label class="slider">chunk size <input type="range" min="12" max="80" step="4" value="${st.cs}" id="rgCs"> <b id="rgCv">≤ ${st.cs} words</b></label>`, 'bottom');
          o.querySelector('#rgCs').oninput = e => { st.cs = +e.target.value; o.querySelector('#rgCv').textContent = '≤ ' + st.cs + ' words'; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'A simple sentence-packing chunker', lines: [K('def') + ' chunk(sentences, max_words=' + N(st.cs) + '):', '    chunks, cur = [], []', '    ' + K('for') + ' s ' + K('in') + ' sentences:', '        ' + K('if') + ' cur ' + K('and') + ' len(' + S('" "') + '.join(cur + [s]).split()) > max_words:', '            chunks.append(' + S('" "') + '.join(cur))', '            cur = []', '        cur.append(s)', '    ' + K('if') + ' cur: chunks.append(' + S('" "') + '.join(cur))', '    ' + K('return') + ' chunks', '', C(`# → ${chunk(st.cs).length} chunks from ${SENT.length} sentences`)], hl: [10] }),
        panel: st => { const ch = chunk(st.cs); return { title: 'Chunking', rows: [{ k: 'Max size', v: st.cs + ' words' }, { k: 'Chunks', v: ch.length, hl: true }, { k: 'Avg size', v: Math.round(SENT.reduce((a, s) => a + words(s), 0) / ch.length) + ' words' }, { k: 'Topics per chunk', sub: 'average', v: (ch.reduce((a, c) => a + embed(c.text).filter(x => x > .5).length, 0) / ch.length).toFixed(1) }], foot: 'Your chunk size carries into the next steps.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Embed: meaning becomes a point', tag: 'Concept',
        body: `<p>An <b>embedding model</b> turns each chunk into a vector of numbers, so that chunks with <b>similar meaning</b> land <b>close together</b>.</p>
               <p>Our toy uses 6 topic dimensions, squashed onto a hexagon for display. Click dots. Then go back, make chunks bigger, and watch mixed chunks drift to the middle.</p>`,
        note: ['Real embeddings', 'Real models output hundreds to a few thousand dimensions, learned from data rather than hand-picked. Remember <b>word embeddings</b> from the Tokens lesson: same idea, for whole passages.'],
        scene(api) {
          const st = api.st; if (st.pick != null && st.pick >= chunk(st.cs).length) st.pick = null;
          const draw = () => api.svg(scatter(st).svg);
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.pick = +g.dataset.id; draw(); api.refresh(); });
          draw();
        },
        code: st => { const c = chunk(st.cs)[st.pick]; const v = c ? embed(c.text) : null; return { title: 'Embedding chunks', lines: [K('import') + ' numpy ' + K('as') + ' np', '', C('# any embedding model: text in, vector out'), 'vecs = np.array([embed(c) ' + K('for') + ' c ' + K('in') + ' chunks])', 'vecs.shape   ' + C(`# (${chunk(st.cs).length}, 6) here; (n, 1024) for real`), '', v ? `vecs[${st.pick}] = [${v.map(x => N(x.toFixed(1))).join(', ')}]` : C('# click a dot to see its vector'), '', C('# store vecs + text in a vector database')], hl: v ? [6] : [] }; },
        panel: st => { const c = chunk(st.cs)[st.pick]; return { title: c ? 'Chunk ' + (st.pick + 1) : 'Vector space', rows: c ? [{ k: 'Words', v: words(c.text) }, { k: 'Strongest topic', v: DIMS[embed(c.text).indexOf(Math.max(...embed(c.text)))], hl: true }, { k: 'Vector length', v: norm(embed(c.text)).toFixed(2) }] : [{ k: 'Chunks', v: chunk(st.cs).length }, { k: 'Dimensions', v: 6 }], foot: 'Near the middle = a mix of topics. Near a corner = about one thing.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Search by meaning', tag: 'Play',
        body: `<p>At question time we <b>embed the query</b> with the same model, then find the chunks whose vectors point the same way: highest <b>cosine similarity</b>.</p>
               <p>Type a question. The nearest <b>top-k</b> chunks light up. Note it matches meaning, not exact words: try "can I work from home".</p>`,
        note: ['Cosine similarity', 'cos θ = a·b / (|a||b|). 1 means same direction, 0 means unrelated. It ignores length, so a long chunk and a short query can still match.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const r = scatter(st, { q: st.q, k: st.k }); api.svg(r.svg); };
          const o = api.overlay(`<input class="sinput" id="rgQ" style="width:330px;font-size:15px" value="${esc(st.q)}" autocomplete="off" placeholder="ask the handbook…">
            ${[1, 2, 3].map(k => `<button class="sbtn ${st.k === k ? 'pri' : ''}" data-k="${k}">top ${k}</button>`).join('')}`, 'top');
          o.querySelector('#rgQ').oninput = e => { st.q = e.target.value; draw(); api.refresh(); };
          o.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; st.k = +b.dataset.k; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Nearest-neighbour search', lines: ['q = embed(' + S('"' + esc(st.q.slice(0, 30)) + '"') + ')', '', C('# cosine similarity against every chunk'), 'scores = vecs @ q / (np.linalg.norm(vecs, axis=' + N(1) + ') * np.linalg.norm(q))', 'top = np.argsort(-scores)[:' + N(st.k) + ']', '', C('# → chunks ' + (search(chunk(st.cs), st.q, st.k).top.map(x => x.i + 1).join(', ') || 'none'))], hl: [3, 4] }),
        panel: st => { const r = search(chunk(st.cs), st.q, st.k); return { title: 'Query vector', rows: DIMS.map((d, i) => ({ k: d, v: r.qv[i].toFixed(1), hl: r.qv[i] && r.qv[i] === Math.max(...r.qv) })), foot: 'Brute force compares against every chunk. Fine for thousands; vector databases use approximate indexes for millions.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Stuff it into the prompt', tag: 'Big idea',
        body: `<p>Now <b>augment</b> the prompt: paste the retrieved chunks above the question, and tell the model to answer <b>only from them</b> and cite which one it used.</p>
               <p>Pick a question, flip RAG on and off, and press Send. With top-1, some answers lose a needed chunk: the model should then say so.</p>`,
        note: ['Illustrative', 'The answers here are pre-written to show typical behaviour. The retrieval feeding them is real: change chunk size or top-k and the context changes.'],
        scene(api) {
          const st = api.st;
          const draw = (send) => {
            const Q = QS[st.qi], ch = chunk(st.cs), r = search(ch, Q.q, st.k), got = r.top.map(x => x.i);
            const docs = st.ragOn ? got.map((i, n) => `<span class="d" style="animation-delay:${n * .25}s"><span class="t">&lt;document index="${n + 1}"&gt;</span> ${esc(ch[i].text)} <span class="t">&lt;/document&gt;</span></span>`).join('') : '';
            let ans = '';
            if (st.sent) {
              if (!st.ragOn) ans = `<div class="rg-b bad"><small>Answer · no retrieval · illustrative</small><span id="rgA"></span></div>`;
              else {
                const cites = Q.need.map(s => { const n = got.findIndex(i => ch[i].ids.includes(s)); return n < 0 ? null : `<span class="rg-cite">${n + 1}</span>`; });
                ans = `<div class="rg-b ${cites.some(c => !c) ? '' : 'good'}"><small>Answer · with retrieval · illustrative</small><span id="rgA"></span></div>`;
                st._good = cites.some(c => !c) ? (cites.every(c => !c) ? 'The provided documents don\'t say. Try asking HR, or check the full handbook.' : Q.good(cites.map(c => c || '')).replace(/[^.]*\.\s*$/, '') + ' The documents don\'t cover the rest.') : Q.good(cites);
              }
            }
            api.svg(`<div class="rg-wrap notop" style="padding-bottom:64px"><div class="rg-prompt"><span class="c"># system</span>
Answer using only the documents. Cite them like [1]. If they don't contain the answer, say so.
<span class="c"># user</span>
${st.ragOn ? docs || '<span class="c">(no chunk matched)</span>' : '<span class="c">(no documents: RAG is off)</span>'}
${esc(Q.q)}</div>${ans}</div>`);
            if (st.sent) { const a = api.stage.querySelector('#rgA'); if (send) typeInto(api, a, st.ragOn ? st._good : esc(Q.bad) + '<br><span class="rg-stamp">MADE UP</span>'); else a.innerHTML = st.ragOn ? st._good : esc(Q.bad) + '<br><span class="rg-stamp">MADE UP</span>'; }
          };
          const o = api.overlay(`<select class="sbtn" id="rgSel">${QS.map((q, i) => `<option value="${i}" ${i === st.qi ? 'selected' : ''}>${q.q}</option>`).join('')}</select>
            <button class="sbtn ${st.ragOn ? 'pri' : ''}" id="rgOn">RAG: ${st.ragOn ? 'ON' : 'OFF'}</button>
            ${[1, 2, 3].map(k => `<button class="sbtn ${st.k === k ? 'pri' : ''}" data-k="${k}">top ${k}</button>`).join('')}<button class="sbtn pri" id="rgGo">Send ➤</button>`, 'bottom');
          o.querySelector('#rgSel').onchange = e => { st.qi = +e.target.value; st.sent = false; draw(); api.refresh(); };
          o.querySelector('#rgOn').onclick = e => { st.ragOn = !st.ragOn; e.target.textContent = 'RAG: ' + (st.ragOn ? 'ON' : 'OFF'); e.target.classList.toggle('pri', st.ragOn); st.sent = false; draw(); api.refresh(); };
          o.querySelector('#rgGo').onclick = () => { st.sent = true; draw(true); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st.k = +b.dataset.k; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); st.sent = false; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'RAG in one call', lines: ['hits = search(question, k=' + N(st.k) + ')', 'docs = ' + S('"\\n"') + '.join(', '    f' + S('\'&lt;document index="{i+1}"&gt;{c}&lt;/document&gt;\'') + ' ' + K('for') + ' i, c ' + K('in') + ' enumerate(hits))', '', 'response = client.messages.create(', '    model=' + S('"claude-opus-5-5"') + ', max_tokens=' + N('16000') + ',', '    system=' + S('"Answer using only the documents. Cite like [1]. "'), '           ' + S('"If they don\'t contain the answer, say so."') + ',', '    messages=[{' + S('"role"') + ': ' + S('"user"') + ',', '               ' + S('"content"') + ': docs + ' + S('"\\n\\n"') + ' + question}],', ')'], hl: st.ragOn ? [0, 1, 2, 9] : [9] }),
        panel: st => { const ch = chunk(st.cs), r = search(ch, QS[st.qi].q, st.k); return { title: 'Context sent', rows: [{ k: 'Chunks retrieved', v: st.ragOn ? r.top.length : 0 }, { k: 'Which', v: st.ragOn ? r.top.map(x => '#' + (x.i + 1)).join(' ') || 'none' : '–' }, { k: 'Extra prompt words', v: st.ragOn ? r.top.reduce((a, x) => a + words(ch[x.i].text), 0) : 0, hl: true }, { k: 'Grounded?', v: st.ragOn ? 'yes' : 'no' }], foot: 'Citations let a human <b>check</b> the answer against the source.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Hybrid search & re-ranking', tag: 'Deep dive',
        body: `<p>Embeddings blur rare exact strings like <code>E-4012</code>, a product code or a name. Classic <b>keyword search</b> (BM25) nails those. <b>Hybrid search</b> runs both and fuses the rankings.</p>
               <p>A <b>re-ranker</b> then reads the query and each candidate together and re-orders the short list. Try each query.</p>`,
        note: ['Vector databases', 'pgvector, FAISS and dedicated vector DBs store millions of vectors with an approximate index such as <b>HNSW</b>, trading a tiny bit of recall for millisecond search.'],
        scene(api) {
          const st = api.st;
          const HQ = ['what is E-4012', 'how much vacation?', 'pet in the office'];
          const draw = () => {
            const q = HQ[st.hq], ch = SENT.map(t => ({ text: t })), vec = search(ch, q, 12).ranked, kw = bm25(q, SENT);
            const rv = {}, rk = {}; vec.forEach((x, n) => rv[x.i] = x.s > 0 ? n + 1 : null); kw.forEach((x, n) => rk[x.i] = x.s > 0 ? n + 1 : null);
            const fused = SENT.map((_, i) => ({ i, s: (rv[i] ? 1 / (60 + rv[i]) : 0) + (rk[i] ? 1 / (60 + rk[i]) : 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
            const qv = embed(q), qt = toks(q);
            const rer = fused.slice(0, 6).map(x => ({ i: x.i, s: cos(qv, embed(SENT[x.i])) * .6 + qt.filter(t => toks(SENT[x.i]).includes(t)).length / qt.length * .4 })).sort((a, b) => b.s - a.s);
            const cols = [['Vector', vec.filter(x => x.s > 0).map(x => x.i)], ['Keyword BM25', kw.filter(x => x.s > 0).map(x => x.i)], ['Fused (RRF)', fused.map(x => x.i)], ['Re-ranked', rer.map(x => x.i)]];
            const show = st.rr ? cols : cols.slice(0, 3), W = 156, x0 = (680 - show.length * W) / 2;
            let s = `<text class="rg-b2" x="340" y="78" text-anchor="middle">query: “${esc(q)}”</text>`;
            const pos = show.map(([, l]) => { const m = {}; l.slice(0, 5).forEach((i, n) => m[i] = n); return m; });
            for (let c = 0; c < show.length - 1; c++) for (const i in pos[c]) if (pos[c + 1][i] != null) s += `<path class="rg-link ${+i === st._ans ? 'on' : ''}" d="M${x0 + c * W + W - 12} ${118 + pos[c][i] * 64 + 22} C${x0 + c * W + W + 4} ${118 + pos[c][i] * 64 + 22} ${x0 + (c + 1) * W - 4} ${118 + pos[c + 1][i] * 64 + 22} ${x0 + (c + 1) * W + 10} ${118 + pos[c + 1][i] * 64 + 22}"/>`;
            const ANS = [8, 0, 9][st.hq]; st._ans = ANS;
            show.forEach(([t, l], c) => { const x = x0 + c * W;
              s += `<text class="rg-s" x="${x + W / 2 - 1}" y="106" text-anchor="middle">${t.toUpperCase()}</text>`;
              if (!l.length) s += `<text class="rg-t" x="${x + W / 2}" y="150" text-anchor="middle">no matches</text>`;
              l.slice(0, 5).forEach((i, n) => { const y = 118 + n * 64;
                s += `<rect class="rg-box ${i === ANS ? 'on' : ''}" x="${x + 10}" y="${y}" width="${W - 22}" height="44" rx="8"/><text class="rg-s" x="${x + 18}" y="${y + 17}" style="fill:var(--ink)">${n + 1}. #${i + 1}</text><text class="rg-s" x="${x + 18}" y="${y + 34}" style="font-size:9.5px">${esc(SENT[i].slice(0, 20))}…</text>`; });
            });
            s += `<text class="rg-s" x="340" y="462" text-anchor="middle">highlighted = the chunk that actually answers the question</text>`;
            api.svg(SVG(680, 480, s));
          };
          const o = api.overlay(HQ.map((q, i) => `<button class="sbtn ${st.hq === i ? 'pri' : ''}" data-h="${i}">${q}</button>`).join('') + `<button class="sbtn ${st.rr ? 'pri' : ''}" id="rgRr">${st.rr ? '✓ ' : '+ '}Re-ranker</button>`, 'top');
          o.onclick = e => { const b = e.target.closest('button'); if (!b) return;
            if (b.id === 'rgRr') { st.rr = !st.rr; b.textContent = (st.rr ? '✓ ' : '+ ') + 'Re-ranker'; b.classList.toggle('pri', st.rr); }
            else { st.hq = +b.dataset.h; o.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('pri', x === b)); }
            draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Reciprocal rank fusion', lines: [C('# rank lists from two retrievers'), 'vec_rank = vector_search(q)     ' + C('# meaning'), 'kw_rank  = bm25_search(q)       ' + C('# exact terms'), '', 'score = {}', K('for') + ' ranking ' + K('in') + ' (vec_rank, kw_rank):', '    ' + K('for') + ' r, doc ' + K('in') + ' enumerate(ranking, start=' + N(1) + '):', '        score[doc] = score.get(doc, ' + N(0) + ') + ' + N(1) + ' / (' + N(60) + ' + r)', 'fused = sorted(score, key=score.get, reverse=' + K('True') + ')', '', st.rr ? 'final = rerank(q, fused[:' + N(20) + '])[:' + N(5) + ']  ' + C('# cross-encoder') : C('# optional: rerank(q, fused[:20])')], hl: st.rr ? [7, 10] : [7] }),
        panel: st => ({ title: 'Who wins where', rows: [{ k: 'Vector', sub: 'paraphrases, synonyms', v: 'meaning' }, { k: 'BM25', sub: 'codes, names, rare words', v: 'exact' }, { k: 'RRF', sub: '1 / (60 + rank), summed', v: 'both', hl: true }, { k: 'Re-ranker', sub: 'slower, so only top ~20', v: 'precision' }], foot: 'Our re-ranker is a toy blend of the two signals. Real ones are small transformer models trained for relevance.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>RAG in one breath: <b>chunk</b> and <b>embed</b> your docs ahead of time; at question time <b>retrieve</b> the nearest chunks, <b>augment</b> the prompt, and <b>generate</b> a grounded, cited answer.</p>
               <p>Click any stage to replay it. Next: giving the model <b>tools</b> and a loop, so it can fetch things itself.</p>`,
        quiz: [
          { q: 'Why does a plain LLM invent an answer about your private handbook?', o: ['It is lazy', 'It never saw the handbook, so it predicts a plausible-sounding answer', 'The handbook is too long', 'Temperature is too high'], a: 1, why: 'The facts were never in its training data. Fluent guessing fills the gap.' },
          { q: 'Which retriever is best at finding the exact code "E-4012"?', o: ['Embedding similarity', 'Keyword search such as BM25', 'A bigger chunk size', 'Fine-tuning'], a: 1, why: 'Exact rare strings are a keyword search strength; hybrid search combines both.' },
          { q: 'What does cosine similarity measure between two embeddings?', o: ['Their length', 'How alike their direction is', 'How many words they share', 'Token count'], a: 1, why: 'cos θ compares direction: 1 = same meaning direction, 0 = unrelated.' },
        ],
        scene(api) {
          const st = api.st;
          const ST = [['📄', 'Chunk', 'split docs into passages'], ['🔢', 'Embed', 'text → vectors'], ['🗄️', 'Store', 'vector database'], ['❓', 'Query', 'embed the question'], ['🎯', 'Retrieve', 'top-k nearest chunks'], ['📝', 'Augment', 'paste into the prompt'], ['💬', 'Generate', 'answer with citations']];
          let t = 0;
          const draw = () => {
            let s = `<text class="rg-s" x="340" y="70" text-anchor="middle">OFFLINE · once per document</text><text class="rg-s" x="340" y="282" text-anchor="middle">ONLINE · every question</text>`;
            const P = ST.map((_, i) => i < 3 ? [130 + i * 210, 150] : [70 + (i - 3) * 180, 360]);
            s += `<path class="rg-link" d="M${P[2][0]} ${P[2][1] + 42} C${P[2][0]} 260 ${P[4][0]} 240 ${P[4][0]} ${P[4][1] - 42}" stroke-dasharray="5 5"/>`;
            for (let i = 0; i < ST.length - 1; i++) if (i !== 2) s += `<line class="rg-link ${st.stage > i ? 'on' : ''}" x1="${P[i][0] + 62}" y1="${P[i][1]}" x2="${P[i + 1][0] - 62}" y2="${P[i + 1][1]}"/>`;
            ST.forEach(([ic, n, d], i) => { const [x, y] = P[i];
              s += `<g data-id="${i}"><rect class="rg-box ${st.stage === i ? 'on' : ''}" x="${x - 62}" y="${y - 42}" width="124" height="84" rx="12"/><text x="${x}" y="${y - 8}" text-anchor="middle" font-size="24">${ic}</text><text class="rg-b2" x="${x}" y="${y + 16}" text-anchor="middle">${n}</text><text class="rg-s" x="${x}" y="${y + 32}" text-anchor="middle" style="font-size:9.5px">${d}</text></g>`; });
            api.svg(SVG(680, 460, s));
          };
          const tick = setInterval(() => { st.stage = (st.stage + 1) % ST.length; draw(); }, 1400); api.onLeave(() => clearInterval(tick));
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.stage = +g.dataset.id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Why RAG', sub: 'private & fresh facts', v: 'grounding' }, { k: 'Chunking', sub: 'size trade-off', v: 'precision vs context' }, { k: 'Embeddings', sub: 'cosine similarity', v: 'meaning search' }, { k: 'Augment', sub: 'docs in the prompt', v: 'cite sources' }, { k: 'Hybrid', sub: 'BM25 + vectors + re-rank', v: 'expert setup' }] }),
      },
    ],
  });
})();
