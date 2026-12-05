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
        extra: Iso.textL(x + .5, 1, h / 2, o.labels ? o.labels[k] : 2 ** (n - 1 - k), bit ? '' : '', n > 4 ? 12 : 17) });
    }
    if (o.label !== null) s += Iso.pill(n * gap / 2 - 0.15, 0.5, 1.6, o.label ?? ('= ' + v), 'acc', 70);
    api.svg(Iso.svg(s, 40, o.minW || 560));
  };

  const msgs = { '00': 'no news yet', '10': 'by LAND', '01': '(unused pattern)', '11': 'by SEA!' };

  Course.register({
    id: 'bits',
    state: () => ({ sw: false, wasOn: false, lan: '00', seen: new Set(['00']), n: 1, val: 0, flips: 0, sv: 5, streak: 0, best: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One switch, one bit', tag: 'Concept',
        body: `<p>A computer is built from tiny <b>switches</b>. Each one is either <b>off</b> or <b>on</b>, never in between.</p>
               <p>We write off as <code>0</code> and on as <code>1</code>. One switch holds one <b>bit</b>, the smallest piece of information there is.</p>`,
        note: ['Why only two?', 'Electricity is noisy. "Clearly off" versus "clearly on" is easy to tell apart billions of times a second, so the machine almost never gets it wrong.'],
        tasks: [['on', 'Click the switch to light the lamp'], ['off', 'Turn it off again']],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(44);
            const h = st.sw ? 0.15 : 0.6;
            let s = Iso.box(0, 0, -0.4, 7, 3.4, 0.4, { cls: 'board' });
            s += Iso.line([[2.2, 1.7, 0], [4.6, 1.7, 0]], 'wire' + (st.sw ? ' live' : ''));
            s += Iso.box(0.8, 1, 0, 1.4, 1.4, 0.35, { cls: 'plain', extra: Iso.textL(1.5, 2.4, 0.17, 'SWITCH', '', 9) });
            s += Iso.box(1.15, 1.35, 0.35, 0.7, 0.7, h, { cls: 'click' + (st.sw ? ' on' : ''), id: 'sw' });
            s += Iso.box(4.6, 1, 0, 1.3, 1.3, 1.4, { cls: st.sw ? 'on' : '', extra: Iso.textL(5.25, 2.3, 0.7, 'LAMP', st.sw ? '' : '', 11) });
            if (st.sw) s += Iso.halo(5.25, 1.65, 1.6, 80);
            if (!st.sw) s += Iso.pill(1.5, 1.7, 0.95, 'click me', 'soft blink', 46);
            s += Iso.pill(5.25, 1.65, 1.4, 'bit = ' + (st.sw ? 1 : 0), st.sw ? 'on' : '', 70);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => {
            if (id !== 'sw') return;
            st.sw = !st.sw; draw(); api.refresh();
            if (st.sw) { st.wasOn = true; api.check('on'); } else if (st.wasOn) api.check('off');
          });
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
               <p>Two lanterns are <b>two bits</b>. Click them and read the codebook.</p>`,
        note: ['Notice', 'Two lanterns can make <b>4</b> patterns, but Boston only used 2. A wasted pattern is wasted information.'],
        tasks: [['sea', 'Signal "by sea"'], ['all4', 'Find all 4 patterns']],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(40);
            let s = Iso.box(0, 0, -0.4, 7.5, 4.4, 0.4, { cls: 'board' });
            s += Iso.box(2, 1.2, 0, 2.4, 1.8, 2.6, { extra: Iso.textL(3.2, 3.0, 1.3, 'OLD NORTH', '', 12) });
            [0, 1].forEach(k => {
              const on = st.lan[k] === '1', x = 2.25 + k * 1.15;
              s += Iso.box(x, 1.7, 2.6, 0.8, 0.8, 1, { cls: 'click' + (on ? ' on' : ''), id: 'L' + k });
            });
            [0, 1].forEach(k => { if (st.lan[k] === '1') s += Iso.halo(2.65 + k * 1.15, 2.1, 3.7, 60); });
            s += Iso.pill(3.2, 2.1, 3.6, msgs[st.lan], st.lan === '11' ? 'on' : st.lan === '00' ? 'soft' : 'acc', 80);
            s += Iso.box(6, 3.2, 0, 0.7, 0.7, 0.5, { cls: 'plain' });
            s += Iso.pill(6.35, 3.55, 0.5, st.lan === '11' ? 'riders: GO!' : 'riders waiting', st.lan === '11' ? 'on' : 'soft', 40);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => {
            const k = +id[1]; const a = st.lan.split(''); a[k] = a[k] === '1' ? '0' : '1'; st.lan = a.join('');
            st.seen.add(st.lan); draw(); api.refresh();
            if (st.lan === '11') api.check('sea');
            if (st.seen.size === 4) api.check('all4');
          });
          draw();
        },
        code: st => ({ title: 'The codebook', lines: ['<span class="c">// lantern1 lantern2 → meaning</span>', '<span class="n">0  0</span>  →  no news', '<span class="n">1  0</span>  →  by land', '<span class="n">1  1</span>  →  by sea', '<span class="n">0  1</span>  →  <span class="c">(never used)</span>'],
          hl: [{ '00': 1, '10': 2, '11': 3, '01': 4 }[st.lan]] }),
        panel: st => ({ title: 'Patterns found', rows: ['00', '10', '01', '11'].map(p => ({ k: p.split('').map(c => c === '1' ? '🟡' : '⚫').join(' '), sub: msgs[p], v: st.seen.has(p) ? '✓' : '?', hl: st.lan === p })) }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Every switch doubles it', tag: 'Concept',
        body: `<p>One bit: 2 patterns. Add a second bit and each of those splits in two: 4. A third: 8.</p>
               <p>Every switch you add <b>doubles</b> how many different things you can say.</p>`,
        note: ['Mind-bender', 'A 64-bit number has 18 quintillion patterns. Counting them at one per second would take 580 billion years.'],
        tasks: [['byte', 'Grow to 8 switches: one byte'], ['sixteen', 'Go all the way to 16']],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(36);
            const n = st.n; let s = Iso.box(-0.5, -0.5, -0.4, n * 1.25 + 0.75, 2, 0.4, { cls: 'board' });
            for (let i = 0; i < n; i++) s += Iso.box(i * 1.25, 0, 0, 1, 1, 1, { cls: i === n - 1 ? 'pop on' : 'on', extra: Iso.textL(i * 1.25 + .5, 1, .5, i + 1, '', 13) });
            s += Iso.pill(n * 1.25 / 2 - 0.2, 0.5, 1, (2 ** n).toLocaleString('en-US') + ' patterns', 'acc', 80);
            api.svg(Iso.svg(s));
          };
          api.overlay(`<button class="sbtn" data-d="-1">− switch</button><button class="sbtn pri" data-d="1">+ Add a switch</button>`, 'bottom')
            .querySelectorAll('button').forEach(b => b.onclick = () => {
              st.n = Math.max(1, Math.min(16, st.n + +b.dataset.d)); draw(); api.refresh();
              if (st.n >= 8) api.check('byte'); if (st.n >= 16) api.check('sixteen');
            });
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
               <p>Add up the lights that are on. That's <b>binary</b>. Click the cubes.</p>`,
        note: ['Trick', 'To build a number, start with the biggest light that fits, subtract it, and repeat. 42 = 32 + 8 + 2.'],
        tasks: [['t5', 'Make 5'], ['t42', 'Make 42'], ['t255', 'Make 255 (the biggest a byte can hold)']],
        scene(api) {
          const st = api.st;
          const draw = (pop) => drawByte(api, st.val, { pop });
          onClick(api, id => {
            st.val ^= 1 << (7 - +id); draw(+id); api.refresh();
            ({ 5: () => api.check('t5'), 42: () => api.check('t42'), 255: () => api.check('t255') })[st.val]?.();
          });
          draw();
        },
        code: st => {
          const b = bitsOf(st.val, 8), parts = b.map((x, k) => x ? 2 ** (7 - k) : 0).filter(Boolean);
          return { title: 'Binary → decimal', lines: [`bits    = <span class="n">${b.join('')}</span>`, `values  = 128 64 32 16 8 4 2 1`, `sum     = ${parts.length ? parts.join(' + ') : '0'}`, `decimal = <span class="n">${st.val}</span>`], hl: [3] };
        },
        panel: st => ({ title: 'Which lights are on', rows: bitsOf(st.val, 8).map((x, k) => ({ k: String(2 ** (7 - k)), sub: x ? 'on' : '', v: x, hl: !!x })).filter(r => r.hl).concat([{ k: '<b>Total</b>', v: st.val }]) }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Counting machine', tag: 'Play',
        body: `<p>Press play and watch a byte count. The rightmost light flips every step, the next every 2 steps, then every 4…</p>
               <p>It's an odometer with only two digits.</p>`,
        note: ['Overflow', 'After 255 comes… 0. The byte runs out of lights. In 2014 "Gangnam Style" passed 2,147,483,647 views, the limit of a 32-bit counter, and YouTube had to upgrade it to 64 bits.'],
        tasks: [['c16', 'Count until the 16 light turns on'], ['overflow', 'Count past 255 and watch it overflow']],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => drawByte(api, st.val, { click: false });
          const tick = () => {
            const was = st.val; st.val = (st.val + 1) & 255; if ((st.val & 1) !== (was & 1)) st.flips++;
            draw(); api.refresh();
            if (st.val === 16) api.check('c16'); if (was === 255) { api.check('overflow'); api.toast('💥 Overflow! 255 + 1 = 0'); }
          };
          const o = api.overlay(`<button class="sbtn pri" id="play">▶ Play</button><button class="sbtn" id="one">+1</button><button class="sbtn" id="jump">Jump to 250</button><button class="sbtn" id="rst">Reset</button>
            <span class="slider">speed <input type="range" id="spd" min="1" max="10" value="4"></span>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#play').textContent = '▶ Play'; };
          const start = () => { const sp = +o.querySelector('#spd').value; timer = setInterval(tick, 900 / sp); o.querySelector('#play').textContent = '⏸ Pause'; };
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
        title: 'Speed round', tag: 'Game',
        body: `<p>Four lights, worth <b>8 · 4 · 2 · 1</b>. Read the number and pick it, fast.</p><p>Get <b>5 in a row</b> to win.</p>`,
        tasks: [['streak5', 'Get 5 right in a row']],
        scene(api) {
          const st = api.st; let lock = false;
          const round = () => {
            let v; do v = 1 + Math.floor(Math.random() * 15); while (v === st.sv); st.sv = v;
            drawByte(api, v, { n: 4, click: false, label: '= ?', minW: 460 });
            const opts = new Set([v]); while (opts.size < 4) opts.add(Math.floor(Math.random() * 16));
            const o = api.overlay([...opts].sort(() => Math.random() - .5).map(x => `<button class="sbtn big" data-v="${x}">${x}</button>`).join(''), 'bottom');
            o.querySelectorAll('button').forEach(b => b.onclick = () => {
              if (lock) return; lock = true;
              const ok = +b.dataset.v === st.sv; b.classList.add(ok ? 'right' : 'wrong');
              st.streak = ok ? st.streak + 1 : 0; st.best = Math.max(st.best, st.streak); api.refresh();
              if (st.streak >= 5) api.check('streak5');
              setTimeout(() => { lock = false; round(); }, 550);
            });
          };
          round();
        },
        panel: st => ({ title: 'Score', rows: [{ k: 'Streak', v: '●'.repeat(Math.min(st.streak, 5)) + '○'.repeat(Math.max(0, 5 - st.streak)), hl: st.streak >= 5 }, { k: 'Best streak', v: st.best }],
          foot: 'ENIAC, one of the first computers (1945), was programmed by re-plugging cables. It took days.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Check yourself', tag: 'Quiz',
        body: `<p>Four quick questions. Get them all right to finish the lesson.</p>`,
        tasks: [['quiz', 'Answer all 4 correctly']],
        quiz: [
          { q: 'How many patterns can 5 bits make?', o: ['5', '10', '25', '32'], a: 3, why: '2 × 2 × 2 × 2 × 2 = 32.' },
          { q: 'What is binary <code>1101</code>?', o: ['11', '13', '14', '1101'], a: 1, why: '8 + 4 + 1 = 13.' },
          { q: 'A byte holds <code>11111111</code> (255). You add 1. Now it holds…', o: ['256', '0', 'An error', '511'], a: 1, why: 'It overflows and wraps around to 0.' },
          { q: 'Why do computers use 2 states instead of 10?', o: ['Tradition', 'Two states are easy to tell apart reliably, even with noise', 'It is cheaper to paint', 'Ten is too big'], a: 1, why: 'Big safety margins mean almost no errors.' },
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
