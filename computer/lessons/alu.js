// Lesson · Registers & the ALU
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .box.alu-r.on .ft{fill:var(--accent)} svg .box.alu-r.on .fr{fill:var(--face-l)}
    svg .box.alu-bad.on .ft{fill:#e0584f} svg .box.alu-bad.on .fr{fill:var(--face-l)}
    svg .box.alu-flag.on .ft{fill:#e0584f}
    #stage svg.scene.alu-still{animation:none}
    svg .alu-arc{fill:none;stroke:var(--on);stroke-width:4;stroke-linecap:round;stroke-dasharray:9 7;animation:flow .5s linear infinite}
    svg .alu-pk rect{fill:var(--on);stroke:var(--stroke);stroke-width:1.5} svg .alu-pk text{fill:#2a1d00;font:700 12px var(--mono)}
    .alu-sel{font:700 14px var(--mono);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:7px 10px}`;
  document.head.appendChild(css);
  const fixCode = L => { L.steps.forEach(s => { if (s.code) { const f = s.code; s.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } }); return L; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const bin = (v, n = 8) => (v >>> 0).toString(2).padStart(n, '0');
  const sgn = v => (v & 128 ? v - 256 : v);
  const OPS = [['ADD', 'A + B', '+'], ['SUB', 'A − B', '−'], ['AND', 'A & B', '&'], ['OR', 'A | B', '|'], ['XOR', 'A ^ B', '^'], ['NOT', '~A', '~']];
  // the ALU: result + flags for op index o
  function alu(o, a, b) {
    let r, C = 0, V = 0;
    if (o === 0) { r = a + b; C = r > 255 ? 1 : 0; r &= 255; V = ((a ^ r) & (b ^ r) & 128) ? 1 : 0; }
    else if (o === 1) { r = (a - b) & 255; C = a < b ? 1 : 0; V = ((a ^ b) & (a ^ r) & 128) ? 1 : 0; }
    else r = [0, 0, a & b, a | b, a ^ b, ~a & 255][o];
    return { r, Z: r === 0 ? 1 : 0, C, N: r >> 7, V };
  }
  // a byte as 8 cubes at (x0, y)
  function row(x0, y, v, o = {}) {
    let s = '';
    for (let k = 0; k < 8; k++) {
      const bit = (v >> (7 - k)) & 1, x = x0 + k * 1.1;
      s += Iso.box(x, y, 0, .85, .85, bit ? .8 : .3, { cls: (o.click ? 'click ' : '') + (bit ? 'on ' : '') + (o.cls || '') + (o.pop === k ? ' pop' : ''), id: o.id != null ? o.id + k : null,
        extra: o.nums === false ? '' : Iso.textL(x + .425, y + .85, bit ? .4 : .15, bit, '', 11) });
    }
    return s;
  }
  // a quadratic arc with a travelling value packet (screen-space path from world points)
  function arc(a, b, lift, v) {
    const P0 = Iso.P(...a), P2 = Iso.P(...b), P1 = Iso.P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + lift);
    const d = `M${P0.map(n => n.toFixed(1))} Q${P1.map(n => n.toFixed(1))} ${P2.map(n => n.toFixed(1))}`, w = String(v).length * 8 + 14;
    return `<path class="alu-arc" d="${d}"/><g class="alu-pk"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="6"/><text text-anchor="middle" dominant-baseline="central">${v}</text><animateMotion dur=".7s" fill="freeze" path="${d}"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" dur="1.1s" fill="freeze"/></g>`;
  }
  const still = (html, on) => on ? html.replace('class="scene"', 'class="scene alu-still"') : html;
  const flipBit = (st, id) => { const r = id[0], k = +id.slice(1); st[r] ^= 1 << (7 - k); return k; };

  Course.register(fixCode({
    id: 'alu',
    state: () => ({ a: 42, b: 23, op: 0, ctl: 0, fa: 200, fb: 100, fo: 0, dp: { a: 0, b: 1, op: 0, phase: 0, ticks: 0 }, sub: 1, sa: 12, sb: 5 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Registers hold the numbers', tag: 'Concept',
        body: `<p>Remember the flip-flop row that stores a byte? Inside a CPU, a few of those sit right next to the arithmetic circuits. They're called <b>registers</b>: the CPU's tiny, super-fast scratch pad.</p>
               <p>Here are two, <b>A</b> and <b>B</b>. Click bits to set the numbers we'll work with.</p>`,
        note: ['Real chips', 'An x86-64 core has 16 general registers of 64 bits each (<code>rax</code>, <code>rbx</code>…). Reading one takes well under a nanosecond, far faster than memory.'],
        scene(api) {
          const st = api.st;
          const draw = (pop, id) => {
            Iso.reset(40);
            let s = Iso.box(-2.4, -0.7, -0.4, 11.6, 4.6, 0.4, { cls: 'board' });
            [['a', 0], ['b', 2]].forEach(([r, y]) => {
              s += Iso.box(-2, y - .1, 0, 1.2, 1.05, 1, { cls: 'plain', extra: Iso.textL(-1.4, y + .95, .5, r.toUpperCase(), 'big', 22) });
              s += row(0, y, st[r], { click: true, id: r, pop: id && id[0] === r ? pop : -1 });
              s += Iso.pill(9.6, y + .4, .2, '= ' + st[r], r === 'a' ? 'acc' : 'on');
            });
            api.svg(Iso.svg(s, 30));
          };
          onClick(api, id => { const k = flipBit(st, id); draw(k, id); api.refresh(); });
          const o = api.overlay('<button class="sbtn" id="r">🎲 Random</button><button class="sbtn" id="z">Clear</button>', 'bottom');
          o.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'r') { st.a = Math.random() * 256 | 0; st.b = Math.random() * 256 | 0; } else { st.a = 0; st.b = 0; } draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'In C', lines: ['<span class="c">// a register is just a fixed-size number</span>', `uint8_t A = <span class="n">${st.a}</span>;   <span class="c">// ${bin(st.a)}</span>`, `uint8_t B = <span class="n">${st.b}</span>;   <span class="c">// ${bin(st.b)}</span>`], hl: [1, 2] }),
        panel: st => ({ title: 'Registers', rows: [{ k: 'A', v: st.a, hl: true }, { k: 'B', v: st.b, hl: true }, { k: 'Bits each', v: 8 }], foot: 'Each register is 8 flip-flops sharing one clock, exactly the row you built in <b>Remembering a Bit</b>.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The ALU', tag: 'Play',
        body: `<p>The <b>ALU</b> (arithmetic logic unit) takes two numbers in and sends one out. Inside: the adder you built, plus circuits for subtraction and bitwise logic.</p>
               <p>Pick an operation and change the bits. The answer appears instantly, because it's just gates: no steps, no thinking.</p>`,
        note: ['Bitwise ops', '<code>AND</code>, <code>OR</code>, <code>XOR</code> work on each column separately, like 8 gates side by side. Try XOR with the same number in A and B: you always get 0.'],
        scene(api) {
          const st = api.st;
          const draw = (pop, id) => {
            const R = alu(st.op, st.a, st.b), op = OPS[st.op];
            Iso.reset(36);
            let s = Iso.box(-2.4, -0.7, -0.4, 11.8, 8.4, 0.4, { cls: 'board' });
            s += Iso.line([[4, 2.8, 0], [4, 3.9, 0]], 'wire live') + Iso.line([[4.4, 5.1, 0], [4.4, 5.6, 0]], 'wire live');
            [['a', 0], ['b', 1.9]].forEach(([r, y]) => { s += Iso.box(-2, y - .05, 0, 1.1, .95, .9, { cls: 'plain', extra: Iso.textL(-1.45, y + .9, .45, r.toUpperCase(), 'big', 20) }); s += row(0, y, st[r], { click: true, id: r, pop: id && id[0] === r ? pop : -1, cls: st.op === 5 && r === 'b' ? 'ghost' : '' }); });
            s += Iso.box(0, 3.9, 0, 8.6, 1.2, .5, { cls: 'plain', extra: Iso.textL(4.3, 5.1, .25, `ALU · ${op[0]} · ${op[1]}`, 'big', 13) });
            s += Iso.box(-2, 5.75, 0, 1.1, .95, .9, { cls: 'plain', extra: Iso.textL(-1.45, 6.7, .45, 'R', 'big', 20) }) + row(0, 5.8, R.r, { cls: 'alu-r' });
            s += Iso.pill(9.7, .4, .2, '= ' + st.a, 'soft') + Iso.pill(9.7, 2.3, .2, '= ' + st.b, 'soft') + Iso.pill(9.7, 6.2, .2, '= ' + R.r, 'acc');
            api.svg(Iso.svg(s, 30));
          };
          onClick(api, id => { const k = flipBit(st, id); draw(k, id); api.refresh(); });
          const o = api.overlay(OPS.map((x, i) => `<button class="sbtn ${st.op === i ? 'pri' : ''}" data-o="${i}">${x[0]}</button>`).join(''), 'bottom');
          o.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; st.op = +b.dataset.o; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); };
          draw();
        },
        code: st => { const R = alu(st.op, st.a, st.b); return { title: 'The same thing in C', lines: OPS.map((x, i) => `r = ${x[1].replace('A', 'a').replace('B', 'b').replace('−', '-')};${' '.repeat(Math.max(1, 9 - x[1].length))}<span class="c">// ${x[0]}${i === st.op ? ' → ' + R.r : ''}</span>`), hl: [st.op] }; },
        panel: st => { const R = alu(st.op, st.a, st.b); return { title: 'Column by column', rows: [{ k: 'A', v: bin(st.a) }, { k: st.op === 5 ? '(B unused)' : 'B', v: bin(st.b) }, { k: OPS[st.op][0], v: bin(R.r), hl: true }, { k: 'Decimal', v: R.r }] }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Control bits pick the operation', tag: 'Concept',
        body: `<p>Here's the trick: the ALU computes <b>every</b> operation at the same time. A <b>multiplexer</b> (a switch made of gates) then lets just one result through.</p>
               <p>Which one? Three <b>control bits</b> decide. Click them. Later, these bits will come straight from the instruction being run.</p>`,
        note: ['Why not compute only one?', 'Gates are cheap and fast; deciding first and then computing would be slower. So hardware computes everything and throws most of it away, every tick.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(34); const sel = st.ctl;
            let s = Iso.box(-0.8, -0.8, -0.4, 13.8, 8.4, 0.4, { cls: 'board' });
            for (let i = 0; i < 6; i++) s += Iso.line([[i * 2.1 + .8, 1.4, 0], [i * 2.1 + .8, 3.4, 0]], 'wire' + (i === sel ? ' live' : ''));
            s += Iso.line([[6.1, 4.6, 0], [6.1, 5.8, 0]], 'wire' + (sel < 6 ? ' live' : ''));
            OPS.forEach((x, i) => {
              const R = alu(i, st.a, st.b);
              s += Iso.box(i * 2.1, 0, 0, 1.6, 1.4, i === sel ? 1.2 : .8, { cls: i === sel ? 'on' : 'plain', extra: Iso.textL(i * 2.1 + .8, 1.4, i === sel ? .85 : .55, x[0], '', 12) + Iso.textL(i * 2.1 + .8, 1.4, i === sel ? .35 : .22, String(R.r), '', 12) });
            });
            s += Iso.box(0, 3.4, 0, 12.2, 1.2, .45, { cls: 'plain', extra: Iso.textL(2.0, 4.6, .22, 'MULTIPLEXER', 'big', 12) });
            for (let k = 0; k < 3; k++) { const bit = (sel >> (2 - k)) & 1; s += Iso.box(9 + k * 1.15, 5.9, 0, .9, .9, bit ? 1 : .4, { cls: 'click ' + (bit ? 'on' : ''), id: 'c' + k, extra: Iso.textL(9.45 + k * 1.15, 6.8, bit ? .5 : .2, bit, '', 13) }); }
            s += Iso.box(4.6, 5.8, 0, 3, 1.3, .9, { cls: sel < 6 ? 'on' : 'plain', extra: Iso.textL(6.1, 7.1, .45, sel < 6 ? 'OUT = ' + alu(sel, st.a, st.b).r : 'OUT = ?', '', 14) });
            s += Iso.pill(13.2, 6.35, 0, 'control ' + bin(sel, 3), 'acc');
            api.svg(Iso.svg(s, 30));
          };
          onClick(api, id => { st.ctl ^= 1 << (2 - +id[1]); draw(); api.refresh(); if (st.ctl > 5) api.toast(`Pattern ${bin(st.ctl, 3)} isn't wired to anything: no result`); });
          draw();
        },
        code: st => ({ title: 'The multiplexer, in Verilog', lines: ['<span class="k">always</span> @(*) <span class="k">case</span> (ctl)', ...OPS.map((x, i) => `  <span class="n">3'b${bin(i, 3)}</span>: out = ${x[1].replace('A', 'a').replace('B', 'b').replace('−', '-')};`), "  <span class=\"k\">default</span>: out = <span class=\"n\">8'bx</span>;", '<span class="k">endcase</span>'], hl: [st.ctl < 6 ? st.ctl + 1 : 7] }),
        panel: st => ({ title: 'Control bits → operation', rows: OPS.map((x, i) => ({ k: `<code>${bin(i, 3)}</code>`, sub: x[1], v: x[0], hl: st.ctl === i })), foot: 'Verilog is a real language engineers use to describe chips. A tool turns it into gates.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Flags: notes about the answer', tag: 'Play',
        body: `<p>Next to the result, the ALU raises little one-bit <b>flags</b>: <b>Z</b> the answer is zero, <b>C</b> it carried out of 8 bits (for a subtraction, C=1 means it borrowed, as on x86), <b>N</b> the top bit is 1 (negative), <b>V</b> signed overflow.</p>
               <p>Try the presets, then drag the sliders. Programs use flags to make decisions.</p>`,
        note: ['C vs V', 'Same bits, two readings. <b>C</b> means "wrong if you read the bytes as 0–255". <b>V</b> means "wrong if you read them as −128…127". 100 + 100 = 200 is fine unsigned, but 200 is −56 signed: V lights.'],
        scene(api) {
          const st = api.st;
          let first = true;
          const draw = () => {
            const R = alu(st.fo, st.fa, st.fb);
            Iso.reset(38);
            let s = Iso.box(-0.8, -0.7, -0.4, 10.6, 5.2, 0.4, { cls: 'board' });
            s += row(0, 0, R.r, { cls: 'alu-r' });
            s += Iso.pill(4.3, .4, 1.2, `${st.fa} ${OPS[st.fo][2]} ${st.fo === 5 ? '' : st.fb} → ${R.r}`, 'acc', 60);
            ['Z', 'C', 'N', 'V'].forEach((f, i) => { const on = R[f]; s += Iso.box(i * 2.3 + .3, 2.4, 0, 1.6, 1.6, on ? 1.3 : .5, { cls: 'alu-flag ' + (on ? 'on' : 'plain'), extra: Iso.textL(i * 2.3 + 1.1, 4, on ? .65 : .25, f, 'big', 18) }); if (on) s += Iso.halo(i * 2.3 + 1.1, 3.2, 1.3, 50); });
            api.svg(still(Iso.svg(s, 30), !first)); first = false; api.refresh();
          };
          const o = api.overlay(`<select class="alu-sel" id="fo">${OPS.slice(0, 5).map((x, i) => `<option value="${i}" ${st.fo === i ? 'selected' : ''}>${x[0]}</option>`).join('')}</select><span class="slider">A <input type="range" id="fa" min="0" max="255" value="${st.fa}"><b id="fav">${st.fa}</b></span><span class="slider">B <input type="range" id="fb" min="0" max="255" value="${st.fb}"><b id="fbv">${st.fb}</b></span>
            <button class="sbtn" data-p="0,200,100">200 + 100</button><button class="sbtn" data-p="0,100,100">100 + 100</button><button class="sbtn" data-p="1,5,5">5 − 5</button><button class="sbtn" data-p="1,3,5">3 − 5</button>`, 'bottom');
          const sync = () => { o.querySelector('#fa').value = st.fa; o.querySelector('#fb').value = st.fb; o.querySelector('#fav').textContent = st.fa; o.querySelector('#fbv').textContent = st.fb; o.querySelector('#fo').value = st.fo; draw(); };
          o.querySelector('#fa').oninput = e => { st.fa = +e.target.value; sync(); };
          o.querySelector('#fb').oninput = e => { st.fb = +e.target.value; sync(); };
          o.querySelector('#fo').onchange = e => { st.fo = +e.target.value; sync(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; [st.fo, st.fa, st.fb] = b.dataset.p.split(',').map(Number); sync(); });
          draw();
        },
        code: st => { const R = alu(st.fo, st.fa, st.fb);
          return { title: 'How each flag is computed', lines: [`r = a ${OPS[st.fo][2].replace('−', '-')} b;           <span class="c">// ${st.fa} ${OPS[st.fo][2]} ${st.fb}</span>`, `Z = (r & <span class="n">0xFF</span>) == <span class="n">0</span>;     <span class="c">// ${R.Z}</span>`, `C = ${st.fo === 0 ? 'r > 255' : st.fo === 1 ? 'a < b' : '0'};${st.fo > 1 ? '              ' : '          '}<span class="c">// ${R.C} ${st.fo === 1 ? '(borrow)' : st.fo === 0 ? '(carry)' : ''}</span>`, `N = (r >> <span class="n">7</span>) & <span class="n">1</span>;       <span class="c">// ${R.N}</span>`, `V = <span class="c">/* signs went wrong */</span>  <span class="c">// ${R.V}</span>`], hl: [1, 2, 3, 4].filter(i => R['ZCNV'[i - 1]]) }; },
        panel: st => { const R = alu(st.fo, st.fa, st.fb); return { title: 'Reading the answer', rows: [{ k: 'Unsigned', sub: '0…255', v: R.r }, { k: 'Signed', sub: '−128…127', v: sgn(R.r) }, { k: 'Z', sub: 'zero', v: R.Z, hl: !!R.Z }, { k: 'C', sub: 'carry / borrow', v: R.C, hl: !!R.C }, { k: 'N', sub: 'negative (top bit)', v: R.N, hl: !!R.N }, { k: 'V', sub: 'signed overflow', v: R.V, hl: !!R.V }] }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'The datapath loop', tag: 'Big idea',
        body: `<p>Put it together: registers feed the ALU, and the result is written <b>back</b> into a register on the next clock tick. That circle is the <b>datapath</b>, the CPU's beating heart.</p>
               <p>Press <b>Tick</b> and watch A ← A + B go round. Keep ticking: with B = 1, A becomes a counter.</p>`,
        note: ['Why the clock matters', 'Without the clock edge, A would feed the ALU, which feeds A, which feeds the ALU… all at once, a blur. The flip-flops only take the new value at the tick.'],
        scene(api) {
          const st = api.st, d = st.dp; let t = null;
          const P = { a: [0, 0, 2.8, 1.4, .9], b: [0, 3.4, 2.8, 1.4, .9], alu: [5, 1.4, 3, 2.2, 1.2] };
          const top = k => [P[k][0] + P[k][2] / 2, P[k][1] + P[k][3] / 2, P[k][4]];
          const draw = (anim, stl) => {
            Iso.reset(40); const R = alu(d.op, d.a, d.b);
            let s = Iso.box(-0.8, -0.8, -0.4, 10, 6.4, 0.4, { cls: 'board' });
            s += Iso.line([[2.8, .7, 0], [5, 2.2, 0]], 'wire' + (anim === 1 ? ' live' : '')) + Iso.line([[2.8, 4.1, 0], [5, 3, 0]], 'wire' + (anim === 1 ? ' live' : ''));
            [['a', 'A'], ['b', 'B']].forEach(([k, n]) => { const [x, y, w, dd, h] = P[k]; s += Iso.box(x, y, 0, w, dd, h, { cls: (anim === 2 && k === 'a') ? 'on pop' : '', extra: Iso.textL(x + w / 2, y + dd, h / 2, String(d[k]), '', 18) + Iso.textT(x + w / 2, y + dd / 2, h, n, 'dark', 16) }); });
            const [x, y, w, dd, h] = P.alu;
            s += Iso.box(x, y, 0, w, dd, h, { cls: anim === 1 ? 'on' : 'plain', extra: Iso.textL(x + w / 2, y + dd, h / 2, OPS[d.op][1], '', 16) + Iso.textT(x + w / 2, y + dd / 2, h, 'ALU', 'dark', 15) });
            if (anim === 1) s += arc(top('a'), top('alu'), 1.2, d.a) + arc(top('b'), top('alu'), 1.2, d.b);
            if (anim === 2) s += arc(top('alu'), top('a'), 2.2, d.a);
            s += Iso.pill(6.5, 2.5, 1.2, anim === 1 ? `ALU: ${R.r}` : `tick ${d.ticks}`, anim === 1 ? 'on' : 'soft', 80);
            api.svg(still(Iso.svg(s, 30), stl)); api.refresh();
          };
          const tick = () => {
            if (d.phase === 0) { d.phase = 1; draw(1, true); }
            else { d.a = alu(d.op, d.a, d.b).r; d.ticks++; d.phase = 0; draw(2, true); if (d.a === 0 && d.op === 0) api.toast('💥 255 + 1 wrapped round to 0'); }
          };
          const o = api.overlay(`<button class="sbtn pri" id="tk">Tick ⏵</button><button class="sbtn" id="au">▶ Auto</button>${['ADD', 'SUB', 'XOR'].map((n, i) => `<button class="sbtn ${[0, 1, 4][i] === d.op ? 'pri' : ''}" data-o="${[0, 1, 4][i]}">${n}</button>`).join('')}<span class="slider">B <button class="sbtn" data-b="-1" style="padding:2px 9px">−</button><b id="bv">${d.b}</b><button class="sbtn" data-b="1" style="padding:2px 9px">+</button></span><button class="sbtn" id="rs">A = 0</button>`, 'bottom');
          const stop = () => { clearInterval(t); t = null; o.querySelector('#au').textContent = '▶ Auto'; };
          o.onclick = e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.id === 'tk') { stop(); tick(); }
            else if (b.id === 'au') { if (t) stop(); else { t = setInterval(tick, 550); b.textContent = '⏸ Stop'; } }
            else if (b.id === 'rs') { d.a = 0; d.ticks = 0; d.phase = 0; draw(0, true); }
            else if (b.dataset.o) { d.op = +b.dataset.o; d.phase = 0; o.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('pri', x === b)); draw(0, true); }
            else if (b.dataset.b) { d.b = (d.b + +b.dataset.b + 256) & 255; o.querySelector('#bv').textContent = d.b; d.phase = 0; draw(0, true); }
          };
          api.onLeave(stop);
          d.phase = 0; draw(0, false);
        },
        code: st => { const d = st.dp; return { title: 'One trip round the loop', lines: ['<span class="c">; x86: the same loop, one instruction</span>', `<span class="k">${OPS[d.op][0].toLowerCase()}</span>  al, bl       <span class="c">; A ← A ${OPS[d.op][2]} B</span>`, '', '<span class="c">// tick, part 1: registers → ALU (gates settle)</span>', `alu_out = A ${OPS[d.op][2].replace('−', '-')} B;     <span class="c">// ${alu(d.op, d.a, d.b).r}</span>`, '<span class="c">// tick, part 2: clock edge → A captures it</span>', 'A = alu_out;'], hl: d.phase === 1 ? [3, 4] : [5, 6] }; },
        panel: st => ({ title: 'Datapath', rows: [{ k: 'A', v: st.dp.a, hl: true }, { k: 'B', v: st.dp.b }, { k: 'Operation', v: OPS[st.dp.op][1] }, { k: 'Ticks', v: st.dp.ticks }], foot: 'A real CPU has dozens of registers and several ALUs, but every one of them sits in a loop like this.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'One adder does both', tag: 'Deep dive',
        body: `<p>The ALU doesn't need a separate subtractor. Recall two's complement: <b>A − B = A + (NOT B) + 1</b>.</p>
               <p>So one control bit, <b>SUB</b>, feeds a row of <b>XOR</b> gates that flip every bit of B, and also sets the adder's carry-in to 1. Toggle SUB and watch B change before it reaches the adder.</p>`,
        note: ['XOR as a switch', '<code>x XOR 0 = x</code> and <code>x XOR 1 = NOT x</code>. So XOR with a control bit is a "maybe invert" gate. Chip designers use this trick everywhere.'],
        scene(api) {
          const st = api.st;
          const draw = (pop, id) => {
            const nb = st.sub ? (~st.sb & 255) : st.sb, sum = st.sa + nb + st.sub, r = sum & 255;
            Iso.reset(32);
            let s = Iso.box(-2.6, -0.7, -0.4, 14.6, 8.6, 0.4, { cls: 'board' });
            const lab = (y, t) => Iso.box(-2.2, y - .05, 0, 1.4, .95, .9, { cls: 'plain', extra: Iso.textL(-1.5, y + .9, .45, t, 'big', 15) });
            s += lab(0, 'A') + row(0, 0, st.sa, { click: true, id: 'a', nums: false });
            s += lab(1.8, 'B') + row(0, 1.8, st.sb, { click: true, id: 'b', nums: false });
            for (let k = 0; k < 8; k++) s += Iso.box(k * 1.1 + .15, 3.6, 0, .55, .55, .3, { cls: st.sub ? 'on' : 'plain' });
            s += Iso.pill(12.6, 3.9, 0, '← 8 XOR gates', 'soft');
            s += Iso.box(9.4, 3.3, 0, 1.3, 1.1, st.sub ? 1.2 : .5, { cls: 'click ' + (st.sub ? 'on' : ''), id: 'sub', extra: Iso.textL(10.05, 4.4, st.sub ? .6 : .25, 'SUB=' + st.sub, '', 11) });
            s += lab(5.2, 'B′') + row(0, 5.2, nb, { nums: false, cls: 'alu-r' });
            s += Iso.box(0, 6.9, 0, 9.4, 1.0, .45, { cls: st.sub ? 'on' : 'plain', extra: Iso.textL(4.7, 7.9, .22, `ADDER: ${st.sa} + ${nb} + carry-in ${st.sub} = ${r}`, '', 12) });
            s += Iso.pill(9.6, .4, .2, '= ' + st.sa, 'soft') + Iso.pill(9.6, 2.2, .2, '= ' + st.sb, 'soft') + Iso.pill(9.6, 5.6, .2, '= ' + nb, st.sub ? 'on' : 'soft') + Iso.pill(10.9, 7.4, 0, 'R = ' + r, 'acc');
            api.svg(Iso.svg(s, 30)); api.refresh();
          };
          onClick(api, id => { if (id === 'sub') st.sub ^= 1; else { const k = +id.slice(1); st[id[0] === 'a' ? 'sa' : 'sb'] ^= 1 << (7 - k); } draw(); });
          draw();
        },
        code: st => { const nb = st.sub ? (~st.sb & 255) : st.sb, r = (st.sa + nb + st.sub) & 255;
          return { title: 'Subtraction with an adder', lines: [`sub     = <span class="n">${st.sub}</span>;`, `b_prime = b ^ (sub ? <span class="n">0xFF</span> : <span class="n">0</span>);   <span class="c">// ${bin(nb)} = ${nb}</span>`, `r       = a + b_prime + sub;     <span class="c">// ${st.sa} + ${nb} + ${st.sub}</span>`, `r       = r & <span class="n">0xFF</span>;              <span class="c">// = ${r}</span>`, '', `<span class="c">// check: ${st.sa} ${st.sub ? '−' : '+'} ${st.sb} = ${st.sub ? st.sa - st.sb : st.sa + st.sb}${(st.sub ? st.sa - st.sb : st.sa + st.sb) !== r ? ' → ' + r + ' as one byte' : ' ✓'}</span>`], hl: [1, 2] }; },
        panel: st => { const nb = st.sub ? (~st.sb & 255) : st.sb, r = (st.sa + nb + st.sub) & 255; return { title: 'Inside the adder', rows: [{ k: 'A', v: st.sa }, { k: 'B', v: st.sb }, { k: 'B′', sub: st.sub ? 'NOT B' : 'B unchanged', v: nb, hl: !!st.sub }, { k: 'carry-in', v: st.sub }, { k: 'Result', v: r, hl: true }, { k: 'Signed', v: sgn(r) }] }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Registers hold the numbers, the ALU combines them, flags describe the answer. Next: the control unit that drives all of this, one instruction at a time. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What chooses which operation the ALU outputs?', o: ['The size of the numbers', 'A few control bits driving a multiplexer', 'Whichever circuit finishes first', 'The operating system'], a: 1, why: 'All circuits compute; the control bits pick one result.' },
          { q: 'You compute 7 − 7. Which flag lights up?', o: ['Z (zero)', 'C (carry)', 'N (negative)', 'V (overflow)'], a: 0, why: 'The result is 0, so Z = 1.' },
          { q: 'How does an ALU subtract using its adder?', o: ['It can\'t; it has a separate subtractor', 'A + (NOT B) + 1', 'A + B − 1', 'It counts down'], a: 1, why: 'Two\'s complement: invert B with XOR gates and set carry-in to 1.' },
        ],
        scene(api) { const st = api.st; Iso.reset(36); let s = Iso.box(-2.4, -0.7, -0.4, 11.8, 4.4, 0.4, { cls: 'board' }); s += row(0, 0, 42, {}) + row(0, 2, alu(0, 42, 23).r, { cls: 'alu-r' }); s += Iso.pill(9.6, .4, .2, 'A = 42', 'soft') + Iso.pill(9.6, 2.4, .2, 'A + 23 = 65', 'acc'); api.svg(Iso.svg(s, 30)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Register', sub: 'a row of flip-flops', v: 'A, B' }, { k: 'ALU', sub: 'add, subtract, logic', v: '6 ops' }, { k: 'Multiplexer', sub: 'control bits pick one', v: '3 bits' }, { k: 'Flags', sub: 'notes about the result', v: 'Z C N V' }],
          foot: 'Next up: <b>fetch, decode, execute</b>, where a whole CPU comes alive.' }),
      },
    ],
  }));
})();
