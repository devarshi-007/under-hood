// Lesson 6 · Logic Gates
(() => {
  const paint = (api, html) => { const first = !api.stage.querySelector('svg'); api.svg(html); if (!first) api.stage.querySelector('svg').style.animation = 'none'; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const css = document.createElement('style');
  css.textContent = `.gk text{font-family:var(--mono);font-weight:700;fill:var(--ink)} .gk .sub{fill:var(--ink2);font-weight:600}
    .gk .g{fill:var(--panel);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round;transition:fill .2s} .gk .g.on{fill:var(--on-soft);stroke:#c47f00}
    :root[data-theme=dark] .gk .g.on{stroke:var(--on)}
    .gk .pin{stroke:var(--ink);stroke-width:2.5} .gk .gl{font-size:10px;fill:var(--ink2)}
    .gk .w{fill:none;stroke:var(--ink3);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
    .gk .w.on{stroke:var(--on);stroke-dasharray:10 7;animation:flow .5s linear infinite}
    .gk .jn{fill:var(--ink3)} .gk .jn.on{fill:var(--on)}
    .gk .in{cursor:pointer} .gk .in rect{fill:var(--panel);stroke:var(--ink);stroke-width:2.5;transition:fill .15s} .gk .in.on rect{fill:var(--on)} .gk .in:hover rect{stroke:var(--accent)}
    .gk .lamp{fill:var(--panel);stroke:var(--ink);stroke-width:3;transition:fill .2s} .gk .lamp.on{fill:var(--on)}
    .gk .glow{fill:url(#gkglow);opacity:0;transition:opacity .25s} .gk .glow.on{opacity:1}
    .gk .click{cursor:pointer} .gk .click:hover .g{stroke:var(--accent)}
    .gk .eq{font-family:var(--sans);font-weight:800}`;
  document.head.appendChild(css);

  // ---------- shared flat logic-circuit kit (also used by the Adders lesson) ----------
  window.GateKit = (() => {
    const EV = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XNOR: (a, b) => 1 - (a ^ b), NOT: a => 1 - a };
    const BASE = { AND: 'AND', NAND: 'AND', OR: 'OR', NOR: 'OR', XOR: 'XOR', XNOR: 'XOR', NOT: 'NOT' };
    const pins = (t, x, y) => ({ a: [x - 14, t === 'NOT' ? y : y - 12], b: [x - 14, y + 12], o: [x + 72, y] });
    function gate(t, x, y, on, o = {}) {
      const b = BASE[t]; let d, end, inX = x;
      if (b === 'AND') { d = `M${x} ${y - 25} H${x + 28} A25 25 0 0 1 ${x + 28} ${y + 25} H${x} Z`; end = x + 53; }
      else if (b === 'OR' || b === 'XOR') { const s = b === 'XOR' ? 7 : 0; d = `M${x + s} ${y - 25} Q${x + s + 34} ${y - 25} ${x + s + 56} ${y} Q${x + s + 34} ${y + 25} ${x + s} ${y + 25} Q${x + s + 13} ${y} ${x + s} ${y - 25} Z`; end = x + s + 56; inX = x + 9;
        if (s) d += ` M${x} ${y - 25} Q${x + 13} ${y} ${x} ${y + 25}`; }
      else { d = `M${x} ${y - 22} L${x + 44} ${y} L${x} ${y + 22} Z`; end = x + 44; }
      const bub = t === 'NAND' || t === 'NOR' || t === 'XNOR' || t === 'NOT';
      let h = `<g ${o.id ? `class="click" data-id="${o.id}"` : ''}>`;
      const P = pins(t, x, y);
      h += t === 'NOT' ? `<line class="pin" x1="${x - 14}" y1="${y}" x2="${x}" y2="${y}"/>` : `<line class="pin" x1="${x - 14}" y1="${y - 12}" x2="${inX - 2}" y2="${y - 12}"/><line class="pin" x1="${x - 14}" y1="${y + 12}" x2="${inX - 2}" y2="${y + 12}"/>`;
      h += `<line class="pin" x1="${end + (bub ? 10 : 0)}" y1="${y}" x2="${P.o[0]}" y2="${y}"/>`;
      h += `<path class="g ${on ? 'on' : ''}" d="${d}" ${b === 'XOR' ? 'fill-rule="evenodd"' : ''}/>`;
      if (b === 'XOR') h += `<path class="g" d="M${x} ${y - 25} Q${x + 13} ${y} ${x} ${y + 25}" style="fill:none"/>`;
      if (bub) h += `<circle class="g ${on ? 'on' : ''}" cx="${end + 5}" cy="${y}" r="5"/>`;
      h += `<text class="gl" x="${b === 'NOT' ? x + 15 : x + 26}" y="${y + 4}" text-anchor="middle">${o.label ?? t}</text>`;
      return h + '</g>';
    }
    const wire = (pts, on) => `<polyline class="w ${on ? 'on' : ''}" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
    const route = (s, t, mx) => s[1] === t[1] ? [s, t] : [s, [mx, s[1]], [mx, t[1]], t];
    const input = (x, y, v, id, lab) => `<g class="in ${v ? 'on' : ''}" data-id="${id}"><rect x="${x - 24}" y="${y - 18}" width="48" height="36" rx="9"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17">${v}</text><text class="sub" x="${x - 32}" y="${y + 5}" text-anchor="end" font-size="14">${lab}</text></g>`;
    const lamp = (x, y, on, lab) => `<circle class="glow ${on ? 'on' : ''}" cx="${x}" cy="${y}" r="48"/><circle class="lamp ${on ? 'on' : ''}" cx="${x}" cy="${y}" r="18"/>` + (lab ? `<text x="${x + 28}" y="${y + 5}" font-size="14">${lab}</text>` : '');
    const defs = `<defs><radialGradient id="gkglow"><stop offset="0" stop-color="var(--on)" stop-opacity=".75"/><stop offset="1" stop-color="var(--on)" stop-opacity="0"/></radialGradient></defs>`;
    // c = { inputs:[{id,x,y,label}], gates:[{id,type,x,y,in:[src,src],mx:[..],label,click}], outs:[{x,y,src,label}] }
    function evaluate(c, vals) { const v = { ...vals }; c.gates.forEach(g => v[g.id] = EV[g.type](v[g.in[0]], v[g.in[1]])); return v; }
    function draw(c, v, o = {}) {
      const src = id => { const i = c.inputs.find(x => x.id === id); if (i) return [i.x + 24, i.y]; const g = c.gates.find(x => x.id === id); return pins(g.type, g.x, g.y).o; };
      let h = defs, dots = '';
      c.gates.forEach(g => { const P = pins(g.type, g.x, g.y); g.in.forEach((s, k) => { if (s == null || (g.type === 'NOT' && k > 0)) return; const t = k ? P.b : P.a, S = src(s); h += wire(route(S, t, (g.mx && g.mx[k]) ?? (S[0] + t[0]) / 2), v[s]); }); });
      c.outs.forEach(u => { const S = src(u.src); h += wire(route(S, [u.x - 18, u.y], u.mx ?? (S[0] + u.x) / 2), v[u.src]); });
      (c.dots || []).forEach(([x, y, s]) => dots += `<circle class="jn ${v[s] ? 'on' : ''}" cx="${x}" cy="${y}" r="5"/>`);
      h += dots;
      c.gates.forEach(g => h += gate(g.type, g.x, g.y, v[g.id], { id: g.click ? 'g:' + g.id : null, label: g.label }));
      c.inputs.forEach(i => h += input(i.x, i.y, v[i.id], 'i:' + i.id, i.label ?? i.id));
      c.outs.forEach(u => h += lamp(u.x, u.y, v[u.src], u.label));
      return `<svg class="scene gk" viewBox="0 0 ${o.w || 640} ${o.h || 400}">${h}${o.extra || ''}</svg>`;
    }
    return { EV, gate, wire, input, lamp, evaluate, draw, pins };
  })();
  const GK = window.GateKit;

  // ---------- iso helpers for the switch-circuit steps ----------
  const sw = (x, y, on, id, lab) => Iso.box(x, y, 0, 1.2, 1.2, 0.3, { cls: 'plain' }) + Iso.box(x + 0.25, y + 0.25, 0.3, 0.7, 0.7, on ? 0.15 : 0.5, { cls: 'click' + (on ? ' on' : ''), id }) + Iso.pill(x + 0.6, y + 0.6, 0.8, lab + ' = ' + (on ? 1 : 0), on ? 'on' : 'soft', 46);
  const isoLamp = (x, y, on) => Iso.box(x, y, 0, 1.3, 1.3, 1.5, { cls: on ? 'on' : '', extra: Iso.textL(x + 0.65, y + 1.3, 0.75, 'OUT', '', 11) }) + (on ? Iso.halo(x + 0.65, y + 0.65, 1.7, 80) : '');
  const power = (x, y) => Iso.box(x, y, 0, 1.2, 1.2, 1.2, { cls: 'plain', extra: Iso.textL(x + 0.6, y + 1.2, 0.6, 'POWER', '', 10) });
  const tt2 = (f, a, b) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y]) => ({ k: `A=${x}  B=${y}`, v: f(x, y), hl: a === x && b === y }));
  const NEXT = { AND: 'OR', OR: 'XOR', XOR: 'NAND', NAND: 'NOR', NOR: 'AND' };
  const PY = { AND: (x, y) => `(${x} & ${y})`, OR: (x, y) => `(${x} | ${y})`, XOR: (x, y) => `(${x} ^ ${y})`, NAND: (x, y) => `(1 - (${x} & ${y}))`, NOR: (x, y) => `(1 - (${x} | ${y}))` };

  // circuits
  const XOR_SYM = { inputs: [{ id: 'A', x: 90, y: 150 }, { id: 'B', x: 90, y: 250 }], gates: [{ id: 'X', type: 'XOR', x: 280, y: 200 }].map(g => ({ ...g, in: ['A', 'B'] })), outs: [{ x: 500, y: 200, src: 'X', label: 'A XOR B' }] };
  const XOR_IN = { inputs: [{ id: 'A', x: 80, y: 150 }, { id: 'B', x: 80, y: 270 }],
    gates: [{ id: 'O', type: 'OR', x: 250, y: 130, in: ['A', 'B'], mx: [180, 196] }, { id: 'N', type: 'NAND', x: 250, y: 290, in: ['A', 'B'], mx: [164, 212] }, { id: 'X', type: 'AND', x: 410, y: 210, in: ['O', 'N'] }],
    outs: [{ x: 570, y: 210, src: 'X', label: 'out' }], dots: [[180, 150, 'A'], [212, 270, 'B']] };
  const NANDS = {
    NOT: { inputs: [{ id: 'A', x: 110, y: 200 }], gates: [{ id: 'n1', type: 'NAND', x: 290, y: 200, in: ['A', 'A'], mx: [230, 230] }], outs: [{ x: 510, y: 200, src: 'n1', label: 'NOT A' }], dots: [[230, 200, 'A']] },
    AND: { inputs: [{ id: 'A', x: 90, y: 150 }, { id: 'B', x: 90, y: 250 }], gates: [{ id: 'n1', type: 'NAND', x: 240, y: 200, in: ['A', 'B'] }, { id: 'n2', type: 'NAND', x: 400, y: 200, in: ['n1', 'n1'], mx: [350, 350] }], outs: [{ x: 530, y: 200, src: 'n2', label: 'A AND B' }], dots: [[350, 200, 'n1']] },
    OR: { inputs: [{ id: 'A', x: 90, y: 120 }, { id: 'B', x: 90, y: 280 }], gates: [{ id: 'n1', type: 'NAND', x: 240, y: 120, in: ['A', 'A'], mx: [190, 190] }, { id: 'n2', type: 'NAND', x: 240, y: 280, in: ['B', 'B'], mx: [190, 190] }, { id: 'n3', type: 'NAND', x: 410, y: 200, in: ['n1', 'n2'] }], outs: [{ x: 530, y: 200, src: 'n3', label: 'A OR B' }], dots: [[190, 120, 'A'], [190, 280, 'B']] },
  };
  const sandbox = t => ({ inputs: [{ id: 'A', x: 80, y: 100 }, { id: 'B', x: 80, y: 200 }, { id: 'C', x: 80, y: 300 }],
    gates: [{ id: 'g1', type: t[0], x: 240, y: 130, in: ['A', 'B'], mx: [170, 186], click: 1 }, { id: 'g2', type: t[1], x: 240, y: 270, in: ['B', 'C'], mx: [186, 170], click: 1 }, { id: 'g3', type: t[2], x: 420, y: 200, in: ['g1', 'g2'], click: 1 }],
    outs: [{ x: 580, y: 200, src: 'g3', label: 'out' }], dots: [[186, 200, 'B']] });
  const demorgan = law => ({ inputs: [{ id: 'A', x: 80, y: 130 }, { id: 'B', x: 80, y: 280 }],
    gates: [{ id: 't1', type: law ? 'OR' : 'AND', x: 230, y: 90, in: ['A', 'B'], mx: [180, 160] }, { id: 't2', type: 'NOT', x: 350, y: 90, in: ['t1'] },
      { id: 'na', type: 'NOT', x: 230, y: 230, in: ['A'], mx: [180] }, { id: 'nb', type: 'NOT', x: 230, y: 330, in: ['B'], mx: [160] }, { id: 'b1', type: law ? 'AND' : 'OR', x: 370, y: 280, in: ['na', 'nb'] }],
    outs: [{ x: 540, y: 90, src: 't2' }, { x: 540, y: 280, src: 'b1' }], dots: [[180, 130, 'A'], [160, 280, 'B']] });

  Course.register({
    id: 'gates',
    state: () => ({ a: 0, b: 0, inside: false, nt: 'AND', A: 1, B: 0, C: 1, sb: ['AND', 'XOR', 'OR'], shown: null, law: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'NOT: the flipper', tag: 'Concept',
        body: `<p>Remember the CMOS inverter: two transistors that turn 1 into 0 and 0 into 1? Engineers draw that as one box called a <b>logic gate</b>, the <b>NOT</b> gate.</p>
               <p>A gate takes bits in and puts a bit out, by a fixed rule. Click the input switch.</p>`,
        note: ['Truth table', 'The panel lists the output for every possible input. That list is called a <b>truth table</b>, and it completely defines a gate.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(40);
            let s = Iso.box(0, 0, -0.4, 9.4, 3.6, 0.4, { cls: 'board' });
            s += Iso.line([[1.8, 1.8, 0], [3.4, 1.8, 0]], 'wire' + (st.a ? ' live' : ''));
            s += Iso.line([[5.4, 1.8, 0], [7, 1.8, 0]], 'wire' + (!st.a ? ' live' : ''));
            s += sw(0.6, 1.2, st.a, 'a', 'in');
            s += Iso.box(3.4, 1.1, 0, 2, 1.4, 1.3, { cls: 'plain', extra: Iso.textL(4.4, 2.5, 0.65, 'NOT', 'big', 22) });
            s += Iso.pill(4.4, 1.8, 1.3, '2 transistors inside', 'soft', 60);
            s += isoLamp(7, 1.2, !st.a);
            paint(api, Iso.svg(s));
          };
          onClick(api, id => { if (id === 'a') { st.a ^= 1; draw(); api.refresh(); } });
          draw();
        },
        code: st => ({ title: 'NOT in code', lines: ['<span class="c">// C</span>', 'out = !a;', '<span class="c">// Verilog (how chip designers write it)</span>', '<span class="k">assign</span> out = ~a;', '', `<span class="c">// a = ${st.a}  →  out = ${1 - st.a}</span>`], hl: [5] }),
        panel: st => ({ title: 'NOT truth table', rows: [0, 1].map(a => ({ k: 'in = ' + a, v: 'out = ' + (1 - a), hl: st.a === a })) }),
      },
      // 2 ─────────────────────────────
      {
        title: 'AND: switches in a row', tag: 'Play',
        body: `<p>Put two switches <b>in series</b>, one after the other. Current reaches the lamp only if A <b>and</b> B are both closed.</p>
               <p>That's the <b>AND</b> gate. Inside a chip, the switches are transistors wired in series. Play with both switches.</p>`,
        note: ['In real chips', 'CMOS naturally builds the <i>inverted</i> version, <b>NAND</b>, from 4 transistors. An AND gate is a NAND plus a NOT: 6 transistors.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(38);
            let s = Iso.box(-0.2, 0, -0.4, 11, 3.4, 0.4, { cls: 'board' });
            s += Iso.line([[1.5, 1.6, 0], [3, 1.6, 0]], 'wire live');
            s += Iso.line([[4.2, 1.6, 0], [5.8, 1.6, 0]], 'wire' + (st.a ? ' live' : ''));
            s += Iso.line([[7, 1.6, 0], [8.6, 1.6, 0]], 'wire' + (st.a && st.b ? ' live' : ''));
            s += power(0.3, 1) + sw(3, 1, st.a, 'a', 'A') + sw(5.8, 1, st.b, 'b', 'B') + isoLamp(8.6, 0.95, st.a & st.b);
            paint(api, Iso.svg(s));
          };
          onClick(api, id => { st[id] ^= 1; draw(); api.refresh(); if (st.a && st.b) api.toast('Both closed: the lamp lights'); });
          draw();
        },
        code: st => ({ title: 'AND in code', lines: ['<span class="c">// C</span>', 'out = a && b;', '<span class="c">// Verilog</span>', '<span class="k">assign</span> out = a & b;', '', `<span class="c">// ${st.a} AND ${st.b} = ${st.a & st.b}</span>`], hl: [5] }),
        panel: st => ({ title: 'AND truth table', rows: tt2((x, y) => x & y, st.a, st.b), foot: 'Output is 1 only in the <b>last</b> row.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'OR: switches side by side', tag: 'Play',
        body: `<p>Now put the switches <b>in parallel</b>: two separate paths to the lamp. Closing <b>either</b> one is enough.</p>
               <p>That's the <b>OR</b> gate. Series means AND, parallel means OR, and that's exactly how transistors are arranged inside these gates.</p>`,
        note: ['"Or" in English', 'Logic OR means "one or the other <b>or both</b>". The "one or the other but not both" kind has its own gate, coming next.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(36);
            let s = Iso.box(-0.2, -0.8, -0.4, 10.6, 5.2, 0.4, { cls: 'board' });
            const any = st.a | st.b;
            s += Iso.line([[1.5, 1.6, 0], [2.4, 1.6, 0], [2.4, 0.2, 0], [3.6, 0.2, 0]], 'wire live') + Iso.line([[2.4, 1.6, 0], [2.4, 3, 0], [3.6, 3, 0]], 'wire live');
            s += Iso.line([[4.8, 0.2, 0], [6.4, 0.2, 0], [6.4, 1.6, 0]], 'wire' + (st.a ? ' live' : '')) + Iso.line([[4.8, 3, 0], [6.4, 3, 0], [6.4, 1.6, 0]], 'wire' + (st.b ? ' live' : ''));
            s += Iso.line([[6.4, 1.6, 0], [7.6, 1.6, 0]], 'wire' + (any ? ' live' : ''));
            const items = [[0.3 + 1, () => power(0.3, 1)], [3.6 - 0.4, () => sw(3.6, -0.4, st.a, 'a', 'A')], [3.6 + 2.4, () => sw(3.6, 2.4, st.b, 'b', 'B')], [7.6 + 0.95, () => isoLamp(7.6, 0.95, any)]];
            items.sort((p, q) => p[0] - q[0]).forEach(it => s += it[1]());
            paint(api, Iso.svg(s));
          };
          onClick(api, id => { st[id] ^= 1; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'OR in code', lines: ['<span class="c">// C</span>', 'out = a || b;', '<span class="c">// Verilog</span>', '<span class="k">assign</span> out = a | b;', '', `<span class="c">// ${st.a} OR ${st.b} = ${st.a | st.b}</span>`], hl: [5] }),
        panel: st => ({ title: 'OR truth table', rows: tt2((x, y) => x | y, st.a, st.b), foot: 'Output is 0 only in the <b>first</b> row.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'XOR: are they different?', tag: 'Play',
        body: `<p><b>XOR</b> ("exclusive or") outputs 1 when its inputs are <b>different</b>, and 0 when they match. Its symbol is OR with an extra curve.</p>
               <p>Gates combine: press "Show inside" to see XOR built from OR, NAND and AND. Same truth table, more gates.</p>`,
        note: ['Keep an eye on it', 'In binary, 1 + 1 = 10: the right-hand digit is 0. 1 + 0 = 1. That digit is exactly <b>A XOR B</b>. XOR is the heart of the adder in the next lesson.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const c = st.inside ? XOR_IN : XOR_SYM; paint(api, GK.draw(c, GK.evaluate(c, { A: st.a, B: st.b }), { extra: st.inside ? '<text class="sub" x="320" y="380" text-anchor="middle" font-size="13">(A OR B) AND NOT (A AND B)</text>' : '' })); };
          onClick(api, id => { if (id[0] === 'i') { st[id[2].toLowerCase()] ^= 1; draw(); api.refresh(); if (st.a !== st.b) api.toast('Different inputs → 1'); } });
          const o = api.overlay(`<button class="sbtn pri" id="ga-in">${st.inside ? 'Show symbol' : 'Show inside'}</button>`, 'bottom');
          o.querySelector('#ga-in').onclick = () => { st.inside = !st.inside; o.querySelector('#ga-in').textContent = st.inside ? 'Show symbol' : 'Show inside'; draw(); };
          draw();
        },
        code: st => ({ title: 'XOR in code', lines: ['<span class="c">// C: the ^ operator is bitwise XOR</span>', 'out = a ^ b;', '', '<span class="c">// built from simpler gates</span>', 'out = (a | b) & !(a & b);', '', `<span class="c">// ${st.a} XOR ${st.b} = ${st.a ^ st.b}</span>`], hl: [st.inside ? 4 : 1] }),
        panel: st => ({ title: 'XOR truth table', rows: tt2((x, y) => x ^ y, st.a, st.b), foot: 'Fun trick: x ^ x is always 0, so CPUs often clear a register with <code>xor eax, eax</code>.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'NAND builds everything', tag: 'Big idea',
        body: `<p><b>NAND</b> is AND followed by NOT: it outputs 0 only when both inputs are 1. Here's the magic: wire NANDs together and you can build <b>every other gate</b>. NAND is <b>universal</b>.</p>
               <p>Pick a target and test it with the inputs.</p>`,
        note: ['To the Moon on one gate', 'The Apollo Guidance Computer was built almost entirely from one kind of chip: a pair of 3-input <b>NOR</b> gates, NAND\'s universal twin. About 2,800 of them.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const c = NANDS[st.nt]; paint(api, GK.draw(c, GK.evaluate(c, { A: st.A, B: st.B }), { extra: `<text class="sub" x="320" y="380" text-anchor="middle" font-size="13">${c.gates.length} NAND gate${c.gates.length > 1 ? 's' : ''}</text>` })); };
          onClick(api, id => { if (id[0] === 'i') { st[id[2]] ^= 1; draw(); api.refresh(); } });
          const o = api.overlay(['NOT', 'AND', 'OR'].map(t => `<button class="sbtn ${t === st.nt ? 'pri' : ''}" data-t="${t}">Build ${t}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.nt = b.dataset.t; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); api.toast(`${st.nt} from NANDs only`); });
          draw();
        },
        code: st => ({ title: 'Gates from NAND', lines: ['nand(a, b) = <span class="k">not</span> (a <span class="k">and</span> b)', '', 'NOT(a)    = nand(a, a)', 'AND(a, b) = nand(nand(a, b), nand(a, b))', 'OR(a, b)  = nand(nand(a, a), nand(b, b))'], hl: [{ NOT: 2, AND: 3, OR: 4 }[st.nt]] }),
        panel: st => { const v = GK.evaluate(NANDS[st.nt], { A: st.A, B: st.B }), out = v[NANDS[st.nt].outs[0].src], real = st.nt === 'NOT' ? 1 - st.A : st.nt === 'AND' ? st.A & st.B : st.A | st.B;
          return { title: 'Does it match?', rows: [{ k: 'Built from NANDs', v: out, hl: true }, { k: 'Real ' + st.nt + ' gate', v: real }, { k: 'Match', v: out === real ? '✓' : '✗' }], foot: 'Chip factories love this: a library of one very well-tuned cell can make anything.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Circuit sandbox', tag: 'Play',
        body: `<p>Three inputs flow through a chain of gates. Flip an input and watch the signal travel <b>gate by gate</b>. Each gate takes a moment to react: that's <b>propagation delay</b>.</p>
               <p><b>Click any gate</b> to change its type and see the whole truth table rewrite itself.</p>`,
        note: ['Real numbers', 'A gate in a modern chip reacts in roughly <b>10 picoseconds</b>. Light travels only about 3 mm in that time.'],
        scene(api) {
          const st = api.st, timers = [];
          const target = () => GK.evaluate(sandbox(st.sb), { A: st.A, B: st.B, C: st.C });
          if (!st.shown) st.shown = target();
          const draw = () => paint(api, GK.draw(sandbox(st.sb), st.shown, { extra: '<text class="sub" x="330" y="384" text-anchor="middle" font-size="12">click a gate to change it</text>' }));
          const propagate = () => {
            timers.forEach(clearTimeout); timers.length = 0;
            const t = target();
            st.shown = { ...st.shown, A: st.A, B: st.B, C: st.C }; draw(); api.refresh();
            timers.push(setTimeout(() => { st.shown = { ...st.shown, g1: t.g1, g2: t.g2 }; draw(); }, 380));
            timers.push(setTimeout(() => { st.shown = { ...st.shown, g3: t.g3 }; draw(); api.refresh(); }, 760));
          };
          onClick(api, id => {
            const [k, n] = id.split(':');
            if (k === 'i') st[n] ^= 1;
            else { const i = +n[1] - 1; st.sb[i] = NEXT[st.sb[i]]; st.shown = { ...st.shown, [n]: st.shown[n] }; }
            propagate();
          });
          const o = api.overlay(`<button class="sbtn" id="ga-r">🎲 Random gates</button>`, 'bottom');
          o.querySelector('#ga-r').onclick = () => { const T = Object.keys(NEXT); st.sb = st.sb.map(() => T[Math.floor(Math.random() * T.length)]); propagate(); };
          api.onLeave(() => timers.forEach(clearTimeout));
          draw();
        },
        code: st => ({ title: 'The circuit as code (Python)', lines: [`g1  = ${PY[st.sb[0]]('A', 'B')}`, `g2  = ${PY[st.sb[1]]('B', 'C')}`, `out = ${PY[st.sb[2]]('g1', 'g2')}`, '', `<span class="c"># A=${st.A} B=${st.B} C=${st.C} → out=${GK.evaluate(sandbox(st.sb), { A: st.A, B: st.B, C: st.C }).g3}</span>`], hl: [2] }),
        panel: st => ({ title: 'Truth table (live)', rows: [...Array(8)].map((_, n) => { const A = n >> 2 & 1, B = n >> 1 & 1, C = n & 1; return { k: `${A} ${B} ${C}`, sub: n ? '' : 'A B C', v: GK.evaluate(sandbox(st.sb), { A, B, C }).g3, hl: A === st.A && B === st.B && C === st.C }; }) }),
      },
      // 7 ─────────────────────────────
      {
        title: "De Morgan's law", tag: 'Deep dive',
        body: `<p>Two different circuits, one truth table. <b>NOT (A AND B)</b> is always the same as <b>(NOT A) OR (NOT B)</b>. Swap AND and OR, and the law still holds.</p>
               <p>Flip the inputs: the two lamps never disagree. This is <b>De Morgan's law</b> (1847), used daily to simplify circuits and code.</p>`,
        note: ['In your code', '<code>if not (raining and cold)</code> means the same as <code>if not raining or not cold</code>. Compilers and chip-design tools apply this rewrite automatically.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const c = demorgan(st.law), v = GK.evaluate(c, { A: st.A, B: st.B });
            const e1 = st.law ? 'NOT (A OR B)' : 'NOT (A AND B)', e2 = st.law ? '(NOT A) AND (NOT B)' : '(NOT A) OR (NOT B)';
            paint(api, GK.draw(c, v, { extra: `<text class="sub" x="520" y="140" text-anchor="middle" font-size="12">${e1} = ${v.t2}</text><text class="sub" x="520" y="330" text-anchor="middle" font-size="12">${e2} = ${v.b1}</text><text class="eq" x="560" y="194" text-anchor="middle" font-size="40" style="fill:var(--accent)">=</text>` }));
          };
          onClick(api, id => { if (id[0] === 'i') { st[id[2]] ^= 1; draw(); api.refresh(); } });
          const o = api.overlay(`<button class="sbtn pri" id="ga-law">Swap AND ↔ OR</button>`, 'bottom');
          o.querySelector('#ga-law').onclick = () => { st.law ^= 1; draw(); api.refresh(); api.toast('Still equal, for every input'); };
          draw();
        },
        code: st => ({ title: 'Python', lines: st.law ? ['<span class="k">not</span> (a <span class="k">or</span> b)', '<span class="c"># is always the same as</span>', '(<span class="k">not</span> a) <span class="k">and</span> (<span class="k">not</span> b)', '', '<span class="c"># in logic notation: ¬(A ∨ B) = ¬A ∧ ¬B</span>'] : ['<span class="k">not</span> (a <span class="k">and</span> b)', '<span class="c"># is always the same as</span>', '(<span class="k">not</span> a) <span class="k">or</span> (<span class="k">not</span> b)', '', '<span class="c"># in logic notation: ¬(A ∧ B) = ¬A ∨ ¬B</span>'], hl: [0, 2] }),
        panel: st => ({ title: 'Both columns, every input', rows: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => { const l = st.law ? 1 - (a | b) : 1 - (a & b), r = st.law ? (1 - a) & (1 - b) : (1 - a) | (1 - b); return { k: `A=${a} B=${b}`, sub: 'left · right', v: `${l} · ${r}`, hl: a === st.A && b === st.B }; }), foot: 'Rule of thumb: push a NOT through a gate, and AND flips to OR (or back).' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Gates are tiny rule boxes made from transistors, and they snap together like Lego. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which gate outputs 1 only when <b>both</b> inputs are 1?', o: ['OR', 'AND', 'XOR', 'NOT'], a: 1, why: 'AND is like two switches in series.' },
          { q: 'What is <code>1 XOR 1</code>?', o: ['0', '1', '2', '11'], a: 0, why: 'XOR is 1 only when the inputs differ.' },
          { q: 'Why is NAND called universal?', o: ['It is the fastest gate', 'Any other gate can be built from NANDs alone', 'It works without power', 'It has three inputs'], a: 1, why: 'NOT, AND, OR, and therefore everything, can be wired from NANDs.' },
        ],
        scene(api) {
          let h = '';
          ['AND', 'OR', 'XOR', 'NOT', 'NAND', 'NOR'].forEach((t, i) => { const x = 110 + (i % 3) * 190, y = 120 + Math.floor(i / 3) * 150; h += GK.gate(t, x, y, i % 2 === 0) + `<text x="${x + 30}" y="${y + 52}" text-anchor="middle" font-size="14">${t}</text>`; });
          paint(api, `<svg class="scene gk" viewBox="0 0 640 380">${h}</svg>`);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'NOT', sub: 'flips', v: '¬A' }, { k: 'AND', sub: 'series', v: 'A·B' }, { k: 'OR', sub: 'parallel', v: 'A+B' }, { k: 'XOR', sub: 'different?', v: 'A⊕B' }, { k: 'NAND', sub: 'universal', v: '¬(A·B)' }],
          foot: 'Next up: wire XOR and AND together and the machine learns to <b>add</b>.' }),
      },
    ],
  });
  // keep spaces between highlighted tokens: each code line becomes a single flex item
  Course.lessons['gates'].steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } });
})();
