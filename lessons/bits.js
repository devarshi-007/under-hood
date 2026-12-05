// Lesson 1 · Bits & Switches
(() => {
  const bitsOf = (n, w) => n.toString(2).padStart(w, '0').split('').map(Number);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });

  // shared: a row of n value-cubes (used by several lessons)
  window.drawByte = function (api, v, o = {}) {
    const n = o.n || 8, gap = 1.3;
    Iso.reset(40);
    let s = Iso.box(-0.5, -0.6, -0.4, n * gap + 0.7, 2.2, 0.4, { cls: 'board' });
    for (let k = 0; k < n; k++) {
      const bit = (v >> (n - 1 - k)) & 1, h = bit ? 1.3 : 0.75, x = k * gap;
      s += Iso.box(x, 0, 0, 1, 1, h, { cls: (o.click === false ? '' : 'click ') + (bit ? 'on ' : '') + (o.pop === k ? 'pop' : ''), id: k,
        extra: Iso.textL(x + .5, 1, h / 2, o.labels ? o.labels[k] : 2 ** (n - 1 - k), '', n > 4 ? 12 : 17) });
    }
    if (o.label !== null) s += Iso.pill(n * gap / 2 - 0.15, 0.5, 1.6, o.label ?? ('= ' + v), 'acc', 70);
    api.svg(Iso.svg(s, 40, o.minW || 560));
  };

  const msgs = { '00': 'no news yet', '10': 'by LAND', '01': '(unused pattern)', '11': 'by SEA!' };

  Course.register({
    id: 'bits',
    state: () => ({ sw: false, lan: '00', seen: new Set(['00']), n: 2, val: 42, flips: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One switch, one bit', tag: 'Concept',
        body: `<p>A computer is built from tiny <b>switches</b>. Each one is either <b>off</b> or <b>on</b>, never in between.</p>
               <p>We write off as <code>0</code> and on as <code>1</code>. One switch holds one <b>bit</b>, the smallest piece of information there is. Click the switch.</p>`,
        note: ['Why only two?', 'Electricity is noisy. "Clearly off" versus "clearly on" is easy to tell apart billions of times a second, so the machine almost never gets it wrong.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(44);
            const h = st.sw ? 0.15 : 0.6;
            let s = Iso.box(0, 0, -0.4, 7, 3.4, 0.4, { cls: 'board' });
            s += Iso.line([[2.2, 1.7, 0], [4.6, 1.7, 0]], 'wire' + (st.sw ? ' live' : ''));
            s += Iso.box(0.8, 1, 0, 1.4, 1.4, 0.35, { cls: 'plain', extra: Iso.textL(1.5, 2.4, 0.17, 'SWITCH', '', 9) });
            s += Iso.box(1.15, 1.35, 0.35, 0.7, 0.7, h, { cls: 'click' + (st.sw ? ' on' : ''), id: 'sw' });
            s += Iso.box(4.6, 1, 0, 1.3, 1.3, 1.4, { cls: st.sw ? 'on' : '', extra: Iso.textL(5.25, 2.3, 0.7, 'LAMP', '', 11) });
            if (st.sw) s += Iso.halo(5.25, 1.65, 1.6, 80);
            if (!st.sw) s += Iso.pill(1.5, 1.7, 0.95, 'click me', 'soft blink', 46);
            s += Iso.pill(5.25, 1.65, 1.4, 'bit = ' + (st.sw ? 1 : 0), st.sw ? 'on' : '', 70);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => { if (id === 'sw') { st.sw = !st.sw; draw(); api.refresh(); } });
          draw();
        },
        code: st => ({ title: 'Inside the chip', lines: ['<span class="c">// a "switch" is a voltage on a tiny wire</span>', 'voltage ≈ <span class="n">0.0 V</span>   →   bit = <span class="n">0</span>', 'voltage ≈ <span class="n">0.9 V</span>   →   bit = <span class="n">1</span>'], hl: [st.sw ? 2 : 1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Switch', v: st.sw ? 'ON' : 'OFF', hl: st.sw }, { k: 'Voltage', v: st.sw ? '0.9 V' : '0 V' }, { k: 'Bit', v: st.sw ? 1 : 0, hl: st.sw }],
          foot: 'A 256 GB phone holds about <b>2 trillion</b> of these switches.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Two lanterns', tag: 'Story',
        body: `<p>Boston, 1775. Patriots agreed on a signal from a church tower: <b>one lantern if the British come by land, two if by sea.</b></p>
               <p>Two lanterns are <b>two bits</b>. Light them up and watch the codebook.</p>`,
        note: ['Notice', 'Two lanterns can make <b>4</b> patterns, but Boston only used 2. A wasted pattern is wasted information.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(40);
            let s = Iso.box(0, 0, -0.4, 7.5, 4.4, 0.4, { cls: 'board' });
            s += Iso.box(2, 1.2, 0, 2.4, 1.8, 2.6, { extra: Iso.textL(3.2, 3.0, 1.3, 'OLD NORTH', '', 12) });
            [0, 1].forEach(k => s += Iso.box(2.25 + k * 1.15, 1.7, 2.6, 0.8, 0.8, 1, { cls: 'click' + (st.lan[k] === '1' ? ' on' : ''), id: 'L' + k }));
            [0, 1].forEach(k => { if (st.lan[k] === '1') s += Iso.halo(2.65 + k * 1.15, 2.1, 3.7, 60); });
            s += Iso.pill(3.2, 2.1, 3.6, msgs[st.lan], st.lan === '11' ? 'on' : st.lan === '00' ? 'soft' : 'acc', 80);
            s += Iso.box(6, 3.2, 0, 0.7, 0.7, 0.5, { cls: 'plain' });
            s += Iso.pill(6.35, 3.55, 0.5, st.lan === '11' ? 'riders: GO!' : 'riders waiting', st.lan === '11' ? 'on' : 'soft', 40);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => {
            const k = +id[1], a = st.lan.split(''); a[k] = a[k] === '1' ? '0' : '1'; st.lan = a.join('');
            st.seen.add(st.lan); draw(); api.refresh();
            if (st.lan === '11') api.toast('⛵ The riders gallop off: "by sea!"');
          });
          draw();
        },
        code: st => ({ title: 'The codebook', lines: ['<span class="c">// lantern1 lantern2 → meaning</span>', '<span class="n">0  0</span>  →  no news', '<span class="n">1  0</span>  →  by land', '<span class="n">1  1</span>  →  by sea', '<span class="n">0  1</span>  →  <span class="c">(never used)</span>'],
          hl: [{ '00': 1, '10': 2, '11': 3, '01': 4 }[st.lan]] }),
        panel: st => ({ title: 'Patterns seen', rows: ['00', '10', '01', '11'].map(p => ({ k: p.split('').map(c => c === '1' ? '🟡' : '⚫').join(' '), sub: msgs[p], v: st.seen.has(p) ? '✓' : '?', hl: st.lan === p })) }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Every switch doubles it', tag: 'Concept',
        body: `<p>Here is <b>every pattern</b> your switches can make. Add a switch and watch the whole set copy itself: once with the new switch off, once with it on.</p>
               <p>That's why each new bit <b>doubles</b> what you can say.</p>`,
        note: ['Mind-bender', 'A 64-bit number has 18 quintillion patterns. Counting them at one per second would take 580 billion years.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const n = st.n, count = 2 ** n;
            if (n <= 5) {
              Iso.reset(n <= 3 ? 34 : 26);
              const per = 8, cw = n * 0.85 + 1.4, cols = Math.ceil(count / per), items = [];
              let s = Iso.box(-0.5, -0.5, -0.35, cols * cw, Math.min(count, per) * 1.05 + 0.4, 0.35, { cls: 'board' });
              for (let p = 0; p < count; p++) {
                const c = Math.floor(p / per), r = p % per, bits = bitsOf(p, n);
                bits.forEach((b, k) => items.push({ x: c * cw + k * 0.85, y: r * 1.05, b, k }));
              }
              items.sort((a, b) => (a.x + a.y) - (b.x + b.y)).forEach(it =>
                s += Iso.box(it.x, it.y, 0, 0.7, 0.7, it.b ? 0.6 : 0.18, { cls: it.b ? 'on' + (it.k === 0 ? ' pop' : '') : 'plain' }));
              s += Iso.pill(cols * cw / 2 - 0.7, -0.3, 0.6, `${n} switch${n > 1 ? 'es' : ''} → ${count} patterns`, 'acc', 50);
              api.svg(Iso.svg(s, 30));
            } else {
              Iso.reset(34);
              let s = Iso.box(-0.5, -0.5, -0.4, n * 1.25 + 0.75, 2, 0.4, { cls: 'board' });
              for (let i = 0; i < n; i++) s += Iso.box(i * 1.25, 0, 0, 1, 1, 1, { cls: i === n - 1 ? 'pop on' : 'on', extra: Iso.textL(i * 1.25 + .5, 1, .5, i + 1, '', 13) });
              s += Iso.pill(n * 1.25 / 2 - 0.2, 0.5, 1, count.toLocaleString('en-US') + ' patterns: too many to draw!', 'acc', 80);
              api.svg(Iso.svg(s));
            }
          };
          const o = api.overlay(`<button class="sbtn" data-d="-1">− Remove a switch</button><button class="sbtn pri" data-d="1">+ Add a switch</button>`, 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.n = Math.max(1, Math.min(16, st.n + +b.dataset.d)); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'The rule', lines: ['patterns = <span class="n">2</span> ** switches', '', `<span class="n">2</span> ** <span class="n">${st.n}</span> = <span class="n">${(2 ** st.n).toLocaleString('en-US')}</span>`], hl: [2] }),
        panel: st => ({ title: 'How big it gets', rows: [[1, 'yes / no'], [2, 'four seasons'], [4, 'one hex digit'], [8, 'one byte'], [16, 'old game colours'], [32, 'every IPv4 address'], [64, 'one CPU register']]
          .map(([n, sub]) => ({ k: n + ' bits', sub, v: n < 20 ? (2 ** n).toLocaleString('en-US') : n === 32 ? '4.3 billion' : '18 quintillion', hl: st.n === n })) }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Lights with values', tag: 'Concept',
        body: `<p>To turn bits into numbers, give each light a value. Every light is worth <b>double</b> the one on its right: 1, 2, 4, 8…</p>
               <p>Add up the lights that are on. That's <b>binary</b>. Click the cubes and play.</p>`,
        note: ['Trick', 'To build any number, start with the biggest light that fits, subtract it, and repeat. 42 = 32 + 8 + 2.'],
        scene(api) {
          const st = api.st;
          const draw = pop => drawByte(api, st.val, { pop });
          onClick(api, id => { st.val ^= 1 << (7 - +id); draw(+id); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" id="clr">Clear</button><button class="sbtn" id="all">All on</button><button class="sbtn pri" id="rnd">🎲 Random</button>`, 'bottom');
          o.querySelector('#clr').onclick = () => { st.val = 0; draw(); api.refresh(); };
          o.querySelector('#all').onclick = () => { st.val = 255; draw(); api.refresh(); api.toast('255: the biggest number one byte can hold'); };
          o.querySelector('#rnd').onclick = () => { st.val = Math.floor(Math.random() * 256); draw(); api.refresh(); };
          draw();
        },
        code: st => {
          const b = bitsOf(st.val, 8), parts = b.map((x, k) => x ? 2 ** (7 - k) : 0).filter(Boolean);
          return { title: 'Binary → decimal', lines: [`bits    = <span class="n">${b.join('')}</span>`, `values  = 128 64 32 16 8 4 2 1`, `sum     = ${parts.length ? parts.join(' + ') : '0'}`, `decimal = <span class="n">${st.val}</span>`], hl: [3] };
        },
        panel: st => ({ title: 'Which lights are on', rows: bitsOf(st.val, 8).map((x, k) => ({ k: String(2 ** (7 - k)), v: x, hl: !!x })).filter(r => r.hl).concat([{ k: '<b>Total</b>', v: st.val }]) }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Counting machine', tag: 'Play',
        body: `<p>Press play and watch a byte count. The rightmost light flips every step, the next every 2 steps, then every 4…</p>
               <p>It's an odometer with only two digits. Try jumping to 250 and let it run.</p>`,
        note: ['Overflow', 'After 255 comes… 0. The byte runs out of lights. In 2014 "Gangnam Style" passed 2,147,483,647 views, the limit of a 32-bit counter, and YouTube had to upgrade it to 64 bits.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => drawByte(api, st.val, { click: false });
          const tick = () => {
            const was = st.val; st.val = (st.val + 1) & 255; if ((st.val & 1) !== (was & 1)) st.flips++;
            draw(); api.refresh();
            if (was === 255) api.toast('💥 Overflow! 255 + 1 = 0');
          };
          const o = api.overlay(`<button class="sbtn pri" id="play">▶ Play</button><button class="sbtn" id="one">+1</button><button class="sbtn" id="jump">Jump to 250</button><button class="sbtn" id="rst">Reset</button>
            <span class="slider">speed <input type="range" id="spd" min="1" max="10" value="4"></span>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#play').textContent = '▶ Play'; };
          const start = () => { timer = setInterval(tick, 900 / +o.querySelector('#spd').value); o.querySelector('#play').textContent = '⏸ Pause'; };
          o.querySelector('#play').onclick = () => timer ? stop() : start();
          o.querySelector('#spd').oninput = () => { if (timer) { stop(); start(); } };
          o.querySelector('#one').onclick = tick;
          o.querySelector('#jump').onclick = () => { st.val = 250; draw(); api.refresh(); };
          o.querySelector('#rst').onclick = () => { st.val = 0; st.flips = 0; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The loop', lines: ['value = <span class="n">0</span>', '<span class="k">repeat</span>:', '    value = value + <span class="n">1</span>', '    <span class="k">if</span> value > <span class="n">255</span>: value = <span class="n">0</span>   <span class="c">// overflow</span>'], hl: [st.val === 0 ? 3 : 2] }),
        panel: st => ({ title: 'Counter', rows: [{ k: 'Decimal', v: st.val, hl: true }, { k: 'Binary', v: bitsOf(st.val, 8).join('') }, { k: 'Rightmost light flips', v: st.flips }, { k: 'Room left', sub: 'before overflow', v: 255 - st.val }] }),
      },
      // 6 ─────────────────────────────
      {
        title: 'A binary clock', tag: 'Play',
        body: `<p>This is the <b>real time right now</b>, in binary. Hours, minutes and seconds, each as a row of lights.</p>
               <p>Watch the seconds row: the rightmost light blinks every second, exactly like the counting machine.</p>`,
        note: ['Fun fact', 'Your computer\'s clock is just a counter too: on Linux and Mac it counts <b>seconds since 1 January 1970</b>. Right now that number is in the panel.'],
        scene(api) {
          const rows = [['H', 5], ['M', 6], ['S', 6]];
          const draw = () => {
            const d = new Date(), vals = [d.getHours(), d.getMinutes(), d.getSeconds()];
            Iso.reset(36); let s = '';
            rows.forEach(([lab, w], i) => {
              const y = i * 1.8, x0 = (6 - w) * 1.15;
              s += Iso.box(-1.9, y - 0.3, -0.3, 9.2, 1.5, 0.3, { cls: 'board' });
              s += Iso.box(-1.6, y, 0, 1, 1, 1, { cls: 'plain', extra: Iso.textL(-1.1, y + 1, 0.5, lab, 'big', 20) });
              bitsOf(vals[i], w).forEach((b, k) => s += Iso.box(x0 + k * 1.15, y, 0, 0.9, 0.9, b ? 1 : 0.35, { cls: b ? 'on' : '', extra: Iso.textL(x0 + k * 1.15 + .45, y + .9, b ? .5 : .17, 2 ** (w - 1 - k), '', 10) }));
              s += Iso.pill(7.5, y + 0.45, 0.2, String(vals[i]).padStart(2, '0'), 'acc');
            });
            api.svg(Iso.svg(s));
            api.refresh();
          };
          const t = setInterval(draw, 1000); api.onLeave(() => clearInterval(t));
          draw();
        },
        code: () => { const d = new Date(); return { title: 'Reading the clock', lines: [`hours   = ${bitsOf(d.getHours(), 5).join('')}   → <span class="n">${d.getHours()}</span>`, `minutes = ${bitsOf(d.getMinutes(), 6).join('')}  → <span class="n">${d.getMinutes()}</span>`, `seconds = ${bitsOf(d.getSeconds(), 6).join('')}  → <span class="n">${d.getSeconds()}</span>`], hl: [2] }; },
        panel: () => ({ title: 'Your computer\'s clock', rows: [{ k: 'Time', v: new Date().toLocaleTimeString('en-GB') }, { k: 'Seconds since 1970', v: Math.floor(Date.now() / 1000).toLocaleString('en-US'), hl: true }],
          foot: 'Old systems store that count in 32 bits. It overflows on <b>19 January 2038</b>, the next "Y2K".' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Everything in a computer is built on what you just played with. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'How many patterns can 5 bits make?', o: ['5', '10', '25', '32'], a: 3, why: '2 × 2 × 2 × 2 × 2 = 32.' },
          { q: 'What is binary <code>1101</code>?', o: ['11', '13', '14', '1101'], a: 1, why: '8 + 4 + 1 = 13.' },
          { q: 'A byte holds <code>11111111</code> (255). You add 1. Now it holds…', o: ['256', '0', 'An error', '511'], a: 1, why: 'It overflows and wraps around to 0.' },
        ],
        scene(api) {
          Iso.reset(34); let s = '';
          [[1, 0], [2, 3], [3, 7], [8, 12]].forEach(([n, x0], gi) => {
            s += Iso.box(x0 - 0.3, -0.3, -0.3, n * 1.1 + 0.4, 1.6, 0.3, { cls: 'board' });
            for (let k = 0; k < n; k++) s += Iso.box(x0 + k * 1.1, 0, 0, 0.9, 0.9, 0.9 + gi * 0.25, { cls: 'on' });
            s += Iso.pill(x0 + n * 0.55 - 0.2, 0.45, 1.2 + gi * .25, `${n} bit${n > 1 ? 's' : ''} → ${2 ** n}`, gi === 3 ? 'acc' : '', 50);
          });
          api.svg(Iso.svg(s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Bit', sub: 'one switch: 0 or 1', v: '1' }, { k: 'Byte', sub: '8 bits', v: '0–255' }, { k: 'Binary', sub: 'place values double', v: '1 2 4 8…' }, { k: 'Overflow', sub: 'running out of bits', v: '255+1=0' }] }),
      },
    ],
  });
})();
