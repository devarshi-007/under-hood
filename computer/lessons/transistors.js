// Lesson 5 · Transistors
(() => {
  // redraw without re-running the stage fade-in, so animations don't flicker
  const paint = (api, html) => { const first = !api.stage.querySelector('svg'); api.svg(html); if (!first) api.stage.querySelector('svg').style.animation = 'none'; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const css = document.createElement('style');
  css.textContent = `.transistors-svg text{font-family:var(--mono);font-weight:700;fill:var(--ink)} .transistors-svg .sub{fill:var(--ink2);font-weight:600}
    .transistors-svg .big{font-family:var(--sans);font-weight:800}
    .transistors-svg .psub{fill:color-mix(in srgb,#ff6b5a 22%,var(--panel));stroke:var(--ink);stroke-width:2}
    .transistors-svg .nwell{fill:color-mix(in srgb,#4d8dff 35%,var(--panel));stroke:var(--ink);stroke-width:2}
    .transistors-svg .oxide{fill:var(--ink3);stroke:var(--ink);stroke-width:1.5} .transistors-svg .metal{fill:var(--face-l);stroke:var(--ink);stroke-width:2}
    .transistors-svg .gate{fill:var(--accent);stroke:var(--ink);stroke-width:2}
    .transistors-svg .chan{fill:#4d8dff;transition:opacity .25s,height .25s}
    .transistors-svg .e{fill:#2f6fe0;stroke:#fff;stroke-width:1} .transistors-svg .plus{fill:var(--on);font-family:var(--sans);font-weight:800}
    .transistors-svg .wire{fill:none;stroke:var(--ink3);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
    .transistors-svg .wire.live{stroke:var(--on);stroke-dasharray:10 8;animation:flow .5s linear infinite}
    .transistors-svg .wire.gnd{stroke:var(--accent);stroke-dasharray:10 8;animation:flow .5s linear infinite}
    .transistors-svg .lamp{fill:var(--panel);stroke:var(--ink);stroke-width:3;transition:fill .2s} .transistors-svg .lamp.on{fill:var(--on)}
    .transistors-svg .glow{fill:url(#tglow);opacity:0;transition:opacity .25s} .transistors-svg .glow.on{opacity:1}
    .transistors-svg .body{fill:var(--panel);stroke:var(--ink);stroke-width:2.5} .transistors-svg .body.on{fill:var(--on-soft)}
    .transistors-svg .blade{stroke:var(--ink);stroke-width:5;stroke-linecap:round;transition:transform .25s cubic-bezier(.3,1.5,.5,1)}
    .transistors-svg .blade.on{stroke:var(--on)} .transistors-svg .ct{fill:var(--ink)}
    .transistors-svg .bub{fill:var(--panel);stroke:var(--ink);stroke-width:2.5}
    .transistors-svg .in{cursor:pointer} .transistors-svg .in rect{fill:var(--panel);stroke:var(--ink);stroke-width:2.5} .transistors-svg .in.on rect{fill:var(--on)}
    .transistors-svg .in:hover rect{stroke:var(--accent)}
    .transistors-svg .rail{stroke:var(--ink);stroke-width:5} .transistors-svg .grid{stroke:var(--line);stroke-width:1}
    .transistors-svg .pt{fill:var(--accent);stroke:var(--ink);stroke-width:1.5;transition:r .2s} .transistors-svg .pt.hot{fill:var(--on)}
    .transistors-svg .trend{stroke:var(--on);stroke-width:2.5;stroke-dasharray:6 6;fill:none}
    .transistors-svg .meter{fill:var(--line)} .transistors-svg .meterv{fill:var(--on);transition:width .25s}
    @keyframes transistors-drift{from{transform:translateX(0)}to{transform:translateX(300px)}}
    .transistors-svg .drift{animation:transistors-drift linear infinite}
    svg polyline.transistors-uv{fill:none;stroke:#9b6bff;stroke-width:5;stroke-dasharray:8 8;animation:flow .5s linear infinite;stroke-linecap:round}
    svg .box.transistors-glass polygon{fill:color-mix(in srgb,var(--accent) 18%,transparent);stroke:var(--ink2)}`;
  document.head.appendChild(css);
  const defs = `<defs><radialGradient id="tglow"><stop offset="0" stop-color="var(--on)" stop-opacity=".8"/><stop offset="1" stop-color="var(--on)" stop-opacity="0"/></radialGradient></defs>`;

  // a transistor drawn as a little switch box: blade swings shut when it conducts
  function tsw(cx, cy, on, type, id) {
    const top = cy - 34, bot = cy + 34;
    return `<g ${id ? `data-id="${id}"` : ''}>
      <rect class="body ${on ? 'on' : ''}" x="${cx - 40}" y="${cy - 50}" width="80" height="100" rx="12"/>
      <circle class="ct" cx="${cx + 10}" cy="${top}" r="5"/><circle class="ct" cx="${cx + 10}" cy="${bot}" r="5"/>
      <line class="blade ${on ? 'on' : ''}" x1="${cx + 10}" y1="${bot}" x2="${cx + 10}" y2="${top}" style="transform-origin:${cx + 10}px ${bot}px;transform:rotate(${on ? 0 : -32}deg)"/>
      <line class="rail" x1="${cx - 22}" y1="${cy - 26}" x2="${cx - 22}" y2="${cy + 26}" style="stroke-width:4"/>
      ${type === 'p' ? `<circle class="bub" cx="${cx - 33}" cy="${cy}" r="6"/>` : ''}
      <text class="sub" x="${cx + 28}" y="${cy + 4}" font-size="11" text-anchor="middle">${type}</text></g>`;
  }
  const lamp = (x, y, on) => `<circle class="glow ${on ? 'on' : ''}" cx="${x}" cy="${y}" r="60"/><circle class="lamp ${on ? 'on' : ''}" cx="${x}" cy="${y}" r="22"/>`;
  const inBtn = (x, y, v, id, lab) => `<g class="in ${v ? 'on' : ''}" data-id="${id}"><rect x="${x - 34}" y="${y - 22}" width="68" height="44" rx="10"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18">${v}</text><text class="sub" x="${x}" y="${y - 30}" text-anchor="middle" font-size="12">${lab}</text></g>`;

  const ERAS = [
    { k: 'relay', name: 'Relay computer', year: '1941', ex: 'Zuse Z3: about 2,600 relays, ~5 Hz', speed: 'milliseconds', note: 'Clicks audibly. Moving metal wears out.' },
    { k: 'tube', name: 'Tube computer', year: '1945', ex: 'ENIAC: 17,468 tubes, 150 kW', speed: 'microseconds', note: 'No moving parts, but hot, power hungry, and tubes burned out often.' },
    { k: 'trans', name: 'Transistor', year: '1947', ex: 'Bell Labs: Bardeen, Brattain, Shockley', speed: 'faster, cool, tiny', note: 'A solid crystal switch. Nobel Prize in Physics, 1956.' },
    { k: 'chip', name: 'Integrated circuit', year: '1958–71', ex: 'Kilby 1958, Noyce 1959; Intel 4004 (1971): ~2,300', speed: 'today: picoseconds', note: 'Many transistors printed together on one slice of silicon.' },
  ];
  const CHIPS = [[1971, 2300, 'Intel 4004'], [1978, 29000, 'Intel 8086'], [1985, 275000, 'Intel 386'], [1993, 3.1e6, 'Pentium'], [2000, 4.2e7, 'Pentium 4'], [2006, 2.91e8, 'Core 2 Duo'], [2012, 1.4e9, 'Core i7 (Ivy Bridge)'], [2020, 1.6e10, 'Apple M1'], [2023, 9.2e10, 'Apple M3 Max'], [2024, 2.08e11, 'NVIDIA B200']];
  const big = n => n >= 1e9 ? +(n / 1e9).toPrecision(3) + ' billion' : n >= 1e6 ? +(n / 1e6).toPrecision(3) + ' million' : Math.round(n).toLocaleString('en-US');
  const LITHO = [
    ['Bare wafer', 'A polished slice of pure silicon, 300 mm across.'],
    ['Grow oxide', 'Heat it with oxygen: a thin glassy insulating layer forms.'],
    ['Coat photoresist', 'Spin on a light-sensitive coating.'],
    ['Expose through a mask', 'Shine ultraviolet light through a stencil of the circuit.'],
    ['Develop', 'Wash away the resist where the light hit.'],
    ['Etch', 'Eat away the oxide wherever it is no longer protected.'],
    ['Strip resist', 'Remove the leftover resist. The pattern is now in the oxide.'],
  ];
  const MASK = [1, 0, 1, 1, 0, 0, 1, 0];

  Course.register({
    id: 'transistors',
    state: () => ({ btn: false, arm: false, clicks: 0, era: 2, vg: 0.6, g: 0, inv: 0, year: 1971, litho: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A switch flipped by electricity', tag: 'Concept',
        body: `<p>In "Bits & Switches" you flipped switches with your finger. A computer needs switches that <b>other switches can flip</b>, with no finger at all.</p>
               <p>The first answer was the <b>relay</b>: current through a coil makes a magnet, the magnet pulls a metal arm, and the arm closes a second circuit. Press the button.</p>`,
        note: ['The key idea', 'The lamp circuit could feed <b>another relay\'s coil</b>. Chain enough of them and switches control switches: that\'s a computer.'],
        scene(api) {
          const st = api.st; let t = null, blink = null;
          const draw = () => {
            Iso.reset(40);
            let s = Iso.box(0, 0, -0.4, 9.2, 4.2, 0.4, { cls: 'board' });
            s += Iso.line([[2, 2.1, 0], [3.5, 2.1, 0]], 'wire' + (st.btn ? ' live' : ''));
            s += Iso.line([[6.4, 1.9, 0], [7.3, 1.9, 0]], 'wire' + (st.arm ? ' live' : ''));
            s += Iso.box(0.8, 1.5, 0, 1.2, 1.2, 0.3, { cls: 'plain' });
            s += Iso.box(1.05, 1.75, 0.3, 0.7, 0.7, st.btn ? 0.15 : 0.5, { cls: 'click' + (st.btn ? ' on' : ''), id: 'btn' });
            s += Iso.box(3.5, 1.5, 0, 1.2, 1.2, 1.4, { cls: st.btn ? 'on' : '', extra: Iso.textL(4.1, 2.7, 0.7, 'COIL', '', 11) });
            s += Iso.box(5.8, 1.6, 0, 0.6, 0.6, 1.4, { cls: 'plain' });
            s += Iso.box(3.6, 1.85, st.arm ? 1.4 : 1.9, 2.8, 0.5, 0.15, { cls: st.arm ? 'on' : '' });
            s += Iso.box(7.3, 1.3, 0, 1.2, 1.2, 1.5, { cls: st.arm ? 'on' : '', extra: Iso.textL(7.9, 2.5, 0.75, 'LAMP', '', 11) });
            if (st.arm) s += Iso.halo(7.9, 1.9, 1.7, 80);
            s += Iso.pill(1.4, 2.1, 0.8, st.btn ? 'pressed' : 'press me', st.btn ? 'acc' : 'soft blink', 50);
            s += Iso.pill(5, 2.1, 2.1, st.arm ? 'arm pulled down: closed' : 'arm up: open', st.arm ? 'on' : 'soft', 50);
            paint(api, Iso.svg(s));
          };
          const set = v => { st.btn = v; draw(); api.refresh(); clearTimeout(t); t = setTimeout(() => { st.arm = v; draw(); api.refresh(); if (v) st.clicks++; }, 140); };
          onClick(api, id => { if (id === 'btn') set(!st.btn); });
          const o = api.overlay(`<button class="sbtn pri" id="tr-auto">⚡ Let another circuit press it</button>`, 'bottom');
          o.querySelector('#tr-auto').onclick = () => {
            if (blink) { clearInterval(blink); blink = null; o.querySelector('#tr-auto').textContent = '⚡ Let another circuit press it'; return; }
            blink = setInterval(() => set(!st.btn), 600); o.querySelector('#tr-auto').textContent = '⏸ Stop'; api.toast('No finger needed: a signal drives the switch');
          };
          api.onLeave(() => { clearTimeout(t); clearInterval(blink); });
          draw();
        },
        code: st => ({ title: 'The chain of cause', lines: ['control = button        <span class="c">// your finger, or another circuit</span>', 'magnet  = control       <span class="c">// current in the coil</span>', 'arm     = magnet        <span class="c">// ~10 ms later: clack!</span>', 'lamp    = arm', '', `<span class="c">// now: control=${+st.btn}  arm=${+st.arm}  lamp=${+st.arm}</span>`], hl: [st.arm ? 3 : st.btn ? 1 : 0] }),
        panel: st => ({ title: 'Relay', rows: [{ k: 'Control current', v: st.btn ? 'ON' : 'OFF', hl: st.btn }, { k: 'Arm', v: st.arm ? 'closed' : 'open' }, { k: 'Lamp', v: st.arm ? 'ON' : 'OFF', hl: st.arm }, { k: 'Clacks', v: st.clicks }], foot: 'A relay switches in milliseconds. A modern transistor is roughly a <b>billion times</b> faster.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Relay, tube, transistor', tag: 'Story',
        body: `<p>Each new switch did the same job: <b>a small signal controls a bigger current</b>. Each was faster and smaller than the last.</p>
               <p>On 23 December 1947 at <b>Bell Labs</b>, Bardeen and Brattain showed the first working <b>transistor</b>: a switch with no moving parts and no hot glowing filament. Click each device.</p>`,
        note: ['Why "transistor"?', 'The name is short for "transfer resistor". It was picked by a vote among Bell Labs engineers in 1948.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(40);
            let s = Iso.box(-0.5, -0.5, -0.4, 13, 3.4, 0.4, { cls: 'board' });
            const sel = k => ERAS[st.era].k === k;
            // relay
            s += Iso.box(0, 0.6, 0, 1.8, 1.6, 1.1, { cls: 'click ' + (sel('relay') ? 'on' : ''), id: 'e0', extra: Iso.textL(0.9, 2.2, 0.55, 'RELAY', '', 11) });
            s += Iso.box(0.3, 0.9, 1.1, 1.2, 1, 0.5, { cls: 'plain' });
            // tube: base + glass
            s += Iso.box(3.6, 0.9, 0, 1.2, 1.2, 0.4, { cls: 'click plain', id: 'e1', extra: Iso.textL(4.2, 2.1, 0.2, 'TUBE', '', 10) });
            s += Iso.box(3.7, 1.0, 0.4, 1, 1, 2.2, { cls: 'click transistors-glass', id: 'e1' });
            s += Iso.box(4.05, 1.35, 0.4, 0.3, 0.3, 1.6, { cls: sel('tube') ? 'on' : 'plain' });
            if (sel('tube')) s += Iso.halo(4.2, 1.5, 1.4, 50);
            // transistor: tiny can with legs
            s += Iso.line([[7.2, 1.5, 0], [7.2, 1.5, 0.5]], 'wire') + Iso.line([[7.5, 1.5, 0], [7.5, 1.5, 0.5]], 'wire') + Iso.line([[7.8, 1.5, 0], [7.8, 1.5, 0.5]], 'wire');
            s += Iso.box(7.05, 1.2, 0.5, 0.9, 0.7, 0.6, { cls: 'click ' + (sel('trans') ? 'on' : ''), id: 'e2' });
            // chip
            s += Iso.box(9.6, 0.5, 0, 2.2, 2.2, 0.35, { cls: 'click plain ' + (sel('chip') ? 'on' : ''), id: 'e3', extra: Iso.textT(10.7, 1.6, 0.35, 'IC', 'dark', 18) });
            const X = [0.9, 4.2, 7.5, 10.7][st.era], Z = [1.8, 2.8, 1.3, 0.6][st.era];
            s += Iso.pill(X, 1.5, Z, ERAS[st.era].name + ' · ' + ERAS[st.era].year, 'on', 60);
            paint(api, Iso.svg(s));
          };
          onClick(api, id => { st.era = +id[1]; draw(); api.refresh(); if (st.era === 2) api.toast('Bell Labs, 1947: the first transistor'); });
          const o = api.overlay(ERAS.map((e, i) => `<button class="sbtn" data-i="${i}">${e.year}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.era = +b.dataset.i; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Timeline', lines: ERAS.map(e => `<span class="n">${e.year.padEnd(8)}</span>${e.name}`), hl: [st.era] }),
        panel: st => { const e = ERAS[st.era]; return { title: e.name, rows: [{ k: 'Year', v: e.year }, { k: 'Switches in', v: e.speed, hl: true }], foot: `${e.ex}.<br>${e.note}` }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Inside a MOSFET', tag: 'Play',
        body: `<p>Almost every transistor today is a <b>MOSFET</b>. Current wants to flow from the <b>source</b> to the <b>drain</b>, but the silicon between them blocks it.</p>
               <p>Raise the <b>gate</b> voltage. Its electric field pulls electrons up under the thin oxide, forming a <b>channel</b>, and current flows. No moving parts: just a field.</p>`,
        note: ['Threshold', 'Below the <b>threshold voltage</b> (here 0.35 V) there is almost no channel. Above it the switch is on. The gate itself is insulated, so it draws almost no current.'],
        scene(api) {
          const st = api.st, VT = 0.35;
          let el = '';
          for (let i = 0; i < 13; i++) el += `<circle class="e drift" cx="${200 - i * 25}" cy="${210 + (i % 3) * 6}" r="5"/>`;
          paint(api, `<svg class="scene transistors-svg" viewBox="0 0 640 420">${defs}
            <rect class="psub" x="60" y="200" width="520" height="160" rx="6"/><text class="sub" x="320" y="340" text-anchor="middle" font-size="13">p-type silicon</text>
            <rect class="nwell" x="90" y="200" width="140" height="64" rx="10"/><text x="160" y="240" text-anchor="middle" font-size="14">n+</text>
            <rect class="nwell" x="410" y="200" width="140" height="64" rx="10"/><text x="480" y="240" text-anchor="middle" font-size="14">n+</text>
            <rect class="chan" id="tch" x="222" y="200" width="196" height="0"/>
            <clipPath id="tclip"><rect x="200" y="196" width="240" height="40"/></clipPath>
            <g id="tel" clip-path="url(#tclip)" opacity="0">${el}</g>
            <rect class="oxide" x="215" y="186" width="210" height="14"/><text class="sub" x="428" y="197" font-size="10">oxide</text>
            <rect class="gate" x="225" y="140" width="190" height="46" rx="4"/><text x="320" y="169" text-anchor="middle" font-size="15" style="fill:#fff">GATE</text>
            <g id="tplus"></g>
            <rect class="metal" x="130" y="170" width="60" height="30" rx="3"/><rect class="metal" x="460" y="170" width="60" height="30" rx="3"/>
            <path class="wire" id="tw1" d="M160 170 V110 H90"/><path class="wire" id="tw2" d="M490 170 V110 H560 V80"/>
            <path class="wire" d="M320 140 V96"/><text x="320" y="86" text-anchor="middle" font-size="14" id="tvg"></text>
            <text x="70" y="104" font-size="13" text-anchor="middle">SOURCE</text><text class="sub" x="70" y="122" font-size="11" text-anchor="middle">0 V</text>
            <text x="530" y="140" font-size="13" text-anchor="middle">DRAIN</text>
            <circle class="glow" id="tgl" cx="560" cy="60" r="60"/><circle class="lamp" id="tlp" cx="560" cy="60" r="20"/>
            <text class="sub" x="320" y="392" text-anchor="middle" font-size="12">current</text><rect class="meter" x="360" y="382" width="200" height="12" rx="6"/><rect class="meterv" id="tmv" x="360" y="382" width="0" height="12" rx="6"/>
            <text class="big" id="tst" x="180" y="394" text-anchor="middle" font-size="18"></text></svg>`);
          const svg = api.stage.querySelector('svg');
          const draw = () => {
            const on = st.vg > VT, k = on ? Math.min(1, ((st.vg - VT) / (1 - VT)) ** 2 * 1.0 + 0.15) : 0;
            svg.querySelector('#tch').setAttribute('height', on ? 6 + 18 * k : 0);
            svg.querySelector('#tch').style.opacity = on ? 0.25 + 0.5 * k : 0;
            const g = svg.querySelector('#tel'); g.setAttribute('opacity', on ? 1 : 0);
            g.querySelectorAll('circle').forEach(c => c.style.animationDuration = on ? (2.6 - 1.9 * k).toFixed(2) + 's' : '0s');
            let p = ''; const n = Math.round(st.vg * 8); for (let i = 0; i < n; i++) p += `<text class="plus" x="${238 + i * 22}" y="136" font-size="16">+</text>`;
            svg.querySelector('#tplus').innerHTML = p;
            svg.querySelector('#tvg').textContent = 'gate = ' + st.vg.toFixed(2) + ' V';
            ['#tw1', '#tw2'].forEach(s => svg.querySelector(s).setAttribute('class', 'wire' + (on ? ' live' : '')));
            svg.querySelector('#tgl').setAttribute('class', 'glow' + (on ? ' on' : '')); svg.querySelector('#tgl').style.opacity = on ? 0.3 + 0.7 * k : 0;
            svg.querySelector('#tlp').setAttribute('class', 'lamp' + (on ? ' on' : ''));
            svg.querySelector('#tmv').setAttribute('width', 200 * k);
            svg.querySelector('#tst').textContent = on ? 'ON: channel open' : 'OFF: no channel';
          };
          let was = st.vg > VT;
          const o = api.overlay(`<span class="slider">gate voltage <input type="range" min="0" max="100" value="${st.vg * 100}" id="tr-vg" style="width:220px"><b>${st.vg.toFixed(2)} V</b></span><button class="sbtn" id="tr-0">0 V</button><button class="sbtn pri" id="tr-1">1 V</button>`, 'bottom');
          const inp = o.querySelector('#tr-vg');
          const set = v => { st.vg = v; inp.value = v * 100; inp.nextElementSibling.textContent = v.toFixed(2) + ' V'; draw(); api.refresh(); const now = v > VT; if (now && !was) api.toast('Channel formed: current flows!'); was = now; };
          inp.oninput = () => set(+inp.value / 100);
          o.querySelector('#tr-0').onclick = () => set(0);
          o.querySelector('#tr-1').onclick = () => set(1);
          draw();
        },
        code: st => ({ title: 'The switch rule', lines: ['<span class="k">if</span> V_gate > V_threshold:   <span class="c">// 0.35 V here</span>', '    channel = on        <span class="c">// source ↔ drain conduct</span>', '<span class="k">else</span>:', '    channel = off       <span class="c">// almost no current</span>', '', `<span class="c">// V_gate = ${st.vg.toFixed(2)} V</span>`], hl: st.vg > 0.35 ? [0, 1] : [2, 3] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Gate voltage', v: st.vg.toFixed(2) + ' V' }, { k: 'Channel', v: st.vg > 0.35 ? 'open' : 'closed', hl: st.vg > 0.35 }, { k: 'As a bit', v: st.vg > 0.35 ? 1 : 0, hl: st.vg > 0.35 }], foot: 'MOSFET = <b>M</b>etal-<b>O</b>xide-<b>S</b>emiconductor <b>F</b>ield-<b>E</b>ffect <b>T</b>ransistor: the name lists its layers, top to bottom.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'n-type and p-type', tag: 'Concept',
        body: `<p>Silicon is "doped" with a pinch of other atoms. Phosphorus adds spare electrons: <b>n-type</b>. Boron leaves gaps called holes: <b>p-type</b>.</p>
               <p>That gives two flavours of transistor that are <b>opposites</b>. An <b>nMOS</b> switch closes when its gate is 1. A <b>pMOS</b> switch (drawn with a little bubble) closes when its gate is 0. Flip the gate.</p>`,
        note: ['How small a pinch?', 'Doping ranges from about one impurity atom per thousand silicon atoms down to one per hundred million. A tiny pinch changes everything.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const n = st.g === 1, p = st.g === 0;
            let h = defs;
            h += inBtn(80, 210, st.g, 'g', 'gate');
            h += `<path class="wire ${st.g ? 'live' : ''}" d="M114 210 H180 M180 120 V300 M180 120 H218 M180 300 H218"/>`;
            [[120, 'n', n, 'nMOS'], [300, 'p', p, 'pMOS']].forEach(([y, t, on, name]) => {
              h += tsw(270, y, on, t);
              h += `<path class="wire ${on ? 'live' : ''}" d="M280 ${y - 34} V${y - 64} H520 V${y - 22}"/><path class="wire ${on ? 'live' : ''}" d="M280 ${y + 34} V${y + 64} H420"/>`;
              h += `<text x="420" y="${y + 69}" font-size="13">⏚</text>` + lamp(520, y, on);
              h += `<text x="360" y="${y - 72}" font-size="13" text-anchor="middle">${name}</text><text class="sub" x="360" y="${y + 6}" font-size="12" text-anchor="middle">${on ? 'closed: ON' : 'open: OFF'}</text>`;
            });
            paint(api, `<svg class="scene transistors-svg" viewBox="0 0 640 420">${h}</svg>`);
          };
          onClick(api, id => { if (id === 'g') { st.g ^= 1; draw(); api.refresh(); } });
          const o = api.overlay(`<button class="sbtn pri" id="tr-g">Flip the gate</button>`, 'bottom');
          o.querySelector('#tr-g').onclick = () => { st.g ^= 1; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Two opposite switches', lines: ['nMOS.closed = (gate == <span class="n">1</span>)', 'pMOS.closed = (gate == <span class="n">0</span>)', '', `<span class="c">// gate = ${st.g}: ${st.g ? 'nMOS on, pMOS off' : 'pMOS on, nMOS off'}</span>`], hl: [st.g ? 0 : 1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Gate', v: st.g, hl: true }, { k: 'nMOS', sub: 'n-type channel', v: st.g ? 'ON' : 'off' }, { k: 'pMOS', sub: 'p-type channel', v: st.g ? 'off' : 'ON' }] }),
      },
      // 5 ─────────────────────────────
      {
        title: 'The CMOS inverter', tag: 'Big idea',
        body: `<p>Stack the two flavours: a <b>pMOS</b> to the supply on top, an <b>nMOS</b> to ground below, both gates tied to one input. Exactly one is ever on.</p>
               <p>Input 0: the top switch connects the output to power, so out = <b>1</b>. Input 1: the bottom switch drains it to ground, so out = <b>0</b>. Two transistors make a <b>NOT</b> gate.</p>`,
        note: ['Why CMOS won', 'Since one switch is always open, no current flows straight from power to ground while it sits still. That low idle power is why <b>CMOS</b> (complementary MOS) is in nearly every chip since the 1980s.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const i = st.inv, out = 1 - i;
            let h = defs;
            h += `<line class="rail" x1="200" y1="40" x2="460" y2="40"/><text x="470" y="45" font-size="13">VDD (1)</text>`;
            h += `<line class="rail" x1="200" y1="380" x2="460" y2="380"/><text x="470" y="385" font-size="13">GND (0)</text>`;
            h += inBtn(80, 210, i, 'in', 'input');
            h += `<path class="wire ${i ? 'live' : ''}" d="M114 210 H180 V125 H218 M180 210 V295 H218"/>`;
            h += `<path class="wire ${!i ? 'live' : ''}" d="M290 40 V91"/>`;
            h += tsw(280, 125, !i, 'p') + tsw(280, 295, !!i, 'n');
            h += `<path class="wire ${!i ? 'live' : i ? 'gnd' : ''}" d="M290 159 V210 V261 M290 210 H470"/>`;
            h += `<path class="wire ${i ? 'gnd' : ''}" d="M290 329 V380"/>`;
            h += lamp(500, 210, out) + `<text x="500" y="262" text-anchor="middle" font-size="14">out = ${out}</text>`;
            h += `<text class="sub" x="360" y="120" font-size="12">${!i ? 'pMOS ON: pulls up' : 'pMOS off'}</text><text class="sub" x="360" y="300" font-size="12">${i ? 'nMOS ON: pulls down' : 'nMOS off'}</text>`;
            paint(api, `<svg class="scene transistors-svg" viewBox="0 0 640 420">${h}</svg>`);
          };
          onClick(api, id => { if (id === 'in') { st.inv ^= 1; draw(); api.refresh(); } });
          const o = api.overlay(`<button class="sbtn pri" id="tr-i">Flip the input</button>`, 'bottom');
          o.querySelector('#tr-i').onclick = () => { st.inv ^= 1; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'NOT gate, from two transistors', lines: ['<span class="c">// in │ pMOS │ nMOS │ out</span>', '<span class="c">// ───┼──────┼──────┼────</span>', '    <span class="n">0</span>  │  ON  │ off  │  <span class="n">1</span>', '    <span class="n">1</span>  │ off  │  ON  │  <span class="n">0</span>', '', '<span class="c">// Verilog says the same thing:</span>', '<span class="k">assign</span> out = ~in;'], hl: [2 + st.inv] }),
        panel: st => ({ title: 'Truth table (live)', rows: [0, 1].map(i => ({ k: 'in = ' + i, v: 'out = ' + (1 - i), hl: st.inv === i })), foot: 'Next lesson builds every other gate the same way: AND, OR, XOR and friends.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Billions of them', tag: 'Play',
        body: `<p>In 1965 Gordon Moore noticed the number of transistors on a chip was doubling at a steady pace. In 1975 he settled on <b>every two years</b>. This "<b>Moore's law</b>" is an observation, not a law of physics, yet it held for 50 years.</p>
               <p>Drag through time, or press play.</p>`,
        note: ['How small?', 'The 4004 was built with 10 µm features. Today\'s "3 nm" chips have real features a few tens of nanometres wide; a human hair is about <b>80,000 nm</b> across.'],
        scene(api) {
          const st = api.st; let timer = null;
          const X = y => 80 + (y - 1970) / 56 * 520, Y = n => 330 - (Math.log10(n) - 3) / 9 * 250;
          const draw = () => {
            let h = '';
            for (let e = 3; e <= 12; e++) h += `<line class="grid" x1="80" y1="${Y(10 ** e)}" x2="600" y2="${Y(10 ** e)}"/>` + (e % 3 === 0 ? `<text class="sub" x="72" y="${Y(10 ** e) + 4}" text-anchor="end" font-size="11">${['1K', '1M', '1B', '1T'][e / 3 - 1]}</text>` : '');
            for (let y = 1970; y <= 2020; y += 10) h += `<text class="sub" x="${X(y)}" y="352" text-anchor="middle" font-size="11">${y}</text>`;
            const tr = y => 2300 * 2 ** ((y - 1971) / 2);
            h += `<path class="trend" d="M${X(1971)} ${Y(tr(1971))} L${X(st.year)} ${Y(tr(st.year))}"/>`;
            let last = null;
            CHIPS.forEach(([y, n, name]) => { if (y <= st.year) { last = [y, n, name]; h += `<circle class="pt" cx="${X(y)}" cy="${Y(n)}" r="7"/>`; } });
            if (last) h += `<circle class="pt hot" cx="${X(last[0])}" cy="${Y(last[1])}" r="10"/><text x="${last[0] > 2005 ? X(last[0]) - 18 : X(last[0]) + 14}" y="${Y(last[1]) + (last[0] > 2005 ? 5 : -14)}" text-anchor="${last[0] > 2005 ? 'end' : 'start'}" font-size="13">${last[2]} (${last[0]})</text>`;
            h += `<line class="grid" x1="${X(st.year)}" y1="72" x2="${X(st.year)}" y2="330" style="stroke:var(--accent);stroke-width:2"/>`;
            h += `<text class="big" x="${Math.max(140, Math.min(530, X(st.year)))}" y="40" font-size="24" text-anchor="middle">${st.year}</text><text class="sub" x="${Math.max(140, Math.min(530, X(st.year)))}" y="62" font-size="13" text-anchor="middle">${last ? big(last[1]) + ' transistors' : ''}</text>`;
            paint(api, `<svg class="scene transistors-svg" viewBox="0 0 640 370">${h}</svg>`);
          };
          const o = api.overlay(`<span class="slider">year <input type="range" min="1971" max="2024" value="${st.year}" id="tr-y" style="width:240px"><b>${st.year}</b></span><button class="sbtn pri" id="tr-pl">▶ Play</button>`, 'bottom');
          const inp = o.querySelector('#tr-y');
          const set = y => { st.year = y; inp.value = y; inp.nextElementSibling.textContent = y; draw(); api.refresh(); };
          inp.oninput = () => set(+inp.value);
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#tr-pl').textContent = '▶ Play'; };
          o.querySelector('#tr-pl').onclick = () => { if (timer) return stop(); if (st.year >= 2024) set(1971); timer = setInterval(() => { if (st.year >= 2024) { stop(); api.toast('2,300 → 208 billion in 53 years'); return; } set(st.year + 1); }, 160); o.querySelector('#tr-pl').textContent = '⏸ Pause'; };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: "Moore's law as a formula", lines: ['<span class="c"># Python</span>', '<span class="k">def</span> transistors(year):', '    <span class="k">return</span> <span class="n">2300</span> * <span class="n">2</span> ** ((year - <span class="n">1971</span>) / <span class="n">2</span>)', '', `transistors(${st.year})`, `<span class="c"># ≈ ${big(2300 * 2 ** ((st.year - 1971) / 2))}</span>`], hl: [5] }),
        panel: st => { const real = CHIPS.filter(c => c[0] <= st.year).pop(); return { title: 'Then vs now', rows: [{ k: 'Latest chip', v: real[2] }, { k: 'Transistors', v: big(real[1]), hl: true }, { k: 'Doublings since 1971', v: ((st.year - 1971) / 2).toFixed(1) }], foot: 'Smaller transistors switch faster and use less energy, which is why your phone outruns a 1990s supercomputer.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Printing a chip', tag: 'Deep dive',
        body: `<p>Nobody places billions of transistors one by one. They are <b>printed</b> with light, like developing a photograph, in a process called <b>photolithography</b>.</p>
               <p>Step through one round. A real chip repeats this, with deposits and implants in between, for <b>dozens of layers</b>.</p>`,
        note: ['Extreme light', 'The finest layers use <b>extreme ultraviolet</b> light with a wavelength of 13.5 nm. Only one company, ASML in the Netherlands, makes those machines.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const k = st.litho; Iso.reset(40);
            let s = Iso.box(0, 0, 0, 8, 3, 0.9, { cls: 'plain', extra: Iso.textL(4, 3, 0.45, 'SILICON', '', 13) });
            MASK.forEach((open, i) => {
              const oxide = k >= 1 && !(k >= 5 && open), resist = k >= 2 && k < 6 && !(k >= 4 && open) || (k === 6 && false);
              if (oxide) s += `<g style="--tint:var(--ink3)">` + Iso.box(i, 0, 0.9, 1, 3, 0.3, { cls: 'tint' + (k === 1 || k === 5 ? ' pop' : '') }) + '</g>';
              if (resist) s += `<g style="--tint:${k === 3 && open ? '#9b6bff' : '#e86fa8'}">` + Iso.box(i, 0, 1.2, 1, 3, 0.3, { cls: 'tint' + (k === 2 ? ' pop' : '') }) + '</g>';
            });
            if (k === 3) {
              MASK.forEach((open, i) => { if (open) s += Iso.line([[i + 0.5, 1.5, 4.6], [i + 0.5, 1.5, 1.6]], 'transistors-uv'); });
              MASK.forEach((open, i) => { if (!open) s += Iso.box(i, 0.3, 3.2, 1, 2.4, 0.2, { cls: 'plain' }); });
              s += Iso.pill(-0.8, 1.5, 3.3, 'mask', 'soft');
              s += Iso.pill(4, 1.5, 4.9, 'UV light', 'acc', 20);
            }
            s += k === 3 ? Iso.pill(8, 0, 1.5, (k + 1) + '. ' + LITHO[k][0], 'on', 110) : Iso.pill(4, 1.5, 1.6, (k + 1) + '. ' + LITHO[k][0], 'on', 90);
            paint(api, Iso.svg(s, 40, 560, 420));
          };
          const go = d => { st.litho = (st.litho + d + LITHO.length) % LITHO.length; draw(); api.refresh(); if (st.litho === 6) api.toast('One layer patterned. Now repeat for dozens more!'); };
          const o = api.overlay(`<button class="sbtn" id="tr-lb">◀</button><button class="sbtn pri" id="tr-ln">Next step ▶</button><button class="sbtn" id="tr-la">▶▶ Auto</button>`, 'bottom');
          o.querySelector('#tr-lb').onclick = () => go(-1);
          o.querySelector('#tr-ln').onclick = () => go(1);
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#tr-la').textContent = '▶▶ Auto'; };
          o.querySelector('#tr-la').onclick = () => { if (timer) return stop(); timer = setInterval(() => go(1), 1300); o.querySelector('#tr-la').textContent = '⏸ Stop'; };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'One lithography round', lines: LITHO.map((l, i) => `<span class="n">${i + 1}</span>. ${l[0]}`), hl: [st.litho] }),
        panel: st => ({ title: LITHO[st.litho][0], rows: [{ k: 'Step', v: (st.litho + 1) + ' / ' + LITHO.length, hl: true }, { k: 'Wafer', v: '300 mm' }, { k: 'Chips per wafer', sub: 'varies with size', v: 'hundreds' }], foot: LITHO[st.litho][1] + ' The whole factory is a <b>cleanroom</b>: one speck of dust can ruin a chip.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A transistor is a switch flipped by voltage instead of a finger, and billions of them are printed with light. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which terminal of a MOSFET turns it on and off?', o: ['Source', 'Drain', 'Gate', 'Substrate'], a: 2, why: 'A voltage on the gate creates the channel between source and drain.' },
          { q: 'In a CMOS inverter, the input is 1. What is the output?', o: ['1', '0', 'Half-way', 'It flickers'], a: 1, why: 'The nMOS turns on and connects the output to ground.' },
          { q: 'Where and when was the first transistor demonstrated?', o: ['Intel, 1971', 'Bell Labs, 1947', 'IBM, 1960', 'Harvard, 1944'], a: 1, why: 'Bardeen and Brattain at Bell Labs, December 1947.' },
        ],
        scene(api) {
          Iso.reset(34); let s = Iso.box(-1, -1, -0.4, 8, 8, 0.4, { cls: 'board' });
          const pins = [];
          for (let i = 0; i < 6; i++) { pins.push([0.6 + i * 0.85, -0.5, 0.35, 0.5]); pins.push([-0.5, 0.6 + i * 0.85, 0.5, 0.35]); pins.push([0.6 + i * 0.85, 5.9, 0.35, 0.5]); pins.push([5.9, 0.6 + i * 0.85, 0.5, 0.35]); }
          const back = pins.filter(p => p[0] < 0 || p[1] < 0), front = pins.filter(p => p[0] > 5 || p[1] > 5);
          back.forEach(p => s += Iso.box(p[0], p[1], 0, p[2], p[3], 0.25, { cls: 'on' }));
          s += Iso.box(0, 0, 0, 5.9, 5.9, 0.7, { cls: 'plain', extra: Iso.textT(2.95, 2.95, 0.7, 'CPU', 'dark big', 30) });
          front.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(p => s += Iso.box(p[0], p[1], 0, p[2], p[3], 0.25, { cls: 'on' }));
          s += Iso.pill(0, 0, 0.7, 'billions of switches inside', 'acc', 60);
          paint(api, Iso.svg(s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Relay → tube → transistor', v: '1947' }, { k: 'MOSFET', sub: 'gate opens a channel', v: 'G · S · D' }, { k: 'nMOS / pMOS', sub: 'opposite switches', v: '1 / 0' }, { k: 'CMOS inverter', sub: 'NOT from 2 transistors', v: 'out = ¬in' }, { k: "Moore's law", sub: 'doubling every ~2 years', v: '×2' }],
          foot: 'Next up: wiring transistors into <b>logic gates</b>: AND, OR, XOR and the mighty NAND.' }),
      },
    ],
  });
  // keep spaces between highlighted tokens: each code line becomes a single flex item
  Course.lessons['transistors'].steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } });
})();
