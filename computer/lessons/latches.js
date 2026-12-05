// Lesson · Remembering a Bit
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.la-still{animation:none}
    .la-wrap{position:absolute;inset:0;display:flex;flex-direction:column;padding:4px 0 66px}
    .la-iso{flex:1;min-height:0;display:flex} .la-iso svg.scene{width:100%;height:100%}
    .la-tim{height:132px;padding:0 22px;flex:none} .la-tim svg{width:100%;height:100%;display:block}
    svg .la-w{fill:none;stroke:var(--ink3);stroke-width:2.5} svg .la-w.on{stroke:var(--on);stroke-width:3}
    svg .la-lab{fill:var(--ink2);font:700 12px var(--mono)} svg .la-edge{stroke:var(--on);stroke-width:1.5;stroke-dasharray:3 4}
    svg .la-grid{stroke:var(--line);stroke-width:1}
    svg .la-l{fill:none;stroke:var(--ink3);stroke-width:3;stroke-linecap:round;stroke-linejoin:round} svg .la-l.on{stroke:var(--on);stroke-width:4}
    svg .la-l.z{stroke:var(--ink);stroke-width:4}
    svg .la-t{fill:var(--panel);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round} svg .la-tx{fill:var(--ink);font:700 13px var(--mono)} svg .la-sm{fill:var(--ink2);font:600 11.5px var(--sans)}
    svg .la-sw{fill:var(--panel);stroke:var(--ink);stroke-width:2.5} svg .la-sw.on{fill:var(--accent)}
    svg .la-node{stroke:var(--ink);stroke-width:2.5;fill:var(--panel2)} svg .la-node.on{fill:var(--on)}
    svg .la-big{fill:var(--ink);font:800 15px var(--mono)} svg .la-acc{fill:var(--accent);font:800 11px var(--sans);letter-spacing:.12em}`;
  document.head.appendChild(css);
  const fixCode = L => { L.steps.forEach(s => { if (s.code) { const f = s.code; s.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } }); return L; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const still = (html, on) => on ? html.replace('class="scene"', 'class="scene la-still"') : html;
  const W = (pts, on) => Iso.line(pts, 'wire' + (on ? ' live' : ''));
  const lamp = (x, y, on, lab) => Iso.box(x, y, 0, 1.1, 1.1, 1.1, { cls: on ? 'on' : '', extra: Iso.textL(x + .55, y + 1.1, .55, lab, '', 13) }) + (on ? Iso.halo(x + .55, y + .55, 1.3, 55) : '');
  const btn = (x, y, on, lab, id, hold) => Iso.box(x - .15, y - .15, 0, 1.5, 1.4, .2, { cls: 'plain' }) + Iso.box(x, y, .2, 1.2, 1.1, on ? .15 : .5, { cls: 'click ' + (on ? 'on' : ''), id, extra: Iso.textL(x + .6, y + 1.1, on ? .27 : .45, lab, '', 13) }).replace(`data-id="${id}"`, `data-id="${id}" data-hold="${hold}"`);
  const gate = (x, y, w, d, lab, sub) => Iso.box(x, y, 0, w, d, .9, { cls: 'plain', extra: Iso.textL(x + w / 2, y + d, .45, lab, 'big', 15) + (sub ? Iso.textT(x + w / 2, y + d / 2, .9, sub, 'dark', 12) : '') });

  // press-and-hold: a pointer-down on [data-hold] sets st[key] = 1 until release
  function holdable(api, onChange) {
    let held = null;
    const down = e => { const g = e.target.closest('[data-hold]'); if (!g) return; e.preventDefault(); held = g.dataset.hold; onChange(held, 1); };
    const up = () => { if (held) { const h = held; held = null; onChange(h, 0); } };
    api.stage.addEventListener('pointerdown', down);
    document.getElementById('overlay').addEventListener('pointerdown', down);
    addEventListener('pointerup', up); api.onLeave(() => removeEventListener('pointerup', up));
  }
  // a little timing diagram: rows of 0/1 histories
  function timing(rows, marks = []) {
    const N = 64, x0 = 46, x1 = 600, dx = (x1 - x0) / (N - 1), rh = 38;
    let s = `<svg viewBox="0 0 610 ${rows.length * rh + 6}" preserveAspectRatio="none">`;
    marks.forEach(i => { const x = x0 + i * dx; s += `<line class="la-edge" x1="${x}" y1="2" x2="${x}" y2="${rows.length * rh}"/>`; });
    rows.forEach(([name, h, cls], r) => {
      const yHi = r * rh + 8, yLo = r * rh + 30, pad = Array(Math.max(0, N - h.length)).fill(null).concat(h.slice(-N));
      s += `<line class="la-grid" x1="${x0}" y1="${yLo}" x2="${x1}" y2="${yLo}"/><text class="la-lab" x="4" y="${yLo - 6}">${name}</text>`;
      let d = '', prev = null;
      pad.forEach((v, i) => { if (v == null) return; const x = x0 + i * dx, y = v ? yHi : yLo; d += prev == null ? `M${x},${y}` : (prev !== v ? `L${x},${prev ? yHi : yLo} L${x},${y}` : '') ; d += ` L${x + dx},${y}`; prev = v; });
      s += `<path class="la-w ${cls || 'on'}" d="${d}"/>`;
    });
    return s + '</svg>';
  }

  Course.register(fixCode({
    id: 'latches',
    state: () => ({ fb: { a: 0, q: 0 }, sr: { s: 0, r: 0, q: 0, qb: 1 }, dl: { d: 1, e: 0, q: 0, h: [] }, ff: { d: 1, clk: 0, q: 0, h: [], edges: [], auto: false }, reg: { d: 0b10110010, q: 0, loads: 0 }, sram: { q: 1, wl: 0, bl: null, blb: null, ph: '', op: '' } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A loop that remembers', tag: 'Concept',
        body: `<p>Every gate so far forgets instantly: change the input and the output follows. To <b>remember</b>, we wire a gate's <b>output back into its own input</b>. That's called <b>feedback</b>.</p>
               <p>Press and hold the button, then let go. The lamp stays on, because the gate keeps feeding itself a 1.</p>`,
        note: ['The catch', 'It remembers, but only one way: nothing can turn it off again except cutting the power. We need a way to reset it too.'],
        scene(api) {
          const f = api.st.fb; let first = true;
          const draw = () => {
            Iso.reset(42);
            let s = Iso.box(-0.6, -0.6, -0.4, 10, 5.4, 0.4, { cls: 'board' });
            s += W([[1.4, 1.5, 0], [3.2, 1.5, 0]], f.a) + W([[5, 2, 0], [7.2, 2, 0]], f.q) + W([[6.2, 2, 0], [6.2, 3.8, 0], [2.6, 3.8, 0], [2.6, 2.5, 0], [3.2, 2.5, 0]], f.q);
            s += btn(0.2, 1, f.a, 'PUSH', 'in', 'a') + gate(3.2, 1.1, 1.8, 1.8, 'OR') + lamp(7.2, 1.45, f.q, f.q ? '1' : '0');
            s += Iso.pill(4.4, 3.8, 0, 'feedback: output → input', f.q ? 'on' : 'soft');
            api.svg(still(Iso.svg(s, 30), !first)); first = false; api.refresh();
          };
          const ov = api.overlay('<button class="sbtn pri" data-hold="a">Hold to press</button><button class="sbtn" id="pw">⏻ Power off and on</button>', 'bottom');
          holdable(api, (k, v) => { const was = f.q; f.a = v; f.q = f.a | f.q; draw(); if (!v && f.q && was) api.toast('You let go… and it\'s <b>still on</b>. It remembers!'); });
          ov.querySelector('#pw').onclick = () => { f.a = 0; f.q = 0; draw(); };
          draw();
        },
        code: st => ({ title: 'The loop, in C', lines: ['q = <span class="n">0</span>;', '<span class="k">for</span> (;;) {               <span class="c">// gates run constantly</span>', `    q = a | q;           <span class="c">// ${st.fb.a} | … → ${st.fb.q}</span>`, '}'], hl: [2] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Button', v: st.fb.a ? 'pressed' : 'up', hl: !!st.fb.a }, { k: 'Output q', v: st.fb.q, hl: !!st.fb.q }], foot: 'Once q is 1, <code>a | q</code> is 1 whatever a is. The circuit is stuck holding its own value.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The SR latch', tag: 'Play',
        body: `<p>Cross two <b>NOR</b> gates so each one's output feeds the other. Now there are two buttons: <b>S</b> (set) makes Q = 1, <b>R</b> (reset) makes Q = 0.</p>
               <p>Tap one and let go: the latch <b>holds</b> whatever you last chose. One bit of memory, made from just two gates.</p>`,
        note: ['Don\'t press both', 'S and R together force both outputs to 0, which breaks the rule that Q̄ is the opposite of Q. Let go of both at once and the result is a coin toss. Engineers call it the forbidden state.'],
        scene(api) {
          const r = api.st.sr; let first = true;
          const settle = () => { for (let i = 0; i < 4; i++) { r.q = +!(r.r || r.qb); r.qb = +!(r.s || r.q); } };
          const draw = () => {
            Iso.reset(38);
            let s = Iso.box(-0.6, -0.6, -0.4, 10.6, 7, 0.4, { cls: 'board' });
            s += W([[1.4, 1.1, 0], [3, 1.1, 0]], r.r) + W([[1.4, 5.3, 0], [3, 5.3, 0]], r.s);
            s += W([[5, 1.5, 0], [8, 1.5, 0]], r.q) + W([[5, 4.7, 0], [8, 4.7, 0]], r.qb);
            s += W([[6, 1.5, 0], [6, 3.25, 0], [2.4, 3.25, 0], [2.4, 4.2, 0], [3, 4.2, 0]], r.q);
            s += W([[6.9, 4.7, 0], [6.9, 2.75, 0], [1.8, 2.75, 0], [1.8, 2.0, 0], [3, 2.0, 0]], r.qb);
            s += btn(0.2, .6, r.r, 'R', 'R', 'r') + gate(3, .6, 2, 1.8, 'NOR') + lamp(8, .95, r.q, 'Q');
            s += gate(3, 3.8, 2, 1.8, 'NOR') + btn(0.2, 4.8, r.s, 'S', 'S', 's') + lamp(8, 4.15, r.qb, 'Q̄');
            s += Iso.pill(10.6, 1.5, .5, 'Q = ' + r.q, r.q ? 'on' : 'soft') + Iso.pill(10.6, 4.7, .5, 'Q̄ = ' + r.qb, r.qb ? 'on' : 'soft');
            api.svg(still(Iso.svg(s, 30), !first)); first = false; api.refresh();
          };
          api.overlay('<button class="sbtn pri" data-hold="s">Hold S (set)</button><button class="sbtn" data-hold="r">Hold R (reset)</button>', 'bottom');
          holdable(api, (k, v) => { r[k] = v; settle(); draw(); if (r.s && r.r) api.toast('Both pressed: Q and Q̄ are both 0. Forbidden!'); });
          settle(); draw();
        },
        code: st => ({ title: 'Two NOR gates, in C', lines: ['<span class="c">// each gate reads the other\'s output</span>', `q  = !(r || qb);   <span class="c">// !(${st.sr.r} || ${st.sr.qb}) = ${st.sr.q}</span>`, `qb = !(s || q);    <span class="c">// !(${st.sr.s} || ${st.sr.q}) = ${st.sr.qb}</span>`], hl: [1, 2] }),
        panel: st => { const r = st.sr, row = (s, rr, q, lab) => ({ k: `S=${s} R=${rr}`, sub: lab, v: q, hl: r.s === s && r.r === rr }); return { title: 'SR latch truth table', rows: [row(0, 0, 'Q', 'hold: keep last value'), row(1, 0, 1, 'set'), row(0, 1, 0, 'reset'), row(1, 1, '✗', 'forbidden')], foot: `Right now Q = <b>${r.q}</b>.` }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The D latch', tag: 'Play',
        body: `<p>Two buttons and a forbidden state are awkward. The <b>D latch</b> fixes it: one <b>D</b> (data) input says <i>what</i> to store, and an <b>E</b> (enable) input says <i>when</i>.</p>
               <p>While E is held, Q copies D. Let go of E and Q freezes. Flip D, then hold and release E, and watch the timeline.</p>`,
        note: ['Transparent', 'While enabled, a D latch is "transparent": D flows straight through to Q. That turns out to be a problem when many latches are chained, as you\'ll see next.'],
        scene(api) {
          const L = api.st.dl; let first = true;
          const iso = () => {
            Iso.reset(38);
            let s = Iso.box(-0.6, -0.6, -0.4, 10.4, 5, 0.4, { cls: 'board' });
            s += W([[1.4, 1.3, 0], [3.2, 1.3, 0]], L.d) + W([[1.4, 3.3, 0], [3.2, 3.3, 0]], L.e) + W([[5.8, 2.3, 0], [8, 2.3, 0]], L.q);
            s += Iso.box(0.2, .8, 0, 1.2, 1.1, L.d ? .9 : .35, { cls: 'click ' + (L.d ? 'on' : ''), id: 'd', extra: Iso.textL(.8, 1.9, L.d ? .45 : .17, 'D=' + L.d, '', 12) });
            s += btn(0.2, 2.8, L.e, 'E', 'e', 'e') + gate(3.2, .9, 2.6, 2.8, 'D LATCH') + lamp(8, 1.75, L.q, 'Q');
            s += Iso.pill(10.3, 2.3, .5, L.e ? 'enabled: Q follows D' : 'holding', L.e ? 'on' : 'soft');
            return still(Iso.svg(s, 24), !first);
          };
          api.svg(`<div class="la-wrap"><div class="la-iso"></div><div class="la-tim"></div></div>`);
          const isoN = api.stage.querySelector('.la-iso'), timN = api.stage.querySelector('.la-tim');
          const draw = () => { isoN.innerHTML = iso(); first = false; api.refresh(); };
          const tick = () => { if (L.e) L.q = L.d; L.h.push([L.d, L.e, L.q]); if (L.h.length > 64) L.h.shift(); timN.innerHTML = timing([['D', L.h.map(x => x[0])], ['E', L.h.map(x => x[1]), 'z'], ['Q', L.h.map(x => x[2])]]); };
          const t = setInterval(tick, 110); api.onLeave(() => clearInterval(t));
          api.overlay('<button class="sbtn" id="fd">Flip D</button><button class="sbtn pri" data-hold="e">Hold E (enable)</button>', 'bottom').querySelector('#fd').onclick = () => { L.d ^= 1; if (L.e) L.q = L.d; draw(); };
          holdable(api, (k, v) => { L.e = v; if (v) L.q = L.d; draw(); });
          api.stage.addEventListener('pointerdown', e => { if (!e.target.closest('[data-id=d]')) return; L.d ^= 1; if (L.e) L.q = L.d; draw(); });
          draw(); tick();
        },
        code: st => ({ title: 'A D latch, in Verilog', lines: ['<span class="k">always</span> @(*)', '  <span class="k">if</span> (en)', `    q = d;     <span class="c">// ${st.dl.e ? 'enabled: copying ' + st.dl.d : 'not enabled: q keeps ' + st.dl.q}</span>`], hl: st.dl.e ? [1, 2] : [1] }),
        panel: st => ({ title: 'D latch', rows: [{ k: 'D', sub: 'data', v: st.dl.d }, { k: 'E', sub: 'enable', v: st.dl.e, hl: !!st.dl.e }, { k: 'Q', sub: 'stored bit', v: st.dl.q, hl: true }], foot: 'Inside: the SR latch from before, plus two AND gates so S and R can never both be 1.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The edge-triggered flip-flop', tag: 'Concept',
        body: `<p>A <b>D flip-flop</b> is pickier still: it copies D only at the exact instant its clock input goes from 0 to 1, the <b>rising edge</b>. The rest of the time, D can wiggle all it likes.</p>
               <p>Flip D a few times, then tap the clock. The dashed lines mark the edges where Q was allowed to change.</p>`,
        note: ['Under the hood', 'A flip-flop is two D latches back to back, enabled on opposite clock levels (a "master–slave" pair). The first grabs D, the second shows it. The pair only lets a value through at the edge.'],
        scene(api) {
          const F = api.st.ff; let first = true, auto = null;
          const iso = () => {
            Iso.reset(38);
            let s = Iso.box(-0.6, -0.6, -0.4, 10.4, 5, 0.4, { cls: 'board' });
            s += W([[1.4, 1.3, 0], [3.2, 1.3, 0]], F.d) + W([[1.4, 3.3, 0], [3.2, 3.3, 0]], F.clk) + W([[5.8, 2.3, 0], [8, 2.3, 0]], F.q);
            s += Iso.box(0.2, .8, 0, 1.2, 1.1, F.d ? .9 : .35, { cls: 'click ' + (F.d ? 'on' : ''), id: 'd', extra: Iso.textL(.8, 1.9, F.d ? .45 : .17, 'D=' + F.d, '', 12) });
            s += btn(0.2, 2.8, F.clk, 'CLK', 'clk', 'clk') + gate(3.2, .9, 2.6, 2.8, 'FLIP-FLOP', '▷ clock') + lamp(8, 1.75, F.q, 'Q');
            return still(Iso.svg(s, 24), !first);
          };
          api.svg(`<div class="la-wrap"><div class="la-iso"></div><div class="la-tim"></div></div>`);
          const isoN = api.stage.querySelector('.la-iso'), timN = api.stage.querySelector('.la-tim');
          const draw = () => { isoN.innerHTML = iso(); first = false; api.refresh(); };
          const setClk = v => { if (v && !F.clk) { F.q = F.d; F.edgeNow = true; } F.clk = v; draw(); };
          const tick = () => { F.h.push([F.d, F.clk, F.q, F.edgeNow ? 1 : 0]); F.edgeNow = false; if (F.h.length > 64) F.h.shift(); const marks = F.h.map((x, i) => x[3] ? i + (64 - F.h.length) : -1).filter(i => i >= 0); timN.innerHTML = timing([['D', F.h.map(x => x[0])], ['CLK', F.h.map(x => x[1]), 'z'], ['Q', F.h.map(x => x[2])]], marks); };
          const t = setInterval(tick, 110); api.onLeave(() => { clearInterval(t); clearInterval(auto); });
          const ov = api.overlay('<button class="sbtn" id="fd">Flip D</button><button class="sbtn pri" data-hold="clk">Hold CLK</button><button class="sbtn" id="au">▶ Auto clock</button>', 'bottom');
          ov.querySelector('#fd').onclick = () => { F.d ^= 1; draw(); };
          ov.querySelector('#au').onclick = e => { if (auto) { clearInterval(auto); auto = null; e.target.textContent = '▶ Auto clock'; setClk(0); } else { let n = 0; auto = setInterval(() => setClk(++n % 2), 450); e.target.textContent = '⏸ Stop clock'; } };
          holdable(api, (k, v) => setClk(v));
          api.stage.addEventListener('pointerdown', e => { if (!e.target.closest('[data-id=d]')) return; F.d ^= 1; draw(); });
          draw(); tick();
        },
        code: st => ({ title: 'A flip-flop, in Verilog', lines: ['<span class="k">always</span> @(<span class="k">posedge</span> clk)   <span class="c">// only at the rising edge</span>', `  q <= d;                 <span class="c">// q = ${st.ff.q}</span>`], hl: st.ff.clk ? [0, 1] : [] }),
        panel: st => ({ title: 'Flip-flop', rows: [{ k: 'D', v: st.ff.d }, { k: 'CLK', v: st.ff.clk, hl: !!st.ff.clk }, { k: 'Q', v: st.ff.q, hl: true }], foot: 'Latch: "copy while enabled". Flip-flop: "copy at the edge". CPUs are built almost entirely from flip-flops.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Eight flip-flops make a register', tag: 'Play',
        body: `<p>Line up <b>8 flip-flops</b> and give them one shared clock wire. Now they store a whole <b>byte</b> at once. That's a <b>register</b>.</p>
               <p>Set the switches in front, then press <b>Clock ↑</b>. The byte jumps into the register and stays there, even as you keep changing the switches.</p>`,
        note: ['Inside your CPU', 'A modern core holds a few hundred registers like this one, 64 bits wide. They\'re the fastest memory in the whole computer.'],
        scene(api) {
          const R = api.st.reg; let first = true, pulse = 0, tm = null;
          const draw = () => {
            Iso.reset(36);
            let s = Iso.box(-2.6, -0.8, -0.4, 12.4, 6.4, 0.4, { cls: 'board' });
            s += W([[-1.6, 1.6, 0], [8.6, 1.6, 0]], pulse);
            for (let k = 0; k < 8; k++) { const x = k * 1.15 + .42, b = (R.d >> (7 - k)) & 1; s += W([[x, 3.4, 0], [x, 1, 0]], b); }
            s += Iso.box(-2.2, 1.1, 0, 1.2, 1, .7, { cls: pulse ? 'on' : 'plain', extra: Iso.textL(-1.6, 2.1, .35, 'CLK', '', 12) });
            for (let k = 0; k < 8; k++) { const b = (R.q >> (7 - k)) & 1; s += Iso.box(k * 1.15, 0, 0, .85, .95, b ? 1.1 : .45, { cls: (b ? 'on ' : 'plain ') + (pulse ? 'pop' : ''), extra: Iso.textL(k * 1.15 + .425, .95, b ? .55 : .22, b, '', 12) }); }
            for (let k = 0; k < 8; k++) { const b = (R.d >> (7 - k)) & 1; s += Iso.box(k * 1.15 + .1, 3.4, 0, .65, .9, b ? .9 : .3, { cls: 'click ' + (b ? 'on' : ''), id: k }); }
            s += Iso.pill(10.6, .45, .5, 'REGISTER = ' + R.q, 'acc') + Iso.pill(10.6, 3.85, .4, 'switches = ' + R.d, 'soft');
            api.svg(still(Iso.svg(s, 30), !first)); first = false; api.refresh();
          };
          onClick(api, id => { R.d ^= 1 << (7 - +id); draw(); });
          const ov = api.overlay('<button class="sbtn pri" id="ck">Clock ↑</button><button class="sbtn" id="rn">🎲 Random switches</button>', 'bottom');
          ov.querySelector('#ck').onclick = () => { R.q = R.d; R.loads++; pulse = 1; draw(); clearTimeout(tm); tm = setTimeout(() => { pulse = 0; draw(); }, 450); if (R.loads === 1) api.toast('Stored! Now change the switches: the register won\'t budge.'); };
          ov.querySelector('#rn').onclick = () => { R.d = Math.random() * 256 | 0; draw(); };
          api.onLeave(() => clearTimeout(tm));
          draw();
        },
        code: st => ({ title: 'An 8-bit register, in Verilog', lines: ['<span class="k">reg</span> [<span class="n">7</span>:<span class="n">0</span>] r;               <span class="c">// 8 flip-flops</span>', '<span class="k">always</span> @(<span class="k">posedge</span> clk)', `  r <= d;                   <span class="c">// d = ${st.reg.d}</span>`, '', `<span class="c">// r is now ${st.reg.q}</span>`], hl: [2] }),
        panel: st => ({ title: 'Register', rows: [{ k: 'Switches (D)', v: st.reg.d.toString(2).padStart(8, '0') }, { k: 'Stored (Q)', v: st.reg.q.toString(2).padStart(8, '0'), hl: true }, { k: 'As a number', v: st.reg.q }, { k: 'Clock ticks', v: st.reg.loads }] }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Inside SRAM: six transistors', tag: 'Deep dive',
        body: `<p>Your CPU's caches are <b>SRAM</b>, built from cells like this. Two <b>inverters</b> in a loop (4 transistors) hold the bit, just like our latch. Two more <b>access transistors</b> connect it to the <b>bit lines</b> when the <b>word line</b> is on.</p>
               <p>Write a 0 or a 1, or read it back, and watch the sequence.</p>`,
        note: ['Compare DRAM', 'Main memory (DRAM) uses just 1 transistor and a tiny capacitor per bit: denser and cheaper, but it leaks and must be refreshed many times a second. SRAM holds its bit as long as power is on. More in the RAM lesson.'],
        scene(api) {
          const S = api.st.sram; let tms = [];
          const lineCls = v => v == null ? '' : v ? 'on' : 'z';
          const draw = () => {
            const on = S.wl, q = S.q, qb = 1 - q;
            let s = `<svg class="scene ${S.drawn ? 'la-still' : ''}" viewBox="0 0 640 400">`;
            s += `<text class="la-acc" x="70" y="38">WORD LINE ${on ? '· ON' : ''}</text><path class="la-l ${on ? 'on' : ''}" d="M60,52 H580"/>`;
            s += `<path class="la-l ${lineCls(S.bl)}" d="M92,52 V350"/><path class="la-l ${lineCls(S.blb)}" d="M548,52 V350"/>`;
            s += `<text class="la-big" x="80" y="378">BL ${S.bl == null ? '' : '= ' + S.bl}</text><text class="la-big" x="520" y="378">BL̄ ${S.blb == null ? '' : '= ' + S.blb}</text>`;
            // access transistors
            s += `<path class="la-l ${on ? 'on' : ''}" d="M170,52 V172"/><path class="la-l ${on ? 'on' : ''}" d="M470,52 V172"/>`;
            s += `<path class="la-l ${on ? lineCls(S.bl) : ''}" d="M92,192 H140"/><path class="la-l ${on ? lineCls(q) : ''}" d="M200,192 H250"/>`;
            s += `<path class="la-l ${on ? lineCls(qb) : ''}" d="M390,192 H440"/><path class="la-l ${on ? lineCls(S.blb) : ''}" d="M500,192 H548"/>`;
            [[140, 'M5'], [440, 'M6']].forEach(([x, n]) => s += `<rect class="la-sw ${on ? 'on' : ''}" x="${x}" y="172" width="60" height="40" rx="8"/><text class="la-tx" x="${x + 30}" y="197" text-anchor="middle">${n}</text>`);
            // inverter loop
            s += `<path class="la-l ${lineCls(q)}" d="M250,192 V140 H272"/><path class="la-l ${lineCls(qb)}" d="M362,140 H390 V192"/>`;
            s += `<path class="la-l ${lineCls(qb)}" d="M390,192 V244 H368"/><path class="la-l ${lineCls(q)}" d="M278,244 H250 V192"/>`;
            s += `<path class="la-t" d="M272,112 L352,140 L272,168 Z"/><circle class="la-t" cx="357" cy="140" r="5"/><path class="la-t" d="M368,216 L288,244 L368,272 Z"/><circle class="la-t" cx="283" cy="244" r="5"/>`;
            s += `<text class="la-sm" x="300" y="100" text-anchor="middle">inverter (M1, M2)</text><text class="la-sm" x="330" y="296" text-anchor="middle">inverter (M3, M4)</text>`;
            s += `<circle class="la-node ${q ? 'on' : ''}" cx="250" cy="192" r="15"/><text class="la-tx" x="250" y="197" text-anchor="middle">${q}</text><text class="la-sm" x="222" y="226">Q</text>`;
            s += `<circle class="la-node ${qb ? 'on' : ''}" cx="390" cy="192" r="15"/><text class="la-tx" x="390" y="197" text-anchor="middle">${qb}</text><text class="la-sm" x="408" y="226">Q̄</text>`;
            if (S.ph) s += `<text class="la-big" x="320" y="340" text-anchor="middle">${S.ph}</text>`;
            api.svg(s + '</svg>'); S.drawn = true; api.refresh();
          };
          const seq = steps => { tms.forEach(clearTimeout); tms = []; let t = 0; steps.forEach(([fn, wait]) => { tms.push(setTimeout(() => { fn(); draw(); }, t)); t += wait; }); };
          const write = v => seq([[() => { S.op = 'w'; S.wl = 0; S.bl = v; S.blb = 1 - v; S.ph = `1. drive BL = ${v}, BL̄ = ${1 - v}`; }, 800], [() => { S.wl = 1; S.q = v; S.ph = '2. word line on: the loop flips to match'; }, 900], [() => { S.wl = 0; S.ph = '3. word line off: the bit is held'; }, 900], [() => { S.bl = S.blb = null; S.ph = ''; S.op = ''; }, 0]]);
          const read = () => seq([[() => { S.op = 'r'; S.wl = 0; S.bl = 1; S.blb = 1; S.ph = '1. pre-charge both bit lines to 1'; }, 800], [() => { S.wl = 1; S.bl = S.q; S.blb = 1 - S.q; S.ph = `2. word line on: the 0 side pulls its line down`; }, 900], [() => { S.wl = 0; S.ph = `3. sense amplifier reads: ${S.q}`; }, 1100], [() => { S.bl = S.blb = null; S.ph = ''; S.op = ''; }, 0]]);
          const ov = api.overlay('<button class="sbtn pri" data-v="1">Write 1</button><button class="sbtn" data-v="0">Write 0</button><button class="sbtn" id="rd">Read</button>', 'bottom');
          ov.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'rd') { read(); api.toast('Reading without disturbing the bit'); } else write(+b.dataset.v); };
          api.onLeave(() => tms.forEach(clearTimeout));
          S.drawn = false; S.wl = 0; S.bl = S.blb = null; S.ph = ''; S.op = ''; draw();
        },
        code: st => { const S = st.sram, ph = S.ph ? +S.ph[0] : 0;
          return { title: S.op === 'r' ? 'Reading the cell' : 'Writing the cell', lines: S.op === 'r'
            ? ['BL = BL̄ = <span class="n">1</span>;           <span class="c">// pre-charge</span>', 'WL = <span class="n">1</span>;                 <span class="c">// open M5, M6</span>', '<span class="c">// the side holding 0 drains its line</span>', 'bit = sense(BL, BL̄);    <span class="c">// compare the two</span>', 'WL = <span class="n">0</span>;']
            : ['BL = value; BL̄ = !value;  <span class="c">// strong drivers</span>', 'WL = <span class="n">1</span>;                   <span class="c">// open M5, M6</span>', '<span class="c">// drivers overpower the inverters</span>', 'WL = <span class="n">0</span>;                   <span class="c">// close: loop holds it</span>'],
            hl: S.op === 'r' ? [[], [0], [1, 2], [3, 4]][ph] || [] : [[], [0], [1, 2], [3]][ph] || [] }; },
        panel: st => ({ title: 'SRAM by numbers', rows: [{ k: 'Stored bit', v: st.sram.q, hl: true }, { k: 'Transistors per bit', v: 6 }, { k: '32 KB L1 cache', sub: '262,144 bits', v: '≈1.6 M transistors' }, { k: 'DRAM cell', sub: 'for comparison', v: '1 transistor + 1 capacitor' }] }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Feedback turned forgetful gates into memory. Next: the <b>clock</b>, the heartbeat that tells every flip-flop when to take its next value. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What lets a circuit remember a bit?', o: ['A bigger battery', 'Feeding an output back into an input', 'Using only AND gates', 'Running it faster'], a: 1, why: 'Feedback lets the circuit keep re-creating its own value.' },
          { q: 'A D flip-flop copies D to Q…', o: ['All the time', 'Only while the clock is 1', 'Only at the rising edge of the clock', 'Never'], a: 2, why: 'That\'s what "edge-triggered" means. A D latch copies while enabled.' },
          { q: 'How many transistors does a classic SRAM cell use per bit?', o: ['1', '2', '6', '64'], a: 2, why: 'Two cross-coupled inverters (4) plus two access transistors.' },
        ],
        scene(api) { Iso.reset(36); let s = Iso.box(-0.8, -0.8, -0.4, 11.2, 2.8, 0.4, { cls: 'board' }); const v = 0b10110010; for (let k = 0; k < 8; k++) { const b = (v >> (7 - k)) & 1; s += Iso.box(k * 1.2, 0, 0, .9, 1, b ? 1.1 : .45, { cls: b ? 'on' : 'plain' }); } s += Iso.pill(4.6, .5, 1.2, 'one register = 8 flip-flops', 'acc', 70); api.svg(Iso.svg(s, 30)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Feedback', sub: 'output wired to input', v: 'memory' }, { k: 'SR latch', sub: 'set / reset', v: '2 NORs' }, { k: 'D flip-flop', sub: 'copies at the clock edge', v: '↑' }, { k: 'Register', sub: '8 flip-flops, one clock', v: '1 byte' }, { k: 'SRAM', sub: 'cache memory', v: '6T / bit' }],
          foot: 'Next up: <b>the clock</b>.' }),
      },
    ],
  }));
})();
