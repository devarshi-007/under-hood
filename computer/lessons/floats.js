// Lesson 4 · Fractions & Floating Point
(() => {
  // redraw without re-running the stage fade-in, so animations don't flicker
  const paint = (api, html) => { const first = !api.stage.querySelector('svg'); api.svg(html); if (!first) api.stage.querySelector('svg').style.animation = 'none'; };
  const bitsOf = (n, w = 8) => ((n >>> 0) & (2 ** w - 1)).toString(2).padStart(w, '0').split('').map(Number);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const F = new Float32Array(1), U = new Uint32Array(F.buffer);
  const b2f = b => { U[0] = b >>> 0; return F[0]; };
  const f2b = x => { F[0] = x; return U[0]; };
  // shortest decimal that round-trips through float32
  const short32 = x => { if (!isFinite(x)) return String(x).replace('Infinity', '∞'); for (let p = 1; p <= 9; p++) { const s = parseFloat(x.toPrecision(p)); if (Math.fround(s) === x) return fmt(s); } return fmt(x); };
  const fmt = v => Math.abs(v) >= 1e9 || (v !== 0 && Math.abs(v) < 1e-5) ? v.toExponential().replace('e+', 'e') : String(v);
  // exact decimal value of a double (every float32 is exactly a double)
  function exact(x) {
    if (!isFinite(x)) return String(x); if (x === 0) return '0';
    const u = new BigUint64Array(new Float64Array([x]).buffer)[0];
    const neg = u >> 63n, e = Number((u >> 52n) & 0x7ffn), m0 = u & ((1n << 52n) - 1n);
    const m = e ? m0 | (1n << 52n) : m0, p = (e || 1) - 1075;
    let s;
    if (p >= 0) s = (m << BigInt(p)).toString();
    else { const q = -p, str = (m * 5n ** BigInt(q)).toString().padStart(q + 1, '0'); s = (str.slice(0, -q) + '.' + str.slice(-q)).replace(/0+$/, '').replace(/\.$/, ''); }
    return (neg ? '-' : '') + s;
  }
  const nextD = (x, d) => { const a = new Float64Array([x]), b = new BigInt64Array(a.buffer); b[0] += BigInt(d); return a[0]; };
  const css = document.createElement('style');
  css.textContent = `.floats-svg text{font-family:var(--mono);font-weight:700;fill:var(--ink)} .floats-svg .sub{fill:var(--ink2);font-weight:600}
    .floats-svg .t{stroke:var(--stroke);stroke-width:1.5;fill:var(--panel);cursor:pointer;transition:fill .15s} .floats-svg .t:hover{fill:var(--accent-soft)}
    .floats-svg .t.s.on{fill:#ff6b5a} .floats-svg .t.e.on{fill:var(--accent)} .floats-svg .t.m.on{fill:var(--on)}
    .floats-svg .tt{pointer-events:none;font-size:11px} .floats-svg .card{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    .floats-svg .card.s{stroke:#ff6b5a} .floats-svg .card.e{stroke:var(--accent)} .floats-svg .card.m{stroke:var(--on)}
    .floats-svg .ln{stroke:var(--ink3);stroke-width:1.5;fill:none} .floats-svg .axis{stroke:var(--ink);stroke-width:3}
    .floats-svg .tick{stroke:var(--ink2);stroke-width:2} .floats-svg .tick.hot{stroke:var(--on);stroke-width:5}
    .floats-svg .ptr{fill:#ff6b5a} .floats-svg .dot{fill:var(--accent)} .floats-svg .dot.hot{fill:var(--on);stroke:var(--ink);stroke-width:2}
    .floats-svg .diff{fill:#e07b00} :root[data-theme=dark] .floats-svg .diff{fill:var(--on)}
    .floats-svg .big{font-family:var(--sans);font-weight:800} .floats-svg .bad{fill:#d9534f} .floats-svg .good{fill:var(--accent)}
    .floats-svg .brk{stroke:var(--accent);stroke-width:2;fill:none}`;
  document.head.appendChild(css);
  const sup = n => `<tspan dy="-9" font-size="70%">${n}</tspan><tspan dy="9"> </tspan>`;

  // ---- flat IEEE-754 single-precision picture ----
  function ieee(api, b, o = {}) {
    const s = b >>> 31, e = (b >>> 23) & 255, m = b & 0x7fffff, v = b2f(b);
    const kind = e === 255 ? (m ? 'nan' : 'inf') : e === 0 ? (m ? 'sub' : 'zero') : 'norm';
    let h = '', x = 24;
    const xs = [];
    for (let k = 0; k < 32; k++) { if (k === 1 || k === 9) x += 10; xs.push(x); x += 18; }
    const grp = k => k === 0 ? 's' : k < 9 ? 'e' : 'm';
    bitsOf(b, 32).forEach((bit, k) => {
      h += `<rect class="t ${grp(k)} ${bit ? 'on' : ''}" ${o.click === false ? 'style="cursor:default"' : `data-id="${k}"`} x="${xs[k]}" y="70" width="16" height="30" rx="3"/><text class="tt" x="${xs[k] + 8}" y="89" text-anchor="middle">${bit}</text>`;
    });
    const mid = (a, z) => (xs[a] + xs[z] + 16) / 2;
    h += `<text class="sub" x="${mid(0, 0)}" y="58" text-anchor="middle" font-size="12">±</text><text class="sub" x="${mid(1, 8)}" y="58" text-anchor="middle" font-size="12">exponent · 8 bits</text><text class="sub" x="${mid(9, 31)}" y="58" text-anchor="middle" font-size="12">fraction (mantissa) · 23 bits</text>`;
    const mant = kind === 'sub' ? m / 2 ** 23 : 1 + m / 2 ** 23;
    const mtxt = (kind === 'sub' ? '0.' : '1.') + (m ? (m / 2 ** 23).toFixed(7).slice(2).replace(/0+$/, '') : '0');
    const cards = [
      ['s', 24, 92, 'sign', s ? '−' : '+', s ? 'negative' : 'positive'],
      ['e', 136, 190, 'exponent', kind === 'norm' ? `${e} − 127 = ${e - 127}` : kind === 'inf' || kind === 'nan' ? '255: all ones' : '0: tiny', kind === 'norm' ? `× 2^${e - 127}` : kind === 'inf' || kind === 'nan' ? 'special value!' : '× 2^−126'],
      ['m', 346, 270, 'mantissa', kind === 'inf' ? 'all zero' : kind === 'nan' ? 'not zero' : mtxt, kind === 'inf' ? '→ Infinity' : kind === 'nan' ? '→ Not a Number' : kind === 'sub' ? 'no hidden 1' : 'hidden 1 + fraction'],
    ];
    const tops = [[mid(0, 0)], [mid(1, 8)], [mid(9, 31)]];
    cards.forEach(([c, cx, w, t, big, sm], i) => {
      h += `<path class="ln" d="M${tops[i][0]} 104 L${tops[i][0]} 124 L${cx + w / 2} 124 L${cx + w / 2} 140"/>`;
      h += `<rect class="card ${c}" x="${cx}" y="140" width="${w}" height="78" rx="10"/><text class="sub" x="${cx + w / 2}" y="160" text-anchor="middle" font-size="11">${t}</text><text x="${cx + w / 2}" y="186" text-anchor="middle" font-size="${big.length > 12 ? 14 : 18}">${big}</text><text class="sub" x="${cx + w / 2}" y="207" text-anchor="middle" font-size="11">${sm}</text>`;
    });
    const formula = kind === 'norm' ? `(−1)${sup(s)}× 2${sup(e - 127)}× ${mtxt}` : kind === 'sub' ? `(−1)${sup(s)}× 2${sup('−126')}× ${mtxt}` : kind === 'zero' ? (s ? 'minus zero' : 'zero: all bits off') : kind === 'inf' ? 'exponent all ones, fraction zero' : 'exponent all ones, fraction not zero';
    h += `<text class="sub" x="320" y="262" text-anchor="middle" font-size="16">${formula}</text>`;
    h += `<text class="big" x="320" y="316" text-anchor="middle" font-size="40">= ${kind === 'nan' ? 'NaN' : kind === 'inf' ? (s ? '−∞' : '+∞') : short32(v)}</text>`;
    if (o.extra) h += o.extra;
    paint(api, `<svg class="scene floats-svg" viewBox="0 0 640 ${o.h || 360}">${h}</svg>`);
    return { s, e, m, v, kind, mant };
  }

  // 8 cubes with a binary point after `f` integer bits from the right
  function pointByte(api, v, frac, pop) {
    Iso.reset(40);
    const ip = 8 - frac, X = k => k * 1.3 + (k >= ip ? 0.6 : 0);
    let s = Iso.box(-0.5, -0.6, -0.4, 11.7, 2.2, 0.4, { cls: 'board' });
    bitsOf(v).forEach((b, k) => {
      const pw = ip - 1 - k, lab = pw >= 0 ? String(2 ** pw) : ({ '-1': '½', '-2': '¼', '-3': '⅛' }[pw] || '1/' + 2 ** -pw), h = b ? 1.2 : 0.7;
      s += Iso.box(X(k), 0, 0, 1, 1, h, { cls: 'click ' + (b ? 'on ' : '') + (pop === k ? 'pop' : ''), id: k, extra: Iso.textL(X(k) + 0.5, 1, h / 2, lab, '', lab.length > 4 ? 10 : lab.length > 2 ? 11 : 13) });
      if (k === ip - 1 && frac > 0 || (frac === 8 && k === 0)) { const px = frac === 8 ? -0.45 : X(k) + 1.15; s += Iso.box(px, 0.75, 0, 0.3, 0.3, 0.3, { cls: 'plain' }); }
    });
    s += Iso.pill(5.4, 0.5, 1.6, '= ' + (v / 2 ** frac), 'acc', 64);
    paint(api, Iso.svg(s));
  }

  const THINGS = [[1e-10, 'atom'], [1e-7, 'virus'], [7e-5, 'hair width'], [3e-3, 'ant'], [1.7, 'you'], [8849, 'Everest'], [1.27e7, 'Earth'], [1.5e11, 'Earth→Sun'], [9.46e15, 'light-year'], [9.5e20, 'Milky Way']];
  const CALC = [['1 / 0', 1 / 0, 'x = 1.0f / 0.0f;'], ['−1 / 0', -1 / 0, 'x = -1.0f / 0.0f;'], ['0 / 0', NaN, 'x = 0.0f / 0.0f;'], ['∞ − ∞', NaN, 'x = INFINITY - INFINITY;'], ['√−1', NaN, 'x = sqrtf(-1.0f);'], ['3.4e38 × 10', Math.fround(3.4e38 * 10), 'x = 3.4e38f * 10;'], ['1 / ∞', 0, 'x = 1.0f / INFINITY;']];
  const PICK = [0.1, 0.2, 0.3, 0.25, 0.5, 0.7];

  Course.register({
    id: 'floats',
    state: () => ({ fx: 0b00101100, fr: 4, fv: 0b01011010, man: 1.7, ex: 0, bits: f2b(0.1), a: 0.1, b: 0.2, gx: 16777217, calc: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Bits after the point', tag: 'Concept',
        body: `<p>Left of the point, each cube is worth double its right neighbour. Keep going right past the point and the values keep <b>halving</b>: ½, ¼, ⅛, 1/16.</p>
               <p>That's a <b>binary fraction</b>. Click the cubes. Then try to make exactly 0.1.</p>`,
        note: ['Surprise', '0.1 has no exact binary form. It is 0.000110011001100… with <b>1100 repeating forever</b>, just like ⅓ = 0.333… in decimal. Hold that thought.'],
        scene(api) {
          const st = api.st;
          const draw = pop => pointByte(api, st.fx, 4, pop);
          onClick(api, id => { st.fx ^= 1 << (7 - +id); draw(+id); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" id="fl-a">Make 2.75</button><button class="sbtn" id="fl-b">Make 0.5</button><button class="sbtn pri" id="fl-c">Try 0.1</button><button class="sbtn" id="fl-d">Clear</button>`, 'bottom');
          o.querySelector('#fl-a').onclick = () => { st.fx = 44; draw(); api.refresh(); };
          o.querySelector('#fl-b').onclick = () => { st.fx = 8; draw(); api.refresh(); };
          o.querySelector('#fl-c').onclick = () => { st.fx = 2; draw(); api.refresh(); api.toast('Closest is <b>0.125</b>. 0.1 can\'t be made exactly!'); };
          o.querySelector('#fl-d').onclick = () => { st.fx = 0; draw(); api.refresh(); };
          draw();
        },
        code: st => {
          const b = bitsOf(st.fx), w = ['8', '4', '2', '1', '1/2', '1/4', '1/8', '1/16'], parts = b.map((x, k) => x ? w[k] : null).filter(Boolean);
          return { title: 'Reading a binary fraction', lines: [`bits  = <span class="n">${b.slice(0, 4).join('')}.${b.slice(4).join('')}</span>`, `sum   = ${parts.length ? parts.join(' + ') : '0'}`, `value = <span class="n">${st.fx / 16}</span>`, '', '<span class="c">// 0.1 in binary never ends:</span>', '<span class="n">0.0001100110011001100110011…</span>'], hl: [2] };
        },
        panel: st => ({ title: 'Live value', rows: [{ k: 'Whole part', v: st.fx >> 4 }, { k: 'Fraction part', v: (st.fx & 15) / 16 }, { k: 'Value', v: st.fx / 16, hl: true }, { k: 'Smallest step', v: '1/16 = 0.0625' }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Fixed point and its limits', tag: 'Play',
        body: `<p>Pick a spot for the point and never move it: that's <b>fixed point</b>. It's simple and exact, but every byte forces a trade.</p>
               <p>Slide the point. More bits after it means <b>finer steps</b> but a <b>smaller range</b>. You can never have both.</p>`,
        note: ['Still used', 'Banks store money as whole <b>cents</b>, a kind of fixed point, to avoid rounding surprises. The original PlayStation had no floating-point hardware, so its 3D maths ran in fixed point.'],
        scene(api) {
          const st = api.st;
          const draw = pop => pointByte(api, st.fv, st.fr, pop);
          onClick(api, id => { st.fv ^= 1 << (7 - +id); draw(+id); api.refresh(); });
          const o = api.overlay(`<span class="slider">point after <input type="range" min="0" max="8" value="${8 - st.fr}" id="fl-p"><b>${8 - st.fr}</b> whole bits</span>`, 'bottom');
          const inp = o.querySelector('#fl-p');
          inp.oninput = () => { st.fr = 8 - +inp.value; inp.nextElementSibling.textContent = inp.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Fixed point in C', lines: ['<span class="c">// store value × 2^frac as a plain integer</span>', `<span class="k">uint8_t</span> raw = <span class="n">${st.fv}</span>;`, `<span class="k">float</span> v = raw / <span class="n">${2 ** st.fr}.0f</span>;  <span class="c">// ${st.fv / 2 ** st.fr}</span>`, '', `<span class="c">// range: 0 … ${255 / 2 ** st.fr}</span>`, `<span class="c">// step:  ${1 / 2 ** st.fr}</span>`], hl: [2] }),
        panel: st => ({ title: 'The trade-off', rows: [{ k: 'Whole bits', v: 8 - st.fr }, { k: 'Fraction bits', v: st.fr }, { k: 'Biggest value', v: 255 / 2 ** st.fr, hl: st.fr < 3 }, { k: 'Smallest step', v: 1 / 2 ** st.fr, hl: st.fr > 5 }, { k: 'Your value', v: st.fv / 2 ** st.fr }],
          foot: 'Physics needs the mass of an electron (9.1 × 10<sup>−31</sup> kg) and of the Sun (2 × 10<sup>30</sup> kg) in the same program. Fixed point can\'t stretch that far.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Let the point float', tag: 'Concept',
        body: `<p>Scientists write huge and tiny numbers as <b>digits × a power of ten</b>: 1.27 × 10<sup>7</sup> m is Earth's width. The digits stay short; the <b>exponent</b> moves the point.</p>
               <p>Drag the exponent and fly from atoms to galaxies with the same few digits.</p>`,
        note: ['That\'s the trick', 'A <b>floating-point</b> number stores exactly these two parts: some significant digits (the <b>mantissa</b>) and an <b>exponent</b>. In binary, the power is of 2 instead of 10.'],
        scene(api) {
          const st = api.st;
          const L0 = -10, L1 = 21, X = e => 40 + (e - L0) / (L1 - L0) * 560;
          const draw = () => {
            const v = st.man * 10 ** st.ex, lv = Math.log10(v);
            let near = THINGS.reduce((a, t) => Math.abs(Math.log10(t[0]) - lv) < Math.abs(Math.log10(a[0]) - lv) ? t : a);
            let h = `<line class="axis" x1="40" y1="200" x2="600" y2="200"/>`;
            for (let e = L0; e <= L1; e++) h += `<line class="tick" x1="${X(e)}" y1="${e % 5 ? 194 : 188}" x2="${X(e)}" y2="${e % 5 ? 206 : 212}"/>` + (e % 5 === 0 ? `<text class="sub" x="${X(e)}" y="232" text-anchor="middle" font-size="12">10${sup(e)}</text>` : '');
            THINGS.forEach(([val, name], i) => { const x = X(Math.log10(val)), hot = name === near[1] && Math.abs(Math.log10(val) - lv) < 0.6, up = i % 2 === 0;
              h += `<circle class="dot ${hot ? 'hot' : ''}" cx="${x}" cy="200" r="${hot ? 8 : 5}"/><text class="${hot ? '' : 'sub'}" x="${x}" y="${up ? 170 : 258}" text-anchor="middle" font-size="${hot ? 14 : 11}">${name}</text>`; });
            const px = X(lv);
            h += `<path class="ptr" d="M${px} 196 l-9 -22 h18 z" transform="translate(0,-42)"/>`;
            h += `<text class="big" x="320" y="80" text-anchor="middle" font-size="40">${st.man.toFixed(1)} × 10${sup(st.ex)} m</text>`;
            h += `<text class="sub" x="320" y="112" text-anchor="middle" font-size="14">= ${v >= 1e5 || v < 1e-3 ? v.toExponential(1) : +v.toPrecision(3)} metres${Math.abs(Math.log10(near[0]) - lv) < 0.6 ? ' · about the size of ' + (near[1] === 'you' ? 'you' : 'the ' + near[1]) : ''}</text>`;
            paint(api, `<svg class="scene floats-svg" viewBox="0 0 640 330">${h}</svg>`);
          };
          const o = api.overlay(`<span class="slider">digits <input type="range" min="10" max="99" value="${Math.round(st.man * 10)}" id="fl-m"><b>${st.man.toFixed(1)}</b></span><span class="slider">exponent <input type="range" min="-10" max="20" value="${st.ex}" id="fl-e" style="width:200px"><b>${st.ex}</b></span>`, 'bottom');
          const m = o.querySelector('#fl-m'), e = o.querySelector('#fl-e');
          m.oninput = () => { st.man = +m.value / 10; m.nextElementSibling.textContent = st.man.toFixed(1); draw(); api.refresh(); };
          e.oninput = () => { st.ex = +e.value; e.nextElementSibling.textContent = e.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Scientific notation in code', lines: ['<span class="c">// "e" means "× 10 to the power"</span>', `<span class="k">double</span> d = <span class="n">${st.man.toFixed(1)}e${st.ex}</span>;`, '<span class="k">double</span> earth = <span class="n">1.27e7</span>;    <span class="c">// metres</span>', '<span class="k">double</span> atom  = <span class="n">1e-10</span>;', '', '<span class="c">// digits:   1.27  → precision</span>', '<span class="c">// exponent: 7     → size</span>'], hl: [1] }),
        panel: st => ({ title: 'Two parts', rows: [{ k: 'Digits', sub: 'mantissa', v: st.man.toFixed(1) }, { k: 'Exponent', sub: 'moves the point', v: st.ex, hl: true }, { k: 'Value', v: (st.man * 10 ** st.ex).toExponential(1) }], foot: 'Same 2 digits of precision at every size. That\'s the deal floating point makes.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Inside a 32-bit float', tag: 'Play',
        body: `<p>A standard <b>float</b> (IEEE 754, 1985) packs 32 bits into three fields: 1 <b>sign</b> bit, 8 <b>exponent</b> bits (stored plus 127, called the <b>bias</b>) and 23 <b>fraction</b> bits.</p>
               <p>Click any bit, or type a number. Try flipping the exponent's lowest bit: the value doubles or halves.</p>`,
        note: ['Free bit', 'Every normal binary number starts with 1 (like 1.01 × 2<sup>3</sup>), so the leading 1 is <b>not stored</b>. This "hidden bit" gives 24 bits of precision from 23.'],
        scene(api) {
          const st = api.st;
          const draw = () => ieee(api, st.bits);
          onClick(api, id => { st.bits = (st.bits ^ (1 << (31 - +id))) >>> 0; draw(); api.refresh(); });
          const o = api.overlay(`<input class="sinput" id="fl-in" value="${short32(b2f(st.bits))}" style="width:150px" autocomplete="off"><button class="sbtn" data-v="1">1</button><button class="sbtn" data-v="-2.5">−2.5</button><button class="sbtn" data-v="0.1">0.1</button><button class="sbtn" data-v="3.14159265">π</button><button class="sbtn" data-v="1e30">10³⁰</button>`, 'bottom');
          const inp = o.querySelector('#fl-in');
          inp.oninput = () => { const v = parseFloat(inp.value); if (!isNaN(v)) { st.bits = f2b(v); draw(); api.refresh(); } };
          o.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { st.bits = f2b(+b.dataset.v); inp.value = short32(b2f(st.bits)); draw(); api.refresh(); });
          draw();
        },
        code: st => { const s = st.bits >>> 31, e = (st.bits >>> 23) & 255, m = st.bits & 0x7fffff;
          return { title: 'Pulling a float apart in C', lines: [`<span class="k">float</span> f = <span class="n">${short32(b2f(st.bits))}f</span>;`, '<span class="k">uint32_t</span> u; memcpy(&u, &f, <span class="n">4</span>);', `<span class="c">// u = 0x${st.bits.toString(16).toUpperCase().padStart(8, '0')}</span>`, `sign     = u >> <span class="n">31</span>;          <span class="c">// ${s}</span>`, `exponent = (u >> <span class="n">23</span>) & <span class="n">0xFF</span>;  <span class="c">// ${e}</span>`, `fraction = u & <span class="n">0x7FFFFF</span>;    <span class="c">// ${m}</span>`], hl: [2] }; },
        panel: st => { const d = { s: st.bits >>> 31, e: (st.bits >>> 23) & 255 };
          return { title: 'Decoded', rows: [{ k: 'Sign', v: d.s ? '−' : '+' }, { k: 'Stored exponent', v: d.e }, { k: 'Real exponent', sub: 'minus 127', v: d.e === 0 || d.e === 255 ? 'special' : d.e - 127 }, { k: 'Stored value', v: short32(b2f(st.bits)).replace('NaN', 'NaN'), hl: true }],
            foot: `Exactly stored: <code style="word-break:break-all">${exact(b2f(st.bits)).slice(0, 40)}${exact(b2f(st.bits)).length > 40 ? '…' : ''}</code>` }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Why 0.1 + 0.2 ≠ 0.3', tag: 'Big idea',
        body: `<p>Since 0.1 never ends in binary, the computer stores the <b>nearest value it can</b>. So do 0.2 and 0.3. The tiny errors add up, and 0.1 + 0.2 lands on a <b>different neighbour</b> than 0.3.</p>
               <p>Pick numbers and compare the exact values really stored (64-bit doubles here).</p>`,
        note: ['Rule of thumb', 'It\'s the hardware, not the language: Python, JavaScript and Java all print <code>0.30000000000000004</code> (C does too with <code>%.17g</code>). Compare floats with a tolerance, and never use them for money.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const sum = st.a + st.b, tgt = +(st.a + st.b).toFixed(10), eq = sum === tgt;
            const rows = [[`a = ${st.a}`, st.a], [`b = ${st.b}`, st.b], ['a + b', sum], [`${tgt}`, tgt]];
            const ex = rows.map(r => exact(r[1]).padEnd(2, '.').slice(0, 36));
            let firstDiff = 0; while (firstDiff < 36 && ex[2][firstDiff] === ex[3][firstDiff]) firstDiff++;
            let h = '';
            rows.forEach(([lab, v], i) => {
              const y = 44 + i * 40 + (i >= 2 ? 14 : 0), str = ex[i] + (exact(v).length > 36 ? '…' : '');
              const colour = i >= 2 && !eq ? `${str.slice(0, firstDiff)}<tspan class="diff">${str.slice(firstDiff)}</tspan>` : str;
              h += `<text class="sub" x="150" y="${y}" text-anchor="end" font-size="14">${lab}</text><text x="166" y="${y}" font-size="14">${colour}</text>`;
            });
            h += `<line class="ln" x1="160" y1="112" x2="560" y2="112"/>`;
            // number line of neighbouring doubles around the target
            const ticks = []; for (let d = -3; d <= 3; d++) ticks.push(nextD(tgt, d));
            const ulps = Math.round(Number(new BigInt64Array(new Float64Array([sum]).buffer)[0] - new BigInt64Array(new Float64Array([tgt]).buffer)[0]));
            h += `<line class="axis" x1="90" y1="290" x2="550" y2="290"/>`;
            ticks.forEach((t, i) => { const x = 110 + i * 70, isT = i === 3, isS = t === sum;
              h += `<line class="tick ${isS ? 'hot' : ''}" x1="${x}" y1="${isS || isT ? 276 : 282}" x2="${x}" y2="${isS || isT ? 304 : 298}"/>`;
              if (isT) h += `<text x="${x}" y="${isS ? 340 : 326}" text-anchor="middle" font-size="12" class="good">${tgt}</text>`;
              if (isS && !isT) h += `<text x="${x}" y="266" text-anchor="middle" font-size="12" class="diff">a + b</text>`; });
            if (Math.abs(ulps) > 3) h += `<text x="560" y="266" text-anchor="end" font-size="12" class="diff">a + b is ${ulps} notches away →</text>`;
            h += `<text class="sub" x="320" y="370" text-anchor="middle" font-size="12">each notch = one storable double (gap ≈ ${(nextD(tgt, 1) - tgt).toExponential(2)})</text>`;
            h += `<text class="big ${eq ? 'good' : 'bad'}" x="320" y="236" text-anchor="middle" font-size="30">a + b == ${tgt}  →  ${eq ? 'True' : 'False'}</text>`;
            paint(api, `<svg class="scene floats-svg" viewBox="0 0 640 390">${h}</svg>`);
          };
          const o = api.overlay(`<button class="sbtn pri" id="fl-ab">a = ${st.a} ↻</button><button class="sbtn pri" id="fl-bb">b = ${st.b} ↻</button><button class="sbtn" id="fl-cl">0.1 + 0.2</button>`, 'bottom');
          const cyc = k => { st[k] = PICK[(PICK.indexOf(st[k]) + 1) % PICK.length]; o.querySelector('#fl-' + k + 'b').textContent = `${k} = ${st[k]} ↻`; draw(); api.refresh(); if (st.a + st.b === +(st.a + st.b).toFixed(10)) api.toast('This pair happens to land exactly. Lucky!'); };
          o.querySelector('#fl-ab').onclick = () => cyc('a');
          o.querySelector('#fl-bb').onclick = () => cyc('b');
          o.querySelector('#fl-cl').onclick = () => { st.a = 0.1; st.b = 0.2; o.querySelector('#fl-ab').textContent = 'a = 0.1 ↻'; o.querySelector('#fl-bb').textContent = 'b = 0.2 ↻'; draw(); api.refresh(); };
          draw();
        },
        code: st => { const sum = st.a + st.b, tgt = +(sum).toFixed(10);
          return { title: 'Python', lines: [`>>> ${st.a} + ${st.b}`, `<span class="n">${sum}</span>`, `>>> ${st.a} + ${st.b} == ${tgt}`, `<span class="k">${sum === tgt ? 'True' : 'False'}</span>`, '>>> <span class="k">import</span> math', `>>> math.isclose(${st.a} + ${st.b}, ${tgt})`, '<span class="k">True</span>'], hl: [3] }; },
        panel: st => { const sum = st.a + st.b, tgt = +(sum).toFixed(10);
          return { title: 'The error', rows: [{ k: 'Printed a + b', v: String(sum), hl: sum !== tgt }, { k: 'Expected', v: String(tgt) }, { k: 'Difference', v: sum === tgt ? '0' : (sum - tgt).toExponential(2) }] }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Gaps grow with size', tag: 'Deep dive',
        body: `<p>A float32 always has <b>24 bits</b> of precision, wherever the point floats. So the gap between neighbouring floats <b>doubles</b> every time the exponent goes up by one.</p>
               <p>Near 1 the gap is 0.0000001. Past <b>16,777,216</b> (2<sup>24</sup>) it is 2, so odd numbers vanish. Type a number and see where it snaps.</p>`,
        note: ['In games', 'Space games such as Kerbal Space Program keep the world near coordinate 0 (a "floating origin"): far from 0 the gaps grow so large that parts visibly jitter.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const x = st.gx, c = Math.fround(x), b = f2b(Math.abs(c)), up = Math.abs(b2f(b + 1) - Math.abs(c)), W = up * 4.5;
            const sx = v => 320 + (v - c) / W * 270;
            let h = `<line class="axis" x1="30" y1="200" x2="610" y2="200"/>`, t = c, n = 0;
            const ticks = [c]; let p = f2b(c);
            for (let q = p - 1, i = 0; i < 40; q--, i++) { const v = b2f(q); if (v < c - W) break; ticks.push(v); }
            for (let q = p + 1, i = 0; i < 40; q++, i++) { const v = b2f(q); if (v > c + W) break; ticks.push(v); }
            if (c < 0) { /* keep it simple: positive numbers only */ }
            ticks.forEach(v => { const X = sx(v), hot = v === c; h += `<line class="tick ${hot ? 'hot' : ''}" x1="${X}" y1="${hot ? 178 : 188}" x2="${X}" y2="${hot ? 222 : 212}"/>`; });
            const nx = b2f(f2b(c) + 1);
            h += `<path class="brk" d="M${sx(c)} 236 v8 H${sx(nx)} v-8"/><text class="good" x="${(sx(c) + sx(nx)) / 2}" y="264" text-anchor="middle" font-size="13">gap = ${short32(up)}</text>`;
            h += `<text x="${sx(c)}" y="160" text-anchor="middle" font-size="14">stored: ${short32(c).replace(/^(\d+)$/, m => (+m).toLocaleString('en-US'))}</text>`;
            if (x !== c) h += `<path class="ptr" d="M${sx(x)} 176 l-7 -16 h14 z"/><text class="bad" x="${Math.min(560, Math.max(80, sx(x)))}" y="120" text-anchor="middle" font-size="14">you typed ${x.toLocaleString('en-US', { maximumFractionDigits: 10 })}</text>`;
            h += `<text class="big" x="320" y="62" text-anchor="middle" font-size="26">${x === c ? 'stored exactly' : 'rounded to the nearest float'}</text>`;
            h += `<text class="sub" x="320" y="320" text-anchor="middle" font-size="12">each tick is one float32 value · exponent here = ${((f2b(Math.abs(c)) >>> 23) & 255) - 127}</text>`;
            paint(api, `<svg class="scene floats-svg" viewBox="0 0 640 350">${h}</svg>`);
          };
          const o = api.overlay(`<input class="sinput" id="fl-g" value="${st.gx}" style="width:170px" autocomplete="off"><button class="sbtn" data-v="1">1</button><button class="sbtn" data-v="1000">1000</button><button class="sbtn" data-v="16777216">2²⁴</button><button class="sbtn pri" data-v="16777217">2²⁴ + 1</button><button class="sbtn" data-v="1e10">10¹⁰</button>`, 'bottom');
          const inp = o.querySelector('#fl-g');
          const set = v => { if (!(v > 0) || !isFinite(Math.fround(v))) return; st.gx = v; draw(); api.refresh(); if (v === 16777217) api.toast('16,777,217 doesn\'t exist as a float32: it becomes <b>16,777,216</b>'); };
          inp.oninput = () => set(parseFloat(inp.value));
          o.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { inp.value = b.dataset.v; set(+b.dataset.v); });
          draw();
        },
        code: st => ({ title: 'C', lines: [`<span class="k">float</span> f = <span class="n">${st.gx}${Number.isInteger(st.gx) ? ".0" : ""}</span>f;`, 'printf(<span class="s">"%.1f"</span>, f);', `<span class="c">// prints ${Math.fround(st.gx) >= 1e9 ? exact(Math.fround(st.gx)) + '.0' : exact(Math.fround(st.gx)).replace(/^(\d+)$/, '$1.0').replace(/^(\d+\.\d).*$/, '$1')}</span>`, '', `<span class="k">float</span> big = <span class="n">16777216</span>f;`, `big = big + <span class="n">1</span>;   <span class="c">// still 16777216!</span>`], hl: [2] }),
        panel: st => ({ title: 'Gap between neighbours', rows: [[1, '0.00000012'], [1000, '0.000061'], [1e6, '0.0625'], [16777216, '2'], [1e10, '1024']].map(([v, g]) => ({ k: 'near ' + v.toLocaleString('en-US'), v: g, hl: Math.abs(Math.log2(st.gx) - Math.log2(v)) < 1.5 })),
          foot: 'A 64-bit <b>double</b> has 53 bits of precision, so it holds every whole number up to 9,007,199,254,740,992 (2<sup>53</sup>).' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Infinity and NaN', tag: 'Concept',
        body: `<p>Floats don't crash on impossible maths. An exponent of all ones is reserved for two special values: <b>±Infinity</b> (fraction zero) and <b>NaN</b>, "Not a Number" (fraction non-zero).</p>
               <p>Press the buttons. A NaN is not even equal to itself.</p>`,
        note: ['Ariane 5, 1996', 'On its first flight, Ariane 5 self-destructed 37 seconds after launch. Its guidance software converted a <b>64-bit float</b> to a <b>16-bit signed integer</b>; the value passed 32,767, the conversion failed, and both inertial guidance computers shut down.'],
        scene(api) {
          const st = api.st;
          const draw = () => ieee(api, f2b(Math.fround(CALC[st.calc][1])), { click: false, h: 340 });
          const o = api.overlay(CALC.map((c, i) => `<button class="sbtn ${i === st.calc ? 'pri' : ''}" data-i="${i}">${c[0]}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => {
            st.calc = +b.dataset.i; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh();
            if (isNaN(CALC[st.calc][1])) api.toast('NaN == NaN is <b>false</b>. The only value not equal to itself');
          });
          draw();
        },
        code: st => { const r = Math.fround(CALC[st.calc][1]);
          return { title: 'C (math.h)', lines: [`<span class="k">float</span> ${CALC[st.calc][2]}`, `printf(<span class="s">"%f"</span>, x);    <span class="c">// ${isNaN(r) ? 'nan' : r === Infinity ? 'inf' : r === -Infinity ? '-inf' : r.toFixed(6)}</span>`, `isinf(x);   <span class="c">// ${Math.abs(r) === Infinity ? 1 : 0}</span>`, `isnan(x);   <span class="c">// ${isNaN(r) ? 1 : 0}</span>`, `x == x;     <span class="c">// ${isNaN(r) ? '0  ← NaN is never equal' : 1}</span>`], hl: [isNaN(r) ? 4 : 1] }; },
        panel: st => { const r = Math.fround(CALC[st.calc][1]), b = f2b(r);
          return { title: 'Result', rows: [{ k: 'Operation', v: CALC[st.calc][0] }, { k: 'Bits (hex)', v: '0x' + b.toString(16).toUpperCase().padStart(8, '0') }, { k: 'Value', v: isNaN(r) ? 'NaN' : r === Infinity ? '+∞' : r === -Infinity ? '−∞' : short32(r), hl: true }],
            foot: 'Infinity behaves sensibly: ∞ + 1 = ∞ and 1/∞ = 0. NaN spreads: anything + NaN = NaN, which makes bugs easy to spot.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Floating point is scientific notation in binary: a sign, an exponent and a fixed number of significant bits. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What is binary <code>0.11</code> in decimal?', o: ['0.11', '0.5', '0.75', '3'], a: 2, why: '½ + ¼ = 0.75.' },
          { q: 'Why is <code>0.1 + 0.2 == 0.3</code> false?', o: ['A bug in Python', '0.1 can\'t be stored exactly in binary', 'Floats round to whole numbers', 'The CPU adds wrongly'], a: 1, why: '0.1 repeats forever in binary, so a nearby value is stored instead.' },
          { q: 'How are the 32 bits of a float split?', o: ['16 / 16', '1 sign / 8 exponent / 23 fraction', '8 sign / 24 number', '1 sign / 31 number'], a: 1, why: 'IEEE 754 single precision: 1 + 8 + 23.' },
        ],
        scene(api) {
          // the float 0.1 as it really sits in memory: 4 bytes, coloured by field
          Iso.reset(36); let s = '';
          const b = f2b(0.1), col = k => k === 0 ? '#ff6b5a' : k < 9 ? 'var(--accent)' : 'var(--on)';
          for (let r = 0; r < 4; r++) {
            const y = r * 1.5, byte = (b >>> (24 - r * 8)) & 255;
            s += Iso.box(-0.4, y - 0.3, -0.3, 8.6, 1.3, 0.3, { cls: 'board' });
            bitsOf(byte).forEach((bit, k) => { const i = r * 8 + k; s += `<g style="--tint:${col(i)}">` + Iso.box(k * 1.05, y, 0, 0.8, 0.8, bit ? 0.8 : 0.25, { cls: 'tint pop' }) + '</g>'; });
            s += Iso.pill(9.6, y + 0.4, 0.2, 'byte ' + r + ': 0x' + byte.toString(16).toUpperCase(), r === 0 ? 'acc' : '');
          }
          s += Iso.pill(0.4, 0.4, 0.8, 'sign', 'soft', 40) + Iso.pill(4.6, 0.4, 0.8, 'exponent', 'acc', 40) + Iso.pill(4, 4.9, 0.8, 'fraction', 'on', 40);
          paint(api, Iso.svg(s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Binary fractions', sub: '½ ¼ ⅛ …', v: '0.11 = 0.75' }, { k: 'Fixed point', sub: 'range vs precision', v: 'cents' }, { k: 'Float32', sub: 'sign · exp · fraction', v: '1 · 8 · 23' }, { k: 'Rounding', sub: 'nearest storable value', v: '0.1 ≈' }, { k: 'Specials', sub: 'exponent all ones', v: '∞, NaN' }],
          foot: 'Next up: the tiny electrical switch that all of these bits are made of, the <b>transistor</b>.' }),
      },
    ],
  });
  // keep spaces between highlighted tokens: each code line becomes a single flex item
  Course.lessons['floats'].steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } });
})();
