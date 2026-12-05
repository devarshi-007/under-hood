// Lesson · The Clock
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.ck-still{animation:none}
    .ck-wrap{position:absolute;inset:0;display:flex;flex-direction:column;padding:4px 0 66px}
    .ck-iso{flex:1;min-height:0;display:flex} .ck-iso svg.scene{width:100%;height:100%}
    .ck-tim{height:200px;padding:0 22px;flex:none} .ck-tim svg{width:100%;height:100%;display:block}
    svg .ck-w{fill:none;stroke:var(--on);stroke-width:3;stroke-linejoin:round} svg .ck-w.z{stroke:var(--ink)} svg .ck-w.acc{stroke:var(--accent)}
    svg .ck-lab{fill:var(--ink2);font:700 12px var(--mono)} svg .ck-grid{stroke:var(--line);stroke-width:1}
    svg .ck-edge{stroke:var(--on);stroke-width:1.5;stroke-dasharray:3 4}
    svg .ck-big{fill:var(--ink);font:800 26px var(--sans);letter-spacing:-.02em} svg .ck-mid{fill:var(--ink);font:700 15px var(--mono)} svg .ck-sm{fill:var(--ink2);font:600 13px var(--sans)}
    svg .ck-acc{fill:var(--accent);font:800 11px var(--sans);letter-spacing:.14em}
    svg .ck-track{fill:var(--panel);stroke:var(--line);stroke-width:2} svg .ck-photon{fill:var(--on)} svg .ck-ray{stroke:var(--on);stroke-width:4;stroke-linecap:round}
    svg .ck-bar{fill:var(--ink3)} svg .ck-bar.t{fill:var(--accent)} svg .ck-bar.bad{fill:#e0584f}
    svg .ck-lamp{fill:var(--panel2);stroke:var(--ink);stroke-width:2.5} svg .ck-lamp.on{fill:var(--on)}
    svg .ck-heat{fill:none;stroke:#e0584f;stroke-width:3;stroke-linecap:round;opacity:.8;animation:ck-rise 1.1s ease-in infinite}
    @keyframes ck-rise{from{transform:translateY(8px);opacity:0}50%{opacity:.85}to{transform:translateY(-14px);opacity:0}}
    svg .box.ck-blink .ft{animation:ck-bl steps(1) infinite} @keyframes ck-bl{50%{fill:var(--on)}}
    svg .box.ck-blur .ft{fill:color-mix(in srgb,var(--on) 55%,var(--face-top))}
    svg .box.ck-xtal .ft{fill:#c9d3dc} svg .box.ck-xtal .fl{fill:#5b6672} svg .box.ck-xtal .fr{fill:#8995a1}
    svg .ck-vib{animation:ck-vib .09s linear infinite} @keyframes ck-vib{50%{transform:translateX(1.2px)}}
    .ck-sel{font:700 14px var(--mono);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:7px 10px}`;
  document.head.appendChild(css);
  const fixCode = L => { L.steps.forEach(s => { if (s.code) { const f = s.code; s.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } }); return L; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const still = (html, on) => on ? html.replace('class="scene"', 'class="scene ck-still"') : html;
  const W = (pts, on) => Iso.line(pts, 'wire' + (on ? ' live' : ''));
  const C = 299792458;
  const fmtHz = f => f >= 1e9 ? +(f / 1e9).toFixed(2) + ' GHz' : f >= 1e6 ? +(f / 1e6).toFixed(2) + ' MHz' : f >= 1e3 ? +(f / 1e3).toFixed(1) + ' kHz' : +f.toFixed(2) + ' Hz';
  const fmtT = t => t >= 1 ? +t.toFixed(2) + ' s' : t >= 1e-3 ? +(t * 1e3).toFixed(2) + ' ms' : t >= 1e-6 ? +(t * 1e6).toFixed(2) + ' µs' : t >= 1e-9 ? +(t * 1e9).toFixed(3) + ' ns' : +(t * 1e12).toFixed(0) + ' ps';
  const fmtD = d => d >= 1000 ? Math.round(d / 1000).toLocaleString('en-US') + ' km' : d >= 1 ? +d.toFixed(1) + ' m' : d >= .01 ? +(d * 100).toFixed(1) + ' cm' : +(d * 1000).toFixed(1) + ' mm';
  const fmtN = n => n >= 1e9 ? +(n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? +(n / 1e6).toFixed(1) + ' million' : Math.round(n).toLocaleString('en-US');
  const THINGS = [[0.01, 'a fingernail'], [0.15, 'a phone'], [1, 'a metre stick'], [100, 'a football pitch'], [1000, 'a kilometre'], [4.0e7, 'Earth\'s circumference'], [3.84e8, 'the Earth–Moon distance']];
  const compare = d => { let best = THINGS[0]; THINGS.forEach(t => { if (Math.abs(Math.log(d / t[0])) < Math.abs(Math.log(d / best[0]))) best = t; }); const r = d / best[0]; return (r > .85 && r < 1.2 ? 'about ' : `${r >= 1 ? +r.toFixed(1) : +r.toFixed(2)} × `) + best[1]; };
  // timing diagram rows: [name, history, cls]
  function timing(rows, marks = [], N = 48) {
    const x0 = 46, x1 = 600, dx = (x1 - x0) / N, rh = Math.min(38, 190 / rows.length);
    let s = `<svg viewBox="0 0 610 ${rows.length * rh + 6}" preserveAspectRatio="none">`;
    marks.forEach(i => s += `<line class="ck-edge" x1="${x0 + i * dx}" y1="2" x2="${x0 + i * dx}" y2="${rows.length * rh}"/>`);
    rows.forEach(([name, h, cls], r) => {
      const yHi = r * rh + 7, yLo = r * rh + rh - 8, off = N - h.length;
      s += `<line class="ck-grid" x1="${x0}" y1="${yLo}" x2="${x1}" y2="${yLo}"/><text class="ck-lab" x="4" y="${yLo - 4}">${name}</text>`;
      let d = '', prev = null;
      h.forEach((v, i) => { const x = x0 + (i + off) * dx, y = v ? yHi : yLo; d += prev == null ? `M${x},${y}` : prev !== v ? ` L${x},${y}` : ''; d += ` L${x + dx},${y}`; prev = v; });
      s += `<path class="ck-w ${cls || ''}" d="${d}"/>`;
    });
    return s + '</svg>';
  }
  const model = (f, v, cool) => { const P = 17.36 * v * v * f, amb = cool === 'ln2' ? -196 : 25, th = { air: .5, water: .3, ln2: .12 }[cool], T = amb + th * P, settle = .24 / v, period = 1 / f; return { P, T, settle, period, hot: T > 100, err: period < settle }; };

  Course.register(fixCode({
    id: 'clock',
    state: () => ({ sh: { bits: [0, 0, 0, 0, 0], inp: 1, ticks: 0 }, xt: { n: 0 }, sq: { f: 2, ticks: 0 }, ct: { n: 0, spd: 3, h: [] }, gz: { e: 9.477 }, oc: { f: 4.5, v: 1.15, cool: 'air' } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Everything moves in step', tag: 'Concept',
        body: `<p>A CPU has billions of flip-flops passing values to each other. If each moved whenever it felt like it, values would trample each other. So one signal, the <b>clock</b>, tells them all: <b>now</b>.</p>
               <p>This is a chain of 5 flip-flops. Set the input, then tick. Every value moves exactly one place, all at once.</p>`,
        note: ['Like rowers', 'A rowing crew pulls on the cox\'s call, not when each rower feels ready. Same idea: the clock is the call.'],
        scene(api) {
          const S = api.st.sh; let first = true, pulse = 0, tm = null, auto = null;
          const draw = () => {
            Iso.reset(40);
            let s = Iso.box(-0.8, -0.8, -0.4, 12.6, 4.6, 0.4, { cls: 'board' });
            s += W([[-0.1, 2.8, 0], [10.6, 2.8, 0]], pulse);
            for (let k = 0; k < 5; k++) s += W([[2.6 + k * 1.7, 2.8, 0], [2.6 + k * 1.7, 1, 0]], pulse);
            s += W([[1, .5, 0], [10.6, .5, 0]], 0);
            s += Iso.box(0, 0, 0, 1, 1, S.inp ? .9 : .35, { cls: 'click ' + (S.inp ? 'on' : ''), id: 'in', extra: Iso.textL(.5, 1, S.inp ? .45 : .17, 'IN', '', 11) });
            S.bits.forEach((b, k) => s += Iso.box(2.1 + k * 1.7, 0, 0, 1.1, 1, b ? 1.1 : .45, { cls: (b ? 'on ' : 'plain ') + (pulse ? 'pop' : ''), extra: Iso.textL(2.65 + k * 1.7, 1, b ? .55 : .22, 'FF' + (k + 1), '', 10) }));
            s += Iso.box(10.7, .05, 0, .9, .9, .9, { cls: S.bits[4] ? 'on' : '', extra: Iso.textL(11.15, .95, .45, 'OUT', '', 10) });
            s += Iso.box(-0.5, 2.3, 0, 1.2, 1, .7, { cls: pulse ? 'on' : 'plain', extra: Iso.textL(.1, 3.3, .35, 'CLK', '', 12) });
            s += Iso.pill(6, 2.8, 0, pulse ? 'TICK!' : 'clock line', pulse ? 'on' : 'soft');
            api.svg(still(Iso.svg(s, 30), !first)); first = false; api.refresh();
          };
          const tick = () => { S.bits = [S.inp].concat(S.bits.slice(0, 4)); S.ticks++; pulse = 1; draw(); clearTimeout(tm); tm = setTimeout(() => { pulse = 0; draw(); }, 280); };
          onClick(api, id => { if (id === 'in') { S.inp ^= 1; draw(); } });
          const ov = api.overlay('<button class="sbtn pri" id="tk">Tick ⏵</button><button class="sbtn" id="au">▶ Auto</button><button class="sbtn" id="fi">Flip IN</button>', 'bottom');
          ov.querySelector('#tk').onclick = tick;
          ov.querySelector('#fi').onclick = () => { S.inp ^= 1; draw(); };
          ov.querySelector('#au').onclick = e => { if (auto) { clearInterval(auto); auto = null; e.target.textContent = '▶ Auto'; } else { auto = setInterval(tick, 700); e.target.textContent = '⏸ Stop'; } };
          api.onLeave(() => { clearTimeout(tm); clearInterval(auto); });
          draw();
        },
        code: st => ({ title: 'A shift register, in Verilog', lines: ['<span class="k">reg</span> [<span class="n">4</span>:<span class="n">0</span>] ff;', '<span class="k">always</span> @(<span class="k">posedge</span> clk)       <span class="c">// on every tick…</span>', '  ff <= {ff[<span class="n">3</span>:<span class="n">0</span>], in};      <span class="c">// …all shift at once</span>', '', `<span class="c">// now: ${st.sh.bits.join(' ')}</span>`], hl: [2] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Input', v: st.sh.inp }, { k: 'Flip-flops', v: st.sh.bits.join(' '), hl: true }, { k: 'Ticks', v: st.sh.ticks }], foot: 'Without the clock, FF1\'s new value would rush straight through FF2, FF3… in one go. The edge makes each step wait its turn.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'A quartz heartbeat', tag: 'Story',
        body: `<p>Squeeze a sliver of <b>quartz</b> and it makes a tiny voltage; apply a voltage and it bends. Wired into a circuit, it <b>vibrates</b> at one very precise frequency.</p>
               <p>Watch crystals ring <b>32,768</b> times a second, which is 2<sup>15</sup>. Add flip-flops that each halve the rate and count how many you need to get one tick per second.</p>`,
        note: ['In your computer', 'PCs use a crystal of tens of MHz. A circuit called a <b>PLL</b> (phase-locked loop) multiplies it up to the GHz the CPU runs at, while keeping it locked to the steady crystal.'],
        scene(api) {
          const X = api.st.xt; let first = true;
          const draw = () => {
            Iso.reset(32); const n = X.n, f = 32768 / 2 ** n;
            let s = Iso.box(-0.8, -0.8, -0.4, 16.6, 3.2, 0.4, { cls: 'board' });
            s += W([[1.4, .7, 0], [2 + Math.max(n, 1) * .95, .7, 0]], 1);
            s += `<g class="ck-vib">` + Iso.box(0, .1, 0, 1.4, 1.2, .7, { cls: 'ck-xtal', extra: Iso.textL(.7, 1.3, .35, 'XTAL', '', 10) }) + '</g>';
            for (let k = 1; k <= 15; k++) {
              const fk = 32768 / 2 ** k, x = 1.2 + k * .95, on = k <= n;
              if (!on) { s += Iso.box(x, .3, 0, .7, .8, .15, { cls: 'ghost' }); continue; }
              s += Iso.box(x, .3, 0, .7, .8, .6, { cls: fk <= 12 ? 'ck-blink' : 'ck-blur' }).replace('<g class="box ck-blink', `<g data-d="${1 / fk}" class="box ck-blink`);
            }
            s += Iso.box(16.1 - .6, .25, 0, .9, .9, .9, { cls: f <= 12 ? 'ck-blink' : 'ck-blur', extra: Iso.textL(15.95, 1.15, .45, 'OUT', '', 10) }).replace('<g class="box ck-blink', `<g data-d="${1 / f}" class="box ck-blink`);
            s += Iso.pill(.7, .7, .7, '32,768 Hz', 'soft', 50) + Iso.pill(15.95, .7, .9, n ? `÷${(2 ** n).toLocaleString('en-US')} → ${fmtHz(f)}` : fmtHz(f), n === 15 ? 'on' : 'acc', 60);
            api.svg(still(Iso.svg(s, 30), !first)); first = false;
            api.stage.querySelectorAll('[data-d]').forEach(g => { g.querySelector('.ft').style.animationDuration = g.dataset.d + 's'; });
            api.refresh();
          };
          const ov = api.overlay('<button class="sbtn" data-d="-1">− Remove ÷2</button><button class="sbtn pri" data-d="1">+ Add a ÷2 flip-flop</button><button class="sbtn" data-d="15">All 15</button>', 'bottom');
          ov.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d; X.n = d === 15 ? 15 : Math.max(0, Math.min(15, X.n + d)); draw(); if (X.n === 15) api.toast('⌚ 1 tick per second: a quartz watch\'s second hand!'); };
          draw();
        },
        code: st => ({ title: 'Dividing the frequency', lines: ['f = <span class="n">32768</span>;               <span class="c">// the crystal: 2^15 Hz</span>', `<span class="k">for</span> (i = <span class="n">0</span>; i < <span class="n">${st.xt.n}</span>; i++)`, '    f = f / <span class="n">2</span>;            <span class="c">// each flip-flop halves it</span>', `<span class="c">// f = ${32768 / 2 ** st.xt.n} Hz</span>`], hl: [3] }),
        panel: st => ({ title: 'Divider chain', rows: [{ k: 'Crystal', v: '32,768 Hz' }, { k: '÷2 stages', v: st.xt.n, hl: true }, { k: 'Output', v: fmtHz(32768 / 2 ** st.xt.n), hl: st.xt.n === 15 }], foot: 'Quartz drifts only about a second a day or less, which is why a cheap watch keeps good time. Stages faster than ~12 Hz just look like a steady glow.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The square wave', tag: 'Play',
        body: `<p>Drawn over time, a clock is a <b>square wave</b>: high, low, high, low. One full high-plus-low is a <b>cycle</b>; how many per second is the <b>frequency</b>, in hertz (Hz).</p>
               <p>The moment it jumps from low to high is the <b>rising edge</b>, marked in amber: that's when flip-flops act. Drag the slider.</p>`,
        note: ['Hertz', 'Named after Heinrich Hertz, who first proved radio waves exist (1887). 1 Hz = one cycle per second.'],
        scene(api) {
          const Q = api.st.sq; let raf, last = performance.now(), phase = 0, hist = [], lastRef = 0;
          const WIN = 3, X0 = 60, X1 = 600;
          const frame = now => {
            const dt = Math.min(.05, (now - last) / 1000); last = now;
            const p0 = phase; phase += Q.f * dt; const edge = Math.floor(phase) > Math.floor(p0);
            if (edge) Q.ticks++;
            const v = (phase % 1) < .5 ? 1 : 0; hist.push([now / 1000, v, edge]);
            while (hist.length && hist[0][0] < now / 1000 - WIN) hist.shift();
            const tx = t => X1 - (now / 1000 - t) / WIN * (X1 - X0), y = v => v ? 120 : 220;
            let d = '', pv = null, marks = '';
            hist.forEach(([t, v2, e]) => { const x = tx(t); d += pv == null ? `M${x},${y(v2)}` : pv !== v2 ? ` L${x},${y(pv)} L${x},${y(v2)}` : ` L${x},${y(v2)}`; pv = v2; if (e) marks += `<line class="ck-edge" x1="${x}" y1="96" x2="${x}" y2="236"/><path d="M${x - 6},104 L${x},92 L${x + 6},104" fill="var(--on)"/>`; });
            let s = `<svg class="scene ck-still" viewBox="0 0 640 380"><text class="ck-acc" x="${X0}" y="60">CLOCK SIGNAL</text>`;
            s += `<line class="ck-grid" x1="${X0}" y1="120" x2="${X1}" y2="120"/><line class="ck-grid" x1="${X0}" y1="220" x2="${X1}" y2="220"/><text class="ck-lab" x="14" y="124">HIGH</text><text class="ck-lab" x="18" y="224">LOW</text>`;
            s += marks + `<path class="ck-w acc" d="${d}" style="stroke-width:4"/>`;
            s += `<circle class="ck-lamp ${v ? 'on' : ''}" cx="590" cy="56" r="16"/>`;
            s += `<text class="ck-big" x="${X0}" y="300">${fmtHz(Q.f)}</text><text class="ck-sm" x="${X0}" y="326">one cycle every ${fmtT(1 / Q.f)} · window shows the last 3 s</text><text class="ck-mid" x="600" y="300" text-anchor="end">rising edges: ${Q.ticks}</text>`;
            api.stage.innerHTML = s + '</svg>';
            if (now - lastRef > 250) { api.refresh(); lastRef = now; }
            raf = requestAnimationFrame(frame);
          };
          const ov = api.overlay(`<span class="slider">frequency <input type="range" min="0.5" max="8" step="0.5" value="${Q.f}" style="width:200px"><b>${Q.f} Hz</b></span><button class="sbtn" id="z">Reset count</button>`, 'bottom');
          ov.querySelector('input').oninput = e => { Q.f = +e.target.value; ov.querySelector('b').textContent = Q.f + ' Hz'; };
          ov.querySelector('#z').onclick = () => { Q.ticks = 0; };
          raf = requestAnimationFrame(frame); api.onLeave(() => cancelAnimationFrame(raf));
          api.svg('<svg class="scene" viewBox="0 0 640 380"></svg>');
        },
        code: st => ({ title: 'Frequency and period', lines: [`frequency = <span class="n">${st.sq.f}</span> Hz       <span class="c">// cycles per second</span>`, `period    = <span class="n">1</span> / frequency`, `          = <span class="n">${fmtT(1 / st.sq.f)}</span>`, '', `<span class="c">// a 3 GHz CPU: period = 1 / 3e9 = 0.333 ns</span>`], hl: [2] }),
        panel: st => ({ title: 'This clock', rows: [{ k: 'Frequency', v: st.sq.f + ' Hz', hl: true }, { k: 'Period', v: fmtT(1 / st.sq.f) }, { k: 'Rising edges counted', v: st.sq.ticks }] }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Counting the ticks', tag: 'Play',
        body: `<p>Wire four flip-flops so each one toggles when the one before it falls, and you get a <b>counter</b>: 0, 1, 2… 15, 0. It's the binary counting machine from lesson 1, built from real parts.</p>
               <p>Look at the timing diagram: each bit runs at <b>half the speed</b> of the one above. That's the watch divider again.</p>`,
        note: ['Everywhere', 'Counters time everything: your CPU\'s timestamp counter ticks billions of times a second, and the OS uses counters to decide when to switch programs.'],
        scene(api) {
          const K = api.st.ct; let first = true, t = null, clk = 0;
          const iso = () => {
            Iso.reset(40);
            let s = Iso.box(-2.4, -0.8, -0.4, 8.2, 2.6, 0.4, { cls: 'board' });
            s += Iso.box(-2, 0, 0, 1.2, 1, clk ? .9 : .4, { cls: clk ? 'on' : 'plain', extra: Iso.textL(-1.4, 1, clk ? .45 : .2, 'CLK', '', 11) });
            for (let k = 0; k < 4; k++) { const b = (K.n >> (3 - k)) & 1; s += Iso.box(k * 1.4, 0, 0, 1.1, 1, b ? 1.2 : .45, { cls: b ? 'on' : 'plain', extra: Iso.textL(k * 1.4 + .55, 1, b ? .6 : .22, 'Q' + (3 - k), '', 11) }); }
            s += Iso.pill(2.6, .5, 1.3, `count = ${K.n}  (${K.n.toString(2).padStart(4, '0')})`, 'acc', 60);
            return still(Iso.svg(s, 24, 420, 200), !first);
          };
          api.svg(`<div class="ck-wrap"><div class="ck-iso"></div><div class="ck-tim"></div></div>`);
          const isoN = api.stage.querySelector('.ck-iso'), timN = api.stage.querySelector('.ck-tim');
          const draw = () => {
            isoN.innerHTML = iso(); first = false;
            const H = K.h;
            timN.innerHTML = timing([['CLK', H.map(x => x[0]), 'z'], ['Q0', H.map(x => x[1] & 1)], ['Q1', H.map(x => (x[1] >> 1) & 1)], ['Q2', H.map(x => (x[1] >> 2) & 1)], ['Q3', H.map(x => (x[1] >> 3) & 1)]], H.map((x, i) => x[2] ? i + 48 - H.length : -1).filter(i => i >= 0));
            api.refresh();
          };
          const half = () => { clk ^= 1; let e = 0; if (clk) { K.n = (K.n + 1) & 15; e = 1; } K.h.push([clk, K.n, e]); if (K.h.length > 48) K.h.shift(); draw(); };
          const start = () => { clearInterval(t); t = setInterval(half, 500 / K.spd); };
          const ov = api.overlay(`<button class="sbtn" id="pp">⏸ Pause</button><button class="sbtn" id="one">One tick</button><span class="slider">speed <input type="range" min="1" max="8" value="${K.spd}"></span><button class="sbtn" id="z">Reset</button>`, 'bottom');
          ov.querySelector('#pp').onclick = e => { if (t) { clearInterval(t); t = null; e.target.textContent = '▶ Run'; } else { start(); e.target.textContent = '⏸ Pause'; } };
          ov.querySelector('#one').onclick = () => { half(); half(); };
          ov.querySelector('input').oninput = e => { K.spd = +e.target.value; if (t) start(); };
          ov.querySelector('#z').onclick = () => { K.n = 0; K.h = []; draw(); };
          api.onLeave(() => clearInterval(t));
          start(); draw();
        },
        code: st => ({ title: 'A 4-bit counter, in Verilog', lines: ['<span class="k">reg</span> [<span class="n">3</span>:<span class="n">0</span>] count;', '<span class="k">always</span> @(<span class="k">posedge</span> clk)', `  count <= count + <span class="n">1</span>;     <span class="c">// ${st.ct.n}</span>`, '', '<span class="c">// the adder from earlier + 4 flip-flops</span>'], hl: [2] }),
        panel: st => ({ title: 'Counter', rows: [{ k: 'Count', v: st.ct.n, hl: true }, { k: 'Binary', v: st.ct.n.toString(2).padStart(4, '0') }, { k: 'Q0 frequency', v: '½ × clock' }, { k: 'Q3 frequency', v: '1/16 × clock' }] }),
      },
      // 5 ─────────────────────────────
      {
        title: 'What 3 GHz means', tag: 'Big idea',
        body: `<p>Your CPU's clock ticks around <b>3 to 5 billion</b> times a second. At 3 GHz, one tick lasts a third of a nanosecond. In that time, <b>light itself travels only about 10 cm</b>.</p>
               <p>Slide through history and watch how far light gets during one tick. Electric signals in chip wires are slower still.</p>`,
        note: ['Why chips are small', 'If one tick lets a signal cross only a few centimetres, the parts that talk every tick must sit millimetres apart. Speed of light is a real design limit.'],
        scene(api) {
          const G = api.st.gz; let raf, t0 = performance.now(), lastF = -1;
          const frame = now => {
            const f = 10 ** G.e, d = C / f, ph = ((now - t0) / 1400) % 1;
            if (f !== lastF) { api.refresh(); lastF = f; }
            let s = `<svg class="scene ck-still" viewBox="0 0 640 380"><text class="ck-acc" x="40" y="52">ONE CLOCK TICK, IN SLOW MOTION</text>`;
            s += `<text class="ck-big" x="40" y="96">${fmtHz(f)}</text><text class="ck-mid" x="600" y="96" text-anchor="end">1 tick = ${fmtT(1 / f)}</text>`;
            s += `<rect class="ck-track" x="40" y="150" width="560" height="44" rx="22"/><line class="ck-ray" x1="62" y1="172" x2="${62 + ph * 516}" y2="172"/><circle class="ck-photon" cx="${62 + ph * 516}" cy="172" r="11"/>`;
            s += `<text class="ck-sm" x="40" y="226">light, from tick to tick:</text><text class="ck-big" x="40" y="262">${fmtD(d)}</text><text class="ck-sm" x="40" y="290">${compare(d)}</text>`;
            s += `<text class="ck-sm" x="600" y="226" text-anchor="end">ticks in one blink (0.3 s):</text><text class="ck-big" x="600" y="262" text-anchor="end">${fmtN(f * .3)}</text>`;
            api.stage.innerHTML = s + '</svg>';
            raf = requestAnimationFrame(frame);
          };
          const P = [['1 Hz', 0], ['Intel 4004 · 1971', Math.log10(740e3)], ['IBM PC · 1981', Math.log10(4.77e6)], ['Pentium 4 · 2000', Math.log10(1.5e9)], ['Today · 5 GHz', Math.log10(5e9)]];
          const ov = api.overlay(`<span class="slider">Hz <input type="range" min="0" max="9.7" step="0.01" value="${G.e}" style="width:150px"></span>` + P.map(([n, e]) => `<button class="sbtn" data-e="${e}">${n}</button>`).join(''), 'bottom');
          const inp = ov.querySelector('input');
          inp.oninput = () => { G.e = +inp.value; };
          ov.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; G.e = +b.dataset.e; inp.value = G.e; };
          api.svg('<svg class="scene" viewBox="0 0 640 380"></svg>');
          raf = requestAnimationFrame(frame); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => { const f = 10 ** st.gz.e; return { title: 'The arithmetic', lines: [`f        = ${fmtHz(f)}`, `tick     = <span class="n">1</span> / f        = ${fmtT(1 / f)}`, `distance = c × tick       <span class="c">// c = 299,792 km/s</span>`, `         = ${fmtD(C / f)}`], hl: [1, 3] }; },
        panel: st => { const f = 10 ** st.gz.e; return { title: 'Clock speed', rows: [{ k: 'Frequency', v: fmtHz(f), hl: true }, { k: 'One tick', v: fmtT(1 / f) }, { k: 'Light per tick', v: fmtD(C / f) }, { k: 'Ticks per second', v: fmtN(f) }], foot: 'Intel 4004 (1971): 740 kHz. IBM PC (1981): 4.77 MHz. First Pentium 4 (2000): 1.5 GHz.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Overclocking and the heat wall', tag: 'Deep dive',
        body: `<p>Why not just tick faster? Two walls. <b>Timing</b>: after each tick, signals need time to ripple through the gates; tick before they <b>settle</b> and flip-flops capture garbage. <b>Heat</b>: power grows roughly with <b>voltage² × frequency</b>.</p>
               <p>Raising voltage makes transistors switch faster, but cooks the chip. Find the fastest stable setting.</p>`,
        note: ['History', 'In 2004 the Pentium 4 reached 3.8 GHz, and Intel cancelled its faster successor, largely over heat. Since then, top clocks have crept to only around 5–6 GHz, and chips got <b>more cores</b> instead. Records above 9 GHz used liquid-helium cooling.'],
        scene(api) {
          const O = api.st.oc;
          const draw = () => {
            const m = model(O.f, O.v, O.cool), sum = 155, bits = m.err ? Math.floor(8 * m.period / m.settle) : 8, got = sum & ((1 << bits) - 1), ok = !m.err && !m.hot;
            const tcol = Math.max(0, Math.min(1, (m.T - 30) / 80)), col = `color-mix(in srgb, #e0584f ${Math.round(tcol * 100)}%, var(--accent))`;
            let s = `<svg class="scene ${O.drawn ? 'ck-still' : ''}" viewBox="0 0 640 380">`;
            s += `<rect x="50" y="110" width="170" height="170" rx="18" fill="${col}" stroke="var(--stroke)" stroke-width="3"/><rect x="80" y="140" width="110" height="110" rx="8" fill="var(--face-l)"/><text x="135" y="202" text-anchor="middle" fill="#fff" style="font:800 22px var(--sans)">CPU</text>`;
            for (let i = 0; i < 6; i++) s += `<line x1="${68 + i * 27}" y1="98" x2="${68 + i * 27}" y2="110" stroke="var(--ink3)" stroke-width="4"/><line x1="${68 + i * 27}" y1="280" x2="${68 + i * 27}" y2="292" stroke="var(--ink3)" stroke-width="4"/>`;
            if (m.T > 80) for (let i = 0; i < 3; i++) s += `<path class="ck-heat" style="animation-delay:${i * .35}s" d="M${95 + i * 40},90 q8,-10 0,-20 q-8,-10 0,-20"/>`;
            s += `<text class="ck-mid" x="135" y="320" text-anchor="middle">${Math.round(m.T)} °C · ${Math.round(m.P)} W</text>`;
            const sc = 900;
            s += `<text class="ck-acc" x="270" y="120">TIMING</text><rect class="ck-bar" x="270" y="134" width="${m.settle * sc}" height="22" rx="5"/><text class="ck-sm" x="${276 + m.settle * sc}" y="151">signals settle: ${m.settle.toFixed(3)} ns</text>`;
            s += `<rect class="ck-bar ${m.err ? 'bad' : 't'}" x="270" y="166" width="${m.period * sc}" height="22" rx="5"/><text class="ck-sm" x="${276 + m.period * sc}" y="183">one tick: ${m.period.toFixed(3)} ns</text>`;
            s += `<text class="ck-acc" x="270" y="232">THE ADDER CAPTURES</text><text class="ck-big" x="270" y="268" fill="${m.err ? '#e0584f' : 'var(--ink)'}">100 + 55 = ${got} ${m.err ? '✗' : '✓'}</text>`;
            s += `<text class="ck-sm" x="270" y="300">${m.hot ? '🔥 Too hot! A real chip would throttle or shut down.' : m.err ? `Only the low ${bits} bits had settled when the tick came.` : ok ? 'Stable. Every flip-flop gets the right answer.' : ''}</text>`;
            api.svg(s + '</svg>'); O.drawn = true; api.refresh();
          };
          const ov = api.overlay(`<span class="slider">clock <input type="range" id="f" min="1" max="7" step="0.1" value="${O.f}"><b id="fv">${O.f.toFixed(1)} GHz</b></span><span class="slider">voltage <input type="range" id="v" min="0.8" max="1.6" step="0.01" value="${O.v}"><b id="vv">${O.v.toFixed(2)} V</b></span><select class="ck-sel" id="c"><option value="air">Air cooler</option><option value="water">Water cooling</option><option value="ln2">Liquid nitrogen</option></select>`, 'bottom');
          ov.querySelector('#c').value = O.cool;
          ov.querySelector('#f').oninput = e => { O.f = +e.target.value; ov.querySelector('#fv').textContent = O.f.toFixed(1) + ' GHz'; draw(); };
          ov.querySelector('#v').oninput = e => { O.v = +e.target.value; ov.querySelector('#vv').textContent = O.v.toFixed(2) + ' V'; draw(); };
          ov.querySelector('#c').onchange = e => { O.cool = e.target.value; draw(); if (O.cool === 'ln2') api.toast('🧊 −196 °C: the overclocker\'s secret weapon'); };
          O.drawn = false; draw();
        },
        code: st => { const O = st.oc, m = model(O.f, O.v, O.cool); return { title: 'A toy model of a chip', lines: [`power  ≈ k × V² × f      <span class="c">// ${Math.round(m.P)} W</span>`, `temp   ≈ room + R × power <span class="c">// ${Math.round(m.T)} °C</span>`, `settle ≈ <span class="n">0.24</span> / V          <span class="c">// ${m.settle.toFixed(3)} ns</span>`, `tick   = <span class="n">1</span> / f             <span class="c">// ${m.period.toFixed(3)} ns</span>`, '', `<span class="k">if</span> (tick < settle) <span class="c">// ${m.err ? 'garbage!' : 'ok'}</span>`, `<span class="k">if</span> (temp > <span class="n">100</span>)    <span class="c">// ${m.hot ? 'throttle!' : 'ok'}</span>`], hl: [m.err ? 5 : -1, m.hot ? 6 : -1].filter(i => i >= 0) }; },
        panel: st => { const O = st.oc, m = model(O.f, O.v, O.cool); return { title: 'Your chip', rows: [{ k: 'Clock', v: O.f.toFixed(1) + ' GHz' }, { k: 'Voltage', v: O.v.toFixed(2) + ' V' }, { k: 'Power', v: Math.round(m.P) + ' W', hl: m.P > 200 }, { k: 'Temperature', v: Math.round(m.T) + ' °C', hl: m.hot }, { k: 'Status', v: m.hot ? 'too hot' : m.err ? 'errors' : 'stable', hl: !m.hot && !m.err }], foot: 'Toy numbers, real shape: doubling V and f together costs about 8× the power.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The clock is the CPU's heartbeat: every flip-flop listens for its rising edge. Next unit: registers, the ALU, and a whole working CPU. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What happens at a clock\'s rising edge?', o: ['The CPU turns off', 'Flip-flops capture their inputs', 'Memory is erased', 'The voltage doubles'], a: 1, why: 'Edge-triggered flip-flops all update at that instant, in step.' },
          { q: 'Roughly how long is one tick of a 4 GHz clock?', o: ['4 seconds', '0.25 milliseconds', '0.25 nanoseconds', '4 nanoseconds'], a: 2, why: '1 / 4,000,000,000 s = 0.25 ns.' },
          { q: 'Why did clock speeds stop climbing in the mid-2000s?', o: ['Nobody needed faster CPUs', 'Heat: power grows with voltage² × frequency', 'Quartz ran out', 'Software couldn\'t keep up'], a: 1, why: 'Chips hit a power and heat wall, so designers added cores instead.' },
        ],
        scene(api) {
          let s = '<svg class="scene" viewBox="0 0 640 300"><text class="ck-acc" x="60" y="80">CLK</text>';
          let d = 'M60,200'; for (let i = 0; i < 8; i++) { const x = 60 + i * 66; d += ` L${x},200 L${x},120 L${x + 33},120 L${x + 33},200`; s += `<path d="M${x - 6},112 L${x},100 L${x + 6},112" fill="var(--on)"/>`; }
          s += `<path class="ck-w acc" style="stroke-width:5" d="${d} L588,200"/><text class="ck-sm" x="60" y="250">↑ every rising edge: all flip-flops update together</text></svg>`;
          api.svg(s);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Clock', sub: 'one signal keeps all parts in step', v: '♥' }, { k: 'Quartz', sub: 'precise vibration', v: '32,768 Hz' }, { k: 'Rising edge', sub: 'when flip-flops act', v: '↑' }, { k: '3 GHz', sub: 'light moves ~10 cm per tick', v: '0.33 ns' }, { k: 'Heat wall', sub: 'power ∝ V² × f', v: '~5 GHz' }],
          foot: 'Next up: <b>registers and the ALU</b>.' }),
      },
    ],
  }));
})();
