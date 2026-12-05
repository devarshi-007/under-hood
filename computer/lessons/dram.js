// Lesson · Inside DRAM
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .dr-t{fill:var(--ink);font:600 12px var(--sans)} svg .dr-b{fill:var(--ink);font:800 14px var(--sans)} svg .dr-h{fill:var(--ink);font:800 22px var(--mono)}
    svg .dr-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dr-m{fill:var(--ink);font:700 12px var(--mono)} svg .dr-w{fill:#fff;font:800 11px var(--mono)}
    svg .dr-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dr-card.act{stroke:var(--accent);stroke-width:2.5}
    svg .dr-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.2} svg .dr-ln{stroke:var(--ink3);stroke-width:2;fill:none} svg .dr-gl{stroke:var(--line);stroke-width:1}
    svg .dr-wire{stroke:var(--ink3);stroke-width:3;fill:none} svg .dr-wire.on{stroke:var(--on)} svg .dr-tr{fill:none;stroke:var(--accent);stroke-width:2.5}
    svg .dr-row{fill:var(--panel2);stroke:var(--line);stroke-width:1} svg .dr-row.open{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg [data-id]{cursor:pointer} svg [data-id]:hover .dr-row,svg [data-id]:hover .dr-slot{stroke:var(--accent);stroke-width:2}
    svg .dr-bit{stroke:var(--line);stroke-width:1} svg .dr-cur{stroke:var(--bad);stroke-width:2}
    svg .dr-flash{animation:drflash .6s} @keyframes drflash{0%{opacity:.25}}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  function anim(api, dur, frame, done) {
    let raf, t0 = performance.now(), dead = false;
    const go = () => { if (dead) return; const f = Math.min(1, (performance.now() - t0) / dur); frame(f); if (f < 1) raf = requestAnimationFrame(go); else done && done(); };
    go(); const stop = () => { dead = true; cancelAnimationFrame(raf); }; api.onLeave(stop); return stop;
  }
  const lerp = (a, b, f) => a + (b - a) * f, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // DDR4-3200 CL22-22-22 (JEDEC 3200AA): tCK 0.625 ns
  const TCK = 0.625, CL = 22 * TCK, RCD = 22 * TCK, RP = 22 * TCK, RAS = 52 * TCK, BURST = 4 * TCK;

  // ---------- 1. one cell ----------
  const TAU = 287; // ms: toy leak constant, charge 0.8 after 64 ms, 0.5 after ~200 ms
  const cell0 = () => ({ bit: 1, age: 0, phase: -1, res: null, f: 0 });
  // bitline voltage trace during a read; v: stored charge 0..1 (relative to Vdd)
  function trace(c, t) { // t 0..1 → bitline voltage 0..1
    const v = c.bit ? Math.exp(-c.age / TAU) : 0, bump = (v - 0.5) * 0.18, out = v > 0.5 ? 1 : 0;
    if (t < 0.25) return 0.5; if (t < 0.45) return 0.5 + bump * (t - 0.25) / 0.2; if (t < 0.7) return lerp(0.5 + bump, out, (t - 0.45) / 0.25); return out;
  }
  function cellSVG(c) {
    const t = c.phase < 0 ? 0 : c.f, wl = c.phase >= 0 && t > 0.25, v = c.bit ? Math.exp(-c.age / TAU) : 0;
    const shown = c.phase >= 0 && t > 0.7 ? (trace(c, 1) > 0.5 ? 1 : 0) * 1 : v;
    let s = '';
    // schematic: wordline horizontal, bitline vertical, transistor + capacitor
    s += `<text class="dr-s" x="30" y="30">ONE DRAM CELL</text>`;
    s += `<line class="dr-wire ${wl ? 'on' : ''}" x1="30" y1="80" x2="300" y2="80"/><text class="dr-s" x="300" y="70" text-anchor="end">word line (row) →</text>`;
    s += `<line class="dr-wire ${c.phase >= 0 ? 'on' : ''}" x1="90" y1="44" x2="90" y2="330"/><text class="dr-s" x="0" y="0" text-anchor="middle" transform="translate(80 250) rotate(-90)">bit line (column)</text>`;
    // transistor
    s += `<line class="dr-wire" x1="90" y1="130" x2="150" y2="130"/><rect x="150" y="112" width="44" height="36" rx="6" fill="${wl ? 'var(--on)' : 'var(--panel2)'}" stroke="var(--ink3)" stroke-width="2"/><text class="dr-s" x="172" y="166" text-anchor="middle">transistor</text>`;
    s += `<line class="dr-wire ${wl ? 'on' : ''}" x1="172" y1="80" x2="172" y2="112"/><line class="dr-wire" x1="194" y1="130" x2="240" y2="130"/><line class="dr-wire" x1="240" y1="130" x2="240" y2="176"/>`;
    // capacitor as bucket with charge
    s += `<rect x="208" y="176" width="64" height="90" rx="8" style="fill:var(--panel2)" stroke="var(--ink3)" stroke-width="2"/>`;
    s += `<rect x="212" y="${262 - 82 * shown}" width="56" height="${82 * shown}" rx="5" fill="${v < 0.5 && c.bit ? 'var(--bad)' : 'var(--accent)'}" opacity=".85"/>`;
    s += `<text class="dr-s" x="240" y="284" text-anchor="middle">capacitor</text><text class="dr-m" x="240" y="300" text-anchor="middle">${Math.round(shown * 100)}% full</text>`;
    // sense amp
    s += `<rect x="40" y="330" width="100" height="44" rx="8" fill="${c.phase >= 0 && t > 0.45 ? 'var(--accent-soft)' : 'var(--panel2)'}" stroke="var(--ink3)" stroke-width="2"/><text class="dr-m" x="90" y="350" text-anchor="middle">sense amp</text><text class="dr-s" x="90" y="366" text-anchor="middle">compare to ½</text>`;
    // plot
    const px = 350, py = 60, pw = 300, ph = 200, Y = vv => py + ph - vv * ph;
    s += `<rect class="dr-card" x="${px - 14}" y="${py - 36}" width="${pw + 28}" height="${ph + 80}" rx="12"/><text class="dr-s" x="${px}" y="${py - 16}">BIT LINE VOLTAGE DURING A READ</text>`;
    [[1, 'Vdd'], [0.5, 'Vdd/2'], [0, '0 V']].forEach(([vv, l]) => s += `<line class="dr-gl" x1="${px}" x2="${px + pw}" y1="${Y(vv)}" y2="${Y(vv)}" ${vv === 0.5 ? 'stroke-dasharray="5 4"' : ''}/><text class="dr-s" x="${px + pw - 2}" y="${Y(vv) - 4}" text-anchor="end">${l}</text>`);
    [[0.12, 'precharge'], [0.35, 'share'], [0.57, 'sense'], [0.85, 'restore']].forEach(([x, l]) => s += `<text class="dr-s" x="${px + x * pw}" y="${py + ph + 18}" text-anchor="middle" ${c.phase >= 0 && t >= x - 0.12 ? 'style="fill:var(--accent)"' : ''}>${l}</text>`);
    if (c.phase >= 0) { let d = ''; for (let i = 0; i <= 60 * t; i++) { const tt = i / 60; d += (i ? 'L' : 'M') + (px + tt * pw).toFixed(1) + ' ' + Y(trace(c, tt)).toFixed(1); } s += `<path class="dr-tr" d="${d}"/>`; }
    s += `<text class="dr-t" x="${px}" y="${py + ph + 38}">${c.phase < 0 ? 'Press Read to watch the tiny charge get amplified.' : c.res === null ? '' : c.res === c.bit ? `Read ${c.res}: the sense amp also re-fills the cell.` : `Read ${c.res}, but a 1 was stored! It leaked too long.`}</text>`;
    s += `<text class="dr-b" x="30" y="410">Stored: ${c.bit} · time since last refresh: ${c.age} ms ${c.age > 64 ? '<tspan style="fill:var(--bad)">(past the 64 ms limit)</tspan>' : ''}</text>`;
    return SVG(680, 430, s);
  }

  // ---------- 2. address → bank/row/col ----------
  // simplified 33-bit map: [row 16][bank group 2][bank 2][column 10][byte 3]
  const FIELDS = [['row', 16, '#4f86e8'], ['BG', 2, '#9b6ad6'], ['BA', 2, '#d1497a'], ['column', 10, '#16a394'], ['byte', 3, '#8a8a90']];
  const split = a => { let sh = 0; const o = {}; [...FIELDS].reverse().forEach(([n, b]) => { o[n] = Math.floor(a / 2 ** sh) % 2 ** b; sh += b; }); return o; };
  function addrSVG(a) {
    const f = split(a), bank = f.BG * 4 + f.BA;
    let s = `<text class="dr-s" x="20" y="24">PHYSICAL ADDRESS · 33 bits · click a bit to flip it</text>`;
    let bi = 32, x = 20; const bw = 19.4;
    FIELDS.forEach(([n, b, col]) => {
      s += `<text class="dr-s" x="${x + b * bw / 2}" y="44" text-anchor="middle" style="fill:${col}">${n}</text>`;
      for (let i = 0; i < b; i++, bi--) { const on = Math.floor(a / 2 ** bi) % 2;
        s += `<g data-id="b${bi}"><rect class="dr-bit" x="${x + i * bw}" y="52" width="${bw - 2}" height="28" rx="4" fill="${on ? col : 'var(--panel2)'}"/><text class="${on ? 'dr-w' : 'dr-s'}" x="${x + i * bw + bw / 2 - 1}" y="70" text-anchor="middle">${on}</text></g>`; }
      x += b * bw + 0;
    });
    s += `<text class="dr-m" x="20" y="102">0x${a.toString(16).padStart(9, '0')} = row ${f.row}, bank group ${f.BG}, bank ${f.BA}, column ${f.column}, byte ${f.byte}</text>`;
    // chip: 4 bank groups x 4 banks
    s += `<text class="dr-s" x="20" y="134">ONE 8 Gb DDR4 CHIP · 4 bank groups × 4 banks · each bank 65,536 rows × 1,024 columns</text>`;
    for (let g = 0; g < 4; g++) {
      s += `<rect class="dr-slot" x="${20 + g * 162}" y="144" width="154" height="236" rx="10" ${g === f.BG ? 'style="stroke:#9b6ad6;stroke-width:2.5"' : ''}/><text class="dr-s" x="${30 + g * 162}" y="160">bank group ${g}</text>`;
      for (let b = 0; b < 4; b++) {
        const bx = 28 + g * 162 + (b % 2) * 72, by = 168 + Math.floor(b / 2) * 104, sel = g === f.BG && b === f.BA;
        s += `<rect class="dr-card ${sel ? 'act' : ''}" x="${bx}" y="${by}" width="66" height="96" rx="6" ${sel ? 'style="stroke:#d1497a;stroke-width:2.5"' : ''}/><text class="dr-s" x="${bx + 33}" y="${by + 90}" text-anchor="middle">bank ${g * 4 + b}</text>`;
        if (sel) { const ry = by + 6 + 70 * f.row / 65536, cx = bx + 4 + 58 * f.column / 1024;
          s += `<rect x="${bx + 3}" y="${ry - 2}" width="60" height="5" fill="#4f86e8"/><line x1="${cx}" x2="${cx}" y1="${by + 4}" y2="${by + 78}" stroke="#16a394" stroke-width="2"/><circle cx="${cx}" cy="${ry}" r="4.5" fill="var(--on)" stroke="var(--ink)"/>`; }
      }
    }
    s += `<text class="dr-t" x="20" y="404">The 3 byte bits pick one of 8 chips on the DIMM: all 8 work in parallel to fill the 64-bit bus.</text>`;
    return { svg: SVG(680, 420, s), f, bank };
  }

  // ---------- 3. timing diagram ----------
  const EVT = [[0, 'ACT', 'Activate row 5: copy the whole row (8 KB across the rank) into the row buffer'], [RCD, 'RD', 'Read column 3 from the row buffer'], [RCD + CL, 'DATA', 'Data burst: 8 beats × 8 bytes = one 64-byte cache line'], [RAS, 'PRE', 'Precharge: close the row, write it back, reset the bit lines'], [RAS + RP, 'IDLE', 'Bank ready for a different row']];
  const TMAX = 50;
  function timingSVG(tm) {
    const X = t => 110 + t / TMAX * 540, now = tm.t;
    let s = '';
    // bank picture
    const open = now >= 0.5 && now < RAS + RP * 0.5, reading = now >= RCD && now < RCD + CL + BURST;
    s += `<text class="dr-s" x="20" y="22">BANK 0</text>`;
    for (let r = 0; r < 8; r++) s += `<rect class="dr-row ${r === 5 && open ? 'open' : ''}" x="20" y="${30 + r * 15}" width="240" height="12" rx="3"/>`;
    s += `<text class="dr-s" x="268" y="${30 + 5 * 15 + 10}">← row 5</text>`;
    s += `<rect x="20" y="158" width="240" height="22" rx="5" style="fill:${open ? 'var(--on)' : 'var(--panel2)'};stroke:var(--line)"/><text class="dr-s" x="140" y="173" text-anchor="middle" ${open ? 'style="fill:var(--ink)"' : ''}>${open ? 'row buffer = row 5' : 'row buffer empty (precharged)'}</text>`;
    if (reading) s += `<rect x="${20 + 3 * 30}" y="156" width="30" height="26" rx="4" fill="none" stroke="var(--bad)" stroke-width="2.5"/>`;
    // explanation box
    const cur = [...EVT].reverse().find(e => now >= e[0]) || null;
    s += `<rect class="dr-card" x="320" y="26" width="340" height="150" rx="12"/><text class="dr-s" x="336" y="48">NOW · t = ${now.toFixed(2)} ns · ${Math.round(now / TCK)} clocks</text>`;
    s += `<text class="dr-h" x="336" y="84" style="fill:${cur && cur[1] !== 'IDLE' ? 'var(--accent)' : 'var(--ink)'}">${cur ? cur[1] : 'press Play'}</text>`;
    const words = (cur ? cur[2] : 'DDR4-3200 CL22-22-22: every gap is 22 clocks of 0.625 ns.').split(' '); let line = '', ly = 110;
    words.forEach(w => { if ((line + w).length > 42) { s += `<text class="dr-t" x="336" y="${ly}">${line}</text>`; ly += 18; line = ''; } line += w + ' '; }); s += `<text class="dr-t" x="336" y="${ly}">${line}</text>`;
    // lanes
    const lanes = ['CLK', 'CMD', 'BANK', 'DQ'], y0 = 214;
    lanes.forEach((l, i) => s += `<text class="dr-m" x="20" y="${y0 + i * 44 + 20}">${l}</text><line class="dr-gl" x1="110" x2="650" y1="${y0 + i * 44 + 36}" y2="${y0 + i * 44 + 36}"/>`);
    let d = ''; for (let k = 0; k * TCK <= TMAX; k++) { const a = X(k * TCK), b = X(k * TCK + TCK / 2), c = X((k + 1) * TCK); d += `M${a} ${y0 + 28}V${y0 + 10}H${b}V${y0 + 28}H${Math.min(c, X(TMAX))}`; }
    s += `<path d="${d}" stroke="var(--ink3)" stroke-width="1" fill="none"/>`;
    EVT.slice(0, 4).forEach(([t, n]) => { if (n === 'DATA') return; s += `<rect x="${X(t)}" y="${y0 + 52}" width="36" height="22" rx="4" fill="${now >= t ? 'var(--accent)' : 'var(--panel2)'}" stroke="var(--line)"/><text class="${now >= t ? 'dr-w' : 'dr-s'}" x="${X(t) + 18}" y="${y0 + 67}" text-anchor="middle">${n}</text>`; });
    s += `<rect x="${X(0)}" y="${y0 + 96}" width="${X(RAS) - X(0)}" height="22" rx="4" fill="var(--on-soft)" stroke="var(--on)"/><text class="dr-s" x="${X(RAS / 2)}" y="${y0 + 111}" text-anchor="middle">row 5 open</text>`;
    s += `<rect x="${X(RAS)}" y="${y0 + 96}" width="${X(RAS + RP) - X(RAS)}" height="22" rx="4" style="fill:var(--panel2)" stroke="var(--line)"/><text class="dr-s" x="${X(RAS + RP / 2)}" y="${y0 + 111}" text-anchor="middle">precharging</text>`;
    for (let k = 0; k < 8; k++) { const t = RCD + CL + k * TCK / 2; s += `<rect x="${X(t)}" y="${y0 + 140}" width="${X(TCK / 2) - X(0) - 1}" height="22" fill="${now >= t ? 'var(--on)' : 'var(--panel2)'}" stroke="var(--line)"/>`; }
    // spans
    const span = (a, b, l, y) => `<line x1="${X(a)}" x2="${X(b)}" y1="${y}" y2="${y}" stroke="var(--bad)" stroke-width="1.5"/><line x1="${X(a)}" x2="${X(a)}" y1="${y - 5}" y2="${y + 5}" stroke="var(--bad)"/><line x1="${X(b)}" x2="${X(b)}" y1="${y - 5}" y2="${y + 5}" stroke="var(--bad)"/><text class="dr-s" x="${X((a + b) / 2)}" y="${y - 6}" text-anchor="middle" style="fill:var(--bad)">${l}</text>`;
    s += span(0, RCD, 'tRCD 13.75 ns', 428) + span(RCD, RCD + CL, 'CL 13.75 ns', 428) + span(RAS, RAS + RP, 'tRP 13.75 ns', 428);
    s += `<line x1="${X(now)}" x2="${X(now)}" y1="${y0}" y2="${y0 + 168}" stroke="var(--accent)" stroke-width="2"/>`;
    [0, 10, 20, 30, 40, 50].forEach(t => s += `<text class="dr-s" x="${X(t)}" y="${y0 + 182}" text-anchor="middle">${t} ns</text>`);
    return SVG(680, 440, s);
  }

  // ---------- 4. row buffer hits ----------
  const rb0 = () => ({ open: -1, pol: 'open', reqs: [], tot: 0 });
  function rbReq(b, row) {
    let kind, ns;
    if (b.pol === 'close') { kind = 'closed'; ns = RCD + CL; }
    else if (b.open === row) { kind = 'hit'; ns = CL; }
    else if (b.open < 0) { kind = 'closed'; ns = RCD + CL; }
    else { kind = 'conflict'; ns = RP + RCD + CL; }
    b.open = b.pol === 'close' ? -1 : row; b.reqs.push({ row, kind, ns }); b.tot += ns; if (b.reqs.length > 14) { b.tot -= b.reqs.shift().ns; }
    return kind;
  }
  const KC = { hit: '#3fa34d', closed: '#e0a21c', conflict: '#d9534f' };
  function rbSVG(b) {
    let s = `<text class="dr-s" x="20" y="22">BANK · click a row to read from it</text>`;
    for (let r = 0; r < 8; r++) s += `<g data-id="r${r}"><rect class="dr-row ${b.open === r ? 'open' : ''}" x="20" y="${30 + r * 30}" width="260" height="24" rx="5"/><text class="dr-m" x="34" y="${47 + r * 30}">row ${r}</text>${b.open === r ? `<text class="dr-s" x="268" y="${47 + r * 30}" text-anchor="end">open</text>` : ''}</g>`;
    s += `<rect x="20" y="276" width="260" height="30" rx="6" style="fill:${b.open >= 0 ? 'var(--on)' : 'var(--panel2)'};stroke:var(--line)"/><text class="dr-m" x="150" y="296" text-anchor="middle">${b.open >= 0 ? 'row buffer: row ' + b.open : 'row buffer: closed'}</text>`;
    // legend
    [['hit', 'row hit', 'CL', CL], ['closed', 'row closed', 'tRCD + CL', RCD + CL], ['conflict', 'row conflict', 'tRP + tRCD + CL', RP + RCD + CL]].forEach(([k, l, f, ns], i) => {
      s += `<rect x="310" y="${30 + i * 30}" width="16" height="16" rx="4" fill="${KC[k]}"/><text class="dr-t" x="334" y="${43 + i * 30}">${l}: ${f} = ${ns.toFixed(2)} ns</text>`; });
    // timeline of requests
    s += `<text class="dr-s" x="310" y="134">LAST REQUESTS (bar = latency)</text>`;
    b.reqs.forEach((q, i) => { const y = 142 + i * 19, w = q.ns / 45 * 280;
      s += `<text class="dr-s" x="310" y="${y + 12}">r${q.row}</text><rect x="336" y="${y}" width="${w}" height="15" rx="3" fill="${KC[q.kind]}" class="${i === b.reqs.length - 1 ? 'dr-flash' : ''}"/><text class="dr-s" x="${340 + w}" y="${y + 12}">${q.ns.toFixed(1)}</text>`; });
    const avg = b.reqs.length ? b.tot / b.reqs.length : 0, hits = b.reqs.filter(q => q.kind === 'hit').length;
    s += `<text class="dr-b" x="20" y="340">${b.reqs.length ? `average ${avg.toFixed(1)} ns per request · ${hits} of ${b.reqs.length} row hits` : 'Try the same row twice, then a different row.'}</text>`;
    s += `<text class="dr-t" x="20" y="362">Policy: ${b.pol === 'open' ? 'open page (leave the row open, bet on a hit)' : 'close page (precharge right after every access)'}</text>`;
    return SVG(680, 430, s);
  }

  // ---------- 5. refresh ----------
  const ROWS = 16, COLS = 32;
  const rf0 = () => { const seed = []; for (let r = 0; r < ROWS; r++) { const row = []; for (let c = 0; c < COLS; c++) row.push(((r * 7 + c * 13) % 5) < 3 ? 1 : 0); seed.push(row); } return { on: true, hot: false, t: 0, ptr: 0, age: Array(ROWS).fill(0).map((_, i) => i * 4), bits: seed, flips: 0, run: false }; };
  // one sim step = 1 ms. each row's age grows; refresh resets one row every (period/ROWS) ms
  function rfStep(r) {
    r.t++; const leak = r.hot ? 2 : 1, period = r.hot ? 32 : 64;
    for (let i = 0; i < ROWS; i++) r.age[i] += leak;
    if (r.on && r.t % (period / ROWS) === 0) { r.age[r.ptr] = 0; r.ptr = (r.ptr + 1) % ROWS; }
  }
  const lost = (age, k) => age > 140 + ((k * 37) % 60); // weak cells fail earlier than strong ones (toy spread: 140–200 ms)
  function rfSVG(r) {
    let s = `<text class="dr-s" x="20" y="22">A TINY BANK · 16 rows × 32 cells · time slowed down 20×</text>`;
    const cw = 15, x0 = 20, y0 = 34;
    for (let i = 0; i < ROWS; i++) {
      const y = y0 + i * 20, ptr = r.on && r.ptr === i;
      for (let c = 0; c < COLS; c++) {
        const b = r.bits[i][c], gone = b && lost(r.age[i], i * COLS + c), lvl = b ? Math.max(0.15, Math.exp(-r.age[i] / TAU)) : 0;
        s += `<rect x="${x0 + c * cw}" y="${y}" width="${cw - 2}" height="16" rx="3" style="fill:${gone ? 'var(--bad)' : b ? 'var(--accent)' : 'var(--panel2)'}" opacity="${gone ? 1 : b ? lvl : 1}" stroke="var(--line)"/>`;
      }
      s += `<text class="dr-s" x="${x0 + COLS * cw + 8}" y="${y + 12}">${r.age[i]} ms</text>`;
      if (ptr) s += `<text class="dr-m" x="${x0 - 4}" y="${y + 13}" text-anchor="end" style="fill:var(--on)">▶</text>`;
    }
    const fl = r.bits.reduce((a, row, i) => a + row.filter((b, c) => b && lost(r.age[i], i * COLS + c)).length, 0);
    r.flips = fl;
    s += `<text class="dr-b" x="20" y="374" style="fill:${fl ? 'var(--bad)' : 'var(--ink)'}">${fl ? `${fl} bits have leaked away and now read as 0!` : r.on ? 'Refresh visits every row once per ' + (r.hot ? '32' : '64') + ' ms: nothing is lost.' : 'Refresh is off. Watch the charge fade…'}</text>`;
    s += `<text class="dr-t" x="20" y="396">sim time ${r.t} ms · ${r.hot ? 'hot (above 85 °C): cells leak ~2× faster, so refresh runs twice as often' : 'normal temperature'}</text>`;
    return SVG(680, 420, s);
  }

  // ---------- 6. DDR & channels ----------
  const SPEEDS = { 'DDR4-3200': 3200, 'DDR5-6400': 6400 };
  function ddrSVG(d, ph) {
    const mts = SPEEDS[d.sp] / (d.ddr ? 1 : 2), clk = SPEEDS[d.sp] / 2, gb = mts * 8 * d.ch / 1000;
    let s = `<text class="dr-s" x="20" y="22">CLOCK ${clk} MHz · data moves on ${d.ddr ? 'BOTH edges (rising and falling)' : 'the rising edge only'}</text>`;
    const X = t => 80 + t * 72, per = 1; // 8 clock periods across
    let dd = 'M80 70'; for (let k = 0; k < 8; k++) dd += `V40H${X(k + 0.5)}V70H${X(k + 1)}`;
    s += `<text class="dr-m" x="20" y="60">CLK</text><path d="${dd}" stroke="var(--ink2)" stroke-width="2" fill="none"/>`;
    s += `<text class="dr-m" x="20" y="108">DATA</text>`;
    const beats = d.ddr ? 16 : 8;
    for (let k = 0; k < beats; k++) { const t = d.ddr ? k / 2 : k, lit = ((ph * beats) | 0) === k;
      s += `<rect x="${X(t) + 2}" y="88" width="${(d.ddr ? 36 : 72) - 4}" height="28" rx="5" fill="${lit ? 'var(--on)' : 'var(--accent)'}" opacity="${lit ? 1 : 0.75}"/><text class="dr-w" x="${X(t) + (d.ddr ? 18 : 36)}" y="106" text-anchor="middle">${k}</text>`; }
    s += `<text class="dr-t" x="80" y="140">${beats} transfers in 8 clocks · ${d.sp.replace(/-\d+/, '')} at ${clk} MHz moves ${mts} million transfers per second (MT/s)</text>`;
    // channels
    s += `<text class="dr-s" x="20" y="176">MEMORY CONTROLLER ON THE CPU · ${d.ch} independent 64-bit channel${d.ch > 1 ? 's' : ''}</text>`;
    s += `<rect class="dr-card act" x="20" y="186" width="120" height="${Math.max(60, d.ch * 26 + 10)}" rx="10"/><text class="dr-b" x="80" y="${186 + Math.max(60, d.ch * 26 + 10) / 2 + 5}" text-anchor="middle">CPU</text>`;
    for (let c = 0; c < d.ch; c++) { const y = 196 + c * 26;
      s += `<line class="dr-ln" x1="140" x2="520" y1="${y + 9}" y2="${y + 9}" style="stroke-width:6;stroke:var(--panel2)"/>`;
      for (let k = 0; k < 5; k++) { const x = 150 + ((ph + k / 5 + c * 0.07) % 1) * 360; s += `<rect x="${x}" y="${y + 3}" width="14" height="12" rx="2" fill="var(--on)"/>`; }
      s += `<rect class="dr-slot" x="524" y="${y}" width="136" height="20" rx="4"/><text class="dr-s" x="592" y="${y + 14}" text-anchor="middle">DIMM ${c}</text>`; }
    const yb = 206 + Math.max(60, d.ch * 26 + 10);
    s += `<text class="dr-h" x="20" y="${yb + 20}">${gb.toFixed(1)} GB/s peak</text><text class="dr-t" x="20" y="${yb + 42}">= ${mts} MT/s × 8 bytes × ${d.ch} channel${d.ch > 1 ? 's' : ''}${d.ddr ? '' : '  (as if it were single data rate)'}</text>`;
    return SVG(680, Math.max(400, yb + 60), s);
  }

  // ---------- 7. rowhammer ----------
  const LIMIT = 50000; // illustrative activations-per-window disturbance limit
  const rh0 = () => ({ agg: new Set([3]), acts: 0, dmg: Array(9).fill(0), flips: new Set(), trr: false, ecc: false, run: false, trrHits: 0, corrected: 0 });
  function rhBurst(h, n) {
    for (let i = 0; i < n; i++) {
      h.agg.forEach(a => {
        h.acts++;
        [a - 1, a + 1].forEach(v => { if (v < 0 || v > 8 || h.agg.has(v)) return; h.dmg[v] += 1;
          if (h.trr && h.dmg[v] > LIMIT / 4) { h.dmg[v] = 0; h.trrHits++; }
          if (h.dmg[v] >= LIMIT && !h.flips.has(v)) { h.flips.add(v); } });
      });
    }
  }
  function rhSVG(h) {
    let s = `<text class="dr-s" x="20" y="22">9 NEIGHBOURING ROWS · click rows to mark them as aggressors (hammered)</text>`;
    for (let r = 0; r < 9; r++) {
      const y = 32 + r * 36, ag = h.agg.has(r), fl = h.flips.has(r), d = clamp(h.dmg[r] / LIMIT, 0, 1);
      s += `<g data-id="h${r}"><rect class="dr-row" x="20" y="${y}" width="380" height="30" rx="6" ${ag ? 'style="fill:var(--on-soft);stroke:var(--on);stroke-width:2"' : fl ? 'style="stroke:var(--bad);stroke-width:2"' : ''}/>`;
      s += `<text class="dr-m" x="34" y="${y + 20}">row ${r}</text>`;
      if (ag) s += `<text class="dr-m" x="120" y="${y + 20}" style="fill:var(--on)">⚒ aggressor</text>`;
      else { s += `<rect class="dr-slot" x="120" y="${y + 9}" width="200" height="12" rx="4"/><rect x="120" y="${y + 9}" width="${200 * d}" height="12" rx="4" fill="${d > 0.8 ? 'var(--bad)' : d > 0.4 ? 'var(--on)' : 'var(--accent)'}"/>`;
        s += `<text class="dr-s" x="392" y="${y + 20}" text-anchor="end" ${fl ? 'style="fill:var(--bad)"' : ''}>${fl ? (h.ecc ? 'flip, ECC fixed' : 'BIT FLIP') : Math.round(d * 100) + '%'}</text>`; }
      s += `</g>`;
    }
    s += `<rect class="dr-card" x="424" y="32" width="236" height="318" rx="12"/><text class="dr-s" x="440" y="54">HAMMER STATS</text>`;
    const lines = [['activations', h.acts.toLocaleString()], ['pattern', h.agg.size >= 2 ? (([...h.agg].sort().some((a, i, arr) => arr[i + 1] === a + 2)) ? 'double-sided' : 'many-sided') : h.agg.size ? 'single-sided' : '–'], ['victims flipped', h.flips.size], ['TRR', h.trr ? `on · ${h.trrHits} rescues` : 'off'], ['ECC', h.ecc ? 'on (fixes 1 bit/word)' : 'off']];
    lines.forEach(([k, v], i) => s += `<text class="dr-t" x="440" y="${84 + i * 30}">${k}</text><text class="dr-m" x="644" y="${84 + i * 30}" text-anchor="end">${v}</text>`);
    s += `<text class="dr-t" x="440" y="250">Every activation leaks a</text><text class="dr-t" x="440" y="268">little charge from the</text><text class="dr-t" x="440" y="286">rows next door. Enough of</text><text class="dr-t" x="440" y="304">them inside one 64 ms</text><text class="dr-t" x="440" y="322">window flips bits.</text>`;
    s += `<text class="dr-b" x="20" y="374" style="fill:${h.flips.size && !h.ecc ? 'var(--bad)' : 'var(--ink)'}">${h.flips.size ? (h.ecc ? 'Bits flipped, but ECC corrected them (this time).' : 'A row you never wrote to has changed!') : h.trr && h.trrHits ? 'TRR spotted the hot rows and refreshed the victims early.' : 'Press Hammer.'}</text>`;
    return SVG(680, 400, s);
  }

  // ---------- 8. anatomy ----------
  const ANAT = [['Channel', '64-bit path from the CPU\'s memory controller', '1 of 2 on a desktop'], ['DIMM', 'the stick you plug in', 'up to 2 per channel'], ['Rank', '8 chips that answer together (+1 for ECC)', '1 or 2 per DIMM'], ['Chip', '8 Gb, supplies 8 of the 64 bits', '8 per rank'], ['Bank', 'independent array, own row buffer', '16 per chip'], ['Row', 'opened by ACT into the row buffer', '65,536 per bank'], ['Cell', '1 transistor + 1 capacitor = 1 bit', '8,192 per row (1,024 columns × 8 bits)']];
  function anatSVG(k) {
    let s = '';
    ANAT.forEach(([n], i) => { const m = i * 22; s += `<g data-id="a${i}"><rect x="${20 + m}" y="${20 + m}" width="${640 - 2 * m}" height="${340 - 2 * m}" rx="${14 - i}" style="fill:${i === k ? 'var(--accent-soft)' : i % 2 ? 'var(--panel)' : 'var(--panel2)'};stroke:${i === k ? 'var(--accent)' : 'var(--line)'};stroke-width:${i === k ? 2.5 : 1.2}"/><text class="dr-s" x="${30 + m}" y="${35 + m}" ${i === k ? 'style="fill:var(--accent)"' : ''}>${n}</text></g>`; });
    s += '<text class="dr-s" x="340" y="196" text-anchor="middle">click any layer to zoom in on it</text>';
    const [n, d, c] = ANAT[k];
    s += `<text class="dr-b" x="340" y="390" text-anchor="middle">${n}: ${d}</text><text class="dr-t" x="340" y="410" text-anchor="middle">${c}</text>`;
    return SVG(680, 420, s);
  }

  Course.register({
    id: 'dram',
    state: () => ({ cell: cell0(), addr: 0x1a2b3c40, tm: { t: 0 }, rb: rb0(), rf: rf0(), ddr: { sp: 'DDR4-3200', ddr: true, ch: 2 }, rh: rh0(), an: 6 }),
    steps: [
      {
        title: 'Reading destroys the bit', tag: 'Concept',
        body: `<p>In <a href="#/ram">RAM &amp; Addresses</a> a cell was a leaky bucket. Up close: the capacitor holds a few <b>femtofarads</b>, far smaller than the long <b>bit line</b>. Opening the transistor nudges the bit line only a tiny bit above or below <b>Vdd/2</b>.</p>
               <p>A <b>sense amplifier</b> blows that nudge up to a full 0 or 1, then writes it back, because the read drained the cell.</p>`,
        note: ['Leak test', 'Drag the slider past 200 ms and read again. Real cells vary a lot; the weakest ones set the rule that every row is refreshed within <b>64 ms</b>.'],
        scene(api) {
          const st = api.st, c = st.cell; let stop = null;
          const draw = () => api.svg(cellSVG(c));
          const ov = api.overlay(`<button class="sbtn pri" data-a="read">Read</button><button class="sbtn" data-a="w1">Write 1</button><button class="sbtn" data-a="w0">Write 0</button><label class="slider">age <input type="range" min="0" max="260" step="4" value="${c.age}"><b>${c.age} ms</b></label>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop();
            if (b.dataset.a === 'read') { c.phase = 0; c.res = null; stop = anim(api, 1800, f => { c.f = f; draw(); }, () => { c.res = trace(c, 1) > 0.5 ? 1 : 0; const bad = c.res !== c.bit; c.bit = c.res; c.age = 0; draw(); ov.querySelector('input').value = 0; ov.querySelector('b').textContent = '0 ms'; api.refresh(); api.toast(bad ? 'Bit lost: it leaked below the halfway line before anyone refreshed it.' : 'Read and restored: the act of reading refreshes the cell.'); }); }
            else { c.bit = b.dataset.a === 'w1' ? 1 : 0; c.age = 0; c.phase = -1; c.res = null; ov.querySelector('input').value = 0; ov.querySelector('b').textContent = '0 ms'; draw(); }
            api.refresh(); });
          ov.querySelector('input').addEventListener('input', e => { stop && stop(); c.age = +e.target.value; c.phase = -1; c.res = null; ov.querySelector('b').textContent = c.age + ' ms'; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'A read, step by step', lines: [C('// inside the DRAM chip, per bit line'), 'bitline = Vdd / ' + N(2) + ';       ' + C('// precharge'), 'wordline[row] = ' + N(1) + ';     ' + C('// open transistor'), 'bitline += tiny;          ' + C('// ~100 mV nudge'), 'bit = senseamp(bitline);  ' + C('// amplify'), 'cell = bit ? Vdd : ' + N(0) + ';    ' + C('// restore')], hl: st.cell.phase < 0 ? [] : st.cell.f < 0.25 ? [1] : st.cell.f < 0.45 ? [2, 3] : st.cell.f < 0.7 ? [4] : [5] }),
        panel: st => { const v = st.cell.bit ? Math.exp(-st.cell.age / TAU) : 0; return { title: 'The cell', rows: [{ k: 'Stored bit', v: st.cell.bit }, { k: 'Charge left', v: Math.round(v * 100) + '%', hl: st.cell.bit && v < 0.5 }, { k: 'Since refresh', v: st.cell.age + ' ms' }, { k: 'Would read as', v: st.cell.bit ? (v > 0.5 ? 1 : 0) : 0 }], foot: 'The charge curve here is a toy; the 64 ms refresh rule is the real DDR4/DDR5 spec.' }; },
      },
      {
        title: 'Banks, rows & columns', tag: 'Play',
        body: `<p>A DDR4 chip isn't one grid but <b>16 banks</b> in 4 <b>bank groups</b>. Each bank is a grid of <b>65,536 rows × 1,024 columns</b> with its own row buffer, so banks can work in parallel.</p>
               <p>The memory controller slices every physical address into <b>row</b>, <b>bank</b> and <b>column</b> bits. Click bits to see where a byte lives.</p>`,
        note: ['Simplified', 'Real controllers XOR-hash several address bits into the bank number, so streaming code spreads across banks. The exact map is secret per CPU.'],
        scene(api) {
          const st = api.st;
          const draw = () => { api.svg(addrSVG(st.addr).svg); };
          const ov = api.overlay(`<button class="sbtn" data-d="64">+64 B (next line)</button><button class="sbtn" data-d="8192">+8 KiB</button><button class="sbtn" data-d="rnd">Random</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            const before = split(st.addr); st.addr = b.dataset.d === 'rnd' ? Math.floor(Math.random() * 2 ** 27) * 64 : (st.addr + +b.dataset.d) % 2 ** 33; const af = split(st.addr);
            if (b.dataset.d === '8192' && af.row === before.row) api.toast('+8 KiB jumped to a different bank, same row number.');
            draw(); api.refresh(); });
          onId(api, id => { const bi = +id.slice(1), bit = 2 ** bi; st.addr = Math.floor(st.addr / bit) % 2 ? st.addr - bit : st.addr + bit; draw(); api.refresh(); });
          draw();
        },
        code: st => { const f = split(st.addr); return { title: 'Decoding an address (simplified)', lines: [C('// 33-bit address, 8 GB DIMM'), `byte   = addr        & ${N('0x7')};     ${C('// ' + f.byte)}`, `column = (addr >> ${N(3)})  & ${N('0x3ff')};   ${C('// ' + f.column)}`, `bank   = (addr >> ${N(13)}) & ${N('0x3')};     ${C('// ' + f.BA)}`, `group  = (addr >> ${N(15)}) & ${N('0x3')};     ${C('// ' + f.BG)}`, `row    = addr >> ${N(17)};            ${C('// ' + f.row)}`, '', C('// 8 chips × 16 banks × 65536 rows'), C('//   × 1024 cols × 8 bits = 8 GiB')], hl: [1, 2, 3, 4, 5] }; },
        panel: st => { const f = split(st.addr); return { title: 'Where it lives', rows: [{ k: 'Row', v: f.row }, { k: 'Bank', sub: 'group · bank', v: `${f.BG} · ${f.BA} (#${f.BG * 4 + f.BA})`, hl: true }, { k: 'Column', v: f.column }, { k: 'Chip', sub: 'byte lane', v: f.byte }], foot: 'Opening a row in one chip opens it in all 8 chips of the rank: 8 × 1 KB = an 8 KB "page".' }; },
      },
      {
        title: 'Activate, read, precharge', tag: 'Play',
        body: `<p>Every read is three commands. <b>ACT</b> opens a row into the row buffer. After <b>tRCD</b>, <b>RD</b> picks a column; data appears <b>CL</b> later. <b>PRE</b> closes the row, taking <b>tRP</b>.</p>
               <p>For DDR4-3200 <b>CL22</b>, each of those is 22 clocks × 0.625 ns = <b>13.75 ns</b>. Press Play.</p>`,
        note: ['Reading the label', '"DDR4-3200 CL22-22-22" lists CL, tRCD and tRP in clocks. A "faster" CL16 kit at 3200 cuts each to 10 ns.'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = () => api.svg(timingSVG(st.tm));
          const ov = api.overlay(`<button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="next">Next command</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop();
            if (b.dataset.a === 'play') { const t0 = st.tm.t >= TMAX - 0.1 ? 0 : st.tm.t; stop = anim(api, (TMAX - t0) * 120, f => { st.tm.t = lerp(t0, TMAX, f); draw(); api.refresh(); }); }
            else if (b.dataset.a === 'next') { const nx = EVT.find(e => e[0] > st.tm.t + 0.01); const t0 = st.tm.t, t1 = nx ? nx[0] : TMAX; stop = anim(api, 500, f => { st.tm.t = lerp(t0, t1, f); draw(); api.refresh(); }); }
            else { st.tm.t = 0; draw(); api.refresh(); } });
          draw();
        },
        code: st => { const t = st.tm.t, i = t < RCD ? 1 : t < RCD + CL ? 2 : t < RAS ? 3 : t < RAS + RP ? 4 : 5; return { title: 'What the memory controller sends', lines: [C('# DDR4-3200, tCK = 0.625 ns'), `t=0.00   ${K('ACT')}  row 5`, `t=13.75  ${K('RD')}   col 3      ${C('# +tRCD')}`, `t=27.50  8-beat burst   ${C('# +CL')}`, `t=32.50  ${K('PRE')}         ${C('# tRAS 52 clk')}`, `t=46.25  bank idle      ${C('# +tRP')}`, '', C('# row cycle tRC = tRAS + tRP'), C('#             = 46.25 ns')], hl: [i] }; },
        panel: st => ({ title: 'DDR4-3200 CL22-22-22', rows: [{ k: 'Clock', v: '1600 MHz · 0.625 ns' }, { k: 'tRCD', sub: 'ACT → RD', v: '13.75 ns' }, { k: 'CL', sub: 'RD → data', v: '13.75 ns' }, { k: 'tRP', sub: 'PRE → ACT', v: '13.75 ns' }, { k: 'Now', v: st.tm.t.toFixed(2) + ' ns', hl: true }], foot: 'From the CPU core the whole trip, through caches and the controller, is ~80–100 ns.' }),
      },
      {
        title: 'Row-buffer hits & misses', tag: 'Play',
        body: `<p>If the row you want is <b>already open</b>, skip ACT: that's a <b>row hit</b>, just CL. A closed bank costs tRCD + CL. A <b>different</b> open row is a <b>conflict</b>: PRE, then ACT, then RD.</p>
               <p>Click rows. Sequential code gets hits; random pointer-chasing pays for conflicts.</p>`,
        note: ['Why order matters', 'Memory controllers reorder queued requests to group row hits together (the FR-FCFS policy). Same idea as the <a href="#/cache">cache</a> lesson: locality wins.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(rbSVG(st.rb));
          const ov = api.overlay(`<button class="sbtn" data-p="seq">▶ Stream (same row)</button><button class="sbtn" data-p="rnd">▶ Random rows</button><button class="sbtn ${st.rb.pol === 'close' ? 'pri' : ''}" data-a="pol">${st.rb.pol === 'open' ? 'Open-page policy' : 'Close-page policy'}</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          const stopT = () => { clearInterval(timer); timer = null; };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stopT();
            if (b.dataset.p) { const seq = b.dataset.p === 'seq' ? [2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5] : Array.from({ length: 12 }, () => Math.floor(Math.random() * 8)); let i = 0;
              timer = setInterval(() => { if (i >= seq.length) { stopT(); const avg = st.rb.tot / st.rb.reqs.length; api.toast(`Average ${avg.toFixed(1)} ns per request.`); return; } rbReq(st.rb, seq[i++]); draw(); api.refresh(); }, 220); }
            else if (b.dataset.a === 'pol') { st.rb.pol = st.rb.pol === 'open' ? 'close' : 'open'; st.rb.open = -1; b.textContent = st.rb.pol === 'open' ? 'Open-page policy' : 'Close-page policy'; b.classList.toggle('pri', st.rb.pol === 'close'); }
            else { const p = st.rb.pol; st.rb = rb0(); st.rb.pol = p; }
            draw(); api.refresh(); });
          onId(api, id => { stopT(); const k = rbReq(st.rb, +id.slice(1)); if (k === 'conflict' && st.rb.reqs.filter(q => q.kind === 'conflict').length === 1) api.toast('Row conflict: close the old row, open the new one, then read.'); draw(); api.refresh(); });
          api.onLeave(stopT); draw();
        },
        code: st => ({ title: 'Same bytes, different order (C)', lines: [C('// streaming: neighbours share a row'), K('for') + ' (i = ' + N(0) + '; i < n; i++)', '    sum += a[i];      ' + C('// row hits'), '', C('// pointer chasing: hop to new rows'), K('while') + ' (p) {', '    sum += p->val;', '    p = p->next;      ' + C('// conflicts'), '}'], hl: st.rb.reqs.length ? (st.rb.reqs[st.rb.reqs.length - 1].kind === 'hit' ? [2] : [7]) : [] }),
        panel: st => { const r = st.rb.reqs, n = r.length || 1; return { title: 'Bank 0', rows: [{ k: 'Open row', v: st.rb.open < 0 ? 'none' : st.rb.open }, { k: 'Hits', v: r.filter(q => q.kind === 'hit').length }, { k: 'Closed', v: r.filter(q => q.kind === 'closed').length }, { k: 'Conflicts', v: r.filter(q => q.kind === 'conflict').length }, { k: 'Average', v: r.length ? (st.rb.tot / n).toFixed(1) + ' ns' : '–', hl: true }] }; },
      },
      {
        title: 'Refresh every 64 ms', tag: 'Concept',
        body: `<p>To beat the leak, the controller sends a <b>REF</b> command <b>8,192 times</b> every 64 ms, about once every <b>7.8 µs</b>. Each one rewrites a batch of rows while the chip pauses for roughly <b>350 ns</b>.</p>
               <p>Run it, then switch refresh off, or make the chip hot.</p>`,
        note: ['The cost', '350 ns of every 7.8 µs is about <b>4.5%</b> of the time lost to refresh on 8 Gb DDR4, and it grows with chip size. Above 85 °C, DRAM must refresh twice as often.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(rfSVG(st.rf));
          const ov = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn ${st.rf.on ? 'pri' : ''}" data-a="on">Refresh: ${st.rf.on ? 'ON' : 'OFF'}</button><button class="sbtn ${st.rf.hot ? 'pri' : ''}" data-a="hot">${st.rf.hot ? 'Hot: 95 °C' : 'Normal: 45 °C'}</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          const rb = ov.querySelector('[data-a=run]');
          const stopT = () => { clearInterval(timer); timer = null; rb.textContent = '▶ Run'; };
          let warned = false;
          const startT = () => { timer = setInterval(() => { for (let i = 0; i < 2; i++) rfStep(st.rf); draw(); api.refresh(); if (st.rf.flips && !warned) { warned = true; api.toast('Bits are flipping: data is silently corrupted.'); } }, 40); rb.textContent = '⏸ Pause'; };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'run') { timer ? stopT() : startT(); }
            else if (b.dataset.a === 'on') { st.rf.on = !st.rf.on; b.textContent = 'Refresh: ' + (st.rf.on ? 'ON' : 'OFF'); b.classList.toggle('pri', st.rf.on); if (!timer) startT(); }
            else if (b.dataset.a === 'hot') { st.rf.hot = !st.rf.hot; b.textContent = st.rf.hot ? 'Hot: 95 °C' : 'Normal: 45 °C'; b.classList.toggle('pri', st.rf.hot); }
            else { stopT(); const { on, hot } = st.rf; st.rf = rf0(); Object.assign(st.rf, { on, hot }); warned = false; }
            draw(); api.refresh(); });
          api.onLeave(stopT); draw();
        },
        code: st => ({ title: 'Refresh, as the controller sees it', lines: [C('// DDR4, 8 Gb chip, normal temperature'), 'tREFW = ' + N('64 ms') + ';   ' + C('// window'), 'REFs  = ' + N(8192) + ';     ' + C('// per window'), 'tREFI = tREFW / REFs; ' + C('// 7.8 µs'), 'tRFC  = ' + N('350 ns') + ';  ' + C('// busy per REF'), '', K('every') + ' tREFI: send ' + K('REF') + ';', '', C('// hot (>85 °C): tREFW = 32 ms'), C('//   so tREFI = 3.9 µs')], hl: st.rf.hot ? [8] : [6] }),
        panel: st => ({ title: 'Refresh', rows: [{ k: 'Refresh', v: st.rf.on ? 'on' : 'OFF', hl: !st.rf.on }, { k: 'Window', v: st.rf.hot ? '32 ms' : '64 ms' }, { k: 'Oldest row', v: Math.max(...st.rf.age) + ' ms' }, { k: 'Lost bits', v: st.rf.flips, hl: st.rf.flips > 0 }] }),
      },
      {
        title: 'DDR: both edges, many channels', tag: 'Concept',
        body: `<p><b>DDR</b> means <b>double data rate</b>: data moves on both the rising and the falling clock edge. DDR4-3200 runs a 1,600 MHz clock but moves <b>3,200 MT/s</b>.</p>
               <p>Each channel is 64 bits (8 bytes) wide, and the CPU drives several <b>channels</b> at once. Peak bandwidth = MT/s × 8 bytes × channels.</p>`,
        note: ['Real numbers', 'Desktop: 2 channels of DDR5-6400 ≈ 102 GB/s. A 12-channel server CPU passes 600 GB/s. GPUs use HBM stacks with 1,024-bit buses for TB/s.'],
        scene(api) {
          const st = api.st, d = st.ddr; let raf, ph = 0, last = performance.now();
          const draw = () => api.svg(ddrSVG(d, ph));
          const ov = api.overlay(`<button class="sbtn ${d.ddr ? 'pri' : ''}" data-a="ddr">${d.ddr ? 'Double data rate' : 'Single data rate'}</button><button class="sbtn" data-a="sp">${d.sp}</button><label class="slider">channels <input type="range" min="1" max="8" step="1" value="${d.ch}"><b>${d.ch}</b></label>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'ddr') { d.ddr = !d.ddr; b.textContent = d.ddr ? 'Double data rate' : 'Single data rate'; b.classList.toggle('pri', d.ddr); }
            else { d.sp = d.sp === 'DDR4-3200' ? 'DDR5-6400' : 'DDR4-3200'; b.textContent = d.sp; }
            draw(); api.refresh(); });
          ov.querySelector('input').addEventListener('input', e => { d.ch = +e.target.value; ov.querySelector('b').textContent = d.ch; draw(); api.refresh(); });
          const loop = t => { ph = (ph + (t - last) / 2400) % 1; last = t; draw(); raf = requestAnimationFrame(loop); };
          raf = requestAnimationFrame(loop); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => { const d = st.ddr, mts = SPEEDS[d.sp] / (d.ddr ? 1 : 2); return { title: 'Bandwidth, by hand', lines: [C(`// ${d.sp}`), `clock     = ${N(SPEEDS[d.sp] / 2)} MHz`, `transfers = clock × ${N(d.ddr ? 2 : 1)} = ${N(mts)} MT/s`, `per beat  = ${N(64)} bits = ${N(8)} bytes`, `channels  = ${N(d.ch)}`, `peak      = ${mts} × 8 × ${d.ch} = ${N((mts * 8 * d.ch / 1000).toFixed(1))} GB/s`, '', C('# check yours on Linux:'), '$ sudo dmidecode -t memory | grep -i speed'], hl: [5] }; },
        panel: st => { const d = st.ddr, mts = SPEEDS[d.sp] / (d.ddr ? 1 : 2); return { title: 'Peak bandwidth', rows: [{ k: 'Type', v: d.sp }, { k: 'Rate', v: mts + ' MT/s' }, { k: 'Channels', v: d.ch }, { k: 'Peak', v: (mts * 8 * d.ch / 1000).toFixed(1) + ' GB/s', hl: true }], foot: 'DDR5 splits each DIMM into two independent 32-bit subchannels: same 8 bytes per beat, more parallelism.' }; },
      },
      {
        title: 'Rowhammer', tag: 'Deep dive',
        body: `<p>Cells are packed so tightly that <b>activating one row over and over</b> disturbs its neighbours, draining their charge faster. Enough activations inside one refresh window can <b>flip bits</b> in rows nobody touched.</p>
               <p>Found in 2014, <b>Rowhammer</b> broke the assumption that memory only changes when written. Mark aggressors, hammer, then try the defences.</p>`,
        note: ['Defences', '<b>TRR</b> (target row refresh) counts activations and refreshes victims early. <b>ECC</b> memory corrects single-bit errors. DDR5 adds on-die ECC and refresh management (RFM). The 50,000 limit here is illustrative: newer, denser chips need fewer activations.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(rhSVG(st.rh));
          const ov = api.overlay(`<button class="sbtn pri" data-a="go">⚒ Hammer</button><button class="sbtn ${st.rh.trr ? 'pri' : ''}" data-a="trr">TRR: ${st.rh.trr ? 'ON' : 'OFF'}</button><button class="sbtn ${st.rh.ecc ? 'pri' : ''}" data-a="ecc">ECC: ${st.rh.ecc ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="reset">New window</button>`, 'bottom');
          const gb = ov.querySelector('[data-a=go]');
          const stopT = () => { clearInterval(timer); timer = null; gb.textContent = '⚒ Hammer'; };
          const reset = () => { const { trr, ecc, agg } = st.rh; st.rh = rh0(); Object.assign(st.rh, { trr, ecc, agg }); };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'go') { if (timer) return stopT(); if (!st.rh.agg.size) { api.toast('Click a row to make it an aggressor first.'); return; } if (st.rh.acts >= 1.3e6) reset();
              let told = false;
              timer = setInterval(() => { rhBurst(st.rh, 1500); if (st.rh.acts >= 1.3e6) { stopT(); api.toast('That\'s about the most activations that fit in one 64 ms window (64 ms ÷ 46 ns). Refresh resets the damage.'); }
                if (st.rh.flips.size && !told) { told = true; api.toast(st.rh.ecc ? 'A bit flipped, and ECC quietly corrected it.' : 'Bit flip in a row you never wrote!'); } draw(); api.refresh(); }, 50); gb.textContent = '⏸ Stop'; }
            else if (b.dataset.a === 'trr') { st.rh.trr = !st.rh.trr; b.textContent = 'TRR: ' + (st.rh.trr ? 'ON' : 'OFF'); b.classList.toggle('pri', st.rh.trr); stopT(); reset(); }
            else if (b.dataset.a === 'ecc') { st.rh.ecc = !st.rh.ecc; b.textContent = 'ECC: ' + (st.rh.ecc ? 'ON' : 'OFF'); b.classList.toggle('pri', st.rh.ecc); }
            else { stopT(); reset(); }
            draw(); api.refresh(); });
          onId(api, id => { const r = +id.slice(1); stopT(); st.rh.agg.has(r) ? st.rh.agg.delete(r) : st.rh.agg.add(r); reset(); draw(); api.refresh(); });
          api.onLeave(stopT); draw();
        },
        code: st => ({ title: 'Target Row Refresh (concept)', lines: [C('// inside the DRAM or its controller'), K('on') + ' ACTIVATE(row):', '    count[row] += ' + N(1) + ';', '    ' + K('if') + ' (count[row] > LIMIT / ' + N(4) + ') {', '        refresh(row - ' + N(1) + ');  ' + C('// rescue the'), '        refresh(row + ' + N(1) + ');  ' + C('// neighbours'), '        count[row] = ' + N(0) + ';', '    }', K('every') + ' 64 ms: clear all counts', '', C('// ECC: 8 extra bits per 64 → fix 1, detect 2')], hl: st.rh.trr ? [3, 4, 5] : st.rh.ecc ? [10] : [2] }),
        panel: st => ({ title: 'This refresh window', rows: [{ k: 'Aggressors', v: [...st.rh.agg].sort().join(', ') || '–' }, { k: 'Activations', v: st.rh.acts.toLocaleString() }, { k: 'Flipped rows', v: st.rh.flips.size, hl: st.rh.flips.size > 0 && !st.rh.ecc }, { k: 'TRR rescues', v: st.rh.trrHits }] }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Leaky capacitors, read through sense amps into a <b>row buffer</b>; ACT, RD, PRE with tRCD, CL, tRP; refresh every 64 ms; bandwidth from both clock edges and many channels. Click the layers to review. Next: the <b>instruction sets</b> that CPUs speak.</p>`,
        scene(api) {
          const st = api.st; const draw = () => api.svg(anatSVG(st.an));
          onId(api, id => { st.an = +id.slice(1); draw(); api.refresh(); }); draw();
        },
        panel: st => ({ title: 'Memory, top to bottom', rows: ANAT.map(([n, , c], i) => ({ k: n, v: c, hl: i === st.an })) }),
        quiz: [
          { q: 'Why does every DRAM read write the data back?', o: ['To update the cache', 'Reading drains the tiny capacitor, so the sense amp restores it', 'To compute ECC', 'Because DDR needs two edges'], a: 1, why: 'Charge sharing with the bit line destroys the stored charge; the sense amplifier rewrites the full value.' },
          { q: 'A request targets row 7, but row 2 is open in that bank. What must happen?', o: ['Just RD', 'ACT then RD', 'PRE, then ACT row 7, then RD', 'REF first'], a: 2, why: 'That\'s a row conflict: close (precharge) the open row, activate the new one, then read: tRP + tRCD + CL.' },
          { q: 'DDR4-3200 with 2 channels has a peak bandwidth of about…', o: ['3.2 GB/s', '25.6 GB/s', '51.2 GB/s', '400 GB/s'], a: 2, why: '3,200 MT/s × 8 bytes = 25.6 GB/s per channel, × 2 channels = 51.2 GB/s.' },
        ],
      },
    ],
  });
})();
