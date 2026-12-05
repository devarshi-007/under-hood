// Lesson · Designing Hardware: Verilog & FPGAs
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .hd-t{fill:var(--ink);font:600 12px var(--sans)} svg .hd-b{fill:var(--ink);font:800 14px var(--sans)} svg .hd-h{fill:var(--ink);font:800 22px var(--mono)}
    svg .hd-s{fill:var(--ink2);font:600 11px var(--mono)} svg .hd-m{fill:var(--ink);font:700 12px var(--mono)} svg .hd-w{fill:#fff;font:800 12px var(--mono)}
    svg .hd-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .hd-card.act{stroke:var(--accent);stroke-width:2.5}
    svg .hd-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.2} svg .hd-w0{stroke:var(--ink3);stroke-width:2.5;fill:none} svg .hd-w1{stroke:var(--on);stroke-width:3;fill:none}
    svg .hd-g{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .hd-g.on{fill:var(--on-soft);stroke:var(--on)}
    svg .hd-sig{stroke:var(--accent);stroke-width:2.5;fill:none} svg .hd-gl{stroke:var(--line);stroke-width:1}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .hd-slot,svg [data-id]:hover .hd-card,svg [data-id]:hover .hd-sw{stroke:var(--accent);stroke-width:2.2}
    svg .hd-sw{stroke:var(--line);stroke-width:1.5} svg .hd-pop{animation:hdpop .35s} @keyframes hdpop{from{opacity:.3}}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const bits = (v, n) => v.toString(2).padStart(n, '0');
  const sw = (id, x, y, on, lab) => `<g data-id="${id}"><rect class="hd-sw" x="${x}" y="${y}" width="34" height="34" rx="8" style="fill:${on ? 'var(--on)' : 'var(--panel2)'}"/><text class="${on ? 'hd-w' : 'hd-m'}" x="${x + 17}" y="${y + 22}" text-anchor="middle" ${on ? 'style="fill:var(--ink)"' : ''}>${on}</text>${lab ? `<text class="hd-s" x="${x + 17}" y="${y - 6}" text-anchor="middle">${lab}</text>` : ''}</g>`;
  const lamp = (x, y, on, lab) => `<circle cx="${x}" cy="${y}" r="15" style="fill:${on ? 'var(--on)' : 'var(--panel2)'};stroke:var(--ink3);stroke-width:2"/>${on ? `<circle cx="${x}" cy="${y}" r="24" fill="var(--on)" opacity=".18"/>` : ''}<text class="hd-m" x="${x}" y="${y + 4}" text-anchor="middle">${on}</text>${lab ? `<text class="hd-s" x="${x}" y="${y + 32}" text-anchor="middle">${lab}</text>` : ''}`;
  const wire = (pts, on) => `<polyline class="${on ? 'hd-w1' : 'hd-w0'}" points="${pts.map(p => p.join(',')).join(' ')}"/>`;

  // gate shapes: (x,y) = top-left of a 60x40 body; inputs at y+10 / y+30, output at x+60,y+20
  function gate(t, x, y, on, lab) {
    const c = `hd-g ${on ? 'on' : ''}`;
    let d;
    if (t === 'AND') d = `<path class="${c}" d="M${x} ${y}H${x + 30}A20 20 0 0 1 ${x + 30} ${y + 40}H${x}Z"/>`;
    else if (t === 'OR' || t === 'XOR') d = `<path class="${c}" d="M${x} ${y}Q${x + 40} ${y} ${x + 60} ${y + 20}Q${x + 40} ${y + 40} ${x} ${y + 40}Q${x + 14} ${y + 20} ${x} ${y}Z"/>` + (t === 'XOR' ? `<path d="M${x - 8} ${y}Q${x + 6} ${y + 20} ${x - 8} ${y + 40}" stroke="var(--ink)" stroke-width="2" fill="none"/>` : '');
    else if (t === 'NOT') d = `<path class="${c}" d="M${x} ${y + 4}L${x + 44} ${y + 20}L${x} ${y + 36}Z"/><circle class="${c}" cx="${x + 50}" cy="${y + 20}" r="5"/>`;
    else if (t === 'MUX') d = `<path class="${c}" d="M${x} ${y - 10}L${x + 50} ${y + 4}V${y + 36}L${x} ${y + 50}Z"/><text class="hd-s" x="${x + 6}" y="${y + 14}">0</text><text class="hd-s" x="${x + 6}" y="${y + 34}">1</text>`;
    else if (t === 'DFF') d = `<rect class="${c}" x="${x}" y="${y - 10}" width="60" height="60" rx="4"/><path d="M${x} ${y + 34}l10 6l-10 6" stroke="var(--ink)" stroke-width="2" fill="none"/><text class="hd-s" x="${x + 8}" y="${y + 14}">D</text><text class="hd-s" x="${x + 46}" y="${y + 24}">Q</text>`;
    return d + (lab ? `<text class="hd-s" x="${x + 26}" y="${y + 62}" text-anchor="middle">${lab}</text>` : '');
  }

  // ---------- 1. adder module ----------
  function addSVG(a, b) {
    const sum = (a + b) & 15, cout = (a + b) >> 4;
    let s = `<text class="hd-s" x="20" y="24">module adder4 · click the input bits</text>`;
    s += `<rect class="hd-card act" x="190" y="50" width="300" height="270" rx="16"/><text class="hd-b" x="206" y="76">adder4</text>`;
    let carry = 0;
    for (let i = 0; i < 4; i++) {
      const y = 92 + (3 - i) * 56, ai = (a >> i) & 1, bi = (b >> i) & 1, sm = ai ^ bi ^ carry, co = (ai & bi) | (carry & (ai ^ bi));
      s += wire([[64, y + 10], [270, y + 10]], ai) + wire([[114, y + 28], [270, y + 28]], bi);
      s += sw('a' + i, 30, y, ai, i === 3 ? 'a' : '') + sw('b' + i, 80, y, bi, i === 3 ? 'b' : '') + `<text class="hd-s" x="126" y="${y + 22}">[${i}]</text>`;
      s += `<rect class="hd-slot" x="270" y="${y}" width="80" height="40" rx="8" ${co ? 'style="stroke:var(--on);stroke-width:2"' : ''}/><text class="hd-m" x="310" y="${y + 25}" text-anchor="middle">FA${i}</text>`;
      s += wire([[350, y + 20], [560, y + 20]], sm) + lamp(590, y + 20, sm, i === 3 ? '' : '');
      s += `<text class="hd-s" x="620" y="${y + 24}">sum[${i}]</text>`;
      if (i < 3) s += wire([[330, y], [330, y - 16]], co);
      else s += wire([[330, y], [330, 62], [520, 62], [520, 40], [560, 40]], co);
      carry = co;
    }
    s += lamp(590, 40, cout) + `<text class="hd-s" x="620" y="44">cout</text>`;
    s += `<text class="hd-h" x="340" y="356" text-anchor="middle">${a} + ${b} = ${a + b}</text><text class="hd-s" x="340" y="378" text-anchor="middle">${bits(a, 4)} + ${bits(b, 4)} = ${cout}${bits(sum, 4)}</text>`;
    return SVG(680, 392, s);
  }

  // ---------- 2. counter waveform ----------
  const HIST = 32;
  const ctr0 = () => ({ rst: 0, en: 1, cnt: 0, clk: 0, h: [{ clk: 0, rst: 0, en: 1, cnt: 0 }], last: null });
  function half(c) { // advance half a clock period
    c.clk ^= 1;
    if (c.clk === 1) { c.last = c.rst ? 'rst' : c.en ? 'en' : 'hold'; if (c.rst) c.cnt = 0; else if (c.en) c.cnt = (c.cnt + 1) & 15; }
    c.h.push({ clk: c.clk, rst: c.rst, en: c.en, cnt: c.cnt }); if (c.h.length > HIST) c.h.shift();
  }
  function waveSVG(c) {
    const x0 = 100, dx = 17.5, lanes = [['clk', 'clk'], ['rst', 'rst'], ['en', 'en'], ['cnt', 'count[3:0]']];
    let s = '';
    lanes.forEach(([k, lab], li) => {
      const y = 30 + li * 64;
      s += `<text class="hd-m" x="20" y="${y + 24}">${lab}</text><line class="hd-gl" x1="${x0}" x2="${x0 + HIST * dx}" y1="${y + 44}" y2="${y + 44}"/>`;
      if (k !== 'cnt') {
        let d = ''; c.h.forEach((p, i) => { const yy = p[k] ? y + 6 : y + 34; d += (i ? `L${x0 + i * dx} ${yy}` : `M${x0} ${yy}`) + `H${x0 + (i + 1) * dx}`; });
        s += `<path class="hd-sig" d="${d}" ${k === 'rst' ? 'style="stroke:var(--bad)"' : k === 'en' ? 'style="stroke:#4f86e8"' : ''}/>`;
      } else {
        let st = 0; for (let i = 1; i <= c.h.length; i++) { if (i === c.h.length || c.h[i].cnt !== c.h[st].cnt) { const xa = x0 + st * dx, xb = x0 + i * dx;
          s += `<path d="M${xa + 4} ${y + 6}H${xb - 4}L${xb} ${y + 20}L${xb - 4} ${y + 34}H${xa + 4}L${xa} ${y + 20}Z" style="fill:var(--accent-soft);stroke:var(--accent);stroke-width:1.5"/>`;
          if (xb - xa > 16) s += `<text class="hd-m" x="${(xa + xb) / 2}" y="${y + 25}" text-anchor="middle">${c.h[st].cnt.toString(16).toUpperCase()}</text>`; st = i; } }
      }
    });
    // rising edges markers
    c.h.forEach((p, i) => { if (i && p.clk && !c.h[i - 1].clk) s += `<line x1="${x0 + i * dx}" x2="${x0 + i * dx}" y1="26" y2="282" stroke="var(--line)" stroke-dasharray="3 4"/>`; });
    s += `<line x1="${x0 + c.h.length * dx}" x2="${x0 + c.h.length * dx}" y1="22" y2="282" stroke="var(--accent)" stroke-width="2"/><text class="hd-s" x="${x0 + c.h.length * dx}" y="18" text-anchor="middle">now</text>`;
    // LEDs
    s += `<text class="hd-s" x="20" y="316">count on 4 LEDs</text>`;
    for (let i = 0; i < 4; i++) { const on = (c.cnt >> (3 - i)) & 1; s += lamp(150 + i * 50, 312, on); }
    s += `<text class="hd-h" x="380" y="320">= ${c.cnt}</text><text class="hd-t" x="460" y="318">${c.last === 'rst' ? 'reset held: count forced to 0' : c.last === 'hold' ? 'en = 0: count holds' : c.last === 'en' ? 'rising edge: count + 1' : 'tick the clock'}</text>`;
    return SVG(680, 350, s);
  }

  // ---------- 3. synthesis ----------
  const SN = {
    ha: { name: 'half adder', ins: ['a', 'b'], v: ['assign s = a ^ b;', 'assign c = a & b;'] },
    mux: { name: '2:1 mux', ins: ['a', 'b', 'sel'], v: ['assign y = sel ? b : a;'] },
    reg: { name: 'register + enable', ins: ['d', 'en'], v: ['always @(posedge clk)', '    if (en) q <= d;'] },
  };
  function synSVG(sy) {
    const I = sy.in, sn = SN[sy.k]; let s = `<text class="hd-s" x="20" y="24">NETLIST · ${sn.name} · click inputs to drive it</text>`;
    sn.ins.forEach((n, i) => s += sw('i' + n, 30, 60 + i * 90, I[n], n));
    if (sy.k === 'ha') {
      const a = I.a, b = I.b, x = a ^ b, c = a & b;
      s += wire([[64, 76], [140, 76], [140, 100], [250, 100]], a) + wire([[140, 76], [140, 220], [250, 220]], a);
      s += wire([[64, 166], [200, 166], [200, 120], [250, 120]], b) + wire([[200, 166], [200, 240], [250, 240]], b);
      s += gate('XOR', 250, 90, x, 'g1: $_XOR_') + gate('AND', 250, 210, c, 'g2: $_AND_');
      s += wire([[310, 110], [540, 110]], x) + lamp(570, 110, x, 's (sum)') + wire([[310, 230], [540, 230]], c) + lamp(570, 230, c, 'c (carry)');
    } else if (sy.k === 'mux') {
      const a = I.a, b = I.b, sl = I.sel, ns = sl ^ 1, t1 = a & ns, t2 = b & sl, y = t1 | t2;
      s += wire([[64, 256], [120, 256]], sl) + gate('NOT', 120, 236, ns, '$_NOT_') + wire([[175, 256], [210, 256], [210, 120], [250, 120]], ns);
      s += wire([[64, 256], [100, 256], [100, 300], [230, 300], [230, 240], [250, 240]], sl);
      s += wire([[64, 76], [250, 76], [250, 100]], a) + wire([[64, 166], [160, 166], [160, 220], [250, 220]], b);
      s += gate('AND', 250, 90, t1, '$_AND_') + gate('AND', 250, 210, t2, '$_AND_');
      s += wire([[310, 110], [370, 110], [370, 150], [400, 150]], t1) + wire([[310, 230], [370, 230], [370, 170], [400, 170]], t2) + gate('OR', 400, 140, y, '$_OR_');
      s += wire([[460, 160], [540, 160]], y) + lamp(570, 160, y, 'y');
      s += `<text class="hd-s" x="250" y="330">y = (a & ~sel) | (b & sel). A real tool may just use one $_MUX_ cell.</text>`;
    } else {
      const d = I.d, en = I.en, m = en ? d : sy.q;
      s += wire([[64, 76], [200, 76], [200, 150], [250, 150]], d) + wire([[64, 166], [180, 166], [180, 230], [275, 230], [275, 164]], en);
      s += wire([[480, 144], [520, 144], [520, 260], [220, 260], [220, 130], [250, 130]], sy.q);
      s += gate('MUX', 250, 120, m, '$_MUX_') + wire([[300, 140], [380, 140]], m) + gate('DFF', 380, 120, sy.q, '$_DFF_P_');
      s += wire([[440, 144], [540, 144]], sy.q) + lamp(570, 144, sy.q, 'q');
      s += `<text class="hd-s" x="250" y="300">clk ▲ → q takes the mux output · feedback keeps q when en = 0</text>`;
    }
    return SVG(680, 350, s);
  }

  // ---------- 4. LUT ----------
  const PRE = { AND: 0x8000, OR: 0xFFFE, XOR: 0x6996, '≥3 of 4': 0xE880, 'c ? b : a': (() => { let v = 0; for (let i = 0; i < 16; i++) { const a = i & 1, b = (i >> 1) & 1, c = (i >> 2) & 1; if (c ? b : a) v |= 1 << i; } return v; })(), zero: 0 };
  const lutName = v => Object.keys(PRE).find(k => PRE[k] === v) || (v === 0xFFFF ? 'always 1' : v === 0x5555 ? 'NOT a' : v === 0xAAAA ? 'just a' : v === 0x6666 ? 'a XOR b' : v === 0x8888 ? 'a AND b' : v === 0x7FFF ? 'NAND' : v === 0x0001 ? 'NOR' : 'custom function');
  function lutSVG(L) {
    const idx = L.in[0] | L.in[1] << 1 | L.in[2] << 2 | L.in[3] << 3, out = (L.v >> idx) & 1;
    let s = `<text class="hd-s" x="20" y="22">4-INPUT LUT · 16 memory bits = one truth table · click a bit to program it</text>`;
    s += `<text class="hd-s" x="40" y="44">d c b a</text><text class="hd-s" x="122" y="44">bit</text>`;
    for (let i = 0; i < 16; i++) { const y = 50 + i * 20, sel = i === idx, b = (L.v >> i) & 1;
      if (sel) s += `<rect x="30" y="${y - 1}" width="146" height="20" rx="4" style="fill:var(--accent-soft)"/>`;
      s += `<text class="hd-m" x="40" y="${y + 14}" ${sel ? 'style="fill:var(--accent)"' : 'opacity=".75"'}>${bits(i, 4).split('').join(' ')}</text>`;
      s += `<g data-id="L${i}"><rect class="hd-slot" x="118" y="${y + 1}" width="34" height="17" rx="4" style="fill:${b ? 'var(--on)' : 'var(--panel2)'}"/><text class="hd-m" x="135" y="${y + 14}" text-anchor="middle">${b}</text></g>`;
      s += `<line x1="152" x2="250" y1="${y + 9}" y2="${y + 9}" stroke="${sel ? 'var(--accent)' : 'var(--line)'}" stroke-width="${sel ? 2.5 : 1}"/>`;
    }
    // mux pyramid
    s += `<path d="M250 50L330 120V300L250 370Z" style="fill:var(--face-l)"/><text class="hd-w" x="290" y="206" text-anchor="middle">16:1</text><text class="hd-w" x="290" y="222" text-anchor="middle">MUX</text>`;
    s += wire([[330, 210], [470, 210]], out) + lamp(500, 210, out, 'out');
    // select inputs
    ['a', 'b', 'c', 'd'].forEach((n, i) => { const x = 360 + i * 70; s += sw('s' + i, x, 300, L.in[i], n) + `<line x1="${x + 17}" x2="${x + 17}" y1="300" y2="286" stroke="${L.in[i] ? 'var(--on)' : 'var(--ink3)'}" stroke-width="2.5"/>`; });
    s += `<path d="M377 286H587" stroke="var(--ink3)" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/><path d="M377 286H330" stroke="var(--ink3)" stroke-width="1.5" fill="none"/><text class="hd-s" x="460" y="278" text-anchor="middle">select lines</text>`;
    s += `<text class="hd-b" x="360" y="80">acts as: ${lutName(L.v)}</text><text class="hd-m" x="360" y="104">INIT = 16'h${L.v.toString(16).toUpperCase().padStart(4, '0')}</text>`;
    s += `<text class="hd-t" x="360" y="140">inputs d c b a = ${L.in.slice().reverse().join('')} → row ${idx}</text><text class="hd-t" x="360" y="160">so the output is bit ${idx} = ${out}</text>`;
    return SVG(680, 390, s);
  }

  // ---------- 5. routing ----------
  const GC = 5, GR = 4, CAP = 2, NETC = ['#e0663e', '#4f86e8', '#16a394', '#d1497a', '#9b6ad6', '#e0a21c'];
  const rt0 = () => ({ nets: [], use: {}, pick: -1, fail: false });
  const sbx = i => 60 + i * 120, sby = j => 30 + j * 86;
  const ekey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  function route(r, src, dst) {
    const [sc, sr] = [src % GC, Math.floor(src / GC)], [dc, dr] = [dst % GC, Math.floor(dst / GC)];
    const start = `${sc + 1},${sr + 1}`, goal = `${dc},${dr}`; // out at bottom-right corner, in at top-left corner
    const prev = { [start]: null }, q = [start];
    while (q.length) { const cur = q.shift(); if (cur === goal) break; const [i, j] = cur.split(',').map(Number);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const ni = i + di, nj = j + dj, nk = `${ni},${nj}`; if (ni < 0 || nj < 0 || ni > GC || nj > GR || nk in prev) return; if ((r.use[ekey(cur, nk)] || 0) >= CAP) return; prev[nk] = cur; q.push(nk); }); }
    if (!(goal in prev)) return null;
    const path = []; let c = goal; while (c) { path.unshift(c); c = prev[c]; }
    const segs = []; for (let k = 1; k < path.length; k++) { const e = ekey(path[k - 1], path[k]); const tr = r.use[e] || 0; r.use[e] = tr + 1; segs.push([path[k - 1], path[k], tr]); }
    return { src, dst, path, segs, col: NETC[r.nets.length % NETC.length] };
  }
  function rtSVG(r) {
    let s = '';
    const P = k => { const [i, j] = k.split(',').map(Number); return [sbx(i), sby(j)]; };
    // channels
    for (let i = 0; i <= GC; i++) for (let j = 0; j <= GR; j++) { if (i < GC) s += `<line x1="${sbx(i)}" x2="${sbx(i + 1)}" y1="${sby(j)}" y2="${sby(j)}" stroke="var(--line)" stroke-width="10" stroke-linecap="round"/>`; if (j < GR) s += `<line x1="${sbx(i)}" x2="${sbx(i)}" y1="${sby(j)}" y2="${sby(j + 1)}" stroke="var(--line)" stroke-width="10" stroke-linecap="round"/>`; }
    // CLBs
    for (let j = 0; j < GR; j++) for (let i = 0; i < GC; i++) { const id = j * GC + i, x = sbx(i) + 22, y = sby(j) + 16, pk = r.pick === id, used = r.nets.some(n => n.src === id || n.dst === id);
      s += `<g data-id="c${id}"><rect class="hd-card ${pk ? 'act' : ''}" x="${x}" y="${y}" width="76" height="54" rx="8" ${used && !pk ? 'style="stroke:var(--ink3)"' : ''}/><rect x="${x + 8}" y="${y + 10}" width="28" height="22" rx="3" class="hd-slot"/><text class="hd-s" x="${x + 22}" y="${y + 25}" text-anchor="middle">LUT</text><rect x="${x + 42}" y="${y + 10}" width="26" height="22" rx="3" class="hd-slot"/><text class="hd-s" x="${x + 55}" y="${y + 25}" text-anchor="middle">FF</text><text class="hd-s" x="${x + 38}" y="${y + 47}" text-anchor="middle">CLB ${id}</text></g>`; }
    // nets
    r.nets.forEach(n => {
      n.segs.forEach(([a, b, tr]) => { const [x1, y1] = P(a), [x2, y2] = P(b), off = (tr - 0.5) * 6, hz = y1 === y2;
        s += `<line x1="${x1 + (hz ? 0 : off)}" y1="${y1 + (hz ? off : 0)}" x2="${x2 + (hz ? 0 : off)}" y2="${y2 + (hz ? off : 0)}" stroke="${n.col}" stroke-width="3.5" stroke-linecap="round"/>`; });
      const [sxp, syp] = P(n.path[0]), [dxp, dyp] = P(n.path[n.path.length - 1]);
      s += `<line x1="${sxp - 22}" y1="${syp - 16}" x2="${sxp}" y2="${syp}" stroke="${n.col}" stroke-width="3"/><line x1="${dxp}" y1="${dyp}" x2="${dxp + 22}" y2="${dyp + 16}" stroke="${n.col}" stroke-width="3"/>`;
      n.path.slice(1, -1).forEach(k => { const [x, y] = P(k); s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${n.col}"/>`; });
    });
    for (let i = 0; i <= GC; i++) for (let j = 0; j <= GR; j++) s += `<rect x="${sbx(i) - 4}" y="${sby(j) - 4}" width="8" height="8" rx="2" fill="none" stroke="var(--ink3)" stroke-width="1"/>`;
    const sws = r.nets.reduce((a, n) => a + n.path.length - 2, 0);
    s += `<text class="hd-b" x="340" y="402" text-anchor="middle">${r.pick >= 0 ? `CLB ${r.pick} picked: now click where its output should go` : r.fail ? 'No free track left! Congestion: real tools rip up nets and try again.' : r.nets.length ? `${r.nets.length} net${r.nets.length > 1 ? 's' : ''} routed through ${sws} switch boxes` : 'Click a CLB (source), then another (destination).'}</text>`;
    return SVG(680, 420, s);
  }

  // ---------- 6. ASIC flow ----------
  const FLOW = [
    ['RTL', 'Write the design in Verilog/SystemVerilog or VHDL.', 'weeks–years'],
    ['Verify', 'Simulate billions of cycles against tests; often more engineers verify than design.', 'most of the effort'],
    ['Synthesis', 'Turn RTL into a netlist of standard cells from the foundry\'s library.', 'hours'],
    ['Place', 'Floorplan the die, then place millions of cells so connected ones sit close.', 'hours–days'],
    ['Route', 'Build the clock tree and draw metal wires on a dozen-plus layers.', 'hours–days'],
    ['Sign-off', 'Check timing at every corner, design rules (DRC) and that layout matches netlist (LVS).', 'weeks'],
    ['Tape-out', 'Send the final GDSII layout to the foundry; masks are made and wafers start.', '~3 months to chips'],
  ];
  function flowSVG(k, fp) {
    let s = '';
    const steps = fp ? [['RTL', 0], ['Synthesis', 2], ['Place', 3], ['Route', 4], ['Bitstream', -1]] : FLOW.map((f, i) => [f[0], i]);
    const w = 640 / steps.length;
    steps.forEach(([n, fi], i) => { const x = 20 + i * w, cur = i === k;
      s += `<g data-id="f${i}"><path d="M${x} 20H${x + w - 14}L${x + w - 2} 44L${x + w - 14} 68H${x}L${x + 12} 44Z" style="fill:${cur ? 'var(--accent)' : i < k ? 'var(--accent-soft)' : 'var(--panel2)'};stroke:${cur ? 'var(--accent)' : 'var(--line)'}"/><text class="${cur ? 'hd-w' : 'hd-m'}" x="${x + w / 2}" y="48" text-anchor="middle" style="font-size:${w < 100 ? 10.5 : 12}px">${n}</text></g>`; });
    const name = steps[k][0], fi = steps[k][1];
    // illustration
    const ix = 40, iy = 96;
    s += `<rect class="hd-card" x="20" y="86" width="640" height="220" rx="14"/>`;
    if (name === 'RTL') ['module cpu(input clk, ...);', '  always @(posedge clk)', '    pc <= pc + 4;', '  ...', 'endmodule'].forEach((l, i) => s += `<text class="hd-m" x="${ix + 10}" y="${iy + 30 + i * 22}">${l}</text>`);
    else if (name === 'Verify') { for (let L = 0; L < 4; L++) { let d = ''; for (let i = 0; i < 28; i++) { const v = (L === 0 ? i % 2 : ((i * (L + 3)) >> 2) % 2); d += `${i ? 'L' : 'M'}${ix + 20 + i * 20} ${iy + 30 + L * 44 + (v ? 0 : 24)}H${ix + 40 + i * 20}`; } s += `<path d="${d}" class="hd-sig"/>`; } s += `<text class="hd-b" x="560" y="${iy + 200}" style="fill:var(--accent)">✓ 12,408 tests pass</text>`; }
    else if (name === 'Synthesis') { const T = ['AND', 'OR', 'XOR', 'NOT', 'AND', 'OR', 'DFF', 'AND']; T.forEach((t, i) => s += gate(t, ix + 30 + (i % 4) * 140, iy + 30 + Math.floor(i / 4) * 90, (i * 3) % 2)); }
    else if (name === 'Place' || name === 'Route') { for (let r = 0; r < 7; r++) for (let c = 0; c < 22; c++) { const w2 = 14 + ((r * 7 + c * 3) % 3) * 6; s += `<rect x="${ix + 10 + c * 26}" y="${iy + 16 + r * 26}" width="${Math.min(w2, 22)}" height="18" rx="2" style="fill:${(r + c) % 5 ? 'var(--accent-soft)' : 'var(--on-soft)'};stroke:var(--line)"/>`; }
      if (name === 'Route') for (let k2 = 0; k2 < 14; k2++) { const y = iy + 13 + (k2 % 7) * 26 + 22, x1 = ix + 10 + ((k2 * 5) % 18) * 26, x2 = Math.min(640, x1 + 60 + (k2 % 4) * 40); s += `<path d="M${x1} ${y}H${x2}V${Math.max(iy + 14, y - 26 * (1 + k2 % 2))}" stroke="${k2 % 2 ? '#4f86e8' : '#d1497a'}" stroke-width="2.5" fill="none"/>`; } }
    else if (name === 'Sign-off') [['Timing (STA)', 'all paths meet 3.2 GHz'], ['DRC', '0 rule violations'], ['LVS', 'layout = netlist'], ['Power / IR drop', 'within budget']].forEach(([a, b], i) => s += `<text class="hd-b" x="${ix + 20}" y="${iy + 40 + i * 40}" style="fill:var(--accent)">✓ ${a}</text><text class="hd-t" x="${ix + 220}" y="${iy + 40 + i * 40}">${b}</text>`);
    else if (name === 'Tape-out') { s += `<circle cx="${ix + 120}" cy="${iy + 110}" r="90" style="fill:var(--panel2);stroke:var(--ink3);stroke-width:2"/>`; for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) { const x = ix + 120 + c * 19, y = iy + 110 + r * 19; if (Math.hypot(c * 19 + 8, r * 19 + 8) < 82) s += `<rect x="${x}" y="${y}" width="16" height="16" rx="2" fill="var(--accent)" opacity=".75"/>`; } s += `<text class="hd-t" x="${ix + 260}" y="${iy + 80}">GDSII → photomasks → wafers</text><text class="hd-t" x="${ix + 260}" y="${iy + 104}">(the next lesson shows how)</text>`; }
    else if (name === 'Bitstream') { s += `<rect x="${ix + 40}" y="${iy + 40}" width="160" height="120" rx="10" style="fill:var(--face-l)"/><text class="hd-w" x="${ix + 120}" y="${iy + 106}" text-anchor="middle">FPGA</text>`; for (let i = 0; i < 18; i++) s += `<text class="hd-m" x="${ix + 240 + (i % 6) * 54}" y="${iy + 60 + Math.floor(i / 6) * 30}" style="fill:var(--accent)">${((i * 37 + 11) % 256).toString(2).padStart(8, '0').slice(0, 6)}</text>`; s += `<text class="hd-t" x="${ix + 240}" y="${iy + 170}">loaded in under a second, change it anytime</text>`; }
    const desc = fi >= 0 ? FLOW[fi][1] : 'Pack the LUT contents and switch settings into a bitstream file and load it into the FPGA.';
    s += `<text class="hd-b" x="20" y="336">${name}${fi >= 0 && !fp ? ' · ' + FLOW[fi][2] : ''}</text><text class="hd-t" x="20" y="358">${desc}</text>`;
    return SVG(680, 380, s);
  }

  // ---------- 7. FPGA vs ASIC cost ----------
  const COST = { fNRE: 0.1e6, fU: 50, aNRE: 5e6, aU: 5 };
  function costSVG(vol) {
    const X = v => 70 + (Math.log10(v) - 3) / 4 * 560, Y = c => 300 - (Math.log10(c) - 5) / 4 * 260;
    const f = v => COST.fNRE + COST.fU * v, a = v => COST.aNRE + COST.aU * v, be = (COST.aNRE - COST.fNRE) / (COST.fU - COST.aU);
    let s = '';
    for (let e = 3; e <= 7; e++) s += `<line class="hd-gl" x1="${X(10 ** e)}" x2="${X(10 ** e)}" y1="40" y2="300"/><text class="hd-s" x="${X(10 ** e)}" y="318" text-anchor="middle">${['1K', '10K', '100K', '1M', '10M'][e - 3]}</text>`;
    for (let e = 5; e <= 9; e++) s += `<line class="hd-gl" x1="70" x2="630" y1="${Y(10 ** e)}" y2="${Y(10 ** e)}"/><text class="hd-s" x="62" y="${Y(10 ** e) + 4}" text-anchor="end">$${['100K', '1M', '10M', '100M', '1B'][e - 5]}</text>`;
    const line = (fn, col, lab) => { let d = ''; for (let i = 0; i <= 80; i++) { const v = 10 ** (3 + i / 20); d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(fn(v)).toFixed(1); } return `<path d="${d}" stroke="${col}" stroke-width="3" fill="none"/>`; };
    s += line(f, '#e0663e') + line(a, '#4f86e8');
    s += `<line x1="${X(be)}" x2="${X(be)}" y1="40" y2="300" stroke="var(--ink3)" stroke-dasharray="5 4"/><text class="hd-s" x="${X(be) + 6}" y="54">break-even ≈ ${Math.round(be / 1000)}K units</text>`;
    s += `<line x1="${X(vol)}" x2="${X(vol)}" y1="40" y2="300" stroke="var(--accent)" stroke-width="2"/><circle cx="${X(vol)}" cy="${Y(f(vol))}" r="6" fill="#e0663e"/><circle cx="${X(vol)}" cy="${Y(a(vol))}" r="6" fill="#4f86e8"/>`;
    s += `<text class="hd-b" x="80" y="30" style="fill:#e0663e">FPGA</text><text class="hd-s" x="126" y="30">small up-front cost, ~$50 each</text><text class="hd-b" x="380" y="30" style="fill:#4f86e8">ASIC</text><text class="hd-s" x="424" y="30">$5M masks + design, ~$5 each</text>`;
    const cheaper = f(vol) < a(vol) ? 'FPGA' : 'ASIC', fm = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(1) + 'M' : '$' + Math.round(v / 1e3) + 'K';
    s += `<text class="hd-b" x="340" y="346" text-anchor="middle">${vol.toLocaleString()} units: FPGA ${fm(f(vol))} vs ASIC ${fm(a(vol))} → ${cheaper} wins</text><text class="hd-s" x="340" y="366" text-anchor="middle">illustrative numbers · total cost = up-front (NRE) + units × unit price</text>`;
    return SVG(680, 380, s);
  }

  Course.register({
    id: 'hdl',
    state: () => ({ a: 5, b: 3, c: ctr0(), sy: { k: 'ha', in: { a: 1, b: 0, sel: 0, d: 1, en: 0 }, q: 0 }, L: { v: 0x8000, in: [1, 1, 0, 1] }, rt: rt0(), fl: { k: 0, fp: false }, vol: 20000 }),
    steps: [
      {
        title: 'Chips are written as code', tag: 'Concept',
        body: `<p>Nobody draws a billion transistors by hand. Engineers describe hardware in a <b>hardware description language (HDL)</b> like <b>Verilog</b>, and tools build the gates. Here's the <a href="#/adders">4-bit adder</a> from the Logic unit as one line of Verilog.</p>
               <p>Flip input bits. Unlike software, every line runs <b>at the same time</b>: it's wiring, not steps.</p>`,
        note: ['HDLs', 'Verilog (1984) and VHDL (1980s) are the classics; SystemVerilog adds verification features. Newer options like Chisel and Amaranth generate Verilog from Scala or Python.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(addSVG(st.a, st.b));
          onId(api, id => { const i = +id[1]; if (id[0] === 'a') st.a ^= 1 << i; else st.b ^= 1 << i; draw(); api.refresh(); if (st.a + st.b > 15) api.toast('Overflow into cout: the 5th bit.'); });
          draw();
        },
        code: st => ({ title: 'adder4.v', lines: [`${K('module')} adder4 (`, `    ${K('input')}  ${K('wire')} [${N(3)}:${N(0)}] a, b,`, `    ${K('output')} ${K('wire')} [${N(3)}:${N(0)}] sum,`, `    ${K('output')} ${K('wire')}       cout`, ');', `    ${K('assign')} {cout, sum} = a + b;`, `    ${C(`// ${bits(st.a, 4)} + ${bits(st.b, 4)} = ${(st.a + st.b) >> 4} ${bits((st.a + st.b) & 15, 4)}`)}`, K('endmodule')], hl: [5] }),
        panel: st => ({ title: 'Ports', rows: [{ k: 'a', v: `${st.a} (${bits(st.a, 4)})` }, { k: 'b', v: `${st.b} (${bits(st.b, 4)})` }, { k: 'sum', v: `${(st.a + st.b) & 15} (${bits((st.a + st.b) & 15, 4)})`, hl: true }, { k: 'cout', v: (st.a + st.b) >> 4 }], foot: 'The synthesis tool picks how to build "+": a ripple chain like this, or a faster carry-lookahead adder.' }),
      },
      {
        title: 'A counter you can clock', tag: 'Play',
        body: `<p>Real designs have state: <b>flip-flops</b> that update on the clock's rising edge (remember <a href="#/latches">the flip-flop</a>?). In Verilog that's <code>always @(posedge clk)</code> with <b>non-blocking</b> assignment <code>&lt;=</code>.</p>
               <p>Drive this counter yourself: tick the clock, hold reset, drop enable. The waveform is what a simulator shows.</p>`,
        note: ['Simulators', 'Engineers test designs in simulators like Icarus Verilog or Verilator and inspect waveforms in GTKWave, exactly like this view, long before any chip exists.'],
        scene(api) {
          const st = api.st, c = st.c; let timer = null;
          const draw = () => api.svg(waveSVG(c));
          const ov = api.overlay(`<button class="sbtn pri" data-a="tick">Tick ▲</button><button class="sbtn" data-a="auto">▶ Auto clock</button><button class="sbtn ${c.rst ? 'pri' : ''}" data-a="rst">rst = ${c.rst}</button><button class="sbtn ${c.en ? 'pri' : ''}" data-a="en">en = ${c.en}</button><button class="sbtn" data-a="clr">Clear</button>`, 'bottom');
          const ab = ov.querySelector('[data-a=auto]');
          const stopT = () => { clearInterval(timer); timer = null; ab.textContent = '▶ Auto clock'; };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'tick') { stopT(); half(c); half(c); }
            else if (a === 'auto') { if (timer) stopT(); else { timer = setInterval(() => { half(c); draw(); api.refresh(); }, 260); ab.textContent = '⏸ Stop clock'; } }
            else if (a === 'rst' || a === 'en') { c[a] ^= 1; b.textContent = `${a} = ${c[a]}`; b.classList.toggle('pri', !!c[a]); c.h[c.h.length - 1][a] = c[a]; if (a === 'rst' && c.rst) api.toast('Reset is synchronous: it bites at the next rising edge.'); }
            else { stopT(); Object.assign(c, ctr0(), { rst: c.rst, en: c.en }); c.h = [{ clk: 0, rst: c.rst, en: c.en, cnt: 0 }]; }
            draw(); api.refresh(); });
          api.onLeave(stopT); draw();
        },
        code: st => ({ title: 'counter.v', lines: [`${K('module')} counter (`, `    ${K('input')}  ${K('wire')}       clk, rst, en,`, `    ${K('output')} ${K('reg')}  [${N(3)}:${N(0)}] count`, ');', `  ${K('always')} @(${K('posedge')} clk) ${K('begin')}`, `    ${K('if')} (rst)     count <= ${N("4'd0")};`, `    ${K('else if')} (en) count <= count + ${N("4'd1")};`, `  ${K('end')}`, K('endmodule')], hl: st.c.last === 'rst' ? [5] : st.c.last === 'en' ? [6] : st.c.last === 'hold' ? [4] : [] }),
        panel: st => ({ title: 'Signals now', rows: [{ k: 'clk', v: st.c.clk }, { k: 'rst', v: st.c.rst, hl: !!st.c.rst }, { k: 'en', v: st.c.en }, { k: 'count', v: `${st.c.cnt} (0x${st.c.cnt.toString(16).toUpperCase()})`, hl: true }], foot: '4 bits wrap from 15 back to 0, just like real hardware.' }),
      },
      {
        title: 'Synthesis: code becomes gates', tag: 'Concept',
        body: `<p>A <b>synthesis</b> tool reads the Verilog and produces a <b>netlist</b>: a list of gates and flip-flops and the wires between them. Pick a snippet and drive the circuit it became.</p>
               <p>That <code>if (en)</code> didn't become a branch, it became a <b>multiplexer</b> feeding the flip-flop.</p>`,
        note: ['Try it', 'The open-source tool <b>Yosys</b> does exactly this. For a chip it maps to the foundry\'s standard cells; for an FPGA it maps to LUTs and flip-flops (next step).'],
        scene(api) {
          const st = api.st, sy = st.sy;
          const draw = () => api.svg(synSVG(sy));
          const ov = api.overlay(Object.entries(SN).map(([k, v]) => `<button class="sbtn ${sy.k === k ? 'pri' : ''}" data-k="${k}">${v.name}</button>`).join('') + `<button class="sbtn" data-a="clk" ${sy.k === 'reg' ? '' : 'style="display:none"'}>clk ▲</button>`, 'bottom');
          const cb = ov.querySelector('[data-a=clk]');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k) { sy.k = b.dataset.k; ov.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); cb.style.display = sy.k === 'reg' ? '' : 'none'; }
            else { const nq = sy.in.en ? sy.in.d : sy.q; if (nq !== sy.q) api.toast(`Rising edge: q ← ${nq}`); else if (!sy.in.en) api.toast('en = 0: the mux feeds q back to itself, so q holds.'); sy.q = nq; }
            draw(); api.refresh(); });
          onId(api, id => { const n = id.slice(1); sy.in[n] ^= 1; draw(); api.refresh(); });
          draw();
        },
        code: st => { const sn = SN[st.sy.k]; const net = { ha: ['\\$_XOR_ g1 (.A(a), .B(b), .Y(s));', '\\$_AND_ g2 (.A(a), .B(b), .Y(c));', C('// Number of cells: 2')], mux: ['\\$_NOT_ g1 (.A(sel), .Y(n1));', '\\$_AND_ g2 (.A(a), .B(n1), .Y(t1));', '\\$_AND_ g3 (.A(b), .B(sel), .Y(t2));', '\\$_OR_  g4 (.A(t1), .B(t2), .Y(y));'], reg: ['\\$_MUX_   g1 (.A(q), .B(d), .S(en), .Y(m));', '\\$_DFF_P_ g2 (.C(clk), .D(m), .Q(q));', C('// many flows merge these into'), C('// one enable flop: $_DFFE_PP_')] }[st.sy.k];
          return { title: 'Verilog in, netlist out', lines: [C('// your RTL'), ...sn.v.map(l => l.replace(/\b(assign|always|posedge|if)\b/g, m => K(m))), '', C('$ yosys -p "synth; abc -g AND,OR,XOR,MUX"'), C('// gate-level netlist (simplified)'), ...net], hl: sn.v.map((_, i) => i + 1) }; },
        panel: st => ({ title: SN[st.sy.k].name, rows: SN[st.sy.k].ins.map(n => ({ k: n, v: st.sy.in[n] })).concat(st.sy.k === 'reg' ? [{ k: 'q (stored)', v: st.sy.q, hl: true }] : []) }),
      },
      {
        title: 'LUTs: programmable logic', tag: 'Play',
        body: `<p>An <b>FPGA</b> (field-programmable gate array) is a chip you can rewire after it's made. Its core trick is the <b>lookup table (LUT)</b>: 16 memory bits plus a multiplexer. The 4 inputs pick a row; the stored bit is the output.</p>
               <p>So a LUT can be <b>any</b> 4-input function. Program it with the presets, or click bits yourself.</p>`,
        note: ['Real FPGAs', 'Modern FPGAs use 6-input LUTs (64 bits each), with flip-flops beside them, and pack hundreds of thousands to millions of them. Turning the power off forgets the program: it\'s reloaded from flash at boot.'],
        scene(api) {
          const st = api.st, L = st.L;
          const draw = () => api.svg(lutSVG(L));
          const ov = api.overlay(Object.keys(PRE).map(k => `<button class="sbtn ${L.v === PRE[k] ? 'pri' : ''}" data-p="${k}">${k}</button>`).join(''), 'bottom');
          const sync = () => ov.querySelectorAll('button').forEach(x => x.classList.toggle('pri', PRE[x.dataset.p] === L.v));
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; L.v = PRE[b.dataset.p]; sync(); draw(); api.refresh(); api.toast(`Same hardware, now it's ${b.dataset.p}. Only the 16 bits changed.`); });
          onId(api, id => { if (id[0] === 'L') L.v ^= 1 << +id.slice(1); else L.in[+id.slice(1)] ^= 1; sync(); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'The same LUT in Verilog (Xilinx primitive)', lines: [`${K('LUT4')} #(.INIT(${N("16'h" + st.L.v.toString(16).toUpperCase().padStart(4, '0'))})) u_lut (`, `    .I0(a), .I1(b), .I2(c), .I3(d),`, `    .O(y)`, ');', '', C(`// acts as: ${lutName(st.L.v)}`), C('// INIT bit i = output when {d,c,b,a} = i'), C(`// now {d,c,b,a} = ${st.L.in.slice().reverse().join('')} → bit ${st.L.in[0] | st.L.in[1] << 1 | st.L.in[2] << 2 | st.L.in[3] << 3}`)], hl: [0, 7] }),
        panel: st => { const idx = st.L.in[0] | st.L.in[1] << 1 | st.L.in[2] << 2 | st.L.in[3] << 3; return { title: 'The LUT', rows: [{ k: 'Function', v: lutName(st.L.v) }, { k: 'INIT', v: "16'h" + st.L.v.toString(16).toUpperCase().padStart(4, '0') }, { k: 'Selected row', v: idx }, { k: 'Output', v: (st.L.v >> idx) & 1, hl: true }], foot: 'A 4-input LUT can be any of 2<sup>16</sup> = 65,536 different functions.' }; },
      },
      {
        title: 'The routing fabric', tag: 'Concept',
        body: `<p>LUTs sit in <b>configurable logic blocks (CLBs)</b>, surrounded by wiring channels. At each crossing a <b>switch box</b> (more configuration bits) decides which wires connect. The tool's <b>place &amp; route</b> step picks paths.</p>
               <p>Connect CLBs and watch tracks fill up. Each channel here has just 2 tracks.</p>`,
        note: ['Most of the chip', 'Routing, not logic, takes most of an FPGA\'s area and most of its delay. That\'s why an FPGA design runs at a few hundred MHz while a custom chip reaches GHz.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(rtSVG(st.rt));
          const ov = api.overlay(`<button class="sbtn" data-a="rnd">Route 3 random nets</button><button class="sbtn" data-a="clr">Clear</button>`, 'bottom');
          const add = (a, b) => { const n = route(st.rt, a, b); if (n) { st.rt.nets.push(n); st.rt.fail = false; } else { st.rt.fail = true; api.toast('Unroutable: every path is full.'); } };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'clr') st.rt = rt0();
            else for (let i = 0; i < 3; i++) { let a = Math.floor(Math.random() * 20), c = Math.floor(Math.random() * 20); if (a === c) c = (c + 7) % 20; add(a, c); }
            st.rt.pick = -1; draw(); api.refresh(); });
          onId(api, id => { const k = +id.slice(1); if (st.rt.pick < 0) st.rt.pick = k; else if (st.rt.pick === k) st.rt.pick = -1; else { add(st.rt.pick, k); st.rt.pick = -1; } draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'What the tools do (FPGA flow)', lines: [C('# open-source FPGA flow (Lattice iCE40)'), '$ yosys -p "synth_ice40 -json top.json" top.v', '$ nextpnr-ice40 --hx8k --json top.json \\', '      --pcf pins.pcf --asc top.asc', '$ icepack top.asc top.bin   ' + C('# bitstream'), '$ iceprog top.bin           ' + C('# load it'), '', C(`# nets routed: ${st.rt.nets.length}`)], hl: [2, 3] }),
        panel: st => { const segs = Object.values(st.rt.use).reduce((a, v) => a + v, 0), full = Object.values(st.rt.use).filter(v => v >= CAP).length; return { title: 'Fabric use', rows: [{ k: 'Nets', v: st.rt.nets.length }, { k: 'Track segments used', v: segs }, { k: 'Full channels', v: full, hl: full > 0 }, { k: 'Switch boxes on', v: st.rt.nets.reduce((a, n) => a + n.path.length - 2, 0) }] }; },
      },
      {
        title: 'The ASIC flow', tag: 'Deep dive',
        body: `<p>For a custom chip (<b>ASIC</b>), the same RTL goes much further: synthesis to the foundry's standard cells, <b>place &amp; route</b>, sign-off checks, then <b>tape-out</b>: the layout goes to a fab to become masks.</p>
               <p>Click through the stages. Then compare the FPGA path.</p>`,
        note: ['Why prototype on FPGAs', 'A leading-edge mask set costs millions of dollars, and a bug found after tape-out means paying again. So CPU and GPU teams run their RTL on racks of FPGAs first, booting real operating systems on the unfinished chip.'],
        scene(api) {
          const st = api.st, fl = st.fl;
          const draw = () => api.svg(flowSVG(fl.k, fl.fp));
          const ov = api.overlay(`<button class="sbtn pri" data-a="next">Next stage ▶</button><button class="sbtn ${fl.fp ? '' : 'pri'}" data-p="0">ASIC path</button><button class="sbtn ${fl.fp ? 'pri' : ''}" data-p="1">FPGA path</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = fl.fp ? 5 : FLOW.length;
            if (b.dataset.a) { fl.k = (fl.k + 1) % n; if (!fl.fp && fl.k === n - 1) api.toast('Tape-out! Now wait about three months for silicon.'); }
            else { fl.fp = b.dataset.p === '1'; fl.k = 0; ov.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); }
            draw(); api.refresh(); });
          onId(api, id => { fl.k = +id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Open-source ASIC flow (OpenROAD-based)', lines: [C('# RTL → GDSII with open tools'), '$ yosys     ' + C('# synthesis'), '$ openroad  ' + C('# floorplan, place, CTS, route'), '$ opensta   ' + C('# static timing analysis'), '$ magic / klayout ' + C('# DRC, view GDSII'), '$ netgen    ' + C('# LVS'), '', C('# commercial: Synopsys, Cadence'), C('# open PDKs: SkyWater 130 nm, GF 180 nm')], hl: st.fl.fp ? [] : [[], [], [1], [2], [2], [3, 4, 5], [4]][st.fl.k] }),
        panel: st => ({ title: st.fl.fp ? 'FPGA path' : 'ASIC path', rows: st.fl.fp ? [{ k: 'Compile', v: 'minutes–hours' }, { k: 'Up-front cost', v: 'a dev board' }, { k: 'Fix a bug', v: 'recompile, reload' }, { k: 'Speed', v: '~100s of MHz' }] : [{ k: 'Design to chip', v: '1–3+ years' }, { k: 'Fab turnaround', v: '~3 months' }, { k: 'Fix a bug', v: 'new masks' }, { k: 'Speed', v: 'GHz, lowest power' }] }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Verilog describes hardware; simulators show waveforms; synthesis makes netlists; FPGAs implement them in <b>LUTs</b> and routing, ASICs in custom silicon. Slide the volume to see when each one pays off. Next: how that silicon is actually <b>made</b>.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(costSVG(st.vol));
          const ov = api.overlay(`<label class="slider">units <input type="range" min="3" max="7" step="0.05" value="${Math.log10(st.vol)}" style="width:220px"><b>${st.vol.toLocaleString()}</b></label>`, 'bottom');
          ov.querySelector('input').addEventListener('input', e => { st.vol = Math.round(10 ** +e.target.value / 100) * 100 || 1000; ov.querySelector('b').textContent = st.vol.toLocaleString(); draw(); api.refresh(); });
          draw();
        },
        panel: st => ({ title: 'Which to build?', rows: [{ k: 'Units', v: st.vol.toLocaleString() }, { k: 'FPGA total', v: '$' + Math.round((COST.fNRE + COST.fU * st.vol) / 1000).toLocaleString() + 'K' }, { k: 'ASIC total', v: '$' + Math.round((COST.aNRE + COST.aU * st.vol) / 1000).toLocaleString() + 'K' }, { k: 'Cheaper', v: COST.fNRE + COST.fU * st.vol < COST.aNRE + COST.aU * st.vol ? 'FPGA' : 'ASIC', hl: true }] }),
        quiz: [
          { q: 'What does <code>always @(posedge clk)</code> describe?', o: ['A loop that runs forever in software', 'Flip-flops that update on each rising clock edge', 'A function call', 'A comment for the simulator'], a: 1, why: 'Registers assigned inside it (with <=) become edge-triggered flip-flops.' },
          { q: 'How does a 4-input LUT implement XOR instead of AND?', o: ['Its gates are rewired by a laser', 'Different values are stored in its 16 memory bits', 'It needs a different chip', 'The inputs are swapped'], a: 1, why: 'The LUT is a tiny truth table: change the 16 stored bits and it becomes any 4-input function.' },
          { q: 'Why do chip teams prototype on FPGAs before tape-out?', o: ['FPGAs are faster than ASICs', 'Masks are very expensive, so bugs must be found before fabrication', 'ASICs can\'t run Verilog', 'FPGAs use less power'], a: 1, why: 'An FPGA can be reprogrammed in seconds; a mistake in silicon means new masks and months of delay.' },
        ],
      },
    ],
  });
})();
