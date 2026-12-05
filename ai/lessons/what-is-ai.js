// AI Engineering · Lesson 1 · What Is AI, Really?
(() => {
  // shared AI-course helpers (guarded: every ai lesson carries a copy, load order is not guaranteed)
  window.AIFND = window.AIFND || (() => {
    const css = document.createElement('style');
    css.textContent = `#stage svg.scene{touch-action:none}
      svg .ak-t{fill:var(--ink);font:600 12px var(--sans)} svg .ak-b{fill:var(--ink);font:800 14px var(--sans)} svg .ak-h{fill:var(--ink);font:800 18px var(--sans)}
      svg .ak-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ak-m{fill:var(--ink);font:700 12px var(--mono)} svg .ak-w{fill:#fff;font:700 12px var(--mono)}
      svg .ak-fr{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ak-fr2{fill:var(--panel2);stroke:var(--line);stroke-width:1.5}
      svg .ak-gl{stroke:var(--line);stroke-width:1} svg .ak-ax{stroke:var(--ink3);stroke-width:1.5}
      svg .ak-c0{fill:var(--accent);stroke:var(--panel);stroke-width:1.5} svg .ak-c1{fill:var(--on);stroke:var(--panel);stroke-width:1.5}
      svg .ak-ln{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
      svg .ak-ln.acc{stroke:var(--accent)} svg .ak-ln.on{stroke:var(--on)} svg .ak-ln.bad{stroke:var(--bad)} svg .ak-ln.thin{stroke-width:1.5} svg .ak-ln.dash{stroke-dasharray:6 5}
      svg .ak-res{stroke:var(--bad);stroke-width:1.5;stroke-dasharray:3 3}
      svg .ak-hd{fill:var(--panel);stroke:var(--ink);stroke-width:2.5;cursor:grab} svg .ak-hd:hover{fill:var(--on)}
      svg .ak-ring{fill:none;stroke:var(--bad);stroke-width:2.5}
      svg [data-id]{cursor:pointer}`;
    document.head.appendChild(css);
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
    const frame = (x, y, w, h, xr, yr) => ({ x, y, w, h, xr, yr,
      X: v => x + (v - xr[0]) / (xr[1] - xr[0]) * w, Y: v => y + h - (v - yr[0]) / (yr[1] - yr[0]) * h,
      ix: p => xr[0] + (p - x) / w * (xr[1] - xr[0]), iy: p => yr[0] + (y + h - p) / h * (yr[1] - yr[0]) });
    function axes(F, o = {}) {
      let s = `<rect class="ak-fr" x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="6"/>`;
      (o.xt || []).forEach(v => s += `<line class="ak-gl" x1="${F.X(v)}" x2="${F.X(v)}" y1="${F.y}" y2="${F.y + F.h}"/><text class="ak-s" x="${F.X(v)}" y="${F.y + F.h + 15}" text-anchor="middle">${(o.fx || String)(v)}</text>`);
      (o.yt || []).forEach(v => s += `<line class="ak-gl" x1="${F.x}" x2="${F.x + F.w}" y1="${F.Y(v)}" y2="${F.Y(v)}"/><text class="ak-s" x="${F.x - 6}" y="${F.Y(v) + 4}" text-anchor="end">${(o.fy || String)(v)}</text>`);
      if (o.xl) s += `<text class="ak-s" x="${F.x + F.w}" y="${F.y + F.h + 30}" text-anchor="end">${o.xl}</text>`;
      if (o.yl) s += `<text class="ak-s" x="${F.x}" y="${F.y - 8}">${o.yl}</text>`;
      return s;
    }
    const pt = (api, e) => { const svg = api.stage.querySelector('svg'); const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    function drag(api, o) {
      let on = false;
      api.stage.addEventListener('pointerdown', e => { if (!api.stage.querySelector('svg')) return; if (o.down(pt(api, e), e)) { on = true; try { api.stage.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); } });
      api.stage.addEventListener('pointermove', e => { if (on && o.move) o.move(pt(api, e), e); });
      const end = () => { if (on) { on = false; o.up && o.up(); } };
      api.stage.addEventListener('pointerup', end); api.stage.addEventListener('pointercancel', end);
    }
    const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
    const mix = p => `color-mix(in srgb,var(--on) ${Math.round(Math.max(0, Math.min(1, p)) * 100)}%,var(--accent))`;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return { SVG, frame, axes, pt, drag, rng, gauss, mix, clamp, esc };
  })();
  const K = window.AIFND, { SVG, esc } = K;

  // ---------- spam data ----------
  const RULE_MAIL = [['WIN a FREE cruise now!!!', 1], ['Free lunch on Friday, team?', 0], ['Claim your prize money today', 1], ['Did you win the match?', 0],
    ['Lowest prices, limited offer', 1], ['Meeting notes from Monday', 0], ['Cheap meds, no prescription', 1], ['Money for the gift, from Mum', 0]];
  const TRAIN = [['WIN a FREE cruise now!!!', 1], ['Lunch tomorrow at noon?', 0], ['Cheap meds, no prescription', 1], ['Your invoice for March', 0], ['Claim your prize money today', 1],
    ['Meeting notes from Monday', 0], ['FREE money, act now', 1], ['Can you review my draft?', 0], ['You won a gift card, click here', 1], ['Team dinner on Friday', 0],
    ['Cheap deal: click to win cash', 1], ['Photos from the team lunch', 0]];
  const TEST = [['Free lunch on Friday, team?', 0], ['Click now to claim your cash', 1], ['Draft invoice for review', 0], ['Act now: cheap cruise deal', 1],
    ['Notes from the lunch meeting', 0], ['Win money today!!!', 1]];
  const STOP = new Set(['a', 'an', 'the', 'to', 'at', 'on', 'for', 'of', 'my', 'is', 'i', 'and', 'it']);
  const words = s => s.toLowerCase().split(/[^a-z]+/).filter(w => w && !STOP.has(w));
  const ruleHits = (t, rules) => rules.filter(r => r === '!!!' ? t.includes('!!!') : words(t).includes(r));
  function learn(n) {
    const sp = {}, hm = {};
    TRAIN.slice(0, n).forEach(([t, l]) => words(t).forEach(w => { const d = l ? sp : hm; d[w] = (d[w] || 0) + 1; }));
    const W = w => (sp[w] || hm[w]) ? Math.log(((sp[w] || 0) + 1) / ((hm[w] || 0) + 1)) : 0;
    const vocab = [...new Set([...Object.keys(sp), ...Object.keys(hm)])];
    return { sp, hm, W, vocab, score: t => words(t).reduce((a, w) => a + W(w), 0) };
  }
  const FULL = learn(TRAIN.length);
  const sig = z => 1 / (1 + Math.exp(-z));

  // ---------- names for the generator ----------
  const NAMES = 'emma olivia ava mia luna ella nora lily zoe leo liam noah oliver elijah lucas mason ethan aiden jack owen theo ezra isla aria ivy ruby maya nina omar ali sam max adam eli rosa lena mila iris kai finn anna leah sara milo'.split(' ');
  const BI = {};
  NAMES.forEach(n => { const s = '^' + n + '$'; for (let i = 0; i < s.length - 1; i++) { BI[s[i]] = BI[s[i]] || {}; BI[s[i]][s[i + 1]] = (BI[s[i]][s[i + 1]] || 0) + 1; } });
  const nextDist = c => { const d = BI[c] || { $: 1 }, tot = Object.values(d).reduce((a, b) => a + b, 0); return Object.entries(d).map(([k, v]) => [k, v / tot]).sort((a, b) => b[1] - a[1]); };

  // ---------- cats & dogs ----------
  const r0 = K.rng(7);
  const PETS = [];
  for (let i = 0; i < 11; i++) PETS.push({ x: 3 + r0() * 3.5, y: 22 + r0() * 9, c: 0 });
  for (let i = 0; i < 11; i++) PETS.push({ x: 9 + r0() * 18, y: 40 + r0() * 25, c: 1 });

  // ---------- study hours ----------
  const STUDY = [[1, 52], [2, 55], [3, 61], [4, 64], [5, 70], [6, 73], [7, 79]];
  const mae = (w, b) => STUDY.reduce((a, [x, y]) => a + Math.abs(w * x + b - y), 0) / STUDY.length;

  // ---------- timeline ----------
  const EV = [[1950, 'Turing test', 'Alan Turing asks "Can machines think?" and proposes the imitation game.'],
    [1956, 'AI is named', 'The Dartmouth workshop coins the term "artificial intelligence".'],
    [1958, 'Perceptron', 'Frank Rosenblatt builds the perceptron, a machine that learns from examples.'],
    [1969, 'XOR limit', 'Minsky & Papert show one-layer perceptrons cannot learn XOR. Funding cools.'],
    [1986, 'Backprop', 'Rumelhart, Hinton & Williams popularise backpropagation for multi-layer networks.'],
    [1997, 'Deep Blue', 'IBM\'s Deep Blue beats Kasparov at chess, mostly by hand-built search, not learning.'],
    [2012, 'AlexNet', 'A deep network trained on GPUs crushes the ImageNet contest. Deep learning takes off.'],
    [2016, 'AlphaGo', 'DeepMind\'s AlphaGo beats Lee Sedol at Go, a game long thought too hard.'],
    [2017, 'Transformer', '"Attention Is All You Need" introduces the transformer, the base of today\'s LLMs.'],
    [2020, 'GPT-3', 'OpenAI\'s GPT-3 shows a 175-billion-parameter model can do tasks from a prompt.'],
    [2022, 'ChatGPT', 'ChatGPT launches and LLMs go mainstream.']];
  const TX = y => y < 2010 ? 40 + (y - 1948) / 62 * 330 : 370 + (y - 2010) / 15 * 270;

  // ---------- narrow vs LLM ----------
  const TASKS = [['Spam?', '"Win cash now" → spam'], ['Translate', '"Hello" → "Bonjour"'], ['Summarise', '3 pages → 2 lines'], ['Write code', 'def add(a, b): ...'], ['Sentiment', '"Loved it!" → positive'], ['Q & A', 'Capital of Peru? Lima']];

  Course.register({
    id: 'what-is-ai',
    state: () => ({ rules: ['free', 'win'], fed: 0, msg: 'Claim your free lunch now', mode: 'class', pet: null, size: 120, gen: '', genD: null, w: 2, b: 40, llm: false, task: -1, year: 1950 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Rules by hand', tag: 'Concept',
        body: `<p>Old-school programs follow <b>rules a human wrote</b>. Let's build a spam filter that way: if an email contains a trigger word, it's spam.</p>
               <p>Toggle the rules, or type your own. Can you catch all the spam without hitting Mum's email?</p>`,
        note: ['Whack-a-mole', 'Spammers just write "fr3e" instead of "free". Every new trick needs a new rule, and every rule hits some innocent email.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="ak-s" x="30" y="24">EMAIL</text><text class="ak-s" x="440" y="24">FILTER SAYS</text><text class="ak-s" x="580" y="24">RIGHT?</text>`;
            RULE_MAIL.forEach(([t, l], i) => {
              const y = 36 + i * 46, hits = ruleHits(t, st.rules), spam = hits.length > 0, ok = spam === !!l;
              s += `<rect class="ak-fr" x="20" y="${y}" width="640" height="38" rx="9"/>`;
              s += `<rect x="32" y="${y + 10}" width="24" height="18" rx="3" style="fill:none;stroke:var(--ink3);stroke-width:1.5"/><path d="M32 ${y + 11} l12 9 l12 -9" style="fill:none;stroke:var(--ink3);stroke-width:1.5"/>`;
              s += `<text class="ak-t" x="68" y="${y + 24}">${esc(t)}</text>`;
              hits.slice(0, 2).forEach((h, k) => s += `<rect x="${330 + k * 52}" y="${y + 10}" width="46" height="18" rx="5" style="fill:var(--on-soft);stroke:var(--on)"/><text class="ak-s" x="${353 + k * 52}" y="${y + 23}" text-anchor="middle" style="fill:var(--ink)">${esc(h)}</text>`);
              s += `<rect x="440" y="${y + 7}" width="74" height="24" rx="6" style="fill:${spam ? 'var(--bad)' : 'var(--accent)'}"/><text class="ak-w" x="477" y="${y + 23}" text-anchor="middle">${spam ? 'SPAM' : 'INBOX'}</text>`;
              s += `<text x="595" y="${y + 26}" text-anchor="middle" style="font:800 18px var(--sans);fill:${ok ? '#3fa34d' : 'var(--bad)'}">${ok ? '✓' : '✗'}</text>`;
              s += `<text class="ak-s" x="650" y="${y + 23}" text-anchor="end">${l ? 'spam' : 'real'}</text>`;
            });
            api.svg(SVG(680, 410, s));
          };
          const RULES = ['free', 'win', 'money', 'cheap', '!!!'];
          const o = api.overlay(RULES.map(r => `<button class="sbtn ${st.rules.includes(r) ? 'pri' : ''}" data-r="${r}">"${r}"</button>`).join('') + `<input class="sinput" id="wia-rule" placeholder="+ your rule word" style="width:170px;font-size:14px;padding:7px 10px">`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r;
            st.rules = st.rules.includes(r) ? st.rules.filter(x => x !== r) : [...st.rules, r]; b.classList.toggle('pri'); draw(); api.refresh();
            const ok = RULE_MAIL.filter(([t, l]) => (ruleHits(t, st.rules).length > 0) === !!l).length; if (ok === 8) api.toast('All 8 right! Until the spammers change a word…'); });
          o.querySelector('#wia-rule').onkeydown = e => { if (e.key !== 'Enter') return; const w = e.target.value.trim().toLowerCase().replace(/[^a-z!]/g, ''); if (!w) return;
            if (!st.rules.includes(w)) st.rules.push(w); e.target.value = ''; draw(); api.refresh(); api.toast(`Rule added: contains "<b>${esc(w)}</b>"`); };
          draw();
        },
        code: st => ({ title: 'A hand-written filter', lines: ['<span class="k">def</span> is_spam(email):', `    rules = [${st.rules.slice(0, 3).map(r => `<span class="s">"${esc(r)}"</span>`).join(', ')}${st.rules.length > 3 ? ', …' : ''}]`, '    <span class="k">for</span> word <span class="k">in</span> rules:', '        <span class="k">if</span> word <span class="k">in</span> email.lower():', '            <span class="k">return</span> <span class="n">True</span>', '    <span class="k">return</span> <span class="n">False</span>', '', '<span class="c"># a human must think of every rule</span>'], hl: [1] }),
        panel: st => { const r = RULE_MAIL.map(([t, l]) => [ruleHits(t, st.rules).length > 0, !!l]);
          return { title: 'How the rules do', rows: [{ k: 'Correct', v: r.filter(([a, b]) => a === b).length + ' / 8', hl: true }, { k: 'Spam caught', v: r.filter(([a, b]) => a && b).length + ' / 4' }, { k: 'False alarms', sub: 'real mail binned', v: r.filter(([a, b]) => a && !b).length }, { k: 'Rules', v: st.rules.length }], foot: '"Lowest prices, limited offer" contains no obvious trigger word at all.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Learning from examples', tag: 'Play',
        body: `<p><b>Machine learning</b> flips it around. Instead of rules, give the computer <b>labelled examples</b> (this one's spam, this one isn't) and let it work out which words matter.</p>
               <p>Feed it examples one by one. Watch the word weights grow and the predictions on <b>emails it has never seen</b> change.</p>`,
        note: ['The key shift', 'Nobody told it that "lunch" means real mail. It worked that out from the examples, and it gets "Free lunch on Friday" right, which our rules got wrong.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const M = learn(st.fed);
            let s = `<text class="ak-s" x="20" y="22">TRAINING EXAMPLES  ${st.fed}/12</text>`;
            TRAIN.forEach(([t, l], i) => {
              const y = 32 + i * 30, done = i < st.fed, nxt = i === st.fed;
              s += `<rect class="${done ? 'ak-fr' : 'ak-fr2'}" x="20" y="${y}" width="230" height="25" rx="6" ${nxt ? 'style="stroke:var(--accent);stroke-width:2"' : ''} opacity="${done || nxt ? 1 : 0.5}"/>`;
              s += `<rect x="24" y="${y + 4}" width="6" height="17" rx="2" style="fill:${l ? 'var(--bad)' : 'var(--accent)'}"/><text class="ak-s" x="36" y="${y + 17}" style="fill:var(--ink)" opacity="${done || nxt ? 1 : 0.6}">${esc(t.length > 27 ? t.slice(0, 26) + '…' : t)}</text>`;
            });
            // weights
            const top = M.vocab.map(w => [w, M.W(w)]).filter(x => Math.abs(x[1]) > 0.01).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 10);
            s += `<text class="ak-s" x="280" y="22">WORD WEIGHTS  (spam → right)</text><line class="ak-ax" x1="420" x2="420" y1="30" y2="${32 + 10 * 19}"/>`;
            top.forEach(([w, v], i) => { const y = 32 + i * 19, len = Math.min(110, Math.abs(v) * 70);
              s += `<rect x="${v > 0 ? 420 : 420 - len}" y="${y}" width="${len}" height="14" rx="3" style="fill:${v > 0 ? 'var(--bad)' : 'var(--accent)'}"/><text class="ak-s" x="${v > 0 ? 414 : 426}" y="${y + 11}" text-anchor="${v > 0 ? 'end' : 'start'}" style="fill:var(--ink)">${w}</text>`; });
            if (!top.length) s += `<text class="ak-s" x="420" y="110" text-anchor="middle">nothing learned yet</text>`;
            // tests
            s += `<text class="ak-s" x="280" y="248">NEVER-SEEN EMAILS</text>`;
            TEST.forEach(([t, l], i) => { const y = 256 + i * 26, sc = M.score(t), spam = sc > 0, unsure = Math.abs(sc) < 0.01, ok = !unsure && spam === !!l;
              s += `<rect class="ak-fr" x="280" y="${y}" width="380" height="22" rx="6"/><text class="ak-s" x="290" y="${y + 15}" style="fill:var(--ink)">${esc(t)}</text>`;
              s += `<rect x="530" y="${y + 3}" width="70" height="16" rx="4" style="fill:${unsure ? 'var(--ink3)' : spam ? 'var(--bad)' : 'var(--accent)'}"/><text class="ak-w" x="565" y="${y + 15}" text-anchor="middle" style="font-size:10px">${unsure ? '?' : spam ? 'SPAM' : 'INBOX'}</text>`;
              s += `<text x="630" y="${y + 16}" text-anchor="middle" style="font:800 14px var(--sans);fill:${unsure ? 'var(--ink3)' : ok ? '#3fa34d' : 'var(--bad)'}">${unsure ? '·' : ok ? '✓' : '✗'}</text>`; });
            api.svg(SVG(680, 420, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="one">Feed next example</button><button class="sbtn" data-a="all">Feed all 12</button><button class="sbtn" data-a="rs">Forget everything</button>`, 'bottom');
          let timer = null; const stop = () => { clearInterval(timer); timer = null; };
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'one' && st.fed < 12) { st.fed++; if (st.fed === 12) api.toast('Trained! <b>6/6</b> on emails it never saw'); }
            if (a === 'all') { stop(); timer = setInterval(() => { if (st.fed >= 12) { stop(); api.toast('Trained! <b>6/6</b> on emails it never saw'); return; } st.fed++; draw(); api.refresh(); }, 220); }
            if (a === 'rs') { stop(); st.fed = 0; }
            draw(); api.refresh(); });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Learning = counting (simplified)', lines: ['spam, real = Counter(), Counter()', '<span class="k">for</span> text, label <span class="k">in</span> examples:', '    <span class="k">for</span> w <span class="k">in</span> words(text):', '        (spam <span class="k">if</span> label <span class="k">else</span> real)[w] += <span class="n">1</span>', '', '<span class="k">def</span> weight(w):', '    <span class="k">return</span> log((spam[w]+<span class="n">1</span>) / (real[w]+<span class="n">1</span>))', '', `<span class="c"># examples seen: ${st.fed}</span>`], hl: st.fed ? [3] : [] }),
        panel: st => { const M = learn(st.fed); const ok = TEST.filter(([t, l]) => { const s = M.score(t); return Math.abs(s) > 0.01 && (s > 0) === !!l; }).length;
          return { title: 'The learner', rows: [{ k: 'Examples seen', v: st.fed + ' / 12' }, { k: 'Words known', v: M.vocab.length }, { k: 'Unseen emails right', v: ok + ' / 6', hl: true }], foot: 'Red = spam example, teal = real mail. A <b>label</b> is the right answer attached to an example.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Inside the learner', tag: 'Deep dive',
        body: `<p>Each word got a <b>weight</b>: positive leans spam, negative leans real. To judge a message the model <b>adds up</b> its words' weights, then squashes the total into a probability.</p>
               <p>Type any message. Words it never saw count for nothing.</p>`,
        note: ['Real history', 'This is a simplified <b>naive Bayes</b> filter. Paul Graham\'s 2002 essay "A Plan for Spam" made the idea famous, and it beat hand-written rules almost overnight.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const ws = st.msg.toLowerCase().split(/[^a-z]+/).filter(Boolean).slice(0, 12);
            let s = '', x = 30, y = 40, total = 0;
            s += `<text class="ak-s" x="30" y="26">EACH WORD'S WEIGHT</text>`;
            ws.forEach(w => { const stop = STOP.has(w), v = stop ? 0 : FULL.W(w), known = !stop && (FULL.sp[w] || FULL.hm[w]); total += v;
              const wd = Math.max(64, w.length * 9 + 20); if (x + wd > 650) { x = 30; y += 64; }
              const col = !known ? 'var(--ink3)' : v > 0 ? 'var(--bad)' : 'var(--accent)';
              s += `<rect x="${x}" y="${y}" width="${wd}" height="30" rx="7" style="fill:${known ? col : 'var(--panel)'};stroke:${col};stroke-width:1.5"/><text class="ak-m" x="${x + wd / 2}" y="${y + 20}" text-anchor="middle" style="fill:${known ? '#fff' : 'var(--ink2)'}">${esc(w)}</text>`;
              s += `<text class="ak-s" x="${x + wd / 2}" y="${y + 46}" text-anchor="middle">${known ? (v > 0 ? '+' : '') + v.toFixed(2) : stop ? 'skipped' : 'unknown'}</text>`;
              x += wd + 10; });
            const p = sig(total), gy = 270, F = K.frame(60, gy, 560, 30, [0, 1], [0, 1]);
            s += `<text class="ak-s" x="60" y="${gy - 30}">SUM = ${total >= 0 ? '+' : ''}${total.toFixed(2)}   →   P(spam) = 1 / (1 + e^-sum) = ${(p * 100).toFixed(0)}%</text>`;
            s += `<defs><linearGradient id="wia-g"><stop offset="0" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--bad)"/></linearGradient></defs>`;
            s += `<rect x="60" y="${gy}" width="560" height="22" rx="11" fill="url(#wia-g)" opacity="0.85"/><line x1="340" x2="340" y1="${gy - 6}" y2="${gy + 28}" class="ak-ax" style="stroke-dasharray:3 3"/>`;
            s += `<g style="transition:transform .4s cubic-bezier(.2,1.4,.4,1);transform:translateX(${F.X(p) - 60}px)"><path d="M60 ${gy - 6} l-9 -14 h18 z" style="fill:var(--ink)"/><circle cx="60" cy="${gy + 11}" r="13" style="fill:var(--panel);stroke:var(--ink);stroke-width:3"/></g>`;
            s += `<text class="ak-s" x="60" y="${gy + 44}">real mail</text><text class="ak-s" x="620" y="${gy + 44}" text-anchor="end">spam</text>`;
            s += `<rect x="250" y="${gy + 60}" width="180" height="40" rx="10" style="fill:${p > 0.5 ? 'var(--bad)' : 'var(--accent)'}"/><text class="ak-w" x="340" y="${gy + 86}" text-anchor="middle" style="font-size:16px">${p > 0.5 ? 'SPAM' : 'INBOX'} · ${(Math.max(p, 1 - p) * 100).toFixed(0)}% sure</text>`;
            api.svg(SVG(680, 400, s));
          };
          const o = api.overlay(`<input class="sinput" id="wia-msg" value="${esc(st.msg)}" style="width:330px;font-size:15px"><button class="sbtn" data-m="Free money if you click now">try spammy</button><button class="sbtn" data-m="Team lunch notes for review">try real</button>`, 'top');
          const inp = o.querySelector('#wia-msg');
          inp.oninput = () => { st.msg = inp.value; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.msg = inp.value = b.dataset.m; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Scoring a message', lines: ['score = <span class="n">0.0</span>          <span class="c"># prior: 6 spam, 6 real</span>', '<span class="k">for</span> w <span class="k">in</span> words(msg):', '    score += weight(w)  <span class="c"># 0 if unseen</span>', '', 'p_spam = <span class="n">1</span> / (<span class="n">1</span> + exp(-score))', '<span class="k">return</span> p_spam > <span class="n">0.5</span>', '', `<span class="c"># p_spam = ${sig(words(st.msg).reduce((a, w) => a + FULL.W(w), 0)).toFixed(3)}</span>`], hl: [4] }),
        panel: st => { const ws = words(st.msg); const tot = ws.reduce((a, w) => a + FULL.W(w), 0);
          return { title: 'Verdict', rows: [{ k: 'Words', v: ws.length }, { k: 'Known words', v: ws.filter(w => FULL.sp[w] || FULL.hm[w]).length }, { k: 'Sum of weights', v: tot.toFixed(2) }, { k: 'P(spam)', v: (sig(tot) * 100).toFixed(1) + '%', hl: true }], foot: 'The squashing curve is the <b>sigmoid</b>. You will meet it again inside every neuron.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Three kinds of answer', tag: 'Concept',
        body: `<p>Models differ by what comes out. <b>Classification</b> picks a category (cat or dog?). <b>Regression</b> predicts a number (what price?). <b>Generation</b> creates something new (a name, a sentence, an image).</p>
               <p>Try all three. Each one is a real tiny model running in your browser.</p>`,
        note: ['Same trick inside', 'An LLM is a classifier in disguise: at every step it picks the next token from a vocabulary of ~100,000, then repeats. Generation is classification on a loop.'],
        scene(api) {
          const st = api.st; let timer = null;
          const stopGen = () => { clearInterval(timer); timer = null; };
          const draw = () => {
            let s = '';
            if (st.mode === 'class') {
              const F = K.frame(80, 40, 400, 300, [0, 30], [15, 70]);
              s += K.axes(F, { xt: [0, 10, 20, 30], yt: [20, 40, 60], xl: 'weight (kg)', yl: 'height (cm)' });
              let nn = [];
              if (st.pet) nn = PETS.map(p => [p, Math.hypot((p.x - st.pet.x) / 30, (p.y - st.pet.y) / 55)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
              nn.forEach(([p]) => s += `<line x1="${F.X(p.x)}" y1="${F.Y(p.y)}" x2="${F.X(st.pet.x)}" y2="${F.Y(st.pet.y)}" class="ak-ln thin dash"/>`);
              PETS.forEach(p => s += `<circle class="ak-c${p.c}" cx="${F.X(p.x)}" cy="${F.Y(p.y)}" r="7"/>`);
              if (st.pet) { const c = nn.filter(([p]) => p.c).length >= 2 ? 1 : 0; st.pet.c = c;
                s += `<circle class="ak-c${c}" cx="${F.X(st.pet.x)}" cy="${F.Y(st.pet.y)}" r="12" style="stroke:var(--ink);stroke-width:3"/><text class="ak-b" x="${F.X(st.pet.x) + 16}" y="${F.Y(st.pet.y) - 10}">${c ? 'dog!' : 'cat!'}</text>`; }
              else s += `<text class="ak-t" x="280" y="200" text-anchor="middle">click anywhere to drop a mystery pet</text>`;
              s += `<g data-id="plot"><rect x="80" y="40" width="400" height="300" fill="transparent"/></g>`;
              s += `<circle class="ak-c0" cx="520" cy="80" r="7"/><text class="ak-t" x="534" y="84">cat</text><circle class="ak-c1" cx="520" cy="106" r="7"/><text class="ak-t" x="534" y="110">dog</text>`;
              s += `<text class="ak-s" x="510" y="150">output:</text><text class="ak-h" x="510" y="176">a category</text><text class="ak-s" x="510" y="200">3 nearest pets vote</text>`;
            } else if (st.mode === 'reg') {
              const F = K.frame(80, 40, 400, 300, [40, 200], [100, 700]), f = x => 50 + 3 * x;
              s += K.axes(F, { xt: [50, 100, 150, 200], yt: [200, 400, 600], xl: 'house size (m²)', yl: 'price (k$)' });
              const r1 = K.rng(3); for (let i = 0; i < 16; i++) { const x = 45 + i * 9.5, y = f(x) + K.gauss(r1) * 35; s += `<circle class="ak-c0" cx="${F.X(x)}" cy="${F.Y(y)}" r="5" opacity="0.7"/>`; }
              s += `<line class="ak-ln" x1="${F.X(40)}" y1="${F.Y(f(40))}" x2="${F.X(200)}" y2="${F.Y(f(200))}"/>`;
              const X = F.X(st.size), Y = F.Y(f(st.size));
              s += `<line class="ak-ln on thin dash" x1="${X}" y1="${F.y + F.h}" x2="${X}" y2="${Y}"/><line class="ak-ln on thin dash" x1="${F.x}" y1="${Y}" x2="${X}" y2="${Y}"/><circle class="ak-c1" cx="${X}" cy="${Y}" r="11" style="stroke:var(--ink);stroke-width:3"/>`;
              s += `<text class="ak-s" x="510" y="150">output:</text><text class="ak-h" x="510" y="176">a number</text><text class="ak-b" x="510" y="214" style="fill:var(--accent)">$${f(st.size)}k</text><text class="ak-s" x="510" y="236">for ${st.size} m²</text>`;
            } else {
              const g = st.gen, ctx = st.genCtx || '^', d = st.genD || nextDist('^'), pick = st.genD ? g[g.length - 1] : null;
              s += `<text class="ak-s" x="60" y="50">GENERATED, ONE LETTER AT A TIME</text><rect class="ak-fr" x="60" y="62" width="400" height="70" rx="12"/>`;
              s += `<text x="80" y="110" style="font:800 38px var(--mono);fill:var(--ink)">${esc(g.replace('$', ''))}<tspan style="fill:var(--accent)" class="${timer ? '' : ''}">${g.endsWith('$') ? '' : '▍'}</tspan></text>`;
              s += `<text class="ak-s" x="60" y="170">NEXT-LETTER CHOICES after ${ctx === '^' ? 'the start' : '"' + ctx + '"'}${pick ? ' · picked ' + (pick === '$' ? 'end' : '"' + pick + '"') : ''}</text>`;
              d.slice(0, 6).forEach(([c, p], i) => { const y = 184 + i * 28;
                s += `<text class="ak-m" x="78" y="${y + 15}" text-anchor="middle">${c === '$' ? 'end' : c}</text><rect class="ak-fr2" x="100" y="${y}" width="300" height="20" rx="5"/><rect x="100" y="${y}" width="${Math.max(3, p * 300)}" height="20" rx="5" style="fill:${c === pick ? 'var(--on)' : 'var(--accent)'}"/><text class="ak-s" x="410" y="${y + 15}">${(p * 100).toFixed(0)}%</text>`; });
              s += `<text class="ak-s" x="510" y="150">output:</text><text class="ak-h" x="510" y="176">something new</text><text class="ak-s" x="510" y="200">learned from ${NAMES.length} names</text>`;
            }
            api.svg(SVG(680, 380, s));
          };
          const gen = () => { stopGen(); st.gen = ''; st.genD = null; st.genCtx = '^';
            timer = setInterval(() => { const last = st.gen.length ? st.gen[st.gen.length - 1] : '^', d = nextDist(last); st.genD = d; st.genCtx = last;
              let r = Math.random(), c = d[d.length - 1][0]; for (const [k, p] of d) { if ((r -= p) <= 0) { c = k; break; } }
              if (st.gen.length >= 9) c = '$';
              st.gen += c; if (c === '$') { stopGen(); const nm = st.gen.replace('$', ''); api.toast(NAMES.includes(nm) ? `"${nm}" was in the training list` : `"<b>${nm}</b>": a brand-new name`); }
              draw(); api.refresh(); }, 420); };
          const o = api.overlay(`<button class="sbtn ${st.mode === 'class' ? 'pri' : ''}" data-m="class">Classify</button><button class="sbtn ${st.mode === 'reg' ? 'pri' : ''}" data-m="reg">Regress</button><button class="sbtn ${st.mode === 'gen' ? 'pri' : ''}" data-m="gen">Generate</button><span id="wia-x"></span>`, 'bottom');
          const extra = () => { const x = o.querySelector('#wia-x');
            x.innerHTML = st.mode === 'reg' ? `<span class="slider">size <input type="range" min="40" max="200" value="${st.size}" id="wia-sz"> ${st.size} m²</span>` : st.mode === 'gen' ? `<button class="sbtn" id="wia-gen">✨ Make a name</button>` : '';
            const sz = x.querySelector('#wia-sz'); if (sz) sz.oninput = () => { st.size = +sz.value; sz.parentElement.lastChild.textContent = ' ' + st.size + ' m²'; draw(); api.refresh(); };
            const gb = x.querySelector('#wia-gen'); if (gb) gb.onclick = gen; };
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; stopGen(); st.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(z => z.classList.toggle('pri', z === b)); extra(); if (st.mode === 'gen' && !st.gen) gen(); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { if (st.mode !== 'class' || !e.target.closest('[data-id=plot]')) return; const p = K.pt(api, e), F = K.frame(80, 40, 400, 300, [0, 30], [15, 70]);
            st.pet = { x: F.ix(p.x), y: F.iy(p.y) }; draw(); api.refresh(); });
          api.onLeave(stopGen);
          extra(); draw();
        },
        code: st => ({ title: 'Three kinds of output', lines: ['<span class="c"># classification → a label</span>', 'model(pet)   <span class="c"># → "dog"</span>', '', '<span class="c"># regression → a number</span>', `model(house) <span class="c"># → ${50 + 3 * st.size} (k$)</span>`, '', '<span class="c"># generation → new content</span>', '<span class="k">while</span> c != END:', '    c = sample(model(text)); text += c'], hl: st.mode === 'class' ? [1] : st.mode === 'reg' ? [4] : [7, 8] }),
        panel: st => ({ title: 'Task type', rows: [{ k: 'Classification', sub: 'spam? cat or dog?', v: 'label', hl: st.mode === 'class' }, { k: 'Regression', sub: 'price, temperature', v: 'number', hl: st.mode === 'reg' }, { k: 'Generation', sub: 'text, images, code', v: 'new stuff', hl: st.mode === 'gen' }],
          foot: st.mode === 'gen' ? 'The generator is a <b>bigram model</b>: it only looks at the previous letter. LLMs look back over thousands of tokens.' : '' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'A model is a function with knobs', tag: 'Big idea',
        body: `<p>Strip away the hype and a <b>model</b> is a function: input in, output out. Its behaviour is set by adjustable numbers called <b>parameters</b>, like knobs.</p>
               <p>This model has two knobs, <code>w</code> and <code>b</code>. Drag the dials (up/down) until the line fits the students' scores.</p>`,
        note: ['Scale', 'This model has <b>2</b> parameters. GPT-3 had <b>175 billion</b>. Same idea: a function whose knobs were set by training instead of by hand.'],
        scene(api) {
          const st = api.st; let dragK = null, y0 = 0, v0 = 0, praised = false;
          const F = K.frame(330, 40, 320, 290, [0, 8], [30, 100]);
          const draw = () => {
            let s = `<rect class="ak-fr" x="30" y="70" width="250" height="230" rx="16" style="stroke:var(--ink);stroke-width:2"/><text class="ak-b" x="155" y="96" text-anchor="middle">MODEL</text><text class="ak-m" x="155" y="118" text-anchor="middle">y = w · x + b</text>`;
            [['w', st.w, 0, 10, 95], ['b', st.b, 0, 80, 215]].forEach(([k, v, lo, hi, cx]) => {
              const a = -135 + (v - lo) / (hi - lo) * 270, r = 36, cy = 190, rad = (a - 90) * Math.PI / 180;
              s += `<g data-id="${k}" style="cursor:ns-resize"><circle cx="${cx}" cy="${cy}" r="${r + 8}" style="fill:var(--panel2);stroke:var(--line);stroke-width:1.5"/>`;
              s += `<path d="M${cx + (r + 4) * Math.cos(-225 * Math.PI / 180)} ${cy + (r + 4) * Math.sin(-225 * Math.PI / 180)} A${r + 4} ${r + 4} 0 1 1 ${cx + (r + 4) * Math.cos(45 * Math.PI / 180)} ${cy + (r + 4) * Math.sin(45 * Math.PI / 180)}" style="fill:none;stroke:var(--line);stroke-width:4"/>`;
              s += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:var(--face-l);stroke:var(--stroke);stroke-width:2"/><line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(rad) * (r - 6)}" y2="${cy + Math.sin(rad) * (r - 6)}" style="stroke:var(--on);stroke-width:5;stroke-linecap:round"/>`;
              s += `<text class="ak-b" x="${cx}" y="${cy + 64}" text-anchor="middle">${k} = ${v.toFixed(1)}</text></g>`; });
            s += `<text class="ak-s" x="155" y="290" text-anchor="middle">drag a dial up or down</text>`;
            s += K.axes(F, { xt: [0, 2, 4, 6, 8], yt: [40, 60, 80, 100], xl: 'hours studied (x)', yl: 'test score (y)' });
            STUDY.forEach(([x, y]) => s += `<line class="ak-res" x1="${F.X(x)}" y1="${F.Y(y)}" x2="${F.X(x)}" y2="${F.Y(K.clamp(st.w * x + st.b, 30, 100))}"/>`);
            const ya = st.w * 0 + st.b, yb = st.w * 8 + st.b;
            s += `<clipPath id="wia-clip"><rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}"/></clipPath><line class="ak-ln acc" clip-path="url(#wia-clip)" x1="${F.X(0)}" y1="${F.Y(ya)}" x2="${F.X(8)}" y2="${F.Y(yb)}"/>`;
            STUDY.forEach(([x, y]) => s += `<circle class="ak-c1" cx="${F.X(x)}" cy="${F.Y(y)}" r="7"/>`);
            s += `<text class="ak-b" x="${F.x + F.w}" y="${F.y - 8}" text-anchor="end" style="fill:${mae(st.w, st.b) < 2 ? 'var(--accent)' : 'var(--bad)'}">off by ${mae(st.w, st.b).toFixed(1)} points on average</text>`;
            api.svg(SVG(680, 380, s));
          };
          K.drag(api, { down: (p, e) => { const g = e.target.closest('[data-id]'); if (!g) return false; dragK = g.dataset.id; y0 = p.y; v0 = st[dragK]; return true; },
            move: p => { const span = dragK === 'w' ? 10 : 80; st[dragK] = Math.round(K.clamp(v0 + (y0 - p.y) / 160 * span, 0, span) * 10) / 10; draw(); api.refresh();
              if (!praised && mae(st.w, st.b) < 1.4) { praised = true; api.toast('Great fit! <b>Training</b> finds this automatically (lesson 3)'); } },
            up: () => { dragK = null; } });
          draw();
        },
        code: st => ({ title: 'The model, in Python', lines: ['<span class="k">def</span> model(x, w, b):', '    <span class="k">return</span> w * x + b', '', `w, b = <span class="n">${st.w.toFixed(1)}</span>, <span class="n">${st.b.toFixed(1)}</span>   <span class="c"># the knobs</span>`, `model(<span class="n">5</span>, w, b)  <span class="c"># → ${(5 * st.w + st.b).toFixed(1)}</span>`, '', '<span class="c"># best knobs for this data:</span>', '<span class="c"># w ≈ 4.5, b ≈ 47</span>'], hl: [3] }),
        panel: st => ({ title: 'Parameters', rows: [{ k: 'w', sub: 'slope: points per hour', v: st.w.toFixed(1) }, { k: 'b', sub: 'score with 0 hours', v: st.b.toFixed(1) }, { k: 'Average miss', v: mae(st.w, st.b).toFixed(1) + ' pts', hl: true }, { k: 'Parameter count', v: 2 }], foot: 'Red dashes are the <b>errors</b>. Training means turning knobs to shrink them.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Narrow AI vs LLMs', tag: 'Concept',
        body: `<p>For decades every task needed its own <b>narrow model</b>, trained on its own data: one for spam, another for translation. <b>Large language models</b> changed that: one huge model, trained on vast text, handles many tasks from a written request.</p>
               <p>Switch modes and click a task.</p>`,
        note: ['Both still matter', 'Narrow models still run fraud checks, recommendations and spam filters, because they are tiny, fast and cheap. LLMs win when the task is open-ended or new.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.4, 13.6, 8.4, 0.4, { cls: 'board' });
            const tx = i => i * 2.15;
            if (st.llm) {
              s += Iso.box(1, 0.4, 0, 10.6, 2.6, 1.8, { cls: st.task >= 0 ? 'on' : '', extra: Iso.textL(6.3, 3.0, 0.9, 'ONE LARGE LANGUAGE MODEL', 'big', 16) });
            } else TASKS.forEach((t, i) => s += Iso.box(tx(i) + 0.2, 1.2, 0, 1.4, 1.4, 0.9, { cls: st.task === i ? 'on' : 'plain', extra: Iso.textL(tx(i) + 0.9, 2.6, 0.45, 'model ' + (i + 1), '', 8) }));
            TASKS.forEach((t, i) => s += Iso.line([[tx(i) + 0.9, st.llm ? 3.0 : 2.6, 0.05], [tx(i) + 0.9, 5.4, 0.05]], 'wire' + (st.task === i ? ' live' : '')));
            TASKS.forEach((t, i) => s += Iso.box(tx(i), 5.4, 0, 1.8, 1.6, 0.5, { cls: 'click' + (st.task === i ? ' on' : ''), id: 't' + i, extra: Iso.textL(tx(i) + 0.9, 7.0, 0.25, t[0], '', 9) }));
            if (st.task >= 0) s += Iso.pill(st.llm ? 6.3 : tx(st.task) + 0.9, st.llm ? 1.7 : 1.9, st.llm ? 1.8 : 0.9, TASKS[st.task][1], 'acc', 60);
            else s += Iso.pill(6, 6.2, 0.5, 'click a task', 'soft blink', 50);
            api.svg(Iso.svg(s, 30, 620, 420));
          };
          const o = api.overlay(`<button class="sbtn ${st.llm ? '' : 'pri'}" data-l="0">Narrow models</button><button class="sbtn ${st.llm ? 'pri' : ''}" data-l="1">One LLM</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; st.llm = b.dataset.l === '1'; o.querySelectorAll('[data-l]').forEach(z => z.classList.toggle('pri', z === b)); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.task = +g.dataset.id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => st.llm ? { title: 'One model, many tasks', lines: ['<span class="c"># the task is just part of the input</span>', 'llm(<span class="s">"Is this spam? Win cash now"</span>)', 'llm(<span class="s">"Translate to French: Hello"</span>)', 'llm(<span class="s">"Summarise this report: ..."</span>)', 'llm(<span class="s">"Write a Python add function"</span>)', '', '<span class="c"># outputs are illustrative</span>'], hl: st.task >= 0 && st.task < 4 ? [st.task + 1] : [] }
          : { title: 'One model per task', lines: ['spam_model  = train(spam_emails)', 'translator  = train(sentence_pairs)', 'summariser  = train(doc_summaries)', 'coder       = train(code_examples)', 'sentiment   = train(rated_reviews)', 'qa_model    = train(question_answers)', '', '<span class="c"># 6 datasets, 6 training runs</span>'], hl: st.task >= 0 ? [st.task] : [] },
        panel: st => ({ title: st.llm ? 'General model' : 'Narrow models', rows: [{ k: 'Models', v: st.llm ? 1 : 6, hl: true }, { k: 'Training data', v: st.llm ? 'trillions of tokens' : '6 labelled sets' }, { k: 'New task?', v: st.llm ? 'just ask' : 'collect data, train' }, { k: 'Cost per answer', v: st.llm ? 'higher' : 'tiny' }], foot: 'Rough comparison. The LLM lessons come in units 3 to 6.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Seventy years in a minute', tag: 'Story',
        body: `<p>AI is older than you might think. The idea of a machine that <b>learns</b> appeared in 1958; it took fifty years of bigger data and faster chips for it to win.</p>
               <p>Press play, or drag through the years. Click any dot.</p>`,
        note: ['AI winters', 'Twice (the 1970s and the late 1980s) hype ran ahead of results and funding dried up. Deep learning only took off once GPUs and huge datasets arrived.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const cur = EV.filter(e => e[0] <= st.year).pop();
            let s = `<line class="ak-ax" x1="30" x2="650" y1="210" y2="210" style="stroke-width:3"/>`;
            [1950, 1970, 1990, 2010, 2015, 2020, 2025].forEach(y => s += `<line class="ak-gl" x1="${TX(y)}" x2="${TX(y)}" y1="204" y2="216"/><text class="ak-s" x="${TX(y)}" y="234" text-anchor="middle">${y}</text>`);
            s += `<rect x="30" y="206" width="${TX(st.year) - 30}" height="8" rx="4" style="fill:var(--accent)"/>`;
            EV.forEach((e, i) => { const x = TX(e[0]), lit = e[0] <= st.year, lv = i % 3, up = i % 2 === 0, ly = up ? 180 - lv * 0 - (i % 4 < 2 ? 0 : 26) : 250 + (i % 4 < 2 ? 22 : 48);
              s += `<g data-id="${i}"><line x1="${x}" x2="${x}" y1="210" y2="${up ? ly + 4 : ly - 14}" style="stroke:var(--ink3);stroke-width:1"/><circle cx="${x}" cy="210" r="${cur === e ? 11 : 8}" style="fill:${lit ? (cur === e ? 'var(--on)' : 'var(--accent)') : 'var(--panel)'};stroke:var(--ink);stroke-width:2"/>`;
              s += `<text class="ak-s" x="${x}" y="${ly}" text-anchor="middle" style="fill:${lit ? 'var(--ink)' : 'var(--ink3)'};font-weight:${cur === e ? 800 : 600}">${e[1]}</text></g>`; });
            if (cur) s += `<rect class="ak-fr" x="60" y="40" width="560" height="84" rx="14" style="stroke:var(--accent);stroke-width:2"/><text x="84" y="80" style="font:800 30px var(--mono);fill:var(--accent)">${cur[0]}</text><text class="ak-b" x="180" y="72">${cur[1]}</text><text class="ak-t" x="180" y="96">${esc(cur[2].length > 62 ? cur[2].slice(0, cur[2].lastIndexOf(' ', 62)) : cur[2])}</text><text class="ak-t" x="180" y="113">${esc(cur[2].length > 62 ? cur[2].slice(cur[2].lastIndexOf(' ', 62) + 1) : '')}</text>`;
            s += `<text x="${TX(st.year)}" y="340" text-anchor="middle" style="font:800 22px var(--mono);fill:var(--ink)">${st.year}</text>`;
            api.svg(SVG(680, 370, s));
          };
          const stop = () => { clearInterval(timer); timer = null; const b = o.querySelector('[data-p]'); if (b) b.textContent = '▶ Play'; };
          const o = api.overlay(`<button class="sbtn pri" data-p>▶ Play</button><span class="slider">year <input type="range" min="1950" max="2025" value="${st.year}" id="wia-yr"></span>`, 'bottom');
          const yr = o.querySelector('#wia-yr');
          const set = y => { const prev = EV.filter(e => e[0] <= st.year).length; st.year = y; yr.value = y; draw(); api.refresh(); if (EV.filter(e => e[0] <= y).length === EV.length && prev < EV.length) api.toast('From 1958\'s perceptron to ChatGPT: <b>64 years</b>'); };
          o.querySelector('[data-p]').onclick = e => { if (timer) return stop(); if (st.year >= 2025) st.year = 1950; e.target.textContent = '⏸ Pause'; timer = setInterval(() => { if (st.year >= 2025) return stop(); set(st.year + 1); }, 110); };
          yr.oninput = () => { stop(); set(+yr.value); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; stop(); set(EV[+g.dataset.id][0]); });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Milestones', lines: EV.map(e => `<span class="n">${e[0]}</span>  ${e[1]}`), hl: [EV.filter(e => e[0] <= st.year).length - 1] }),
        panel: st => ({ title: 'Three dates to remember', rows: [{ k: 'Perceptron', sub: 'learning machine', v: '1958', hl: st.year >= 1958 && st.year < 2012 }, { k: 'Deep learning boom', sub: 'AlexNet + GPUs', v: '2012', hl: st.year >= 2012 && st.year < 2017 }, { k: 'Transformer', sub: 'the LLM engine', v: '2017', hl: st.year >= 2017 }], foot: 'You will build the perceptron in lesson 4 and the transformer in lesson 9.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>AI today mostly means <b>machine learning</b>: functions with knobs, tuned from examples instead of rules. Next: how to turn the world into the numbers those functions need. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What makes the second spam filter "machine learning"?', o: ['It uses more rules', 'It worked out word weights from labelled examples', 'It runs on a GPU', 'It reads the sender\'s address'], a: 1, why: 'No human wrote its rules: it learned them from examples.' },
          { q: 'Predicting tomorrow\'s temperature in °C is…', o: ['Classification', 'Regression', 'Generation', 'Not possible'], a: 1, why: 'The output is a number, so it\'s regression.' },
          { q: 'A model\'s parameters are…', o: ['The questions you ask it', 'The adjustable numbers set during training', 'Its training emails', 'The computer it runs on'], a: 1, why: 'Parameters are the knobs. GPT-3 has 175 billion of them.' },
        ],
        scene(api) {
          Iso.reset(34);
          let s = Iso.box(-0.6, -0.6, -0.4, 11, 8.2, 0.4, { cls: 'board' });
          s += Iso.box(0.4, 0.4, 0, 2.2, 2, 1.1, { cls: 'plain', extra: Iso.textL(1.5, 2.4, 0.55, 'RULES', '', 12) });
          s += Iso.line([[2.6, 1.4, 0.3], [5.2, 1.4, 0.3]], 'wire');
          s += Iso.box(5.2, 0.4, 0, 2.4, 2, 1.1, { cls: 'plain', extra: Iso.textL(6.4, 2.4, 0.55, 'PROGRAM', '', 11) });
          s += Iso.box(0.4, 4.6, 0, 2.2, 2, 1.5, { cls: 'on', extra: Iso.textL(1.5, 6.6, 0.75, 'EXAMPLES', '', 10) });
          s += Iso.line([[2.6, 5.6, 0.3], [5.2, 5.6, 0.3]], 'wire live');
          s += Iso.box(5.2, 4.6, 0, 2.4, 2, 1.5, { cls: '', extra: Iso.textL(6.4, 6.6, 0.75, 'MODEL', '', 12) });
          s += Iso.pill(9.6, 0.9, 0, 'old way: humans write rules', 'soft');
          s += Iso.pill(9.6, 5.1, 0, 'ML: learn from examples', 'acc');
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Rules vs learning', sub: 'hand-coded vs from examples', v: 'ML' }, { k: 'Task types', sub: 'what comes out', v: 'label · number · new' }, { k: 'Model', sub: 'function + parameters', v: 'y = wx + b' }, { k: 'Narrow vs LLM', sub: 'one task vs many', v: '6 → 1' }, { k: 'Key dates', v: '1958 · 2012 · 2017' }],
          foot: 'Next up: <b>Data as Numbers</b>.' }),
      },
    ],
  });
})();
