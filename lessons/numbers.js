// Lesson 3 · Negative Numbers & Hex
(() => {
  // redraw without re-running the stage fade-in, so animations don't flicker
  const paint = (api, html) => { const first = !api.stage.querySelector('svg'); api.svg(html); if (!first) api.stage.querySelector('svg').style.animation = 'none'; };
  const bitsOf = (n, w = 8) => ((n >>> 0) & (2 ** w - 1)).toString(2).padStart(w, '0').split('').map(Number);
  const sgn = v => (v & 255) > 127 ? (v & 255) - 256 : v & 255;
  const hx = (v, w = 2) => v.toString(16).toUpperCase().padStart(w, '0');
  const minus = n => n < 0 ? '−' + -n : String(n);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const css = document.createElement('style');
  css.textContent = `svg .box.numbers-neg.on .ft{fill:#ff6b5a} svg .box.numbers-neg.on .fr{fill:color-mix(in srgb,#ff6b5a 70%,#000)}
    svg .box.numbers-hi.on .ft{fill:#4d8dff} svg .box.numbers-hi.on .fr{fill:color-mix(in srgb,#4d8dff 65%,#000)}
    .numbers-dial .tk{stroke:var(--ink3);stroke-width:2} .numbers-dial .tk.big{stroke:var(--ink);stroke-width:3}
    .numbers-dial text{font-family:var(--mono);font-weight:700;fill:var(--ink)} .numbers-dial .sub{fill:var(--ink2);font-weight:600}
    .numbers-dial .pos{fill:none;stroke:var(--accent);stroke-width:18;opacity:.35} .numbers-dial .neg{fill:none;stroke:#ff6b5a;stroke-width:18;opacity:.35}
    .numbers-dial .hand{stroke:var(--on);stroke-width:6;stroke-linecap:round;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
    .numbers-dial .hub{fill:var(--panel);stroke:var(--ink);stroke-width:3}
    .numbers-sw{display:inline-block;width:46px;height:16px;border-radius:4px;border:1px solid var(--line);vertical-align:middle}`;
  document.head.appendChild(css);

  // one row of 8 cubes at depth y. o: labels, click, prefix, pop, cls(k,bit)
  function row(v, y, o = {}) {
    let s = '';
    bitsOf(v).forEach((b, k) => {
      const sm = o.small, x = k * (sm ? 1.0 : 1.3), h = sm ? (b ? 0.75 : 0.25) : (b ? 1.2 : 0.7), w = sm ? 0.8 : 1;
      s += Iso.box(x, y, 0, w, w, h, { cls: (o.click ? 'click ' : '') + (b ? 'on ' : '') + (o.cls ? o.cls(k, b) : '') + (o.pop === k || o.pop === 'all' ? ' pop' : ''), id: o.click ? (o.prefix || '') + k : null,
        extra: sm ? '' : Iso.textL(x + 0.5, y + 1, h / 2, o.labels ? o.labels[k] : 2 ** (7 - k), '', 12) });
    });
    return s;
  }
  const label = (y, t) => Iso.box(-1.6, y, 0, 0.9, 0.9, 0.9, { cls: 'plain', extra: Iso.textL(-1.15, y + 0.9, 0.45, t, 'big', 17) });
  const SIGNED = ['−128', 64, 32, 16, 8, 4, 2, 1];

  Course.register({
    id: 'numbers',
    state: () => ({ sm: 0b10000101, odo: 3, tc: 0b11111011, phase: '', x: 9, y: 5, dial: 120, nib: 0xAF, edit: 'lo', col: 'FF8800' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Where does the minus go?', tag: 'Concept',
        body: `<p>A byte holds 0 to 255, and there is no wire for a <b>minus sign</b>. The obvious fix: let the leftmost bit mean "negative". This is called <b>sign-magnitude</b>.</p>
               <p>Click the cubes. Can you make a <b>minus zero</b>? Then look at what the adder does with it in the code panel.</p>`,
        note: ['Two flaws', 'Sign-magnitude has <b>two zeros</b> (+0 and −0), and the normal adder gets the wrong answer for +5 + (−5). Early machines such as the IBM 704 used it anyway. We can do better.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(40);
            let s = Iso.box(-0.5, -0.6, -0.4, 11.1, 2.2, 0.4, { cls: 'board' });
            const lab = ['SIGN', 64, 32, 16, 8, 4, 2, 1];
            s += row(st.sm, 0, { click: true, pop, labels: lab, cls: k => k === 0 ? 'numbers-neg' : '' });
            const m = st.sm & 127, neg = st.sm & 128;
            s += Iso.pill(5, 0.5, 1.7, '= ' + (neg ? '−' : '+') + m, neg ? 'on' : 'acc', 60);
            s += Iso.pill(0.5, 0.5, 1.5, neg ? 'minus' : 'plus', 'soft', 34);
            paint(api, Iso.svg(s));
          };
          onClick(api, id => {
            st.sm ^= 1 << (7 - +id); draw(+id); api.refresh();
            if (st.sm === 128) api.toast('Minus zero! Now 0 has <b>two</b> patterns');
          });
          draw();
        },
        code: st => {
          const m = st.sm & 127, sum = (m + (st.sm | 128)) & 255;
          return { title: 'Feeding the ordinary adder', lines: ['<span class="c">// add +m and −m with the normal binary adder</span>', `  ${bitsOf(m).join('')}   <span class="c">(+${m})</span>`, `+ ${bitsOf(st.sm | 128).join('')}   <span class="c">(−${m})</span>`, '  --------', `  ${bitsOf(sum).join('')}   <span class="c">reads as</span> <span class="n">${sum & 128 ? '−' : '+'}${sum & 127}</span>`, m ? '<span class="k">wrong!</span> it should be 0' : '<span class="c">(try a non-zero number)</span>'], hl: [4] };
        },
        panel: st => ({ title: 'Sign-magnitude', rows: [{ k: 'Sign bit', v: st.sm >> 7, hl: st.sm >= 128 }, { k: 'Magnitude', sub: 'the other 7 bits', v: st.sm & 127 }, { k: 'Reading', v: (st.sm & 128 ? '−' : '+') + (st.sm & 127), hl: true }, { k: 'Range', v: '−127 … +127' }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The odometer trick', tag: 'Concept',
        body: `<p>Wind a car's odometer <b>backwards</b> past 000 and it shows 999. So you could agree that 999 means <b>−1</b>, 998 means −2, and so on.</p>
               <p>Roll it back and forth. The top half of the dial quietly becomes the negative numbers, and no minus sign is needed.</p>`,
        note: ['Why it works', 'Adding 999 to a 3-digit counter is the same as subtracting 1: the carry falls off the end. 005 + 999 = 1004, and the 1 is lost, leaving 004.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = changed => {
            Iso.reset(46);
            let s = Iso.box(-0.6, -0.6, -0.4, 5.3, 2.6, 0.4, { cls: 'board' });
            const d = String(st.odo).padStart(3, '0');
            [...d].forEach((c, i) => s += Iso.box(i * 1.4, 0, 0, 1.2, 1.2, 1.7, { cls: 'plain' + (changed && changed[i] ? ' pop' : ''), extra: Iso.textL(i * 1.4 + 0.6, 1.2, 0.85, c, 'big', 34) }));
            const v = st.odo >= 500 ? st.odo - 1000 : st.odo;
            s += Iso.pill(2, 0.6, 1.8, 'shows ' + d, 'soft', 50);
            s += Iso.pill(2, 0.6, 1.8, 'means ' + minus(v), v < 0 ? 'on' : 'acc', 96);
            paint(api, Iso.svg(s));
          };
          const step = dlt => {
            const was = String(st.odo).padStart(3, '0');
            st.odo = (st.odo + dlt + 1000) % 1000;
            const now = String(st.odo).padStart(3, '0');
            draw([...now].map((c, i) => c !== was[i])); api.refresh();
            if (was === '000' && dlt < 0) api.toast('000 − 1 = 999, which we read as <b>−1</b>');
          };
          const o = api.overlay(`<button class="sbtn" id="odbk">◀ −1</button><button class="sbtn pri" id="pl">◀◀ Roll back</button><button class="sbtn" id="fw">+1 ▶</button>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#pl').textContent = '◀◀ Roll back'; };
          o.querySelector('#odbk').onclick = () => step(-1);
          o.querySelector('#fw').onclick = () => step(1);
          o.querySelector('#pl').onclick = () => { if (timer) return stop(); timer = setInterval(() => step(-1), 450); o.querySelector('#pl').textContent = '⏸ Stop'; };
          api.onLeave(stop);
          draw();
        },
        code: st => {
          const v = st.odo >= 500 ? st.odo - 1000 : st.odo;
          return { title: 'Reading the dial', lines: ['<span class="k">if</span> reading < <span class="n">500</span>:  value = reading', '<span class="k">else</span>:              value = reading − <span class="n">1000</span>', '', `reading = <span class="n">${String(st.odo).padStart(3, '0')}</span>  →  value = <span class="n">${minus(v)}</span>`], hl: [st.odo < 500 ? 0 : 1, 3] };
        },
        panel: st => {
          const v = st.odo >= 500 ? st.odo - 1000 : st.odo, ok = v >= -128 && v <= 127;
          return { title: 'Same trick in binary', rows: [{ k: 'Odometer', v: String(st.odo).padStart(3, '0') }, { k: 'Means', v: minus(v), hl: v < 0 }, { k: 'Binary twin', sub: '8-bit wheel', v: ok ? bitsOf(v & 255).join('') : 'too big' }],
            foot: 'A byte is a binary odometer: 00000000 − 1 = <b>11111111</b>, so 11111111 means −1.' };
        },
      },
      // 3 ─────────────────────────────
      {
        title: "Two's complement", tag: 'Play',
        body: `<p>Real computers use the odometer idea in binary. The leftmost cube is worth <b>−128</b> instead of +128. That's all. It's called <b>two's complement</b>.</p>
               <p>To negate any number: <b>flip every bit, then add 1</b>. Press Negate and watch both readings.</p>`,
        note: ['One zero, fair range', 'Only one pattern means zero, and a byte covers <b>−128 to +127</b>. Every CPU you will ever use (x86, ARM, RISC-V) stores signed integers this way.'],
        scene(api) {
          const st = api.st; let t = null;
          const draw = pop => {
            Iso.reset(40);
            let s = Iso.box(-0.5, -0.6, -0.4, 11.1, 2.2, 0.4, { cls: 'board' });
            s += row(st.tc, 0, { click: true, pop, labels: SIGNED, cls: k => k === 0 ? 'numbers-neg' : '' });
            s += Iso.pill(1.6, 0.5, 1.6, 'unsigned ' + st.tc, 'soft', 62);
            s += Iso.pill(7.6, 0.5, 1.6, 'signed ' + minus(sgn(st.tc)), sgn(st.tc) < 0 ? 'on' : 'acc', 62);
            paint(api, Iso.svg(s));
          };
          onClick(api, id => { st.phase = ''; st.tc ^= 1 << (7 - +id); draw(+id); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" id="ng">± Negate (flip + 1)</button><button class="sbtn" id="m1">Make −1</button><button class="sbtn" id="mn">Make −128</button><button class="sbtn" id="rn">🎲 Random</button>`, 'bottom');
          o.querySelector('#ng').onclick = () => {
            clearTimeout(t); st.before = st.tc; st.phase = 'flip'; st.tc = ~st.tc & 255; draw('all'); api.refresh();
            t = setTimeout(() => { st.phase = 'plus'; st.tc = (st.tc + 1) & 255; draw(7); api.refresh();
              if (st.tc === 128 && st.before === 128) api.toast('−128 negates to itself: +128 does not fit!'); }, 750);
          };
          o.querySelector('#m1').onclick = () => { st.phase = ''; st.tc = 255; draw('all'); api.refresh(); api.toast('All ones = <b>−1</b>, just like 999 on the odometer'); };
          o.querySelector('#mn').onclick = () => { st.phase = ''; st.tc = 128; draw(0); api.refresh(); };
          o.querySelector('#rn').onclick = () => { st.phase = ''; st.tc = Math.floor(Math.random() * 256); draw(); api.refresh(); };
          api.onLeave(() => clearTimeout(t));
          draw();
        },
        code: st => {
          const b = st.phase ? st.before : st.tc, f = ~b & 255, r = (f + 1) & 255;
          return { title: 'Negate = flip + 1', lines: [`x       = ${bitsOf(b).join('')}   <span class="c">(${minus(sgn(b))})</span>`, `flipped = ${bitsOf(f).join('')}   <span class="c">~x</span>`, `+ 1     = ${bitsOf(r).join('')}   <span class="c">(${minus(sgn(r))})</span>`, '', '<span class="c">// in C:  int8_t neg = ~x + 1;   same as -x</span>'], hl: st.phase === 'flip' ? [1] : st.phase === 'plus' ? [2] : [0] };
        },
        panel: st => ({ title: 'Two readings, one byte', rows: [{ k: 'Bits', v: bitsOf(st.tc).join('') }, { k: 'Unsigned', sub: 'leftmost = +128', v: st.tc }, { k: 'Signed', sub: 'leftmost = −128', v: minus(sgn(st.tc)), hl: true }],
          foot: 'The bits never change, only the agreement. The <b>leftmost bit</b> still tells you the sign at a glance.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The adder subtracts for free', tag: 'Big idea',
        body: `<p>Here's the payoff. To compute <b>x − y</b>, negate y (flip + 1) and feed both to the <b>ordinary adder</b>. The carry that falls off the end is simply dropped.</p>
               <p>Drag the sliders. The chip needs no separate subtraction circuit at all.</p>`,
        note: ['Coming up', 'In <b>Building an Adder</b> you will wire this exact trick out of logic gates: a few XOR gates flip y, and the "+1" rides in on the carry input.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const ny = (256 - st.y) & 255, sum = (st.x + ny) & 255, carry = st.x + ny > 255;
            Iso.reset(36); let s = '';
            [[st.x, 'x', 0], [ny, '−y', 1.9], [sum, '=', 3.8]].forEach(([v, l, y], i) => {
              s += Iso.box(-1.9, y - 0.3, -0.3, 10, 1.4, 0.3, { cls: 'board' });
              s += label(y, l);
              s += row(v, y, { small: true, cls: k => k === 0 ? 'numbers-neg' : '', pop: i === 2 ? 'all' : null });
              s += Iso.pill(9.2, y + 0.4, 0.2, minus(sgn(v)), i === 2 ? 'on' : 'acc');
            });
            if (carry) s += Iso.box(-3.2, 3.8, 0, 0.8, 0.8, 0.75, { cls: 'ghost' }) + Iso.pill(-2.8, 4.2, 0.75, 'carry 1: dropped', 'soft', 46);
            paint(api, Iso.svg(s, 30));
          };
          const o = api.overlay(`<span class="slider">x <input type="range" min="0" max="127" value="${st.x}" id="sx"><b>${st.x}</b></span><span class="slider">y <input type="range" min="0" max="127" value="${st.y}" id="sy"><b>${st.y}</b></span>`, 'bottom');
          ['x', 'y'].forEach(k => { const inp = o.querySelector('#s' + k); inp.oninput = () => { st[k] = +inp.value; inp.nextElementSibling.textContent = inp.value; draw(); api.refresh(); }; });
          draw();
        },
        code: st => {
          const ny = (256 - st.y) & 255, r = (st.x + ny) & 255;
          return { title: 'Subtraction in C', lines: [`uint8_t x = <span class="n">${st.x}</span>, y = <span class="n">${st.y}</span>;`, `uint8_t neg = ~y + <span class="n">1</span>;     <span class="c">// ${ny}</span>`, `uint8_t r   = x + neg;    <span class="c">// ${r}, carry dropped</span>`, `int8_t  s   = (int8_t)r;  <span class="c">// ${minus(sgn(r))}</span>`, '', `<span class="c">// and indeed ${st.x} − ${st.y} = ${st.x - st.y}</span>`], hl: [3] };
        },
        panel: st => {
          const ny = (256 - st.y) & 255, r = (st.x + ny) & 255;
          return { title: 'What the adder saw', rows: [{ k: 'x', v: st.x }, { k: '−y as unsigned', v: ny }, { k: 'Raw sum', sub: 'x + (256 − y)', v: st.x + ny }, { k: 'Keep 8 bits', v: r }, { k: 'Signed result', v: minus(sgn(r)), hl: true }] };
        },
      },
      // 5 ─────────────────────────────
      {
        title: 'Signed overflow', tag: 'Play',
        body: `<p>Bend the 256 patterns into a <b>circle</b>. Counting up from 0 is fine until 127. One more step lands on <b>−128</b>.</p>
               <p>Jump to 120 and press play. Your CPU sets an <b>overflow flag</b> when this happens, but most programs never check it.</p>`,
        note: ['Real bug', 'In 2015 the FAA ordered Boeing 787 operators to reboot regularly: a <b>signed 32-bit counter</b> of hundredths of a second overflowed after <b>248 days</b> of power, which could shut down the generator controls.'],
        scene(api) {
          const st = api.st; let timer = null;
          const cx = 300, cy = 200, R = 140;
          const pt = (v, r) => { const a = v / 256 * 2 * Math.PI; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
          let ticks = '';
          for (let v = 0; v < 256; v += 8) { const big = v % 64 === 0, [x1, y1] = pt(v, R - (big ? 16 : 9)), [x2, y2] = pt(v, R + (big ? 4 : 0)); ticks += `<line class="tk ${big ? 'big' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
          const lab = [[0, '0', 0, -18], [64, '64', 26, 5], [128, '+127 │ −128', 0, 28], [192, '−64', -30, 5]].map(([v, t, dx, dy]) => { const [x, y] = pt(v, R); return `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-size="15">${t}</text>`; }).join('');
          paint(api, `<svg class="scene numbers-dial" viewBox="0 0 600 440"><path class="pos" d="M${cx} ${cy - R} A${R} ${R} 0 0 1 ${cx} ${cy + R}"/><path class="neg" d="M${cx} ${cy + R} A${R} ${R} 0 0 1 ${cx} ${cy - R}"/>${ticks}${lab}
            <text x="${cx + R + 30}" y="120" font-size="13" class="sub">positive</text><text x="${cx - R - 100}" y="120" font-size="13" class="sub">negative</text>
            <line class="hand" id="hand" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R + 24}" style="transform-origin:${cx}px ${cy}px"/><circle class="hub" cx="${cx}" cy="${cy}" r="58"/>
            <text id="dv" x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="30"></text><text id="du" x="${cx}" y="${cy + 28}" text-anchor="middle" font-size="11" class="sub"></text>
            <text id="db" x="${cx}" y="${cy + R + 74}" text-anchor="middle" font-size="18"></text></svg>`);
          let turns = 0, last = st.dial;
          const draw = () => {
            if (st.dial === 0 && last === 255) turns++; if (st.dial === 255 && last === 0) turns--; last = st.dial;
            const svg = api.stage.querySelector('svg');
            svg.querySelector('#hand').style.transform = `rotate(${(st.dial / 256 + turns) * 360}deg)`;
            svg.querySelector('#dv').textContent = minus(sgn(st.dial));
            svg.querySelector('#du').textContent = 'unsigned ' + st.dial;
            svg.querySelector('#db').textContent = bitsOf(st.dial).join(' ');
          };
          const step = d => {
            const was = st.dial; st.dial = (st.dial + d + 256) & 255; draw(); api.refresh();
            if (was === 127 && d > 0) api.toast('💥 Signed overflow! 127 + 1 = <b>−128</b>');
            if (was === 128 && d < 0) api.toast('💥 Underflow the other way: −128 − 1 = <b>127</b>');
          };
          const o = api.overlay(`<button class="sbtn pri" id="pl">▶ Play</button><button class="sbtn" id="mn">−1</button><button class="sbtn" id="pp">+1</button><button class="sbtn" id="jm">Jump to 120</button>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#pl').textContent = '▶ Play'; };
          o.querySelector('#pl').onclick = () => { if (timer) return stop(); timer = setInterval(() => step(1), 380); o.querySelector('#pl').textContent = '⏸ Pause'; };
          o.querySelector('#mn').onclick = () => step(-1);
          o.querySelector('#pp').onclick = () => step(1);
          o.querySelector('#jm').onclick = () => { st.dial = 120; turns = 0; last = 120; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Overflow in C', lines: [`int8_t n = <span class="n">${minus(sgn(st.dial))}</span>;`, 'n = n + <span class="n">1</span>;', `<span class="c">// ${minus(sgn(st.dial))} + 1 = ${minus(sgn(st.dial + 1))}${sgn(st.dial) === 127 ? '   ← wraps around!' : ''}</span>`, '', '<span class="c">; x86 sets the OF flag on signed overflow</span>', 'add  al, <span class="n">1</span>', 'jo   overflow_handler'], hl: sgn(st.dial) === 127 || sgn(st.dial) === -128 ? [2, 6] : [1] }),
        panel: st => ({ title: 'The circle', rows: [{ k: 'Signed', v: minus(sgn(st.dial)), hl: true }, { k: 'Unsigned', v: st.dial }, { k: 'Steps to overflow', v: sgn(st.dial) >= 0 ? 128 - st.dial : '—' }, { k: '32-bit limit', sub: 'int', v: '2,147,483,647' }] }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Hexadecimal: bits in fours', tag: 'Play',
        body: `<p>Long rows of 0s and 1s are hard to read. So programmers group bits in fours, called <b>nibbles</b>. Four bits make 16 patterns, so each nibble gets one <b>hex digit</b>: 0–9, then A–F.</p>
               <p>Click the cubes, or pick a digit on the strip. A byte is always exactly <b>two</b> hex digits.</p>`,
        note: ['Why not decimal?', 'Decimal digits don\'t line up with bits. In hex, every digit maps to exactly 4 bits, so you can convert in your head: <code>0xAF</code> = 1010 1111.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(34);
            let s = Iso.box(-0.5, -0.6, -0.4, 11.4, 2.2, 0.4, { cls: 'board' });
            bitsOf(st.nib).forEach((b, k) => {
              const x = k * 1.25 + (k > 3 ? 0.9 : 0), h = b ? 1.2 : 0.7;
              s += Iso.box(x, 0, 0, 1, 1, h, { cls: 'click ' + (b ? 'on ' : '') + (k < 4 ? 'numbers-hi ' : '') + (pop === k ? 'pop' : ''), id: 'b' + k, extra: Iso.textL(x + 0.5, 1, h / 2, 2 ** (3 - k % 4), '', 13) });
            });
            s += Iso.pill(2.4, 0.5, 1.5, '0x' + hx(st.nib >> 4, 1), st.edit === 'hi' ? 'on' : 'soft', 54);
            s += Iso.pill(8.0, 0.5, 1.5, hx(st.nib & 15, 1), st.edit === 'lo' ? 'on' : 'soft', 54);
            s += Iso.box(-0.6, 2.4, -0.35, 16 * 0.75 + 0.3, 1.3, 0.35, { cls: 'board' });
            const cur = st.edit === 'hi' ? st.nib >> 4 : st.nib & 15;
            for (let d = 0; d < 16; d++) s += Iso.box(d * 0.75 - 0.4, 2.65, 0, 0.62, 0.8, d === cur ? 0.35 : 0.15, { cls: 'click ' + (d === cur ? 'on' : ''), id: 'd' + d, extra: Iso.textT(d * 0.75 - 0.09, 3.05, d === cur ? 0.35 : 0.15, hx(d, 1), 'dark', 15) });
            s += Iso.pill(11.8, 1.6, 0.3, '= ' + st.nib, 'acc');
            paint(api, Iso.svg(s, 30));
          };
          onClick(api, id => {
            if (id[0] === 'b') { const k = +id.slice(1); st.nib ^= 1 << (7 - k); st.edit = k < 4 ? 'hi' : 'lo'; draw(k); }
            else { const d = +id.slice(1); st.nib = st.edit === 'hi' ? (d << 4) | (st.nib & 15) : (st.nib & 0xF0) | d; draw(); if (d === 15) api.toast('F = 1111: a full nibble'); }
            api.refresh();
          });
          const o = api.overlay(`<button class="sbtn" id="eh">Edit left nibble</button><button class="sbtn" id="el">Edit right nibble</button><button class="sbtn pri" id="ff">0xFF</button>`, 'bottom');
          o.querySelector('#eh').onclick = () => { st.edit = 'hi'; draw(); };
          o.querySelector('#el').onclick = () => { st.edit = 'lo'; draw(); };
          o.querySelector('#ff').onclick = () => { st.nib = 255; draw(); api.refresh(); api.toast('<b>0xFF</b> = 255, the biggest byte'); };
          draw();
        },
        code: st => ({ title: 'Three ways to write one byte', lines: [[`0b${bitsOf(st.nib >> 4, 4).join('')}_${bitsOf(st.nib & 15, 4).join('')}`, 'binary'], ['0x' + hx(st.nib), 'hex'], [String(st.nib), 'decimal']].map(([v, c]) => `<span class="n">${v}</span>${' '.repeat(14 - v.length)}<span class="c">// ${c}</span>`).concat([ '', `<span class="c">// ${hx(st.nib >> 4, 1)} × 16 + ${hx(st.nib & 15, 1)} = ${st.nib >> 4} × 16 + ${st.nib & 15} = ${st.nib}</span>`]), hl: [1] }),
        panel: st => ({ title: 'Nibble → hex digit', rows: [[0, '0000'], [9, '1001'], [10, '1010'], [12, '1100'], [15, '1111']].map(([d, b]) => ({ k: b, sub: d >= 10 ? '= ' + d : '', v: hx(d, 1), hl: d === st.nib >> 4 || d === (st.nib & 15) })),
          foot: `Your byte: <b>${bitsOf(st.nib >> 4, 4).join('')}</b> → ${hx(st.nib >> 4, 1)}, <b>${bitsOf(st.nib & 15, 4).join('')}</b> → ${hx(st.nib & 15, 1)}` }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Hex in the wild', tag: 'Play',
        body: `<p>You have already seen hex. A web colour like <code>#FF8800</code> is three bytes: <b>FF</b> red, <b>88</b> green, <b>00</b> blue. Memory addresses and error codes are printed in hex too, usually with a <code>0x</code> prefix.</p>
               <p>Type any 6-digit colour code.</p>`,
        note: ['Spot it', 'Windows "blue screen" stop codes like <code>0x0000007B</code>, MAC addresses like <code>3c:22:fb:9a:10:4e</code> and Git commit IDs like <code>a1b2c3d</code> are all hex.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const rgb = [0, 2, 4].map(i => parseInt(st.col.slice(i, i + 2), 16));
            Iso.reset(28);
            let s = `<g style="--tint:rgb(${rgb})">` + Iso.box(-0.4, -0.4, -0.35, 4.6, 4.6, 0.35, { cls: 'board' }) + Iso.box(0, 0, 0, 3.8, 3.8, 3.2, { cls: 'tint plain' }) + '</g>';
            rgb.forEach((v, r) => {
              const y = r * 1.5;
              s += Iso.box(5.6, y - 0.25, -0.3, 10.2, 1.3, 0.3, { cls: 'board' });
              s += Iso.box(5.8, y, 0, 1.3, 0.8, 0.8, { cls: 'plain', extra: Iso.textL(6.45, y + 0.8, 0.4, ['R', 'G', 'B'][r] + ' ' + hx(v), '', 12) });
              bitsOf(v).forEach((b, k) => s += Iso.box(7.5 + k * 0.95 + (k > 3 ? 0.4 : 0), y, 0, 0.75, 0.75, b ? 0.7 : 0.2, { cls: b ? 'on' : '' }));
            });
            s += Iso.pill(1.9, 1.9, 3.2, '#' + st.col, 'on', 56);
            paint(api, Iso.svg(s));
          };
          const o = api.overlay(`<input class="sinput" id="ci" maxlength="7" value="#${st.col}" autocomplete="off" style="width:150px"><button class="sbtn" data-c="FF8800">#FF8800</button><button class="sbtn" data-c="16867D">#16867D</button><button class="sbtn" data-c="FFFFFF">#FFFFFF</button><button class="sbtn" data-c="800080">#800080</button>`, 'bottom');
          const inp = o.querySelector('#ci');
          inp.oninput = () => { const m = inp.value.replace('#', '').toUpperCase(); if (/^[0-9A-F]{6}$/.test(m)) { st.col = m; draw(); api.refresh(); } };
          o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.col = b.dataset.c; inp.value = '#' + st.col; draw(); api.refresh(); });
          draw();
        },
        code: st => {
          const r = parseInt(st.col.slice(0, 2), 16);
          return { title: 'Hex in real code', lines: ['<span class="c">/* CSS */</span>', `color: <span class="s">#${st.col}</span>;`, '<span class="c">// C: the 0x prefix means hex</span>', `<span class="k">unsigned char</span> red = <span class="n">0x${st.col.slice(0, 2)}</span>;   <span class="c">// ${r}</span>`, '<span class="c"># Python</span>', `>>> hex(<span class="n">${r}</span>)`, `<span class="s">'0x${r.toString(16)}'</span>`, '<span class="c">// a pointer printed by C</span>', 'printf("%p", &score);  <span class="c">// 0x7ffc3a2b1e4c</span>'], hl: [1, 3] };
        },
        panel: st => {
          const rgb = [0, 2, 4].map(i => parseInt(st.col.slice(i, i + 2), 16));
          return { title: 'Decoded', rows: [{ k: 'Red', sub: '0x' + st.col.slice(0, 2), v: rgb[0] }, { k: 'Green', sub: '0x' + st.col.slice(2, 4), v: rgb[1] }, { k: 'Blue', sub: '0x' + st.col.slice(4, 6), v: rgb[2] }, { k: 'Colour', v: `<span class="numbers-sw" style="background:#${st.col}"></span>`, hl: true }],
            foot: 'That pointer <code>0x7ffc3a2b1e4c</code> is 12 hex digits = <b>48 bits</b>, the usual size of a virtual address on today\'s x86-64 CPUs.' };
        },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Negative numbers are just a clever agreement about the leftmost bit, and hex is just binary in groups of four. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'In 8-bit two\'s complement, what is <code>11111111</code>?', o: ['255', '−127', '−1', '−0'], a: 2, why: 'All ones is −1, just like 999 on a rolled-back odometer.' },
          { q: 'A signed byte holds 127. You add 1. Now it holds…', o: ['128', '−128', '0', 'An error'], a: 1, why: 'It wraps around the circle: signed overflow.' },
          { q: 'What is <code>0x2F</code> in binary?', o: ['0010 1111', '0010 1110', '1111 0010', '0000 2F00'], a: 0, why: '2 = 0010 and F = 1111. Each hex digit is one nibble.' },
        ],
        scene(api) {
          Iso.reset(38); let s = '';
          [[255, '11111111 = −1', 0], [128, '10000000 = −128', 1.9], [0xAF, '0xAF = 175', 3.8]].forEach(([v, t, y], i) => {
            s += Iso.box(-0.4, y - 0.3, -0.3, 8.6, 1.4, 0.3, { cls: 'board' });
            s += row(v, y, { small: true, cls: k => i < 2 && k === 0 ? 'numbers-neg' : i === 2 && k < 4 ? 'numbers-hi' : '' });
            s += Iso.pill(10.2, y + 0.4, 0.2, t, i === 2 ? 'acc' : 'on');
          });
          paint(api, Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Two\'s complement', sub: 'leftmost = −128', v: '−128…127' }, { k: 'Negate', sub: 'flip, then +1', v: '~x + 1' }, { k: 'Subtract', sub: 'add the negative', v: 'x + (−y)' }, { k: 'Overflow', sub: 'signed wraps', v: '127+1=−128' }, { k: 'Hex', sub: '4 bits per digit', v: '0xFF' }],
          foot: 'Next up: how computers store <b>fractions</b>, and why 0.1 + 0.2 is not quite 0.3.' }),
      },
    ],
  });
  // keep spaces between highlighted tokens: each code line becomes a single flex item
  Course.lessons['numbers'].steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } });
})();
